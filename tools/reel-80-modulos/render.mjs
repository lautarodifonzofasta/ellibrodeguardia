// Genera el reel «Más de 80 módulos» (1080×1920, 30 fps) fotografiando
// stage.html cuadro a cuadro con Playwright (a escala 3, para que el texto del teléfono
// salga nítido) y uniendo los cuadros con ffmpeg, que los baja a 1080×1920.
// No es parte de la app. Requiere el servidor local, Playwright y ffmpeg:
//   node tools/dev-server.mjs &
//   node tools/reel-80-modulos/render.mjs [salida.mp4] [--frames 0,45,120]
// Con --frames solo guarda esos cuadros (PNG) para revisar, sin armar el video.
import { createRequire } from 'node:module';
import { mkdirSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const FPS = 30;
const args = process.argv.slice(2);
const only = args.includes('--frames') ? new Set(args[args.indexOf('--frames') + 1].split(',').map(Number)) : null;
const out = resolve(args.find(a => a.endsWith('.mp4')) || 'reel-80-modulos.mp4');
const dir = only ? resolve('reel-frames') : join(tmpdir(), 'reel-80-modulos-frames');
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 3, colorScheme: 'dark' })).newPage();
await page.route(/googletagmanager/, r => r.abort());
page.on('pageerror', e => console.error('page error:', e.message));
await page.goto('http://localhost:8080/tools/reel-80-modulos/stage.html');
await page.evaluate(() => window.setup());
const { events, total } = await page.evaluate(() => ({ events: window.EVENTS, total: window.TOTAL }));
const frames = Math.round(total * FPS);
const last = only ? Math.max(...only) : frames - 1;

for (let f = 0; f <= last; f++) {
  const t = f / FPS;
  while (events.length && events[0].t <= t) {
    const ev = events.shift();
    await page.evaluate(([ev, t]) => window.fire(ev, t), [ev, t]);
    if (ev.click || ev.go) await page.waitForTimeout(350);   // la app carga el módulo
  }
  await page.evaluate(([t, dt]) => window.frame(t, dt), [t, 1 / FPS]);
  if (!only || only.has(f)) await page.screenshot({ path: join(dir, `f${String(f).padStart(4, '0')}.png`) });
  if (f % 60 === 0) console.log(`cuadro ${f}/${frames}`);
}
await browser.close();

if (only) { console.log('cuadros en', dir); process.exit(0); }
// Pista de audio muda: algunas plataformas rechazan videos sin audio.
const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-i', join(dir, 'f%04d.png'),
  '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-shortest',
  '-vf', 'scale=1080:1920:flags=lanczos',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
  '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', out], { stdio: 'inherit' });
rmSync(dir, { recursive: true, force: true });
console.log(r.status === 0 ? `listo: ${out}` : 'ffmpeg falló');
process.exit(r.status ?? 1);
