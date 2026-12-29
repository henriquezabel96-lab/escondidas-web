// Guardado del panel en Netlify Blobs. En vistas previas usa un almacén aparte para no tocar la página real.
import { getStore } from '@netlify/blobs';

export function almacen(contexto) {
  if (globalThis.__ALMACEN__) return globalThis.__ALMACEN__; // pruebas locales
  const produccion = contexto === 'production';
  return getStore({ name: produccion ? 'panel' : 'panel-prueba', consistency: 'strong' });
}
export const contextoDe = (ctx) => ctx?.deploy?.context || globalThis.Netlify?.env?.get?.('CONTEXT') || globalThis.process?.env?.CONTEXT || 'dev';
export const leer = (a, clave) => a.get(clave, { type: 'json' });
export const TTL_VERSIONES = 40;
