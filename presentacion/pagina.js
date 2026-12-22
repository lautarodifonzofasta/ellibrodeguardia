/* Página de presentación: el libro de la portada, lo que se mueve con el scroll y las piezas que se pueden tocar.
   Las cifras, el buscador y el texto de los módulos se leen de la app: si la app cambia, la página cambia sola. */
import { crearLibro } from './libro.js';

const d = document, w = window, APP = d.documentElement.dataset.app;
const $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, ease = k => 1 - Math.pow(1 - k, 3), suave = k => k * k * (3 - 2 * k);
const quieto = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
const mide = (n, datos) => { if (w.gtag) w.gtag('event', n, datos); };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const json = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); }), texto = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.text(); });
const cifras = { modulos: +$('[data-cifra=modulos]').dataset.n, calculadoras: +$('[data-cifra=calculadoras]').dataset.n, farmacos: +$('[data-cifra=farmacos]').dataset.n };

d.addEventListener('click', e => { const a = e.target.closest?.('[data-cta]'); if (a) mide('presentacion_abrir_app', { lugar: a.dataset.cta }); });

/* ───── el libro ───── */
const escena = $('#escena'), lienzo = $('#libro'), atender = $('#atender'), cual = $('#cual'), num = $('#num'), ant = $('#ant'), sig = $('#sig'), sen = $$('#senaladores button');
const TINTA = '#11100f', HUESO = '#f3f0ea', ROJO = '#d0403a';
let libro = null, listo = false, fallo = false, pedido = false;
ant.disabled = sig.disabled = true; cual.parentNode.classList.add('sola');

function hoja(pinta, fondo = HUESO) { const c = d.createElement('canvas'); c.width = 585; c.height = 1266; const x = c.getContext('2d'); x.scale(1.5, 1.5); x.fillStyle = fondo; x.fillRect(0, 0, 390, 844); pinta(x); return c; }
const ancho = (x, t, f, px) => { x.font = `${f.replace('$', 100)}`; const k = px / x.measureText(t).width; x.font = f.replace('$', 100 * k); return 100 * k; };
const caja = (x, t, izq, base, px, alto = 1, f = '$px "Bebas Neue"') => { ancho(x, t, f, px); x.save(); x.translate(izq, base); x.scale(1, alto); x.fillText(t, 0, 0); x.restore(); };

const primera = () => Promise.all([d.fonts.load('100px "Bebas Neue"'), d.fonts.load('600 30px Barlow'), sabe]).then(() => hoja(x => {
  x.fillStyle = TINTA; x.font = '600 33px Barlow'; x.fillText('El Libro ', 22, 66); const a = x.measureText('El Libro ').width; x.fillStyle = ROJO; x.fillText('de Guardia', 22 + a, 66);
  x.fillStyle = TINTA; caja(x, String(cifras.modulos), 17, 470, 356, 1.18); caja(x, 'MÓDULOS', 20, 590, 350, 1.12); caja(x, 'CLÍNICOS', 20, 706, 350, 1.04);
  x.font = '600 26px Barlow'; x.fillText('App de consulta para', 22, 764); x.fillText('médicos de guardia', 22, 797);
}));
const ultima = () => Promise.all([json('libro/mano.json'), d.fonts.load('100px "Bebas Neue"'), sabe]).then(([m]) => hoja(x => {
  x.fillStyle = ROJO; x.font = '106px "Bebas Neue"'; x.textAlign = 'right'; x.fillText(String(cifras.modulos + 1), 371, 86); x.fillStyle = x.strokeStyle = TINTA; x.lineJoin = 'round';
  for (const [t, g] of m) { const p = new Path2D(t); x.fill(p); if (g) { x.lineWidth = g; x.stroke(p); } }
}));

