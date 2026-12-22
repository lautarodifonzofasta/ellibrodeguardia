// Filma el Asistente de RCP de verdad, con el reloj en la mano: primer control de ritmo apenas está el monitor, una descarga, y el
// segundo ciclo desde 1:53 hasta que pide evaluar el ritmo.
//   node tools/dev-server.mjs &
//   node tools/presentacion/rcp.mjs presentacion/libro/rcp.mp4
import { createRequire } from 'node:module';
import { execFileSync, spawn } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const salida = process.argv[2], FPS = 30, SEG = +(process.argv[3] ?? 10);
const b = await chromium.launch({ args: ['--no-sandbox'] });
const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: 'dark', isMobile: true, hasTouch: true, locale: 'es-AR', timezoneId: 'America/Argentina/Buenos_Aires' })).newPage();
await p.route(/googletagmanager|google-analytics/, r => r.abort());
await p.addInitScript(() => { try { sessionStorage.setItem('elg-splash', '1'); localStorage.setItem('elg-theme', 'dark'); } catch {} });
await p.clock.install({ time: new Date('2026-12-22T05:20:00-03:00') });
await p.goto('http://localhost:8080/index.html#rcp-asistente'); await p.waitForSelector('.rcp-btn.rcp-huge');
await p.addStyleTag({ content: `::-webkit-scrollbar{display:none} #topbar{margin-top:44px} #copyright-notice{display:none!important}
  #hora{position:fixed;z-index:99999;left:0;right:0;top:0;height:44px;padding:9px 30px 0 36px;box-sizing:border-box;display:flex;align-items:center;font:600 16px/1 'Barlow',system-ui,sans-serif;color:#f3f0ea}` });
await p.evaluate(() => { const d = document.createElement('div'); d.id = 'hora'; d.textContent = '05:20'; document.body.append(d); });
const toca = async texto => { await p.locator('button:visible', { hasText: texto }).first().click(); };
const corre = async s => { await p.clock.runFor(s * 1000); };
await toca('Iniciar compresiones'); await corre(14); await toca('Evaluar ritmo'); await corre(3); await toca('Desfibrilable'); await corre(2); await toca('DESCARGA REALIZADA'); await corre(1); await toca('Reiniciar compresiones');
await p.clock.pauseAt(new Date(await p.evaluate(() => Date.now()) + 113000));      // el segundo ciclo, a siete segundos del control de ritmo
const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(FPS), '-i', '-', '-vf', 'scale=586:1268:flags=area:out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-g', '60', '-movflags', '+faststart', '-an', salida], { stdio: ['pipe', 'inherit', 'inherit'] });
for (let i = 0; i < SEG * FPS; i++) { await p.clock.runFor(i % 3 ? 33 : 34); ff.stdin.write(await p.screenshot({ type: 'jpeg', quality: 92 })); }
ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
// lo que se ve si el teléfono no deja reproducir el video
execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', '3', '-i', salida, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '78', salida.replace('.mp4', '-espera.webp')]);
