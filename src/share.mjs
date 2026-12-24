// node src/share.mjs [html] [spot] : draws the picture that WhatsApp and other apps show with the link, straight from the built game, and writes src/site/preview.jpg (1200 × 630).
// The same picture, larger, is the one behind the loading wheel: src/blobs/cover.b64, src/lite/cover.webp for phones and src/blobs/coverblur.b64, a tiny one that is there at once. (Needs ffmpeg.)
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import {fileURLToPath, pathToFileURL} from 'node:url'; import {createRequire} from 'node:module'; import {execFileSync} from 'node:child_process';
const {chromium} = createRequire(path.join(os.homedir(), '.claude/skills/gstack/package.json'))('playwright'), dir = path.dirname(fileURLToPath(import.meta.url));
const html = path.resolve(process.argv[2] || path.join(dir, '..', 'drive-x', 'Drive X.html')), out = path.resolve(process.argv[4] || path.join(dir, 'site', 'preview.jpg'));
const [road, at, look] = (process.argv[3] || '0,690,0').split(',').map(Number), font = id => fs.readFileSync(path.join(dir, 'blobs', id + '.b64'), 'utf8').trim();
const b = await chromium.launch({headless: true, channel: 'chromium', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio']});
setTimeout(async () => { console.log('TIME LIMIT reached, closing'); await b.close().catch(() => {}); process.exit(2); }, 55000).unref();
const pg = await b.newPage({viewport: {width: 1200, height: 630}}); pg.on('pageerror', e => console.log('ERR', e.message));
await pg.addInitScript(() => { localStorage.driveXPilot = 'Driver'; localStorage.driveXSave = JSON.stringify({film: Date.now(), learned: 1}); });
await pg.goto(pathToFileURL(html).href); await pg.waitForFunction('typeof ready!=="undefined"&&ready', null, {timeout: 40000}); await pg.waitForTimeout(1200);
// The blue 911 in front on the left, the yellow M5 beside it on the right, seen from the road ahead of them
const shot = await pg.evaluate(async ([road, at, look]) => {
  window.requestAnimationFrame = () => 0; R.setPixelRatio(3); R.setSize(innerWidth, innerHeight); garage = false; document.body.classList.remove('selecting'); choose(0); await fetchRoad(); await Scenery.load(road); world(road); Scenery.use(road); await shadersReady();
  raceMode = true; resetRace(); countdown = 0; s = at; w = 1.95; v = 38; gear = 3; rpm = 5600; t = 30; view = 0; lastProbe = -999; frames = 0; state = 1; K = {};
  for (let q = 0; q < 4; q++) { rivals.forEach(r => { r.d = r.i === 1 ? at - 1.7 : r.i === 0 ? at - 17 : at - 900; r.x = r.i === 1 ? -1.75 : 0.2; r.v = 38; }); s = at; dirty = true; last = 9e6; draw(9e6); }
  car.updateMatrixWorld(true); const P = (x, y, z) => car.localToWorld(new V(x, y, z));
  C.fov = 31; C.position.copy(P(-1.9, .82, -9.6)); C.lookAt(P(-1.9 + look, 1.62, 0)); C.updateProjectionMatrix(); C.updateMatrixWorld(); render(); const d = R.domElement.toDataURL('image/jpeg', .95); state = 0; return d;
}, [road, at, look]);
const X = '<path d="M4 96H34L96 4H66Z"/><path d="M16 4H44L50.670 19.330 33.650 44.590ZM49.330 80.670 66.350 55.410 84 96H56Z"/>';
const sheet = await (await b.newContext({viewport: {width: 1200, height: 630}, deviceScaleFactor: 1.6})).newPage(); await sheet.setContent(`<style>@font-face{font-family:Race;src:url(data:font/woff2;base64,${font('004')});font-style:italic;font-weight:900}@font-face{font-family:Road;src:url(data:font/woff2;base64,${font('005')});font-weight:600}
*{margin:0}body{width:1200px;height:630px;overflow:hidden;background:url(${shot}) 0 0/1200px 630px}i{position:absolute;inset:0;background:radial-gradient(ellipse 560px 210px at 50% 128px,#06101cd9,#06101c80 55%,transparent),linear-gradient(#06101c73,transparent 46%)}
.w{position:absolute;top:44px;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:20px;font:italic 900 158px/.86 Race;color:#fff}svg{width:120px;height:120px}
p{position:absolute;top:196px;left:0;right:0;text-align:center;font:600 27px Road;letter-spacing:.13em;text-indent:.13em;color:#fff}</style><i></i><div class=w>DRIVE<svg viewBox="0 0 100 100" fill="#daff39">${X}</svg></div><p>FREE RACING GAME IN YOUR BROWSER</p>`);
await sheet.evaluate(() => document.fonts.ready); await sheet.waitForTimeout(300);
let q = 90, d; do d = await sheet.screenshot({type: 'jpeg', quality: q, scale: 'css'}); while (d.length > 290e3 && (q -= 4) > 50); // WhatsApp allows 600 KB, older versions 300 KB
fs.writeFileSync(out, d); console.log(path.basename(out), d.length, 'bytes, quality', q);
if (!process.argv[4]) { const tmp = path.join(os.tmpdir(), 'drivex-cover'), webp = (to, w, k) => { execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', tmp + '.png', '-vf', `scale=${w}:-1:flags=lanczos`, '-c:v', 'libwebp', '-quality', String(k), '-compression_level', '6', '-preset', 'picture', to]); const f = fs.readFileSync(to); console.log(path.basename(to), w, 'wide', f.length, 'bytes'); return f.toString('base64'); };
  await sheet.screenshot({path: tmp + '.png'}); fs.writeFileSync(path.join(dir, 'blobs', 'cover.b64'), webp(tmp + '.webp', 1920, 80)); webp(path.join(dir, 'lite', 'cover.webp'), 1200, 74); fs.writeFileSync(path.join(dir, 'blobs', 'coverblur.b64'), webp(tmp + '-s.webp', 40, 50)); fs.rmSync(tmp + '.png'); } await Promise.race([b.close(), new Promise(r => setTimeout(r, 3000))]); process.exit(0);
