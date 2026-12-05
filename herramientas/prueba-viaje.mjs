// Pruebas de "Arma tu viaje": cuentas y fechas (en varias zonas horarias) y la página completa en un celular.
// Uso: node build.mjs && node herramientas/prueba-viaje.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const RAIZ = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const ESTE = fileURLToPath(import.meta.url);
let fallos = 0;
const ver = (cond, msg, extra = '') => {
  console.log(`${cond ? '  ok   ' : '  FALLA'} ${msg}${cond || !extra ? '' : ` → ${extra}`}`);
  if (!cond) fallos++;
};

function cargarViaje() {
  const m = { exports: {} };
  vm.runInNewContext(fs.readFileSync(path.join(RAIZ, 'public/js/viaje.js'), 'utf8'), { module: m });
  return m.exports;
}

/* ── 1. Cuentas y fechas, sin navegador ─────────────────────────────────── */
if (process.argv.includes('--unidad')) {
  const P = cargarViaje();
  const tz = process.env.TZ;
  const suma = [['2026-12-31', 1, '2027-01-01'], ['2027-02-28', 1, '2027-03-01'], ['2028-02-28', 1, '2028-02-29'], ['2027-03-13', 1, '2027-03-14'], ['2027-03-14', 1, '2027-03-15'], ['2027-03-27', 2, '2027-03-29'], ['2027-11-06', 2, '2027-11-08'], ['2027-04-03', 1, '2027-04-04']];
  ver(suma.every(([a, n, z]) => P.sumarDias(a, n) === z), `[${tz}] sumar días cruzando mes, año, bisiesto y cambios de hora`);
  ver(JSON.stringify(P.diasDelViaje({ entrada: '2027-03-13', noches: 2 })) === '["2027-03-13","2027-03-14","2027-03-15"]', `[${tz}] día por día cuando cambia la hora`);
  ver(P.diasDelViaje({ entrada: '2026-12-31', noches: 1 }).join() === '2026-12-31,2027-01-01' && P.diasDelViaje({ entrada: '2027-01-29', noches: 3 }).length === 4, `[${tz}] 1 y 3 noches`);
  ver(P.diaCorto('2026-12-11') === 'vie 11 dic' && P.diaCorto('2026-12-31') === 'jue 31 dic' && P.diaCorto('2027-01-02') === 'sáb 2 ene', `[${tz}] nombres de los días`);
  ver(P.rango({ entrada: '2026-12-31', salida: '2027-01-02' }) === 'jue 31 dic → sáb 2 ene 2027', `[${tz}] rango que cruza el año`, P.rango({ entrada: '2026-12-31', salida: '2027-01-02' }));
  const v = P.vigentes([{ entrada: '2026-12-06' }, { entrada: '2026-12-07' }, { entrada: '2027-01-01' }], '2026-12-05', 2).map((b) => b.entrada).join();
  ver(v === '2026-12-07,2027-01-01', `[${tz}] margen de 2 días`, v);
  if (tz === 'America/Santo_Domingo') {
    const b = { entrada: '2026-12-11', salida: '2026-12-13', noches: 2, moneda: 'USD', dbl: 169, tpl: 165, sgl: 225, chd1: { gratis: true, texto: 'gratis' }, chd2: { precio: 84.5 } };
    const e = (a, n) => P.estimar(b, a, n);
    ver(e(1, 0).total === 450 && e(2, 0).total === 676 && e(3, 0).total === 990 && e(4, 0).total === 1352, '1, 2, 3 y 4 adultos (sencilla, doble, triple, 2 dobles)');
    ver(e(5, 0).total === null && e(5, 0).adultos === null, '5 o más adultos: se cotiza');
    ver(e(2, 1).total === 676 && e(2, 2).total === 845 && e(2, 2).ninos === 169, 'niños con 2 adultos: gratis + US$84.50 × 2 noches');
    ver(e(2, 3).total === null && e(2, 3).adultos === 676 && e(1, 1).total === null && e(3, 1).total === null, 'niños fuera de la tarifa: se cotizan, los adultos sí se calculan');
    const sinT = { ...b, tpl: undefined, sgl: undefined, chd1: { noAplica: true } };
    ver(P.estimar(sinT, 1, 0).total === null && P.estimar(sinT, 3, 0).total === null && P.estimar(sinT, 2, 1).total === null, 'sin sencilla/triple/precio de niño: se cotiza');
    const rd = { entrada: '2026-12-18', salida: '2026-12-20', noches: 2, moneda: 'RD$', dbl: 8235, tpl: 7900, sgl: 10520, chd1: { precio: 3650 }, chd2: { precio: 3650 } };
    ver(P.estimar(rd, 2, 2).total === 32940 + 14600 && P.dinero(32940, 'RD$') === 'RD$32,940', 'pesos: RD$8,235 × 2 × 2 + niños');
    ver(P.dinero(84.5, 'USD') === 'US$84.50' && P.dinero(1352, 'USD') === 'US$1,352' && P.dinero(0.1 + 0.2, 'USD') === 'US$0.30', 'formato de dinero');
    ver(P.textoNino(b, 1) === 'gratis' && P.textoNino(b, 2) === 'US$84.50 por noche' && P.textoNino({ chd1: { noAplica: true } }, 1) === 'a cotizar' && P.textoNino({ chd1: { texto: '$15 (3 a 11 años)' } }, 1) === 'a cotizar ($15 (3 a 11 años))', 'texto del precio de niños');
  }
  process.exit(fallos ? 1 : 0);
}

