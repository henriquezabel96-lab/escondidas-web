// Panel de ofertas de Escondidas Multiservices
import { limpiar, revisar, numero, slugificar, hoyRD, dinero, monedaDe, LISTA } from './validar.mjs';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const TIPO = {
  hotel: { plural: 'Hoteles', uno: 'hotel', nueva: 'Nuevo hotel', url: (x) => `/hoteles/${x.slug}/` },
  'day-pass': { plural: 'Day pass', uno: 'day pass', nueva: 'Nuevo day pass', url: (x) => `/hoteles/${x.slug}/` },
  excursion: { plural: 'Excursiones', uno: 'excursión', nueva: 'Nueva excursión', url: (x) => `/excursiones/${x.slug}/` },
  paquete: { plural: 'Paquetes', uno: 'paquete', nueva: 'Nuevo paquete', url: () => '/paquetes/' },
  crucero: { plural: 'Cruceros', uno: 'crucero', nueva: 'Nuevo crucero', url: (x) => `/cruceros/${x.slug}/` },
};
const ZONAS = [['punta-cana', 'Punta Cana'], ['miches', 'Miches'], ['la-romana', 'La Romana'], ['samana', 'Samaná'], ['puerto-plata', 'Puerto Plata'], ['juan-dolio', 'Juan Dolio']];
const S = { d: null, tab: 'hotel', cola: [], ed: null };

/* ── Servidor ─────────────────────────────────────────────────────────── */
async function api(ruta, cuerpo) {
  let r, d;
  try {
    r = await fetch(`/api/panel/${ruta}`, cuerpo ? { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Panel': '1' }, body: JSON.stringify(cuerpo) } : {});
    d = await r.json();
  } catch {
    throw Object.assign(new Error(r ? 'El servidor no respondió bien. Prueba otra vez.' : 'No hay conexión. Revisa el internet y prueba otra vez.'), { d: {} });
  }
  if (r.ok) return d;
  if (d.sesion === false && ruta !== 'todo') mostrarEntrada('Tu sesión se cerró. Entra otra vez: lo que tenías por revisar sigue aquí.');
  throw Object.assign(new Error(d.error || 'Algo falló. Prueba otra vez.'), { d, estado: r.status });
}

/* ── Borradores guardados en este navegador ───────────────────────────── */
const bd = new Promise((ok) => {
  try {
    const r = indexedDB.open('panel-escondidas', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('cola', { keyPath: 'id' });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => ok(null);
  } catch {
    ok(null);
  }
});
async function guardarCola(b, borrar = false) {
  const x = await bd;
  if (!x) return;
  try {
    const t = x.transaction('cola', 'readwrite').objectStore('cola');
    if (borrar) t.delete(b.id);
    else t.put(b);
  } catch { /* sin espacio: sigue en memoria */ }
}
async function cargarCola() {
  const x = await bd;
  if (!x) return [];
  return new Promise((ok) => {
    const r = x.transaction('cola').objectStore('cola').getAll();
    r.onsuccess = () => ok(r.result.sort((a, b) => a.id - b.id));
    r.onerror = () => ok([]);
  });
}

/* ── Imágenes ─────────────────────────────────────────────────────────── */
const lienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });
const aBlob = (c, tipo, q) => new Promise((ok) => c.toBlob(ok, tipo, q));
const aB64 = (b) => new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result.split(',')[1]); f.readAsDataURL(b); });
async function abrirImagen(blob) {
  try {
    return await createImageBitmap(blob, { imageOrientation: 'from-image' });
  } catch {
    const i = new Image();
    i.src = URL.createObjectURL(blob);
    await i.decode();
    return i;
  }
}
async function achicar(blob, max, tipo = 'image/jpeg', q = 0.86) {
  const i = await abrirImagen(blob);
  const k = Math.min(1, max / Math.max(i.width, i.height));
  const c = lienzo(i.width * k, i.height * k);
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(i, 0, 0, c.width, c.height);
  return aBlob(c, tipo, q);
}
async function paginasPdf(archivo) {
  const pdf = await import('/panel/pdf/pdf.min.mjs');
  pdf.GlobalWorkerOptions.workerSrc = '/panel/pdf/pdf.worker.min.mjs';
  const doc = await pdf.getDocument({ data: await archivo.arrayBuffer(), isEvalSupported: false }).promise;
  const r = [];
  for (let n = 1; n <= Math.min(doc.numPages, 20); n++) {
    const p = await doc.getPage(n);
    const v0 = p.getViewport({ scale: 1 });
    const v = p.getViewport({ scale: 2000 / Math.max(v0.width, v0.height) });
    const c = lienzo(v.width, v.height);
    await p.render({ canvasContext: c.getContext('2d'), viewport: v, canvas: c }).promise;
    r.push(await aBlob(c, 'image/jpeg', 0.9));
  }
  return { paginas: r, total: doc.numPages };
}
// Sube la foto en varios tamaños, sin agrandarla
async function subirFoto(blob, { r = null, alt = '', propia = false, flyer = false } = {}) {
  const i = await abrirImagen(blob);
  const z = r || { x: 0, y: 0, w: i.width, h: i.height };
  const anchos = [...new Set((flyer ? [600, 1080, 1500] : [480, 900, 1500]).map((a) => Math.round(Math.min(a, z.w))))];
  const archivos = [];
  let color = '#8a9aa0', w = 0, h = 0;
  for (const a of anchos) {
    const c = lienzo(a, (z.h * a) / z.w);
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(i, z.x, z.y, z.w, z.h, 0, 0, c.width, c.height);
    let b = await aBlob(c, 'image/webp', 0.84);
    if (!b || b.type !== 'image/webp') b = await aBlob(c, 'image/jpeg', 0.85);
    archivos.push({ ancho: a, datos: await aB64(b) });
    [w, h] = [c.width, c.height];
    const u = lienzo(1, 1), k = u.getContext('2d');
    k.drawImage(c, 0, 0, 1, 1);
    color = `#${[...k.getImageData(0, 0, 1, 1).data].slice(0, 3).map((x) => x.toString(16).padStart(2, '0')).join('')}`;
  }
  const d = await api('foto', { archivos, w, h, color, alt, propia });
  S.d.miniaturas[d.slug] = d.url;
  return { slug: d.slug, w };
}

/* ── Leer flyers ──────────────────────────────────────────────────────── */
const lista = (tipo) => S.d[LISTA[tipo]].filter((x) => (LISTA[tipo] !== 'hoteles' ? true : (x.tipo === 'day-pass') === (tipo === 'day-pass')));
const MUDAS = new Set('hotel hoteles resort resorts spa the by and y de del la las los el all inclusive todo incluido day pass & beach club'.split(' '));
const fichas = (s) => slugificar(s).split('-').filter((t) => t && !MUDAS.has(t));
function parecido(tipo, nombre) {
  const a = fichas(nombre);
  if (!a.length) return null;
  let mejor = null, max = 0;
  for (const x of lista(tipo)) {
    const b = fichas(x.nombre);
    const n = a.filter((t) => b.includes(t)).length;
    const p = n / Math.max(1, new Set([...a, ...b]).size);
    if (p > max) [max, mejor] = [p, x];
  }
  return max >= 0.6 ? mejor : null;
}
const num = (v) => numero(String(v ?? '').replace(/[^\d.,]/g, ''));

