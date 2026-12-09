// p25-rooms: the shot list for the fallen column laid out (a start, middles, an end), with each piece's shadow line
// (pieces.json sh), for shots.mjs:  node tools/r25-props-dungeon/fallen-row.mjs <out dir> [--old] > spec.json
//   <out>/pillar-fallen-row.png (large), <out>/pillar-fallen-row-arena.png (game size, the party and a foe beside it).
//   --old: round 25's shadows (one round disc per piece, r 30), for the before picture.
import fs from 'node:fs';
const out = process.argv[2], old = process.argv.includes('--old');
const P = Object.fromEntries(JSON.parse(fs.readFileSync(new URL('./pieces.json', import.meta.url), 'utf8')).map((p) => [p.name, p]));
const t = (n, c) => ({ name: P[n].art, at: [c, 3.5], sc: 1, r: 30, sh: old ? null : P[n].sh });
const row = [t('pillar-fallen-start', 0.5), t('pillar-fallen-mid', 1.5), t('pillar-fallen-mid', 2.5), t('pillar-fallen-mid', 3.5), t('pillar-fallen-end', 4.5)];
process.stdout.write(JSON.stringify([
  { out: `${out}/pillar-fallen-row.png`, theme: 'crypt', zoom: 0.95, cam: [2.5, 3.5], heroes: [], foes: [], things: row, crop: [0, 340, 390, 110] },
  { out: `${out}/pillar-fallen-row-arena.png`, theme: 'crypt', crop: [20, 150, 350, 330], cam: [2.5, 3.5], heroes: [[4.9, 2.4], [5.3, 4.6], [0.6, 5.4]], foes: [{ kind: 'skeleton', at: [2.6, 1.6] }], things: row },
], null, 1));
