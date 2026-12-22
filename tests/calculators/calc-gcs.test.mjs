import { test } from 'node:test';
import assert from 'node:assert/strict';
import { interpret } from '../../js/calculators/calc-gcs.js';

test('GCS boundaries', () => {
  assert.equal(interpret(3).severity, 'red');
  assert.equal(interpret(8).severity, 'red');
  assert.equal(interpret(9).severity, 'amber');
  assert.equal(interpret(12).severity, 'amber');
  assert.equal(interpret(13).severity, 'green');
  assert.equal(interpret(15).severity, 'green');
});

test('GCS labels use TBI severity bands', () => {
  assert.equal(interpret(8).label, 'TEC grave (GCS 3–8)');
  assert.equal(interpret(12).label, 'TEC moderado (GCS 9–12)');
  assert.equal(interpret(15).label, 'TEC leve o normal (GCS 13–15)');
});

test('GCS with a non-testable component reports no total', () => {
  const r = interpret(9, { untestable: ['V'] });
  assert.equal(r.scoreText, 'NT');
  assert.equal(r.severity, 'neutral');
});
