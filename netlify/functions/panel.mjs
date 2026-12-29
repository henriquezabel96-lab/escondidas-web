// API del panel de ofertas: ver lo publicado, vista previa, subir fotos, publicar y deshacer.
import { purgeCache } from '@netlify/functions';
import crypto from 'node:crypto';
import { almacen, contextoDe, leer, TTL_VERSIONES } from '../lib/almacen.mjs';
import { sesion, json, origenValido } from '../lib/sesion.mjs';
import { hayLector } from '../lib/lector.mjs';
import { cambiar, ensayo } from '../lib/publicar.mjs';
import { limpiar, revisar } from '../../contenido/validar.mjs';
import { contenidoBase, aplicar } from '../../contenido/estado.mjs';
import { zonas, hoteles, excursiones, paquetes, cruceros } from '../../contenido/datos.mjs';
import { manifest, foto } from '../../plantillas/ui.mjs';
import { tarjetaHotel, tarjetaExcursion } from '../../plantillas/componentes.mjs';
import { ficha as fichaHotel } from '../../plantillas/pag-hoteles.mjs';
import { detalle, ficha as fichaExcursion } from '../../plantillas/pag-excursiones.mjs';
import { paginaPaquetes, detalleCrucero } from '../../plantillas/pag-viajes.mjs';

const actual = async (a) => (await leer(a, 'contenido')) || contenidoBase();
const miniatura = (c, slug) => {
  const m = c.fotos?.[slug] ? { ...c.fotos[slug], base: '/oferta-img/' } : manifest[slug];
  return m ? `${m.base || '/img/f/'}${slug}-${m.anchos[0]}.webp` : null;
};

