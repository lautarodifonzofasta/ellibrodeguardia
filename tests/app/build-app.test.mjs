import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripAnalytics } from '../../tools/build-app.mjs';

// La app de tienda no carga Google Analytics (ver privacidad.html).
test('la copia de index.html para la app no tiene Google Analytics', () => {
  const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  assert.match(html, /googletagmanager/, 'el sitio web sigue con Analytics');
  const app = stripAnalytics(html);
  assert.doesNotMatch(app, /googletagmanager|gtag\(/);
  assert.match(app, /<meta charset="UTF-8">/);
  assert.match(app, /localStorage\.getItem\('elg-theme'\)/, 'el script del tema sigue en la copia');
});
