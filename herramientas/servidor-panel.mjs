// Prueba el sitio completo con el panel, sin Netlify: páginas, funciones, guardado en memoria y un lector de mentira.
// Uso: node build.mjs && PANEL_CLAVE=una-clave-larga node herramientas/servidor-panel.mjs [puerto]
// Con ANTHROPIC_API_KEY en el entorno usa el lector de verdad.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const DIST = path.join(RAIZ, 'dist');
const PUERTO = Number(process.argv[2] || 4199);
process.env.PANEL_CLAVE ||= 'clave-de-prueba';

const mem = new Map();
globalThis.__ALMACEN__ = {
  async get(k, { type } = {}) {
    const v = mem.get(k);
    return v ? (type === 'json' ? JSON.parse(v.datos.toString()) : v.datos) : null;
  },
  async getWithMetadata(k) {
    const v = mem.get(k);
    return v ? { data: v.datos, metadata: v.metadata || {} } : null;
  },
  async set(k, v, { metadata } = {}) {
    mem.set(k, { datos: v instanceof Blob ? Buffer.from(await v.arrayBuffer()) : Buffer.from(v), metadata });
  },
  async setJSON(k, v) {
    mem.set(k, { datos: Buffer.from(JSON.stringify(v)) });
  },
  async delete(k) {
    mem.delete(k);
  },
};

if (!process.env.ANTHROPIC_API_KEY) {
  // Lector de mentira: responde lo que haya en LECTURA_FALSA (o un ejemplo) con la forma de la API
  const ejemplo = {
    ofertas: [
      {
        tipo: 'hotel', nombre: 'Hotel Prueba Bávaro', lugar: 'Bávaro, Punta Cana', zona: 'punta-cana', titulo: 'Del 26 al 28 de marzo de 2027', resumen: 'Desde RD$27,450 para 2 adultos', moneda: 'RD$', columnas: [],
        precios: [{ etiqueta: '2 adultos', valores: ['27,450'], vence: '' }, { etiqueta: '2 adultos + 1 niño', valores: ['33,900'], vence: '' }], unidad: '', condiciones: ['Plan todo incluido.'], fecha: '', vence: '2027-03-26', noches: '2', barco: '', deposito: '', imagen: 1,
        foto_en_flyer: { x0: 0, y0: 0, x1: 1, y1: 0.45 }, dudas: [{ campo: 'unidad', motivo: 'El flyer no dice si el precio es por persona o por la habitación.' }],
      },
    ],
    datos_del_mayorista: ['809-555-1234', 'Comisión 10 %'],
  };
  process.env.ANTHROPIC_API_KEY = 'prueba';
  process.env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${PUERTO}/__lector`;
  globalThis.__LECTURA__ = () => (process.env.LECTURA_FALSA && fs.existsSync(process.env.LECTURA_FALSA) ? JSON.parse(fs.readFileSync(process.env.LECTURA_FALSA, 'utf8')) : ejemplo);
}

const M = async (f) => (await import(path.join(RAIZ, f)));
const funciones = await Promise.all(['panel', 'panel-entrar', 'panel-leer', 'oferta-img'].map((f) => M(`netlify/functions/${f}.mjs`)));
const borde = await M('netlify/edge-functions/sitio.mjs');
const casa = (patrones, ruta) => [patrones].flat().some((p) => (p.endsWith('/*') ? ruta.startsWith(p.slice(0, -1)) || ruta === p.slice(0, -2) : p === ruta));
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.ics': 'text/calendar', '.xml': 'application/xml', '.txt': 'text/plain' };
const ctx = { deploy: { context: process.env.CONTEXTO || 'deploy-preview' } };

http
  .createServer(async (req, res) => {
    const partes = [];
    for await (const c of req) partes.push(c);
    const cuerpo = Buffer.concat(partes);
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (url.pathname === '/__lector/v1/messages') {
      const d = JSON.parse(cuerpo);
      globalThis.__PEDIDOS__ = [...(globalThis.__PEDIDOS__ || []), d];
      if (process.env.VER_LECTOR) console.log('lector', d.model, d.messages[0].content.map((x) => x.type).join(','));
      await new Promise((r) => setTimeout(r, 400));
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ content: [{ type: 'text', text: JSON.stringify(globalThis.__LECTURA__(d)) }] }));
    }
    const enviar = async (r) => {
      res.writeHead(r.status, Object.fromEntries(r.headers));
      res.end(Buffer.from(await r.arrayBuffer()));
    };
    try {
      const pedido = () => new Request(url, { method: req.method, headers: req.headers, ...(cuerpo.length && !['GET', 'HEAD'].includes(req.method) ? { body: cuerpo } : {}) });
      const f = funciones.find((x) => casa(x.config.path, url.pathname) && (!x.config.method || x.config.method === req.method));
      if (f) return await enviar(await f.default(pedido(), ctx));
      if (borde.config.method.includes(req.method) && casa(borde.config.path, url.pathname)) {
        const r = await borde.default(pedido(), ctx);
        if (r) return await enviar(r);
      }
    } catch (e) {
      console.error(e);
      res.writeHead(500);
      return res.end('error');
    }
    let archivo = path.join(DIST, decodeURIComponent(url.pathname));
    if (fs.existsSync(archivo) && fs.statSync(archivo).isDirectory()) archivo = path.join(archivo, 'index.html');
    const existe = fs.existsSync(archivo);
    res.writeHead(existe ? 200 : 404, { 'Content-Type': TIPOS[path.extname(existe ? archivo : '.html')] || 'application/octet-stream' });
    res.end(fs.readFileSync(existe ? archivo : path.join(DIST, '404.html')));
  })
  .listen(PUERTO, () => console.log(`Panel de prueba: http://localhost:${PUERTO}/panel/`));
