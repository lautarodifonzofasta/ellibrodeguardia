import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isAtTheEnd } from '../js/fuentes.js';

// Just enough of a page: elements with a class, children, parent and next one.
function el(className, ...children) {
  const e = { classList: { contains: c => className.split(' ').includes(c) }, parentElement: null, nextElementSibling: null };
  children.forEach((c, i) => { c.parentElement = e; c.nextElementSibling = children[i + 1] ?? null; });
  return e;
}

test('sources that close the module are folded, wherever the module puts them', () => {
  const atRoot = el('src-line');
  assert.equal(isAtTheEnd(atRoot, el('view', el('card'), atRoot)), true);
  const inLastCard = el('src-line');
  assert.equal(isAtTheEnd(inLastCard, el('view', el('tab-pane'), el('tab-pane', el('card', el('card-body', el('p'), inLastCard))))), true);
  const first = el('src-line'), second = el('src-line');
  const both = el('view', el('card'), first, second);
  assert.equal(isAtTheEnd(first, both), true);
  assert.equal(isAtTheEnd(second, both), true);
});

test('the source of a score halfway down the module stays next to it', () => {
  const ofTheScore = el('src-line');
  const view = el('view', el('tab-pane', el('card', el('card-body', el('div'), ofTheScore))), el('tab-pane'), el('src-line'));
  assert.equal(isAtTheEnd(ofTheScore, view), false);
});
