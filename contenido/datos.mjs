// ─────────────────────────────────────────────────────────────────────────────
// CONTENIDO DEL SITIO · Escondidas Multiservices
// Todo lo que se ve en la web sale de aquí. Para cambiar un precio, una fecha
// o un texto, se cambia en este archivo y se vuelve a generar el sitio.
//
// Los valores en null son datos PENDIENTES. Mientras `borrador` sea true,
// el sitio los muestra como recuadros punteados "por confirmar". Con
// `borrador: false` esos recuadros desaparecen y las tarjetas marcadas con
// `pendiente: true` (viajes de ejemplo, testimonios, etc.) no se publican.
// ─────────────────────────────────────────────────────────────────────────────

// Lugares de donde salen todas las excursiones
export const PUNTOS_SALIDA = {
  santiago: 'Central 24 horas, en la Av. 27 de Febrero esquina Estrella Sadhalá',
  'puerto-plata': 'Total Energies, casi frente a la entrada del teleférico',
};

export const sitio = {
  borrador: false, // versión final desde el 25 nov 2026 (dominio conectado). Para revisar con recuadros: BORRADOR=1 node build.mjs
  nombre: 'Escondidas Multiservices',
  nombreCorto: 'Escondidas',
  lema: 'sueña, explora, descubre',
  // Dominio final (Hostinger → Netlify). Si aún no apunta, usar urlNetlify.
  url: 'https://escondidasmultiservices.com',
  urlNetlify: 'https://escondidasmultiservices.netlify.app',
  descripcion:
    'Agencia de viajes en Santiago: excursiones en grupo desde Santiago y Puerto Plata, resorts todo incluido y cruceros. Separa con poco y paga en partes.',
  whatsapp: [{ numero: '18298178000', visible: '829-817-8000' }],
  correo: 'info@escondidasmultiservices.com',
  direccion: {
    calle: 'C/ Proyecto #3, local B8, Edificio Reina',
    sector: 'Los Jardines Metropolitanos',
    ciudad: 'Santiago de los Caballeros',
    pais: 'República Dominicana',
    mapa: 'Edificio Reina, Los Jardines Metropolitanos, Santiago de los Caballeros',
  },
  horario: 'Lunes a viernes de 8:30 a. m. a 5:00 p. m. y sábados de 9:00 a. m. a 1:00 p. m.',
  gerente: 'Lic. Pedro Hernández',
  redes: {
    instagram: 'escondidasmultiservices',
    facebook: null,
    tiktok: null,
  },
  registro: null, // PENDIENTE: número de registro de la agencia (si aplica)
  aniosOperando: null, // PENDIENTE
  // Hoja de Google que Pedro edita (precios, cupos y ofertas). Ver README.
  hoja: {
    id: '1siDAAZ4JCMg3osG8L21eyvuYuAzxGcTctpVBARL8WPo', // Hoja "Escondidas · Precios y cupos de la web" (compartir: cualquiera con el enlace, lector)
    pestanas: { salidas: 'salidas', hoteles: 'hoteles', cruceros: 'cruceros' },
  },
  pagos: {
    cuentas: [], // Los datos de la cuenta se envían por WhatsApp al confirmar la reserva
    efectivo: 'En la oficina de Los Jardines Metropolitanos, Santiago.',
    tarjeta: 'Sí, aceptamos pagos con tarjeta.',
  },
  politicas: {
    deposito:
      'El depósito no es reembolsable. En algunos casos se devuelve como crédito para otro viaje, y en casos de fuerza mayor se devuelve en efectivo. Los tiempos de reembolso pueden variar según el método de pago y las condiciones.',
    cambios:
      'En viajes nacionales que no incluyen reserva de hotel, puedes pasar tu cupo a otra persona (cambio de nombre). En viajes internacionales o con reserva de hotel, los cambios pueden tener cargos extra.',
    cancelacionAgencia: 'Si la agencia cancela el viaje, te devolvemos el monto total.',
    menores: 'Depende de la actividad. En cada viaje te decimos si pueden ir niños y cuánto pagan.',
    clima:
      'Depende de la actividad. En muchos casos la excursión se pospone para el domingo siguiente. Si el COE emite una advertencia, por la seguridad de los viajeros esperamos a que la provincia o el lugar vuelva a alerta verde. Si no puedes asistir en la nueva fecha, se te genera un crédito, porque se considera fuerza mayor.',
  },
};

// Zonas de hoteles
export const zonas = [
  { id: 'punta-cana', nombre: 'Punta Cana y Bávaro' },
  { id: 'miches', nombre: 'Miches' },
  { id: 'la-romana', nombre: 'La Romana y Bayahíbe' },
  { id: 'samana', nombre: 'Samaná' },
  { id: 'puerto-plata', nombre: 'Puerto Plata' },
  { id: 'juan-dolio', nombre: 'Juan Dolio y Boca Chica' },
];

