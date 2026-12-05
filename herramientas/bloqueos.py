"""Lee la hoja de bloqueos del mayorista (xlsx) y deja una copia limpia para la web.

Uso:
  python3 herramientas/bloqueos.py hoja.xlsx                → escribe contenido/bloqueos.json
  python3 herramientas/bloqueos.py hoja.xlsx --hoy 2026-12-05 --solo-revisar

Reglas (todo lo que no cumple se queda fuera y se anota en el informe):
  · Solo filas con hotel, fecha de entrada y de salida, entre 1 y 7 noches.
  · Solo hoteles de contenido/hoteles-mayorista.json (los nombres nuevos se reportan).
  · Solo bloqueos con habitaciones (DISPONIBLE > 0) y sin «No disponible» en ESTATUS.
  · Solo entradas desde dentro de MARGEN_DIAS días (la agencia necesita tiempo para reservar).
  · Precios por persona por noche. La moneda la pone la ficha del hotel; si el monto no
    cuadra con esa moneda, la fila no sale.
  · Nunca se copian los contactos del mayorista, la columna GRATUIDAD ni su nombre.
"""
import json, re, sys, unicodedata, datetime as dt, collections
from pathlib import Path
from zoneinfo import ZoneInfo

RAIZ = Path(__file__).resolve().parent.parent
FICHAS = RAIZ / 'contenido' / 'hoteles-mayorista.json'
SALIDA = RAIZ / 'contenido' / 'bloqueos.json'
AVISADO = RAIZ / 'herramientas' / 'bloqueos-avisado.txt'   # problemas ya avisados (para no avisar dos veces)
MARGEN_DIAS = 2
RANGO = {'USD': (30, 1500), 'RD$': (1500, 60000)}   # precio por persona por noche que tiene sentido


def llave(s):
    s = unicodedata.normalize('NFD', str(s or '')).encode('ascii', 'ignore').decode()
    s = re.sub(r'[^A-Za-z0-9]+', ' ', s).strip().upper()
    return re.sub(r'\s+', ' ', s)


def numero(v):
    """167 · 261.5 · '$ 155,00' · '$7,950.00' · '$ 6.850,00' · '$16,554' · '87.00' → float; otra cosa → None"""
    if isinstance(v, bool) or v is None:
        return None
    if isinstance(v, (int, float)):
        return float(v)
    s = re.sub(r'(RD)?\$|US|\s', '', str(v), flags=re.I)
    if not re.fullmatch(r'\d[\d.,]*', s):
        return None
    if '.' in s and ',' in s:
        dec = '.' if s.rfind('.') > s.rfind(',') else ','
        s = s.replace(',' if dec == '.' else '.', '').replace(dec, '.')
    elif ',' in s:
        s = s.replace(',', '.') if len(s.rsplit(',', 1)[1]) == 2 else s.replace(',', '')
    elif '.' in s and len(s.rsplit('.', 1)[1]) == 3:
        s = s.replace('.', '')
    try:
        return float(s)
    except ValueError:
        return None


def fecha(v):
    if isinstance(v, dt.datetime):
        return v.date()
    if isinstance(v, dt.date):
        return v
    m = re.fullmatch(r'\s*(\d{1,2})/(\d{1,2})/(\d{4})\s*', str(v or ''))
    if not m:
        return None
    try:
        return dt.date(int(m[3]), int(m[2]), int(m[1]))
    except ValueError:
        return None


def nino(v):
    """CHD: precio por niño por noche, gratis, o texto que se muestra tal cual."""
    if v is None or str(v).strip() == '':
        return None
    n = numero(v)
    if n is not None:
        return {'precio': n}
    t = re.sub(r'\s+', ' ', str(v)).strip()
    k = llave(t)
    if k in ('N A', 'NA', 'N A A'):
        return {'noAplica': True}
    return {'gratis': True, 'texto': texto_nino(t)} if re.search(r'GRATIS|FREE', k) else {'texto': texto_nino(t)}


def texto_nino(t):
    """'3 NI GRATIS 3-12 A' → '3 niños gratis 3-12 años' · '2 CHD FREE' → '2 niños gratis'"""
    t = re.sub(r'(\d)\s*CHD\b', r'\1 NIÑOS', t.upper())
    t = re.sub(r'\b(CHD|NI)\b', 'NIÑOS', t)
    t = re.sub(r'\bFREE\b', 'GRATIS', t)
    t = re.sub(r'\bA[NÑ]OS\b', 'AÑOS', t)
    t = re.sub(r'(\d)\s+A$', r'\1 AÑOS', t)
    return t.lower()


COLUMNAS = {'HOTEL': 'hotel', 'CHECK IN': 'entrada', 'CHECK OUT': 'salida', 'DBL': 'dbl', 'TPL': 'tpl',
            'SGL': 'sgl', 'CHD 1': 'chd1', 'CHD 2': 'chd2', 'DISPONIBLE': 'disp', 'ESTATUS': 'estatus'}


def leer(xlsx):
    import openpyxl
    wb = openpyxl.load_workbook(xlsx, data_only=True, read_only=True)
    for ws in wb.worksheets:
        cols = None
        for fila in ws.iter_rows(values_only=True):
            celdas = list(fila)
            if cols is None:
                encab = {llave(v): i for i, v in enumerate(celdas) if v is not None}
                if all(k in encab for k in ('HOTEL', 'CHECK IN', 'CHECK OUT', 'DBL')):
                    cols = {campo: encab.get(k) for k, campo in COLUMNAS.items()}
                continue
            val = lambda c: celdas[cols[c]] if cols.get(c) is not None and cols[c] < len(celdas) else None
            yield ws.title, {c: val(c) for c in cols}