async function abrirLibro() {
  const datos = await json('libro/libro.json'), car = sen.map((b, i) => ({ id: b.dataset.id, n: 65 + i })); let titulos;
  const cartel = c => () => {
    const [f, t, n] = { hantavirus: [TINTA, HUESO, ROJO], hipokalemia: [TINTA, HUESO, ROJO], hipernatremia: [TINTA, HUESO, ROJO], 'embarazo-ectopico': [ROJO, HUESO, TINTA] }[c.id] ?? [HUESO, TINTA, ROJO];
    return Promise.all([titulos ??= json('libro/carteles.json'), d.fonts.load('60px "Bebas Neue"'), sabe]).then(([q]) => hoja(x => { const o = q.find(e => e.id === c.id); x.fillStyle = t; x.fill(new Path2D(o.d)); x.font = '62px "Bebas Neue"'; x.fillStyle = n; x.fillText(o.n, 21, 70); const a = x.measureText(o.n).width; x.font = '36px "Bebas Neue"'; x.fillStyle = t; x.fillText(' de ' + cifras.modulos, 21 + a, 70); }, f));
  };
  const hojas = [{ f: 'libro/p/llamada.webp', d: primera }, { f: 'libro/p/home.webp', d: cartel(car[0]) }, ...car.map((c, i) => ({ f: `libro/p/${c.id}.webp`, d: car[i + 1] ? cartel(car[i + 1]) : primera })), { f: ultima }];
  const fondo = LIBRO.ancha.matches ? 'pc' : 'cel';
  libro = crearLibro(lienzo, { datos, fondo, base: 'libro/', hojas, quieto, vista: (a, b) => { queueMicrotask(ubicar); return LIBRO.vista(a, b); }, alCambiar: cambia });
  if (!libro) throw new Error('sin WebGL2');
  function cambia(k) {
    const c = car[k - 2], b = sen.find(x => +x.dataset.i === k), t = !k ? 'Te llaman de la guardia' : k === 1 ? 'El Libro de Guardia' : c ? nombre(c.id) : 'Y continuará…';
    atender.hidden = k > 0; $('#mando').classList.toggle('ve', k > 0); $('#portada').classList.toggle('abierta', k > 0); cual.textContent = t; cual.href = '../' + (c ? '#' + c.id : ''); if (APP !== '../') cual.href = $('.abrir').href + (c ? '#' + c.id : '');
    cual.parentNode.classList.toggle('sola', k === hojas.length - 1); num.textContent = !k ? 'Tocá «Atender»' : k === 1 ? 'Pasá la hoja' : c ? `Módulo ${c.n} de ${cifras.modulos} · abrir en la app` : `Página ${cifras.modulos + 1}`;
    ant.disabled = k < 2; sig.disabled = k >= hojas.length - 1 || !k;
    sen.forEach(x => x.setAttribute('aria-current', x === b)); if (b) { const u = $('#senaladores'), q = b.parentNode; if (u.scrollWidth > u.clientWidth) u.scrollTo({ left: q.offsetLeft - (u.clientWidth - q.offsetWidth) / 2, behavior: quieto ? 'auto' : 'smooth' }); }
  }
  function ubicar() { const [x, y] = libro.aPantalla(99, -282), r = lienzo.clientWidth; atender.style.left = x + 'px'; atender.style.top = y + 'px'; atender.style.setProperty('--r', r); }
  await libro.listo(); ubicar(); escena.classList.add('lista'); libro.suena(true); listo = true;

  const atiende = () => { if (libro.pos || libro.enVuelo) return; atender.hidden = true; libro.pasa(1); mide('presentacion_atender'); };
  api = atiende; if (pedido) atiende(); if (pedida) { atiende(); libro.irA(pedida); } lienzo.addEventListener('pointerup', () => setTimeout(() => { if (libro.abierto) atender.hidden = true; }));
  const toca = () => { libro.tocado = true; };
  ant.addEventListener('click', () => { toca(); libro.pasa(-1); }); sig.addEventListener('click', () => { toca(); libro.pasa(1); });
  sen.forEach(b => b.addEventListener('click', () => {
    toca(); mide('presentacion_senalador', { modulo: b.dataset.id }); const r = escena.getBoundingClientRect();
    if (r.bottom < w.innerHeight * .62 || r.top < -r.height * .3) escena.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'start' });
    atiende(); libro.irA(+b.dataset.i);
  }));
  lienzo.tabIndex = 0; lienzo.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); toca(); libro.pasa(k); } });
  lienzo.addEventListener('sinluz', () => escena.classList.remove('lista'));
  /* si alguien sigue de largo sin atender, atiende la página; después hojea cuatro páginas y se queda quieta */
  let solas = 4; const mira = () => { if (!libro.pos && w.scrollY > 46) atiende(); }; w.addEventListener('scroll', mira, { passive: true }); mira();
  if (!quieto) setInterval(() => { if (libro.tocado || !solas || !libro.pos || libro.enVuelo || d.hidden || escena.getBoundingClientRect().bottom < 260) return; solas--; libro.pasa(1, 900); }, 2300);
}
let api = null; atender.addEventListener('click', () => { navigator.vibrate?.(12); if (api) api(); else if (fallo) location.href = $('.abrir').href; else pedido = true; });
let pedida = 0; sen.forEach(b => b.addEventListener('click', () => { if (fallo) location.href = `${$('.abrir').href}#${b.dataset.id}`; else if (!api) pedida = +b.dataset.i; }));          // si el libro no se puede dibujar, el señalador lleva al módulo; si todavía está cargando, espera
let meta = null; const nombre = id => meta?.[id]?.title ?? sen.find(b => b.dataset.id === id)?.textContent ?? id;

