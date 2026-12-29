// Entrar y salir del panel. Va aparte para poder limitar los intentos.
import { almacen, contextoDe, leer } from '../lib/almacen.mjs';
import { claveCorrecta, claveSegura, abrir, cerrar, json, origenValido } from '../lib/sesion.mjs';

const MAX = 8; // por conexión
const MAX_TOTAL = 60; // entre todas, por si prueban claves desde muchas a la vez
const VENTANA = 15 * 60e3;

export default async (req, ctx) => {
  if (!origenValido(req)) return json({ error: 'Pedido no válido.' }, 403);
  if (new URL(req.url).pathname.endsWith('/salir')) return json({ ok: true }, 200, { 'Set-Cookie': cerrar() });
  if (!claveSegura()) return json({ error: 'El panel todavía no tiene clave. Hay que crear PANEL_CLAVE en Netlify (mínimo 10 caracteres).', sinClave: true }, 503);
  const a = almacen(contextoDe(ctx));
  const ahora = Date.now();
  const fallos = ((await leer(a, 'intentos')) || []).filter((f) => ahora - f.t < VENTANA);
  const ip = ctx?.ip || 'x';
  if (fallos.length >= MAX_TOTAL || fallos.filter((f) => f.ip === ip).length >= MAX) return json({ error: 'Demasiados intentos. Espera 15 minutos y prueba otra vez.' }, 429);
  const d = await req.json().catch(() => ({}));
  if (!claveCorrecta(d.clave)) {
    await a.setJSON('intentos', [...fallos, { t: ahora, ip }]);
    return json({ error: 'Esa clave no es. Revísala e inténtalo otra vez.' }, 401);
  }
  if (fallos.some((f) => f.ip === ip)) await a.setJSON('intentos', fallos.filter((f) => f.ip !== ip));
  const nombre = String(d.nombre || '').replace(/[^\p{L}\p{N} .'-]/gu, '').trim().slice(0, 40) || 'Panel';
  return json({ ok: true, nombre }, 200, { 'Set-Cookie': abrir(nombre) });
};

export const config = { path: ['/api/panel/entrar', '/api/panel/salir'], method: 'POST', rateLimit: { windowLimit: 12, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
