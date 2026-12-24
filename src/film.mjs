// node src/film.mjs <game.html> <folder> : drives the scenes of the intro film in the real game and saves them picture by picture (30 a second).
// SHOTS=0,1 only some scenes · STEP=10 only every tenth picture, for a quick look. src/film-cut.mjs joins them.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import {pathToFileURL} from 'node:url'; import {createRequire} from 'node:module';
const {chromium} = createRequire(path.join(os.homedir(), '.claude/skills/gstack/package.json'))('playwright'), [,, html, out] = process.argv, STEP = +(process.env.STEP || 1);
// road, car, start in metres, speed in m/s, seconds, rivals [metres ahead, metres to the right, speed], camera: a view of the game, or a place beside the car and what it looks at, at the start and at the end
export const SHOTS = [
  {name: 'inside911', road: 3, car: 0, s: 896, v: 61, w: 1.4, sec: 2.6, view: 1, hud: 1, rivals: [[16, -1.5, 58.5], [40, 1.3, 60]], text: 'SUMMIT PASS'},
  {name: 'bridge', road: 0, car: 0, s: 668, v: 33, w: 1.95, sec: 1.8, rivals: [[-17, .2, 33], [-3.2, -1.75, 34]], cam: [[-1.4, .62, -8.4], [-2.2, 1.05, -10.8]], look: [[-1.9, 1.0, 0], [-1.9, 1.15, 0]], fov: 34, text: 'LAKE RUN'},
  {name: 'insideM5', road: 3, car: 1, tunnel: -34, v: 43, w: -1.2, sec: 2.6, view: 1, hud: 1, rivals: [[14, 1.5, 42], [36, -1.2, 42.6]], text: 'PINE GATE TUNNEL'},
  {name: 'sunset', road: 2, car: 1, s: 52, v: 36, w: 1.4, sec: 1.9, rivals: [[4.6, -1.7, 33.4], [21, .8, 35.4]], cam: [[3.0, .55, 5.6], [2.5, .95, 1.2]], look: [[-.6, .7, -3], [-1.6, .75, -4]], fov: 46, text: 'SUNSET BAY'},
  {name: 'summit', road: 3, car: 0, s: 3862, v: 57, w: -1.1, sec: 1.8, rivals: [[10, 1.5, 53.6], [27, -1.4, 56]], view: 0, text: 'SUMMIT PASS'},
  {name: 'pass', road: 1, car: 1, s: 214, v: 25, w: 1.2, sec: 1.6, rivals: [[-8, -1.6, 26], [-17, .7, 25.5]], still: [31, -4.4, .55], fov: 40, text: 'PINE RING'}];
if (html && path.basename(process.argv[1]) === 'film.mjs') {
fs.mkdirSync(out, {recursive: true}); const want = (process.env.SHOTS || SHOTS.map((_, i) => i).join()).split(',').map(Number);
const b = await chromium.launch({headless: true, channel: 'chromium', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio']});
setTimeout(async () => { console.log('TIME LIMIT reached, closing'); await b.close().catch(() => {}); process.exit(2); }, (+process.env.LIMIT || 115) * 1000).unref();
const pg = await b.newPage({viewport: {width: 1280, height: 720}}); pg.on('pageerror', e => console.log('ERR', e.message));
await pg.addInitScript(() => { localStorage.driveXPilot = 'You'; localStorage.driveXSave = JSON.stringify({film: Date.now()}); });
await pg.goto(pathToFileURL(path.resolve(html)).href); await pg.waitForFunction('typeof ready!=="undefined"&&ready&&bootDone', null, {timeout: 40000}); await pg.waitForTimeout(900);
await pg.evaluate(async () => { window.requestAnimationFrame = () => 0; for (const e of document.querySelectorAll('#entry,#trailer')) { e.hidden = true; e.style.display = 'none'; } await fetchRoad(); garage = false; document.body.classList.remove('selecting'); $('curtain').hidden = true;
  const css = document.createElement('style'); css.textContent = 'body>:not(canvas):not(style):not(script):not(dialog){translate:0 84px}aside button,#intro,#drivePad,#goalHUD,#zoneCard,#boostVeil,#count{display:none!important}body.film>:not(canvas):not(style):not(script){visibility:hidden!important}'; document.head.append(css); R.setPixelRatio(1.5); R.setSize(1280, 720); Sharp.frame = () => {}; });
for (const i of want) { const o = SHOTS[i], n = Math.round(o.sec * 30), t0 = Date.now();
  await pg.evaluate(async o => { choose(o.car); await Scenery.load(o.road); world(o.road); Scenery.use(o.road); lapCount = 1; raceMode = true; duel = false; $('difficulty').value = 2; resetRace(); if (o.tunnel) o.s = Roads.SPANS[o.road].find(q => q.tunnel).from + o.tunnel;
    s = o.s; w = o.w; v = o.v; yaw = steer = lateral = spin = acc = corner = slip = 0; gear = 4; rpm = 6200; t = 31.4; view = o.view ?? 0; camAngle = angle(s); lastProbe = -999; frames = 0; state = 1; countdown = 0; K = {}; document.body.classList.toggle('film', !o.hud);
    window.shot = o; window.clock = 5e6; last = clock; rivals.forEach((r, k) => { const q = o.rivals[k]; r.d = q ? s + q[0] : s - 900; r.x = q ? q[1] : 0; r.v = q ? q[2] : 0; });
    opponents = dt => { rivals.forEach((r, k) => { const q = o.rivals[k]; if (!q) return; r.d += q[2] * dt; r.rotation -= q[2] * dt / .36; r.accel = 0; r.sideAccel = 0; r.vx = 0; }); }; separate = () => {}; // the rivals keep to their marks
    pedals = () => [v < o.v ? 1 : 0, 0]; Tilt.turn = () => { const look = 6 + v * .5, bend = angle(s + look) - angle(s); return clamp((bend - yaw) * 2.6 - (w - o.w) * .1, -1, 1); };
    for (let q = 0; q < 12; q++) tick(.008); s = o.s; await shadersReady();
    window.frameAt = u => { clock += 1000 / 30; state = 1; dirty = true; draw(clock);
      if (o.cam || o.still) { car.updateMatrixWorld(true); const mix = (a, b) => { const e = u * u * (3 - 2 * u); return new V(...a.map((x, k) => x + (b[k] - x) * e)); };
        if (o.still) { C.position.copy(p(o.s + o.still[0], o.still[1], o.still[2])); C.lookAt(car.position.clone().add(new V(0, .55, 0))); } else { C.position.copy(car.localToWorld(mix(...o.cam))); C.lookAt(car.localToWorld(mix(...o.look))); }
        C.fov = o.fov; C.updateProjectionMatrix(); C.updateMatrixWorld(); sky.position.copy(C.position); lastProbe = -999; render(); } }; for (let q = 0; q < 3; q++) frameAt(0); }, o);
  for (let k = 0; k < n; k++) { await pg.evaluate(u => frameAt(u), k / (n - 1)); if (k % STEP) continue; await pg.screenshot({path: `${out}/${i}-${String(k).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 95}); }
  console.log(o.name, n, 'pictures', ((Date.now() - t0) / 1000).toFixed(1) + ' s', await pg.evaluate(() => [s | 0, w.toFixed(1), (v * 3.6) | 0].join())); }
await Promise.race([b.close(), new Promise(r => setTimeout(r, 3000))]); process.exit(0); }
