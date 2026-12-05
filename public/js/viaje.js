/* Escondidas Multiservices · Arma tu viaje (/arma-tu-viaje/)
   Lee las fechas y precios que trae la página (config.viaje, sacados de contenido/bloqueos.json)
   y arma el viaje en el navegador. Las cuentas de arriba no tocan la página: se prueban con
   `node herramientas/probar-viaje.mjs`. */
(function () {
  'use strict';

  var DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  var DIAS_L = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var MESES_L = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  /* ── Fechas (siempre AAAA-MM-DD, en hora local: nunca se corren de día) ── */
  function dos(n) { return (n < 10 ? '0' : '') + n; }
  function fechaDe(iso) { var p = String(iso).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function isoDe(d) { return d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate()); }
  function sumarDias(iso, n) { var d = fechaDe(iso); d.setDate(d.getDate() + n); return isoDe(d); }
  function diaCorto(iso) { var d = fechaDe(iso); return DIAS[d.getDay()] + ' ' + d.getDate() + ' ' + MESES[d.getMonth()]; }
  function diaLargo(iso) { var d = fechaDe(iso); return DIAS_L[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES_L[d.getMonth()]; }
  function rango(b) {
    var a = fechaDe(b.entrada), z = fechaDe(b.salida);
    var anio = a.getFullYear() !== z.getFullYear() || a.getFullYear() !== new Date().getFullYear() ? ' ' + z.getFullYear() : '';
    return diaCorto(b.entrada) + ' → ' + diaCorto(b.salida) + anio;
  }
  function diasDelViaje(b) {
    var out = [];
    for (var i = 0; i <= b.noches; i++) out.push(sumarDias(b.entrada, i));
    return out;
  }
  // Bloqueos que todavía se pueden reservar: entrada desde hoy + margen
  function vigentes(bloques, hoy, margen) {
    var corte = sumarDias(hoy, margen);
    return bloques.filter(function (b) { return b.entrada >= corte; });
  }

  /* ── Dinero y precios ─────────────────────────────────────────────────── */
  function redondo(n) { return Math.round(n * 100) / 100; }
  function dinero(n, moneda) {
    var r = redondo(n);
    var t = r % 1 === 0 ? r.toLocaleString('en-US') : r.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (moneda === 'RD$' ? 'RD$' : 'US$') + t;
  }
  // Precio por persona por noche según cuántos adultos van (1 sencilla, 2 doble, 3 triple, 4 = 2 dobles)
  function tarifaAdultos(b, a) {
    if (a === 1) return b.sgl != null ? { tarifa: b.sgl, base: 'en sencilla' } : null;
    if (a === 2) return { tarifa: b.dbl, base: 'en doble' };
    if (a === 3) return b.tpl != null ? { tarifa: b.tpl, base: 'en triple' } : null;
    if (a === 4) return { tarifa: b.dbl, base: 'en 2 habitaciones dobles' };
    return null;
  }
  // Precio por noche del niño número i (1 o 2): número, 0 si es gratis, null si se cotiza
  function precioNino(b, i) {
    var c = b['chd' + i];
    if (!c) return null;
    if (c.precio != null) return c.precio;
    if (c.gratis) return 0;
    return null;
  }
  /* Estimado del hotel para el grupo. Los niños solo se calculan con 2 adultos y hasta 2 niños
     (así vienen las tarifas); en cualquier otro caso se cotizan. Nunca se mezclan monedas. */
  function estimar(b, a, n) {
    var r = { tarifa: null, base: '', adultos: null, ninos: 0, ninosCotizar: false, total: null };
    var t = tarifaAdultos(b, a);
    if (t) { r.tarifa = t.tarifa; r.base = t.base; r.adultos = redondo(t.tarifa * a * b.noches); }
    if (n > 0) {
      if (a !== 2 || n > 2) r.ninosCotizar = true;
      else {
        var s = 0;
        for (var i = 1; i <= n; i++) {
          var p = precioNino(b, i);
          if (p == null) { r.ninosCotizar = true; break; }
          s += p * b.noches;
        }
        if (!r.ninosCotizar) r.ninos = redondo(s);
      }
    }
    if (r.adultos != null && !r.ninosCotizar) r.total = redondo(r.adultos + r.ninos);
    return r;
  }
  // Cómo se ve el precio del niño i en la lista
  function textoNino(b, i) {
    var c = b['chd' + i];
    if (!c || c.noAplica) return 'a cotizar';
    if (c.precio != null) return c.precio === 0 ? 'gratis' : dinero(c.precio, b.moneda) + ' por noche';
    if (c.gratis) return c.texto || 'gratis';
    return 'a cotizar (' + c.texto + ')';
  }
  function personasTxt(a, n) {
    return a + (a === 1 ? ' adulto' : ' adultos') + (n ? ', ' + n + (n === 1 ? ' niño' : ' niños') : '');
  }

  var P = { fechaDe: fechaDe, isoDe: isoDe, sumarDias: sumarDias, diaCorto: diaCorto, diaLargo: diaLargo, rango: rango, diasDelViaje: diasDelViaje, vigentes: vigentes, dinero: dinero, estimar: estimar, textoNino: textoNino, personasTxt: personasTxt };
  if (typeof module === 'object' && module && module.exports) { module.exports = P; return; }
  if (typeof document === 'undefined') return;

  /* ═════════════════════════ Página ═════════════════════════════════════ */
  var f = document.querySelector('form[data-viaje]');
  if (!f) return;
  var CONFIG = {};
  try { CONFIG = JSON.parse(document.getElementById('config').textContent); } catch (e) { CONFIG = {}; }
  var V = CONFIG.viaje;
  if (!V) return;
  var TEL = CONFIG.whatsapp || V.tel;
  var reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var BLOQUES = vigentes(V.bloques || [], isoDe(new Date()), V.margen || 2).filter(function (b) { return V.hoteles[b.hotel]; });
  var porId = {};
  BLOQUES.forEach(function (b) { porId[b.id] = b; });

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function icono(n) { return '<svg class="i" aria-hidden="true" focusable="false"><use href="/img/iconos.svg#' + n + '"/></svg>'; }
  function waUrl(t) { return 'https://wa.me/' + TEL + '?text=' + encodeURIComponent(t); }
  function flap(t) {
    return '<span class="flap" aria-hidden="true">' + String(t).split('').map(function (c) { return '<span class="flap__c">' + esc(c) + '</span>'; }).join('') + '</span>';
  }
  function ir(el) { if (el) el.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'start' }); }

  var pasos = {};
  $$('[data-v]', f).forEach(function (el) { pasos[el.getAttribute('data-v')] = el; });
  var elMeses = $('[data-v-meses]', f), elCal = $('[data-v-cal]', f), elHoteles = $('[data-v-hoteles]', f);
  var elHotNota = $('[data-v-hoteles-nota]', f), elDias = $('[data-v-dias]', f), elOtro = $('[data-v-otro]', f);
  var elEdades = $('[data-v-edades]', f), elOtraFecha = $('[data-v-otra-fecha]', f), btnCopiar = $('[data-v-copiar]', f);
  var R = $('[data-v-resumen]');
  function r(k) { return $('[data-v-r="' + k + '"]', R); }

  // Estado: destino, mes del calendario, fecha de entrada, bloqueo elegido y actividades por día
  var S = { z: '', m: '', f: '', b: '', x: {} };
  var pintado = {};
  var aviso = '';

  function entero(v, min, max, def) { var n = parseInt(v, 10); if (isNaN(n)) n = def; return Math.max(min, Math.min(max, n)); }
  function adultos() { return entero(f.elements.adultos.value, 1, 8, 2); }
  function ninos() { return entero(f.elements.ninos.value, 0, 6, 0); }
  function transporte() { return f.elements.transporte.value; }
  function enFrase(t) { return t.charAt(0).toLowerCase() + t.slice(1); } // "Desde Santiago" → "desde Santiago"
  function hotelDe(b) { return V.hoteles[b.hotel]; }
  function zonaNombre(z) { return V.zonas[z] || ''; }
  function lugarDe(b) {
    var h = hotelDe(b), z = zonaNombre(h.zona);
    return h.lugar && z.indexOf(h.lugar) === -1 ? h.lugar + ', ' + z : z; // "Bávaro, Punta Cana y Bávaro" → "Punta Cana y Bávaro"
  }
  function deZona(z) { return BLOQUES.filter(function (b) { return hotelDe(b).zona === z; }); }
  function elegido() { var b = porId[S.b]; return b && b.entrada === S.f && hotelDe(b).zona === S.z ? b : null; }
  function actividades() { return (V.actividades && V.actividades[S.z]) || []; }
  function actividadTxt(v) {
    if (v === 'otra') return 'otra actividad (ver comentario)';
    var a = actividades()[+v];
    return a || '';
  }

  /* ── Meses y calendario ───────────────────────────────────────────────── */
  function mesesDe(bs) {
    var vistos = {}, out = [];
    bs.forEach(function (b) { var m = b.entrada.slice(0, 7); if (!vistos[m]) { vistos[m] = 0; out.push(m); } vistos[m]++; });
    out.sort();
    return out.map(function (m) {
      var fechas = {};
      bs.forEach(function (b) { if (b.entrada.slice(0, 7) === m) fechas[b.entrada] = 1; });
      return { m: m, n: Object.keys(fechas).length };
    });
  }
  function nombreMes(m) {
    var p = m.split('-'), t = MESES_L[+p[1] - 1];
    t = t.charAt(0).toUpperCase() + t.slice(1);
    return +p[0] !== new Date().getFullYear() ? t + ' ' + p[0] : t;
  }

  function pintarMeses(lista) {
    elMeses.innerHTML = lista.map(function (x) {
      return '<button class="filtro" type="button" data-mes="' + x.m + '" aria-pressed="' + (x.m === S.m) + '">' + esc(nombreMes(x.m)) + ' <small>' + x.n + (x.n === 1 ? ' fecha' : ' fechas') + '</small></button>';
    }).join('');
  }

  function pintarCal(bs) {
    var p = S.m.split('-'), y = +p[0], mo = +p[1] - 1;
    var primero = new Date(y, mo, 1), total = new Date(y, mo + 1, 0).getDate();
    var hueco = (primero.getDay() + 6) % 7; // la semana empieza el lunes
    var hay = {};
    bs.forEach(function (b) { if (b.entrada.slice(0, 7) === S.m) (hay[b.entrada] = hay[b.entrada] || {})[b.hotel] = 1; });
    var h = '<div class="cal__cab" aria-hidden="true"><span>lun</span><span>mar</span><span>mié</span><span>jue</span><span>vie</span><span>sáb</span><span>dom</span></div>';
    h += '<div class="cal__grid" role="group" aria-label="' + esc(MESES_L[mo] + ' de ' + y) + '">';
    for (var i = 0; i < hueco; i++) h += '<span class="cal__dia cal__dia--vacio" aria-hidden="true"></span>';
    for (var d = 1; d <= total; d++) {
      var iso = y + '-' + dos(mo + 1) + '-' + dos(d);
      if (hay[iso]) {
        var n = Object.keys(hay[iso]).length;
        h += '<button type="button" class="cal__dia cal__dia--hay" data-fecha="' + iso + '" aria-pressed="' + (iso === S.f) + '" aria-label="' + esc(diaLargo(iso) + ': ' + n + (n === 1 ? ' hotel' : ' hoteles')) + '">' + d + '<small aria-hidden="true">' + n + (n === 1 ? ' hotel' : ' hoteles') + '</small></button>';
      } else {
        h += '<span class="cal__dia" aria-hidden="true">' + d + '</span>';
      }
    }
    elCal.innerHTML = h + '</div>';
  }

  /* ── Hoteles de la fecha elegida ──────────────────────────────────────── */
  function pintarHoteles(bs) {
    var a = adultos(), n = ninos();
    var lista = bs.filter(function (b) { return b.entrada === S.f; }).sort(function (x, y) {
      if (x.moneda !== y.moneda) return x.moneda === 'USD' ? -1 : 1;
      return x.dbl - y.dbl || hotelDe(x).nombre.localeCompare(hotelDe(y).nombre);
    });
    var noches = {};
    lista.forEach(function (b) { noches[b.noches] = 1; });
    elHotNota.textContent = (lista.length === 1 ? '1 hotel' : lista.length + ' hoteles') + ' con habitaciones para el ' + diaLargo(S.f) + '. Precio por persona por noche.';
    elHoteles.innerHTML = lista.map(function (b) {
      var e = estimar(b, a, n), h = hotelDe(b);
      var precio = e.tarifa != null
        ? '<strong>' + dinero(e.tarifa, b.moneda) + '</strong><span>por persona por noche, ' + esc(e.base) + '</span>'
        : '<strong>' + dinero(b.dbl, b.moneda) + '</strong><span>por persona por noche en doble. Para ' + esc(personasTxt(a, 0)) + ' te cotizamos.</span>';
      var total = e.total != null
        ? 'Total estimado: <b>' + dinero(e.total, b.moneda) + '</b>' + (n ? ' (niños según su edad)' : '')
        : e.adultos != null ? 'Adultos: <b>' + dinero(e.adultos, b.moneda) + '</b> + niños a cotizar' : 'Total: te lo cotizamos';
      var ninosTxt = '';
      if (n > 0) {
        var partes = [];
        for (var i = 1; i <= Math.min(n, 2); i++) partes.push((i === 1 ? '1.er niño: ' : '2.º niño: ') + textoNino(b, i));
        if (n > 2) partes.push('del 3.º en adelante: a cotizar');
        ninosTxt = '<span class="bloque__ninos">' + esc(partes.join(' · ')) + '</span>';
      }
      return '<label class="bloque"><input type="radio" name="bloque" value="' + esc(b.id) + '" required data-error="Elige un hotel."' + (b.id === S.b ? ' checked' : '') + '>' +
        '<span class="bloque__caja">' +
        '<span class="bloque__info"><span class="bloque__nombre">' + esc(h.nombre) + '</span>' +
        '<span class="bloque__lugar">' + esc(lugarDe(b)) + '</span>' +
        '<span class="bloque__fechas">' + icono('calendario') + esc(rango(b) + ' · ' + b.noches + (b.noches === 1 ? ' noche' : ' noches')) + '</span>' + ninosTxt + '</span>' +
        '<span class="bloque__precio">' + precio + '<span class="bloque__total">' + total + '</span></span>' +
        '</span></label>';
    }).join('');
  }

  /* ── Día por día ──────────────────────────────────────────────────────── */
  function pintarDias(b) {
    var dias = diasDelViaje(b), acts = actividades(), t = transporte(), h = hotelDe(b);
    elDias.innerHTML = dias.map(function (iso, i) {
      var d = fechaDe(iso), ultimo = i === dias.length - 1;
      var titulo = i === 0 ? 'Llegada' : ultimo ? 'Salida' : 'Día en el hotel';
      var texto = i === 0 ? 'Llegas a ' + h.nombre + ' y haces el check-in.' : ultimo ? 'Check-out y regreso a casa.' : 'Disfruta el hotel o agrega una excursión.';
      if (t && (i === 0 || ultimo)) texto += ' Transporte ' + enFrase(t) + ' (te lo cotizamos).';
      var sel = '';
      if (!ultimo) {
        var v = S.x[i] || '';
        sel = '<label class="dia__act"><span>¿Agregar algo este día?</span><select data-dia="' + i + '">' +
          '<option value="">Nada, día libre</option>' +
          acts.map(function (a, k) { return '<option value="' + k + '"' + (String(k) === v ? ' selected' : '') + '>' + esc(a) + ' (a cotizar)</option>'; }).join('') +
          '<option value="otra"' + (v === 'otra' ? ' selected' : '') + '>Otra cosa (cuéntanos abajo)</option></select></label>';
      }
      return '<li class="dia"><span class="dia__fecha"><span class="dia__sem">' + DIAS[d.getDay()] + '</span>' + flap(dos(d.getDate())) +
        '<span class="sr">' + esc(diaLargo(iso)) + '</span><span class="dia__mes" aria-hidden="true">' + MESES[d.getMonth()] + '</span></span>' +
        '<div class="dia__txt"><p class="dia__t">Día ' + (i + 1) + ': ' + titulo + '</p><p>' + esc(texto) + '</p>' + sel + '</div></li>';
    }).join('');
  }

  /* ── Resumen, campos ocultos y mensaje ────────────────────────────────── */
  function filas(lista) {
    return lista.filter(Boolean).map(function (x) { return '<div><dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('');
  }
  function lineasDias(b) {
    var out = [];
    diasDelViaje(b).forEach(function (iso, i) {
      var a = S.x[i] ? actividadTxt(S.x[i]) : '';
      if (a) out.push('Día ' + (i + 1) + ', ' + diaCorto(iso) + ': ' + a + ' (a cotizar)');
    });
    return out;
  }
  function estimadoTxt(b, e) {
    if (e.total != null) return dinero(e.total, b.moneda) + ' (' + dinero(e.tarifa, b.moneda) + ' por persona por noche, ' + e.base + (e.ninos || ninos() ? '; niños según su edad' : '') + ')';
    if (e.adultos != null) return dinero(e.adultos, b.moneda) + ' los adultos (' + dinero(e.tarifa, b.moneda) + ' por persona por noche, ' + e.base + ') + niños a cotizar';
    return 'a cotizar (desde ' + dinero(b.dbl, b.moneda) + ' por persona por noche en doble)';
  }
  function enlace() {
    var q = [];
    if (S.z) q.push('z=' + encodeURIComponent(S.z));
    if (S.f) q.push('f=' + S.f);
    if (S.b) q.push('b=' + encodeURIComponent(S.b));
    q.push('a=' + adultos());
    if (ninos()) q.push('n=' + ninos());
    if (transporte()) q.push('t=' + encodeURIComponent(transporte()));
    var x = Object.keys(S.x).filter(function (k) { return S.x[k]; }).map(function (k) { return k + '.' + S.x[k]; });
    if (x.length) q.push('x=' + x.join(','));
    return location.origin + location.pathname + '?' + q.join('&');
  }

  function pintarResumen() {
    var b = elegido(), a = adultos(), n = ninos(), t = transporte();
    var e = b ? estimar(b, a, n) : null;
    var acts = b ? lineasDias(b) : [];
    r('titulo').textContent = b ? hotelDe(b).nombre : S.z && S.z !== 'otro' ? zonaNombre(S.z) : 'Elige destino y fecha';
    r('lista').innerHTML = filas([
      S.z && S.z !== 'otro' ? ['Destino', zonaNombre(S.z)] : null,
      b ? ['Fechas', rango(b) + ' (' + b.noches + (b.noches === 1 ? ' noche)' : ' noches)')] : S.f ? ['Entrada', diaLargo(S.f)] : null,
      S.z && S.z !== 'otro' ? ['Personas', personasTxt(a, n)] : null,
      e ? ['Por persona por noche', e.tarifa != null ? dinero(e.tarifa, b.moneda) + ', ' + e.base : 'desde ' + dinero(b.dbl, b.moneda)] : null,
      e && n ? ['Niños', e.ninosCotizar ? 'a cotizar' : (e.ninos ? dinero(e.ninos, b.moneda) : 'gratis') + ', según su edad'] : null,
      b && t ? ['Transporte', t + ', a cotizar'] : null,
      acts.length ? ['Excursiones', acts.length + ', a cotizar'] : null,
    ]);
    var fila = r('total-fila');
    fila.hidden = !b;
    if (b) {
      r('total-t').textContent = e.total != null ? 'Hotel, estimado' : e.adultos != null ? 'Hotel (adultos), estimado' : 'Hotel';
      r('total').textContent = e.total != null ? dinero(e.total, b.moneda) : e.adultos != null ? dinero(e.adultos, b.moneda) : 'A cotizar';
    }
    // Campos que se envían
    var c = f.elements;
    c.destino_nombre.value = S.z === 'otro' ? 'Otro destino' : zonaNombre(S.z);
    c.hotel.value = b ? hotelDe(b).nombre + ' (' + lugarDe(b) + ')' : '';
    c.fechas.value = b ? rango(b) + ' (' + b.noches + (b.noches === 1 ? ' noche)' : ' noches)') : '';
    c.personas.value = personasTxt(a, n) + (n && c.edades_ninos.value.trim() ? ' (edades: ' + c.edades_ninos.value.trim() + ')' : '');
    c.estimado.value = b ? estimadoTxt(b, e) : '';
    c.excursiones.value = acts.join('\n');
    c.enlace.value = enlace();
  }

  f._antesDeEnviar = pintarResumen;
  f._mensaje = function () {
    var b = elegido(), c = f.elements, e = b ? estimar(b, adultos(), ninos()) : null;
    return ['Hola, armé mi viaje en la web.', 'Código: ' + c.codigo.value, 'Destino: ' + c.destino_nombre.value,
      b ? 'Hotel: ' + hotelDe(b).nombre : '', b ? 'Fechas: ' + c.fechas.value : '', 'Personas: ' + c.personas.value,
      b ? 'Hotel estimado: ' + estimadoTxt(b, e) : '', c.transporte.value ? 'Transporte: ' + enFrase(c.transporte.value) + ' (a cotizar)' : '']
      .concat(b ? lineasDias(b) : [])
      .concat(['Nombre: ' + c.nombre.value.trim(), c.comentario.value.trim() ? 'Comentario: ' + c.comentario.value.trim() : '', 'Enlace: ' + c.enlace.value]);
  };

  /* ── Guardar dónde iba (enlace y este navegador) ──────────────────────── */
  function guardar() {
    var url = enlace();
    try { history.replaceState(null, '', url.slice(location.origin.length)); } catch (e) { /* sin historial */ }
    try { localStorage.setItem('esc-viaje', url.split('?')[1] || ''); } catch (e) { /* sin almacenamiento */ }
  }

  /* ── Pintar todo según el estado ──────────────────────────────────────── */
  function pintar() {
    var z = S.z, n = ninos();
    elOtro.hidden = z !== 'otro';
    elEdades.hidden = n === 0;
    var activo = !!z && z !== 'otro';
    pasos.personas.hidden = !activo;
    pasos.fecha.hidden = !activo;
    if (!activo) {
      pasos.hotel.hidden = pasos.dias.hidden = pasos.datos.hidden = true;
      pintado = {};
      pintarResumen();
      guardar();
      return;
    }
    var bs = deZona(z);
    var meses = mesesDe(bs);
    var fechas = {};
    bs.forEach(function (b) { fechas[b.entrada] = 1; });
    if (S.f && !fechas[S.f]) { aviso = 'Esa fecha ya no tiene hoteles disponibles. Elige otra.'; S.f = ''; S.b = ''; }
    if (!S.m || !meses.some(function (x) { return x.m === S.m; })) S.m = S.f ? S.f.slice(0, 7) : meses.length ? meses[0].m : '';
    if (pintado.z !== z || pintado.m !== S.m) { pintarMeses(meses); pintado.z = z; pintado.m = S.m; pintado.f = null; }
    if (pintado.f !== S.f || pintado.calM !== S.m) { pintarCal(bs); pintado.f = S.f; pintado.calM = S.m; }
    var nota = $('[data-v-aviso]', pasos.fecha);
    if (aviso && !nota) { nota = document.createElement('p'); nota.className = 'viaje__aviso'; nota.setAttribute('data-v-aviso', ''); nota.setAttribute('role', 'status'); elCal.parentNode.insertBefore(nota, elCal); }
    if (nota) { nota.textContent = aviso; nota.hidden = !aviso; }
    elOtraFecha.href = waUrl('Hola, quiero cotizar un viaje a ' + zonaNombre(z) + ' para ' + personasTxt(adultos(), n) + '. Mi fecha es: ');

    pasos.hotel.hidden = !S.f;
    if (S.f) {
      var clave = S.f + '|' + adultos() + '|' + n + '|' + S.b;
      if (pintado.hoteles !== clave) {
        var foco = document.activeElement && document.activeElement.name === 'bloque' ? document.activeElement.value : null;
        pintarHoteles(bs);
        pintado.hoteles = clave;
        if (foco) { var r0 = $('input[name="bloque"][value="' + foco + '"]', elHoteles); if (r0) r0.focus({ preventScroll: true }); }
      }
    } else pintado.hoteles = null;

    var b = elegido();
    if (!b) S.b = '';
    pasos.dias.hidden = pasos.datos.hidden = !b;
    if (b) {
      var claveD = b.id + '|' + transporte() + '|' + JSON.stringify(S.x);
      if (pintado.dias !== claveD) {
        var dia = document.activeElement && document.activeElement.hasAttribute && document.activeElement.hasAttribute('data-dia') ? document.activeElement.getAttribute('data-dia') : null;
        pintarDias(b);
        pintado.dias = claveD;
        if (dia != null) { var s0 = $('select[data-dia="' + dia + '"]', elDias); if (s0) s0.focus({ preventScroll: true }); }
      }
    } else pintado.dias = null;
    pintarResumen();
    guardar();
  }

  /* ── Lo que hace la persona ───────────────────────────────────────────── */
  function leer(ev) {
    var t = ev && ev.target;
    var d = $('input[name="destino"]:checked', f);
    var z = d ? d.value : '';
    if (z !== S.z) { S.z = z; S.m = ''; S.f = ''; S.b = ''; S.x = {}; aviso = ''; }
    if (t && t.name === 'bloque') {
      if (t.value !== S.b) S.x = {};
      S.b = t.value;
    }
    if (t && t.hasAttribute && t.hasAttribute('data-dia')) {
      if (t.value) S.x[t.getAttribute('data-dia')] = t.value; else delete S.x[t.getAttribute('data-dia')];
    }
  }
  f.addEventListener('change', function (ev) {
    var antes = S.b;
    leer(ev);
    pintar();
    if (ev.target.name === 'bloque' && S.b && S.b !== antes) ir(pasos.dias);
  });
  f.addEventListener('input', function (ev) {
    if (ev.target.type === 'radio' || ev.target.tagName === 'SELECT') return; // lo cubre "change"
    leer(ev);
    pintar();
  });
  elMeses.addEventListener('click', function (ev) {
    var btn = ev.target.closest('[data-mes]');
    if (!btn) return;
    S.m = btn.getAttribute('data-mes');
    pintar();
    var otra = $('[data-mes="' + S.m + '"]', elMeses);
    if (otra) otra.focus();
  });
  elCal.addEventListener('click', function (ev) {
    var btn = ev.target.closest('[data-fecha]');
    if (!btn) return;
    var fe = btn.getAttribute('data-fecha');
    if (fe !== S.f) { S.f = fe; S.b = ''; S.x = {}; }
    aviso = '';
    pintar();
    var otro = $('[data-fecha="' + fe + '"]', elCal);
    if (otro) otro.focus({ preventScroll: true });
    ir(pasos.hotel);
  });
  if (btnCopiar) {
    btnCopiar.addEventListener('click', function () {
      var url = enlace(), span = $('span', btnCopiar), original = span.textContent;
      var listo = function () { span.textContent = 'Enlace copiado'; setTimeout(function () { span.textContent = original; }, 2200); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(listo, function () { window.open('https://wa.me/?text=' + encodeURIComponent(url), '_blank', 'noopener'); });
      else window.open('https://wa.me/?text=' + encodeURIComponent(url), '_blank', 'noopener');
    });
  }

  /* ── Arranque: lo que trae el enlace o lo que quedó guardado ──────────── */
  function restaurar() {
    var qs = location.search.slice(1);
    if (!/(^|&)(z|f|b)=/.test(qs)) { try { qs = localStorage.getItem('esc-viaje') || ''; } catch (e) { qs = ''; } }
    var q = {};
    qs.split('&').forEach(function (par) { var i = par.indexOf('='); if (i > 0) { try { q[par.slice(0, i)] = decodeURIComponent(par.slice(i + 1)); } catch (e) { /* mal escrito */ } } });
    if (q.z && (V.zonas[q.z] || q.z === 'otro')) {
      var radio = $('input[name="destino"][value="' + q.z + '"]', f);
      if (radio) { radio.checked = true; S.z = q.z; }
    }
    if (q.a) { f.elements.adultos.value = entero(q.a, 1, 8, 2); f.elements.adultos.dispatchEvent(new Event('change')); }
    if (q.n) { f.elements.ninos.value = entero(q.n, 0, 6, 0); f.elements.ninos.dispatchEvent(new Event('change')); }
    if (q.t) { var op = Array.prototype.some.call(f.elements.transporte.options, function (o) { return o.value === q.t; }); if (op) f.elements.transporte.value = q.t; }
    if (S.z && /^\d{4}-\d{2}-\d{2}$/.test(q.f || '')) S.f = q.f;
    if (S.f && q.b) S.b = q.b;
    if (S.b && q.x) q.x.split(',').forEach(function (p) { var k = p.split('.'); if (/^\d+$/.test(k[0]) && (k[1] === 'otra' || /^\d+$/.test(k[1] || ''))) S.x[k[0]] = k[1]; });
    if (S.b && !porId[S.b] && q.f) aviso = 'Ese hotel ya no tiene habitaciones para esa fecha. Elige otro.';
  }
  restaurar();
  pintar();
})();
