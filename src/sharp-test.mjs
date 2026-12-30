// node src/sharp-test.mjs <html> : feeds slow and fast frame times to the automatic sharpness and checks the real canvas follows and the detail of the picture (lens.js) steps down after it; then measures what each level saves. FRAMES=3 is enough on a computer without a graphics chip
import path from 'node:path'; import os from 'node:os'; import {pathToFileURL} from 'node:url'; import {createRequire} from 'node:module';
const {chromium} = createRequire(path.join(os.homedir(), '.claude/skills/gstack/package.json'))('playwright');
const b = await chromium.launch({headless: true, channel: 'chromium', args: ['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']});
setTimeout(async () => { console.log('TIME LIMIT reached, closing'); await b.close().catch(() => {}); process.exit(2); }, (+process.env.LIMIT || 55) * 1000).unref();
const pg = await b.newPage({viewport: {width: 1366, height: 768}}), errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.goto(pathToFileURL(path.resolve(process.argv[2])).href, {waitUntil: 'commit'}); await pg.waitForFunction('typeof ready!=="undefined"&&ready', null, {timeout: 40000});
const r = await pg.evaluate(async frames => {
  bootDone = true; document.querySelectorAll('#entry').forEach(e => { e.hidden = true; e.style.display = 'none'; }); const W = () => R.domElement.width, out = {garage: W()};
  Save.set('getin', 0); Career.page('mode'); $('course').value = 3; $('mode').value = 0; settings(); $('race').onclick(); await new Promise(f => { const g = () => state === 1 && !waitingRoute ? f() : setTimeout(g, 50); g(); }); state = 2;
  const feed = (ms, n) => { for (let i = 0; i < n; i++) Sharp.frame(ms); return W(); };
  out.steady = feed(16.7, 200); out.oneHitch = (Sharp.frame(400), feed(16.7, 120)); out.slow1 = feed(30, 60); out.slowest = feed(50, 700); out.saved = Save.get('sharp'); out.detail = [Lens.level, Save.get('detailSlow')[0]]; Lens.set(-1); out.fresh = Lens.level; Lens.set(0); out.soon = feed(16.7, 500); out.recovered = feed(16.7, 9000); out.again = feed(30, 100);
  const gl = R.getContext(), px = new Uint8Array(4), time = () => { const t = []; for (let i = 0; i < frames; i++) { const a = performance.now(); render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t.push(performance.now() - a); } return +t.sort((x, y) => x - y)[frames >> 1].toFixed(1); };
  view = 0; s = 4000; camAngle = angle(s); Save.set('sharp', 1); const ms = {}; for (const k of [1, .76, .58, 1, .58]) { R.setPixelRatio(Math.min(devicePixelRatio, 1.65) * k); time(); ms[k] = [...(ms[k] || []), time()]; } out.ms = ms; state = 1; showroom(); out.back = W(); return out; }, +(process.env.FRAMES || 13));
const ok = r.garage === 1366 && r.steady === 1366 && r.oneHitch === 1366 && r.slow1 < 1366 && r.slowest <= 800 && r.saved < .6 && r.detail.join() === '0,0' && r.fresh === 2 && r.soon < 900 && r.recovered === 1366 && r.again < 1366 && r.back === 1366 && !errs.length;
console.log(ok ? 'PASS' : 'FAIL', JSON.stringify(r), 'errors', errs.length, errs[0] || ''); await Promise.race([b.close(), new Promise(r => setTimeout(r, 3000))]); process.exit(ok ? 0 : 1);
