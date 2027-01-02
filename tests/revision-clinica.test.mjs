// Second clinical review (25/12/2026): rules that keep a low score from sending
// home someone who is not at low risk.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compute as psi } from '../js/calculators/calc-psi.js';
import { interpret as mascc } from '../js/calculators/calc-mascc.js';
import { interpret as heart } from '../js/calculators/calc-heart.js';
import { interpret as curb } from '../js/calculators/calc-curb65.js';
import { interpret as nihss } from '../js/calculators/calc-nihss.js';
import { interpret as tac } from '../js/calculators/calc-tac-craneo.js';
import { interpret as chads } from '../js/calculators/calc-chads.js';
import { interpret as blatchford } from '../js/calculators/calc-blatchford.js';
import { compute as gases } from '../js/calculators/calc-gases.js';
import { compute as sodio } from '../js/calculators/calc-sodio.js';
import { readFileSync } from 'node:fs';
import { createEngine } from '../js/rcp/engine.js';
import { PROFILE, check, shockCycle, nonShockCycle, sec, T0 } from './rcp/helpers.mjs';

test('PSI: hypotension, confusion or RR ≥30 is never an outpatient, even in a low class', () => {
  const young = psi({ 'psi-edad': 25, 'psi-pas': true, 'psi-sensorio': true });
  assert.equal(young.severity, 'red');
  assert.equal(young.score, 65);
  assert.match(young.lines[1], /Internar/);
  for (const sign of ['psi-pas', 'psi-sensorio', 'psi-fr']) assert.equal(psi({ 'psi-edad': 30, [sign]: true, 'psi-revisado': true }).severity, 'red');
});

test('PSI: class I with altered tests does not say outpatient', () => {
  const r = psi({ 'psi-edad': 45, 'psi-ph': true, 'psi-bun': true, 'psi-derrame': true });
  assert.equal(r.severity, 'amber');
  assert.doesNotMatch(r.lines.join(' '), /ambulatorio/i);
});

test('MASCC 21 with SBP ≤90 or severe symptoms is not low risk', () => {
  assert.equal(mascc(21, { points: [5, 0, 4, 4, 3, 3, 2] }).severity, 'red');
  assert.equal(mascc(21, { points: [0, 5, 4, 4, 3, 3, 2] }).severity, 'red');
  assert.equal(mascc(26, { points: [5, 5, 4, 4, 3, 3, 2] }).severity, 'green');
});

test('HEART ≤3 with ST depression or raised troponin is not low risk', () => {
  assert.equal(heart(3, { points: [1, 2, 0, 0, 0] }).severity, 'amber');
  assert.equal(heart(2, { points: [0, 0, 0, 0, 2] }).severity, 'amber');
  assert.equal(heart(3, { points: [1, 1, 1, 0, 0] }).severity, 'green');
});

test('CURB-65: one point for confusion or RR ≥30 is not a mild pneumonia', () => {
  assert.equal(curb(1, { points: [1, 0, 0, 0, 0] }).severity, 'red');
  assert.equal(curb(1, { points: [0, 0, 1, 0, 0] }).severity, 'red');
  assert.equal(curb(1, { points: [0, 0, 0, 1, 0] }).severity, 'amber');
  assert.equal(curb(1, { points: [0, 0, 0, 0, 1] }).severity, 'green');
  assert.match(curb(1, { points: [1, 0, 0, 0, 0], untestable: ['urea'] }).scoreText, /CRB-65/);
});

test('CURB-65: adding a criterion never softens the advice', () => {
  const rank = { green: 0, amber: 1, red: 2 };
  for (const untestable of [[], ['urea']]) {
    for (let m = 0; m < 32; m++) {
      const points = [16, 8, 4, 2, 1].map(b => (m & b ? 1 : 0));
      if (untestable.length && points[1]) continue;
      const of = p => rank[curb(p.reduce((a, b) => a + b, 0), { points: p, untestable }).severity];
      points.forEach((v, i) => { if (!v && !(untestable.length && i === 1)) assert.ok(of(points.with(i, 1)) >= of(points), `${points} + ${i}`); });
    }
  }
});

test('head CT rule: an exclusion that needs a scan within the hour keeps that deadline with age ≥65', () => {
  for (const s of [1010, 2010, 1011]) assert.match(tac(s).detail, /déficit focal, lesión penetrante.*TAC dentro de la hora/);
});

test('PSI: adding a finding never softens the advice', () => {
  const rank = { neutral: 0, green: 1, amber: 2, red: 3 };
  const items = ['psi-neoplasia', 'psi-hepato', 'psi-ic', 'psi-renal', 'psi-sensorio', 'psi-fr', 'psi-pas', 'psi-temp', 'psi-fc', 'psi-ph', 'psi-na', 'psi-o2', 'psi-derrame'];
  for (const edad of [20, 45, 50, 51, 68, 85]) for (const sexo of ['f', 'm']) for (const a of [undefined, ...items]) for (const b of items) for (const c of items) {
    const v = { 'psi-edad': edad, 'psi-sexo': sexo, 'psi-revisado': true, [b]: true };
    if (a) v[a] = true;
    if (v[c]) continue;
    assert.ok(rank[psi({ ...v, [c]: true }).severity] >= rank[psi(v).severity], `${JSON.stringify(v)} + ${c}`);
  }
});

test('PSI: hypoxaemia still says admit when class I has altered tests', () => {
  assert.match(psi({ 'psi-edad': 30, 'psi-derrame': true, 'psi-o2': true }).lines.join(' '), /Hipoxemia al ingreso: internación/);
});

