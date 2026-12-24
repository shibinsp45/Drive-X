// node src/lite.mjs : makes the lighter pictures and film that the website sends to phones (src/lite). Needs ffmpeg. Run it again after changing one of those blobs.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import {execFileSync} from 'node:child_process'; import {fileURLToPath} from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url)), out = path.join(dir, 'lite'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lite-')); fs.mkdirSync(out, {recursive: true}); let was = 0, is = 0;
const WEBP = q => ['-c:v', 'libwebp', '-quality', String(q), '-compression_level', '6', '-preset', 'picture'];
const JOBS = {'003': ['mp4', '-an', '-vf', 'scale=960:540:flags=lanczos', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '29', '-maxrate', '1500k', '-bufsize', '3000k', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'], '002': ['webp', '-vf', 'scale=960:-1', ...WEBP(74)],
  '007': ['webp', ...WEBP(74)], '008': ['webp', ...WEBP(84)], '009': ['webp', ...WEBP(76)], '010': ['webp', ...WEBP(72)], '011': ['webp', ...WEBP(74)], '012': ['webp', ...WEBP(80)], '013': ['webp', ...WEBP(84)], '014': ['webp', ...WEBP(80)], '015': ['webp', ...WEBP(84)],
  '023': ['webp', ...WEBP(88)], '024': ['webp', ...WEBP(88)], '025': ['webp', ...WEBP(88)]};
for (const i of [0, 1, 2, 3]) JOBS['pano' + i] = ['webp', '-vf', 'scale=4096:640:flags=lanczos', ...WEBP(82)];
for (const [id, [ext, ...args]] of Object.entries(JOBS)) { const src = path.join(tmp, id), to = path.join(out, id + '.' + ext), d = Buffer.from(fs.readFileSync(path.join(dir, 'blobs', id + '.b64'), 'utf8'), 'base64'); fs.writeFileSync(src, d); execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, ...args, to]); const n = fs.statSync(to).size; was += d.length; is += n; console.log(id, Math.round(d.length / 1024), '->', Math.round(n / 1024), 'KB'); }
fs.rmSync(tmp, {recursive: true}); console.log('together', (was / 1048576).toFixed(1), '->', (is / 1048576).toFixed(1), 'MB');
