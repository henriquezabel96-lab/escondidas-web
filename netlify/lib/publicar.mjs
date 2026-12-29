// Aplica un cambio del panel al contenido publicado. Pura: recibe lo que hay y devuelve lo que queda.
import { LISTA, limpiar, revisar, slugificar } from '../../contenido/validar.mjs';
import { aplicar } from '../../contenido/estado.mjs';
import { rutas, calendarios } from '../../plantillas/rutas.mjs';

const falla = (texto, extra = {}) => Object.assign(new Error(texto), { publico: true, ...extra });
const NOMBRE = { hotel: 'la oferta', 'day-pass': 'el day pass', excursion: 'la excursión', paquete: 'el paquete', crucero: 'el crucero' };

export function cambiar(actual, d) {
  const c = JSON.parse(JSON.stringify(actual));
  const lista = c[LISTA[d.tipo]];
  if (!lista) throw falla('Tipo de oferta desconocido.');
  const i = lista.findIndex((x) => x.slug === d.slug);
  const previo = i >= 0 ? lista[i] : null;
  let que = '';

  if (d.accion === 'guardar') {
    let slug = previo?.slug;
    if (!slug) {
      const base = (d.tipo === 'day-pass' ? 'day-pass-' : '') + (slugificar(d.item?.nombre) || 'oferta');
      slug = base;
      for (let n = 2; lista.some((x) => x.slug === slug); n++) slug = `${base}-${n}`;
    }
    const item = limpiar(d.tipo, { ...d.item, slug }, previo);
    const r = revisar(d.tipo, item, { previo });
    if (r.errores.length) throw falla('Hay datos por corregir.', { errores: r.errores });
    if (r.avisos.length && !d.confirmado) throw falla('Confirma los avisos antes de publicar.', { avisos: r.avisos });
    for (const s of [item.foto, item.fotoTarjeta, item.flyer, item.oferta?.flyer].filter(Boolean)) if (!d.fotoExiste(s)) throw falla('Una de las fotos no se subió bien. Súbela otra vez.');
    if (previo) lista[i] = item;
    else colocar(lista, item, d.tipo);
    que = `${previo ? 'Cambió' : 'Agregó'} ${NOMBRE[d.tipo]} “${item.nombre}”`;
    d.slugFinal = slug;
  } else if (d.accion === 'esconder' || d.accion === 'mostrar') {
    if (!previo) throw falla('Esa oferta ya no está.');
    previo.oculta = d.accion === 'esconder' || undefined;
    que = `${d.accion === 'esconder' ? 'Escondió' : 'Volvió a mostrar'} ${NOMBRE[d.tipo]} “${previo.nombre}”`;
  } else if (d.accion === 'quitar') {
    if (!previo) throw falla('Esa oferta ya no está.');
    lista.splice(i, 1);
    que = `Quitó ${NOMBRE[d.tipo]} “${previo.nombre}”`;
  } else throw falla('Acción desconocida.');

  if (!c.excursiones.some((e) => !e.oculta && e.estado === 'activa' && e.fecha)) throw falla('Tiene que quedar al menos una excursión con reservas abiertas: la portada y la página de reservas la usan.');
  return { contenido: c, que };
}

// Las ofertas nuevas entran en orden de fecha, antes de la primera que vence después
function colocar(lista, item, tipo) {
  const f = (x) => x.oferta?.vence || x.vence || x.fecha || '9999';
  const mismo = (x) => (tipo === 'day-pass') === (x.tipo === 'day-pass');
  let j = lista.findIndex((x) => mismo(x) && f(x) > f(item));
  if (j < 0) j = lista.reduce((m, x, k) => (mismo(x) ? k + 1 : m), 0) || (tipo === 'hotel' ? 0 : lista.length);
  lista.splice(j, 0, item);
}

// Genera todas las páginas con el contenido nuevo antes de publicarlo. Si una falla, no se publica nada.
export function ensayo(contenido) {
  aplicar(contenido);
  let n = 0;
  for (const [, { html }] of rutas()) {
    const h = html();
    if (typeof h !== 'string' || !h.includes('</html>')) throw new Error('página incompleta');
    n++;
  }
  for (const [, f] of calendarios()) f();
  return n;
}