// ─── EXCURSIONES ─────────────────────────────────────────────────────────────
export const excursiones = [
  {
    slug: 'macao',
    codigo: 'MAC',
    destacada: true,
    nombre: 'Macao + Basílica de Higüey',
    nombreCorto: 'Macao',
    estado: 'activa',
    fecha: '2027-01-17',
    horaSalida: { 'puerto-plata': '12:30 a. m.', santiago: '2:00 a. m.' }, // madrugada del domingo
    horaCuenta: '00:30', // la cuenta regresiva llega a cero con la primera salida
    puntoEncuentro: PUNTOS_SALIDA,
    region: 'Higüey y Punta Cana',
    salidas: [
      { id: 'santiago', ciudad: 'Santiago', precio: 3995 },
      { id: 'puerto-plata', ciudad: 'Puerto Plata', precio: 4450 },
    ],
    deposito: 1000,
    precioNino: null,
    notaNinos: 'No es recomendable llevar niños a esta excursión. Si aun así quieres llevarlos, escríbenos antes de reservar.',
    requisitoBuggy: 'Para manejar el buggy necesitas licencia de conducir.',
    politicaCambios:
      'El depósito no es reembolsable, pero como es un viaje nacional sin hotel puedes pasarle tu cupo a otra persona. En algunos casos se devuelve como crédito para otro viaje, y en casos de fuerza mayor en efectivo.',
    fechaLimitePago: '2026-12-30',
    cuposTotal: 100,
    cupos: 77, // 100 en total, 23 ya separados (también se puede cambiar desde la hoja de Google)
    palabraClave: 'MACAO',
    foto: 'macao-buggy-saludo',
    resumen:
      'Un día completo con tu coro: buggies, Playa Macao, la Basílica de Higüey, Cueva Taína y casa típica. Con desayuno, almuerzo buffet y transporte desde Santiago o Puerto Plata.',
    incluye: [
      { icono: 'bus', texto: 'Transporte ida y vuelta' },
      { icono: 'cafe', texto: 'Desayuno' },
      { icono: 'plato', texto: 'Almuerzo buffet' },
      { icono: 'buggy', texto: 'Buggies dobles' },
      { icono: 'ola', texto: 'Playa Macao' },
      { icono: 'templo', texto: 'Basílica de Higüey' },
      { icono: 'cueva', texto: 'Cueva Taína' },
      { icono: 'casa', texto: 'Casa típica' },
      { icono: 'regalo', texto: 'Rifas y animación' },
    ],
    lugares: [
      {
        nombre: 'Buggies dobles',
        texto: 'Buggies de dos puestos por caminos de tierra hasta la orilla. Llegas lleno de polvo y con la sonrisa puesta.',
        foto: 'buggy-casco',
      },
      {
        nombre: 'Playa Macao',
        texto: 'Arena dorada, agua turquesa y acantilados. Tiempo libre para bañarte y tomar fotos.',
        foto: 'macao-acantilado',
      },
      {
        nombre: 'Basílica de Higüey',
        texto: 'El santuario de la Virgen de la Altagracia, con su arco de concreto que se ve desde lejos.',
        foto: 'basilica-real',
      },
      {
        nombre: 'Cueva Taína',
        texto: 'Parada en una cueva natural de agua dulce, de las que usaban los taínos.',
        foto: 'cueva-taina',
      },
      {
        nombre: 'Casa típica',
        texto: 'Una casa dominicana tradicional con muestras de café, cacao y productos locales.',
        foto: 'casa-tipica',
      },
    ],
    itinerario: [
      { hora: '12:30 a. m.', titulo: 'Salida desde Puerto Plata' },
      { hora: '2:00 a. m.', titulo: 'Salida desde Santiago' },
      { hora: '6:30 a. m.', titulo: 'Llegada a la Basílica de Higüey' },
      { hora: '8:30 a. m.', titulo: 'Playa Macao' },
      { hora: '12:30 p. m.', titulo: 'Almuerzo buffet, hasta la 1:00 p. m.' },
      { hora: '2:30 p. m.', titulo: 'Recorrido en buggy, con Cueva Taína y casa típica' },
      { hora: null, titulo: 'Regreso con rifas y animación' },
    ],
    llevar: [
      'Traje de baño y toalla',
      'Protector solar y gafas de sol',
      'Ropa y tenis que se puedan ensuciar',
      'Muda de ropa para el regreso',
      'Efectivo para gastos personales',
    ],
    galeria: [
      'macao-grupo-buggies',
      'macao-brindis',
      'macao-amigas-paz',
      'buggy-casco',
      'buggy-polvo',
      'macao-amigas-risas',
      'buggy-camino',
      'buggy-manejando',
    ],
    faq: [
      {
        p: '¿Cómo separo mi cupo?',
        r: 'Llena la reserva en esta página o escríbenos por WhatsApp. Haces el depósito de RD$1,000 por persona y te enviamos el comprobante con el cupo a tu nombre.',
      },
      {
        p: '¿Puedo pagar el resto en partes?',
        r: 'Sí. Después del depósito abonas lo que falta en partes, como te quede cómodo, siempre antes del día de la excursión.',
      },
      {
        p: '¿A qué hora sale la guagua?',
        r: 'En la madrugada del domingo 17: desde Puerto Plata a las 12:30 a. m. y desde Santiago a las 2:00 a. m. Antes del viaje te confirmamos por WhatsApp el punto exacto de salida.',
      },
      { p: '¿Hasta cuándo tengo para pagar?', r: 'Tienes hasta el 30 de diciembre de 2026 para completar el pago.' },
      { p: '¿Hay que saber manejar para los buggies?', r: 'Para manejar el buggy necesitas tener licencia de conducir.' },
      { p: '¿Pueden ir niños?', r: 'No es recomendable llevar niños a esta excursión. Si aun así quieres llevarlos, escríbenos antes de reservar.' },
      {
        p: '¿Qué pasa si no puedo ir?',
        r: 'El depósito no es reembolsable, pero como es un viaje nacional sin hotel puedes pasarle tu cupo a otra persona. En algunos casos se devuelve como crédito para otro viaje, y en casos de fuerza mayor en efectivo.',
      },
      {
        p: '¿Qué pasa si llueve?',
        r: 'En muchos casos la excursión se pospone para el domingo siguiente. Si el COE emite una advertencia, esperamos a que la zona vuelva a alerta verde. Si no puedes ir en la nueva fecha, te queda un crédito.',
      },
    ],
  },
  // Próximas salidas (flyers de la agencia, nov 2026). Sin página propia: se reservan en /reservar/.
  {
    slug: 'ballenas-cayo-levantado',
    codigo: 'BAL',
    nombre: 'Ballenas Jorobadas y Cayo Levantado',
    nombreCorto: 'Ballenas',
    region: 'Samaná',
    estado: 'activa',
    detalle: false,
    fecha: '2027-03-07',
    salidas: [
      { id: 'santiago', ciudad: 'Santiago', precio: 3995 },
      { id: 'puerto-plata', ciudad: 'Puerto Plata', precio: 4395 },
    ],
    deposito: 1000, // CONFIRMAR: se usa el depósito general de la agencia
    notaPrecio: 'por persona',
    foto: 'exc-ballenas',
    flyer: 'flyer-ballenas',
    resumen: 'Santuario de las ballenas jorobadas y día de playa en Cayo Levantado.',
  },
  {
    slug: 'cayo-arena',
    codigo: 'CAY',
    nombre: 'Cayo Arena VIP',
    region: '',
    estado: 'activa',
    detalle: false,
    fecha: '2027-04-18',
    salidas: [{ id: 'santiago', ciudad: 'Santiago', precio: 2995 }], // CONFIRMAR punto de salida
    deposito: 1000, // CONFIRMAR: se usa el depósito general de la agencia
    notaPrecio: 'por persona',
    foto: 'exc-cayo-arena',
    flyer: 'flyer-cayo-arena',
    resumen: 'Excursión VIP al cayo de arena blanca y agua cristalina.',
  },
  {
    slug: 'montecristi',
    codigo: 'MON',
    nombre: 'Montecristi y banco de arena Grand Grosier',
    nombreCorto: 'Montecristi',
    region: 'Montecristi',
    estado: 'activa',
    detalle: false,
    fecha: '2027-05-22',
    salidas: [{ id: 'santiago', ciudad: 'Santiago', precio: 3695 }], // CONFIRMAR punto de salida
    deposito: 1000, // CONFIRMAR: se usa el depósito general de la agencia
    notaPrecio: 'por persona',
    foto: 'exc-montecristi',
    flyer: 'flyer-montecristi',
    resumen: 'El banco de arena Grand Grosier, en medio del agua turquesa de Montecristi.',
  },
  {
    slug: 'tierra-tropical',
    codigo: 'TRO',
    nombre: 'Tierra Tropical: girasoles y Feria del Mango',
    nombreCorto: 'Tierra Tropical',
    region: 'Baní',
    estado: 'proximamente',
    detalle: false,
    fecha: null,
    fechaAprox: 'Junio 2027',
    fechaOrden: '2027-06-15',
    salidas: [{ id: 'santiago', ciudad: 'Santiago', precio: null }],
    deposito: null,
    notaPrecio: 'por persona',
    foto: 'exc-tierra-tropical',
    flyer: 'flyer-tierra-tropical',
    resumen: 'Recogida de girasoles y Feria del Mango en Baní. Fecha y precio por confirmar.',
  },
  {
    slug: 'el-dorado-park',
    codigo: 'DOR',
    nombre: 'El Dorado Park',
    region: '',
    estado: 'activa',
    detalle: false,
    fecha: '2027-07-24',
    salidas: [{ id: 'santiago', ciudad: 'Santiago', precio: 5595 }], // CONFIRMAR punto de salida
    deposito: 1000, // CONFIRMAR: se usa el depósito general de la agencia
    notaPrecio: 'por persona',
    foto: 'exc-el-dorado',
    flyer: 'flyer-el-dorado',
    resumen: 'Día de toboganes y piscinas en El Dorado Park.',
  },
];

