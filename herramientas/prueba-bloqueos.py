"""Pruebas del lector de bloqueos con una hoja inventada que trae todos los casos raros.
Uso: python3 herramientas/prueba-bloqueos.py   (necesita openpyxl)"""
import datetime as dt, json, sys, tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bloqueos as B
import openpyxl

FICHAS = [
    {'slug': 'hotel-usd', 'nombre': 'Hotel Dólares', 'zona': 'punta-cana', 'moneda': 'USD', 'alias': ['HOTEL USD VIEJO']},
    {'slug': 'hotel-rd', 'nombre': 'Hotel Pesos', 'zona': 'puerto-plata', 'lugar': 'Sosúa', 'moneda': 'RD$'},
]
HOY = dt.date(2026, 12, 5)
D = lambda d: dt.datetime(2026, 12, 1) + dt.timedelta(days=d - 1)   # D(11) = 11/12/2026


def hoja(path):
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = 'Zona Este'
    ws.append(['Contacto', 'Ventas', '809-000-0000', 'ventas@ejemplo.com'])     # contactos: no se leen
    ws.append([])
    ws.append(['HOTEL', 'CHECK IN', 'CHECK OUT', 'DBL', 'TPL', 'SGL', 'CHD 1', 'CHD 2', 'GRATUIDAD', 'DISPONIBLE', 'ESTATUS'])
    ws.append(['DICIEMBRE'])                                                       # título de mes
    filas = [
        ['Hotel Dólares', D(11), D(13), 169, 165, 225, 'GRATIS', '$ 84,50', '1 X 20', 11, 'Disponible'],   # normal
        ['HOTEL USD VIEJO', D(18), D(21), '$ 155,00', 'N/A', None, 'N A', '3 NI GRATIS 3-12 A', '', 3, None],  # alias, 3 noches, estatus vacío
        ['Hotel Dólares', D(6), D(8), 150, None, None, None, None, '', 5, 'Disponible'],     # entra mañana: muy pronto
        ['Hotel Dólares', D(7), D(9), 151, None, None, None, None, '', 5, 'Disponible'],     # entra en 2 días: sí sale
        ['Hotel Dólares', D(1), D(3), 152, None, None, None, None, '', 5, 'Disponible'],     # ya pasó
        ['Hotel Dólares', D(25), D(27), 300, None, None, None, None, '', 0, 'Disponible'],   # sin habitaciones
        ['Hotel Dólares', D(26), D(28), 300, None, None, None, None, '', 4, 'No disponible '],  # cerrado
        ['Hotel Dólares', D(27), D(29), 300, None, None, None, None, '', -2, 'Disponible'],  # negativo
        ['Hotel Dólares', D(12), D(24), 300, None, None, None, None, '', 4, 'Disponible'],   # 12 noches: fecha rara
        ['Hotel Dólares', D(14), None, 300, None, None, None, None, '', 4, 'Disponible'],    # sin salida
        ['Hotel Nuevo', D(11), D(13), 200, None, None, None, None, '', 4, 'Disponible'],     # no está en la lista
        ['Hotel Dólares', D(31), dt.datetime(2027, 1, 2), 380, None, None, None, None, '', 1, 'Disponible'],  # cruza el año
        ['Hotel Dólares', D(19), D(20), 9999, None, None, None, None, '', 1, 'Disponible'],  # precio fuera de rango USD
        # misma estadía dos veces, con niños distintos: sale una y el niño 2 se cotiza
        ['Hotel Dólares', dt.datetime(2027, 1, 8), dt.datetime(2027, 1, 10), '$ 110,00', None, None, '$ 55,00', '$ 55,00', '', 15, 'Disponible'],
        ['Hotel Dólares', dt.datetime(2027, 1, 8), dt.datetime(2027, 1, 10), '$ 110,00', None, None, '$ 55,00', '$ 25,00', '', 16, 'Disponible'],
        # misma estadía con precios distintos: queda la más barata
        ['Hotel Dólares', dt.datetime(2027, 1, 15), dt.datetime(2027, 1, 17), 140, 130, None, None, None, '', 3, 'Disponible'],
        ['Hotel Dólares', dt.datetime(2027, 1, 15), dt.datetime(2027, 1, 17), 120, 110, None, None, None, '', 3, 'Disponible'],
    ]
    for f in filas:
        ws.append(f)
    ws2 = wb.create_sheet('Zona Norte')
    ws2.append(['HOTEL', 'CHECK IN', 'CHECK OUT', 'DBL', 'TPL', 'SGL', 'CHD 1', 'CHD 2', 'DISPONIBLE', 'ESTATUS'])
    ws2.append(['Hotel Pesos', '18/12/2026', '20/12/2026', '$ 6.850,00', '$6,600.00', '$9,100', '$ 3.850,00', 'GRATIS HASTA 17 ANOS', 21, 'Disponible'])
    ws2.append(['Hotel Pesos', D(23), D(25), '$16,554', 'N/A ', 'N/A ', '6200', '6200', 9, 'Disponible'])
    ws2.append(['Hotel Pesos', D(30), dt.datetime(2027, 1, 1), 169, None, None, None, None, 9, 'Disponible'])  # USD en hotel de pesos
    wb.save(path)


fallos = []
def ver(cond, msg):
    print(('  ok  ' if cond else '  FALLA ') + msg)
    if not cond:
        fallos.append(msg)