console.log('1. Cuentas y fechas');
for (const tz of ['America/Santo_Domingo', 'America/New_York', 'Europe/Madrid', 'Pacific/Auckland', 'UTC']) {
  try {
    execFileSync(process.execPath, [ESTE, '--unidad'], { env: { ...process.env, TZ: tz }, stdio: 'inherit' });
  } catch {
    fallos++;
  }
}

/* ── 2. Lo que trae la página al generarse ──────────────────────────────── */
console.log('\n2. Datos de la página');
const { leerBloqueos, hoyRD, desde } = await import(path.join(RAIZ, 'plantillas/pag-viaje.mjs'));
ver(hoyRD(Date.UTC(2026, 11, 6, 3, 30)) === '2026-12-05' && hoyRD(Date.UTC(2026, 11, 6, 4, 30)) === '2026-12-06', 'hoy en RD (UTC−4) aunque el servidor esté en UTC');
const datos = leerBloqueos(undefined, '2026-12-05');
ver(datos.bloques.length > 50 && datos.bloques.every((b) => b.entrada >= '2026-12-07'), `bloqueos vigentes: ${datos.bloques.length}`);
const tarde = leerBloqueos(undefined, '2026-12-10');
ver(!tarde.bloques.some((b) => b.entrada < '2026-12-12') && tarde.bloques.length < datos.bloques.length, 'al pasar los días se caen solos');
ver(desde('2026-12-31', 2) === '2027-01-02', 'sumar días en el servidor');

