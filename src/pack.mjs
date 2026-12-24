// node src/pack.mjs <car.glb> <out.b64> : packs a car model to a fraction of its size. Every point keeps its place in the order (src/bake.mjs relies on it);
// positions stay within 0.03 mm of the original at the size of the real car. src/unpack.js opens the file again.
import fs from 'node:fs'; import zlib from 'node:zlib'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url)); export const Unpack = new Function(fs.readFileSync(path.join(dir, 'unpack.js'), 'utf8') + ';return Unpack')();
export const glb = d => { const n = d.readUInt32LE(12); return {J: JSON.parse(d.subarray(20, 20 + n)), text: d.subarray(20, 20 + n), bin: d.subarray(28 + n)}; };
export function pack(file, metres = 4.7) {
  const {J, bin} = glb(file), text = Buffer.from(JSON.stringify(J)), list = Unpack.plan(J), low = [], high = [], steps = [], B = bin.buffer, b0 = bin.byteOffset;
  // how large one unit of each mesh ends up, to know how fine its steps must be
  const mul = (a, b) => { const o = Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
  const local = n => { if (n.matrix) return n.matrix; const [x, y, z, w] = n.rotation || [0, 0, 0, 1], s = n.scale || [1, 1, 1], t = n.translation || [0, 0, 0]; return [(1 - 2 * (y * y + z * z)) * s[0], 2 * (x * y + z * w) * s[0], 2 * (x * z - y * w) * s[0], 0, 2 * (x * y - z * w) * s[1], (1 - 2 * (x * x + z * z)) * s[1], 2 * (y * z + x * w) * s[1], 0, 2 * (x * z + y * w) * s[2], 2 * (y * z - x * w) * s[2], (1 - 2 * (x * x + y * y)) * s[2], 0, ...t, 1]; };
  const size = {}, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; const walk = (i, m) => { const n = J.nodes[i], w = mul(m, local(n)); if (n.mesh != null) for (const q of J.meshes[n.mesh].primitives) { const id = q.attributes.POSITION, a = J.accessors[id]; size[id] = Math.max(size[id] || 0, Math.hypot(w[0], w[1], w[2]), Math.hypot(w[4], w[5], w[6]), Math.hypot(w[8], w[9], w[10])); for (let c = 0; c < 8; c++) { const p = [0, 1, 2].map(k => (c >> k & 1 ? a.max : a.min)[k]); for (let r = 0; r < 3; r++) { const v = w[r] * p[0] + w[4 + r] * p[1] + w[8 + r] * p[2] + w[12 + r]; lo[r] = Math.min(lo[r], v); hi[r] = Math.max(hi[r], v); } } } (n.children || []).forEach(k => walk(k, w)); };
  J.scenes[J.scene || 0].nodes.forEach(i => walk(i, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])); const unit = metres / Math.max(...hi.map((h, i) => h - lo[i]));
  const put = values => { let v = 0; for (const x of values) { let e = (x - v) & 65535; if (e > 32767) e -= 65536; v = x; const z = (e << 1 ^ e >> 31) & 65535; low.push(z & 255); high.push(z >> 8); } };
  const fold = (x, y, z, top) => { const l = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= l; y /= l; if (z < 0) { const a = (1 - Math.abs(y)) * (x < 0 ? -1 : 1); y = (1 - Math.abs(x)) * (y < 0 ? -1 : 1); x = a; } return [Math.round((x + 1) * top / 2), Math.round((y + 1) * top / 2)]; };
  for (const kind of ['index', 'place', 'normal', 'tangent', 'plain']) for (const q of list) { if (q.kind !== kind) continue; const raw = B.slice(b0 + q.at, b0 + q.at + q.count * q.n * 4);
    if (kind === 'index') { const f = new Uint32Array(raw); if (f.some(x => x > 65535)) throw Error('a part has more than 65536 points'); put(f); continue; }
    const f = new Float32Array(raw), col = c => Array.from({length: q.count}, (_, i) => f[i * q.n + c]);
    if (kind === 'normal') { const o = col(0).map((x, i) => fold(x, f[i * 3 + 1], f[i * 3 + 2], 4095)); put(o.map(a => a[0])); put(o.map(a => a[1])); continue; }
    if (kind === 'tangent') { const o = col(0).map((x, i) => fold(x, f[i * 4 + 1], f[i * 4 + 2], 1023)); put(o.map(a => a[0])); put(o.map(a => a[1])); put(col(3).map(w => w > 0 ? 1 : 0)); continue; }
    for (let c = 0; c < q.n; c++) { const v = col(c); let a = Infinity, z = -Infinity; for (const x of v) { a = Math.min(a, x); z = Math.max(z, x); } const fine = kind === 'place' ? 6e-5 / unit / (size[q.i] || 1) : 1 / 16384, step = Math.fround(Math.max((z - a) / 65535, fine)); steps.push(a, step); put(v.map(x => Math.min(65535, Math.round((x - Math.fround(a)) / step)))); } }
  const images = Buffer.concat((J.images || []).map(i => { const v = J.bufferViews[i.bufferView]; return bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength); }));
  const whole = Buffer.concat([Buffer.from(new Uint32Array([text.length, J.buffers[0].byteLength, steps.length, low.length, images.length]).buffer), text, Buffer.from(new Float32Array(steps).buffer), Buffer.from(low), Buffer.from(high), images]);
  const size4 = Buffer.alloc(4); size4.writeUInt32LE(whole.length); return Buffer.concat([size4, zlib.deflateRawSync(whole, {level: 9, memLevel: 9})]);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const src = process.argv[2], file = src.endsWith('.b64') ? Buffer.from(fs.readFileSync(src, 'utf8'), 'base64') : fs.readFileSync(src), out = pack(file), back = Buffer.from(await Unpack.model(new Uint8Array(out)));
  // check: same points in the same order, and how far anything moved
  const a = glb(file), b = glb(back), worst = {}; for (const q of Unpack.plan(a.J)) { const get = x => { const r = x.bin.buffer.slice(x.bin.byteOffset + q.at, x.bin.byteOffset + q.at + q.count * q.n * 4); return q.kind === 'index' ? new Uint32Array(r) : new Float32Array(r); }, x = get(a), y = get(b); for (let i = 0; i < x.length; i++) worst[q.kind] = Math.max(worst[q.kind] || 0, Math.abs(x[i] - y[i])); }
  const slow = Buffer.from(Unpack.inflate(new Uint8Array(out.subarray(4)), out.readUInt32LE(0))), quick = zlib.inflateRawSync(out.subarray(4)); if (!slow.equals(quick)) throw Error('the built-in unpacker disagrees');
  for (const im of a.J.images || []) { const v = a.J.bufferViews[im.bufferView], s = v.byteOffset || 0; if (!a.bin.subarray(s, s + v.byteLength).equals(b.bin.subarray(s, s + v.byteLength))) throw Error('a picture changed'); }
  fs.writeFileSync(process.argv[3], out.toString('base64')); console.log(path.basename(src), file.length, '->', out.length, 'bytes; largest change', JSON.stringify(worst));
}