// La próxima salida con fecha: es la que se anuncia en la portada.
export function proximaSalida(hoy = new Date(Date.now() - 4 * 3600e3).toISOString().slice(0, 10)) {
  const activas = excursiones.filter((e) => e.estado === 'activa' && e.fecha).sort((a, b) => a.fecha.localeCompare(b.fecha));
  return activas.find((e) => e.fecha >= hoy) || activas[activas.length - 1];
}

// ─── HOTELES ─────────────────────────────────────────────────────────────────
// Plantilla para un hotel con ficha completa y precio propio (hoy no hay ninguno publicado).
const hotelBase = {
  plan: 'Todo incluido',
  desde: null, // PENDIENTE: precio por persona por noche en habitación doble (US$)
  descripcion: null, // PENDIENTE
  incluye: [null, null, null, null, null], // PENDIENTE: restaurantes, actividades, club de niños, wifi, impuestos
  habitaciones: [
    { nombre: null, capacidad: null, desde: null },
    { nombre: null, capacidad: null, desde: null },
    { nombre: null, capacidad: null, desde: null },
  ],
  galeriaPendiente: ['Piscina', 'Habitación', 'Playa', 'Restaurante'],
};

// Hoteles que se publican solo con su oferta: la tarjeta se oculta sola cuando la oferta vence.
// `galeria`: fotos extra del hotel (slugs del mapa de fotos). `fotoTarjeta`: foto limpia para la tarjeta
// (si no hay, la tarjeta usa `foto`). Así el flyer completo se ve en la página del hotel y no en la lista.
const soloOferta = { plan: null, desde: null, descripcion: null, incluye: [], habitaciones: [], galeria: [], galeriaPendiente: [] };

