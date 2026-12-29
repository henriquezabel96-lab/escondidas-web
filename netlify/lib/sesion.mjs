// Entrada al panel: una clave (PANEL_CLAVE en Netlify) y una cookie firmada de 12 horas.
// La firma sale de la misma clave: si se cambia la clave, se cierran todas las sesiones.
import crypto from 'node:crypto';

const COOKIE = 'esc_panel';
const HORAS = 12;
export const clave = () => (process.env.PANEL_CLAVE || '').trim();
export const claveSegura = () => clave().length >= 10;
const firma = (t) => crypto.createHmac('sha256', `esc-panel:${clave()}`).update(t).digest('base64url');
const igual = (a, b) => {
  const h = (x) => crypto.createHash('sha256').update(String(x)).digest();
  return crypto.timingSafeEqual(h(a), h(b));
};
export const claveCorrecta = (x) => claveSegura() && igual(String(x || '').trim(), clave());

export function abrir(nombre) {
  const cuerpo = Buffer.from(JSON.stringify({ n: nombre, x: Date.now() + HORAS * 3600e3 })).toString('base64url');
  return `${COOKIE}=${cuerpo}.${firma(cuerpo)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${HORAS * 3600}`;
}
export const cerrar = () => `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;

export function sesion(req) {
  if (!claveSegura()) return null;
  const c = (req.headers.get('cookie') || '').split(/;\s*/).find((x) => x.startsWith(`${COOKIE}=`));
  const [cuerpo, f] = (c || '').slice(COOKIE.length + 1).split('.');
  if (!cuerpo || !f || !igual(f, firma(cuerpo))) return null;
  try {
    const d = JSON.parse(Buffer.from(cuerpo, 'base64url').toString('utf8'));
    return d.x > Date.now() ? { nombre: d.n } : null;
  } catch {
    return null;
  }
}

export const json = (d, estado = 200, cabeceras = {}) =>
  new Response(JSON.stringify(d), { status: estado, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cabeceras } });

// Los cambios solo se aceptan desde el propio panel
export function origenValido(req) {
  if (req.headers.get('x-panel') !== '1') return false;
  const o = req.headers.get('origin');
  return !o || new URL(o).host === new URL(req.url).host;
}
