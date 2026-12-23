import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SCORED_CALCULATORS, FORM_CALCULATORS } from '../../js/calculators/index.js';
import { compute as psi, POINTS as PSI_POINTS } from '../../js/calculators/calc-psi.js';

// Calculators added in December 2026 (AIR, Alvarado, MASCC, CISNE, sPESI, Burch-Wartofsky, PSI),
// each checked against its original publication.
const def = id => JSON.parse(readFileSync(new URL(`../../content/calculators/${id}.json`, import.meta.url), 'utf8'));
const maxOf = d => d.groups.reduce((s, g) => s + (g.type === 'multi'
  ? g.options.reduce((a, o) => a + o.points, 0)
  : Math.max(...g.options.map(o => o.points))), 0);
const IDS = ['calc-air', 'calc-alvarado', 'calc-mascc', 'calc-cisne', 'calc-spesi', 'calc-bwps'];

test('new scored calculators are registered and their maximum matches maxScore', () => {
  for (const id of IDS) {
    assert.ok(SCORED_CALCULATORS[id], id);
    const d = def(id);
    assert.equal(d.id, id);
    assert.equal(maxOf(d), d.maxScore, id);
  }
  assert.ok(FORM_CALCULATORS['calc-psi']);
});

test('every badge matches the points it stands for', () => {
  for (const id of IDS) for (const g of def(id).groups) for (const o of g.options) {
    if (o.badge !== undefined) assert.equal(Number(o.badge.replace('+', '').replace(',', '.')), o.points, `${id}: ${o.label}`);
    else assert.equal(o.points, 0, `${id}: ${o.label} has points but no badge`);
  }
});

test('AIR (Andersson 2008): 0–4 low, 5–8 intermediate, 9–12 high', () => {
  const f = SCORED_CALCULATORS['calc-air'];
  assert.deepEqual([0, 4, 5, 8, 9, 12].map(s => f(s).severity), ['green', 'green', 'amber', 'amber', 'red', 'red']);
});

test('Alvarado: <5 low, 5–6 compatible, 7–8 probable, 9–10 very probable', () => {
  const f = SCORED_CALCULATORS['calc-alvarado'];
  assert.deepEqual([4, 5, 6, 7, 8, 9, 10].map(s => f(s).label),
    ['Riesgo bajo', 'Compatible: riesgo intermedio', 'Compatible: riesgo intermedio', 'Probable', 'Probable', 'Muy probable', 'Muy probable']);
  assert.match(f(9).detail, /AIR 9–12/);
});

test('MASCC (Klastersky 2000): ≥21 low risk; CISNE 0 / 1–2 / ≥3', () => {
  const m = SCORED_CALCULATORS['calc-mascc'];
  assert.equal(m(20).severity, 'red');
  assert.equal(m(21).severity, 'green');
  const c = SCORED_CALCULATORS['calc-cisne'];
  assert.deepEqual([0, 1, 2, 3, 8].map(s => c(s).severity), ['green', 'amber', 'amber', 'red', 'red']);
  const burden = def('calc-mascc').groups.find(g => g.id === 'mascc-carga');
  assert.equal(burden.type, 'single'); // 5 and 3 are not cumulative
});

test('sPESI (Jiménez 2010): 0 low, ≥1 not low', () => {
  const f = SCORED_CALCULATORS['calc-spesi'];
  assert.equal(f(0).severity, 'green');
  assert.equal(f(1).severity, 'amber');
  assert.equal(def('calc-spesi').groups[0].options.length, 6);
});

test('Burch-Wartofsky: heart-rate band starts at 99; cutoffs 25 and 45', () => {
  const fc = def('calc-bwps').groups.find(g => g.id === 'bw-fc').options;
  assert.equal(fc[1].label, '99–109 lpm');
  assert.equal(fc[1].points, 5);
  const f = SCORED_CALCULATORS['calc-bwps'];
  assert.deepEqual([20, 25, 40, 45].map(s => f(s).severity), ['green', 'amber', 'amber', 'red']);
});

test('PSI (Fine 1997): class I rule, female adjustment, class cutoffs, hypoxemia override', () => {
  assert.equal(psi({}), null);
  assert.equal(psi({ 'psi-edad': 50, 'psi-revisado': true }).score, 'I');
  assert.equal(psi({ 'psi-edad': 51, 'psi-revisado': true }).score, 51);
  assert.equal(psi({ 'psi-edad': 51, 'psi-sexo': 'f', 'psi-revisado': true }).score, 41);
  assert.equal(psi({ 'psi-edad': 30, 'psi-geriatrico': true, 'psi-revisado': true }).score, 'I'); // nursing home is not in step 1
  const cls = age => psi({ 'psi-edad': age, 'psi-neoplasia': false, 'psi-ic': true, 'psi-revisado': true }).label;
  assert.equal(cls(60), 'Clase II');   // 70
  assert.equal(cls(61), 'Clase III');  // 71
  assert.equal(cls(80), 'Clase III');  // 90
  assert.equal(cls(81), 'Clase IV');   // 91
  assert.equal(cls(120 - 10), 'Clase IV'); // 120
  assert.equal(psi({ 'psi-edad': 101, 'psi-pas': true, 'psi-ic': true, 'psi-revisado': true }).label, 'Clase V'); // 131
  const h = psi({ 'psi-edad': 30, 'psi-o2': true, 'psi-revisado': true });

// Age alone used to give "Clase I … Tratamiento ambulatorio".
test('PSI: no low class until the review is confirmed; a high class shows at once', () => {
  assert.equal(psi({ 'psi-edad': 30 }).label, 'Confirmá la revisión');
  assert.equal(psi({ 'psi-edad': 60, 'psi-ic': true }).severity, 'neutral');
  assert.equal(psi({ 'psi-edad': 101, 'psi-pas': true, 'psi-ic': true }).label, 'Clase V');
});
  assert.equal(h.score, 'I');
  assert.match(h.lines.join(' '), /internación/);
  const d = def('calc-psi');
  for (const [id, pts] of Object.entries(PSI_POINTS)) assert.equal(d.inputs.find(i => i.id === id).points, pts, id);
});