// Ofertas vigentes. Cada oferta se oculta sola en la web después de `vence` (AAAA-MM-DD).
// Orden: por fecha de viaje (la más próxima primero) y, dentro de la misma fecha, de menor a mayor precio.
// `tipo: 'day-pass'` las manda a la sección Day pass de /hoteles/. Sin `vence`, no se esconden solas.
// Las de fecha fija (`vence` = día de entrada) salen del flyer de la brújula; los Princess son de mercado local.
export const hoteles = [
  // San Valentín: 12 al 14 de febrero de 2027. Todas en habitación doble, precio total para 2 adultos.
  {
    ...soloOferta,
    slug: 'playabachata-resort',
    nombre: 'PlayaBachata Resort',
    zona: 'puerto-plata',
    lugar: 'Maimón, Puerto Plata',
    foto: 'hotel-playabachata',
    fotoTarjeta: 'hotel-playabachata',
    oferta: {
      titulo: 'Del 12 al 14 de febrero de 2027',
      resumen: 'Desde RD$28,886 para 2 adultos',
      moneda: 'RD$',
      precios: [['Cerca de la playa', 28886], ['Habitación superior', 31233]],
      unidad: 'Total por la habitación doble (2 adultos), del 12 al 14 de febrero de 2027 (2 noches), todo incluido.',
      condiciones: [
        'Plan todo incluido.',
        'Tarifa sujeta a cambio y disponibilidad sin previo aviso.',
      ],
      vence: '2027-02-12',
    },
  },
  {
    ...soloOferta,
    slug: 'senator-puerto-plata',
    nombre: 'Senator Puerto Plata Spa Resort',
    zona: 'puerto-plata',
    lugar: 'Maimón, Puerto Plata',
    foto: 'hotel-senator',
    fotoTarjeta: 'hotel-senator',
    oferta: {
      titulo: 'Del 12 al 14 de febrero de 2027',
      resumen: 'Desde RD$35,555 para 2 adultos',
      moneda: 'RD$',
      precios: [['Junior suite, cama king', 35555], ['Junior suite cerca de la piscina, cama king', 36893]],
      unidad: 'Total por la habitación doble (2 adultos), del 12 al 14 de febrero de 2027 (2 noches), todo incluido.',
      condiciones: [
        'Plan todo incluido.',
        'Tarifa sujeta a cambio y disponibilidad sin previo aviso.',
      ],
      vence: '2027-02-12',
    },
  },
  {
    ...soloOferta,
    slug: 'dreams-cap-cana',
    nombre: 'Dreams Cap Cana Resort & Spa',
    zona: 'punta-cana',
    lugar: 'Cap Cana, Punta Cana',
    foto: 'hotel-dreams-cap-cana',
    fotoTarjeta: 'hotel-dreams-cap-cana',
    oferta: {
      titulo: 'Del 12 al 14 de febrero de 2027',
      resumen: 'Desde RD$46,968 para 2 adultos',
      moneda: 'RD$',
      precios: [['Junior suite, cama king', 46968], ['Doble deluxe con vista al mar', 47812]],
      unidad: 'Total por la habitación doble (2 adultos), del 12 al 14 de febrero de 2027 (2 noches), todo incluido.',
      condiciones: [
        'Plan todo incluido.',
        'Tarifa sujeta a cambio y disponibilidad sin previo aviso.',
      ],
      vence: '2027-02-12',
    },
  },
  {
    ...soloOferta,
    slug: 'wyndham-alltra-punta-cana',
    nombre: 'Wyndham Alltra Punta Cana',
    zona: 'punta-cana',
    lugar: 'Punta Cana',
    foto: 'hotel-wyndham-alltra',
    fotoTarjeta: 'hotel-wyndham-alltra',
    oferta: {
      titulo: 'Del 12 al 14 de febrero de 2027',
      resumen: 'Desde RD$54,975 para 2 adultos',
      moneda: 'RD$',
      precios: [['Estándar vista tropical, cama king', 54975], ['Estándar vista tropical, camas dobles', 59475]],
      unidad: 'Total por la habitación doble (2 adultos), del 12 al 14 de febrero de 2027 (2 noches), todo incluido.',
      condiciones: [
        'Plan todo incluido.',
        'Tarifa sujeta a cambio y disponibilidad sin previo aviso.',
      ],
      vence: '2027-02-12',
    },
  },
  {
    ...soloOferta,
    slug: 'hyatt-vivid',
    nombre: 'Hyatt Vivid Punta Cana',
    zona: 'punta-cana',
    lugar: 'Punta Cana',
    foto: 'hotel-hyatt-vivid',
    fotoTarjeta: 'hotel-hyatt-vivid',
    oferta: {
      titulo: 'Del 12 al 14 de febrero de 2027',
      resumen: 'RD$61,875 para 2 adultos',
      moneda: 'RD$',
      precios: [['Deluxe con cama king y vista al jardín', 61875], ['Doble deluxe con vista al jardín', 61875]],
      unidad: 'Total por la habitación doble (2 adultos), del 12 al 14 de febrero de 2027 (2 noches), todo incluido.',
      condiciones: [
        'Solo para adultos.',
        'Plan todo incluido.',
        'Tarifa sujeta a cambio y disponibilidad sin previo aviso.',
      ],
      vence: '2027-02-12',
    },
  },
  // Navidad y Año Nuevo
  {
    ...soloOferta,
    slug: 'grand-bavaro-princess-navidad',
    nombre: 'Grand Bávaro Princess',
    zona: 'punta-cana',
    lugar: 'Bávaro, Punta Cana',
    foto: 'flyer-princess-navidad',
    fotoTarjeta: 'hotel-princess-navidad',
    oferta: {
      titulo: 'Del 24 al 26 de diciembre',
      resumen: 'US$1,037 para 2 adultos',
      precios: [['2 adultos', 1037]],
      unidad: 'Precio para 2 adultos, del 24 al 26 de diciembre de 2026 (3 días y 2 noches).',
      condiciones: [
        'Tarifa sujeta a cambio y disponibilidad sin previo aviso.',
      ],
      vence: '2026-12-24',
      flyer: 'flyer-princess-navidad',
    },
  },
  {
    ...soloOferta,
    slug: 'riu-palace-punta-cana',
    nombre: 'Riu Palace Punta Cana',
    zona: 'punta-cana',
    lugar: 'Punta Cana',
    foto: 'flyer-riu-punta-cana',
    fotoTarjeta: 'hotel-riu-punta-cana',
    oferta: {
      titulo: 'Del 24 al 26 de diciembre',
      resumen: 'US$1,179 para 2 adultos',
      precios: [['2 adultos', 1179]],
      unidad: 'Precio para 2 adultos, del 24 al 26 de diciembre de 2026 (3 días y 2 noches).',
      condiciones: [
        'Tarifa sujeta a cambio y disponibilidad sin previo aviso.',
      ],
      vence: '2026-12-24',
      flyer: 'flyer-riu-punta-cana',
    },
  },
  {
    ...soloOferta,
    slug: 'riu-palace-bavaro',
    nombre: 'Riu Palace Bávaro',
    zona: 'punta-cana',
    lugar: 'Bávaro, Punta Cana',
    foto: 'flyer-riu-bavaro',
    fotoTarjeta: 'hotel-riu-bavaro',
    oferta: {
      titulo: 'Del 24 al 26 de diciembre',
      resumen: 'US$1,288 para 2 adultos',
      precios: [['2 adultos', 1288]],
      unidad: 'Precio para 2 adultos, del 24 al 26 de diciembre de 2026 (3 días y 2 noches).',
      condiciones: [
        'Tarifa sujeta a cambio y disponibilidad sin previo aviso.',
      ],
      vence: '2026-12-24',
      flyer: 'flyer-riu-bavaro',
    },
  },
  {
    ...soloOferta,
    slug: 'grand-bavaro-princess-ano-nuevo',
    nombre: 'Grand Bávaro Princess',
    zona: 'punta-cana',
    lugar: 'Bávaro, Punta Cana',
    foto: 'flyer-princess-ano-nuevo',
    fotoTarjeta: 'hotel-princess-ano-nuevo',
    oferta: {
      titulo: 'Del 30 de diciembre al 2 de enero',
      resumen: 'US$1,636 para 2 adultos',
      precios: [['2 adultos', 1636]],
      unidad: 'Precio para 2 adultos, del 30 de diciembre de 2026 al 2 de enero de 2027 (4 días y 3 noches).',
      condiciones: [
        'Tarifa sujeta a cambio y disponibilidad sin previo aviso.',
      ],
      vence: '2026-12-30',
      flyer: 'flyer-princess-ano-nuevo',
    },
  },
  {
    ...soloOferta,
    slug: 'tropical-beach-cofresi-palm',
    nombre: 'The Tropical Beach & Cofresí Palm',
    zona: 'puerto-plata',
    lugar: 'Cofresí, Puerto Plata',
    foto: 'flyer-tropical-cofresi',
    fotoTarjeta: 'hotel-tropical-cofresi',
    oferta: {
      titulo: 'Para reservar y viajar hasta el 23 de diciembre',
      resumen: 'Desde US$93 por persona por noche',
      precios: [['Fines de semana', 100], ['Días de semana', 93]],
      unidad: 'Por persona por noche.',
      condiciones: ['Mínimo 2 noches.', '1er niño gratis y el 2do paga US$50.', 'Días de semana: niños gratis.', 'Niños de 4 a 12 años.'],
      vence: '2026-12-23',
      flyer: 'flyer-tropical-cofresi',
    },
  },
  {
    ...soloOferta,
    slug: 'presidential-suites-lifestyle',
    nombre: 'Presidential Suites by Lifestyle',
    zona: 'puerto-plata',
    lugar: 'Cofresí, Puerto Plata',
    foto: 'flyer-presidential-suites',
    fotoTarjeta: 'hotel-presidential-suites',
    oferta: {
      titulo: 'Para reservar y viajar hasta el 23 de diciembre',
      resumen: 'US$164 por persona por noche',
      precios: [['Doble', 164], ['Niños (4 a 12 años)', 82]],
      unidad: 'Por persona por noche.',
      condiciones: ['Mínimo 2 noches.'],
      vence: '2026-12-23',
      flyer: 'flyer-presidential-suites',
    },
  },
  {
    ...soloOferta,
    slug: 'caribe-tropical-deluxe-princess',
    nombre: 'Caribe & Tropical Deluxe Princess',
    zona: 'punta-cana',
    lugar: 'Bávaro, Punta Cana',
    foto: 'flyer-caribe-tropical',
    fotoTarjeta: 'hotel-caribe-tropical',
    oferta: {
      titulo: 'Del 23 de diciembre al 28 de marzo',
      resumen: 'Desde RD$10,525 por persona',
      moneda: 'RD$',
      columnas: ['Doble', 'Sencilla'],
      precios: [
        ['23 al 27 de diciembre', 14880, 17165, '2026-12-27'],
        ['28 de diciembre al 1 de enero', 15100, 17385, '2027-01-01'],
        ['2 al 31 de enero', 10525, 12810, '2027-01-31'],
        ['1 de febrero al 28 de marzo', 11450, 13735],
      ],
      unidad: 'Precio por persona. Doble: dos personas en la habitación. Sencilla: una persona sola.',
      condiciones: [
        'Tarifa de mercado local (para dominicanos y residentes en el país).',
        'Cena navideña (24 de diciembre) o cena de gala (31 de diciembre) incluida.',
        'Niños: RD$6,100.',
      ],
      vence: '2027-03-28',
      flyer: 'flyer-caribe-tropical',
    },
  },
  {
    ...soloOferta,
    slug: 'punta-cana-princess',
    nombre: 'Punta Cana Princess',
    zona: 'punta-cana',
    lugar: 'Bávaro, Punta Cana',
    foto: 'flyer-punta-cana-princess',
    fotoTarjeta: 'hotel-punta-cana-princess',
    oferta: {
      titulo: 'Del 23 de diciembre al 28 de marzo',
      resumen: 'Desde RD$11,450 por persona',
      moneda: 'RD$',
      columnas: ['Doble', 'Sencilla'],
      precios: [
        ['23 al 27 de diciembre', 15250, 17535, '2026-12-27'],
        ['28 de diciembre al 1 de enero', 15630, 17915, '2027-01-01'],
        ['2 al 31 de enero', 11450, 13735, '2027-01-31'],
        ['1 de febrero al 28 de marzo', 12100, 14385],
      ],
      unidad: 'Precio por persona. Doble: dos personas en la habitación. Sencilla: una persona sola.',
      condiciones: [
        'Tarifa de mercado local (para dominicanos y residentes en el país).',
        'Cena navideña (24 de diciembre) o cena de gala (31 de diciembre) incluida.',
        'Solo para adultos.',
      ],
      vence: '2027-03-28',
      flyer: 'flyer-punta-cana-princess',
    },
  },
  {
    ...soloOferta,
    slug: 'princess-family-club',
    nombre: 'Princess Family Club',
    zona: 'punta-cana',
    lugar: 'Bávaro, Punta Cana',
    foto: 'flyer-princess-family',
    fotoTarjeta: 'hotel-princess-family',
    oferta: {
      titulo: 'Del 23 de diciembre al 28 de marzo',
      resumen: 'Desde RD$13,420 por persona',
      moneda: 'RD$',
      columnas: ['Doble', 'Sencilla'],
      precios: [
        ['23 al 27 de diciembre', 17160, 19445, '2026-12-27'],
        ['28 de diciembre al 1 de enero', 17920, 20205, '2027-01-01'],
        ['2 al 31 de enero', 13420, 15705, '2027-01-31'],
        ['1 de febrero al 28 de marzo', 14410, 16695],
      ],
      unidad: 'Precio por persona. Doble: dos personas en la habitación. Sencilla: una persona sola.',
      condiciones: [
        'Tarifa de mercado local (para dominicanos y residentes en el país).',
        'Cena navideña (24 de diciembre) o cena de gala (31 de diciembre) incluida.',
        'Niños: RD$6,100.',
      ],
      vence: '2027-03-28',
      flyer: 'flyer-princess-family',
    },
  },
  // Day pass: sin noche de hotel. No llevan `vence` porque el flyer no trae fecha de fin.
  {
    ...soloOferta,
    tipo: 'day-pass',
    slug: 'day-pass-blue-bay-villas-doradas',
    nombre: 'Blue Bay Villas Doradas',
    zona: 'puerto-plata',
    lugar: 'Puerto Plata',
    foto: 'flyer-dp-blue-bay',
    fotoTarjeta: 'hotel-dp-blue-bay',
    oferta: {
      titulo: 'De 10:30 a. m. a 5:30 p. m.',
      resumen: 'RD$3,500 por persona',
      moneda: 'RD$',
      precios: [['Por persona', 3500]],
      unidad: 'Day pass por persona, impuestos incluidos. Tarifa del 1 de enero al 23 de diciembre.',
      condiciones: [
        'Almuerzo buffet de 12:30 a 3:00 p. m. y snacks de 11:30 a. m. a 5:30 p. m.',
        'Bebidas nacionales ilimitadas.',
        'Tres piscinas, camastros y toallas de playa.',
        'Programa de actividades, deportes acuáticos no motorizados y juegos de mesa.',
        'Lleva tu cédula o ID: el hotel la pide al entrar.',
        'Tarifa y condiciones sujetas a cambio y disponibilidad del hotel.',
      ],
      flyer: 'flyer-dp-blue-bay',
    },
  },
  {
    ...soloOferta,
    tipo: 'day-pass',
    slug: 'day-pass-sunscape-dominicus',
    nombre: 'Sunscape Dominicus',
    zona: 'la-romana',
    lugar: 'Bayahíbe, La Romana',
    foto: 'flyer-dp-sunscape',
    fotoTarjeta: 'hotel-dp-sunscape',
    oferta: {
      titulo: 'De 10:00 a. m. a 6:00 p. m.',
      resumen: 'US$85 por adulto',
      precios: [['Adultos', 85], ['Niños de 3 a 12 años', 50]],
      unidad: 'Day pass por persona.',
      condiciones: [
        'Almuerzo buffet en Windows y Kaleidoscope.',
        'Snacks en Sunny Side y café, postres y panadería danesa en Coco Café.',
        'Bebidas nacionales en los bares, excepto en el área Sun Club.',
        'Sillas en playa y piscinas, toallas y actividades.',
        'Grupos desde 20 personas: una habitación de hospitalidad, sujeta a disponibilidad.',
        '1 persona gratis por cada 25 pagadas.',
      ],
      flyer: 'flyer-dp-sunscape',
    },
  },
  {
    ...soloOferta,
    tipo: 'day-pass',
    slug: 'day-pass-emotions-juan-dolio',
    nombre: 'Emotions Juan Dolio',
    zona: 'juan-dolio',
    lugar: 'Juan Dolio',
    foto: 'flyer-dp-emotions',
    fotoTarjeta: 'hotel-dp-emotions',
    oferta: {
      titulo: 'De 10:30 a. m. a 5:30 p. m.',
      resumen: 'US$85 por adulto',
      precios: [['Adultos', 85], ['Niños de 5 a 12 años', '50 % de la tarifa']],
      unidad: 'Day pass por persona.',
      condiciones: [
        'Recibimiento navideño y cóctel de bienvenida.',
        'Almuerzo buffet y snacks ilimitados de 11:00 a. m. a 5:30 p. m.',
        'Bebidas nacionales ilimitadas de 10:00 a. m. a 5:00 p. m.',
        'Acceso a las áreas del hotel y actividades en playa y piscina.',
        'Grupos desde 20 personas: 1 cortesía por cada 20 pagadas, máximo 3 por grupo.',
      ],
      flyer: 'flyer-dp-emotions',
    },
  },
  {
    ...soloOferta,
    tipo: 'day-pass',
    slug: 'day-pass-santo-domingo-bay',
    nombre: 'Santo Domingo Bay',
    zona: 'juan-dolio',
    lugar: 'Boca Chica',
    foto: 'flyer-dp-sd-bay',
    fotoTarjeta: 'hotel-dp-sd-bay',
    oferta: {
      titulo: 'De 11:00 a. m. a 6:00 p. m.',
      resumen: 'US$125 por adulto, grupos desde 15 personas',
      precios: [['Adultos', 125], ['Niños de 5 a 11 años', '50 % de descuento'], ['Niños de 0 a 4 años', 'Gratis']],
      unidad: 'Day pass por persona.',
      condiciones: [
        'Para grupos desde 15 personas.',
        'Almuerzo buffet y snack bar.',
        'Bebidas nacionales ilimitadas.',
        'Acceso a las áreas comunes y toallas.',
      ],
      flyer: 'flyer-dp-sd-bay',
    },
  },
];