with tempfile.TemporaryDirectory() as tmp:
    tmp = Path(tmp)
    fichas = tmp / 'fichas.json'
    fichas.write_text(json.dumps(FICHAS))
    B.FICHAS = fichas
    xlsx = tmp / 'hoja.xlsx'
    hoja(xlsx)
    datos, informe, total = B.procesar(xlsx, HOY)
    por = {b['id']: b for b in datos['bloques']}
    ids = sorted(por)
    print('Bloqueos:', ids)
    print('Informe:', {k: len(v) for k, v in informe.items()})

    ver(set(ids) == {
        'hotel-usd-2026-12-11-2n', 'hotel-usd-2026-12-18-3n', 'hotel-usd-2026-12-07-2n', 'hotel-usd-2026-12-31-2n',
        'hotel-usd-2027-01-08-2n', 'hotel-usd-2027-01-15-2n', 'hotel-rd-2026-12-18-2n', 'hotel-rd-2026-12-23-2n'}, 'salen exactamente los bloqueos válidos')
    b = por['hotel-usd-2026-12-11-2n']
    ver(b['dbl'] == 169 and b['tpl'] == 165 and b['sgl'] == 225 and b['moneda'] == 'USD', 'precios normales')
    ver(b['chd1'] == {'gratis': True, 'texto': 'gratis'} and b['chd2'] == {'precio': 84.5}, 'niños: gratis y $ 84,50')
    b = por['hotel-usd-2026-12-18-3n']
    ver(b['noches'] == 3 and b['dbl'] == 155 and 'tpl' not in b and 'sgl' not in b, 'alias, 3 noches, N/A no sale')
    ver(b['chd1'] == {'noAplica': True} and b['chd2'] == {'gratis': True, 'texto': '3 niños gratis 3-12 años'}, 'niños: N A y texto arreglado')
    ver('hotel-usd-2026-12-06-2n' not in por and 'hotel-usd-2026-12-07-2n' in por, 'margen de 2 días: mañana no, pasado mañana sí')
    ver(por['hotel-usd-2026-12-31-2n']['salida'] == '2027-01-02', 'cruza el año')
    b = por['hotel-usd-2027-01-08-2n']
    ver(b['chd1'] == {'precio': 55.0} and 'chd2' not in b, 'filas repetidas que no coinciden: ese niño se cotiza')
    b = por['hotel-usd-2027-01-15-2n']
    ver(b['dbl'] == 120 and b['tpl'] == 110, 'filas repetidas con precios distintos: queda la más barata, con sus propios precios')
    b = por['hotel-rd-2026-12-18-2n']
    ver(b['moneda'] == 'RD$' and b['dbl'] == 6850 and b['tpl'] == 6600 and b['sgl'] == 9100, 'pesos con puntos y comas, fecha escrita como texto')
    ver(b['chd1'] == {'precio': 3850.0} and b['chd2'] == {'gratis': True, 'texto': 'gratis hasta 17 años'}, 'niños en pesos')
    ver(por['hotel-rd-2026-12-23-2n']['dbl'] == 16554, 'RD$16,554 se lee entero')
    ver(len(informe['Hotel que no está en la lista (no sale)']) == 1, 'hotel nuevo se reporta')
    ver(len(informe['Fechas que no cuadran (no sale)']) == 2, '12 noches y sin salida se reportan')
    ver(len(informe['Precio que no cuadra con USD (no sale)']) == 1 and len(informe['Precio que no cuadra con RD$ (no sale)']) == 1, 'precios fuera de rango se reportan')
    ver(set(datos['hoteles']) == {'hotel-usd', 'hotel-rd'} and datos['hoteles']['hotel-rd']['lugar'] == 'Sosúa', 'fichas de hotel')
    texto = json.dumps(datos, ensure_ascii=False)
    ver('ventas@' not in texto and '809-000' not in texto and '1 X 20' not in texto and 'disponibles' not in texto, 'no sale nada del mayorista (contactos, gratuidades, cupos)')

    # Avisos: una sola vez por problema
    B.SALIDA = tmp / 'bloqueos.json'
    B.AVISADO = tmp / 'avisado.txt'
    def correr():
        sys.argv = ['bloqueos.py', str(xlsx), '--hoy', HOY.isoformat()]
        try:
            B.main()
            return 0
        except SystemExit as e:
            return e.code
    ver(correr() == 3, 'primera vez con problemas: avisa (código 3)')
    ver(B.SALIDA.exists(), '…y la copia sí se guarda')
    ver(correr() == 0, 'mismos problemas otra vez: no vuelve a avisar')
    vacia = tmp / 'vacia.xlsx'
    wb = openpyxl.Workbook(); wb.active.append(['HOTEL', 'CHECK IN', 'CHECK OUT', 'DBL']); wb.save(vacia)
    sys.argv = ['bloqueos.py', str(vacia), '--hoy', HOY.isoformat()]
    antes = B.SALIDA.read_text()
    try:
        B.main(); codigo = 0
    except SystemExit as e:
        codigo = e.code
    ver(codigo == 2 and B.SALIDA.read_text() == antes, 'hoja vacía: error 2 y la copia publicada no se toca')

print('\nTodo bien.' if not fallos else f'\n{len(fallos)} fallas.')
sys.exit(1 if fallos else 0)
