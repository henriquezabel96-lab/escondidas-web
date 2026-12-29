// Todas las páginas del sitio en un solo lugar: ruta → función que devuelve el HTML.
// Las usa build.mjs (sitio generado) y netlify/edge-functions/sitio.mjs (sitio con lo que publica el panel).
import { sitio, excursiones, hoteles, cruceros, secciones } from '../contenido/datos.mjs';
import { visible } from './ui.mjs';
import { inicio } from './pag-inicio.mjs';
import { listado as excursionesListado, detalle as excursionDetalle, ficha as excursionFicha, ics } from './pag-excursiones.mjs';
import { reservar } from './pag-reservar.mjs';
import { listado as hotelesListado, ficha as hotelFicha } from './pag-hoteles.mjs';
import { paginaPaquetes, paginaCruceros, detalleCrucero } from './pag-viajes.mjs';
import { armaTuViaje } from './pag-viaje.mjs';
import { comoReservar, contacto, terminos, privacidad } from './pag-info.mjs';

export function rutas() {
  const r = new Map();
  const poner = (ruta, html, prioridad = '0.6') => r.set(ruta, { html, prioridad });
  poner('/', inicio, '1.0');
  poner('/excursiones/', excursionesListado, '0.9');
  for (const e of excursiones.filter(visible)) {
    poner(`/excursiones/${e.slug}/`, () => (e.detalle === false ? excursionFicha(e) : excursionDetalle(e)), e.estado === 'activa' ? '0.9' : '0.7');
  }
  poner('/reservar/', reservar, '0.8');
  poner('/hoteles/', hotelesListado, '0.8');
  for (const h of hoteles) poner(`/hoteles/${h.slug}/`, () => hotelFicha(h), '0.7');
  poner('/arma-tu-viaje/', () => armaTuViaje(), '0.8');
  if (secciones.paquetes) poner('/paquetes/', paginaPaquetes, '0.7');
  if (secciones.cruceros) {
    poner('/cruceros/', paginaCruceros, '0.7');
    for (const c of cruceros) poner(`/cruceros/${c.slug}/`, () => detalleCrucero(c), '0.7');
  }
  poner('/como-reservar/', comoReservar, '0.7');
  poner('/contacto/', contacto, '0.7');
  poner('/terminos/', terminos, '0.3');
  poner('/privacidad/', privacidad, '0.3');
  return r;
}

// Archivos de calendario de cada excursión con fecha
export const calendarios = () =>
  new Map(excursiones.filter((e) => visible(e) && e.fecha).map((e) => [`/excursiones/${e.slug}/${e.slug}.ics`, () => ics(e)]));

export function mapaDelSitio(paginas, hoy = new Date().toISOString().slice(0, 10)) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paginas.map((p) => `  <url><loc>${sitio.url}${p.ruta}</loc><lastmod>${hoy}</lastmod><priority>${p.prioridad}</priority></url>`).join('\n')}
</urlset>
`;
}
