import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REDIRECTS, resolveRedirect } from '../js/redirects.js';

const meta = JSON.parse(readFileSync(new URL('../content/meta.json', import.meta.url), 'utf8'));

test('every renamed id leads to a module that exists, and no longer is one itself', () => {
  for (const [from, to] of Object.entries(REDIRECTS)) {
    assert.ok(to in meta, `${from} → ${to}: there is no module ${to}`);
    assert.ok(!(from in meta), `${from} is still a module: the redirect would hide it`);
  }
});

test('resolveRedirect maps the old ids and leaves every other id alone', () => {
  assert.equal(resolveRedirect('obstruccion-intestinal'), 'oclusion-intestinal');
  assert.equal(resolveRedirect('ulcera-perforada'), 'perforacion-visceral');
  assert.equal(resolveRedirect('hipocalcemia'), 'calcio');
  assert.equal(resolveRedirect('hipercalcemia'), 'calcio');
  assert.equal(resolveRedirect('hipomagnesemia'), 'magnesio-fosforo');
  for (const id of ['home', 'dengue', 'calcio', 'toString', 'constructor', '']) {
    assert.equal(resolveRedirect(id), id);
  }
});
