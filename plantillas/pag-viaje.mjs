// Arma tu viaje: destino → personas → fecha → hotel → día por día → enviar.
// Las fechas y precios vienen de contenido/bloqueos.json (hoja del mayorista, ver README).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { zonas, viaje } from '../contenido/datos.mjs';
import { pagina, migas } from './base.mjs';
import { esc, icono, wa, telPrincipal } from './ui.mjs';
import { formInicio, campo, contador, panelEnviado, cierre } from './componentes.mjs';

const RAIZ = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
export const MARGEN_DIAS = 2; // igual que herramientas/bloqueos.py: la agencia necesita tiempo para reservar

const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fecha = (iso) => new Date(`${iso}T12:00:00Z`);
const diaCorto = (iso) => {
  const d = fecha(iso);
  return `${DIAS[d.getUTCDay()]} ${d.getUTCDate()} ${MESES[d.getUTCMonth()]}`;
};

// Hoy en República Dominicana (UTC−4 todo el año), sin depender de la zona del servidor
export function hoyRD(ahora = Date.now()) {
  return new Date(ahora - 4 * 3600e3).toISOString().slice(0, 10);
}
export function desde(iso, dias) {
  const d = fecha(iso);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

export function leerBloqueos(archivo = path.join(RAIZ, 'contenido/bloqueos.json'), hoy = hoyRD()) {
  let d = { bloques: [], hoteles: {}, actualizado: null };
  try {
    d = JSON.parse(fs.readFileSync(archivo, 'utf8'));
  } catch {
    return d;
  }
  const corte = desde(hoy, MARGEN_DIAS);
  const ids = new Set(zonas.map((z) => z.id));
  const bloques = (d.bloques || []).filter((b) => b.entrada >= corte && d.hoteles[b.hotel] && ids.has(d.hoteles[b.hotel].zona));
  const usados = new Set(bloques.map((b) => b.hotel));
  const hoteles = Object.fromEntries(Object.entries(d.hoteles || {}).filter(([k]) => usados.has(k)));
  return { bloques, hoteles, actualizado: d.actualizado || null };
}

function porZona({ bloques, hoteles }) {
  return zonas
    .map((z) => {
      const bs = bloques.filter((b) => hoteles[b.hotel].zona === z.id);
      return { ...z, bloques: bs, fechas: [...new Set(bs.map((b) => b.entrada))].sort(), hoteles: new Set(bs.map((b) => b.hotel)).size };
    })
    .filter((z) => z.bloques.length);
}

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

// Lo que se ve sin JavaScript: las próximas fechas por destino y un botón de WhatsApp
function sinJs(lista) {
  return `<div class="viaje__sinjs" data-sin-js>
    <p>Estas son las próximas fechas con hoteles separados. Escríbenos con la que te guste y te mandamos los precios.</p>
    ${lista
      .map(
        (z) => `<h3>${esc(z.nombre)}</h3>
    <ul class="lista-check">${z.fechas
      .slice(0, 8)
      .map((f) => {
        const n = new Set(z.bloques.filter((b) => b.entrada === f).map((b) => b.hotel)).size;
        return `<li>${icono('calendario')}<span>${esc(diaCorto(f))}: ${plural(n, 'hotel', 'hoteles')}</span></li>`;
      })
      .join('')}</ul>`
      )
      .join('')}
    <a class="btn btn--arena" href="${wa('Hola, quiero armar un viaje. Mi destino y fecha son: ')}" target="_blank" rel="noopener">${icono('whatsapp')}<span>Pedir precios por WhatsApp</span></a>
  </div>`;
}

function paso(n, titulo, contenido, { id, oculto = false, extra = '' } = {}) {
  return `<fieldset class="viaje__paso" data-v="${id}"${oculto ? ' hidden' : ''}${extra}>
    <legend class="viaje__t" tabindex="-1"><span class="viaje__n" aria-hidden="true">${n}</span>${esc(titulo)}</legend>
    ${contenido}
  </fieldset>`;
}

export function armaTuViaje(datos = leerBloqueos()) {
  const m = migas([{ texto: 'Inicio', href: '/' }, { texto: 'Arma tu viaje', href: '/arma-tu-viaje/' }]);
  const lista = porZona(datos);

  const destinos = `<fieldset class="opciones opciones--sin-leyenda">
      <legend class="sr">Destino</legend>
      <div class="opciones__grid">
        ${lista
          .map(
            (z) => `<label class="opcion">
          <input type="radio" name="destino" value="${z.id}" required data-error="Elige a dónde quieres ir.">
          <span class="opcion__caja"><span class="opcion__t">${esc(z.nombre)}</span><span class="opcion__d">${plural(z.fechas.length, 'fecha', 'fechas')} · ${plural(z.hoteles, 'hotel', 'hoteles')}</span></span>
        </label>`
          )
          .join('')}
        <label class="opcion">
          <input type="radio" name="destino" value="otro" required data-error="Elige a dónde quieres ir.">
          <span class="opcion__caja"><span class="opcion__t">Otro destino</span><span class="opcion__d">Samaná, Miches, fuera del país…</span></span>
        </label>
      </div>
      <span class="campo__error" aria-live="polite"></span>
    </fieldset>
    <div class="viaje__aviso" data-v-otro hidden>
      <p>Dinos a dónde y cuándo quieres ir, y te mandamos opciones con precio.</p>
      <a class="btn btn--pizarra" href="${wa('Hola, quiero armar un viaje. Destino: \nFechas: \nPersonas: ')}" target="_blank" rel="noopener">${icono('whatsapp')}<span>Cotizar por WhatsApp</span></a>
    </div>`;

  const personas = `<div>
      ${contador({ nombre: 'adultos', etiqueta: 'Adultos', min: 1, max: 8, valor: 2 })}
      ${contador({ nombre: 'ninos', etiqueta: 'Niños', min: 0, max: 6, valor: 0, ayuda: 'Menores de 18 años' })}
    </div>
    <div data-v-edades hidden>${campo({ nombre: 'edades_ninos', etiqueta: 'Edades de los niños', ayuda: 'Por ejemplo: 4 y 9. El precio de los niños depende de la edad.' })}</div>`;

  const calendario = `<div class="filtros viaje__meses" role="group" aria-label="Mes" data-v-meses></div>
    <div class="cal" data-v-cal></div>
    <p class="form__nota" data-v-cal-nota>Los días marcados tienen hoteles con habitaciones separadas. <a class="enlace" data-v-otra-fecha href="${wa('Hola, quiero cotizar un viaje en otra fecha.')}" target="_blank" rel="noopener">¿Tu fecha no está? Te la cotizamos</a>.</p>`;

  const hoteles = `<p class="form__nota" data-v-hoteles-nota></p>
    <div class="bloques" data-v-hoteles></div>
    <span class="campo__error" aria-live="polite" data-v-hoteles-error></span>`;

  const dias = `${campo({
    tipo: 'select',
    nombre: 'transporte',
    etiqueta: '¿Necesitas transporte ida y vuelta?',
    opciones: [['', 'No, llego por mi cuenta'], ...viaje.transporte.map((c) => [`Desde ${c}`, `Sí, desde ${c}`])],
    ayuda: 'Te lo cotizamos aparte, según cuántos van.',
  })}
    <ol class="dias" data-v-dias></ol>`;

  const envio = `<div class="fila-campos">
      ${campo({ nombre: 'nombre', etiqueta: 'Tu nombre', requerido: true, autocomplete: 'name', error: 'Escribe tu nombre.' })}
      ${campo({ tipo: 'tel', nombre: 'whatsapp', etiqueta: 'Tu WhatsApp', requerido: true, autocomplete: 'tel', inputmode: 'tel', placeholder: '809 000 0000', patron: '[0-9 \\(\\)+\\-]{10,}', error: 'Escribe un número de 10 dígitos, por ejemplo 809 555 1234.' })}
    </div>
    ${campo({ tipo: 'textarea', nombre: 'comentario', etiqueta: '¿Algo más?', filas: 3, placeholder: 'Ej.: es un cumpleaños, queremos habitaciones juntas.' })}
    <p class="form__nota">Te escribimos por WhatsApp con el precio final del hotel y lo que agregaste. No pagas nada hasta que confirmes.</p>
    <div class="acciones">
      <button class="btn btn--pizarra" type="submit">${icono('whatsapp')}<span>Enviar mi viaje</span></button>
      <button class="btn btn--borde" type="button" data-v-copiar>${icono('copiar')}<span>Copiar enlace</span></button>
    </div>`;

  const ocultos = ['codigo', 'destino_nombre', 'hotel', 'fechas', 'personas', 'estimado', 'excursiones', 'enlace']
    .map((n) => `<input type="hidden" name="${n}" value="">`)
    .join('');

  const vacio = !lista.length;
  const cuerpo = `
<section class="cabecera-pag tema-claro">
  <div class="cont">
    ${m.html}
    <h1 class="t-titulo">Arma tu viaje</h1>
    <p class="t-lead">Elige destino y fecha, y te mostramos los hoteles que tienen habitaciones separadas para esos días, con su precio por persona. Después armas el viaje día por día y nos lo envías.</p>
  </div>
</section>

<section class="seccion seccion--arriba-0 tema-claro">
  <div class="cont reserva viaje">
    <div class="tarjeta-form">
      ${
        vacio
          ? `<div class="viaje__aviso"><p>Estamos cargando las próximas fechas. Mientras tanto, dinos a dónde y cuándo quieres ir y te cotizamos.</p><a class="btn btn--arena" href="${wa('Hola, quiero armar un viaje. Destino: \nFechas: \nPersonas: ')}" target="_blank" rel="noopener">${icono('whatsapp')}<span>Cotizar por WhatsApp</span></a></div>`
          : `${formInicio('itinerario', { extra: { 'data-wa': 'itinerario', 'data-prefijo': 'ITI', 'data-viaje': '' } })}
        ${ocultos}
        ${sinJs(lista)}
        <div class="viaje__pasos" data-solo-js>
          ${paso(1, '¿A dónde vas?', destinos, { id: 'destino' })}
          ${paso(2, '¿Cuántos van?', personas, { id: 'personas', oculto: true })}
          ${paso(3, '¿Cuándo?', calendario, { id: 'fecha', oculto: true })}
          ${paso(4, 'Elige tu hotel', hoteles, { id: 'hotel', oculto: true })}
          ${paso(5, 'Tu viaje, día por día', dias, { id: 'dias', oculto: true })}
          ${paso(6, 'Envíanos tu viaje', envio, { id: 'datos', oculto: true })}
        </div>
        ${panelEnviado({
          titulo: '¡Recibimos tu viaje!',
          conCodigo: true,
          texto: 'Te escribimos por WhatsApp con el precio final. Si quieres adelantar, envíanos el mensaje ya armado:',
        })}
      </form>`
      }
    </div>

    <aside class="resumen viaje__resumen" aria-labelledby="viaje-res-t" data-v-resumen${vacio ? ' hidden' : ''}>
      <p class="resumen__t" id="viaje-res-t">Tu viaje</p>
      <p class="resumen__exc" data-v-r="titulo">Elige destino y fecha</p>
      <dl data-v-r="lista"></dl>
      <div class="resumen__total" data-v-r="total-fila" hidden><span data-v-r="total-t">Hotel, estimado</span><strong data-v-r="total"></strong></div>
      <p class="resumen__nota" data-v-r="nota">Los precios son por persona por noche, en el plan del hotel y sujetos a disponibilidad. Te confirmamos el total por WhatsApp antes de que pagues.</p>
      ${datos.actualizado ? `<p class="resumen__nota">Fechas revisadas el ${esc(diaCorto(datos.actualizado.slice(0, 10)))}.</p>` : ''}
    </aside>
  </div>
</section>

${cierre({ titulo: '¿Prefieres que lo armemos contigo?', texto: 'Escríbenos con el destino, la fecha y cuántos van. Te mandamos opciones hoy mismo.' })}`;

  return pagina({
    ruta: '/arma-tu-viaje/',
    titulo: 'Arma tu viaje',
    descripcion: 'Elige destino y fecha y mira qué hoteles tienen habitaciones para esos días, con precio por persona. Arma tu viaje día por día y envíalo por WhatsApp.',
    cuerpo,
    clase: 'pag-viaje',
    flotante: false,
    og: '/img/og/hoteles.jpg',
    datos: {
      viaje: {
        bloques: datos.bloques,
        hoteles: datos.hoteles,
        zonas: Object.fromEntries(zonas.map((z) => [z.id, z.nombre])),
        actividades: viaje.actividades,
        margen: MARGEN_DIAS,
        tel: telPrincipal.numero,
      },
    },
    scripts: ['/js/viaje.js'],
    jsonld: [m.ld],
  });
}