function deLectura(o) {
  const dudas = [...(o.dudas || [])];
  const precios = (o.precios || []).map((p) => ({ e: p.etiqueta, v: p.valores || [], f: p.vence }));
  if (o.tipo === 'hotel' || o.tipo === 'day-pass') {
    const col = (o.columnas || []).length > 1 ? o.columnas : [];
    return { dudas, item: { nombre: o.nombre, lugar: o.lugar, zona: o.zona, oferta: { titulo: o.titulo, resumen: o.resumen, moneda: o.moneda || 'US$', columnas: col, precios: precios.map((p) => [p.e, ...(col.length ? col.map((_, i) => p.v[i] ?? '') : [p.v[0] ?? '']), ...(col.length && p.f ? [p.f] : [])]), unidad: o.unidad, condiciones: o.condiciones, vence: o.vence } } };
  }
  if (o.tipo === 'excursion') {
    const de = (re) => precios.find((p) => re.test(p.e))?.v[0];
    const sal = [['santiago', de(/santiago/i)], ['puerto-plata', de(/puerto\s*plata/i)]].filter(([, v]) => v).map(([id, v]) => ({ id, precio: num(v) }));
    if (!sal.length && precios.length) {
      sal.push({ id: 'santiago', precio: num(precios[0].v[0]) });
      dudas.push({ campo: 'salidas', motivo: 'El flyer no dice claro desde qué ciudad es el precio.' });
    }
    return { dudas, item: { nombre: o.nombre, region: o.lugar, estado: 'activa', fecha: o.fecha, salidas: sal, deposito: num(o.deposito), resumen: '', incluye: o.condiciones } };
  }
  const min = Math.min(...precios.flatMap((p) => p.v.map(num)).filter((v) => v !== null));
  if (o.tipo === 'paquete') return { dudas, item: { nombre: o.nombre, pais: o.lugar, texto: o.titulo, noches: num(o.noches), moneda: o.moneda || 'US$', desde: Number.isFinite(min) ? min : null, unidad: 'por persona', incluye: o.condiciones, vence: o.vence } };
  return { dudas, item: { nombre: o.nombre, barco: o.barco, fecha: o.fecha, noches: num(o.noches), puertoSalida: '', moneda: o.moneda || 'US$', deposito: num(o.deposito), resumen: o.titulo, cabinas: [['Interior', /inter/i], ['Exterior', /exter|vista|ocean/i], ['Balcón', /balc/i]].map(([nombre, re]) => ({ nombre, precio: num(precios.find((p) => re.test(p.e))?.v[0]) })), incluye: o.condiciones, itinerario: [], requisitos: [] } };
}

let serie = Date.now();
async function leer({ nombre, blobs = [], texto = '', cuidado = false, reemplaza = null }) {
  const li = document.createElement('li');
  li.innerHTML = `<span class="gira"></span><span>${cuidado ? 'Leyendo con más cuidado' : 'Leyendo'} ${esc(nombre)}…</span>`;
  $('#lecturas').append(li);
  try {
    const imagenes = [];
    for (const b of blobs) imagenes.push({ tipo: 'image/jpeg', datos: await aB64(await achicar(b, 1568)) });
    const d = await api('leer', { imagenes, texto, cuidado });
    li.remove();
    if (!d.ofertas?.length) {
      falloLectura({ nombre, blobs, texto, motivo: 'No encontré ninguna oferta' });
      return [];
    }
    const nuevos = d.ofertas.map((o) => {
      const { item, dudas } = deLectura(o);
      const ya = parecido(o.tipo, o.nombre);
      const mismas = ya && (o.tipo === 'day-pass' || o.tipo === 'excursion' || slugificar(ya.oferta?.titulo || ya.nombre) === slugificar(item.oferta?.titulo || item.nombre));
      return { id: ++serie, tipo: o.tipo, item, dudas, internos: d.datos_del_mayorista || [], blob: blobs[Math.max(0, (o.imagen || 1) - 1)] || blobs[0] || null, blobs, texto, nombre, recorte: o.foto_en_flyer, ya: ya?.slug || null, slug: mismas ? ya.slug : null, cuidado };
    });
    if (reemplaza) await quitarDeCola(reemplaza);
    for (const b of nuevos) {
      S.cola.push(b);
      guardarCola(b);
    }
    pintarCola();
    return nuevos;
  } catch (e) {
    li.remove();
    falloLectura({ nombre, blobs, texto, motivo: e.message });
    return [];
  }
}
function falloLectura({ nombre, blobs, texto, motivo }) {
  const li = document.createElement('li');
  li.innerHTML = `<span>${esc(nombre)}: ${esc(motivo)}</span><button class="lnk" type="button">Leer otra vez</button><button class="lnk" type="button">Llenar a mano</button><button class="lnk" type="button">Quitar</button>`;
  const [otra, mano, no] = $$('button', li);
  otra.onclick = () => (li.remove(), leer({ nombre, blobs, texto }));
  mano.onclick = () => {
    li.remove();
    abrirEditor({ id: ++serie, tipo: S.tab, item: vacio(S.tab), dudas: [], internos: [], blob: blobs[0] || null, blobs, texto, slug: null });
  };
  no.onclick = () => li.remove();
  $('#lecturas').append(li);
}
async function recibir(archivos) {
  const tareas = [];
  for (const f of archivos) {
    if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) {
      try {
        const { paginas, total } = await paginasPdf(f);
        for (let i = 0; i < paginas.length; i += 3) tareas.push({ nombre: paginas.length > 3 ? `${f.name} (páginas ${i + 1} a ${Math.min(i + 3, paginas.length)})` : f.name, blobs: paginas.slice(i, i + 3) });
        if (total > 20) tostada(`${f.name} tiene ${total} páginas: leí las primeras 20.`);
      } catch {
        tostada(`No pude abrir ${f.name}. Mándalo como imagen.`);
      }
    } else if (f.type.startsWith('image/')) {
      try {
        await abrirImagen(f);
        tareas.push({ nombre: f.name || 'la imagen pegada', blobs: [f] });
      } catch {
        tostada(`No pude abrir ${f.name}. Guárdala como JPG o PNG y prueba otra vez.`);
      }
    } else tostada(`${f.name} no es una imagen ni un PDF.`);
  }
  if (S.d && !S.d.lector) {
    for (const t of tareas) falloLectura({ ...t, texto: '', motivo: 'la lectura automática no está activa' });
    return;
  }
  // De dos en dos, para no atascar
  const trabajador = async () => { for (let t; (t = tareas.shift()); ) await leer(t); };
  await Promise.all([trabajador(), trabajador()]);
}
async function quitarDeCola(b) {
  S.cola = S.cola.filter((x) => x.id !== b.id);
  await guardarCola(b, true);
  pintarCola();
}

