// Estructura común: <head>, cabecera, menú, pie y botón flotante.
import { sitio, secciones } from '../contenido/datos.mjs';
import { esc, icono, ph, wa, ig, BORRADOR, telPrincipal } from './ui.mjs';

export const VERSION = Date.now().toString(36);
const ANIO = new Date().getFullYear();

export const NAV = [
  { href: '/excursiones/', texto: 'Excursiones' },
  { href: '/hoteles/', texto: 'Hoteles' },
  { href: '/arma-tu-viaje/', texto: 'Arma tu viaje' },
  ...(secciones.paquetes ? [{ href: '/paquetes/', texto: 'Paquetes' }] : []),
  ...(secciones.cruceros ? [{ href: '/cruceros/', texto: 'Cruceros' }] : []),
  { href: '/como-reservar/', texto: 'Cómo reservar' },
  { href: '/contacto/', texto: 'Contacto' },
];

const activo = (ruta, href) => (href !== '/' && ruta.startsWith(href) ? ' aria-current="page"' : '');

// Íconos del diseño (trazo fino, como en la propuesta de Juice)
export const SVG = {
  flecha: '<svg class="btn-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
  avion: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2L11 13"/><path d="M22 2L15 22L11 13L2 9L22 2Z"/></svg>',
  mas: '<svg class="faq-plus" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  chat: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
  tel: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  enviar: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
};

function cabecera(ruta) {
  return `<header class="cab" data-cab>
  <nav class="nav-pill" aria-label="Principal">
    <a href="/" class="nav-brand" aria-label="${esc(sitio.nombre)}, ir al inicio">
      <img class="nav-logo" src="/icon-192.png" width="34" height="34" alt="">
      <span class="nav-brand-name">Escondidas</span>
    </a>
    <div class="nav-links">${NAV.map((n) => `<a href="${n.href}" class="nav-link"${activo(ruta, n.href)}>${n.texto}</a>`).join('')}</div>
    <div class="nav-actions"><a href="/reservar/" class="btn-pill btn-slate">Reservar</a></div>
  </nav>
</header>`;
}

function pie() {
  const d = sitio.direccion;
  const w = sitio.whatsapp[0];
  return `<footer class="footer">
  <div class="container">
    <div class="footer-grid">
      <div class="footer-brand-col">
        <div class="footer-brand-row">
          <img class="footer-logo" src="/icon-192.png" width="44" height="44" alt="">
          <div class="footer-wordmark"><span class="wordmark-slate">escondidas</span><wbr><span class="wordmark-sand">multiservices</span></div>
        </div>
        <p class="footer-tagline">Sueña, explora, descubre.</p>
      </div>
      <nav aria-labelledby="pie-explora">
        <h2 class="footer-col-title" id="pie-explora">Explora</h2>
        <div class="footer-links">
          <a href="/" class="footer-link">Inicio</a>
          <a href="/excursiones/" class="footer-link">Excursiones</a>
          <a href="/excursiones/macao/" class="footer-link">Macao + Basílica de Higüey</a>
          <a href="/hoteles/" class="footer-link">Hoteles</a>
          <a href="/arma-tu-viaje/" class="footer-link">Arma tu viaje</a>
          ${secciones.paquetes ? '<a href="/paquetes/" class="footer-link">Paquetes</a>' : ''}
          ${secciones.cruceros ? '<a href="/cruceros/" class="footer-link">Cruceros</a>' : ''}
        </div>
      </nav>
      <nav aria-labelledby="pie-ayuda">
        <h2 class="footer-col-title" id="pie-ayuda">Ayuda</h2>
        <div class="footer-links">
          <a href="/reservar/" class="footer-link">Reservar un cupo</a>
          <a href="/como-reservar/" class="footer-link">Cómo reservar</a>
          <a href="/terminos/" class="footer-link">Términos y condiciones</a>
          <a href="/privacidad/" class="footer-link">Privacidad</a>
          <a href="/creditos/" class="footer-link">Créditos de fotos</a>
        </div>
      </nav>
      <div>
        <h2 class="footer-col-title">Contacto</h2>
        <div class="footer-links">
          <a href="${wa('', w.numero)}" target="_blank" rel="noopener" class="footer-link">${w.visible}</a>
          <a href="mailto:${sitio.correo}" class="footer-link">${sitio.correo}</a>
          <a href="${ig()}" target="_blank" rel="noopener" class="footer-link">Instagram: @${esc(sitio.redes.instagram)}</a>
        </div>
      </div>
    </div>
    <div class="footer-bottom">
      <address>
        <p>Oficina: ${esc(d.calle)}, ${esc(d.sector)}, Santiago</p>
        <p>${ph(sitio.horario, 'Horario por confirmar')}</p>
      </address>
      <p>© ${ANIO} ${esc(sitio.nombre)}. Precios por persona, sujetos a disponibilidad.</p>
    </div>
  </div>
</footer>`;
}

