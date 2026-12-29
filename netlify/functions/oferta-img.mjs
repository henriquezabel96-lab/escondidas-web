// Fotos que sube la secretaria. El nombre nunca se repite, así que se guardan en caché para siempre.
import { almacen, contextoDe } from '../lib/almacen.mjs';

export default async (req, ctx) => {
  const archivo = new URL(req.url).pathname.split('/').pop();
  if (!/^p-[0-9a-f]{12}-\d{3,4}\.webp$/.test(archivo)) return new Response('No existe', { status: 404 });
  const r = await almacen(contextoDe(ctx)).getWithMetadata(`img/${archivo}`, { type: 'arrayBuffer' });
  if (!r) return new Response('No existe', { status: 404 });
  return new Response(r.data, {
    headers: {
      'Content-Type': r.metadata?.tipo === 'image/jpeg' ? 'image/jpeg' : 'image/webp',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Netlify-CDN-Cache-Control': 'public, durable, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
};

export const config = { path: '/oferta-img/*' };