test('NIHSS: every result says CT before lysis or antiplatelets', () => {
  for (const s of [0, 2, 4, 8, 18, 30]) assert.match(nihss(s).detail, /^La escala no distingue isquemia de hemorragia/);
});

test('CHA₂DS₂-VA 0 warns about cardioversion; Blatchford names varices', () => {
  assert.match(chads(0).detail, /cardioversión/);
  for (const s of [3, 9]) assert.match(blatchford(s).detail, /várices/);
});

test('blood gases: a compensated metabolic acidosis is named', () => {
  const r = gases({ ph: 7.35, pco2: 30, hco3: 16 });
  assert.equal(r.kind, 'compensated-metabolic-acidosis');
  assert.match(r.lines[0], /anión GAP/);
  assert.equal(gases({ ph: 7.43, pco2: 28, hco3: 18 }).kind, 'mixed');
  // the notes on oxygen and on a mismatched HCO₃ still follow
  assert.match(gases({ ph: 7.36, pco2: 30, hco3: 16, po2: 50 }).lines.at(-1), /hipoxemia/);
});

test('3% saline asks for the glucose first', () => {
  assert.match(sodio({ na: 118, peso: 70, act: '0.6' }).lines[0], /glucemia/);
});

test('arrest: VF that comes back after two shocks reaches the antiarrhythmic Box', () => {
  const rcp = createEngine(PROFILE);
  let s = rcp.startCpr(rcp.createSession({ id: 'x', now: T0 }), T0);
  s = shockCycle(rcp, s, 40);
  s = shockCycle(rcp, s, 170);
  s = nonShockCycle(rcp, s, 300);
  assert.equal(check(rcp, s, 'shockable', 430).box, '7');
  // with fewer than two shocks it still goes to 5
  let t = rcp.startCpr(rcp.createSession({ id: 'y', now: T0 }), T0);
  t = nonShockCycle(rcp, t, 40);
  assert.equal(check(rcp, t, 'shockable', 170).box, '5');
});

const modulo = id => readFileSync(new URL(`../content/modules/${id}.html`, import.meta.url), 'utf8')
  .replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/\u00ad/g, '').replace(/\s+/g, ' ');
const lista = (archivo, nombre) => JSON.parse(readFileSync(new URL(`../content/drugs/${archivo}.json`, import.meta.url), 'utf8')).drugs.find(d => d.name.startsWith(nombre)).dose;

test('hydralazine IV: 20 mg is the maximum, in the three modules', () => {
  for (const id of ['hta-gestacional', 'ginecoobs', 'crisis-hta']) {
    const t = modulo(id);
    assert.match(t, /Hidralazina\s*5–10 mg IV en 2–4 min, c\/20 min (· Máx 20 mg|\(máx 20 mg\))/, id);
    assert.doesNotMatch(t, /máx 30 mg/i, id);
  }
});

test('terlipressin: same warnings for varices and hepatorenal syndrome', () => {
  assert.match(modulo('hemorragia-digestiva'), /menos de 50 kg, 1 mg.*Con isquemia coronaria.*SpO₂ menor de 90%.*no va.*Octreótido.*Somatostatina/);
  assert.match(modulo('higado-descompensado'), /Oximetría continua: si baja de 90% o le falta el aire, suspenderla/);
});

test('shock with fever and low platelets: dengue is named next to hantavirus', () => {
  assert.match(modulo('shock'), /Si puede ser dengue: 20 ml\/kg en 15–30 min.*10 ml\/kg en la embarazada.*Si puede ser hantavirus/);
  assert.doesNotMatch(modulo('fha'), /\(leucocitosis y hematocrito alto\)/);
});

test('the same drug has the same dose in every module', () => {
  assert.match(modulo('asma'), /0,5 mg IM solo si hay anafilaxia/);
  assert.match(lista('cardio', 'Adrenalina'), /Anafilaxia: 0,5 mg IM/);
  assert.match(lista('neuro', 'Midazolam'), /Agitación: 5 mg IM, y otros 5 a los 15 min si hace falta \(máx 10\)/);
  for (const id of ['ic-aguda', 'crisis-hta']) assert.match(modulo(id), /0,3–3 mcg\/kg\/min/, id);
});

test('paracetamol at an unknown time: start acetylcysteine without waiting', () => {
  assert.match(modulo('intoxicaciones'), /Si no se sabe la hora, empezar ya, y cortar solo si no hay paracetamol detectable/);
});

test('tapping the tab that is already open does not blank the module', () => {
  const fuente = readFileSync(new URL('../js/legacy-bridge.js', import.meta.url), 'utf8').match(/function switchTab\([\s\S]*?\n\}/)[0];
  const clase = (...c) => { const s = new Set(c); return { contains: x => s.has(x), add: x => s.add(x), remove: x => s.delete(x) }; };
  const panes = { a: { classList: clase('on') }, b: { classList: clase() } };
  const tab = (p, ...c) => ({ classList: clase(...c), getAttribute: () => `switchTab(this,'g','${p}')` });
  const tabs = [tab('a', 'on'), tab('b')];
  const document = { querySelectorAll: () => tabs, getElementById: id => panes[id] };
  const switchTab = new Function('document', `${fuente}; return switchTab;`)(document);
  switchTab(tabs[0], 'g', 'a');
  assert.ok(panes.a.classList.contains('on') && tabs[0].classList.contains('on'));
  switchTab(tabs[1], 'g', 'b');
  assert.ok(panes.b.classList.contains('on') && !panes.a.classList.contains('on') && !tabs[0].classList.contains('on'));
});