// Ofertas que ya terminaron y se quitaron: su enlace lleva a la lista de hoteles (302, por si vuelven).
// Cuando una oferta sale de `hoteles`, se agrega aquí su slug.
export const hotelesRetirados = [
  'select-sosua',
  'whala-bavaro',
  'hm-alma-de-bayahibe',
  'sunscape-dominicus',
  'ocean-blue-sand',
  'moon-palace-the-grand',
  'ocean-el-faro',
  'hard-rock-punta-cana',
  'viva-v-samana',
  'viva-heavens',
  'viva-tangerine',
  'viva-dominicus-palace',
  'viva-miches',
];

// ─── ARMA TU VIAJE (/arma-tu-viaje/) ─────────────────────────────────────────
// Las fechas y precios de hotel salen solos de contenido/bloqueos.json (lo actualiza
// GitHub cada 4 horas desde la hoja del mayorista; ver README). Aquí solo va lo que la
// persona puede agregar a su viaje. Todo esto se cotiza: en la web no lleva precio.
export const viaje = {
  // De dónde puede salir el transporte (la primera opción es "sin transporte")
  transporte: ['Santiago', 'Santo Domingo', 'Puerto Plata', 'La Vega', 'Otra ciudad'],
  // Actividades que se pueden pedir para un día del viaje, por zona
  actividades: {
    'punta-cana': ['Isla Saona', 'Catamarán con snorkel', 'Buggies y cenote', 'Parasailing', 'Nado con delfines'],
    'la-romana': ['Isla Saona', 'Isla Catalina', 'Altos de Chavón'],
    'puerto-plata': ['Teleférico y Fortaleza San Felipe', '27 Charcos de Damajagua', 'Ocean World', 'Paseo por Sosúa y Cabarete'],
    'juan-dolio': ['Zona Colonial de Santo Domingo', 'Los Tres Ojos', 'Día de playa en Boca Chica'],
  },
};