def procesar(xlsx, hoy):
    fichas = json.loads(FICHAS.read_text())
    alias = {}
    for f in fichas:
        for a in [f['nombre']] + f.get('alias', []):
            alias[llave(a)] = f
    informe = collections.defaultdict(list)
    candidatos = {}
    total = 0
    for hoja, r in leer(xlsx):
        nombre = str(r['hotel'] or '').strip()
        e, s = fecha(r['entrada']), fecha(r['salida'])
        if not nombre or not e:
            continue                                     # títulos de mes, contactos y filas vacías
        total += 1
        ref = f'{hoja} · {nombre} · {e:%d/%m/%Y}'
        if e < hoy + dt.timedelta(days=MARGEN_DIAS):
            continue                                     # ya pasó o es muy pronto
        if not s or not (1 <= (s - e).days <= 7):
            informe['Fechas que no cuadran (no sale)'].append(ref); continue
        f = alias.get(llave(nombre))
        if not f:
            informe['Hotel que no está en la lista (no sale)'].append(ref); continue
        disp = numero(r['disp']) if not str(r['disp'] or '').strip().startswith('-') else -1
        if (str(r['estatus'] or '').strip().lower() == 'no disponible') or not disp or disp <= 0:
            continue                                     # sin habitaciones
        dbl = numero(r['dbl'])
        lo, hi = RANGO[f['moneda']]
        if dbl is None or not (lo <= dbl <= hi):
            informe[f'Precio que no cuadra con {f["moneda"]} (no sale)'].append(f'{ref} · DBL {r["dbl"]!r}'); continue
        b = {'hotel': f['slug'], 'entrada': e.isoformat(), 'salida': s.isoformat(), 'noches': (s - e).days,
             'moneda': f['moneda'], 'dbl': dbl}
        for c in ('tpl', 'sgl'):
            v = numero(r[c])
            if v is not None and lo <= v <= hi:
                b[c] = v
        for c in ('chd1', 'chd2'):
            v = nino(r[c])
            if v is not None:
                if 'precio' in v and not (0 <= v['precio'] <= hi):
                    v = {'texto': str(r[c]).strip()}
                b[c] = v
        clave = (b['hotel'], b['entrada'], b['salida'])
        if clave in candidatos:                          # la misma estadía en dos filas
            informe['Filas repetidas (sale una sola)'].append(ref)
            otra = candidatos[clave]
            if dbl != otra['dbl']:
                b = b if dbl < otra['dbl'] else otra      # precios distintos: queda la fila más barata, completa
            else:
                for c in ('tpl', 'sgl', 'chd1', 'chd2'):  # mismo precio pero el resto no coincide: eso se cotiza
                    if otra.get(c) != b.get(c):
                        otra.pop(c, None)
                b = otra
        candidatos[clave] = b
    bloques = sorted(candidatos.values(), key=lambda b: (b['entrada'], b['hotel']))
    for b in bloques:
        b['id'] = f"{b['hotel']}-{b['entrada']}-{b['noches']}n"
    usados = {b['hotel'] for b in bloques}
    hoteles = {f['slug']: {k: f[k] for k in ('nombre', 'zona', 'lugar', 'moneda') if k in f} for f in fichas if f['slug'] in usados}
    return {'bloques': bloques, 'hoteles': hoteles}, informe, total


def main():
    args = sys.argv[1:]
    xlsx = args[0]
    tz = ZoneInfo('America/Santo_Domingo')
    hoy = dt.date.fromisoformat(args[args.index('--hoy') + 1]) if '--hoy' in args else dt.datetime.now(tz).date()
    datos, informe, total = procesar(xlsx, hoy)
    print(f'Filas con fecha: {total} · bloqueos que salen en la web: {len(datos["bloques"])} · hoteles: {len(datos["hoteles"])}')
    for titulo, items in informe.items():
        print(f'\n{titulo}: {len(items)}')
        for x in items[:40]:
            print('  -', x)
    if len(datos['bloques']) == 0:
        print('\nERROR: ningún bloqueo válido. No se cambia la copia publicada.')
        sys.exit(2)
    if '--solo-revisar' not in args:
        datos = {'actualizado': dt.datetime.now(tz).isoformat(timespec='minutes'), **datos}
        nuevo = json.dumps(datos, ensure_ascii=False, indent=1)
        viejo = SALIDA.read_text() if SALIDA.exists() else ''
        quitar = lambda t: re.sub(r'"actualizado": "[^"]*",?', '', t)
        if quitar(nuevo) != quitar(viejo):
            SALIDA.write_text(nuevo + '\n')
            print(f'\nCopia actualizada: contenido/{SALIDA.name}')
        else:
            print('\nSin cambios en los bloqueos.')
    # Lo que se queda fuera de la web por un problema en la hoja. Se avisa una sola vez por problema.
    problemas = sorted(f'{t} · {x}' for t, xs in informe.items() if 'no sale' in t for x in xs)
    if '--solo-revisar' in args:
        return
    avisados = set(AVISADO.read_text().splitlines()) if AVISADO.exists() else set()
    AVISADO.write_text(''.join(x + '\n' for x in problemas))
    nuevos = [x for x in problemas if x not in avisados]
    if nuevos:
        print('\nAVISO: hay filas nuevas que no salen en la web. Revisa la lista de hoteles o la hoja:')
        for x in nuevos:
            print('  -', x)
        sys.exit(3)                                       # la copia sí se guardó; el aviso es para revisar


if __name__ == '__main__':
    main()
