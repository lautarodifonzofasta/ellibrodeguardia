// Arma la carpeta www/ que Capacitor mete dentro de la app de iOS y Android.
// No es un build del sitio: GitHub Pages sigue sirviendo los archivos tal cual.
//   node tools/build-app.mjs
// Copia index.html, manifest.json, css/, js/, content/ e icons/ a www/.
// En la copia de index.html saca el bloque de Google Analytics: la app de
// tienda no manda datos a terceros (ver privacidad.html). El service worker
// no se copia: dentro de la app el contenido ya viaja en el paquete, y
// js/main.js no lo registra cuando corre en Capacitor.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const out = join(root, 'www');
const DIRS = ['css', 'js', 'content', 'icons'];
const FILES = ['manifest.json', 'privacidad.html'];

const GA_START = '<!-- Google Analytics -->';
const GA_END = '</script>\n';

export function stripAnalytics(html) {
  const start = html.indexOf(GA_START);
  if (start === -1) return html;
  // El bloque tiene dos <script>: el loader async y la config.
  let end = start;
  for (let i = 0; i < 2; i++) {
    const next = html.indexOf(GA_END, end);
    if (next === -1) throw new Error('No encontré el cierre del bloque de Google Analytics en index.html');
    end = next + GA_END.length;
  }
  const stripped = html.slice(0, start) + html.slice(end);
  if (/googletagmanager|gtag\(/.test(stripped)) throw new Error('Quedó código de Google Analytics en la copia de index.html');
  return stripped;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  for (const d of DIRS) cpSync(join(root, d), join(out, d), { recursive: true });
  for (const f of FILES) cpSync(join(root, f), join(out, f));
  const html = readFileSync(join(root, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
  writeFileSync(join(out, 'index.html'), stripAnalytics(html));
  console.log('www/ lista para Capacitor');
}
