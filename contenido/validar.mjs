// Reglas de lo que se puede publicar desde el panel. Lo usan el navegador (para avisar mientras se
// escribe) y la función del servidor (que es la que manda: nada entra sin pasar por aquí).
export const ZONAS = ['punta-cana', 'miches', 'la-romana', 'samana', 'puerto-plata', 'juan-dolio'];
export const TIPOS = ['hotel', 'day-pass', 'excursion', 'paquete', 'crucero'];
export const LISTA = { hotel: 'hoteles', 'day-pass': 'hoteles', excursion: 'excursiones', paquete: 'paquetes', crucero: 'cruceros' };
const CIUDADES = { santiago: 'Santiago', 'puerto-plata': 'Puerto Plata' };

const txt = (v, max = 200) => String(v ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const lineas = (v, n = 20, max = 240) => (Array.isArray(v) ? v : String(v ?? '').split('\n')).map((x) => txt(x, max)).filter(Boolean).slice(0, n);
const fecha = (v) => {
  const s = txt(v, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const d = new Date(`${s}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s ? s : null;
};
const slugOk = (v) => (/^[a-z0-9][a-z0-9-]{0,79}$/.test(String(v ?? '')) ? String(v) : null);
export const numero = (v) => {
  if (v === null || v === undefined || v === '') return null;
  if (typeof v === 'number') return Number.isFinite(v) && v >= 0 ? Math.round(v * 100) / 100 : null;
  let s = String(v).replace(/(RD|DR|US)?\$|[A-Za-z\s]/g, '');
  if (!/^\d[\d.,]*$/.test(s)) return null;
  // 28,886 y 28.886 son miles; 85.50 y 85,50 son centavos
  s = s.replace(/[.,](?=\d{3}(\D|$))/g, '').replace(',', '.');
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
};
// Un precio puede ser un número o una frase corta ("Gratis", "50 % de la tarifa")
const valor = (v) => {
  const t = txt(v, 40);
  if (!t) return null;
  const n = /[a-záéíóúñ%]/i.test(t.replace(/(RD|DR|US)\$/gi, '')) ? null : numero(t);
  return n === null ? t : n;
};
export const slugificar = (s) =>
  txt(s, 80).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' y ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
export const hoyRD = () => new Date(Date.now() - 4 * 3600e3).toISOString().slice(0, 10);
export const dinero = (n, moneda) => (typeof n === 'number' ? `${moneda === 'RD$' ? 'RD$' : 'US$'}${n.toLocaleString('en-US')}` : String(n ?? ''));

// Deja solo los campos permitidos, con su forma correcta. `previo` es lo que ya está publicado:
// lo que el panel no edita (galería, lugares…) se conserva tal cual.
export function limpiar(tipo, x, previo = null) {
  const p = previo || {};
  const foto = slugOk(x.foto) || p.foto || null;
  if (tipo === 'hotel' || tipo === 'day-pass') {
    const o = x.oferta || {};
    const columnas = lineas(o.columnas, 3, 40);
    const n = columnas.length;
    const precios = (Array.isArray(o.precios) ? o.precios : [])
      .slice(0, 16)
      .map((f) => {
        const vals = Array.from({ length: n || 1 }, (_, i) => valor(f[i + 1]));
        const vence = n ? fecha(f[n + 1]) : null;
        return [txt(f[0], 80), ...vals, ...(vence ? [vence] : [])];
      })
      .filter((f) => f[0] || f.slice(1).some((v) => v !== null));
    const flyer = slugOk(o.flyer);
    const vence = fecha(o.vence);
    return {
      ...p,
      ...(tipo === 'day-pass' ? { tipo: 'day-pass' } : { tipo: undefined }),
      slug: slugOk(x.slug),
      nombre: txt(x.nombre, 90),
      zona: ZONAS.includes(x.zona) ? x.zona : null,
      lugar: txt(x.lugar, 60),
      foto: flyer || foto,
      fotoTarjeta: slugOk(x.fotoTarjeta) || p.fotoTarjeta || foto,
      oculta: !!x.oculta || undefined,
      oferta: {
        titulo: txt(o.titulo, 90),
        resumen: txt(o.resumen, 80),
        moneda: o.moneda === 'RD$' ? 'RD$' : undefined,
        ...(n ? { columnas } : {}),
        precios,
        unidad: txt(o.unidad, 220),
        condiciones: lineas(o.condiciones, 14),
        ...(vence ? { vence } : {}),
        ...(flyer ? { flyer } : {}),
      },
    };
  }
  if (tipo === 'excursion') {
    const f = fecha(x.fecha);
    const salidas = (Array.isArray(x.salidas) ? x.salidas : [])
      .filter((s) => CIUDADES[s.id])
      .map((s) => ({ id: s.id, ciudad: CIUDADES[s.id], precio: numero(s.precio) }));
    const cupos = numero(x.cupos);
    const completa = previo && previo.detalle !== false; // Macao: página larga con galería y lugares
    return {
      ...(previo ? {} : { codigo: slugificar(x.nombreCorto || x.nombre).replace(/-/g, '').slice(0, 3).toUpperCase() || 'EXC', detalle: false, notaPrecio: 'por persona' }),
      ...p,
      slug: slugOk(x.slug),
      nombre: txt(x.nombre, 90),
      nombreCorto: txt(x.nombreCorto, 40) || undefined,
      region: txt(x.region, 60),
      estado: x.estado === 'proximamente' ? 'proximamente' : 'activa',
      fecha: f,
      fechaAprox: f ? undefined : txt(x.fechaAprox, 40) || undefined,
      salidas,
      deposito: numero(x.deposito),
      fechaLimitePago: fecha(x.fechaLimitePago) || undefined,
      cupos: cupos === null ? undefined : Math.floor(cupos),
      resumen: txt(x.resumen, 260),
      horaSalidaTexto: txt(x.horaSalidaTexto, 160) || undefined,
      itinerarioTexto: txt(x.itinerarioTexto, 400) || undefined,
      ...(!completa && x.incluye !== undefined ? { incluye: lineas(x.incluye, 14, 60) } : {}),
      ...(Array.isArray(x.faq) ? { faq: x.faq.slice(0, 14).map((q) => ({ p: txt(q.p, 140), r: txt(q.r, 500) })).filter((q) => q.p && q.r) } : {}),
      ...(Array.isArray(x.itinerario) ? { itinerario: x.itinerario.slice(0, 16).map((q) => ({ hora: txt(q.hora, 20) || null, titulo: txt(q.titulo, 140) })).filter((q) => q.titulo) } : {}),
      foto,
      flyer: slugOk(x.flyer) || (x.flyer === null ? undefined : p.flyer),
      oculta: !!x.oculta || undefined,
    };
  }
  if (tipo === 'paquete') {
    const vence = fecha(x.vence);
    return {
      slug: slugOk(x.slug),
      nombre: txt(x.nombre, 90),
      pais: txt(x.pais, 50),
      texto: txt(x.texto, 260),
      noches: numero(x.noches),
      moneda: x.moneda === 'RD$' ? 'RD$' : undefined,
      desde: numero(x.desde),
      unidad: txt(x.unidad, 60) || undefined,
      incluye: lineas(x.incluye, 10, 90),
      ...(vence ? { vence } : {}),
      foto,
      oculta: !!x.oculta || undefined,
    };
  }
  if (tipo === 'crucero') {
    const cab = (n) => (Array.isArray(x.cabinas) ? x.cabinas : []).find((c) => c.nombre === n);
    return {
      slug: slugOk(x.slug),
      nombre: txt(x.nombre, 90),
      barco: txt(x.barco, 60),
      naviera: txt(x.naviera, 60),
      foto,
      fecha: fecha(x.fecha),
      noches: numero(x.noches),
      puertoSalida: txt(x.puertoSalida, 60) || null,
      moneda: x.moneda === 'RD$' ? 'RD$' : undefined,
      deposito: numero(x.deposito),
      resumen: txt(x.resumen, 260),
      itinerario: (Array.isArray(x.itinerario) ? x.itinerario : []).slice(0, 20).map((d) => ({ dia: txt(d.dia, 30), titulo: txt(d.titulo, 140) })).filter((d) => d.titulo),
      cabinas: [
        ['Interior', 'Sin ventana. La opción más económica.'],
        ['Exterior', 'Con ventana al mar.'],
        ['Balcón', 'Con tu propio balcón.'],
      ].map(([nombre, texto]) => ({ nombre, texto, precio: numero(cab(nombre)?.precio) })),
      requisitos: lineas(x.requisitos, 8, 120),
      incluye: lineas(x.incluye, 12, 120),
      oculta: !!x.oculta || undefined,
    };
  }
  return null;
}

const textos = (v, ruta = '') =>
  typeof v === 'string' ? [[ruta, v]] : v && typeof v === 'object' ? Object.entries(v).flatMap(([k, y]) => (['slug', 'foto', 'fotoTarjeta', 'flyer'].includes(k) ? [] : textos(y, ruta || k))) : [];

// Teléfonos, correos y enlaces de otros: nunca se publican
export function contactosAjenos(x) {
  const malos = [];
  for (const [, t] of textos(x)) {
    for (const m of t.matchAll(/(?:\+?1[\s.-]*)?\(?\b(8[024]9)\)?[\s.-]*(\d{3})[\s.-]*(\d{4})\b/g)) if (`${m[1]}${m[2]}${m[3]}` !== '8298178000') malos.push(m[0].trim());
    for (const m of t.matchAll(/[\w.+-]+@[\w-]+\.[\w.]+/g)) if (!m[0].toLowerCase().endsWith('escondidasmultiservices.com')) malos.push(m[0]);
    for (const m of t.matchAll(/\b(?:https?:\/\/|www\.)\S+/gi)) if (!/escondidasmultiservices\.com/i.test(m[0])) malos.push(m[0]);
  }
  return [...new Set(malos)];
}

const preciosDe = (tipo, x) =>
  tipo === 'hotel' || tipo === 'day-pass'
    ? x.oferta.precios.flatMap((f) => f.slice(1, 1 + (x.oferta.columnas?.length || 1))).filter((v) => typeof v === 'number')
    : tipo === 'excursion'
    ? x.salidas.map((s) => s.precio).filter((v) => v !== null)
    : tipo === 'paquete'
    ? [x.desde].filter((v) => v !== null)
    : x.cabinas.map((c) => c.precio).filter((v) => v !== null);
export const monedaDe = (tipo, x) => (tipo === 'excursion' ? 'RD$' : (x.oferta ? x.oferta.moneda : x.moneda) === 'RD$' ? 'RD$' : 'US$');

// errores: impiden publicar. avisos: se pueden aceptar después de mirarlos.
export function revisar(tipo, x, { previo = null, hoy = hoyRD() } = {}) {
  const errores = [];
  const avisos = [];
  const e = (campo, texto) => errores.push({ campo, texto });
  const a = (campo, texto) => avisos.push({ campo, texto });
  if (!x.nombre) e('nombre', 'Falta el nombre.');
  if (!x.foto && !x.fotoTarjeta) e('foto', 'Falta la foto.');
  const precios = preciosDe(tipo, x);
  const moneda = monedaDe(tipo, x);

  if (tipo === 'hotel' || tipo === 'day-pass') {
    const o = x.oferta;
    if (!x.zona) e('zona', 'Elige la zona.');
    if (!x.lugar) e('lugar', 'Falta el lugar (por ejemplo: Bávaro, Punta Cana).');
    if (!o.titulo) e('titulo', tipo === 'hotel' ? 'Faltan las fechas de la oferta.' : 'Falta el horario.');
    if (!o.precios.length || !precios.length) e('precios', 'Falta al menos un precio.');
    if (o.precios.some((f) => !f[0])) e('precios', 'Hay un precio sin nombre (por ejemplo: "2 adultos").');
    if (o.precios.some((f) => f.slice(1, 1 + (o.columnas?.length || 1)).some((v) => v === null))) e('precios', 'Hay una casilla de precio vacía.');
    if (!o.unidad) e('unidad', 'Di qué cubre el precio: por persona, por noche o total por la habitación.');
    if (!o.resumen) e('resumen', 'Falta el precio que sale en la tarjeta.');
    else {
      const enResumen = [...o.resumen.matchAll(/(?:RD|US)\$\s?([\d.,]*\d)/g)].map((m) => numero(m[1]));
      if (!enResumen.length) a('resumen', 'El texto de la tarjeta no trae ningún precio.');
      else if (enResumen.some((n) => !precios.includes(n))) e('resumen', `La tarjeta dice ${o.resumen}, pero ese precio no está en la tabla.`);
      if (enResumen.length && (moneda === 'RD$') !== /RD\$/.test(o.resumen)) e('resumen', 'La moneda de la tarjeta no es la misma de la tabla.');
    }
    if (o.vence && o.vence < hoy) e('vence', 'La fecha en que termina ya pasó: la oferta saldría escondida.');
    if (!o.vence && tipo === 'hotel') a('vence', 'Sin fecha de fin, la oferta se queda publicada hasta que la quites a mano.');
  }
  if (tipo === 'excursion') {
    if (!x.salidas.length) e('salidas', 'Marca al menos una ciudad de salida.');
    if (!x.resumen) e('resumen', 'Falta la descripción corta.');
    if (x.estado === 'activa') {
      if (!x.fecha) e('fecha', 'Una excursión con reservas abiertas necesita fecha.');
      if (x.salidas.some((s) => s.precio === null)) e('salidas', 'Falta el precio de una salida.');
      if (x.deposito === null) e('deposito', 'Falta el depósito para separar.');
      else if (precios.some((p) => x.deposito > p)) e('deposito', 'El depósito es mayor que el precio.');
      if (x.fecha && x.fecha < hoy) e('fecha', 'Esa fecha ya pasó.');
    } else if (!x.fecha && !x.fechaAprox) e('fecha', 'Pon la fecha, o el mes aproximado.');
    if (x.fechaLimitePago && x.fecha && x.fechaLimitePago > x.fecha) e('fechaLimitePago', 'La fecha límite de pago es después de la excursión.');
    if (previo && previo.fecha && x.fecha !== previo.fecha) {
      const viejos = textosConFecha(x, previo.fecha);
      if (viejos.length) a('textos', `Cambiaste la fecha, pero estos textos todavía dicen la anterior: ${viejos.map((t) => `“${t}”`).join(' · ')}`);
    }
  }
  if (tipo === 'paquete') {
    if (!x.pais) e('pais', 'Falta el país o destino.');
    if (!x.texto) e('texto', 'Falta la descripción corta.');
    if (x.desde === null) e('desde', 'Falta el precio.');
    if (x.noches === null) e('noches', 'Faltan las noches.');
    if (x.vence && x.vence < hoy) e('vence', 'La fecha en que termina ya pasó.');
    if (!x.vence) a('vence', 'Sin fecha de fin, el paquete se queda publicado hasta que lo quites.');
  }
  if (tipo === 'crucero') {
    if (!x.barco) e('barco', 'Falta el nombre del barco.');
    if (!x.resumen) e('resumen', 'Falta la descripción corta.');
    if (!precios.length) a('cabinas', 'Sin precios, las cabinas salen como “Consultar”.');
    if (!x.fecha) a('fecha', 'Sin fecha sale como “fecha por confirmar”.');
    if (x.fecha && x.fecha < hoy) e('fecha', 'Esa fecha ya pasó.');
  }
  const [min, max] = moneda === 'RD$' ? [500, 1500000] : [15, 15000];
  for (const p of precios) if (p < min || p > max) a('precios', `${dinero(p, moneda)} se ve raro para ${moneda}. ¿La moneda está bien?`);
  if (previo) {
    const antes = preciosDe(tipo, { ...previo, salidas: previo.salidas || [], cabinas: previo.cabinas || [], desde: previo.desde ?? null });
    if (antes.length && precios.length && monedaDe(tipo, previo) === moneda) {
      const [m0, m1] = [Math.min(...antes), Math.min(...precios)];
      const dif = Math.round((m1 / m0 - 1) * 100);
      if (Math.abs(dif) >= 30) a('precios', `El precio más bajo ${dif > 0 ? 'subió' : 'bajó'} ${Math.abs(dif)} %: de ${dinero(m0, moneda)} a ${dinero(m1, moneda)}.`);
    }
  }
  const ajenos = contactosAjenos(x);
  if (ajenos.length) e('contactos', `Quita los contactos que no son de Escondidas: ${ajenos.join(', ')}`);
  return { errores, avisos };
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export function textosConFecha(x, iso) {
  const [, m, d] = iso.split('-').map(Number);
  const re = new RegExp(`\\b${d} de ${MESES[m - 1]}\\b|\\b(?:lunes|martes|miércoles|jueves|viernes|sábado|domingo) ${d}\\b`, 'i');
  return textos({ faq: x.faq, itinerario: x.itinerario, politicaCambios: x.politicaCambios, horaSalidaTexto: x.horaSalidaTexto, resumen: x.resumen })
    .map(([, t]) => t)
    .filter((t) => re.test(t))
    .map((t) => (t.length > 90 ? `${t.slice(0, 88)}…` : t));
}