/* ───── lo que se lee de la app ───── */
const app = (async () => {
  const [m, mot, home, S] = await Promise.all([json(APP + 'content/meta.json'), json(APP + 'content/motivos.json'), texto(APP + 'content/home.html'), import(new URL(APP + 'js/search-engine.js', d.baseURI))]);
  meta = m; const n = [...home.matchAll(/home-stat-n">(\d+)</g)].map(x => +x[1]);
  if (n.length === 3) { [cifras.modulos, cifras.calculadoras, cifras.farmacos] = n; Object.entries(cifras).forEach(([k, v]) => $$(`[data-cifra=${k}]`).forEach(e => { if (e.dataset.n) e.dataset.n = v; e.textContent = v; })); $('#hoja99').textContent = cifras.modulos + 1; }
  buscador(S, S.buildSearchIndex(m, mot), m);
})().catch(() => { $('#busca .busca-caja').hidden = $('#sug').hidden = true; });
const sabe = Promise.race([app, new Promise(r => setTimeout(r, 2500))]);       // para dibujar las páginas espera las cifras, pero no mucho
abrirLibro().catch(e => { fallo = true; console.warn('libro:', e.message); if (pedida || pedido) location.href = $('.abrir').href + (pedida ? '#' + sen.find(b => +b.dataset.i === pedida).dataset.id : ''); });

/* ───── el buscador de la app ───── */
function buscador(S, indice, m) {
  const q = $('#q'), sale = $('#hallado'), borrar = $('#borrar'), HREF = $('.abrir').getAttribute('href'); let reloj, escribiendo;
  const pinta = () => {
    const t = q.value; borrar.hidden = !t; const r = S.search(indice, t, { kinds: ['mod'] });
    if (!r) { sale.innerHTML = ''; return; }
    if (!r.length) { sale.innerHTML = `<p class="nada">Sin resultados para «${esc(t.trim())}». Probá con el síntoma o con otra palabra.</p>`; return; }
    sale.innerHTML = '<ul>' + r.slice(0, 3).map(x => `<li><a href="${HREF}#${x.id}" data-cta="buscador"><b>${esc(m[x.id].title)}</b><span>${esc(S.categoryName(m[x.id].category))}</span></a>${x.dontMiss?.length ? `<p class="olvido"><i>No te olvides:</i> ${x.dontMiss.map(o => esc(o.label)).join(' · ')}</p>` : ''}</li>`).join('') + '</ul>';
  };
  const escribe = t => { clearInterval(escribiendo); if (quieto) { q.value = t; pinta(); return; } let i = 0; q.value = ''; escribiendo = setInterval(() => { q.value = t.slice(0, ++i); if (i % 3 === 0 || i === t.length) pinta(); if (i === t.length) clearInterval(escribiendo); }, 38); };
  q.addEventListener('input', () => { clearInterval(escribiendo); clearTimeout(reloj); reloj = setTimeout(pinta, 60); }); q.addEventListener('focus', () => clearInterval(escribiendo));
  q.addEventListener('change', () => { if (q.value) mide('presentacion_buscar'); });          // solo que se usó: lo que se escribe puede traer datos de un paciente y no sale del teléfono
  q.form.addEventListener('submit', e => { e.preventDefault(); q.blur(); }); borrar.addEventListener('click', () => { q.value = ''; pinta(); q.focus(); });
  $$('#sug button').forEach(b => b.addEventListener('click', () => { escribe(b.textContent); mide('presentacion_sugerida', { cual: b.textContent }); }));
  let hecho = false; new IntersectionObserver(([e], o) => { if (e.isIntersecting && !hecho) { hecho = true; o.disconnect(); if (!q.value && d.activeElement !== q) escribe('fiebre y plaquetas bajas'); } }, { threshold: .9 }).observe($('.busca-caja'));
}

/* ───── módulos que se abren: el texto sale de content/modules de la app ───── */
const HREF = $('.abrir').getAttribute('href');
async function traer(mdl) {
  const id = mdl.dataset.mod, dentro = $('.vista-in', mdl); if (mdl.dataset.listo) return; mdl.dataset.listo = 1;
  try {
    const caja = d.createElement('div'); caja.innerHTML = await texto(`${APP}content/modules/${id}.html`); $$('script,style', caja).forEach(e => e.remove());
    $$('[data-calculator]', caja).forEach(e => { const a = d.createElement('a'); a.className = 'calc-app'; a.href = `${HREF}#${id}`; a.textContent = 'Esta calculadora se toca en la app'; e.replaceWith(a); });          // acá no corre el motor de calculadoras: la única que se toca en la página es la CURB-65
    $$('[id]', caja).forEach(e => { e.id = 'pv-' + e.id; });
    $$('[onclick]', caja).forEach(e => {
      const f = e.getAttribute('onclick'), t = f.match(/switchTab\(this,\s*'([^']+)',\s*'([^']+)'/), n = f.match(/navId\('([^']+)'/); e.removeAttribute('onclick');
      if (t) { e.dataset.tabGrp = t[1]; e.dataset.pane = 'pv-' + t[2]; e.setAttribute('role', 'button'); e.tabIndex = 0; } else if (n) { const a = d.createElement('a'); a.className = 'xref'; a.href = HREF + '#' + n[1]; a.innerHTML = e.innerHTML; e.replaceWith(a); }
    });
    $$('a[href^="#"]', caja).forEach(a => { a.href = HREF + a.getAttribute('href'); });
    const f = $('.src-line', caja); if (f) { const c = d.createElement('details'); c.className = 'fuentes'; c.innerHTML = '<summary>Fuentes</summary>'; f.remove(); f.textContent = f.textContent.replace(/^\s*Fuentes:\s*(.)/, (_, x) => x.toUpperCase()); c.append(f); dentro.after(c); }          // el recuadro muestra el principio del módulo: las fuentes van afuera, a un toque
    dentro.replaceChildren(...caja.childNodes);
  } catch { delete mdl.dataset.listo; }
  larga(mdl);
}
const larga = mdl => { const i = $('.vista-in', mdl); $('.vista', mdl).classList.toggle('larga', i.scrollHeight > i.clientHeight + 4); };
function pestana(mdl, tab) { $$('.tab', mdl).filter(t => t.dataset.tabGrp === tab.dataset.tabGrp).forEach(t => { t.classList.toggle('on', t === tab); d.getElementById(t.dataset.pane)?.classList.toggle('on', t === tab); }); larga(mdl); }
$$('.mdl').forEach(mdl => {
  const b = $('.mdl-btn', mdl);
  b.addEventListener('click', async () => { const abre = !mdl.classList.contains('desplegado'); if (abre) await traer(mdl); mdl.classList.toggle('desplegado', abre); b.setAttribute('aria-expanded', abre); if (abre) { larga(mdl); mide('presentacion_modulo', { modulo: mdl.dataset.mod }); } });
  mdl.addEventListener('click', e => { const t = e.target.closest?.('.vista .tab'); if (t) pestana(mdl, t); });
  mdl.addEventListener('keydown', e => { if (e.target.classList?.contains('tab') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pestana(mdl, e.target); } });
});
{ const p = $('.mdl'); traer(p).then(() => { p.classList.add('desplegado'); $('.mdl-btn', p).setAttribute('aria-expanded', true); larga(p); }); }

/* ───── CURB-65: cuenta la página, la conducta la dice la app (js/calculators/calc-curb65.js) ───── */
{
  const f = $('#curb'), cajas = $$('input', f), n = $('#curb-num'), res = $('#curb-res'), color = { red: 'rojo', amber: 'ambar', green: 'verde' };
  const regla = import(new URL(APP + 'js/calculators/calc-curb65.js', d.baseURI)).then(m => m.interpret, () => () => ({ label: 'La conducta está en la app', detail: '' }));
  f.addEventListener('change', async () => {
    const interpreta = await regla, k = cajas.filter(c => c.checked).length, r = k ? interpreta(k) : { label: 'Seleccioná los criterios presentes', detail: '1 punto por cada criterio.' };
    n.textContent = k; res.dataset.sev = color[r.severity] ?? ''; $('#curb-rot').textContent = r.label; $('#curb-det').textContent = r.detail; n.classList.remove('salta'); void n.offsetWidth; n.classList.add('salta'); mide('presentacion_curb65', { puntaje: k });
  });
  f.addEventListener('submit', e => e.preventDefault());
}

/* ───── el video de RCP, derecho sobre la pantalla del teléfono de la foto ───── */
{
  const caja = $('#tel-foto'), v = $('#rcp-video'), M = [2.28734, .24041, -.24059, 2.28765, 295.42135, 177.86238];
  const pone = () => { const s = caja.clientWidth / 1280, k = 390 / v.offsetWidth || 1; v.style.transform = `matrix(${M[0] * s * k},${M[1] * s * k},${M[2] * s * k},${M[3] * s * k},${M[4] * s},${M[5] * s})`; };
  new ResizeObserver(pone).observe(caja); new IntersectionObserver(([e]) => { if (e.isIntersecting && !quieto) v.play().catch(() => { v.controls = false; }); else v.pause(); }, { rootMargin: '200px 0px' }).observe(caja); if (quieto) v.preload = 'metadata';
}

/* ───── la frase escrita a mano ───── */
const trazos = $$('#mano path').map((p, i) => {
  const [a, b] = p.dataset.x.split(' ').map(Number), c = d.createElementNS('http://www.w3.org/2000/svg', 'clipPath'), r = d.createElementNS('http://www.w3.org/2000/svg', 'rect');
  c.id = 'tr' + i; r.setAttribute('x', a); r.setAttribute('y', 60); r.setAttribute('width', 0); r.setAttribute('height', 480); c.append(r); p.before(c); p.setAttribute('clip-path', `url(#tr${i})`); return { r, l: b - a };
});
const escribir = t => { let u = t; for (const { r, l } of trazos) { const dura = 60 + l * 3.1; r.setAttribute('width', (l * clamp(u / dura)).toFixed(1)); u -= dura + 26; } return u < 0; };
if (quieto) escribir(1e6); else new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); let t0 = 0; const f = t => { t0 ||= t + 250; if (escribir(Math.max(0, t - t0))) requestAnimationFrame(f); }; requestAnimationFrame(f); }, { threshold: .55 }).observe($('#mesa'));
{ const t = $('#hoja98'), a = () => { const l = t.getComputedTextLength(); if (l) t.parentNode.setAttribute('transform', `translate(18 512) scale(${(t.dataset.ancho / l).toFixed(4)} 1.26)`); }; d.fonts.ready.then(a); app.then(a); }

