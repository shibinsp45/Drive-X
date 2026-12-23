// Rebuilds the game from src/game.html, the code modules and src/blobs.
//   node src/build.mjs [file]      one file that runs with a double click (default: drive-x/Drive X.html)
//   node src/build.mjs --site dir  the same game as a website: index.html, home-screen icons and manifest
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url)), read = f => fs.readFileSync(path.join(dir, f), 'utf8');
export const MODULES = [['ROADS','roads.js'],['SCENERY','scenery.js'],['STRUCTURES','structures.js'],['COCKPIT','cockpit.js'],['CARS','cars.js'],['RACE','race.js'],['CAREER','career.js'],['RACECSS','race.css'],['CAREERCSS','career.css']];
export function assemble() {
  let s = read('game.html').replace('<!--@@ENTRY@@-->', () => read('entry.html'));
  for (const [tag, file] of MODULES) { const mark = `/*@@${tag}@@*/`; if (!s.includes(mark)) throw Error('no place for ' + file); s = s.replace(mark, () => read(file)); }
  return s;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const site = process.argv[2] === '--site' && path.resolve(process.argv[3] || path.join(dir, '..', 'site'));
  const out = site ? path.join(site, 'index.html') : process.argv[2] || path.join(dir, '..', 'drive-x', 'Drive X.html');
  const s = assemble().replace(/@@BLOB_([\w-]+)@@/g, (_, id) => read(`blobs/${id}.b64`).trim());
  if (site) { fs.mkdirSync(site, {recursive: true}); for (const f of fs.readdirSync(path.join(dir, 'site'))) fs.copyFileSync(path.join(dir, 'site', f), path.join(site, f)); }
  fs.writeFileSync(out, s); console.log('built', out, s.length);
}
