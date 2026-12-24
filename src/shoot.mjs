// node src/shoot.mjs <html> <outPrefix> [shots...]   shot = course:metres:view   (GPU Chromium via gstack's Playwright)
import path from 'node:path'; import os from 'node:os'; import {pathToFileURL} from 'node:url'; import {createRequire} from 'node:module';
const require = createRequire(path.join(os.homedir(), '.claude/skills/gstack/package.json'));
const {chromium} = require('playwright');
const [,, html, prefix, ...shots] = process.argv;
const b = await chromium.launch({headless: true, channel: 'chromium', args: ['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--mute-audio', ...(process.env.GPULOG ? ['--enable-logging=stderr', '--log-level=0'] : [])], logger: {isEnabled: n => !!process.env.GPULOG && n === 'browser', log: (n, s, m) => { if (/gpu|context|d3d|device|watchdog|memory/i.test(m) && !/registration_request|DEPRECATED|<launching>/.test(m)) console.log('  [gpu]', String(m).slice(0, 300)); }}});
setTimeout(async () => { console.log('TIME LIMIT reached, closing'); await b.close().catch(() => {}); process.exit(2); }, (+process.env.LIMIT || 55) * 1000).unref();
const pg = await b.newPage({viewport: {width: 1280, height: 720}});
const born = Date.now(); pg.on('crash', () => console.log('PAGE CRASHED after', Date.now() - born, 'ms')); b.on('disconnected', () => console.log('browser closed after', Date.now() - born, 'ms'));
const errs = []; pg.on('pageerror', e => errs.push('PAGEERROR ' + e.message + ' ' + String(e.stack).split('\n').slice(1, 4).join(' ').replace(/file:\S*\.html/g, ''))); pg.on('console', m => { if (m.type() === 'error' || /THREE|shader/i.test(m.text()) && !/deprecated/.test(m.text())) errs.push(m.text().slice(0, 900)); });
const t0 = Date.now(); pg.on('console', m => /Context (Lost|Restored)/.test(m.text()) && console.log((Date.now() - t0) / 1000 + 's', m.text()));
// COLD=1: make every shader unique to this run, so the driver has nothing cached, exactly like a player's first launch
if (process.env.COLD) await pg.addInitScript(k => { const P = WebGL2RenderingContext.prototype, f = P.shaderSource; P.shaderSource = function (sh, src) { const frag = this.getShaderParameter(sh, this.SHADER_TYPE) === this.FRAGMENT_SHADER, i = src.lastIndexOf('}'); if (!frag || src.includes('pc_fragColor')) src = src.slice(0, i) + (frag ? 'pc_fragColor.rgb*=' : 'gl_Position*=') + k + ';}' + src.slice(i + 1); return f.call(this, sh, src); }; }, (1 + Math.random() * 1e-4).toFixed(9));
await pg.goto(pathToFileURL(path.resolve(html)).href);
for (let up = false; !up;) { // stop at once if the page breaks while starting
  if (errs.some(e => e.startsWith('PAGEERROR'))) { console.log(errs.join('\n')); await Promise.race([b.close(), new Promise(r => setTimeout(r, 3000))]); process.exit(1); }
  up = await pg.evaluate('(()=>{try{return !!ready}catch{return false}})()'); await new Promise(r => setTimeout(r, 150));
}
console.log('ready ms', Date.now() - t0, '|', await pg.evaluate(() => { const g = R.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(e.UNMASKED_RENDERER_WEBGL); }));
for (const sh of shots) {
  const [c, m, v] = sh.split(':').map(Number), eye = sh.split(':')[3]?.split(',').map(Number); // a 4th part right,up,ahead,lookAhead looks from outside the car
  const info = await pg.evaluate(async ([c, m, v, eye, hud, car_]) => {
    document.querySelectorAll('#entry,#trailer,#shop,#curtain').forEach(e => e.style.display = 'none'); if (hud) { document.body.classList.remove('selecting'); if (hud > 1) document.querySelectorAll('body>*:not(canvas):not(script):not(style)').forEach(e => e.style.visibility = 'hidden'); $('intro').hidden = true; } if (car_ !== undefined) { choice = car_; $('intro').hidden = true; }
    if (courseId !== c || !window.__w) { world(c); window.__w = 1; }
    garage = false; state = 0; view = v; s = m; w = 0; yaw = 0; camAngle = angle(m); dirty = true;
    const f = () => new Promise(r => requestAnimationFrame(r));
    for (let i = 0; i < 4; i++) { dirty = true; await f(); }
    const gl = R.getContext(), px = new Uint8Array(4), ts = [];
    for (let i = 0; i < 9; i++) { const a = performance.now(); render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); ts.push(performance.now() - a); }
    ts.sort((x, y) => x - y); R.info.reset(); dirty = true; await f(); await f();
    if (eye) { car.visible = true; car.position.copy(p(m, 0, .025)); C.position.copy(p(m + eye[2], eye[0], 0)); C.position.y = p(m).y + eye[1]; C.lookAt(p(m + (eye[3] || 0), 0, 2)); C.fov = 60; C.updateProjectionMatrix(); sky.position.copy(C.position); Scenery.uni.expo.value = 1; R.toneMappingExposure = 1; Scenery.cull(sceneParts, C.position, false); Scenery.lens(C, R.domElement.height); dash.hidden = true; R.shadowMap.needsUpdate = true; R.render(S, C); }
    return {ms: +ts[4].toFixed(1), tris: R.info.render.triangles, calls: R.info.render.calls, tex: R.info.memory.textures};
  }, [c, m, v, eye, +process.env.HUD || 0, process.env.CAR ? +process.env.CAR : undefined]);
  await pg.screenshot({path: `${prefix}-c${c}-s${m}-v${v}${eye ? 'x' : ''}.jpg`, type: 'jpeg', quality: 88});
  console.log(sh, JSON.stringify(info));
}
if (process.env.GARAGE) for (const c of process.env.GARAGE.split(',')) { await pg.evaluate(async c => { showroom(); document.querySelectorAll('#entry,#trailer,#curtain').forEach(e => e.style.display = 'none'); document.querySelector('#shop').style.display = ''; const [road, mode, orb] = c.split(':'); $('course').value = road; $('course').onchange(); $('lightSet').value = mode; $('lightSet').onchange(); if (orb) orbit = +orb; dirty = true; }, c); await pg.waitForTimeout(700); await pg.screenshot({path: `${prefix}-garage-${c.replaceAll(':','_')}.jpg`, type: 'jpeg', quality: 88}); }
// DUMP=<expression giving a canvas>: save it, to look at a painted texture on its own
if (process.env.DUMP) (await import('node:fs')).writeFileSync(`${prefix}-dump.png`, Buffer.from(await pg.evaluate(e => { const c = eval(e), o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const x = o.getContext('2d'); x.fillStyle = '#9ab8d8'; x.fillRect(0, 0, o.width, o.height); x.drawImage(c, 0, 0); return o.toDataURL().split(',')[1]; }, process.env.DUMP), 'base64'));
console.log('errors', errs.length, errs.slice(0, 6).join('\n')); await b.close();