// Sin etiquetas: limpia todo el sitio, también las páginas generadas que Netlify guarda hasta un año
async function limpiarCache() {
  if (globalThis.__ALMACEN__) return;
  for (let i = 0; i < 3; i++) {
    try {
      return await purgeCache();
    } catch (e) {
      console.error('purga', e.message);
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
}

async function guardar(a, c, { que, quien }) {
  const version = Date.now();
  const nuevo = { ...c, version, publicado: new Date(version).toISOString() };
  await a.setJSON(`version/${version}`, nuevo);
  await a.setJSON('contenido', nuevo);
  const h = [{ version, que, quien, fecha: nuevo.publicado }, ...((await leer(a, 'historial')) || [])];
  for (const v of h.slice(TTL_VERSIONES)) await a.delete(`version/${v.version}`);
  await a.setJSON('historial', h.slice(0, TTL_VERSIONES));
  await limpiarCache();
  return nuevo;
}

const paraPanel = (c, extra = {}) => ({
  version: c.version,
  hoteles: c.hoteles,
  excursiones: c.excursiones,
  paquetes: c.paquetes,
  cruceros: c.cruceros,
  miniaturas: Object.fromEntries(
    [...c.hoteles, ...c.excursiones, ...c.paquetes, ...c.cruceros].flatMap((x) => [x.fotoTarjeta, x.foto, x.flyer, x.oferta?.flyer]).filter(Boolean).map((s) => [s, miniatura(c, s)])
  ),
  ...extra,
});

const esImagen = (b) => (b.length > 12 && b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP' ? 'image/webp' : b[0] === 0xff && b[1] === 0xd8 ? 'image/jpeg' : null);

export default async (req, ctx) => {
  const s = sesion(req);
  if (!s) return json({ error: 'Entra con la clave.', sesion: false }, 401);
  const accion = new URL(req.url).pathname.split('/').pop();
  const a = almacen(contextoDe(ctx));
  if (req.method === 'GET') {
    if (accion === 'todo') return json(paraPanel(await actual(a), { zonas, nombre: s.nombre, lector: hayLector(), prueba: contextoDe(ctx) !== 'production' }));
    if (accion === 'historial') return json({ historial: (await leer(a, 'historial')) || [] });
    if (accion === 'respaldo') return json(await actual(a), 200, { 'Content-Disposition': `attachment; filename="ofertas-escondidas.json"` });
    return json({ error: 'No existe.' }, 404);
  }
  if (req.method !== 'POST' || !origenValido(req)) return json({ error: 'Pedido no válido.' }, 403);
  const d = await req.json().catch(() => null);
  if (!d) return json({ error: 'Pedido no válido.' }, 400);

  try {
    if (accion === 'foto') {
      const slug = `p-${crypto.randomBytes(6).toString('hex')}`;
      const archivos = (d.archivos || []).slice(0, 4).map((f) => ({ ancho: Math.round(Number(f.ancho)), datos: Buffer.from(String(f.datos || ''), 'base64') }));
      if (!archivos.length || archivos.some((f) => !(f.ancho >= 100 && f.ancho <= 2400) || !esImagen(f.datos) || f.datos.length > 1.5e6)) return json({ error: 'Esa foto no se pudo guardar. Prueba con otra.' }, 400);
      for (const f of archivos) await a.set(`img/${slug}-${f.ancho}.webp`, new Blob([f.datos]), { metadata: { tipo: esImagen(f.datos) } });
      const ficha = {
        w: Math.round(Number(d.w)) || 1200,
        h: Math.round(Number(d.h)) || 900,
        anchos: archivos.map((f) => f.ancho).sort((x, y) => x - y),
        color: /^#[0-9a-f]{6}$/i.test(d.color || '') ? d.color : '#8a9aa0',
        alt: String(d.alt || '').replace(/\s+/g, ' ').trim().slice(0, 160),
        credito: d.propia ? { autor: 'Escondidas Multiservices', licencia: 'Foto de una excursión de la agencia' } : { autor: 'Hotel o mayorista de la oferta', licencia: 'Material promocional' },
      };
      await a.setJSON(`ficha/${slug}`, ficha);
      return json({ slug, url: `/oferta-img/${slug}-${ficha.anchos[0]}.webp` });
    }

    const c = await actual(a);
    // Las fotos recién subidas se suman al contenido solo cuando una oferta las usa
    const fotosDe = async (item) => {
      const usadas = [item?.foto, item?.fotoTarjeta, item?.flyer, item?.oferta?.flyer].filter((x) => /^p-[0-9a-f]{12}$/.test(x || ''));
      const nuevas = {};
      for (const x of usadas) nuevas[x] = c.fotos?.[x] || (await leer(a, `ficha/${x}`));
      return Object.fromEntries(Object.entries(nuevas).filter(([, v]) => v));
    };

    if (accion === 'vista') {
      const previo = [...c.hoteles, ...c.excursiones, ...c.paquetes, ...c.cruceros].find((x) => x.slug === d.slug) || null;
      const x = limpiar(d.tipo, { ...d.item, slug: d.slug || 'vista-previa' }, previo);
      if (!x) return json({ error: 'Tipo desconocido.' }, 400);
      const r = revisar(d.tipo, x, { previo });
      const listo = (x.fotoTarjeta || x.foto) && x.nombre && (d.tipo !== 'excursion' || x.salidas.length);
      if (!listo) return json({ ...r, tarjeta: null });
      const fotos = { ...c.fotos, ...(await fotosDe(x)) };
      const k = { hotel: 'hoteles', 'day-pass': 'hoteles', excursion: 'excursiones', paquete: 'paquetes', crucero: 'cruceros' }[d.tipo];
      const y = { ...x, oculta: undefined };
      aplicar({ ...c, fotos, [k]: [y, ...c[k].filter((z) => z.slug !== y.slug)] });
      let tarjeta = null, pagina = null;
      try {
        if (k === 'hoteles') [tarjeta, pagina] = [tarjetaHotel(hoteles[0], zonas), fichaHotel(hoteles[0])];
        else if (k === 'excursiones') { const e = excursiones[0]; tarjeta = tarjetaExcursion({ ...e, destacada: false }); pagina = e.detalle === false ? fichaExcursion(e) : detalle(e); }
        else if (k === 'paquetes') { pagina = paginaPaquetes(); tarjeta = `<div class="paquetes">${pagina.match(/<article class="paquete"[\s\S]*?<\/article>/)?.[0] || ''}</div>`; }
        else [tarjeta, pagina] = [`<div style="border-radius:16px;overflow:hidden">${foto(cruceros[0].foto, { sizes: '360px' })}</div><h3 style="margin:1rem 0 .4rem">${y.nombre.replace(/[<>&]/g, '')}</h3>`, detalleCrucero(cruceros[0])];
      } catch (e) {
        console.error('vista', e.message);
      }
      aplicar(null);
      return json({ ...r, tarjeta, pagina: d.completa ? pagina : undefined });
    }

    if (accion === 'publicar') {
      if (d.version !== c.version) return json({ error: 'Alguien publicó otro cambio mientras editabas. Recarga el panel para ver lo último.', cambio: true }, 409);
      const nuevas = d.accion === 'guardar' ? await fotosDe(d.item) : {};
      const conFotos = { ...c, fotos: { ...c.fotos, ...nuevas } };
      const pedido = { ...d, fotoExiste: (x) => !!(conFotos.fotos[x] || manifest[x]) };
      const { contenido, que } = cambiar(conFotos, pedido);
      try {
        ensayo(contenido);
      } catch (e) {
        console.error('ensayo', e);
        return json({ error: 'La página no salió bien con ese cambio, así que no se publicó. Revisa los datos o avísale a Abel.' }, 422);
      } finally {
        aplicar(null);
      }
      const n = await guardar(a, contenido, { que, quien: s.nombre });
      return json({ ok: true, que, slug: pedido.slugFinal, ...paraPanel(n) });
    }

    if (accion === 'restaurar') {
      const v = Number(d.a);
      const h = (await leer(a, 'historial')) || [];
      const idx = h.findIndex((x) => x.version === v);
      const viejo = v === 0 ? contenidoBase() : idx >= 0 ? await leer(a, `version/${v}`) : null;
      if (!viejo) return json({ error: 'Esa versión ya no está guardada.' }, 404);
      try { ensayo(viejo); } finally { aplicar(null); }
      const n = await guardar(a, viejo, { que: v === 0 ? 'Volvió a las ofertas de antes del panel' : `Volvió a como estaba el ${new Date(v - 4 * 3600e3).toISOString().slice(0, 16).replace('T', ' ')}`, quien: s.nombre });
      return json({ ok: true, ...paraPanel(n) });
    }
    return json({ error: 'No existe.' }, 404);
  } catch (e) {
    if (e.publico) return json({ error: e.message, errores: e.errores, avisos: e.avisos }, 422);
    console.error('panel', accion, e);
    return json({ error: 'Algo falló de nuestro lado y no se publicó nada. Prueba otra vez.' }, 500);
  }
};

export const config = { path: ['/api/panel/todo', '/api/panel/historial', '/api/panel/respaldo', '/api/panel/foto', '/api/panel/vista', '/api/panel/publicar', '/api/panel/restaurar'] };