/* ───── texto que se enciende palabra por palabra ───── */
const scrub = $('#scrub'), palabras = [];
if (!quieto) { const t = scrub.textContent.trim().split(/\s+/); scrub.innerHTML = `<span class="oculto">${esc(t.join(' '))}</span><span aria-hidden="true">${t.map(p => `<span class="w">${esc(p)}</span>`).join(' ')}</span>`; palabras.push(...$$('.w', scrub)); }

/* ───── lo que se mueve con el scroll ───── */
const reloj = $('#reloj'), barra = $('#barra'), persiana = $('#persiana'), tema = $('meta[name=theme-color]'), filas = $$('#cinta .fila'), nums = $$('#cifras b'), asc = $('#asc'), barras = $$('#barras i'), piso = $('#piso'), senal = $('#senal'), libros = $$('#biblio .libro'), biblio = $('#biblio');
let vh = 0, total = 1, horas = [], m = {}, hAnt = '', pAnt = -1, dAnt = null, pend = false;
const arriba = e => e.getBoundingClientRect().top + w.scrollY, minutos = s => { const p = s.split(':'); return p[0] * 60 + +p[1]; };
function medir() {
  vh = w.innerHeight; total = Math.max(1, d.documentElement.scrollHeight - vh);
  horas = $$('[data-hora]').map((e, i) => [i ? arriba(e) + 90 : vh * .6, minutos(e.dataset.hora)]);
  m = { scrub: [arriba(scrub), scrub.offsetHeight], cinta: arriba($('#cinta')), cifras: arriba($('#cifras')), asc: arriba(asc), per: [arriba(persiana), persiana.offsetHeight], biblio: arriba(biblio) };
}
function cuadro() {
  pend = false; const y = w.scrollY, lee = y + vh * .6; let t = horas[0][1];
  horas.forEach(([a, h], i) => { if (lee >= a) { t = h; const s = horas[i + 1]; if (s) t += (s[1] - h) * Math.pow(clamp((lee - a) / (s[0] - a)), 3); } });
  t = Math.floor(t); const hh = ('0' + Math.floor(t / 60)).slice(-2) + ':' + ('0' + t % 60).slice(-2); if (hh !== hAnt) reloj.textContent = hAnt = hh;

  /* la persiana gira y entra la mañana */
  const k = suave(clamp((y + vh * .86 - m.per[0]) / (m.per[1] * .92))), dia = y + 27 > m.per[0] + m.per[1] * .12 && k > .35; persiana.style.setProperty('--k', quieto ? 1 : k.toFixed(4));
  if (dia !== dAnt) { dAnt = dia; barra.classList.toggle('clara', dia); tema.content = dia ? '#f3f0ea' : '#0a0a0a'; }

  /* sin señal: el ascensor baja y las barras se apagan */
  const s = clamp((y + vh * .62 - m.asc) / (vh * .36)), p = s < .3 ? 0 : s < .65 ? 1 : 2;
  if (p !== pAnt) { pAnt = p; piso.textContent = ['PB', '-1', '-2'][p]; senal.textContent = ['Con señal', 'Poca señal', 'Sin señal'][p]; barras.forEach((b, n) => b.classList.toggle('off', n >= [4, 2, 0][p])); }

  const c = quieto ? 1 : ease(clamp((y + vh * .92 - m.cifras) / (vh * .42))); nums.forEach(b => { const v = Math.round(b.dataset.n * c); if (b.textContent != v) b.textContent = v; });
  if (quieto) return;
  const q = clamp((y + vh * .86 - m.scrub[0]) / (m.scrub[1] + vh * .3)), np = palabras.length; palabras.forEach((e, n) => e.style.setProperty('--o', (.24 + .76 * clamp(q * (np + 4) - n)).toFixed(2)));
  const z = (y + vh - m.cinta) / (vh * 1.6); filas.forEach((f, n) => { f.style.transform = `translate3d(${((+f.dataset.v < 0 ? -z * 62 : -62 + z * 62) - n * 3).toFixed(2)}vw,0,0)`; });
  /* los libros caen en el estante, uno por uno */
  const g = clamp((y + vh * .92 - m.biblio) / (vh * .68)); libros.forEach((l, n) => { const e = ease(clamp(g * 2.2 - n * .12)); l.style.transform = `translateY(${(-(1 - e) * 170).toFixed(1)}px) rotate(${(+(l.dataset.lean || 0) + (1 - e) * (n % 2 ? 10 : -10)).toFixed(2)}deg)`; l.style.opacity = clamp(e * 1.8).toFixed(2); });
}
const pedir = () => { if (!pend) { pend = true; requestAnimationFrame(cuadro); } }, todo = () => { medir(); cuadro(); };
w.addEventListener('scroll', pedir, { passive: true }); w.addEventListener('resize', () => { LIBRO.foto(); todo(); }); w.addEventListener('load', todo); d.fonts.ready.then(() => { LIBRO.foto(); todo(); });
{ let a = 0; new ResizeObserver(() => { const h = d.documentElement.scrollHeight; if (Math.abs(h - a) > 2) { a = h; requestAnimationFrame(todo); } }).observe(d.body); }
todo();
