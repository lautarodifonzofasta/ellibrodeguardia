// Foto de entrada de la página: el mismo dibujo de libro.js con el teléfono cerrado, para mostrar algo antes de que cargue.
//   node tools/dev-server.mjs &
//   node tools/presentacion/portada.mjs presentacion/libro
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'), dir = process.argv[2];
const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [n, k] of [['cel', .55], ['pc', .5]]) {
  const p = await b.newPage(); await p.route(/googletagmanager/, r => r.abort()); await p.route('**/presentacion/foto', r => r.fulfill({ contentType: 'text/html', body: '<!DOCTYPE html><style>body{margin:0;background:#000}</style><canvas id=c></canvas>' }));
  await p.goto('http://localhost:8080/presentacion/foto');
  const [w, h] = await p.evaluate(async ([n, k]) => {
    const { crearLibro } = await import('/presentacion/libro.js'), datos = await (await fetch('/presentacion/libro/libro.json')).json(), [x, y, w, h] = datos.fondos[n], c = document.getElementById('c'), v = { s: k, foco: [x + w / 2, y + h / 2], en: [w * k / 2, h * k / 2] };
    c.style.cssText = `display:block;width:${w * k}px;height:${h * k}px`; const L = crearLibro(c, { datos, fondo: n, base: '/presentacion/libro/', hojas: [{ f: '/presentacion/libro/p/llamada.webp' }], vista: () => ({ cerrado: v, abierto: v }) }); await L.listo(); return [w * k, h * k];
  }, [n, k]);
  await p.setViewportSize({ width: Math.floor(w), height: Math.floor(h) }); await p.waitForTimeout(900); const t = `${dir}/portada-${n}.png`;
  await p.screenshot({ path: t }); execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', t, '-c:v', 'libwebp', '-quality', '80', `${dir}/portada-${n}.webp`]); rmSync(t); await p.close();
}
await b.close();