/* ── Listas ───────────────────────────────────────────────────────────── */
const precioDe = (tipo, x) => {
  if (x.oferta) return x.oferta.resumen;
  if (tipo === 'excursion') { const p = (x.salidas || []).map((s) => s.precio).filter((v) => v != null); return p.length ? `Desde ${dinero(Math.min(...p), 'RD$')}` : 'Precio por confirmar'; }
  if (tipo === 'paquete') return x.desde != null ? `Desde ${dinero(x.desde, x.moneda)}` : '';
  const c = (x.cabinas || []).map((y) => numero(y.precio)).filter((v) => v !== null);
  return c.length ? `Desde ${dinero(Math.min(...c), x.moneda)}` : 'Precio a consultar';
};
const fechaCorta = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('es-DO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const cuando = (x) => x.oferta?.titulo || (x.fecha ? fechaCorta(x.fecha) : x.fechaAprox || (x.noches ? `${x.noches} noches` : ''));
const finDe = (tipo, x) => x.oferta?.vence || x.vence || (tipo === 'excursion' || tipo === 'crucero' ? x.fecha : null);
function estadoDe(tipo, x) {
  const f = finDe(tipo, x), hoy = hoyRD();
  if (x.oculta) return ['no', 'Escondida'];
  if (f && f < hoy) return ['no', tipo === 'excursion' || tipo === 'crucero' ? 'Ya pasó' : 'Vencida, ya no sale'];
  if (tipo === 'excursion' && x.estado !== 'activa') return ['', 'Publicada como próximamente'];
  if (f) {
    const dias = Math.round((Date.parse(f) - Date.parse(hoy)) / 864e5);
    if (dias <= 7) return ['pronto', dias === 0 ? 'Termina hoy' : `Termina en ${dias} ${dias === 1 ? 'día' : 'días'}`];
  }
  return ['', 'Publicada'];
}
function filaHTML(tipo, x) {
  const [clase, texto] = estadoDe(tipo, x);
  const mini = S.d.miniaturas[x.fotoTarjeta || x.foto];
  return `<article class="fila${x.oculta ? ' fila--oculta' : ''}" data-tipo="${tipo}" data-slug="${esc(x.slug)}">
    ${mini ? `<img class="fila__foto" src="${esc(mini)}" alt="" loading="lazy">` : '<span class="fila__foto"></span>'}
    <div><h3>${esc(x.nombre)}</h3><p>${esc(cuando(x))}</p><p><span class="precio">${esc(precioDe(tipo, x))}</span></p><span class="estado${clase ? ` estado--${clase}` : ''}">${texto}</span></div>
    <div class="fila__acc"><button class="btn btn--linea btn--chico" type="button" data-hacer="editar">Editar</button><button class="lnk" type="button" data-hacer="${x.oculta ? 'mostrar' : 'esconder'}">${x.oculta ? 'Mostrar' : 'Esconder'}</button><button class="lnk" type="button" data-hacer="quitar">Quitar</button></div>
  </article>`;
}
const vencida = (tipo, x) => { const f = finDe(tipo, x); return !!f && f < hoyRD(); };
function pintar() {
  $('#pestanas').innerHTML = Object.entries(TIPO).map(([t, c]) => `<button type="button" role="tab" aria-selected="${t === S.tab}" data-tab="${t}">${c.plural}<b>${lista(t).filter((x) => !x.oculta && !vencida(t, x)).length}</b></button>`).join('');
  const todas = lista(S.tab);
  const vivas = todas.filter((x) => !vencida(S.tab, x)), viejas = todas.filter((x) => vencida(S.tab, x));
  $('#filas').innerHTML = vivas.map((x) => filaHTML(S.tab, x)).join('') || `<p class="vacio">No hay ${TIPO[S.tab].plural.toLowerCase()} publicados. Suelta un flyer arriba o agrégalo a mano.</p>`;
  $('#viejas').hidden = !viejas.length;
  $('#viejas summary').textContent = `Vencidas: ${viejas.length}. Ya no salen en la página`;
  $('#viejas .filas').innerHTML = viejas.map((x) => filaHTML(S.tab, x)).join('');
  pintarCola();
}
const urls = new Map();
const urlDe = (b) => (urls.has(b) ? urls : urls.set(b, URL.createObjectURL(b))).get(b);
function pintarCola() {
  $('#cola').hidden = !S.cola.length;
  $('#cola-filas').innerHTML = S.cola.map((b) => `<article class="fila" data-id="${b.id}">
    ${b.blob ? `<img class="fila__foto" src="${urlDe(b.blob)}" alt="">` : '<span class="fila__foto"></span>'}
    <div><h3>${esc(b.item.nombre || 'Sin nombre')}</h3><p>${esc(cuando(b.item))}</p><p><span class="precio">${esc(precioDe(b.tipo, b.item))}</span></p>${b.dudas.length ? `<span class="estado estado--pronto">${b.dudas.length === 1 ? '1 duda' : `${b.dudas.length} dudas`}</span>` : ''}</div>
    <div class="fila__acc"><button class="btn btn--pizarra btn--chico" type="button" data-hacer="revisar">Revisar</button><button class="lnk" type="button" data-hacer="descartar">Descartar</button></div>
  </article>`).join('');
}
function recibirDatos(d) {
  S.d = { ...S.d, ...d };
  pintar();
}

/* ── Editor ───────────────────────────────────────────────────────────── */
const vacio = (t) => ({
  hotel: { nombre: '', oferta: { moneda: 'RD$', columnas: [], precios: [['', '']], condiciones: ['Plan todo incluido.', 'Tarifa sujeta a cambio y disponibilidad sin previo aviso.'] } },
  'day-pass': { nombre: '', oferta: { moneda: 'RD$', columnas: [], precios: [['Adultos', ''], ['Niños', '']], condiciones: [] } },
  excursion: { nombre: '', estado: 'activa', salidas: [{ id: 'santiago', precio: null }, { id: 'puerto-plata', precio: null }], deposito: 1000, incluye: [] },
  paquete: { nombre: '', moneda: 'US$', unidad: 'por persona', incluye: ['Vuelo', 'Hotel', 'Traslados'] },
  crucero: { nombre: '', moneda: 'US$', cabinas: [], itinerario: [], requisitos: [], incluye: [] },
}[t]);

const campo = (c, etiqueta, valor, { tipo = 'text', ayuda = '', extra = '', filas = 0, ops = null } = {}) => `<label class="campo" data-c="${c}"><span>${etiqueta}</span>${
  ops ? `<select name="${c}" ${extra}>${ops.map(([v, t]) => `<option value="${v}"${String(valor ?? '') === v ? ' selected' : ''}>${t}</option>`).join('')}</select>`
  : filas ? `<textarea name="${c}" rows="${filas}" ${extra}>${esc(valor)}</textarea>`
  : `<input name="${c}" type="${tipo}" value="${esc(valor ?? '')}" ${extra}>`
}${ayuda ? `<small>${ayuda}</small>` : ''}</label>`;
const monedaCampo = (v) => campo('moneda', 'Moneda', v === 'RD$' ? 'RD$' : 'US$', { ops: [['RD$', 'Pesos (RD$)'], ['US$', 'Dólares (US$)']] });
const plata = 'inputmode="decimal" autocomplete="off"';
const grupo = (titulo, html, c = '') => `<fieldset class="grupo"${c ? ` data-c="${c}"` : ''}><legend>${titulo}</legend>${html}</fieldset>`;
const conMiles = (v) => (typeof v === 'number' ? v.toLocaleString('en-US') : v ?? '');

function tablaPrecios(o) {
  const col = o.columnas || [], n = Math.max(1, col.length);
  return `<div class="tabla" data-c="precios" style="--n:${n}">
    <div class="tabla__f tabla__f--cab"><span>Qué es</span>${col.length ? col.map((c) => `<input data-col value="${esc(c)}" aria-label="Nombre de la columna">`).join('') : '<span>Precio</span>'}<span></span></div>
    ${(o.precios.length ? o.precios : [['', '']]).map((f) => `<div class="tabla__f" data-fila data-vence="${esc(col.length ? f[n + 1] || '' : '')}"><input data-e value="${esc(f[0])}" placeholder="2 adultos" aria-label="Qué cubre este precio">${Array.from({ length: n }, (_, i) => `<input data-v value="${esc(conMiles(f[i + 1]))}" ${plata} aria-label="Precio${col[i] ? ` ${esc(col[i])}` : ''}">`).join('')}<button class="x" type="button" data-quitar aria-label="Quitar este precio">×</button></div>`).join('')}
    <div class="enlaces"><button class="lnk" type="button" data-mas>Agregar otro precio</button>${n < 3 ? '<button class="lnk" type="button" data-mascol>Agregar columna</button>' : ''}${col.length ? '<button class="lnk" type="button" data-menoscol>Quitar una columna</button>' : ''}</div>
  </div>`;
}
const pares = (c, xs, a, b, ea, eb) => `<div class="tabla" data-pares="${c}" style="--n:1">${xs.map((x) => `<div class="tabla__f" style="grid-template-columns:minmax(6rem,2fr) minmax(0,5fr) 2.2rem" data-fila><textarea rows="1" style="min-height:2.85rem" data-a aria-label="${ea}">${esc(x[a])}</textarea><textarea rows="1" style="min-height:2.85rem" data-b aria-label="${eb}">${esc(x[b])}</textarea><button class="x" type="button" data-quitar aria-label="Quitar">×</button></div>`).join('')}<div class="enlaces"><button class="lnk" type="button" data-maspar>Agregar otra línea</button></div></div>`;

const FORMAS = {
  hotel(x, t) {
    const o = x.oferta || {};
    return grupo(t === 'hotel' ? 'El hotel' : 'El lugar', `${campo('nombre', 'Nombre', x.nombre)}<div class="dos">${campo('lugar', 'Lugar', x.lugar, { extra: 'placeholder="Bávaro, Punta Cana"' })}${campo('zona', 'Zona', x.zona, { ops: [['', 'Elige la zona'], ...ZONAS] })}</div>`)
      + grupo(t === 'hotel' ? 'Fechas' : 'Horario', `<div class="dos">${campo('titulo', t === 'hotel' ? 'Fechas, como se van a leer' : 'Horario, como se va a leer', o.titulo, { extra: `placeholder="${t === 'hotel' ? 'Del 12 al 14 de febrero de 2027' : 'De 10:00 a. m. a 6:00 p. m.'}"` })}${campo('vence', 'Último día en la página', o.vence, { tipo: 'date', ayuda: t === 'hotel' ? 'Ese día en la noche se esconde sola. Pon el día de entrada.' : 'Déjalo vacío si no tiene fecha de fin.' })}</div>`)
      + grupo('Precios', `<div class="dos">${monedaCampo(o.moneda)}</div>${tablaPrecios({ columnas: o.columnas || [], precios: o.precios || [] })}${campo('unidad', '¿Qué cubre el precio?', o.unidad, { filas: 2, ayuda: 'Por persona, por noche o el total por la habitación. Es lo que más preguntan.' })}${campo('resumen', 'Precio en la tarjeta', o.resumen, { extra: 'placeholder="Desde RD$28,886 para 2 adultos"' })}`)
      + grupo('Qué incluye y condiciones', campo('condiciones', 'Una por línea', (o.condiciones || []).join('\n'), { filas: 5 }));
  },
  excursion(x) {
    const s = (id) => (x.salidas || []).find((y) => y.id === id);
    const larga = x.slug && x.detalle !== false;
    return grupo('La excursión', `${campo('nombre', 'Nombre', x.nombre)}<div class="dos">${campo('region', 'Destino', x.region, { extra: 'placeholder="Samaná"' })}${campo('estado', 'Reservas', x.estado, { ops: [['activa', 'Abiertas'], ['proximamente', 'Próximamente']] })}</div>${campo('resumen', 'Descripción corta', x.resumen, { filas: 3 })}`)
      + grupo('Fecha y cupos', `<div class="dos">${campo('fecha', 'Fecha de salida', x.fecha, { tipo: 'date' })}${campo('fechaAprox', 'O el mes, si no hay día', x.fechaAprox, { extra: 'placeholder="Mayo 2027"' })}</div><div class="dos">${campo('cupos', 'Cupos que quedan', x.cupos, { extra: plata, ayuda: 'Vacío: no se muestra.' })}${campo('fechaLimitePago', 'Fecha límite de pago', x.fechaLimitePago, { tipo: 'date' })}</div>`)
      + grupo('Precios por persona, en pesos', `<div class="dos">${[['santiago', 'Santiago'], ['puerto-plata', 'Puerto Plata']].map(([id, n]) => `<div class="campo"><label class="marca"><input type="checkbox" data-sale="${id}"${s(id) ? ' checked' : ''}><span>Sale de ${n}</span></label><input data-precio-sale="${id}" value="${esc(conMiles(s(id)?.precio))}" ${plata} aria-label="Precio desde ${n}"></div>`).join('')}</div>${campo('deposito', 'Depósito para separar', conMiles(x.deposito), { extra: plata })}`, 'salidas')
      + grupo('Detalles', `${larga ? '' : campo('incluye', 'Qué incluye, una cosa por línea', (x.incluye || []).map((y) => y.texto || y).join('\n'), { filas: 4 })}${campo('horaSalidaTexto', 'Hora de salida', x.horaSalidaTexto, { extra: 'placeholder="Salimos de Santiago a las 4:00 a. m."' })}${larga ? '' : campo('itinerarioTexto', 'Itinerario', x.itinerarioTexto, { filas: 3 })}`)
      + (x.itinerario ? grupo('Horario del día', pares('itinerario', x.itinerario, 'hora', 'titulo', 'Hora', 'Qué se hace')) : '')
      + (x.faq ? grupo('Preguntas frecuentes', pares('faq', x.faq, 'p', 'r', 'Pregunta', 'Respuesta')) : '');
  },
  paquete: (x) => grupo('El paquete', `${campo('nombre', 'Nombre', x.nombre)}<div class="dos">${campo('pais', 'País o destino', x.pais)}${campo('noches', 'Noches', x.noches, { extra: plata })}</div>${campo('texto', 'Descripción corta', x.texto, { filas: 3 })}`)
    + grupo('Precio', `<div class="dos">${monedaCampo(x.moneda)}${campo('desde', 'Precio desde', conMiles(x.desde), { extra: plata })}</div><div class="dos">${campo('unidad', '¿Qué cubre el precio?', x.unidad, { extra: 'placeholder="por persona en habitación doble"' })}${campo('vence', 'Último día en la página', x.vence, { tipo: 'date' })}</div>`)
    + grupo('Qué incluye', campo('incluye', 'Una cosa por línea', (x.incluye || []).join('\n'), { filas: 5 })),
  crucero: (x) => grupo('El crucero', `${campo('nombre', 'Nombre', x.nombre)}<div class="dos">${campo('barco', 'Barco', x.barco)}${campo('naviera', 'Naviera', x.naviera)}</div><div class="dos">${campo('fecha', 'Fecha de salida', x.fecha, { tipo: 'date' })}${campo('noches', 'Noches', x.noches, { extra: plata })}</div>${campo('puertoSalida', 'Puerto de salida', x.puertoSalida)}${campo('resumen', 'Descripción corta', x.resumen, { filas: 3 })}`)
    + grupo('Precio por persona', `<div class="dos">${monedaCampo(x.moneda)}${campo('deposito', 'Depósito para separar', conMiles(x.deposito), { extra: plata })}</div><div class="dos">${['Interior', 'Exterior', 'Balcón'].map((n) => `<label class="campo"><span>Cabina ${n.toLowerCase()}</span><input data-cabina="${n}" value="${esc(conMiles((x.cabinas || []).find((c) => c.nombre === n)?.precio))}" ${plata}></label>`).join('')}</div>`, 'cabinas')
    + grupo('Itinerario', pares('itinerario', x.itinerario?.length ? x.itinerario : [{ dia: 'Día 1', titulo: '' }], 'dia', 'titulo', 'Día', 'Puerto o actividad'))
    + grupo('Detalles', campo('incluye', 'Qué incluye, una cosa por línea', (x.incluye || []).join('\n'), { filas: 4 }) + campo('requisitos', 'Requisitos, uno por línea', (x.requisitos || []).join('\n'), { filas: 3 })),
};
FORMAS['day-pass'] = FORMAS.hotel;

function leerForma() {
  const f = $('#editor form'), t = S.ed.tipo, x = S.ed.item;
  const v = (n) => f.elements[n]?.value.trim();
  const r = { slug: S.ed.slug || undefined, foto: x.foto, fotoTarjeta: x.fotoTarjeta, oculta: S.ed.slug ? previo()?.oculta : undefined };
  const prs = (c, a, b) => { const z = $(`[data-pares="${c}"]`, f); return z ? $$('[data-fila]', z).map((l) => ({ [a]: $('[data-a]', l).value.trim(), [b]: $('[data-b]', l).value.trim() })).filter((l) => l[a] || l[b]) : undefined; };
  for (const el of f.elements) if (el.name && el.name[0] !== '_') r[el.name] = v(el.name);
  for (const k of ['condiciones', 'incluye', 'requisitos']) if (r[k] !== undefined) r[k] = r[k].split('\n').map((l) => l.trim()).filter(Boolean);
  if (t === 'hotel' || t === 'day-pass') {
    const columnas = $$('[data-col]', f).map((i) => i.value.trim() || 'Precio');
    const precios = $$('[data-c="precios"] [data-fila]', f).map((l) => [$('[data-e]', l).value.trim(), ...$$('[data-v]', l).map((i) => i.value.trim()), ...(columnas.length && l.dataset.vence ? [l.dataset.vence] : [])]).filter((l) => l.slice(0, 1 + Math.max(1, columnas.length)).some(Boolean));
    r.oferta = { titulo: r.titulo, resumen: r.resumen, moneda: r.moneda, columnas, precios, unidad: r.unidad, condiciones: r.condiciones, vence: r.vence, flyer: x.oferta?.flyer || null };
  }
  if (t === 'excursion') {
    r.salidas = $$('[data-sale]', f).filter((i) => i.checked).map((i) => ({ id: i.dataset.sale, precio: $(`[data-precio-sale="${i.dataset.sale}"]`, f).value }));
    r.itinerario = prs('itinerario', 'hora', 'titulo');
    r.faq = prs('faq', 'p', 'r');
    r.flyer = x.flyer ?? undefined;
  }
  if (t === 'crucero') {
    r.cabinas = $$('[data-cabina]', f).map((i) => ({ nombre: i.dataset.cabina, precio: i.value }));
    r.itinerario = prs('itinerario', 'dia', 'titulo');
  }
  return r;
}
const previo = () => (S.ed?.slug ? lista(S.ed.tipo).find((x) => x.slug === S.ed.slug) || null : null);

async function abrirEditor(b) {
  S.ed = b;
  const ya = b.ya && lista(b.tipo).find((x) => x.slug === b.ya);
  // La foto que ya tiene ese hotel sirve también para la oferta nueva
  if (ya && !b.item.foto) Object.assign(b.item, { foto: ya.fotoTarjeta || ya.foto, fotoTarjeta: ya.fotoTarjeta });
  if (ya && b.slug && !b.limpio) Object.assign(b.item, { nombre: ya.nombre, lugar: ya.lugar ?? b.item.lugar, zona: ya.zona ?? b.item.zona });
  b.limpio = true;
  $('#inicio').hidden = true;
  $('#editor').hidden = false;
  if (location.hash !== '#editar') history.pushState(null, '', '#editar');
  scrollTo(0, 0);
  pintarEditor();
  if (!b.item.foto && b.blob && b.recorte && !b.subiendo) {
    const { x0, y0, x1, y1 } = b.recorte;
    if (x1 - x0 > 0.2 && y1 - y0 > 0.12 && (x1 - x0) * (y1 - y0) < 0.98) {
      const i = await abrirImagen(b.blob);
      const r = encajar({ x: x0 * i.width, y: y0 * i.height, w: (x1 - x0) * i.width, h: (y1 - y0) * i.height });
      if (r.w >= 560) await ponerFoto(b, b.blob, r);
    }
  }
}
// El rectángulo 4:3 más grande que cabe dentro de una zona
function encajar(z, k = 4 / 3) {
  const w = Math.min(z.w, z.h * k), h = w / k;
  return { x: z.x + (z.w - w) / 2, y: z.y + (z.h - h) / 2, w, h };
}

function pintarEditor() {
  const b = S.ed, x = b.item, p = previo(), T = TIPO[b.tipo];
  const ya = b.ya && lista(b.tipo).find((y) => y.slug === b.ya);
  const mini = S.d.miniaturas[x.fotoTarjeta || x.foto];
  const conFlyer = b.tipo === 'excursion' ? x.flyer : x.oferta?.flyer;
  b.claveAvisos = null;
  $('#editor').innerHTML = `<button class="lnk volver" type="button" data-hacer="volver">Volver a la lista</button>
  <div class="ed">
    <aside class="ed__lado">
      ${b.blob ? `<div class="ed__flyer"><img src="${urlDe(b.blob)}" alt="Flyer recibido"></div><p class="ayuda">Toca el flyer para acercarlo.</p>` : ''}
      ${b.texto ? `<div class="ed__msg">${esc(b.texto)}</div>` : ''}
      ${(b.blob || b.texto) && S.d.lector && !b.cuidado && b.recorte ? '<button class="lnk" type="button" data-hacer="cuidado" style="justify-self:start">Leer otra vez con más cuidado</button>' : ''}
      <div class="ed__vista"><h2 style="font-size:1.2rem;margin-bottom:.7rem">Así sale en la página</h2><div id="vista"><p class="ayuda">Aparece cuando tenga nombre y foto.</p></div></div>
    </aside>
    <form novalidate>
      <h1>${b.slug ? esc(p?.nombre || x.nombre) : T.nueva}</h1>
      ${ya ? `<div class="caso"><p><strong>${esc(ya.nombre)} ya está en la página:</strong> ${esc(cuando(ya))}, ${esc(precioDe(b.tipo, ya))}.</p>
        <label class="marca"><input type="radio" name="_caso" value="nueva"${b.slug ? '' : ' checked'}><span>Agregar esta como otra oferta</span></label>
        <label class="marca"><input type="radio" name="_caso" value="cambiar"${b.slug ? ' checked' : ''}><span>Cambiar la que ya está por esta</span></label></div>` : ''}
      ${b.dudas.length ? `<div class="caso" id="dudas"><p><strong>Fíjate en esto</strong></p><ul>${b.dudas.map((d) => `<li>${esc(d.motivo)}</li>`).join('')}</ul></div>` : ''}
      ${b.internos?.length ? `<details class="ayuda"><summary>Datos del mayorista que no se publican</summary>${b.internos.map(esc).join(' · ')}</details>` : ''}
      ${!b.slug && (b.blob || b.texto || b.nueva) ? `<label class="campo"><span>Tipo</span><select name="_tipo">${Object.entries(TIPO).map(([k, v]) => `<option value="${k}"${k === b.tipo ? ' selected' : ''}>${v.plural}</option>`).join('')}</select></label>` : ''}
      ${grupo('Foto', `<div class="fotoed">${mini ? `<img class="fotoed__img" src="${esc(mini)}" alt="Foto de la oferta">` : `<div class="fotoed__img">${b.subiendo ? 'Subiendo…' : 'Sin foto'}</div>`}<div><div class="enlaces"><button class="lnk" type="button" data-hacer="foto">${mini ? 'Cambiar foto' : 'Subir foto'}</button>${b.blob ? '<button class="lnk" type="button" data-hacer="recortar">Recortar del flyer</button>' : ''}</div><p class="ayuda">Que sea del lugar, grande y sin textos encima.</p></div></div>
        <input type="file" id="f-foto" accept="image/*" hidden>
        ${b.blob || conFlyer ? `<label class="marca"><input type="checkbox" id="c-flyer"${conFlyer ? ' checked' : ''}><span>Mostrar también el flyer completo<br><small class="ayuda">Solo si no tiene teléfonos, logo ni nombre del mayorista.</small></span></label>` : ''}`, 'foto')}
      ${FORMAS[b.tipo](x, b.tipo)}
      <div class="cierre"><div id="faltan"></div>
        ${b.blob || b.texto ? `<label class="marca"><input type="checkbox" id="c-comparado"${b.comparado ? ' checked' : ''}><span>Comparé los precios y las fechas con ${b.blob ? 'el flyer' : 'el mensaje'}</span></label>` : ''}
        <p class="error" role="alert" id="ed-error" hidden></p>
        <div class="acciones"><button class="btn btn--pizarra" type="submit">Publicar en la página</button><button class="btn btn--linea" type="button" data-hacer="previa">Ver página completa</button></div>
      </div>
    </form>
  </div>`;
  const MAPA = { fechas: 'titulo', precio: 'precios', ano: 'vence', año: 'vence', incluye: 'condiciones', deposito: 'deposito' };
  for (const d of b.dudas) {
    const c = MAPA[d.campo] || d.campo;
    const el = $(`[data-c="${CSS.escape(c)}"]`, $('#editor'));
    if (el?.classList.contains('campo')) {
      el.classList.add('duda');
      el.insertAdjacentHTML('beforeend', `<span class="pista">${esc(d.motivo)}</span>`);
    }
  }
  vista();
}

let relojVista, pedidoVista = 0;
function vista() {
  avisar();
  clearTimeout(relojVista);
  relojVista = setTimeout(async () => {
    const n = ++pedidoVista;
    try {
      const d = await api('vista', { tipo: S.ed.tipo, slug: S.ed.slug, item: leerForma() });
      if (n !== pedidoVista || !S.ed) return;
      if (d.tarjeta) $('#vista').replaceChildren(marco(d.tarjeta));
    } catch { /* la vista previa puede esperar */ }
  }, 450);
}
function marco(html) {
  const f = Object.assign(document.createElement('iframe'), { title: 'Vista previa de la tarjeta' });
  f.setAttribute('sandbox', 'allow-same-origin');
  f.srcdoc = `<!doctype html><link rel="stylesheet" href="/css/estilos.css"><style>body{padding:4px;background:#fff;max-width:360px;overflow:hidden}a{pointer-events:none}</style>${html}`;
  f.onload = () => { const m = () => { if (f.contentDocument?.body) f.style.height = `${f.contentDocument.body.scrollHeight + 8}px`; }; m(); $$('img', f.contentDocument).forEach((i) => (i.onload = m)); setTimeout(m, 400); };
  return f;
}
// Errores y avisos con las mismas reglas del servidor. Los errores salen después del primer intento.
function avisar() {
  const b = S.ed;
  const p = previo();
  const r = revisar(b.tipo, limpiar(b.tipo, { ...leerForma(), slug: b.slug || 'x' }, p), { previo: p });
  const f = $('#editor form');
  $$('.mal', f).forEach((x) => x.classList.remove('mal'));
  $$('.pista--mal', f).forEach((x) => x.remove());
  if (b.intento) for (const e of r.errores) {
    const el = $(`[data-c="${CSS.escape(e.campo)}"]`, f);
    if (!el) continue;
    el.classList.add('mal');
    el.insertAdjacentHTML('beforeend', `<span class="pista pista--mal">${esc(e.texto)}</span>`);
  }
  const clave = JSON.stringify(r.avisos);
  if (clave !== b.claveAvisos) {
    b.claveAvisos = clave;
    $('#faltan').innerHTML = r.avisos.length ? `<div class="aviso">${r.avisos.map((a) => `<p>${esc(a.texto)}</p>`).join('')}<label class="marca" style="margin-top:.5rem"><input type="checkbox" id="c-avisos"><span>Lo revisé y está bien</span></label></div>` : '';
  }
  return r;
}
async function ponerFoto(b, blob, r = null) {
  b.subiendo = true;
  try {
    const { slug, w } = await subirFoto(blob, { r, alt: b.item.nombre || '', propia: b.tipo === 'excursion' });
    Object.assign(b.item, leerSiEs(b), { foto: slug, fotoTarjeta: slug });
    if (w < 700) tostada('Esa foto es pequeña y puede salir borrosa. Si tienes una más grande, cámbiala.');
  } catch (e) {
    tostada(e.message);
  }
  b.subiendo = false;
  if (S.ed === b) pintarEditor();
}
const leerSiEs = (b) => (S.ed === b && $('#editor form') ? leerForma() : {});
function repintar(cambio) {
  Object.assign(S.ed.item, leerForma());
  cambio?.();
  pintarEditor();
}

/* Recorte */
const R = { img: null, caja: null, k: 1 };
async function recortar(blob) {
  const d = $('#d-recorte'), im = $('#recorte img'), c = $('.recorte__caja');
  im.src = urlDe(blob);
  await im.decode();
  d.showModal();
  R.k = im.naturalWidth / im.clientWidth;
  const [W, H] = [im.clientWidth, im.clientHeight];
  let z = encajar({ x: 0, y: 0, w: W, h: H * 0.6 });
  const poner = () => {
    Object.assign(c.style, { left: `${z.x}px`, top: `${z.y}px`, width: `${z.w}px`, height: `${z.h}px` });
    $('#recorte-aviso').hidden = z.w * R.k >= 700;
  };
  const mover = (dx, dy) => { z.x = Math.min(W - z.w, Math.max(0, z.x + dx)); z.y = Math.min(H - z.h, Math.max(0, z.y + dy)); poner(); };
  const medir = (w) => { z.w = Math.max(60, Math.min(w, W - z.x, (H - z.y) * (4 / 3))); z.h = z.w * 0.75; poner(); };
  c.onpointerdown = (e) => {
    e.preventDefault();
    c.setPointerCapture(e.pointerId);
    const esquina = e.target.tagName === 'I';
    let [px, py] = [e.clientX, e.clientY];
    const w0 = z.w, x0 = px;
    c.onpointermove = (m) => { if (esquina) medir(w0 + m.clientX - x0); else { mover(m.clientX - px, m.clientY - py); [px, py] = [m.clientX, m.clientY]; } };
    c.onpointerup = c.onpointercancel = () => (c.onpointermove = null);
  };
  c.onkeydown = (e) => {
    const p = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
    if (!p) return;
    e.preventDefault();
    if (e.shiftKey) medir(z.w + p[0] + p[1]);
    else mover(...p);
  };
  poner();
  return (await cerrado(d)) === 'si' ? { x: z.x * R.k, y: z.y * R.k, w: z.w * R.k, h: z.h * R.k } : null;
}

/* ── Publicar ─────────────────────────────────────────────────────────── */
async function publicar() {
  const b = S.ed;
  b.intento = true;
  const r = avisar();
  const err = $('#ed-error');
  const decir = (t, el) => { err.textContent = t; err.hidden = !t; el?.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
  if (r.errores.length) return decir(r.errores.length === 1 ? r.errores[0].texto : `Faltan ${r.errores.length} cosas, marcadas en rojo.`, $('.mal', $('#editor')));
  if ($('#c-comparado') && !$('#c-comparado').checked) return decir('Compara los precios y las fechas, y marca la casilla.');
  if ($('#c-avisos') && !$('#c-avisos').checked) return decir('Mira los avisos y marca que los revisaste.');
  const btn = $('#editor button[type=submit]');
  btn.disabled = true;
  btn.textContent = 'Publicando…';
  decir('');
  try {
    const antes = S.d.version;
    const d = await api('publicar', { accion: 'guardar', tipo: b.tipo, slug: b.slug, item: leerForma(), version: S.d.version, confirmado: true });
    S.tab = b.tipo;
    recibirDatos(d);
    if (S.cola.includes(b)) await quitarDeCola(b);
    const x = b.slug ? lista(b.tipo).find((y) => y.slug === b.slug) : lista(b.tipo).find((y) => y.slug === d.slug);
    listo('Publicado.', antes, x && !x.oculta ? TIPO[b.tipo].url(x) : null);
    S.cola.length ? abrirEditor(S.cola[0]) : volver();
  } catch (e) {
    btn.disabled = false;
    btn.textContent = 'Publicar en la página';
    if (e.d.cambio) {
      const d = await api('todo').catch(() => null);
      if (d) recibirDatos(d);
      return decir('Alguien publicó otro cambio hace un momento. Ya tienes lo último cargado: revisa y publica otra vez.');
    }
    decir((e.d.errores || e.d.avisos || []).map((x) => x.texto).join(' ') || e.message);
  }
}
function listo(texto, antes, url) {
  const t = tostada(texto, 14000);
  if (url) t.insertAdjacentHTML('beforeend', `<a href="${esc(url)}" target="_blank" rel="noopener">Ver en la página</a>`);
  const u = Object.assign(document.createElement('button'), { className: 'lnk', type: 'button', textContent: 'Deshacer' });
  u.onclick = async () => {
    u.disabled = true;
    try { recibirDatos(await api('restaurar', { a: antes })); tostada('Deshecho. La página volvió a como estaba.'); } catch (e) { tostada(e.message); }
  };
  t.append(u);
}
async function accionFila(accion, tipo, slug) {
  const x = lista(tipo).find((y) => y.slug === slug);
  if (accion === 'editar') return abrirEditor({ tipo, slug, item: structuredClone(x), dudas: [], internos: [] });
  if (accion === 'quitar' && !(await confirmar(`¿Quitar “${x.nombre}”?`, 'Sale de la página y de esta lista. La puedes recuperar desde el historial.', 'Quitar'))) return;
  if (accion === 'mostrar' && vencida(tipo, x)) return tostada('Esa oferta ya venció. Edítala y ponle fechas nuevas.');
  try {
    const antes = S.d.version;
    recibirDatos(await api('publicar', { accion, tipo, slug, version: S.d.version }));
    listo({ esconder: 'Escondida.', mostrar: 'Ya sale en la página.', quitar: 'Quitada.' }[accion], antes);
  } catch (e) {
    if (e.d.cambio) recibirDatos(await api('todo'));
    tostada(e.d.cambio ? 'Alguien publicó otro cambio. Ya tienes lo último: inténtalo otra vez.' : e.message);
  }
}
function volver() {
  S.ed = null;
  $('#editor').hidden = true;
  $('#editor').innerHTML = '';
  $('#inicio').hidden = false;
  if (location.hash === '#editar') history.replaceState(null, '', location.pathname);
  pintar();
  scrollTo(0, 0);
}
async function salirEditor() {
  const b = S.ed;
  if (!b) return volver();
  if (S.cola.includes(b)) {
    Object.assign(b.item, leerForma());
    guardarCola(b);
  } else if (b.tocado && !(await confirmar('¿Salir sin publicar?', 'Lo que cambiaste aquí se pierde.', 'Salir'))) return history.pushState(null, '', '#editar');
  volver();
}

/* ── Diálogos ─────────────────────────────────────────────────────────── */
const cerrado = (d) => new Promise((ok) => d.addEventListener('close', () => { const v = d.returnValue; d.returnValue = ''; ok(v); }, { once: true }));
function confirmar(titulo, texto, boton) {
  const d = $('#d-confirmar');
  $('h2', d).textContent = titulo;
  $('p', d).textContent = texto;
  $('[value=si]', d).textContent = boton;
  d.showModal();
  return cerrado(d).then((v) => v === 'si');
}
let relojT;
function tostada(texto, ms = 7000) {
  const t = $('#tostada');
  t.innerHTML = `<span>${esc(texto)}</span>`;
  t.hidden = false;
  clearTimeout(relojT);
  relojT = setTimeout(() => (t.hidden = true), ms);
  return t;
}
async function abrirTexto(valor = '') {
  const d = $('#d-texto');
  $('#t-texto').value = valor;
  d.showModal();
  if ((await cerrado(d)) !== 'si') return;
  const texto = $('#t-texto').value.trim();
  if (texto) S.d.lector ? leer({ nombre: 'el mensaje', texto }) : falloLectura({ nombre: 'El mensaje', blobs: [], texto, motivo: 'la lectura automática no está activa' });
}
async function abrirHistorial() {
  const d = $('#d-historial');
  $('#l-historial').innerHTML = '<li>Cargando…</li>';
  d.showModal();
  try {
    const { historial } = await api('historial');
    const linea = (h, i) => `<li><span>${esc(h.que)}<br><small>${esc(h.quien)}, ${new Date(h.fecha).toLocaleString('es-DO', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })}</small></span>${i ? `<button class="lnk" type="button" data-version="${h.version}">Volver a esta</button>` : '<small>Ahora</small>'}</li>`;
    $('#l-historial').innerHTML = historial.length ? historial.map(linea).join('') + '<li><span>Como estaba antes de usar el panel</span><button class="lnk" type="button" data-version="0">Volver a esta</button></li>' : '<li>Todavía no se ha publicado nada desde el panel.</li>';
  } catch (e) {
    $('#l-historial').innerHTML = `<li class="error">${esc(e.message)}</li>`;
  }
}

/* ── Eventos ──────────────────────────────────────────────────────────── */
$('#soltar').addEventListener('click', (e) => { if (!e.target.closest('button, li')) $('#archivos').click(); });
$('#elegir').onclick = () => $('#archivos').click();
$('#archivos').onchange = (e) => { recibir([...e.target.files]); e.target.value = ''; };
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-abrir]');
  if (a) return a.dataset.abrir === 'texto' ? abrirTexto() : abrirHistorial();
});
$('#pestanas').onclick = (e) => { const t = e.target.closest('[data-tab]'); if (t) { S.tab = t.dataset.tab; pintar(); } };
$('#agregar').onclick = () => abrirEditor({ tipo: S.tab, slug: null, nueva: true, item: vacio(S.tab), dudas: [], internos: [] });
for (const z of ['#filas', '#viejas']) $(z).addEventListener('click', (e) => { const b = e.target.closest('[data-hacer]'), f = e.target.closest('.fila'); if (b) accionFila(b.dataset.hacer, f.dataset.tipo, f.dataset.slug); });
$('#cola-filas').onclick = async (e) => {
  const b = e.target.closest('[data-hacer]');
  if (!b) return;
  const x = S.cola.find((y) => String(y.id) === e.target.closest('.fila').dataset.id);
  if (b.dataset.hacer === 'revisar') abrirEditor(x);
  else if (await confirmar('¿Descartar esta oferta?', 'No se publica y sale de la lista por revisar.', 'Descartar')) quitarDeCola(x);
};
$('#l-historial').onclick = async (e) => {
  const v = e.target.dataset.version;
  if (v === undefined) return;
  e.target.disabled = true;
  try { recibirDatos(await api('restaurar', { a: Number(v) })); $('#d-historial').close(); tostada('Listo. La página volvió a esa versión.'); } catch (x) { tostada(x.message); }
};
$('#editor').addEventListener('input', (e) => {
  const b = S.ed;
  b.tocado = true;
  $('#ed-error').hidden = true;
  const n = e.target.name;
  if (n === '_tipo') return repintar(() => { const a = b.item; b.tipo = e.target.value; b.slug = null; b.ya = null; b.item = { ...vacio(b.tipo), nombre: a.nombre, foto: a.foto, fotoTarjeta: a.fotoTarjeta }; });
  if (n === '_caso') return repintar(() => { b.slug = e.target.value === 'cambiar' ? b.ya : null; });
  if (e.target.id === 'c-comparado') b.comparado = e.target.checked;
  if (e.target.id === 'c-avisos' || e.target.id === 'c-comparado' || e.target.type === 'file') return;
  if (e.target.id === 'c-flyer') return ponerFlyer(e.target.checked);
  if (S.cola.includes(b)) { clearTimeout(b.reloj); b.reloj = setTimeout(() => { if (S.ed !== b) return; const { reloj, ...g } = b; guardarCola({ ...g, item: { ...b.item, ...leerForma() } }); }, 800); }
  vista();
});
async function ponerFlyer(si) {
  const b = S.ed;
  const poner = (s) => { if (b.tipo === 'excursion') b.item.flyer = s; else { b.item.oferta = { ...b.item.oferta, flyer: s }; if (!s) b.item.foto = b.item.fotoTarjeta || b.item.foto; } };
  if (!si) return repintar(() => poner(null));
  if (!b.blob) return repintar(() => poner(b.tipo === 'excursion' ? previo()?.flyer : previo()?.oferta?.flyer));
  try {
    b.flyerSubido ||= (await subirFoto(b.blob, { flyer: true, alt: `Flyer de ${b.item.nombre || 'la oferta'}` })).slug;
    if (S.ed === b) repintar(() => poner(b.flyerSubido));
  } catch (e) {
    $('#c-flyer').checked = false;
    tostada(e.message);
  }
}
$('#editor').addEventListener('change', async (e) => {
  if (e.target.id !== 'f-foto' || !e.target.files[0]) return;
  const f = e.target.files[0], b = S.ed;
  try { await abrirImagen(f); } catch { return tostada('No pude abrir esa foto. Guárdala como JPG o PNG.'); }
  b.tocado = true;
  ponerFoto(b, f);
});
$('#editor').addEventListener('submit', (e) => { e.preventDefault(); publicar(); });
$('#editor').addEventListener('click', async (e) => {
  const b = S.ed;
  if (e.target.closest('.ed__flyer')) return $('.ed__flyer').classList.toggle('zoom');
  if (e.target.matches('[data-quitar]')) { e.target.closest('[data-fila]').remove(); b.tocado = true; return vista(); }
  if (e.target.matches('[data-mas]')) return repintar(() => b.item.oferta.precios.push(['', '']));
  if (e.target.matches('[data-mascol]')) return repintar(() => { const o = b.item.oferta; const n = Math.max(1, o.columnas.length); o.columnas = o.columnas.length ? [...o.columnas, 'Otra'] : ['Doble', 'Sencilla']; o.precios = o.precios.map((f) => [...f.slice(0, n + 1), '', ...f.slice(n + 1)]); });
  if (e.target.matches('[data-menoscol]')) return repintar(() => { const o = b.item.oferta; const n = o.columnas.length; o.columnas = n > 2 ? o.columnas.slice(0, -1) : []; o.precios = o.precios.map((f) => (n > 2 ? [...f.slice(0, n), ...f.slice(n + 1)] : f.slice(0, 2))); });
  if (e.target.matches('[data-maspar]')) { const z = e.target.closest('[data-pares]'), u = $$('[data-fila]', z).pop(); if (u) { const c = u.cloneNode(true); $$('textarea', c).forEach((t) => (t.value = '')); u.after(c); $('textarea', c).focus(); } return; }
  const h = e.target.closest('[data-hacer]')?.dataset.hacer;
  if (h === 'volver') salirEditor();
  if (h === 'foto') $('#f-foto').click();
  if (h === 'recortar') { const r = await recortar(b.blob); if (r) ponerFoto(b, b.blob, r); }
  if (h === 'cuidado') {
    volver();
    const n = await leer({ nombre: b.nombre || 'el flyer', blobs: b.blobs, texto: b.texto, cuidado: true, reemplaza: b });
    if (n[0] && !S.ed) abrirEditor(n[0]);
  }
  if (h === 'previa') {
    try {
      const d = await api('vista', { tipo: b.tipo, slug: b.slug, item: leerForma(), completa: true });
      if (!d.pagina) return tostada('Ponle nombre y foto para ver la página.');
      $('#d-pagina iframe').srcdoc = d.pagina;
      $('#d-pagina').showModal();
    } catch (x) { tostada(x.message); }
  }
});
addEventListener('popstate', () => { if (S.ed && location.hash !== '#editar') salirEditor(); });
addEventListener('beforeunload', (e) => { if (S.ed?.tocado && !S.cola.includes(S.ed)) e.preventDefault(); });