/* ── 3. La página en un celular ─────────────────────────────────────────── */
console.log('\n3. Página');
const PUERTO = 4179;
const srv = spawn(process.execPath, [path.join(RAIZ, 'herramientas/servidor.mjs'), String(PUERTO)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 700));
const require = createRequire(process.env.PW_DIR || '/opt/npm-tools/');
const { chromium } = require('playwright-core');
const nav = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const URL0 = `http://localhost:${PUERTO}/arma-tu-viaje/`;
const pub = JSON.parse(fs.readFileSync(path.join(RAIZ, 'contenido/bloqueos.json'), 'utf8'));
const hoy = new Date().toISOString().slice(0, 10);
try {
  const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  const errores = [];
  p.on('pageerror', (e) => errores.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
  await p.goto(URL0, { waitUntil: 'networkidle' });
  const oculto = (sel) => p.$eval(sel, (el) => el.hidden || el.closest('[hidden]') !== null);
  ver(await oculto('[data-v="fecha"]') && await oculto('[data-v="hotel"]') && await oculto('[data-v="datos"]'), 'al entrar solo se ve el paso 1');

  await p.click('label:has(input[name="destino"][value="punta-cana"])');
  ver(!(await oculto('[data-v="fecha"]')) && !(await oculto('[data-v="personas"]')), 'al elegir destino aparecen personas y calendario');
  const chip0 = await p.textContent('[data-v-meses] .filtro');
  ver(/^Diciembre/.test(chip0), 'primer mes: diciembre', chip0);

  // Hoteles del viernes 11 de diciembre en Punta Cana
  const esperados = pub.bloques.filter((b) => b.entrada === '2026-12-11' && pub.hoteles[b.hotel].zona === 'punta-cana' && b.entrada >= hoy);
  await p.click('[data-fecha="2026-12-11"]');
  const filas = await p.$$eval('.bloque', (els) => els.map((e) => e.textContent.replace(/\s+/g, ' ').trim()));
  ver(filas.length === esperados.length, `hoteles del 11 de diciembre: ${filas.length} (la hoja dice ${esperados.length})`);
  const fila = async (nombre) => (await p.$$eval('.bloque', (els) => els.map((e) => e.textContent.replace(/\s+/g, ' ').trim()))).find((t) => t.includes(nombre)) || '';
  let o = await fila('Ocean Blue & Sand');
  ver(o.includes('US$169') && o.includes('en doble') && o.includes('Total estimado: US$676') && o.includes('vie 11 dic → dom 13 dic · 2 noches'), 'Ocean Blue & Sand, 2 adultos: US$169 y US$676', o);

  const mas = (i) => p.click(`[data-v="personas"] [data-contador]:nth-of-type(${i}) [data-mas]`);
  const menos = (i) => p.click(`[data-v="personas"] [data-contador]:nth-of-type(${i}) [data-menos]`);
  await mas(2);
  o = await fila('Ocean Blue & Sand');
  ver(o.includes('Total estimado: US$676 (niños según su edad)') && o.includes('1.er niño: gratis'), '1 niño gratis', o);
  ver(!(await oculto('[data-v-edades]')), 'pide edades de los niños');
  await mas(2);
  o = await fila('Ocean Blue & Sand');
  ver(o.includes('US$845') && o.includes('2.º niño: US$84.50 por noche'), '2 niños: US$845', o);
  await mas(1);
  o = await fila('Ocean Blue & Sand');
  ver(o.includes('US$165') && o.includes('en triple') && o.includes('Adultos: US$990 + niños a cotizar'), '3 adultos con niños: triple y niños a cotizar', o);
  await menos(1); await menos(2); await menos(2);

  // Elegir hotel → día por día
  await p.click('label.bloque:has-text("Ocean Blue & Sand")');
  ver(!(await oculto('[data-v="dias"]')) && !(await oculto('[data-v="datos"]')), 'al elegir hotel aparecen el día por día y el envío');
  const dias = await p.$$eval('.dia', (els) => els.map((e) => e.textContent.replace(/\s+/g, ' ').trim()));
  ver(dias.length === 3 && dias[0].includes('Llegas a Ocean Blue & Sand') && dias[2].includes('Check-out'), '3 días: llegada, día en el hotel, salida', dias.join(' | '));
  await p.selectOption('select[data-dia="1"]', '0');
  await p.selectOption('select[name="transporte"]', 'Desde Santiago');
  const d0 = await p.textContent('.dia');
  ver(d0.includes('Transporte desde Santiago'), 'transporte en el día de llegada', d0);
  ver((await p.inputValue('select[data-dia="1"]')) === '0', 'la excursión elegida se mantiene al cambiar el transporte');
  const res = await p.$$eval('[data-v-resumen] dt, [data-v-resumen] dd, [data-v-resumen] .resumen__total span, [data-v-resumen] .resumen__total strong', (els) => els.map((e) => e.textContent.trim()).join(' | '));
  ver(res.includes('Transporte | Desde Santiago, a cotizar') && res.includes('Excursiones | 1, a cotizar') && res.includes('Hotel, estimado | US$676') && res.includes('Fechas | vie 11 dic → dom 13 dic (2 noches)'), 'resumen', res);
  const url = p.url();
  ver(/z=punta-cana/.test(url) && /f=2026-12-11/.test(url) && /b=ocean-blue-sand-2026-12-11-2n/.test(url) && /x=1\.0/.test(url), 'el enlace guarda el viaje', url);

  // Enviar
  await p.click('button[type="submit"]');
  const err = await p.$$eval('.campo--error .campo__error', (els) => els.map((e) => e.textContent));
  ver(err.length === 2, 'sin nombre ni WhatsApp no se envía', err.join(' / '));
  fs.writeFileSync('/tmp/envios.log', '');
  await p.fill('input[name="nombre"]', 'María Rodríguez');
  await p.fill('input[name="whatsapp"]', '809 555 1234');
  await p.fill('textarea[name="comentario"]', 'Es un cumpleaños');
  await p.click('button[type="submit"]');
  await p.waitForSelector('[data-enviado]:not([hidden])', { timeout: 5000 });
  const env = await p.evaluate(() => ({ codigo: document.querySelector('[data-codigo]').textContent, wa: decodeURIComponent(document.querySelector('[data-enviado-wa]').href) }));
  ver(/^ESC-ITI-[A-Z2-9]{4}$/.test(env.codigo), `código ${env.codigo}`);
  const linea = (t) => env.wa.includes(t);
  ver(linea('Código: ' + env.codigo) && linea('Hotel: Ocean Blue & Sand') && linea('Fechas: vie 11 dic → dom 13 dic (2 noches)') && linea('Personas: 2 adultos') && linea('Hotel estimado: US$676 (US$169 por persona por noche, en doble)') && linea('Transporte: desde Santiago (a cotizar)') && linea('Día 2, sáb 12 dic: Isla Saona (a cotizar)') && linea('Comentario: Es un cumpleaños'), 'mensaje de WhatsApp', env.wa);
  const post = JSON.parse(fs.readFileSync('/tmp/envios.log', 'utf8').trim().split('\n').pop() || '{}');
  ver(post['form-name'] === 'itinerario' && post.codigo === env.codigo && post.hotel.startsWith('Ocean Blue & Sand') && post.estimado.startsWith('US$676') && post.excursiones.includes('Isla Saona') && post.enlace.includes('b=ocean-blue-sand') && post.transporte === 'Desde Santiago', 'datos que llegan al formulario de Netlify', JSON.stringify(post));
  await p.screenshot({ path: '/tmp/viaje_enviado.png' });

  // Abrir el enlace compartido en otro celular
  const ctx2 = await nav.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const p2 = await ctx2.newPage();
  p2.on('pageerror', (e) => errores.push(e.message));
  await p2.goto(url, { waitUntil: 'networkidle' });
  const rest = await p2.evaluate(() => ({ b: (document.querySelector('input[name="bloque"]:checked') || {}).value, x: document.querySelector('select[data-dia="1"]').value, t: document.querySelector('select[name="transporte"]').value, dias: document.querySelectorAll('.dia').length, pres: document.querySelector('[data-fecha="2026-12-11"]').getAttribute('aria-pressed') }));
  ver(rest.b === 'ocean-blue-sand-2026-12-11-2n' && rest.x === '0' && rest.t === 'Desde Santiago' && rest.dias === 3 && rest.pres === 'true', 'el enlace abre el mismo viaje', JSON.stringify(rest));
  await p2.goto(URL0, { waitUntil: 'networkidle' });
  ver((await p2.inputValue('input[name="destino"]:checked').catch(() => '')) === 'punta-cana', 'al volver sin enlace, sigue donde iba (este navegador)');

  // Fecha vencida
  await p2.goto(URL0 + '?z=punta-cana&f=2026-12-01&a=2', { waitUntil: 'networkidle' });
  const av = await p2.textContent('[data-v-aviso]').catch(() => '');
  ver(av.includes('ya no tiene hoteles') && (await p2.$eval('[data-v="hotel"]', (e) => e.hidden)), 'enlace con fecha vencida: avisa y pide otra', av);

  // Pesos, fin de año y cambio de mes
  await p2.goto(URL0 + '?z=punta-cana&a=2', { waitUntil: 'networkidle' });
  const rdB = pub.bloques.find((b) => b.moneda === 'RD$' && pub.hoteles[b.hotel].zona === 'punta-cana' && b.entrada >= desde(hoy, 2) && b.entrada.startsWith('2026-12'));
  if (rdB) {
    await p2.click(`[data-fecha="${rdB.entrada}"]`);
    const t = (await p2.$$eval('.bloque', (els) => els.map((e) => e.textContent.replace(/\s+/g, ' ')))).find((x) => x.includes(pub.hoteles[rdB.hotel].nombre)) || '';
    const tot = 'RD$' + Math.round(rdB.dbl * 2 * rdB.noches).toLocaleString('en-US');
    ver(t.includes('RD$' + rdB.dbl.toLocaleString('en-US')) && t.includes(tot) && !t.includes('US$'), `hotel en pesos (${pub.hoteles[rdB.hotel].nombre}): ${tot}, sin mezclar monedas`, t);
  }
  if (await p2.$('[data-fecha="2026-12-31"]')) {
    await p2.click('[data-fecha="2026-12-31"]');
    const t = await p2.textContent('.bloque');
    ver(t.includes('jue 31 dic → sáb 2 ene 2027'), 'estadía que cruza el año', t.replace(/\s+/g, ' '));
  }
  await p2.click('[data-v-meses] .filtro:has-text("Enero 2027")');
  ver((await p2.getAttribute('.cal__grid', 'aria-label')) === 'enero de 2027' && (await p2.getAttribute('[data-v-meses] .filtro:has-text("Enero 2027")', 'aria-pressed')) === 'true', 'cambiar de mes');
  await p2.click('label:has(input[name="destino"][value="otro"])');
  ver(!(await p2.$eval('[data-v-otro]', (e) => e.hidden)) && (await p2.$eval('[data-v="fecha"]', (e) => e.hidden)), 'otro destino: manda a WhatsApp');
  ver(errores.length === 0, 'sin errores en la consola', errores.join(' | '));

  // Sin JavaScript
  const ctx3 = await nav.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const p3 = await ctx3.newPage();
  await p3.goto(URL0);
  ver((await p3.isVisible('[data-sin-js]')) && !(await p3.isVisible('[data-solo-js]')), 'sin JavaScript: lista de fechas y WhatsApp');

  // Capturas
  await p2.goto(url, { waitUntil: 'networkidle' });
  await p2.screenshot({ path: '/tmp/viaje_movil.png', fullPage: true });
  const ctx4 = await nav.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const p4 = await ctx4.newPage();
  await p4.goto(url, { waitUntil: 'networkidle' });
  await p4.screenshot({ path: '/tmp/viaje_laptop.png', fullPage: true });
  await p4.goto(`http://localhost:${PUERTO}/`, { waitUntil: 'networkidle' });
  await p4.screenshot({ path: '/tmp/viaje_cabecera.png' });
} finally {
  await nav.close();
  srv.kill();
}
console.log(fallos ? `\n${fallos} fallas.` : '\nTodo bien.');
process.exit(fallos ? 1 : 0);
