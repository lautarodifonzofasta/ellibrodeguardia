import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { interpret } from '../../js/calculators/calc-chads.js';

const def = JSON.parse(readFileSync(new URL('../../content/calculators/calc-chads.json', import.meta.url), 'utf8'));

test('CHA2DS2-VA (ESC 2024): 0 green, 1 consider (amber), ≥2 recommended (red)', () => {
  assert.equal(interpret(0).severity, 'green');
  assert.equal(interpret(1).severity, 'amber');
  assert.equal(interpret(2).severity, 'red');
  assert.equal(interpret(8).severity, 'red');
});

test('CHA2DS2-VA: no sex item, age bands are one single-choice group, max 8', () => {
  assert.ok(!JSON.stringify(def).includes('Sexo femenino'));
  const age = def.groups.find(g => g.id === 'chads-edad');
  assert.equal(age.type, 'single');
  assert.deepEqual(age.options.map(o => o.points), [0, 1, 2]);
  const multi = def.groups.find(g => g.id === 'chads');
  const max = multi.options.reduce((s, o) => s + o.points, 0) + 2;
  assert.equal(max, 8);
  assert.equal(def.maxScore, 8);
});