// Arrastrar y pegar en cualquier parte
let dentro = 0;
const sirve = (e) => S.d && !$('#app').hidden && [...(e.dataTransfer?.types || [])].some((t) => t === 'Files' || t === 'text/plain');
addEventListener('dragenter', (e) => { if (sirve(e)) { dentro++; $('#suelta').hidden = false; } });
addEventListener('dragleave', () => { if (--dentro <= 0) { dentro = 0; $('#suelta').hidden = true; } });
addEventListener('dragover', (e) => e.preventDefault());
addEventListener('drop', async (e) => {
  e.preventDefault();
  dentro = 0;
  $('#suelta').hidden = true;
  if (!sirve(e)) return;
  const f = [...e.dataTransfer.files], t = e.dataTransfer.getData('text/plain');
  // En el editor, una imagen suelta es la foto de esa oferta
  if (S.ed && f[0]?.type.startsWith('image/')) return ponerFoto(S.ed, f[0]);
  if (S.ed) return tostada('Termina esta oferta y suelta el archivo en la lista.');
  if (f.length) recibir(f);
  else if (t.trim().length > 15) abrirTexto(t);
});
addEventListener('paste', (e) => {
  if (!S.d || $('#app').hidden || S.ed || document.querySelector('dialog[open]') || e.target.closest?.('input, textarea')) return;
  const f = [...e.clipboardData.files], t = e.clipboardData.getData('text/plain');
  if (f.length) recibir(f);
  else if (t.trim().length > 15) abrirTexto(t);
});

