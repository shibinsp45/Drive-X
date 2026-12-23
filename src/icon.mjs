// node src/icon.mjs : draws the fluorescent X once and writes every icon size the browser tab and phone home screens need
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import {fileURLToPath} from 'node:url'; import {createRequire} from 'node:module';
const {chromium} = createRequire(path.join(os.homedir(), '.claude/skills/gstack/package.json'))('playwright'), dir = path.dirname(fileURLToPath(import.meta.url));
const X = '<path d="M4 96H34L96 4H66Z"/><path d="M16 4H44L50.670 19.330 33.650 44.590ZM49.330 80.670 66.350 55.410 84 96H56Z"/>';
// size of the X inside the 100 × 100 tile, corner radius
const svg = (x, r) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><radialGradient id="g" cx=".5" cy="1.050" r="1.050"><stop stop-color="#24485a"/><stop offset=".62" stop-color="#0b1826"/><stop offset="1" stop-color="#060c15"/></radialGradient></defs><rect width="100" height="100" rx="${r}" fill="url(#g)"/><g fill="#daff39" transform="translate(${50 - x / 2} ${50 - x / 2}) scale(${x / 100})">${X}</g></svg>`;
const b = await chromium.launch({headless: true}), pg = await b.newPage();
async function png(size, x, r) { await pg.setViewportSize({width: size, height: size}); await pg.setContent(`<style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg(x, r)}`); return pg.screenshot({omitBackground: true}); }
const site = path.join(dir, 'site'), put = (n, d) => fs.writeFileSync(path.join(site, n), d);
put('icon.svg', svg(66, 22)); put('icon-192.png', await png(192, 66, 22)); put('icon-512.png', await png(512, 66, 22)); put('icon-maskable-512.png', await png(512, 52, 0)); put('apple-touch-icon.png', await png(180, 62, 0));
fs.writeFileSync(path.join(dir, 'blobs', 'icon32.b64'), (await png(32, 76, 20)).toString('base64')); fs.writeFileSync(path.join(dir, 'blobs', 'iconsvg.b64'), Buffer.from(svg(74, 20)).toString('base64'));
await b.close(); for (const f of fs.readdirSync(site)) console.log(f, fs.statSync(path.join(site, f)).size);
