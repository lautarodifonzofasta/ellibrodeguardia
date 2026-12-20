// The sidebar box shows one flat list, best match first, and only entries
// that are in the menu.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildSearchIndex } from '../js/search-engine.js';
import { rankSidebar } from '../js/sidebar.js';

const read = p => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const meta = read('content/meta.json');
const index = buildSearchIndex(meta, read('content/motivos.json'));
const items = Object.entries(meta).map(([id, m]) => ({ id, name: m.title }));
const rank = q => rankSidebar(q, index, items);

test('an empty box brings the whole menu back', () => {
  assert.equal(rank(''), null);
  assert.equal(rank('   '), null);
});

test('the best match comes first', () => {
  assert.equal(rank('dolor abdominal')[0], 'dolor-abdominal');
  assert.equal(rank('Embarazo ectópico')[0], 'embarazo-ectopico');
  assert.equal(rank('neumonia')[0], 'neumonia');
});

test('results are menu entries, without repeats', () => {
  const ids = rank('dolor');
  assert.ok(ids.length > 1);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.ok(meta[id], id);
});

test('a name match is kept even without the search index', () => {
  assert.deepEqual(rankSidebar('apendicitis', null, items), ['apendicitis']);
});

test('nonsense finds nothing', () => {
  assert.deepEqual(rank('xqzwkj'), []);
});
