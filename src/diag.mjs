// node src/diag.mjs <html> <course> [js run after world()] : times every stage of loading a course and reports a lost graphics context
import path from 'node:path'; import os from 'node:os'; import {pathToFileURL} from 'node:url'; import {createRequire} from 'node:module';
const {chromium} = createRequire(path.join(os.homedir(), '.claude/skills/gstack/package.json'))('playwright');
const [,, html, course, tweak = ''] = process.argv;
const b = await chromium.launch({headless: true, channel: 'chromium', args: ['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--mute-audio','--enable-logging=stderr','--log-level=1'], logger: {isEnabled: n => n === 'browser', log: (n, s, m) => { if (/gpu|context|d3d|device|watchdog/i.test(m) && !/registration_request|DEPRECATED/.test(m)) console.log('  [browser]', String(m).slice(0, 260)); }}});
setTimeout(async () => { console.log('TIME LIMIT reached, closing'); await b.close().catch(() => {}); process.exit(2); }, (+process.env.LIMIT || 55) * 1000).unref();
const pg = await b.newPage({viewport: {width: 1280, height: 720}}), t0 = Date.now();
pg.on('console', m => /Lost|Restored|STAGE/.test(m.text()) && console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', m.text().slice(0, 200)));
pg.on('pageerror', e => console.log('  pageerror', e.message.slice(0, 120)));
// COLD=1: make every shader unique to this run, so the driver has nothing cached, exactly like a player's first launch
if (process.env.COLD) await pg.addInitScript(k => { const P = WebGL2RenderingContext.prototype, f = P.shaderSource; P.shaderSource = function (sh, src) { const frag = this.getShaderParameter(sh, this.SHADER_TYPE) === this.FRAGMENT_SHADER, i = src.lastIndexOf('}'); if (!frag || src.includes('pc_fragColor')) src = src.slice(0, i) + (frag ? 'pc_fragColor.rgb*=' : 'gl_Position*=') + k + ';}' + src.slice(i + 1); return f.call(this, sh, src); }; }, (1 + Math.random() * 1e-4).toFixed(9));
await pg.goto(pathToFileURL(path.resolve(html)).href); await pg.waitForFunction('typeof ready!=="undefined"&&ready', null, {timeout: 45000});
for (const one of course.split(',')) { console.log('--- course', one); await pg.evaluate(async ([c, tweak]) => {
  document.querySelectorAll('#entry,#trailer,#shop,#curtain').forEach(e => e.style.display = 'none');
  const gl = R.getContext(), px = new Uint8Array(4), log = (n, a) => console.log('STAGE', n, (performance.now() - a | 0) + ' ms', gl.isContextLost() ? '*** LOST' : '', 'programs', R.info.programs.length);
  const flush = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  let a = performance.now(); flush(); log('drain garage', a);
  a = performance.now(); world(c); log('world() script', a); a = performance.now(); flush(); log('world() gpu', a);
  if (tweak) { (0, eval)(tweak); }
  garage = false; state = 0; view = 0; s = 1000 % L; w = 0; yaw = 0; camAngle = angle(s); dirty = true;
  // draw one object group at a time so the group that stalls the card shows itself
  const objs = []; S.traverse(o => { if (o.isMesh && o.visible) objs.push(o); });
  const groups = new Map(); for (const o of objs) { const m = [].concat(o.material)[0], k = (m.isShaderMaterial ? 'shader:' + (m.uniforms.leaf ? 'forest' : m.uniforms.ripples ? 'lake' : m.uniforms.land ? 'land' : 'sky/other') : 'std') + (o.isInstancedMesh ? ':inst' : ''); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(o); }
  for (const o of objs) o.layers.disableAll();
  const cam = typeof C !== 'undefined' && C.isCamera ? C : null;
  for (const [k, list] of groups) { for (const o of list) o.layers.enable(0); a = performance.now(); render(); flush(); log('first draw + ' + k + ' x' + list.length, a); if (gl.isContextLost()) return; }
  for (let i = 0; i < 3; i++) { a = performance.now(); dirty = true; render(); flush(); log('full frame', a); }
  const mem = R.info.memory; console.log('STAGE memory', JSON.stringify(mem), gl.isContextLost() ? '*** LOST' : ''); for (let i = 0; i < 6; i++) { dirty = true; await new Promise(r => requestAnimationFrame(r)); } log('after 6 live frames', performance.now());
}, [+one, tweak]).catch(e => console.log('evaluate failed', e.message.slice(0, 200))); }
await pg.waitForTimeout(800); await b.close();