// ─── PAQUETES ────────────────────────────────────────────────────────────────
// Sección apagada: la agencia todavía no confirma paquetes (nov 2026). No sale en el menú,
// el pie, el inicio ni el formulario de contacto, y no se genera /paquetes/.
// Para volver a mostrarla: `paquetes: true` y agregar aquí los paquetes reales.
// `cruceros: false` (26 nov 2026): el crucero de Año Nuevo no tiene fecha, precio ni itinerario,
// así que la página decía "Consultar". Mientras tanto los cruceros se cotizan por WhatsApp desde
// "También te cotizamos" en el inicio y desde el formulario de contacto.
export const secciones = { paquetes: false, cruceros: false };
export const paquetes = [];

// ─── CRUCEROS ────────────────────────────────────────────────────────────────
export const cruceros = [
  {
    slug: 'ano-nuevo',
    nombre: 'Crucero de Año Nuevo',
    barco: 'Costa Pacifica',
    naviera: 'Costa Cruceros',
    foto: 'costa-pacifica',
    fecha: null, // PENDIENTE
    noches: null, // PENDIENTE
    puertoSalida: null, // PENDIENTE
    deposito: null, // PENDIENTE
    resumen: 'Recibe el Año Nuevo en el mar con el grupo de Escondidas: comidas, entretenimiento y varias noches de puerto en puerto.',
    itinerario: [
      { dia: 'Día 1', titulo: null, pendiente: 'Embarque en [puerto de salida]' },
      { dia: 'Día 2', titulo: null, pendiente: 'Puerto por confirmar' },
      { dia: 'Día 3', titulo: null, pendiente: 'Puerto por confirmar' },
      { dia: '31 de diciembre', titulo: 'Fiesta de Año Nuevo a bordo' },
      { dia: 'Último día', titulo: null, pendiente: 'Desembarque en [puerto]' },
    ],
    cabinas: [
      { nombre: 'Interior', texto: 'Sin ventana. La opción más económica.', precio: null },
      { nombre: 'Exterior', texto: 'Con ventana al mar.', precio: null },
      { nombre: 'Balcón', texto: 'Tu propio balcón para recibir el año.', precio: null },
    ],
    requisitos: ['Pasaporte vigente', 'Visa de EE. UU. o Schengen', null],
    incluye: [null, null, null], // PENDIENTE: comidas a bordo, entretenimiento, propinas/impuestos
  },
];

// ─── OTROS SERVICIOS (se cotizan por WhatsApp; páginas en la Fase 3) ─────────
// Es una función porque el panel de ofertas puede encender la sección de cruceros sin regenerar el sitio.
export const otrosServicios = () => [
  // Mientras la sección de cruceros está apagada, se cotizan por aquí.
  ...(secciones.cruceros
    ? []
    : [{ icono: 'barco', nombre: 'Cruceros', texto: 'En grupo o a tu medida, con tus fechas.', mensaje: 'Hola, quiero cotizar un crucero.' }]),
  { icono: 'avion', nombre: 'Boletos aéreos', texto: 'Te buscamos el mejor vuelo para tus fechas.', mensaje: 'Hola, quiero cotizar un boleto aéreo.' },
  { icono: 'auto', nombre: 'Rent car', texto: 'Vehículo listo para tus vacaciones.', mensaje: 'Hola, quiero cotizar un rent car.' },
  { icono: 'escudo', nombre: 'Seguros de viaje', texto: 'Viaja cubierto dentro y fuera del país.', mensaje: 'Hola, quiero cotizar un seguro de viaje.' },
  { icono: 'cuotas', nombre: 'Financiamiento', texto: 'Viaja ahora y paga por partes.', mensaje: 'Hola, quiero saber cómo funciona el financiamiento.' },
];

// ─── PREGUNTAS FRECUENTES GENERALES ──────────────────────────────────────────
export const faqGeneral = [
  {
    p: '¿Cómo separo mi cupo?',
    r: 'Reserva en la web o escríbenos por WhatsApp. Haces el depósito y te enviamos el comprobante con el cupo a tu nombre.',
  },
  {
    p: '¿Puedo pagar en partes?',
    r: 'Sí. Separas con un depósito y abonas el resto a tu ritmo, siempre antes de la fecha del viaje.',
  },
  {
    p: '¿Necesito visa para viajar fuera?',
    r: 'Depende del destino. Antes de reservar te decimos qué documentos pide cada viaje.',
  },
  {
    p: '¿Dónde están ubicados?',
    r: 'En el Edificio Reina, local B8, Los Jardines Metropolitanos, Santiago. También te atendemos completo por WhatsApp.',
  },
  {
    p: '¿Qué pasa si no puedo ir?',
    r: 'El depósito no es reembolsable. En viajes nacionales sin hotel puedes pasarle tu cupo a otra persona; en viajes internacionales o con hotel, los cambios pueden tener cargos extra.',
  },
  { p: '¿Qué pasa si la agencia cancela?', r: 'Te devolvemos el monto total.' },
];

// ─── TESTIMONIOS (solo con permiso del cliente) ──────────────────────────────
export const testimonios = [
  { texto: null, nombre: null, viaje: null, pendiente: true },
  { texto: null, nombre: null, viaje: null, pendiente: true },
  { texto: null, nombre: null, viaje: null, pendiente: true },
];

// ─── FOTOS: texto alternativo y crédito ──────────────────────────────────────
const propia = { autor: 'Escondidas Multiservices', licencia: 'Foto de una excursión de la agencia' };
const pendienteWiki = { autor: null, licencia: null, fuente: 'Wikimedia Commons' }; // PENDIENTE: autor y licencia
const promo = { autor: 'Hotel o mayorista de la oferta', licencia: 'Material promocional' };

