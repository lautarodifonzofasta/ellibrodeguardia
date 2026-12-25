// The app fills the screen of an installed iPhone: the strip behind the clock
// has the color of the page, and nothing covers text at the bottom.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const text = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const html = text('index.html');
const tokens = text('css/tokens.css');
const layout = text('css/layout.css');
const phone = text('css/responsive.css');
const [dark, light] = [tokens.split('[data-theme="light"] {')[0], tokens.split('[data-theme="light"] {')[1]];
const value = (css, name) => css.match(new RegExp(`${name}:\\s*([^;]+);`))[1].trim();
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

test('iOS finds #franja at the top edge, over the menu and its shadow', () => {
  assert.match(html, /<body>\s*<!--[^>]*-->\s*<div id="franja" aria-hidden="true"><\/div>/);
  const rule = layout.match(/#franja \{[^}]*\}/)[0];
  assert.match(rule, /position: fixed; top: 0; left: 0; right: 0; height: 12px;/); // WebKit asks for more than 10
  assert.match(rule, /background-color: var\(--color\);/);
  const z = css => Number(css.match(/z-index: (\d+)/)[1]);
  assert.ok(z(rule) > z(phone.match(/#sidebar \{[^}]*\}/)[0]));
  assert.ok(z(rule) > z(layout.match(/#sb-overlay \{[^}]*\}/)[0]));
});

test('every change of screen color makes iOS look again', () => {
  // Without this the strip kept the shadow of the menu after closing it.
  assert.match(text('js/router.js'), /toggle\('is-home', id === 'home'\);\s*pintarFranja\(\);/);
  assert.match(text('js/theme.js'), /dataset\.theme = theme;[^}]*pintarFranja\(\);/);
  const main = text('js/main.js');
  assert.match(main, /overlay\.classList\.add\('open'\);\s*pintarFranja\(\);/);
  assert.match(main, /getElementById\('sb-overlay'\)\.classList\.remove\('open'\);\s*pintarFranja\(\);/);
  assert.match(text('js/franja.js'), /old\.replaceWith\(strip\);/);
});

test('the home starts in the color of the strip and ends in its own last color', () => {
  assert.match(phone, /#shell\.is-home \{ background: linear-gradient\(180deg, var\(--hero-top\) 0, var\(--hero-top-0\) 76px\), var\(--hero-bg\); \}/);
  for (const theme of [dark, light]) {
    const clear = value(theme, '--hero-top-0').match(/rgba\((\d+),(\d+),(\d+),0\)/).slice(1).map(Number);
    assert.deepEqual(clear, rgb(value(theme, '--hero-top')));
    assert.ok(value(theme, '--hero-bg').endsWith(`${value(theme, '--hero-end')} 100%)`));
  }
});

test('the app stays under the clock', () => {
  // Apple withdrew black-translucent, and with viewport-fit=cover an icon
  // installed with it would draw the header under the clock.
  assert.match(html, /apple-mobile-web-app-status-bar-style" content="default"/);
  assert.doesNotMatch(html, /viewport-fit=cover/);
});

test('the copyright line has its own strip, above the home bar of the iPhone', () => {
  assert.match(layout, /#shell \{[^}]*padding-bottom: var\(--foot-h\);/);
  assert.match(layout, /#copyright-notice \{[^}]*bottom: var\(--pie\);/);
  assert.equal(value(dark, '--foot-h'), 'calc(18px + var(--pie))');
  assert.match(tokens, /html\.instalada \{ --pie: 20px; \}/);
  assert.match(html, /if \(navigator\.standalone\) d\.classList\.add\('instalada'\);/);
});

test('a drug name is never cut in two on a phone', () => {
  // «Riva-roxa-bán»: the chips let the column shrink until the name broke.
  assert.match(phone, /\.drug, \.dose \{ white-space: normal; word-break: normal; overflow-wrap: break-word; \}/);
  // Arritmias had three columns side by side; wide and narrow QRS now stack.
  assert.match(text('content/modules/arritmias.html'), /@media \(max-width:520px\)\{\.a-split:has\(\.a-split3\)\{grid-template-columns:minmax\(0,1fr\)\}/);
});

test('«Iniciar compresiones» stays in sight on a short phone', () => {
  assert.match(phone, /@media \(max-width: 768px\) and \(max-height: 700px\) \{\s*\.rcp-start \.rcp-huge \{ position: sticky; bottom: 8px;/);
});
