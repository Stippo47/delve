// Round 25, lane r25-rooms: the shot list for the props (dungeon and wild), for shots.mjs.
//   node tools/r25-props-dungeon/spec.mjs <pieces.json> <out dir under docs/clips> > spec.json
// pieces.json: [{ name, art ("r25/r25-props-dungeon/pillar"), cells: [w, h], sc, theme, r, flat, sh }]
// Per piece: <out>/<name>.png, the piece alone on its dungeon's floor, large (the game's renderer zoomed in: its own
// outline and its one round shadow), and <out>/<name>-arena.png, at game size beside the party, a foe of that dungeon,
// a kept crate and barrel.
import fs from 'node:fs';
const [, , file, out] = process.argv;
const pieces = JSON.parse(fs.readFileSync(file, 'utf8'));
const FOE = { crypt: 'skeleton', warren: 'goblin', sewers: 'rat', wildwood: 'wolf', frost: 'frostWolf', ember: 'imp', dunes: 'scarab', spire: 'cherub', foundry: 'gearSprite' };
const spec = [];
for (const p of pieces) {
  const [cw, ch] = p.cells || [1, 1];
  // the piece's middle: a cell's centre for odd sizes, the corner between cells for even ones
  const c = 3 + (cw % 2 ? 0 : 0.5) - 0.5, r = 4 + (ch % 2 ? 0 : 0.5) - 0.5;
  const thing = { name: p.art, at: [c, r], sc: p.sc, r: p.r || 30, sh: p.sh || null, flat: !!p.flat, rot: p.rot || 0 };
  const big = Math.max(cw, ch);
  const zoom = big >= 2 ? 1.55 : 3.4, cell = 182 * zoom / 3.4, side = Math.min(388, (big + 0.6) * cell);
  spec.push({ out: `${out}/${p.name}.png`, theme: p.theme, zoom, cam: [c, r], heroes: [], foes: [], things: [thing],
    crop: [195 - side / 2, 377 - side / 2, side, side] });
  spec.push({ out: `${out}/${p.name}-arena.png`, theme: p.theme, crop: [20, 150, 350, 330],
    heroes: [[c + 1.9, r - 0.6], [c + 2.0, r + 0.7], [c - 2.0, r + 1.4]], foes: [{ kind: FOE[p.theme] || 'skeleton', at: [c - 0.2, r - 2.0] }],
    things: [thing, { old: 'crate', at: [c + 2.6, r - 2.0] }, { old: 'barrel', at: [c - 2.6, r - 1.6] }] });
}
process.stdout.write(JSON.stringify(spec, null, 1));
