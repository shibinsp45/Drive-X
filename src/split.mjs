// Splits "Drive X.html" into an editable game.html plus one file per large embedded blob.
import fs from 'node:fs';
const [,, inp, outDir] = process.argv;
const b = fs.readFileSync(inp);
const ok = new Uint8Array(256);
for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=') ok[c.charCodeAt(0)] = 1;
const parts = []; let n = 0, last = 0, i = 0;
while (i < b.length) {
  if (!ok[b[i]]) { i++; continue; }
  let j = i; while (j < b.length && ok[b[j]]) j++;
  if (j - i >= 4000) {
    const id = String(n++).padStart(3, '0');
    fs.writeFileSync(`${outDir}/blobs/${id}.b64`, b.subarray(i, j));
    parts.push(b.subarray(last, i), Buffer.from(`@@BLOB_${id}@@`)); last = j;
  }
  i = j;
}
parts.push(b.subarray(last));
fs.writeFileSync(`${outDir}/game.html`, Buffer.concat(parts));
console.log('blobs', n);
