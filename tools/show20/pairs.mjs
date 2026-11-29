// Round 20 (lane show20): odd 1v1 matchups viewers would bet on: random hero pairs (tier 2) that come out even.
//   node tools/show20/pairs.mjs [--pairs 60] [--n 8]
import path from 'node:path'; import url from 'node:url';
globalThis.location = { search: '?x' }; globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const S = await import(url.pathToFileURL(path.join(ROOT, 'js/show.js'))), { setSeed } = await import(url.pathToFileURL(path.join(ROOT, 'js/util.js')));
const { freshSave } = await import(url.pathToFileURL(path.join(ROOT, 'js/save.js'))); const { HERO_IDS } = await import(url.pathToFileURL(path.join(ROOT, 'js/heroes.js')));
const save = freshSave(); save.cheat = true;
let s = 777; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const out = [];
for (let i = 0; i < +opt('pairs', 60); i++) {
  const a = HERO_IDS[Math.floor(rnd() * HERO_IDS.length)], b = HERO_IDS[Math.floor(rnd() * HERO_IDS.length)]; if (a === b) continue;
  const scn = { arena: 'warren', size: [960, 480], limit: 90, blue: [{ k: a, n: 1, tier: 2 }], red: [{ k: b, n: 1, tier: 2 }] };
  let blue = 0, dr = 0, t = 0; const n = +opt('n', 8);
  for (let j = 0; j < n; j++) { const r = S.runShow(save, scn, 500 + j, setSeed); if (r.winner === 'a') blue++; dr += r.drama; t += r.t; }
  const p = blue / n; out.push({ a, b, p, drama: dr / n, t: t / n, score: 4 * p * (1 - p) * dr / n });
}
out.sort((x, y) => y.score - x.score);
for (const o of out.slice(0, 15)) console.log(`${o.a} vs ${o.b}: blue ${Math.round(o.p * 100)}%  drama ${o.drama.toFixed(2)}  ${o.t.toFixed(0)}s  score ${o.score.toFixed(3)}`);
