// Rebuilds the game from src/game.html, the code modules and src/blobs.
//   node src/build.mjs [file]      one file that runs with a double click (default: drive-x/Drive X.html)
//   node src/build.mjs --site dir  the same game as a website: a small index.html, and everything else in assets/, fetched when it is needed
import crypto from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url)), read = f => fs.readFileSync(path.join(dir, f), 'utf8');
export const MODULES = [['FILES','files.js'],['ROADS','roads.js'],['UNPACK','unpack.js'],['TILT','tilt.js'],['THUMB','thumb.js'],['DRIFT','drift.js'],['FINALE','finale.js'],['MUSIC','music.js'],['ROUND','round.js'],['SCENERY','scenery.js'],['STRUCTURES','structures.js'],['NIGHT','night.js'],['DUSK','dusk.js'],['LENS','lens.js'],['STRAIT','strait.js'],['FROST','frost.js'],['SPRUCE','snow/spruce.js'],['VERDURE','verdure.js'],['TRAIL','trail.js'],['COUNTRY','country.js'],['SPRAY','spray.js'],['WILD','wild.js'],['MEADOW','meadow.js'],['SIGNAL','signal.js'],['JAM','jam.js'],['RULES','rules.js'],['RALLY','rally.js'],['CARS','cars.js'],['CABIN','cabin.js'],['COCKPIT','cockpit.js'],['DOOR','door.js'],['IMPACT','impact.js'],['RACE','race.js'],['CAREER','career.js'],['HOME','home.js'],['RACECSS','race.css'],['CAREERCSS','career.css'],['HOMECSS','home.css']];
// What WhatsApp, search engines and other apps show for the website. The picture must be a full address.
const HOME = process.env.SITE_URL || 'https://drivexracing.vercel.app/', TITLE = 'Drive X: free car racing game', ABOUT = 'Race eight cars, from the Porsche 911 GT3 to a village jeep, on open highways, village roads, snow and forest mud, by day and by night. 7 roads, 14 levels. Free, no download, on phone or computer.';
export function assemble() {
  let s = read('game.html').replace('<!--@@ENTRY@@-->', () => read('entry.html'));
  for (const [tag, file] of MODULES) { const mark = `/*@@${tag}@@*/`; if (!s.includes(mark)) throw Error('no place for ' + file); s = s.replace(mark, () => read(file)); }
  return s;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const site = process.argv[2] === '--site' && path.resolve(process.argv[3] || path.join(dir, '..', 'site'));
  const out = site ? path.join(site, 'index.html') : process.argv[2] || path.join(dir, '..', 'drive-x', 'Drive X.html');
  const blob = id => read(`blobs/${id}.b64`).trim(), kind = d => d[0] === 0xff && d[1] === 0xd8 ? ['jpg', 'image/jpeg'] : d.toString('latin1', 1, 4) === 'PNG' ? ['png', 'image/png'] : d.toString('latin1', 8, 12) === 'WEBP' ? ['webp', 'image/webp'] : d.toString('latin1', 4, 8) === 'ftyp' ? ['mp4', 'video/mp4'] : d.toString('latin1', 0, 3) === 'ID3' ? ['mp3', 'audio/mpeg'] : ['bin', 'application/octet-stream'];
  const SONGS = fs.readdirSync(path.join(dir, 'music')).map(f => f.replace('.mp3', '')), song = k => fs.readFileSync(path.join(dir, 'music', k + '.mp3'));
  const FILMS = ['uhd', 'hevc', 'hd', 'sd'], film = k => path.join(dir, 'film', k + '.mp4'); // made by src/film-cut.mjs
  let s = assemble(); const inside = new Set([...s.matchAll(/@@BLOB_([\w-]+)@@/g)].map(m => m[1])), files = fs.readdirSync(path.join(dir, 'blobs')).map(f => f.replace('.b64', '')).filter(id => !inside.has(id));
  const put = (mark, text) => { if (s.split(mark).length !== 2) throw Error('no place for ' + mark); s = s.replace(mark, () => text); };
  if (site) {
    const assets = path.join(site, 'assets'); fs.rmSync(assets, {recursive: true, force: true}); fs.mkdirSync(assets, {recursive: true});
    for (const f of fs.readdirSync(path.join(dir, 'site'))) fs.copyFileSync(path.join(dir, 'site', f), path.join(site, f));
    // the name carries a fingerprint of the content, so browsers may keep every file for good
    const lay = (id, d) => { const name = `assets/${id}-${crypto.createHash('sha256').update(d).digest('hex').slice(0, 10)}.${kind(d)[0]}`; fs.writeFileSync(path.join(site, name), d); return name; };
    const light = Object.fromEntries(fs.readdirSync(path.join(dir, 'lite')).map(f => [f.split('.')[0], path.join(dir, 'lite', f)])), web = {};
    for (const id of files) { web[id] = [lay(id, Buffer.from(blob(id), 'base64'))]; if (light[id]) web[id].push(lay(id + '-s', fs.readFileSync(light[id]))); }
    put('/*@@WEB@@*/null', JSON.stringify(web)); put('/*@@FILMS@@*/null', JSON.stringify(Object.fromEntries(FILMS.map(k => [k, lay('film-' + k, fs.readFileSync(film(k)))])))); put('/*@@SONGS@@*/null', JSON.stringify(Object.fromEntries(SONGS.map(k => [k, lay('song-' + k, song(k))])))); put('<!--@@GIVE@@-->', '');
    s = s.replace(/<!--@@LITE_([\w-]+)@@-->/g, (_, id) => `<source media="(pointer:coarse) and (max-width:1000px)" srcset="${lay(id + '-s', fs.readFileSync(light[id]))}">`);
    s = s.replace(/data:image\/(?:jpeg|webp);base64,@@BLOB_([\w-]+)@@/g, (all, id) => id === 'coverblur' ? all : lay(id, Buffer.from(blob(id), 'base64')));
    const shot = fs.readFileSync(path.join(site, 'preview.jpg')), tag = crypto.createHash('sha256').update(shot).digest('hex').slice(0, 8), meta = (k, v) => `<meta ${k.startsWith('og:') ? 'property' : 'name'}="${k}" content="${v}">`;
    put('<!--@@SHARE@@-->', [['description', ABOUT], ['og:type', 'website'], ['og:site_name', 'Drive X'], ['og:title', TITLE], ['og:description', ABOUT], ['og:url', HOME], ['og:image', `${HOME}preview.jpg?v=${tag}`], ['og:image:secure_url', `${HOME}preview.jpg?v=${tag}`], ['og:image:type', 'image/jpeg'], ['og:image:width', '1200'], ['og:image:height', '630'], ['og:image:alt', 'A blue Porsche 911 GT3 and a yellow BMW M5 side by side on a mountain bridge'], ['twitter:card', 'summary_large_image'], ['twitter:title', TITLE], ['twitter:description', ABOUT], ['twitter:image', `${HOME}preview.jpg?v=${tag}`]].map(q => meta(...q)).join('\n') + `\n<link rel="canonical" href="${HOME}"><link rel="icon" href="favicon.ico" sizes="32x32"><link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">`);
  } else {
    put('<!--@@SHARE@@-->', `<meta name="description" content="${ABOUT}">`);
    put('<!--@@GIVE@@-->', '<script>Files.give({' + files.map(id => { const d = blob(id); return `${JSON.stringify(id)}:[${JSON.stringify(kind(Buffer.from(d.slice(0, 64), 'base64'))[1])},"${d}"]`; }).concat(['uhd', 'sd'].map(k => `"film-${k}":["video/mp4","${fs.readFileSync(film(k)).toString('base64')}"]`), SONGS.map(k => `"song-${k}":["audio/mpeg","${song(k).toString('base64')}"]`)).join(',\n') + '})</script>');
  }
  s = s.replace(/@@BLOB_([\w-]+)@@/g, (_, id) => blob(id)); fs.mkdirSync(path.dirname(path.resolve(out)), {recursive: true}); fs.writeFileSync(out, s); console.log('built', out, s.length);
}
