// Página de inicio (diseño de Juice, con los datos y las funciones del sitio)
import { sitio, excursiones, hoteles, zonas, otrosServicios, faqGeneral, testimonios } from '../contenido/datos.mjs';
import { pagina, agenciaLD, SVG } from './base.mjs';
import { esc, foto, wa, ig, ph, rd, fechaLarga, visible, hay } from './ui.mjs';
import { tablero, cuenta, pasos, faq, cierre, tarjetaHotel } from './componentes.mjs';

export function inicio() {
  // La próxima salida es la excursión activa con la fecha más cercana
  const activas = excursiones.filter((e) => e.estado === 'activa' && e.fecha).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const prox = activas[0];
  const preguntas = faq(faqGeneral, { id: 'preguntas-inicio', abrir: true });
  const voces = testimonios.filter(visible);
  const precioMin = (e) => e.salidas.map((s) => s.precio).filter(hay).sort((a, b) => a - b)[0];

  const cuerpo = `
<section class="hero" aria-labelledby="portada-t">
  <div class="hero-media" data-portada>
    <picture>
      <source media="(max-aspect-ratio: 1/1)" srcset="/video/portada-v.webp">
      <img class="hero-bg" src="/video/portada-h.webp" width="1280" height="720" alt="" fetchpriority="high">
    </picture>
    <video class="hero-bg" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" data-src-h="/video/portada-h.mp4" data-src-v="/video/portada-v.mp4"></video>
  </div>
  <div class="hero-scrim" aria-hidden="true"></div>
  <button class="hero-pausa" type="button" data-video-pausa aria-label="Pausar el video de fondo" hidden><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg></button>
  <div class="hero-content">
    <div class="hero-headline-pill">
      <h1 class="hero-headline" id="portada-t">
        <span class="hero-line-wrap"><span class="hero-line hero-line-1">Lo mejor de RD está escondido.</span></span>
        <span class="hero-line-wrap"><span class="hero-line hero-line-2">Vamos a buscarlo.</span></span>
      </h1>
    </div>
    <p class="hero-subline">Sueña, explora, descubre</p>
    <div class="hero-ctas">
      <a href="#salidas" class="btn-sm">Próximas salidas</a>
      <a href="/arma-tu-viaje/" class="btn-sm">Arma tu viaje</a>
    </div>
    ${
      prox
        ? `<a class="hero-next" href="/excursiones/${prox.slug}/">Próxima salida: ${esc(prox.nombreCorto || prox.nombre)}, ${esc(fechaLarga(prox.fecha, { anio: false }))}${precioMin(prox) ? `, desde <span data-dato="salidas:${prox.slug}:precio_santiago" data-formato="rd">${rd(precioMin(prox))}</span>` : ''} · ${cuenta(prox.fecha, { hora: prox.horaCuenta })}</a>`
        : ''
    }
  </div>
</section>

<section class="section section-pale" id="salidas">
  <div class="container">
    ${tablero(excursiones, {
      pie: `<p class="section-more">¿Quieres saber cuándo sale la próxima? <a class="enlace" href="/excursiones/#avisame">Avísame cuando haya fecha</a></p>`,
    })}
  </div>
</section>

<section class="section" id="arma-tu-viaje" aria-labelledby="arma-t">
  <div class="container">
    <div class="destination-panel" data-revelar-panel>
      <div class="destination-photo-wrap">${foto('macao-acantilado', { sizes: '(min-width: 1180px) 520px, 92vw', pos: '62% 50%' })}</div>
      <div class="destination-copy">
        <h2 class="destination-heading" id="arma-t">Arma tu viaje</h2>
        <p class="destination-intro">Elige destino y fecha, y te mostramos los hoteles con habitaciones disponibles.</p>
        <div class="destination-cta">
          <a href="/arma-tu-viaje/" class="btn-pill btn-teal"><span>Explorar destinos</span>${SVG.flecha}</a>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section" id="servicios" aria-labelledby="serv-t">
  <div class="container">
    <h2 class="section-heading" id="serv-t">Servicios</h2>
    <div class="services-grid">
      <a class="service-card" href="/excursiones/">
        <div class="service-photo-wrap">${foto('macao-grupo-buggies', { sizes: '(min-width: 1180px) 380px, 92vw' })}</div>
        <div class="service-body">
          <h3 class="card-title">Excursiones en grupo</h3>
          <p class="card-copy">Salidas en grupo desde Santiago y Puerto Plata, con transporte, comida y actividades incluidas.</p>
        </div>
      </a>
      <a class="service-card" href="/hoteles/">
        <div class="service-photo-wrap">${foto('hotel-hyatt-vivid', { sizes: '(min-width: 1180px) 380px, 92vw' })}</div>
        <div class="service-body">
          <h3 class="card-title">Hoteles y Resorts</h3>
          <p class="card-copy">Ofertas todo incluido en Punta Cana, Puerto Plata y más.</p>
        </div>
      </a>
      <a class="service-card" href="${wa('Hola, quiero cotizar un viaje internacional.')}" target="_blank" rel="noopener">
        <div class="service-photo-wrap">${foto('guatape', { sizes: '(min-width: 1180px) 380px, 92vw' })}</div>
        <div class="service-body">
          <h3 class="card-title">Viajes internacionales</h3>
          <p class="card-copy">Te cotizamos vuelo, hotel, traslados y excursiones fuera del país.</p>
        </div>
      </a>
    </div>
    <div class="services-more">
      <p>También te cotizamos</p>
      <div class="chips-row">${otrosServicios.map((s) => `<a class="btn-sm btn-sm--borde" href="${wa(s.mensaje)}" target="_blank" rel="noopener" title="${esc(s.texto)}">${esc(s.nombre)}</a>`).join('')}</div>
    </div>
  </div>
</section>

<section class="section section-pale" id="como-reservar" aria-labelledby="pasos-t">
  <div class="container">
    <h2 class="section-heading" id="pasos-t">Cómo reservar</h2>
    ${pasos()}
  </div>
</section>

<section class="section" id="hoteles" aria-labelledby="hot-t">
  <div class="container" data-carrusel>
    <h2 class="section-heading" id="hot-t">Hoteles en oferta</h2>
    <div class="hotels-track" data-pista>${hoteles.map((h) => tarjetaHotel(h, zonas)).join('')}</div>
    <div class="track-foot">
      <div class="track-ctrl">
        <button class="track-btn" type="button" data-prev aria-label="Ver hoteles anteriores"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg></button>
        <button class="track-btn" type="button" data-next aria-label="Ver más hoteles">${SVG.flecha}</button>
      </div>
      <div class="track-links"><a class="btn-pill btn-white-outline" href="/hoteles/">Ver todos los hoteles</a><a class="btn-pill btn-white-outline" href="/arma-tu-viaje/">Buscar hotel por fecha</a></div>
    </div>
  </div>
</section>

<section class="section section-pale" aria-labelledby="real-t">
  <div class="container">
    <h2 class="section-heading" id="real-t">Así se viven nuestras excursiones</h2>
    <div class="photo-strip" tabindex="0" role="region" aria-label="Fotos de viajeros, desliza para ver más">
      ${['macao-amigas-paz', 'macao-brindis', 'macao-buggy-saludo', 'buggy-casco', 'macao-amigas-risas']
        .map((s) => `<figure>${foto(s, { sizes: '(min-width: 1000px) 280px, 70vw' })}</figure>`)
        .join('')}
    </div>
    <p class="section-more">Fotos de viajeros de Escondidas en el camino a Macao. <a class="enlace" href="${ig()}" target="_blank" rel="noopener">Míranos en Instagram</a></p>
    ${
      voces.length
        ? `<div class="voces">${voces
            .map(
              (v) => `<figure class="voz"><blockquote>${hay(v.texto) ? `“${esc(v.texto)}”` : ph(null, 'Testimonio real de un cliente, con su permiso', { bloque: true })}</blockquote><figcaption>${hay(v.nombre) ? `${esc(v.nombre)} · ${esc(v.viaje)}` : ph(null, 'Nombre y viaje')}</figcaption></figure>`
            )
            .join('')}</div>`
        : ''
    }
  </div>
</section>

<section class="section" id="faq" aria-labelledby="faq-t">
  <div class="container">
    <h2 class="section-heading" id="faq-t">Preguntas frecuentes</h2>
    ${preguntas.html}
    <p class="section-more">¿Tienes otra duda? <a class="enlace" href="${wa('Hola, tengo una pregunta.')}" target="_blank" rel="noopener">Escríbenos por WhatsApp</a></p>
  </div>
</section>

${cierre()}
`;

  return pagina({
    ruta: '/',
    titulo: `${sitio.nombre} · Agencia de viajes en Santiago`,
    cuerpo,
    clase: 'pag-inicio',
    og: '/img/og/inicio.jpg',
    jsonld: [agenciaLD(), preguntas.ld],
  });
}
