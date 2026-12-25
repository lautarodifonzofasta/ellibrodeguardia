// On a phone no column may stay out of sight without saying so (js/tablas.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { kindOfTable } from '../js/tablas.js';

const text = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('a table with named columns is read row by row; one that compares keeps sliding', () => {
  assert.equal(kindOfTable(['Fármaco', 'Indicación', 'Dosis', 'Precaución'], false), 'tbl-ficha');
  assert.equal(kindOfTable(['Hallazgo', 'Pensar en'], false), 'tbl-ficha');
  assert.equal(kindOfTable(['', 'Leve', 'Moderada', 'Grave'], false), 'tbl-comp');
  assert.equal(kindOfTable(['Fármaco', 'Dosis', 'Nota'], true), 'tbl-comp');
});

test('no style hides table cells on phones', () => {
  // «.tbl .tbl-note { display: none }» shifted the columns of the table in
  // IC aguda: the treatment showed under «Congestión».
  assert.doesNotMatch(text('css/responsive.css'), /\.tbl-(note|dose|name)\s*\{[^}]*display:\s*none/);
});

test('every row has as many cells as its table has columns', () => {
  for (const f of readdirSync(new URL('../content/modules/', import.meta.url)).filter(f => f.endsWith('.html'))) {
    for (const [table] of text(`content/modules/${f}`).matchAll(/<table class="tbl[^"]*">[\s\S]*?<\/table>/g)) {
      if (/colspan|rowspan/.test(table)) continue;
      const head = table.match(/<thead>([\s\S]*?)<\/thead>/)?.[1];
      if (!head) continue;
      const columns = (head.match(/<th[ >]/g) ?? []).length;
      const body = table.replace(/<thead>[\s\S]*?<\/thead>/, '');
      for (const [row] of body.matchAll(/<tr[ >][\s\S]*?<\/tr>/g)) {
        assert.equal((row.match(/<t[dh][ >]/g) ?? []).length, columns, `${f}: ${row.replace(/<[^>]+>/g, ' ').trim().slice(0, 80)}`);
      }
    }
  }
});
