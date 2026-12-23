// node src/profile.mjs <html> <course> <metres> : what each part of the scene costs per frame
import path from 'node:path'; import os from 'node:os'; import {pathToFileURL} from 'node:url'; import {createRequire} from 'node:module';
const require = createRequire(path.join(os.homedir(), '.claude/skills/gstack/package.json'));
const {chromium} = require('playwright');
const [,, html, c, m, shot] = process.argv;
const b = await chromium.launch({headless: true, channel: 'chromium', args: ['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']});
const pg = await b.newPage({viewport: {width: 1280, height: 720}});
pg.on('pageerror', e => console.log('PAGEERROR', e.message));
await pg.goto(pathToFileURL(path.resolve(html)).href);
await pg.waitForFunction('typeof ready!=="undefined"&&ready', null, {timeout: 60000});
console.log(JSON.stringify(await pg.evaluate(async ([c, m]) => {
  document.querySelectorAll('#entry,#trailer,#shop,#curtain').forEach(e => e.style.display = 'none');
  if (c) world(c); garage = false; state = 0; view = 0; s = m; camAngle = angle(m);
  const f = () => new Promise(r => requestAnimationFrame(r)); for (let i = 0; i < 4; i++) { dirty = true; await f(); }
  const gl = R.getContext(), px = new Uint8Array(4);
  const time = (fn, n = 15) => { const t = []; for (let i = 0; i < n; i++) { const a = performance.now(); fn(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t.push(performance.now() - a); } t.sort((x, y) => x - y); return +t[n >> 1].toFixed(1); };
  const out = {full: time(render)}, main = () => R.render(S, C);
  R.shadowMap.needsUpdate = false; out.mainNoShadow = time(main);
  out.wetPass = time(() => { R.setRenderTarget(wet); R.render(S, wetCam); R.setRenderTarget(null); });
  out.shadowPlusMain = time(() => { R.shadowMap.needsUpdate = true; main(); });
  const inst = sceneParts.filter(o => o.isInstancedMesh), kinds = {};
  for (const o of inst) { const k = o.geometry.type + (o.material.map === null ? '' : ':tex') + o.geometry.attributes.position.count; (kinds[k] ??= []).push(o); }
  for (const k in kinds) { const vis = kinds[k].map(o => o.visible); kinds[k].forEach(o => o.visible = false); out['main-without ' + k + ' n=' + kinds[k].reduce((a, o) => a + o.count, 0)] = time(main); kinds[k].forEach((o, i) => o.visible = vis[i]); }
  for (const [k, o] of [['car', car], ['peaks', highPeaks], ['sky', sky]]) { o.visible = false; out['main-without ' + k] = time(main); o.visible = true; }
  return out;
}, [+c, +m]), null, 1));
if (shot) { await pg.evaluate(() => { document.querySelectorAll('#shop').forEach(e => e.style.display = ''); garage = true; dirty = true; view = 4; }); await pg.waitForTimeout(600); await pg.screenshot({path: shot + '-garage.jpg', type: 'jpeg', quality: 88});
  await pg.evaluate(() => { document.querySelectorAll('#shop').forEach(e => e.style.display = 'none'); garage = false; view = 1; s = 2500; dirty = true; }); await pg.waitForTimeout(600); await pg.screenshot({path: shot + '-cockpit.jpg', type: 'jpeg', quality: 88}); }
await b.close();
