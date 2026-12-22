import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { buildSearchIndex, normalize, search } from '../js/search-engine.js';

// The presentation page (presentacion/) reads the numbers, the search index and
// the module texts from the app at run time, so it follows the app by itself.
// What is written in its HTML is what shows before that (and in link previews):
// these tests fail when it falls behind the content. tools/presentacion/LEEME.md
// says how to add new modules to the book.

const url = path => new URL(`../${path}`, import.meta.url);
const text = path => readFileSync(url(path), 'utf8');
const json = path => JSON.parse(text(path));

const page = text('presentacion/index.html');
const css = text('presentacion/pagina.css');
const script = text('presentacion/pagina.js');
const meta = json('content/meta.json');
const home = [...text('content/home.html').matchAll(/<div class="home-stat-n">(\d+)<\/div>/g)].map(m => Number(m[1]));
const all = (re, s = page) => [...s.matchAll(re)].map(m => m[1]);
const bookmarks = all(/<button type="button" data-i="\d+" data-id="([^"]+)"/g);

test('numbers match the home page of the app', () => {
  assert.equal(home.length, 3);
  for (const [i, name] of ['modulos', 'calculadoras', 'farmacos'].entries()) {
    const shown = all(new RegExp(`data-cifra="${name}">(\\d+)<`, 'g')).map(Number);
    assert.ok(shown.length, name);
    // The modules figure is also drawn in the closing photo, so it must match. The other
    // two are replaced on load with the app's: the HTML only must not promise more.
    if (name === 'modulos') assert.deepEqual([...new Set(shown)], [home[i]], `presentacion/index.html: ${name}`);
    else for (const n of shown) assert.ok(n <= home[i], `presentacion/index.html: ${name}`);
  }
  assert.equal(Number(page.match(/id="hoja99">(\d+)</)[1]), home[0] + 1, 'la última hoja es la que sigue al último módulo');
});

test('every link into the app and every module shown exists', () => {
  const ids = new Set([...all(/href="\.\.\/#([^"]+)"/g), ...all(/data-mod="([^"]+)"/g), ...bookmarks]);
  for (const id of ids) assert.ok(meta[id], `presentacion/index.html: #${id}`);
});

test('every bookmark has its page in the book', () => {
  const lettering = json('presentacion/libro/carteles.json').map(p => p.id);
  assert.deepEqual(bookmarks, lettering, 'mismo orden en los señaladores y en libro/carteles.json');
  for (const id of ['llamada', 'home', ...bookmarks]) assert.ok(existsSync(url(`presentacion/libro/p/${id}.webp`)), `libro/p/${id}.webp`);
  for (const n of all(/data-nuevos>(\d+)</g)) assert.equal(Number(n), bookmarks.length, 'módulos nuevos');
});

test('the names that cross the screen are modules of the app', () => {
  const titles = Object.entries(meta).filter(([id]) => id !== 'home').map(([, m]) => normalize(m.title));
  const names = page.match(/id="cinta">[\s\S]*?<\/div>/)[0];
  for (const name of all(/<li>([^<]+)<\/li>/g, names)) assert.ok(titles.some(t => ` ${t} `.includes(` ${normalize(name)} `)), name);
});

test('the suggested searches find something', () => {
  const index = buildSearchIndex(meta, json('content/motivos.json'));
  const list = page.match(/id="sug">[\s\S]*?<\/p>/)[0];
  for (const q of all(/<button type="button">([^<]+)</g, list)) assert.ok(search(index, q, { kinds: ['mod'] })?.length, q);
  // The results written in the HTML are the ones the first suggestion gives
  const written = all(/href="\.\.\/#([^"]+)"/g, page.match(/id="hallado"[\s\S]*?<\/ul>/)[0]);
  assert.deepEqual(written, search(index, 'fiebre y plaquetas bajas', { kinds: ['mod'] }).slice(0, 3).map(r => r.id));
});

test('what is typed in the search box is never sent to analytics', () => {
  for (const call of all(/mide\('presentacion_buscar'([^)]*)\)/g, script)) assert.equal(call, '', 'could carry patient data');
  assert.doesNotMatch(script, /mide\([^;]*q\.value/);
});

test('the modules that open on the page show their sources', () => {
  for (const id of all(/data-mod="([^"]+)"/g)) assert.match(text(`content/modules/${id}.html`), /class="src-line"/, id);
  assert.match(script, /className = 'fuentes'/);
});

test('the CURB-65 on the page asks what the app asks and takes its answer from it', () => {
  const plain = t => normalize(t.replace(/<[^>]+>/g, '').replace(/&gt;/g, '>').replace(/&lt;/g, '<'));
  const asked = all(/<span class="tx">(.*?)<\/span><span class="mas">/g).map(plain);
  assert.deepEqual(asked, json('content/calculators/calc-curb65.json').groups[0].options.map(o => plain(o.label)));
  assert.match(script, /import\(new URL\(APP \+ 'js\/calculators\/calc-curb65\.js'/);
  assert.doesNotMatch(script + page, /Neumonía grave|Mortalidad/, 'la conducta no se copia a mano');
});

test('installing from the page installs the app', () => {
  assert.match(page, /<link rel="manifest" href="\.\.\/manifest\.json">/);
  assert.equal(json('manifest.json').start_url, './');
});

test('the files the page asks for exist', () => {
  const files = [...all(/(?:src|srcset|href)="((?!\.\.\/|https?:|#)[^"]+)"/g), ...all(/url\((fonts\/[^)]+)\)/g, css), ...all(/json\('(libro\/[^']+)'\)/g, script)];
  for (const k of ['cel', 'pc']) for (const l of 'abc') files.push(`libro/noche-${k}-${l}.webp`);
  for (const f of new Set(files)) assert.ok(existsSync(url(`presentacion/${f}`)), f);
});

test('the entry photo and the book use the same camera', () => {
  const data = json('presentacion/libro/libro.json');
  assert.deepEqual(page.match(/var M = \[([^\]]+)\]/)[1].split(',').map(Number), data.M);
  for (const k of ['cel', 'pc']) assert.deepEqual(page.match(new RegExp(`${k}: \\[([^\\]]+)\\]`))[1].split(',').map(Number), data.fondos[k]);
});
