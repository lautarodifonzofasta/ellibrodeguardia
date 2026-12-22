import { test } from 'node:test';
import assert from 'node:assert/strict';
import { interpret } from '../../js/calculators/calc-gcs.js';

test('GCS boundaries', () => {
  assert.equal(interpret(3).severity, 'red');
  assert.equal(interpret(8).severity, 'red');
  assert.equal(interpret(9).severity, 'amber');
  assert.equal(interpret(12).severity, 'amber');
  assert.equal(interpret(13).severity, 'amber', '13–14 is not normal');
  assert.equal(interpret(14).severity, 'amber');
  assert.equal(interpret(15).severity, 'green');
});

test('GCS labels use TBI severity bands', () => {
  assert.equal(interpret(8).label, 'GCS 3–8 (en TEC: grave)');
  assert.equal(interpret(12).label, 'GCS 9–12 (en TEC: moderado)');
  assert.equal(interpret(13).label, 'GCS 13–14 (en TEC: leve)');
  assert.equal(interpret(15).label, 'GCS 15');
});

test('GCS with a non-testable component reports no total', () => {
  const r = interpret(9, { untestable: ['V'] });
  assert.equal(r.scoreText, 'NT');
  assert.equal(r.severity, 'neutral');
});
