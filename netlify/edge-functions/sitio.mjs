// Sirve las páginas con lo último que publicó el panel, sin regenerar el sitio (y sin gastar un deploy).
// Si nadie ha publicado nada desde el panel, o si algo falla, Netlify entrega la página ya generada.
import { getStore } from '@netlify/blobs';
import { aplicar } from '../../contenido/estado.mjs';
import { rutas, calendarios, mapaDelSitio } from '../../plantillas/rutas.mjs';

const CABECERAS = {
  'Cache-Control': 'public, max-age=0, must-revalidate',
  'Netlify-CDN-Cache-Control': 'public, max-age=600, stale-while-revalidate=60',
  'Netlify-Cache-Tag': 'sitio',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

async function publicado(nombre) {
  if (globalThis.__ALMACEN__) return globalThis.__ALMACEN__.get('contenido', { type: 'json' });
  try {
    return await getStore({ name: nombre, consistency: 'strong' }).get('contenido', { type: 'json' });
  } catch (e) {
    if (!/strong|consistency/i.test(`${e?.name} ${e?.message}`)) throw e;
    return getStore(nombre).get('contenido', { type: 'json' });
  }
}

export default async (req, ctx) => {
  const c = await publicado(ctx?.deploy?.context === 'production' ? 'panel' : 'panel-prueba');
  if (!c) return undefined;

  const url = new URL(req.url);
  let ruta = url.pathname;
  const responder = (cuerpo, tipo) => new Response(cuerpo, { headers: { ...CABECERAS, 'Content-Type': tipo } });
  const ir = (a) => new Response(null, { status: 302, headers: { Location: a, 'Cache-Control': 'no-cache' } });

  // De aquí en adelante no hay ningún await: el contenido no se mezcla con el de otra visita.
  aplicar(c);
  const paginas = rutas();
  if (ruta === '/sitemap.xml') return responder(mapaDelSitio([...paginas].map(([r, p]) => ({ ruta: r, prioridad: p.prioridad }))), 'application/xml; charset=utf-8');
  const cal = calendarios().get(ruta);
  if (cal) return responder(cal(), 'text/calendar; charset=utf-8');
  if (!ruta.endsWith('/')) {
    if (ruta.includes('.')) return undefined;
    ruta += '/';
    if (paginas.has(ruta)) return ir(ruta + url.search);
  }
  const p = paginas.get(ruta);
  if (p) return responder(p.html(), 'text/html; charset=utf-8');
  // Ofertas que ya no están: a su lista, para que los enlaces compartidos no se caigan
  for (const s of ['/hoteles/', '/excursiones/', '/cruceros/']) if (ruta.startsWith(s) && ruta !== s) return ir(paginas.has(s) ? s : '/contacto/');
  return undefined;
};

export const config = {
  path: ['/', '/excursiones', '/excursiones/*', '/hoteles', '/hoteles/*', '/paquetes', '/paquetes/', '/cruceros', '/cruceros/*', '/reservar', '/reservar/', '/arma-tu-viaje/', '/como-reservar/', '/contacto/', '/terminos/', '/privacidad/', '/sitemap.xml'],
  method: ['GET', 'HEAD'],
  cache: 'manual',
  onError: 'bypass',
};
