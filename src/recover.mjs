// node src/recover.mjs <html> : drops the graphics context in mid-race, as phones do, and checks that the race pauses and then carries on
import path from 'node:path'; import os from 'node:os'; import {pathToFileURL} from 'node:url'; import {createRequire} from 'node:module';
const {chromium} = createRequire(path.join(os.homedir(), '.claude/skills/gstack/package.json'))('playwright');
const b = await chromium.launch({headless: true, channel: 'chromium', args: ['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']});
setTimeout(async () => { console.log('TIME LIMIT reached, closing'); await b.close().catch(() => {}); process.exit(2); }, (+process.env.LIMIT || 55) * 1000).unref();
const pg = await b.newPage({viewport: {width: 960, height: 540}}), errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.goto(pathToFileURL(path.resolve(process.argv[2])).href); await pg.waitForFunction('typeof ready!=="undefined"&&ready', null, {timeout: 40000});
await pg.evaluate(() => { document.querySelectorAll('#entry,#trailer').forEach(e => { e.hidden = true; e.style.display = 'none'; }); bootDone = true; Save.set('getin', 0); Career.page('mode'); $('course').value = 1; $('mode').value = 1; settings(); $('race').onclick(); });
await pg.waitForFunction('t>1', null, {timeout: 45000});
const out = await pg.evaluate(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), alive = async () => { dirty = true; for (let i = 0; i < 40 && dirty; i++) await wait(50); return !dirty; };
  const x = R.getContext().getExtension('WEBGL_lose_context'), before = R.info.render.triangles; x.loseContext(); await wait(60); S.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => m.needsUpdate = true); }); dirty = true; await wait(700); const paused = state === 2; x.restoreContext(); await wait(1500);
  const loop = await alive(); if (state === 2) start(); K.KeyW = 1; const s0 = s; await wait(2500); return {paused, loop, moved: +(s - s0).toFixed(1), before, after: R.info.render.triangles, lost: R.getContext().isContextLost()}; });
await pg.screenshot({path: 'shots/recover.jpg', type: 'jpeg', quality: 85});
const ok = out.paused && out.loop && out.moved > 3 && !out.lost && !errs.length;
console.log(ok ? 'PASS' : 'FAIL', JSON.stringify(out), 'errors', errs.length, errs[0] || ''); await Promise.race([b.close(), new Promise(r => setTimeout(r, 3000))]); process.exit(ok ? 0 : 1);
