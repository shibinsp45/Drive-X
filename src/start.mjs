// node src/start.mjs <html> <outPrefix> <WxH> : a first visit from the wheel loader to the dashboard, then the same player coming back. TOUCH=1 for a touch screen, PART=first or PART=back for one half
import path from 'node:path'; import os from 'node:os'; import {pathToFileURL} from 'node:url'; import {createRequire} from 'node:module';
const {chromium} = createRequire(path.join(os.homedir(), '.claude/skills/gstack/package.json'))('playwright');
const [,, html, prefix, size = '1366x768'] = process.argv, [width, height] = size.split('x').map(Number), touch = !!process.env.TOUCH;
const b = await chromium.launch({headless: true, channel: 'chromium', args: ['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']});
setTimeout(async () => { console.log('TIME LIMIT reached, closing'); await b.close().catch(() => {}); process.exit(2); }, (+process.env.LIMIT || 75) * 1000).unref();
const ctx = await b.newContext({viewport: {width, height}, hasTouch: touch}), pg = await ctx.newPage(), errs = [], url = pathToFileURL(path.resolve(html)).href + (touch ? '?frame=1' : '');
pg.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); pg.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 300)));
const snap = n => pg.screenshot({path: `${prefix}-${n}.jpg`, type: 'jpeg', quality: 86}); let bad = 0, t0;
const check = (name, ok, more = '') => { if (!ok) bad++; console.log(ok ? 'PASS' : 'FAIL', name, more); }, seen = id => pg.evaluate(i => { const e = document.getElementById(i); return !!e && !e.hidden && e.getClientRects().length > 0; }, id);
const open = async () => { t0 = Date.now(); await pg.goto(url, {waitUntil: 'commit'}); await pg.waitForFunction(() => !!document.getElementById('odoStrip')?.children.length); };
const load = async () => { for (let n = 0; ; n++) { if (await pg.evaluate('typeof bootDone!=="undefined"&&bootDone')) { console.log('loaded after', ((Date.now() - t0) / 1000).toFixed(1), 's'); return; } if (errs.length || n > 250) { console.log('NOT LOADED', errs.join('\n')); await snap('error'); await Promise.race([b.close(), new Promise(r => setTimeout(r, 3000))]); process.exit(1); } await pg.waitForTimeout(100); } };
const part = process.env.PART || '';
if (part !== 'back') {
await open(); await pg.waitForTimeout(1300); check('the logo comes first', await seen('titleCard')); await snap('1-logo'); await load(); if (touch) { await pg.waitForSelector('#tips', {state: 'visible'}); await pg.waitForTimeout(500); await snap('2-tips'); await pg.tap('#tipsGo'); }
await pg.waitForSelector('#trailer', {state: 'visible'}); await pg.waitForFunction(() => document.getElementById('trailer').currentTime > .8, null, {timeout: 9000}); await snap('2-film'); console.log('film', await pg.evaluate(() => [$('trailer').dataset.size, $('trailer').videoWidth, $('trailer').videoHeight, $('trailer').duration.toFixed(1) + ' s'].join())); await pg.waitForTimeout(3500); await snap('2-film2'); await pg.evaluate(() => { const f = $('trailer'); f.currentTime = f.duration - 2.5; });
await pg.waitForSelector('#pilotForm', {state: 'visible', timeout: 25000}); check('film, then the controls', !(await seen('trailer')) && !(await seen('boot'))); await pg.waitForTimeout(500);
const list = () => pg.evaluate(() => $('keyList').outerHTML + document.getAnimations().filter(a => $('keyList').contains(a.effect.target)).length), was = await list(); await pg.keyboard.press('a'); await pg.waitForTimeout(500); await snap('4-controls');
check('controls come first, are listed and stay still', await pg.evaluate(() => formStep === 1 && $('keyList').children.length) >= (touch ? 4 : 8) && await list() === was && was.endsWith('0')); await pg.click('#enterGarage'); await pg.waitForTimeout(250); await snap('5-name');
await pg.click('#enterGarage'); check('empty name stays on step 2', await pg.evaluate('formStep') === 2);
await pg.fill('#driverName', 'Soul'); await pg.click('#enterGarage'); await pg.waitForTimeout(250); check('step 3 is the plate', await pg.evaluate('formStep') === 3);
await pg.click('#plateName'); await pg.click('#plateStyles button:text-is("INDIA")'); await pg.waitForTimeout(150); await snap('6-plate'); check('the plate can be skipped', await seen('skipSteps')); await pg.click('#enterGarage'); await pg.waitForTimeout(1300); await snap('7-garage');
check('dashboard open', !(await seen('entry')) && await seen('shop'));
for (const [sel, n] of [['#routeTab', '8-levels'], ['#homeTab', '9-home'], ['.world[aria-pressed=true]', '9-road'], ['#pickTabs button:nth-child(2)', '9-race'], ['#garageTab', '10-garage'], ['#paintBtn', '10-paint']]) { await pg.click(sel); await pg.waitForTimeout(450); await snap(n); }
await pg.click('#garageTab'); await pg.click('#next'); await pg.waitForTimeout(700); await pg.click('#setOpen'); await pg.click('#setHelp'); await pg.waitForTimeout(200); await snap('11-help'); await pg.click('#dismiss');
}
if (part !== 'first') {
// the same player again (PART=back starts from what a first visit leaves on the device)
if (part === 'back') await ctx.addInitScript(() => { try { if (!localStorage.driveXPilot) { localStorage.driveXPilot = 'Soul'; localStorage.driveXPlate = 'SOUL'; localStorage.driveXSave = JSON.stringify({film: Date.now(), car: 1, plate: 'india'}); } } catch {} });
await open(); await load(); await pg.waitForFunction(() => $('entry').hidden, null, {timeout: 6000}); check('coming back the same day: no film, straight to the dashboard', !(await seen('trailer')) && !(await seen('tips'))); await pg.waitForTimeout(700); await snap('12-back');
const kept = await pg.evaluate(() => ({name: playerName, car: choice, plate: $('tag').value, style: Save.get('plate'), entry: $('entry').hidden})); check('name, car, plate kept', kept.name === 'Soul' && kept.car === 1 && kept.plate === 'SOUL' && kept.style === 'india' && kept.entry, JSON.stringify(kept));
await pg.evaluate(() => Save.set('film', Date.now() - 864e5)); await open(); await load(); if (touch) { await pg.waitForSelector('#tips', {state: 'visible'}); await pg.tap('#tipsGo'); } await pg.waitForSelector('#trailer', {state: 'visible', timeout: 25000}).catch(() => {}); check('the next day the film plays again', await seen('trailer')); await pg.keyboard.press('Escape'); await pg.waitForTimeout(600); check('Escape skips it', !(await seen('trailer'))); await pg.waitForFunction(() => $('entry').hidden && !$('shop').inert, null, {timeout: 12000}).catch(() => {}); check('and the dashboard opens, as soon as the cars are there', !(await seen('entry')));
}
console.log(bad ? bad + ' FAILED' : 'all passed', '| errors', errs.length, errs.slice(0, 4).join('\n')); await Promise.race([b.close(), new Promise(r => setTimeout(r, 3000))]); process.exit(bad || errs.length ? 1 : 0);
