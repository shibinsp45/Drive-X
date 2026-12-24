// node src/load-test.mjs <siteFolder> [mbps] [cpu] [back] : opens the website build on an emulated phone with a mobile-data speed and a slower processor and tells when each screen appears.
// "back" opens it a second time with everything already in the phone's cache.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import zlib from 'node:zlib'; import {createRequire} from 'node:module';
const {chromium} = createRequire(path.join(os.homedir(), '.claude/skills/gstack/package.json'))('playwright');
const [,, folder, mbps = '9', cpu = '4', back] = process.argv, site = path.resolve(folder), TYPE = {html: 'text/html; charset=utf-8', js: 'text/javascript', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', mp4: 'video/mp4', webmanifest: 'application/manifest+json'};
const packed = new Map; let bytes = 0, list = [];
const srv = http.createServer((q, r) => {
  const n = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html', f = path.join(site, n); if (!f.startsWith(site) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  const ext = n.split('.').pop(), h = {'content-type': TYPE[ext] || 'application/octet-stream', 'cache-control': n.startsWith('assets/') ? 'public, max-age=31536000, immutable' : 'public, max-age=0, must-revalidate', etag: '"' + fs.statSync(f).size + '"', 'accept-ranges': 'bytes'};
  if (q.headers['if-none-match'] === h.etag) { r.writeHead(304, h); r.end(); return; }
  const m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''); let d;
  if (m) { d = fs.readFileSync(f); const a = +m[1], z = Math.min(d.length - 1, m[2] ? +m[2] : d.length - 1); h['content-range'] = `bytes ${a}-${z}/${d.length}`; d = d.subarray(a, z + 1); }
  else if (/html|js|json|svg|webmanifest/.test(ext)) { if (!packed.has(f)) packed.set(f, zlib.brotliCompressSync(fs.readFileSync(f), {params: {[zlib.constants.BROTLI_PARAM_QUALITY]: 5}})); d = packed.get(f); h['content-encoding'] = 'br'; } else d = fs.readFileSync(f);
  h['content-length'] = d.length; r.writeHead(m ? 206 : 200, h); r.end(d); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/`; await fetch(url).then(r => r.arrayBuffer());
const b = await chromium.launch({headless: true, channel: 'chromium', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required']}), LIMIT = +process.env.LIMIT || 90;
setTimeout(async () => { console.log('TIME LIMIT reached, closing'); await b.close().catch(() => {}); process.exit(2); }, LIMIT * 1000).unref();
const ctx = await b.newContext({viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true, deviceScaleFactor: 2});
await ctx.addInitScript(() => { const seen = {}, t = performance.now.bind(performance), mark = k => { if (!(k in seen)) { seen[k] = Date.now(); } }; window.__seen = seen; new PerformanceObserver(l => l.getEntries().forEach(e => seen.longest = Math.max(seen.longest || 0, e.duration))).observe({entryTypes: ['longtask']});
  const look = () => { const $ = i => document.getElementById(i), on = i => { const e = $(i); return !!e && !e.hidden && e.getClientRects().length > 0; }; if ($('boot')) mark('wheel'); if (on('tips')) { mark('tips'); $('tipsGo').click(); } if ($('pilotForm') && typeof completeBoot === 'function') mark('code'); const f = $('trailer'); if (f && !f.hidden && f.currentTime > .05) mark('film'); if (on('pilotForm')) mark('form'); let r = false; try { r = ready; } catch {} if (r) mark('ready'); requestAnimationFrame(look); }; if (location.search.includes('frame')) look(); });
async function visit(pg, name) {
  bytes = 0; list = []; const cdp = await ctx.newCDPSession(pg); await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', {offline: false, latency: 80, downloadThroughput: mbps * 125000, uploadThroughput: 1.5 * 125000}); await cdp.send('Emulation.setCPUThrottlingRate', {rate: +cpu});
  const names = {}; cdp.on('Network.requestWillBeSent', e => names[e.requestId] = e.request.url.split('/').pop().slice(0, 40) || 'index'); cdp.on('Network.loadingFinished', e => { bytes += e.encodedDataLength; list.push([names[e.requestId], Math.round(e.encodedDataLength / 1024)]); });
  const t0 = Date.now(); await pg.goto(url, {waitUntil: 'commit', timeout: 0}); await pg.waitForSelector('iframe', {timeout: 60000}); const f = await (await pg.$('iframe')).contentFrame();
  while (!await f.evaluate(() => 'ready' in (window.__seen || {})).catch(() => false)) await pg.waitForTimeout(200);
  const s = await f.evaluate(() => window.__seen), rel = k => k in s ? ((s[k] - t0) / 1000).toFixed(1) + ' s' : '-'; await pg.waitForTimeout(600);
  console.log(`${name} at ${mbps} Mbit/s, processor ÷${cpu}: wheel ${rel('wheel')}, code ready ${rel('code')}, headphones page ${rel('tips')}, film ${rel('film')}, name form ${rel('form')}, cars ready ${rel('ready')}; longest freeze ${(s.longest / 1000 || 0).toFixed(1)} s; ${(bytes / 1048576).toFixed(1)} MB`);
  if (process.env.LIST) console.log(list.sort((a, b) => b[1] - a[1]).map(q => q.join(' ')).join(' | ')); return f; }
const pg = await ctx.newPage(); pg.on('pageerror', e => console.log('ERR', e.message)); await visit(pg, 'first visit'); if (back) { await pg.goto('about:blank'); await visit(pg, 'second visit'); } await Promise.race([b.close(), new Promise(r => setTimeout(r, 3000))]); process.exit(0);
