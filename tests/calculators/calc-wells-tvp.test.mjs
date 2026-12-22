import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { interpret } from '../../js/calculators/calc-wells-tvp.js';

const definition = JSON.parse(readFileSync(new URL('../../content/calculators/calc-wells-tvp.json', import.meta.url), 'utf8'));
const options = definition.groups[0].options;

test('Wells-TVP two-tier (Wells 2003): unlikely <=1, likely >=2 (score ranges from -2 to 9)', () => {
  for (const s of [-2, 0, 1]) assert.equal(interpret(s).label, 'TVP improbable');
  for (const s of [2, 3, 9]) assert.equal(interpret(s).label, 'TVP probable');
});

test('Wells-TVP has the nine +1 criteria and the -2 for an alternative diagnosis', () => {
  const plus = options.filter(o => o.points === 1);
  assert.equal(plus.length, 9);
  assert.ok(plus.some(o => o.label.startsWith('TVP previa')));
  assert.ok(plus.some(o => o.label.startsWith('Pantorrilla ≥3 cm')));
  assert.deepEqual(options.filter(o => o.points !== 1).map(o => o.points), [-2]);
});
