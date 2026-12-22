import { test } from 'node:test';
import assert from 'node:assert/strict';
import { interpret } from '../../js/calculators/calc-curb65.js';

test('CURB-65 boundaries', () => {
  assert.equal(interpret(0).severity, 'green');
  assert.equal(interpret(1).severity, 'green');
  assert.equal(interpret(2).severity, 'amber');
  assert.equal(interpret(3).severity, 'red');
  assert.equal(interpret(5).severity, 'red');
});

import { readFileSync } from 'node:fs';
test('CURB-65 urea threshold is 7 mmol/l = 42 mg/dl of urea', () => {
  const d = JSON.parse(readFileSync(new URL('../../content/calculators/calc-curb65.json', import.meta.url), 'utf8'));
  assert.ok(d.groups[0].options[1].label.includes('42 mg/dl'));
});
