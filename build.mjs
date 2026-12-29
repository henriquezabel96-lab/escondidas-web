// Genera el sitio completo en /dist a partir de contenido/datos.mjs y las plantillas.
// Uso: node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import { sitio, hoteles, hotelesRetirados, secciones } from './contenido/datos.mjs';

const RAIZ = path.dirname(fileURLToPath(import.meta.url));
const DIST = process.env.DIST || path.join(RAIZ, 'dist');

// Huella de los estilos y scripts, para que el navegador pida la versión nueva cuando cambian.
// Se escribe antes de cargar las plantillas porque ellas (y la función Edge) la leen de aquí.
const huella = crypto.createHash('sha256');
for (const f of ['public/css/estilos.css', 'public/js/app.js', 'public/js/viaje.js']) huella.update(fs.readFileSync(path.join(RAIZ, f)));
const V = huella.digest('hex').slice(0, 8);
fs.writeFileSync(path.join(RAIZ, 'plantillas/version.json'), JSON.stringify({ v: V }) + '\n');
const { sprite, BORRADOR } = await import('./plantillas/ui.mjs');
const { rutas, calendarios, mapaDelSitio } = await import('./plantillas/rutas.mjs');
const { creditos, gracias, noEncontrada } = await import('./plantillas/pag-info.mjs');
const { paginaPaquetes, paginaCruceros, formCrucero } = await import('./plantillas/pag-viajes.mjs');

fs.rmSync(DIST, { recursive: true, force: true });
fs.cpSync(path.join(RAIZ, 'public'), DIST, { recursive: true });
fs.writeFileSync(path.join(DIST, 'img/iconos.svg'), sprite());
fs.rmSync(path.join(DIST, 'img/f/manifest.json'), { force: true });

const paginas = [];
function escribir(ruta, html, { mapa = true, prioridad = '0.6' } = {}) {
  const archivo = ruta.endsWith('.html') ? path.join(DIST, ruta) : path.join(DIST, ruta, 'index.html');
  fs.mkdirSync(path.dirname(archivo), { recursive: true });
  fs.writeFileSync(archivo, html);
  if (mapa) paginas.push({ ruta, prioridad });
}

const choque = hotelesRetirados.filter((r) => hoteles.some((h) => h.slug === r));
if (choque.length) throw new Error(`Hoteles retirados que siguen publicados: ${choque.join(', ')}`);
for (const [ruta, { html, prioridad }] of rutas()) escribir(ruta, html(), { prioridad });
for (const [ruta, texto] of calendarios()) fs.writeFileSync(path.join(DIST, ruta), texto());
escribir('/gracias/', gracias(), { mapa: false });
escribir('/404.html', noEncontrada(), { mapa: false });

// Créditos: solo las fotos que de verdad aparecen en el sitio
const usadas = new Set();
for (const archivo of fs.readdirSync(DIST, { recursive: true })) {
  if (!String(archivo).endsWith('.html')) continue;
  const html = fs.readFileSync(path.join(DIST, String(archivo)), 'utf8');
  for (const m of html.matchAll(/\/img\/f\/([a-z0-9-]+?)-\d+\.webp/g)) usadas.add(m[1]);
}
escribir('/creditos/', creditos([...usadas]), { prioridad: '0.2' });
// Quitar del deploy las fotos que no se usan
for (const f of fs.readdirSync(path.join(DIST, 'img/f'))) {
  const slug = f.replace(/-\d+\.webp$/, '');
  if (!usadas.has(slug)) fs.rmSync(path.join(DIST, 'img/f', f));
}

// ── Archivos para Netlify ────────────────────────────────────────────────────
const ig = `https://www.instagram.com/${sitio.redes.instagram}/`;
fs.writeFileSync(
  path.join(DIST, '_redirects'),
  `# Enlaces viejos y cortos (los de la bio y los posts siguen funcionando)
/macao                /excursiones/macao/          301
/macao/*              /excursiones/macao/          301
/excursion-macao      /excursiones/macao/          301
/reservar/macao       /reservar/?excursion=macao   302
/viaje                /arma-tu-viaje/              301
/viajes               /arma-tu-viaje/              301
/itinerario           /arma-tu-viaje/              301
/wa                   https://wa.me/${sitio.whatsapp[0].numero}   302
/whatsapp             https://wa.me/${sitio.whatsapp[0].numero}   302
/ig                   ${ig}   302
/instagram            ${ig}   302
${hotelesRetirados.length ? `
# Ofertas de hotel que ya terminaron: el enlace lleva a la lista de hoteles
${hotelesRetirados.map((r) => `/hoteles/${r}/   /hoteles/   302\n/hoteles/${r}    /hoteles/   302`).join('\n')}` : ''}
${secciones.cruceros ? '' : `
# Secciones apagadas: los enlaces ya compartidos no se caen
/cruceros             /contacto/                   302
/cruceros/*           /contacto/                   302`}

# Páginas de la web anterior en Hostinger (página "Coming soon", 2024)
/services             /                            301
/contact              /contacto/                   301
/destinations         /excursiones/                301
/explore-the-world-with-escondidas-multiservices-travel-agency                 /   301
/explore-the-world-with-escondidas-multiservices-your-trusted-travel-agency    /   301
`
);

fs.writeFileSync(
  path.join(DIST, '_headers'),
  `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()

/fonts/*
  Cache-Control: public, max-age=31536000, immutable
/css/*
  Cache-Control: public, max-age=31536000, immutable
/js/*
  Cache-Control: public, max-age=31536000, immutable
/img/*
  Cache-Control: public, max-age=604800
/video/*
  Cache-Control: public, max-age=604800
/panel/*
  X-Robots-Tag: noindex, nofollow
  Cache-Control: no-cache
/formularios.html
  X-Robots-Tag: noindex
`
);

fs.writeFileSync(
  path.join(DIST, 'robots.txt'),
  BORRADOR
    ? `# Vista previa: no indexar todavía\nUser-agent: *\nDisallow: /\n`
    : `User-agent: *\nAllow: /\n\nSitemap: ${sitio.url}/sitemap.xml\n`
);

// El panel avisa con las mismas reglas que usa el servidor
fs.copyFileSync(path.join(RAIZ, 'contenido/validar.mjs'), path.join(DIST, 'panel/validar.mjs'));

fs.writeFileSync(path.join(DIST, 'sitemap.xml'), mapaDelSitio(paginas));

// Netlify solo recibe los formularios que ve en el HTML generado. Las secciones de paquetes y cruceros
// las puede encender el panel sin regenerar el sitio, así que sus formularios se declaran aquí.
const formularios = [paginaPaquetes(), paginaCruceros(), formCrucero({ grupo: { nombre: '', barco: '' } })]
  .join('\n')
  .match(/<form[\s\S]*?<\/form>/g);
fs.writeFileSync(path.join(DIST, 'formularios.html'), `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Formularios</title></head><body hidden>${formularios.join('\n')}</body></html>`);

fs.writeFileSync(
  path.join(DIST, 'manifest.webmanifest'),
  JSON.stringify(
    {
      name: sitio.nombre,
      short_name: sitio.nombreCorto,
      lang: 'es-DO',
      start_url: '/',
      display: 'standalone',
      background_color: '#28353B',
      theme_color: '#28353B',
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
      ],
    },
    null,
    2
  )
);

const total = paginas.length + 2;
console.log(`Sitio generado en ${path.relative(RAIZ, DIST) || DIST} · ${total} páginas · borrador: ${BORRADOR}`);
