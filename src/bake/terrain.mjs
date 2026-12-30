// Generates one eroded mountain heightmap: uplift + stream-power river erosion, solved coarse-to-fine.
// node terrain.mjs <seed> <out.f32> <reliefMetres> <valleyRadiusMetres> <lakeStretch>
import fs from 'node:fs';
const [,, seedArg, out, reliefArg, valleyArg, stretchArg] = process.argv;
const SIZE = 26000, relief = +reliefArg, valley = +valleyArg, stretch = +stretchArg || 1, t0 = Date.now();
let sd = +seedArg; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 9; i++) rnd();
const tab = new Float32Array(65536).map(rnd);
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let a = x - i, b = y - j; a = a*a*a*(a*(a*6-15)+10); b = b*b*b*(b*(b*6-15)+10);
  const p = (j & 255) << 8, q = ((j+1) & 255) << 8, u = i & 255, w = (i+1) & 255; return (tab[p+u]*(1-a)+tab[p+w]*a)*(1-b)+(tab[q+u]*(1-a)+tab[q+w]*a)*b; };
const fbm = (x, y, o) => { let s = 0, a = .5; for (let k = 0; k < o; k++) { s += a * noise(x, y); x = x*2.03+17.1; y = y*2.03+9.7; a *= .5; } return s; };
let h = null, prevN = 0;
for (const [N, steps] of [[256, 130], [512, 40], [1024, 14]]) {
  const dx = SIZE / N, n2 = N*N, H = new Float32Array(n2), up = new Float32Array(n2), hard = new Float32Array(n2), fixed = new Uint8Array(n2);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j*N+i, x = (i/N-.5)*SIZE, y = (j/N-.5)*SIZE;
    const wx = x + 2600*(fbm(x/5200+3, y/5200, 4)-.47), wy = y + 2600*(fbm(x/5200, y/5200+8, 4)-.47);
    const r = Math.hypot(wx, wy / stretch), edge = Math.min(i, j, N-1-i, N-1-j)*dx, m = Math.min(1, Math.max(0, (r-valley)/2900)), ramp = m*m*(3-2*m);
    const mass = Math.min(1, Math.max(0, (fbm(wx/6100+70, wy/6100+23, 3) - .27) / .36)); up[k] = (.07 + .93*ramp) * (.16 + 1.75*mass*mass) * (.6 + .8*fbm(wx/2300+40, wy/2300+11, 4)) * relief / 62;
    hard[k] = .7 + .75*fbm(x/1700+90, y/1700+31, 4); fixed[k] = r < valley || edge < 120 ? 1 : 0;
    if (fixed[k]) continue;
    if (!h) H[k] = 60*rnd() + 900*(.25+.75*ramp)*fbm(x/2100+5, y/2100, 6);
    else { const u = Math.min(prevN-1.001, i/2), v = Math.min(prevN-1.001, j/2), a = u|0, b = v|0, f = u-a, g = v-b, q = b*prevN+a;
      H[k] = (h[q]*(1-f)+h[q+1]*f)*(1-g)+(h[q+prevN]*(1-f)+h[q+prevN+1]*f)*g + dx*.16*(rnd()-.5) + dx*.5*(fbm(x/dx/7, y/dx/7, 3)-.44); }
  }
  h = H; prevN = N;
  const off = new Int32Array([1,-1,N,-N,N+1,N-1,-N+1,-N-1]), dist = new Float64Array([1,1,1,1,1.41421,1.41421,1.41421,1.41421]).map(v => v*dx);
  const rec = new Int32Array(n2), len = new Float32Array(n2), area = new Float64Array(n2), head = new Int32Array(n2), next = new Int32Array(n2), order = new Int32Array(n2);
  for (let it = 0; it < steps; it++) {
    head.fill(-1);
    for (let k = 0; k < n2; k++) { rec[k] = k; if (fixed[k]) continue; let best = 0; const hk = h[k];
      for (let d = 0; d < 8; d++) { const g = (hk - h[k+off[d]]) / dist[d]; if (g > best) { best = g; rec[k] = k+off[d]; len[k] = dist[d]; } }
      const r = rec[k]; if (r !== k) { next[k] = head[r]; head[r] = k; } }
    let c = 0; for (let k = 0; k < n2; k++) if (rec[k] === k) { let q = c; order[c++] = k; while (q < c) { for (let d = head[order[q++]]; d >= 0; d = next[d]) order[c++] = d; } }
    area.fill(dx*dx); for (let q = n2-1; q >= 0; q--) { const k = order[q]; if (rec[k] !== k) area[rec[k]] += area[k]; }
    for (let q = 0; q < n2; q++) { const k = order[q]; if (fixed[k]) continue; const r = rec[k]; let v = h[k] + up[k];
      if (r !== k) { const F = .24 * hard[k] * Math.pow(area[k], .46) / len[k]; v = (v + F*h[r]) / (1+F); const cap = h[r] + len[k]*(.92 + .9*(hard[k]-1)); if (v > cap) v = cap; }
      h[k] = v; }
    if (it % 9 === 0 || it > steps-4) for (let k = N; k < n2-N; k++) if (!fixed[k]) h[k] += .07*((h[k-1]+h[k+1]+h[k-N]+h[k+N])/4 - h[k]);
  }
}
const N = prevN, n2 = N*N, dx = SIZE/N; for (let k = 0; k < n2; k++) h[k] *= 1.3; let max = 0; for (const v of h) if (v > max) max = v;
const hist = Float32Array.from(h).sort(); console.log('seed', seedArg, 'max', max|0, 'p50', hist[n2>>1]|0, 'p90', hist[n2*.9|0]|0, 'ms', Date.now()-t0);
fs.writeFileSync(out, Buffer.from(h.buffer));
const g = Buffer.alloc(n2); for (let k = N+1; k < n2; k++) { const s = (h[k]-h[k-1] + h[k]-h[k-N]) / dx; g[k] = Math.max(0, Math.min(255, 100 + 95*s + 50*h[k]/max)); }
fs.writeFileSync(out.replace('.f32', '.pgm'), Buffer.concat([Buffer.from(`P5\n${N} ${N}\n255\n`), g]));
