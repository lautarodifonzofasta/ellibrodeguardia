import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { compute, riseFor, MAX_DELTA_24H, MAX_DELTA_24H_HIGH_RISK } from '../../js/calculators/calc-sodio.js';
import { readValues } from '../../js/calculators/form-engine.js';
import { FORM_CALCULATORS } from '../../js/calculators/index.js';

const definition = JSON.parse(readFileSync(new URL('../../content/calculators/calc-sodio.json', import.meta.url), 'utf8'));

test('calc-sodio runs on the form engine', () => {
  assert.equal(definition.form, true);
  assert.equal(FORM_CALCULATORS['calc-sodio'], compute);
});

// Adrogué–Madias: ΔNa per litre = (513 − Na) / (TBW + 1).
test('rise per 150 ml bolus by Adrogué–Madias', () => {
  const r = compute({ na: 120, peso: 70, act: '0.6' });
  assert.equal(r.tbw, 42);
  assert.ok(Math.abs(r.perBolus - (393 / 43) * 0.15) < 1e-9);
  assert.equal(r.score, '+1,4');
  assert.equal(r.limit, MAX_DELTA_24H);
  assert.equal(r.ceilingMl, undefined, 'no total volume (SfE 2022)');
  assert.match(r.label, /SF 3%/);
  assert.ok(Math.abs(riseFor({ na: 120, tbw: 42, ml: 1000 }) - 393 / 43) < 1e-9);
});

// It used to give a continuous 24 h rate aimed at the limit itself.
test('no 24 h infusion rate, bolus with sodium checks instead', () => {
  const text = compute({ na: 120, peso: 70, act: '0.6' }).lines.join(' ');
  assert.doesNotMatch(text, /ml\/h/);
  assert.match(text, /150 ml IV en 20 min/);
  assert.match(text, /no calcular el volumen total/);
  assert.match(text, /sin esperar el resultado/);
});

test('high risk (checked, or Na ≤105) lowers the limit to +8', () => {
  assert.equal(MAX_DELTA_24H_HIGH_RISK, 8);
  assert.equal(compute({ na: 120, peso: 70, act: '0.6', riesgo: true }).limit, 8);
  assert.equal(compute({ na: 105, peso: 70, act: '0.6' }).limit, 8);
  assert.equal(compute({ na: 106, peso: 70, act: '0.6' }).limit, 10);
});

test('elderly water fractions, as in hipernatremia.html', () => {
  const values = definition.inputs.find(i => i.id === 'act').options.map(o => o.value);
  assert.deepEqual(values, ['', '0.6', '0.5', '0.5', '0.45']);
  assert.equal(compute({ na: 120, peso: 60, act: '0.45' }).tbw, 27);
});

test('no result for hypernatraemia, normal sodium, impossible or missing values', () => {
  for (const v of [
    { na: 150, peso: 70, act: '0.6' }, { na: 135, peso: 70, act: '0.6' }, { na: 0, peso: 70, act: '0.6' },
    { na: 120, peso: 0, act: '0.6' }, { na: 120, peso: -70, act: '0.6' }, { na: 120, peso: 70, act: '' },
    { na: undefined, peso: 70, act: '0.6' }, { na: 120, peso: undefined, act: '0.6' },
  ]) assert.equal(compute(v), null, JSON.stringify(v));
});

test('decimal comma in the weight', () => {
  const raw = { na: '120', peso: '70,5', act: '0.6', riesgo: false };
  const v = readValues(definition, id => raw[id]);
  assert.equal(v.peso, 70.5);
  assert.ok(compute(v));
});
