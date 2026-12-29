// Lo que publica el panel se monta encima de contenido/datos.mjs, sin tocar el archivo.
// aplicar(contenido) cambia las listas que leen las plantillas; aplicar(null) vuelve a lo del repositorio.
import { hoteles, excursiones, paquetes, cruceros, secciones, fotos, sitio } from './datos.mjs';
import manifest from '../public/img/f/manifest.json' with { type: 'json' };

const copia = (x) => JSON.parse(JSON.stringify(x));
const BASE = { hoteles: copia(hoteles), excursiones: copia(excursiones), paquetes: copia(paquetes), cruceros: copia(cruceros), secciones: { ...secciones }, hoja: sitio.hoja };
const SOLO_OFERTA = { plan: null, desde: null, descripcion: null, incluye: [], habitaciones: [], galeria: [], galeriaPendiente: [] };
let agregadas = [];

// Punto de partida del panel. Los cruceros de ejemplo (sección apagada) no pasan.
export const contenidoBase = () => ({
  version: 0,
  hoteles: copia(BASE.hoteles),
  excursiones: copia(BASE.excursiones),
  paquetes: BASE.secciones.paquetes ? copia(BASE.paquetes) : [],
  cruceros: BASE.secciones.cruceros ? copia(BASE.cruceros) : [],
  fotos: {},
});

const llenar = (lista, nueva) => lista.splice(0, lista.length, ...nueva);

export function aplicar(c) {
  for (const s of agregadas) {
    delete fotos[s];
    delete manifest[s];
  }
  agregadas = [];
  if (!c) {
    for (const k of ['hoteles', 'excursiones', 'paquetes', 'cruceros']) llenar({ hoteles, excursiones, paquetes, cruceros }[k], copia(BASE[k]));
    Object.assign(secciones, BASE.secciones);
    sitio.hoja = BASE.hoja;
    return;
  }
  for (const [slug, f] of Object.entries(c.fotos || {})) {
    fotos[slug] = { alt: f.alt || '', credito: f.credito || null };
    manifest[slug] = { w: f.w, h: f.h, anchos: f.anchos, color: f.color, base: '/oferta-img/' };
    agregadas.push(slug);
  }
  const vivos = (l) => (l || []).filter((x) => !x.oculta && (!x.foto || manifest[x.foto]));
  llenar(hoteles, vivos(c.hoteles).map((h) => ({ ...SOLO_OFERTA, ...h })));
  llenar(excursiones, vivos(c.excursiones));
  llenar(paquetes, vivos(c.paquetes));
  llenar(cruceros, vivos(c.cruceros));
  secciones.paquetes = paquetes.length > 0;
  secciones.cruceros = cruceros.length > 0;
  sitio.hoja = null; // con el panel, los precios ya no se leen de la hoja de Google
}