export const fotos = {
  'buggy-caravana': { alt: 'Caravana de buggies levantando polvo en un camino de tierra', credito: propia },
  'buggy-polvo': { alt: 'Buggies avanzando entre árboles y polvo bajo el cielo azul', credito: propia },
  'buggy-casco': { alt: 'Viajero con casco rojo y bandana manejando un buggy', credito: propia },
  'buggy-manejando': { alt: 'Manos al volante de un buggy en un camino de tierra', credito: propia },
  'buggy-amigas': { alt: 'Grupo de amigas con bandanas y cascos dentro de un buggy', credito: propia },
  'buggy-amigas-2': { alt: 'Amigas riendo dentro de un buggy lleno de lodo', credito: propia },
  'buggy-camino': { alt: 'Camino de tierra entre árboles verdes con buggies adelante', credito: propia },
  'buggy-volante': { alt: 'Volante de un buggy cubierto de lodo en pleno recorrido', credito: propia },
  // foco: hacia dónde se recorta la foto cuando el espacio es más alto o más ancho que ella
  'macao-grupo-buggies': { alt: 'El grupo completo con los brazos en alto frente a la fila de buggies', credito: propia, foco: '46% 72%' },
  'macao-buggy-saludo': { alt: 'Tres viajeros en un buggy lleno de lodo, uno saludando con la mano en alto', credito: propia, foco: '55% 45%' },
  'macao-amigas-paz': { alt: 'Dos amigas sonriendo y haciendo la señal de la paz dentro de un buggy', credito: propia, foco: '52% 45%' },
  'macao-amigas-risas': { alt: 'Amigas riendo en un buggy cubierto de lodo bajo el cielo azul', credito: propia, foco: '40% 48%' },
  'macao-brindis': { alt: 'Viajeras y viajeros con casco y bandana brindando bajo un techo de yagua', credito: propia, foco: '48% 50%' },
  'basilica-real': { alt: 'Fachada roja y el gran arco de la Basílica de Higüey bajo un cielo azul', credito: propia },
  'basilica-higuey': { alt: 'Fachada de la Basílica de Nuestra Señora de la Altagracia en Higüey', credito: pendienteWiki },
  'basilica-aerea': { alt: 'La Basílica de Higüey vista desde arriba, con la ciudad alrededor', credito: pendienteWiki },
  'altagracia-cuadro': { alt: 'Cuadro de la Virgen de la Altagracia', credito: pendienteWiki },
  'macao-acantilado': { alt: 'Acantilado verde frente al mar turquesa en Playa Macao', credito: pendienteWiki },
  'saona-playa': { alt: 'Playa de Isla Saona con palmeras inclinadas sobre el agua', credito: { autor: 'Danu Widjajanto y Oleg Yunakov', licencia: 'CC BY-SA 4.0', fuente: 'Wikimedia Commons' } },
  'saona-palmera': { alt: 'Palmera inclinada sobre el agua turquesa de Isla Saona', credito: { autor: 'Danu Widjajanto y Oleg Yunakov', licencia: 'CC BY-SA 4.0', fuente: 'Wikimedia Commons' } },
  'saona-cocoteros': { alt: 'Cocoteros sobre la arena blanca de Isla Saona', credito: { autor: 'Danu Widjajanto y Oleg Yunakov', licencia: 'CC BY-SA 4.0', fuente: 'Wikimedia Commons' } },
  'bahia-aguilas': { alt: 'Arena blanca y agua turquesa en Bahía de las Águilas', credito: { autor: 'jordina_co', licencia: 'CC BY-SA 2.0', fuente: 'Wikimedia Commons' } },
  'salto-limon': { alt: 'Cascada del Salto El Limón entre la vegetación de Samaná', credito: { autor: 'Daniel Lobo', licencia: 'CC BY 2.0', fuente: 'Wikimedia Commons' } },
  'pico-duarte': { alt: 'Pinos y sol en el camino al Pico Duarte', credito: { autor: 'jvg19', licencia: 'CC BY 3.0', fuente: 'Wikimedia Commons' } },
  'costa-pacifica': { alt: 'El crucero Costa Pacifica atracado entre montañas', credito: { autor: 'Diego Delso', licencia: 'CC BY-SA 4.0', fuente: 'Wikimedia Commons' } },
  lopesan: { alt: 'Vista aérea del Lopesan Costa Bávaro frente a la playa', credito: { autor: 'IsaiahRogers', licencia: 'CC BY-SA 4.0', fuente: 'Wikimedia Commons' } },
  'flyer-ocean-blue-sand': { alt: 'Flyer: Ocean Blue & Sand, oferta Black Friday desde US$182', credito: { autor: 'Hotel o mayorista de la oferta', licencia: 'Material promocional' } },
  'flyer-ocean-el-faro': { alt: 'Flyer: Ocean El Faro, oferta Black Friday desde US$196', credito: { autor: 'Hotel o mayorista de la oferta', licencia: 'Material promocional' } },
  'flyer-hard-rock': { alt: 'Flyer: Hard Rock Punta Cana del 27 al 29 de noviembre, US$998 en ocupación doble', credito: { autor: 'Hotel o mayorista de la oferta', licencia: 'Material promocional' } },
  'flyer-tropical-cofresi': { alt: 'Flyer: The Tropical Beach & Cofresí Palm, US$100 fines de semana y US$93 días de semana', credito: { autor: 'Hotel o mayorista de la oferta', licencia: 'Material promocional' } },
  'flyer-presidential-suites': { alt: 'Flyer: Presidential Suites by Lifestyle, doble US$164 y niños US$82', credito: { autor: 'Hotel o mayorista de la oferta', licencia: 'Material promocional' } },
  'hotel-ocean-blue-sand': { alt: 'Piscina y palapa del Ocean Blue & Sand vistas desde arriba', credito: { autor: 'Hotel o mayorista de la oferta', licencia: 'Material promocional' } },
  'hotel-ocean-el-faro': { alt: 'Playa con palapas y mar turquesa frente al Ocean El Faro', credito: { autor: 'Hotel o mayorista de la oferta', licencia: 'Material promocional' } },
  'hotel-presidential-suites': { alt: 'Piscina rodeada de camastros y jardines en Presidential Suites, Cofresí', credito: { autor: 'Hotel o mayorista de la oferta', licencia: 'Material promocional' } },
  'hotel-tropical-cofresi': { alt: 'Camas de playa con cortinas blancas bajo las palmeras en Cofresí', credito: { autor: 'Hotel o mayorista de la oferta', licencia: 'Material promocional' } },
  'flyer-select-sosua': { alt: 'Flyer: Select Sosúa Adults Only, del 4 al 6 de diciembre, US$545 para 2 adultos', credito: promo },
  'flyer-whala-bavaro': { alt: 'Flyer: Whala! Bávaro, del 11 al 13 de diciembre, US$323 para 2 adultos', credito: promo },
  'flyer-hm-alma': { alt: 'Flyer: HM Alma de Bayahibe, del 11 al 13 de diciembre, US$394 para 2 adultos', credito: promo },
  'flyer-sunscape-dominicus': { alt: 'Flyer: Sunscape Dominicus, del 11 al 13 de diciembre, US$594 para 2 adultos', credito: promo },
  'flyer-ocean-blue-especial': { alt: 'Flyer: Ocean Blue & Sand, del 11 al 13 de diciembre, US$169 por persona por noche y 1er niño gratis', credito: promo },
  'flyer-hyatt-vivid': { alt: 'Flyer: Hyatt Vivid, del 11 al 13 de diciembre, US$901 para 2 adultos', credito: promo },
  'flyer-moon-palace-grand': { alt: 'Flyer: Moon Palace The Grand, del 11 al 13 de diciembre, US$1,493 en ocupación doble y 3 niños gratis', credito: promo },
  'flyer-caribe-tropical': { alt: 'Flyer: Caribe & Tropical Deluxe Princess, precios por persona del 23 de diciembre al 28 de marzo, desde RD$10,525', credito: promo },
  'flyer-punta-cana-princess': { alt: 'Flyer: Punta Cana Princess, solo adultos, precios por persona del 23 de diciembre al 28 de marzo, desde RD$11,450', credito: promo },
  'flyer-princess-family': { alt: 'Flyer: Princess Family Club, precios por persona del 23 de diciembre al 28 de marzo, desde RD$13,420', credito: promo },
  'hotel-select-sosua': { alt: 'Edificios amarillos con techos azules entre jardines en Select Sosúa', credito: promo },
  'hotel-whala-bavaro': { alt: 'Edificios blancos frente a la playa de Bávaro en Whala! Bávaro', credito: promo },
  'hotel-hm-alma': { alt: 'Edificios blancos de techo rojo entre palmeras en HM Alma de Bayahibe', credito: promo },
  'hotel-sunscape-dominicus': { alt: 'Piscina infantil con toboganes y jardines en Sunscape Dominicus', credito: promo },
  'hotel-ocean-blue-especial': { alt: 'Glorieta y edificios del Ocean Blue & Sand reflejados en la piscina', credito: promo },
  'hotel-hyatt-vivid': { alt: 'Piscinas entre palmeras y techos rojos del Hyatt Vivid vistos desde arriba', credito: promo },
  'hotel-moon-palace-grand': { alt: 'Torre del Moon Palace The Grand con sus piscinas y palapas, y el bosque al fondo', credito: promo },
  'hotel-caribe-tropical': { alt: 'Edificios rojo, naranja y azul junto a la piscina del Caribe & Tropical Deluxe Princess al atardecer', credito: promo },
  'hotel-punta-cana-princess': { alt: 'Bar de piscina bajo un techo blanco y palmeras en Punta Cana Princess', credito: promo },
  'hotel-princess-family': { alt: 'Parque acuático infantil con toboganes y un balde que vuelca agua en Princess Family Club', credito: promo },
  'flyer-viva-samana': { alt: 'Flyer: Viva V Samaná, desde US$139 por persona por noche', credito: promo },
  'flyer-viva-heavens': { alt: 'Flyer: Viva Heavens, desde US$130 por persona por noche', credito: promo },
  'flyer-viva-tangerine': { alt: 'Flyer: Viva Tangerine, desde US$119 por persona por noche', credito: promo },
  'flyer-viva-dominicus': { alt: 'Flyer: Viva Dominicus Palace, desde US$225 por persona por noche', credito: promo },
  'flyer-viva-miches': { alt: 'Flyer: Viva Miches, desde US$220 por persona por noche', credito: promo },
  'hotel-viva-samana': { alt: 'Vista aérea de la piscina y los cocoteros frente a la playa en Viva V Samaná', credito: promo },
  'hotel-viva-heavens': { alt: 'Playa de arena clara con sombrillas y un catamarán frente al Viva Heavens', credito: promo },
  'hotel-viva-tangerine': { alt: 'Piscina con camastros azules junto a la playa de Cabarete en Viva Tangerine', credito: promo },
  'hotel-viva-dominicus': { alt: 'Vista aérea de la piscina y el mar turquesa en Viva Dominicus Palace', credito: promo },
  'hotel-viva-miches': { alt: 'Camastros y sombrillas blancas en la arena entre palmeras en Viva Miches', credito: promo },
  hardrock: { alt: 'Vista aérea del Hard Rock Punta Cana y su playa al atardecer', credito: { autor: 'Hard Rock Punta Cana', licencia: 'Cortesía del hotel' } },
  zemi: { alt: 'Piscina infinita frente a la bahía de Miches en Zemi Miches', credito: { autor: 'Zemi Miches', licencia: 'Cortesía del hotel' } },
  bayahibe: { alt: 'Muelle con palapa sobre el mar en Bayahíbe', credito: { autor: 'Mariordo', licencia: 'CC BY-SA 4.0', fuente: 'Wikimedia Commons' } },
  'exc-ballenas': { alt: 'Ballena jorobada saltando frente a una playa con palmeras', credito: { autor: 'Escondidas Multiservices', licencia: 'Imagen del flyer de la excursión' } },
  'exc-cayo-arena': { alt: 'Cayo de arena blanca rodeado de lanchas y agua turquesa', credito: { autor: 'Escondidas Multiservices', licencia: 'Imagen del flyer de la excursión' } },
  'exc-montecristi': { alt: 'Banco de arena en el mar turquesa frente al morro de Montecristi', credito: { autor: 'Escondidas Multiservices', licencia: 'Imagen del flyer de la excursión' } },
  'exc-el-dorado': { alt: 'Toboganes y piscina de un parque acuático entre palmeras', credito: { autor: 'Escondidas Multiservices', licencia: 'Imagen del flyer de la excursión' } },
  'exc-tierra-tropical': { alt: 'Campo de girasoles y puestos de mangos', credito: { autor: 'Escondidas Multiservices', licencia: 'Imagen del flyer de la excursión' } },
  'flyer-ballenas': { alt: 'Flyer: Ballenas Jorobadas y Cayo Levantado, domingo 7 de marzo de 2027', credito: { autor: 'Escondidas Multiservices', licencia: 'Flyer de la agencia' } },
  'flyer-cayo-arena': { alt: 'Flyer: Cayo Arena VIP, domingo 18 de abril de 2027', credito: { autor: 'Escondidas Multiservices', licencia: 'Flyer de la agencia' } },
  'flyer-montecristi': { alt: 'Flyer: Montecristi, banco de arena Grand Grosier, 22 de mayo de 2027', credito: { autor: 'Escondidas Multiservices', licencia: 'Flyer de la agencia' } },
  'flyer-el-dorado': { alt: 'Flyer: El Dorado Park, 24 de julio de 2027', credito: { autor: 'Escondidas Multiservices', licencia: 'Flyer de la agencia' } },
  'flyer-tierra-tropical': { alt: 'Flyer: Tierra Tropical en Baní, junio de 2027', credito: { autor: 'Escondidas Multiservices', licencia: 'Flyer de la agencia' } },
  'cueva-taina': { alt: 'Cueva de piedra con una poza de agua dulce cristalina y luz que entra desde arriba', credito: { autor: 'Escondidas Multiservices', licencia: 'Imagen ilustrativa generada con IA' } },
  'casa-tipica': { alt: 'Casa dominicana de madera pintada con café y cacao servidos en la galería', credito: { autor: 'Escondidas Multiservices', licencia: 'Imagen ilustrativa generada con IA' } },
  'hardrock-piscina': { alt: 'Piscina y edificios del Hard Rock Punta Cana entre palmeras, con el mar al fondo', credito: { autor: 'Magnus Bråth', licencia: 'CC BY 2.0', fuente: 'Wikimedia Commons' } },
  guatape: { alt: 'Casas de colores en el pueblo de Guatapé, Colombia', credito: { autor: 'Escondidas Multiservices', licencia: 'Publicación de la agencia en Instagram' } },
};
