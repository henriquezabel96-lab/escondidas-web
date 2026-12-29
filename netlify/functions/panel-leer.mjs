// Recibe el flyer (imágenes) o el texto y devuelve las ofertas leídas, para revisar. No publica nada.
import { almacen, contextoDe, leer } from '../lib/almacen.mjs';
import { sesion, json, origenValido } from '../lib/sesion.mjs';
import { hayLector, leerOferta } from '../lib/lector.mjs';
import { hoyRD } from '../../contenido/validar.mjs';

// Tope del mes, para que la IA no se coma los créditos de Netlify. Cada página cuenta 1; la lectura con más cuidado, 10.
const TOPE = Number(process.env.PANEL_LECTURAS_MES || 200);

export default async (req, ctx) => {
  if (!origenValido(req)) return json({ error: 'Pedido no válido.' }, 403);
  if (!sesion(req)) return json({ error: 'Tu sesión se cerró. Entra otra vez.', sesion: false }, 401);
  if (!hayLector()) return json({ error: 'La lectura automática no está activa. Llena la oferta a mano, con el flyer al lado.', sinLector: true }, 503);
  const d = await req.json().catch(() => null);
  const imagenes = (d?.imagenes || []).slice(0, 5).filter((i) => ['image/jpeg', 'image/png', 'image/webp'].includes(i.tipo) && /^[A-Za-z0-9+/=]+$/.test(i.datos || ''));
  const texto = String(d?.texto || '').slice(0, 12000).trim();
  if (!imagenes.length && !texto) return json({ error: 'No llegó nada para leer.' }, 400);

  const a = almacen(contextoDe(ctx));
  const mes = hoyRD().slice(0, 7);
  const usadas = (await leer(a, `uso/${mes}`)) || 0;
  const cuesta = Math.max(1, imagenes.length) * (d.cuidado ? 10 : 1);
  if (usadas + cuesta > TOPE) return json({ error: d.cuidado ? 'No quedan lecturas con más cuidado este mes. Compara la oferta con el flyer a mano.' : 'Ya se usaron las lecturas de este mes. Llena esta oferta a mano.', sinLector: true }, 429);
  try {
    const r = await leerOferta({ imagenes, texto, cuidado: !!d.cuidado, hoy: hoyRD() });
    await a.setJSON(`uso/${mes}`, usadas + cuesta);
    return json({ ...r, usadas: usadas + cuesta, tope: TOPE });
  } catch (e) {
    console.error('panel-leer', e.estado || '', e.message, e.detalle || '');
    return json({ error: 'No pude leerlo ahora. Prueba otra vez o llena la oferta a mano.', sinLector: true }, 502);
  }
};

export const config = { path: '/api/panel/leer', method: 'POST', rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
