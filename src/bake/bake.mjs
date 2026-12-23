// node bake.mjs <course> <width> <height> <samples> <out.jpg> [quality]
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import {fileURLToPath} from 'node:url'; import {createRequire} from 'node:module';
const dir = path.dirname(fileURLToPath(import.meta.url));
const {chromium} = createRequire(path.join(os.homedir(), '.claude/skills/gstack/package.json'))('playwright');
const [,, id, W, H, SS, out, Q = 90] = process.argv;
const unit = v => { const l = Math.hypot(...v); return v.map(x => x/l); };
const day = unit([32, 31, -32]), low = unit([32, 9.5, -32]);
export const MOODS = [
 {sunDir: day, sunCol: [1.0,.93,.80], skyTop: [.075,.20,.50], skyMid: [.20,.42,.78], skyLow: [.60,.74,.88], hazeCol: [.50,.63,.78], hazeSun: [.86,.82,.74], cloudShade: [.36,.43,.55], eye: [0,48,0],
  cover: .43, cloudSeed: 3.1, hazeLen: 46000, snowLine: 1150, treeLine: 760, exposure: .95, dusk: 0, cirrus: .5, mist: .26},
 {sunDir: day, sunCol: [1.0,.955,.87], skyTop: [.050,.165,.47], skyMid: [.155,.37,.76], skyLow: [.52,.70,.88], hazeCol: [.42,.57,.76], hazeSun: [.76,.78,.78], cloudShade: [.33,.41,.55], eye: [0,60,0],
  cover: .52, cloudSeed: 11.7, hazeLen: 52000, snowLine: 1080, treeLine: 850, exposure: .93, dusk: 0, cirrus: .35, mist: .16},
 {sunDir: low, sunCol: [1.45,.70,.30], skyTop: [.085,.115,.30], skyMid: [.30,.23,.38], skyLow: [.80,.38,.24], hazeCol: [.36,.25,.33], hazeSun: [1.10,.48,.19], cloudShade: [.27,.20,.30], eye: [0,40,0],
  cover: .44, cloudSeed: 23.4, hazeLen: 26000, snowLine: 1180, treeLine: 700, exposure: .88, dusk: 1, cirrus: .85, mist: .42},
 // Summit Pass: big snow peaks close by, clear cold air, cloud sitting in the valleys
 {sunDir: day, sunCol: [1.0,.95,.86], skyTop: [.035,.125,.40], skyMid: [.13,.34,.74], skyLow: [.56,.73,.90], hazeCol: [.46,.61,.80], hazeSun: [.86,.86,.84], cloudShade: [.38,.46,.60], eye: [0,150,0],
  cover: .47, cloudSeed: 41.3, hazeLen: 60000, snowLine: 640, treeLine: 520, exposure: .94, dusk: 0, cirrus: .62, mist: .34},
];
const b = await chromium.launch({headless: true, channel: 'chromium', args: ['--use-angle='+(process.env.ANGLE||'vulkan'),'--enable-gpu','--ignore-gpu-blocklist']});
const pg = await b.newPage(); pg.on('console', m => console.log(m.text())); pg.on('pageerror', e => console.log('ERR', e.message));
const t0 = Date.now();
const jpg = await pg.evaluate(async ({src, h64, mood, W, H, Q, crop}) => {
  const TW = 128, TH = 64, cv = document.createElement('canvas'); cv.width = TW; cv.height = TH;
  const gl = cv.getContext('webgl2', {preserveDrawingBuffer: true, powerPreference: 'high-performance'}); gl.getExtension('OES_texture_float_linear');
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(q*2.-1.,0,1);}')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, src));
  const lt=performance.now();gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); gl.useProgram(p);console.log(gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),'compile ms',performance.now()-lt|0);
  const raw = Uint8Array.from(atob(h64), c => c.charCodeAt(0)), hm = new Float32Array(raw.buffer);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, 1024, 1024, 0, gl.RED, gl.FLOAT, hm);
  for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR],[gl.TEXTURE_MAG_FILTER, gl.LINEAR],[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v);
  const U = n => gl.getUniformLocation(p, n); for (const k in mood) Array.isArray(mood[k]) ? gl.uniform3fv(U(k), mood[k]) : gl.uniform1f(U(k), mood[k]);
  gl.uniform1f(U('spin'), 0); gl.uniform2f(U('full'), W, H); gl.viewport(0, 0, TW, TH);
  const res = document.createElement('canvas'); const [X0, Y0, CW, CH] = crop.length ? crop : [0, 0, W, H]; res.width = CW; res.height = CH; const cx = res.getContext('2d'), buf = new Uint8Array(4), org = U('tileOrigin'); let worst = 0;
  for (let y = Y0; y < Y0+CH; y += TH) for (let x = X0; x < X0+CW; x += TW) { const a = performance.now(); gl.uniform2f(org, x, y); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, buf); cx.drawImage(cv, x - X0, CH - (y - Y0) - TH); worst = Math.max(worst, performance.now() - a); if (gl.isContextLost()) throw Error('context lost at tile ' + x + ',' + y); }
  console.log('slowest tile ms', worst | 0); return res.toDataURL('image/jpeg', Q / 100).split(',')[1];
}, {src: fs.readFileSync(path.join(dir, 'backdrop.frag'), 'utf8').replaceAll('SAMPLES', SS), h64: fs.readFileSync(path.join(dir, `h${id}.f32`)).toString('base64'), mood: MOODS[id], W: +W, H: +H, Q: +Q, crop: (process.env.CROP||'').split(',').filter(Boolean).map(Number)});
fs.writeFileSync(out, Buffer.from(jpg, 'base64')); console.log(out, (jpg.length*.75/1e6).toFixed(2), 'MB in', Date.now()-t0, 'ms'); await b.close();
