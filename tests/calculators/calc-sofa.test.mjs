import { test } from 'node:test';
import assert from 'node:assert/strict';
import { interpret } from '../../js/calculators/calc-sofa.js';

test('SOFA boundaries', () => {
  assert.equal(interpret(0).severity, 'green');
  assert.equal(interpret(1).severity, 'green');
  // Sepsis-3: an acute rise of 2 is organ dysfunction, never reassuring.
  assert.equal(interpret(2).severity, 'amber');
  assert.equal(interpret(3).severity, 'amber');
  assert.equal(interpret(6).severity, 'amber');
  assert.equal(interpret(7).severity, 'red');
  assert.equal(interpret(10).severity, 'red');
  assert.equal(interpret(11).severity, 'red');
  assert.equal(interpret(24).severity, 'red');
});

test('SOFA distinguishes the two red bands by label', () => {
  assert.notEqual(interpret(7).label, interpret(11).label);
  assert.match(interpret(11).label, /multiorgánica/);
});

test('SOFA shows no mortality percentages', () => {
  for (let s = 0; s <= 24; s++) assert.doesNotMatch(interpret(s).detail, /%/);
});
