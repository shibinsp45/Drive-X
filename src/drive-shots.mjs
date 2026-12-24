// node src/drive-shots.mjs <html> <outPrefix> <WxH> : what a first-time driver sees on the road, driven in real time through the real frame loop. TOUCH=1 for a touch screen, PART=first or PART=race for one half
import path from 'node:path'; import os from 'node:os'; import {pathToFileURL} from 'node:url'; import {createRequire} from 'node:module';
const {chromium} = createRequire(path.join(os.homedir(), '.claude/skills/gstack/package.json'))('playwright');
const [,, html, prefix, size = '1366x768'] = process.argv, [width, height] = size.split('x').map(Number), touch = !!process.env.TOUCH;
const b = await chromium.launch({headless: true, channel: 'chromium', args: ['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']});
setTimeout(async () => { console.log('TIME LIMIT reached, closing'); await b.close().catch(() => {}); process.exit(2); }, (+process.env.LIMIT || 58) * 1000).unref();
const pg = await (await b.newContext({viewport: {width, height}, hasTouch: touch})).newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.addInitScript(() => { try { localStorage.driveXPilot = 'Soul'; localStorage.driveXSave = JSON.stringify({film: Date.now(), view: 0}); } catch {} });
await pg.goto(pathToFileURL(path.resolve(html)).href + (touch ? '?frame=1' : ''), {waitUntil: 'commit'}); await pg.waitForFunction('typeof ready!=="undefined"&&ready&&bootDone', null, {timeout: 40000});
await pg.click('#skipFilm'); await pg.waitForTimeout(600); const snap = n => pg.screenshot({path: `${prefix}-${n}.jpg`, type: 'jpeg', quality: 86});
const tip = () => pg.evaluate(() => ($('callout').hidden ? '-' : $('callout').innerText.replace(/\s+/g, ' ') + ($('callout').classList.contains('alert') ? ' (too fast)' : '')) + ' | card: ' + ($('zoneCard').hidden ? '-' : $('zoneCard').innerText.replace(/\s+/g, ' ')) + ' | goal: ' + ($('goalHUD').hidden ? '-' : $('goalHUD').textContent));
const part = process.env.PART || '', keys = () => pg.evaluate(() => { window.on = {gas: 1, steer: 0}; const f = () => { if (state === 1) { const look = 6 + v * .55, want = angle(s + look) - angle(s) - yaw - w * .06; K.KeyW = +(on.gas && v < (on.top || 24)); if (on.steer) { K.KeyD = +(want > .02); K.KeyA = +(want < -.02); } } requestAnimationFrame(f); }; f(); });
const over = async n => { await pg.waitForFunction('state===3', null, {timeout: 12000}); await pg.waitForFunction('Finale.time>3.4', null, {timeout: 9000}); await snap(n + '-finish'); await pg.keyboard.press('x'); await pg.waitForFunction(() => $('menu').open, null, {timeout: 3000}); await pg.waitForTimeout(1100); };
if (part !== 'race') {
await pg.click('#routeTab'); await pg.click('#race'); if (touch) { await pg.waitForTimeout(400); if (await pg.evaluate(() => $('tiltCard').open)) await pg.click('#tiltNo'); } await pg.waitForFunction('state===1&&!waitingRoute', null, {timeout: 45000}); await pg.waitForTimeout(500); console.log('start  ', await tip()); await snap('1-start');
// from here a helper presses the keys, one lesson at a time, through the same key table the real keys use
await keys(); await pg.waitForTimeout(1500); await pg.evaluate(() => { on.steer = 1; }); let last = ''; const seen = [];
for (let n = 0; n < 34; n++) { const now = (await tip()).split(' | ')[0].replace(/ \d+ m/, ''); if (now !== last) { seen.push(now); last = now; if (seen.filter(q => q !== '-').length === 1 && now !== '-') await snap('2-bend'); } await pg.waitForTimeout(350); }
console.log('directions', seen.join('  >  ')); const plain = await pg.evaluate(() => { const q = getComputedStyle($('callout')); return !['coach', 'instruction', 'reverseNote', 'area'].some(n => document.getElementById(n)) && q.backgroundColor === 'rgba(0, 0, 0, 0)' && q.backgroundImage === 'none' && q.borderStyle === 'none' && q.animationName === 'none'; });
console.log(plain ? 'PASS' : 'FAIL', 'directions are bare text, and no other hints exist'); if (!plain) errs.push('hints'); 
await pg.evaluate(() => { const q = Roads.SPANS[courseId].find(q => q.tunnel); s = q.from - 45; w = 0; yaw = 0; v = 22; }); await pg.waitForTimeout(3200); const card = await pg.evaluate(() => $('zoneCard').hidden); console.log(card ? 'PASS' : 'FAIL', 'no name card at the tunnel', await tip()); if (!card) errs.push('card'); await snap('3-tunnel');
await pg.evaluate(() => { s = L - 60; w = 0; yaw = 0; v = 26; }); await over('4'); await snap('4-result'); console.log('result ', await pg.evaluate(() => $('menu').innerText.replace(/\s*\n\s*/g, ' | ')));
}
if (part !== 'first') {
if (part) { await pg.evaluate(() => { Save.set('career:Soul', {stars: [3, 0], on: []}); settings(); }); await keys(); await pg.evaluate(() => { on.steer = 1; }); await pg.click('#routeTab'); await pg.click('#race'); } else await pg.click('#nextLevel'); await pg.waitForFunction('state===1&&!waitingRoute&&courseId===1', null, {timeout: 45000}); console.log('next   ', await tip());
await pg.evaluate(() => { Save.set('career:Soul', {stars: [3, 3], on: ['nitro']}); Career.fit(); on.top = 60; }); await pg.waitForFunction('countdown<=0', null, {timeout: 9000}); await pg.waitForTimeout(4200); console.log('nitro  ', await tip()); await snap('5-race'); await pg.evaluate(() => { K.ShiftLeft = 1; }); await pg.waitForTimeout(700); await snap('6-nitro'); console.log('boost', await pg.evaluate(() => [nitroOn, nitro.toFixed(2), (v * 3.6) | 0]));
await pg.evaluate(() => { K.ShiftLeft = 0; s = L * lapCount - 40; w = 0; yaw = 0; v = 26; }); await over('7'); await snap('7-podium');
await pg.click('#dashBack'); await pg.waitForTimeout(700); await snap('8-back'); }
console.log('errors', errs.length, errs[0] || ''); await Promise.race([b.close(), new Promise(r => setTimeout(r, 3000))]); process.exit(errs.length ? 1 : 0);