/* ── Entrada ──────────────────────────────────────────────────────────── */
function mostrarEntrada(aviso = '') {
  $$('dialog[open]').forEach((d) => d.close());
  $('#entrar').hidden = false;
  $('#app').hidden = true;
  const p = $('#entrar .error');
  p.textContent = aviso;
  p.hidden = !aviso;
  try { $('#f-entrar').elements.nombre.value ||= localStorage.getItem('panel-nombre') || ''; } catch { /* sin almacenamiento */ }
}
async function arrancar() {
  let d;
  try {
    d = await api('todo');
  } catch (e) {
    return mostrarEntrada(e.estado === 401 ? '' : e.message);
  }
  $('#entrar').hidden = true;
  $('#app').hidden = false;
  $('#prueba').hidden = !d.prueba;
  if (!S.cola.length) S.cola = await cargarCola();
  recibirDatos(d);
  if (!d.lector) $('.soltar__txt p').textContent = 'La lectura automática no está activa. Puedes subir el flyer y llenar los datos a mano, con el flyer al lado.';
}
$('#f-entrar').onsubmit = async (e) => {
  e.preventDefault();
  const f = e.target, p = $('.error', f), b = $('button', f);
  b.disabled = true;
  p.hidden = true;
  try {
    await api('entrar', { nombre: f.elements.nombre.value, clave: f.elements.clave.value });
    try { localStorage.setItem('panel-nombre', f.elements.nombre.value.trim()); } catch { /* sin almacenamiento */ }
    f.elements.clave.value = '';
    await arrancar();
  } catch (x) {
    p.textContent = x.message;
    p.hidden = false;
  }
  b.disabled = false;
};
$('#salir').onclick = async () => { await api('salir', {}).catch(() => {}); mostrarEntrada(); };
arrancar();
