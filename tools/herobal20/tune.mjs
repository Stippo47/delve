// Round 20b, lane herobal20: a proposal for the next pass's numbers, from a strength run.
//   node tools/herobal20/tune.mjs <label> [--gain 0.006] [--slope 0.006] [--write]
// For each hero, from its deviation from the field's mean at each tier (dI, dII, dIII, points):
//   power (hp and dmg, and heal for a healer) x (1 - gain * mean deviation)      the whole hero up or down
//   web (w) x (1 - slope * (dIII - dI) / 2)        what its skill web adds: tilts tier III against tier I
// multiplied onto what js/herotune.js already holds (AUTO block), clamped. --write rewrites the AUTO block.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT, HEROES } from '../tourney20/lib.mjs';
import { strength } from './strength.mjs';
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const OUT = JSON.parse(readFileSync(resolve(ROOT, 'docs/herobal20/data', args[0] + '.json'), 'utf8'));
const S = strength(OUT), gain = +opt('gain', 0.006), slope = +opt('slope', 0.006), dead = +opt('dead', 2);
const only = opt('heroes') ? opt('heroes').split(',') : null, skip = opt('skip') ? opt('skip').split(',') : [];
const file = resolve(ROOT, 'js/herotune.js'), src = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const A = /\/\/ AUTO-BEGIN\n([\s\S]*?)\/\/ AUTO-END/.exec(src);
const cur = {}; if (A) for (const line of A[1].split('\n')) { const m = /^\s+(\w+): \{ p: ([\d.]+), c: ([\d.]+)(?:, w: ([\d.]+))?(?:, t: (-?[\d.]+))?(?:, k: ([\d.]+))? \},/.exec(line); if (m) cur[m[1]] = { p: +m[2], c: +m[3], w: m[4] ? +m[4] : 1, t: m[5] != null ? +m[5] : 0.1, k: m[6] ? +m[6] : 1 }; }
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), r2 = (x) => Math.round(x * 100) / 100;
const next = {};
for (const h of Object.keys(HEROES)) {
  const d = [1, 2, 3].map((t) => (S.R[t][h] ? S.R[t][h].str - S.field[t].mean : 0)), dm = (d[0] + d[1] + d[2]) / 3;
  const c0 = cur[h] || { p: 1, c: 1, w: 1, t: 0.1, k: 1 };
  if ((only && !only.includes(h)) || skip.includes(h)) { next[h] = c0; continue; }
  const p = Math.abs(dm) < dead ? c0.p : clamp(c0.p * (1 - gain * dm), 0.6, 1.6);
  const tilt = (d[2] - d[0]) / 2, c = c0.c; // (cooldowns: hand-set now; the web carries the tilt)
  // the tilt goes on the web first; once the web is at its end (0.4 / 1.6), on the tier step (t, -0.1..0.25)
  let wv = c0.w, tv = c0.t;
  if (Math.abs(tilt) >= dead) { wv = clamp(c0.w * (1 - slope * tilt), 0.4, 1.6); const left = tilt * (1 - Math.abs(Math.log(wv / c0.w)) / Math.max(1e-9, Math.abs(Math.log(1 - slope * tilt)))); if (Math.abs(left) > 0.5) tv = clamp(c0.t - 0.006 * left, -0.1, 0.25); }
  // the middle tier on its own: tier II cooldowns (k), from how far tier II sits off the line through I and III
  const bend = d[1] - (d[0] + d[2]) / 2, kv = Math.abs(bend) < 2 * dead ? c0.k : clamp(c0.k * (1 + +opt('kslope', 0.015) * bend), 0.6, 1.5);
  next[h] = { p: r2(p), c: r2(c), w: r2(wv), t: r2(tv), k: r2(kv) };
  console.log(`${h.padEnd(14)} dev ${d.map((x) => x.toFixed(0).padStart(4)).join('')}  p ${c0.p} -> ${next[h].p}  w ${c0.w} -> ${next[h].w}  t ${c0.t} -> ${next[h].t}  k ${c0.k} -> ${next[h].k}`);
}
if (args.includes('--write')) {
  const body = Object.entries(next).filter(([, v]) => v.p !== 1 || v.c !== 1 || v.w !== 1 || v.t !== 0.1 || v.k !== 1).map(([h, v]) => `  ${h}: { p: ${v.p}, c: ${v.c}, w: ${v.w}${v.t !== 0.1 || v.k !== 1 ? `, t: ${v.t}` : ''}${v.k !== 1 ? `, k: ${v.k}` : ''} },`).join('\n');
  const block = `// AUTO-BEGIN\n${body}\n// AUTO-END`;
  writeFileSync(file, A ? src.replace(/\/\/ AUTO-BEGIN\n[\s\S]*?\/\/ AUTO-END/, block) : src);
  console.log('wrote js/herotune.js');
}
