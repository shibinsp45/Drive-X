// node src/listen.mjs <game.html> <outPrefix>   Records the game's own engine sound for each car through a fixed drive: idle, three gears, lift, cruise.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import {pathToFileURL} from 'node:url'; import {createRequire} from 'node:module';
const {chromium} = createRequire(path.join(os.homedir(), '.claude/skills/gstack/package.json'))('playwright');
const [,, html, out] = process.argv, SECONDS = 15, RATE = 44100;
const b = await chromium.launch({headless: true, channel: 'chromium', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio']});
setTimeout(async () => { console.log('TIME LIMIT reached, closing'); await b.close().catch(() => {}); process.exit(2); }, 100000).unref();
const pg = await b.newPage({viewport: {width: 640, height: 360}}); const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.goto(pathToFileURL(path.resolve(html)).href);
for (let up = false; !up;) { if (errs.length) { console.log(errs.join('\n')); await Promise.race([b.close(), new Promise(r => setTimeout(r, 3000))]); process.exit(1); } up = await pg.evaluate('(()=>{try{return !!ready}catch{return false}})()'); await new Promise(r => setTimeout(r, 200)); }
for (const c of [0, 1]) {
  const data = await pg.evaluate(async ([c, SECONDS, RATE]) => {
    choice = c; state = 0; garage = false; view = 0; s = 40; w = 0; v = 0; muted = false; shift = 0; portalAt = 0; playerLoops.length = passers.length = harmonics.length = 0;
    const off = new OfflineAudioContext(2, SECONDS * RATE, RATE), keep = window.AudioContext; window.AudioContext = function () { return off; };
    initSound(); window.AudioContext = keep; await enginesIn;
    const top = c === 0 ? 8850 : 7050, revs = [];
    const drive = q => {
      if (q < 1.5) return [950, 0]; if (q < 4) return [950 + (top - 950) * ((q - 1.5) / 2.5) ** .8, 1];
      if (q < 6) return [top * (.62 + .38 * (q - 4) / 2), 1]; if (q < 8.5) return [top * (.72 + .28 * (q - 6) / 2.5), 1];
      if (q < 11) return [top - (top - 2300) * (q - 8.5) / 2.5, 0]; return [2300 + 1500 * (q - 11) / 4, .5];
    };
    let real = 950;
    const step = q => { const [r, g] = drive(q); real += (r - real) * .16; rpm = real; K = g ? {KeyW: true} : {}; if (Math.abs(q - 4) < .009 || Math.abs(q - 6) < .009) shift = q + .09; v = q < 1.5 ? 0 : Math.min(60, (q - 1.5) * 8); sound(); revs.push([+q.toFixed(3), Math.round(real)]); };
    step(0); const DT = 1 / 60; let n = 1;
    const next = () => { const q = n++ * DT; if (q < SECONDS - .02) off.suspend(q).then(() => { step(off.currentTime); next(); off.resume(); }); };
    next(); const buf = await off.startRendering(); audio = undefined;
    const l = buf.getChannelData(0), r = buf.getChannelData(1), pcm = new Int16Array(l.length); for (let i = 0; i < l.length; i++) pcm[i] = Math.max(-1, Math.min(1, (l[i] + r[i]) / 2)) * 32767;
    let str = ''; const u = new Uint8Array(pcm.buffer); for (let i = 0; i < u.length; i += 32768) str += String.fromCharCode(...u.subarray(i, i + 32768)); return {pcm: btoa(str), revs: revs.filter((_, i) => i % 30 === 0)};
  }, [c, SECONDS, RATE]);
  const pcm = Buffer.from(data.pcm, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  fs.writeFileSync(`${out}-${c}.wav`, Buffer.concat([h, pcm]));
  // loudness every half second, the biggest single-sample jump against its surroundings, and clipping
  const x = new Int16Array(pcm.buffer, pcm.byteOffset, pcm.length >> 1), lev = []; let clip = 0, worst = 0, at = 0;
  for (let t = 0; t < SECONDS * 2; t++) { let e = 0; for (let i = 0; i < RATE / 2; i++) { const q = x[t * RATE / 2 + i] / 32768; e += q * q; if (Math.abs(q) > .985) clip++; } lev.push((10 * Math.log10(e / (RATE / 2) + 1e-9)).toFixed(0)); }
  let slow = 1; for (let i = 1; i < x.length; i++) { const d = Math.abs(x[i] - x[i - 1]); slow += (d - slow) * .0007; if (i > 9000 && d / (slow + 60) > worst) { worst = d / (slow + 60); at = i / RATE; } }
  console.log(['911 GT3', 'BMW M5'][c], '| dB each half second', lev.join(' '), '| clipped', clip, '| sharpest step', worst.toFixed(1) + 'x at', at.toFixed(2) + 's'); console.log('   revs', data.revs.map(q => q[1]).join(' '));
}
console.log('errors', errs.length, errs.join(' ')); await b.close();