export function pagina({
  ruta,
  titulo,
  descripcion = sitio.descripcion,
  og = '/img/og/inicio.jpg',
  cuerpo,
  clase = '',
  jsonld = [],
  flotante = true,
  datos = null,
  scripts = [],
}) {
  const url = sitio.url + ruta;
  const tituloCompleto = ruta === '/' ? titulo : `${titulo} · ${sitio.nombreCorto}`;
  const ld = jsonld
    .filter(Boolean)
    .map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`)
    .join('\n');
  const config = {
    hoja: sitio.hoja,
    whatsapp: telPrincipal.numero,
    ...(datos || {}),
  };
  return `<!doctype html>
<html lang="es-DO">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(tituloCompleto)}</title>
<meta name="description" content="${esc(descripcion)}">
${BORRADOR ? '<meta name="robots" content="noindex">\n' : ''}<link rel="canonical" href="${esc(url)}">
<meta name="theme-color" content="#28353B">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(sitio.nombre)}">
<meta property="og:locale" content="es_DO">
<meta property="og:title" content="${esc(tituloCompleto)}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(sitio.url + og)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="preload" href="/fonts/jakarta-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/jakarta-600.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/estilos.css?v=${VERSION}">
<script>document.documentElement.classList.add('js')</script>
${ld}
</head>
<body class="${esc(clase)}">
<a class="saltar" href="#contenido">Saltar al contenido</a>
${cabecera(ruta)}
<main id="contenido" tabindex="-1">
${cuerpo}
</main>
${pie()}
${flotante ? `<aside aria-label="Contacto rápido"><a class="flotante wa-float" href="${wa('Hola, quiero información de un viaje.')}" target="_blank" rel="noopener" aria-label="Escribir por WhatsApp al ${telPrincipal.visible}">${SVG.enviar}</a></aside>` : ''}
${BORRADOR ? `<aside aria-label="Aviso de vista previa"><div class="aviso-borrador" role="note" data-aviso><span>${icono('lapiz')}Vista previa: los recuadros punteados son datos por confirmar.</span><button type="button" data-aviso-cerrar>Entendido</button></div></aside>` : ''}
<script type="application/json" id="config">${JSON.stringify(config).replace(/</g, '\\u003c')}</script>
<script src="/js/app.js?v=${VERSION}" defer></script>
${scripts.map((s) => `<script src="${s}?v=${VERSION}" defer></script>`).join('\n')}
</body>
</html>
`;
}

// Migas de pan (visibles + datos estructurados)
export function migas(items) {
  const html = `<nav class="migas" aria-label="Estás en"><ol>${items
    .map((it, i) =>
      i < items.length - 1 ? `<li><a href="${it.href}">${esc(it.texto)}</a></li>` : `<li><span aria-current="page">${esc(it.texto)}</span></li>`
    )
    .join('')}</ol></nav>`;
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.texto, item: sitio.url + it.href })),
  };
  return { html, ld };
}

export const agenciaLD = () => ({
  '@context': 'https://schema.org',
  '@type': 'TravelAgency',
  name: sitio.nombre,
  url: sitio.url,
  logo: `${sitio.url}/icon-512.png`,
  image: `${sitio.url}/img/og/inicio.jpg`,
  email: sitio.correo,
  telephone: '+1-829-817-8000',
  address: {
    '@type': 'PostalAddress',
    streetAddress: `${sitio.direccion.calle}, ${sitio.direccion.sector}`,
    addressLocality: 'Santiago de los Caballeros',
    addressCountry: 'DO',
  },
  areaServed: 'DO',
  sameAs: [`https://www.instagram.com/${sitio.redes.instagram}/`],
});
