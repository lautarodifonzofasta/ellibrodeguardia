import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

// Structure of the clinical modules: each menu entry has its file, links between
// modules point to something that exists, and the modules written since
// December 2026 carry their sources and review date and keep their ids unique.

const url = path => new URL(`../${path}`, import.meta.url);
const meta = JSON.parse(readFileSync(url('content/meta.json'), 'utf8'));
const modules = Object.entries(meta)
  .filter(([id, m]) => id !== 'home' && !m.type)
  .map(([id]) => id);
const html = id => readFileSync(url(`content/modules/${id}.html`), 'utf8');

const SOURCED = [
  'neutropenia-febril',
  'medio-interno', 'hipernatremia', 'hipokalemia', 'calcio', 'magnesio-fosforo',
  'apendicitis', 'diverticulitis', 'oclusion-intestinal', 'isquemia-mesenterica', 'perforacion-visceral', 'aneurisma-aorta', 'hernia-complicada', 'colangitis',
  'dermatologia', 'sifilis', 'farmacodermias', 'urticaria', 'prurito', 'escabiosis',
  'fiebre-regional', 'dengue', 'arbovirosis', 'brucelosis', 'leptospirosis', 'hantavirus', 'fha', 'triquinosis', 'psitacosis',
  'abdomen-ginecologico', 'embarazo-ectopico', 'abdomen-hemorragico', 'torsion-ovario', 'abdomen-obstetrico',
];

test('every clinical module in the menu has its content file', () => {
  for (const id of modules) assert.ok(existsSync(url(`content/modules/${id}.html`)), `content/modules/${id}.html`);
});

test('links between modules point to modules that exist', () => {
  for (const id of modules) {
    for (const [, href, nav] of html(id).matchAll(/href="#([^"]+)" onclick="navId\('([^']+)'\)/g)) {
      assert.equal(href, nav, `${id}: href and navId differ`);
      assert.ok(meta[nav], `${id}: link to "${nav}", which does not exist`);
    }
  }
});

test('ids are unique across all modules (tabs of one module must not switch another)', () => {
  const seen = new Map();
  for (const id of modules) {
    for (const [, elId] of html(id).matchAll(/\sid="([^"]+)"/g)) {
      assert.ok(!seen.has(elId), `id "${elId}" is in ${seen.get(elId)} and ${id}`);
      seen.set(elId, id);
    }
  }
});

test('sourced modules: sources with review date, balanced markup, one open tab, tokens only', () => {
  for (const id of SOURCED) {
    const t = html(id);
    assert.match(t, /<p class="src-line">Fuentes: [^<]+(<em>[^<]+<\/em>[^<]*)*Revisión: \d{4}-\d{2}\.<\/p>/, `${id}: missing «Fuentes … Revisión: AAAA-MM.»`);
    for (const tag of ['div', 'table', 'thead', 'tbody', 'tr', 'ul', 'ol', 'li', 'span', 'p', 'a', 'strong', 'em']) {
      const open = (t.match(new RegExp(`<${tag}(\\s[^>]*)?>`, 'g')) ?? []).length;
      const close = (t.match(new RegExp(`</${tag}>`, 'g')) ?? []).length;
      assert.equal(open, close, `${id}: <${tag}> opened ${open} times, closed ${close}`);
    }
    assert.equal((t.match(/class="tab on"/g) ?? []).length, 1, `${id}: exactly one tab starts selected`);
    assert.equal((t.match(/class="tab-pane on"/g) ?? []).length, 1, `${id}: exactly one pane starts open`);
    const tabs = [...t.matchAll(/switchTab\(this,'([^']+)','([^']+)'\)/g)];
    for (const [, , pane] of tabs) assert.ok(t.includes(`id="${pane}" class="tab-pane`), `${id}: tab without pane "${pane}"`);
    assert.equal((t.match(/class="tab-pane/g) ?? []).length, tabs.length, `${id}: panes and tabs do not match`);
    assert.ok(!/style=|<script|#[0-9a-fA-F]{3,6}\b(?![^<]*<\/a>)/.test(t.replace(/href="#[^"]+"/g, '').replace(/Candid#1/g, '')), `${id}: inline styles, scripts or fixed colors`);
  }
});
