// Fast syntax check of every script in the game (with the code modules put in place, without the data blobs)
import vm from 'node:vm'; import {assemble} from './build.mjs';
const s = assemble(); let n = 0;
for (const m of s.matchAll(/<script>([\s\S]*?)<\/script>/g)) { new vm.Script(m[1], {filename: 'script' + n, lineOffset: s.slice(0, m.index).split('\n').length - 1}); n++; }
console.log('syntax ok', n, 'scripts');
