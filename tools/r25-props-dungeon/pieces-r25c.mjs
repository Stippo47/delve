// Round 25, lane r25-rooms: the dungeon props redone. Graves and shrines; stone and iron (the two boards the designer
// never reached in round 24, given the same care). No sheen, no baked flames or glows (candles stand unlit: a flame is
// the effects system's), matte stone and wood, paint painted flat.
import { INK, f, path as P, circle, ellipse, rect, poly, g, at, drop, line, smooth, rounded, chamfer, box, inset, move, turn, slab, rng, chunkPts, ngon, WOOD, DARKWOOD, IRON, GOLD, BONE, CLOTH } from './lib.mjs';
import { stonePlinth, PLINTH, paintCrack } from './pieces-r25a.mjs';

const STONEF = ['#C9C0B1', '#A99F90', '#756C60', '#625A50'];
const stoneSlab = (A, pts, top = ['#CFC6B6', '#968B7C'], k = 0.9) => {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return slab(A, pts, { k, cx: (Math.min(...xs) + Math.max(...xs)) / 2, cy: (Math.min(...ys) + Math.max(...ys)) / 2, top, faces: STONEF, rx: 3 });
};
// a candle from above, unlit (its flame is the effects system's: an anchor marks where): the wax top, a hollow round
// the wick, a drip down its side; no dark dot in the middle (that read as an eye)
const candle = (A, x, y, r = 7) => [drop(circle(x, y, r), 1.5, 2.5, 0.3), circle(x, y, r)({ fill: A.lin('#F1E6CC', '#C9BA96') }), circle(x + r * 0.15, y + r * 0.1, r * 0.55)({ fill: '#DCCDA8' }), ellipse(x + r * 0.75, y + r * 0.55, r * 0.32, r * 0.5, -30)({ fill: '#E8DCBE' }), line(`M${f(x)} ${f(y + 0.5)} l${f(r * 0.18)} ${f(-r * 0.3)}`, '#5A4A3A', 1.4, 0.9), `<circle class="fx-anchor" data-fx="candle-flame" cx="${f(x)}" cy="${f(y)}" r="0.01" fill="none"/>`];

// ---- graves and shrines
export const grave = {
  name: 'grave', title: 'Grave', fam: 'graves', cells: [1, 1], sc: 1.15, theme: 'crypt',
  what: 'A grave: a stone slab lying over it with a cross cut in, the headstone standing at its head and throwing its shadow on the slab.',
  draw(A) {
    const slabPts = box(46, 66, 108, 120);
    A.add(stoneSlab(A, slabPts, ['#BEB5A6', '#8E8476'], 0.94));
    // the cut cross: a groove, its shadowed edge on the light's side
    const cross = P('M95 92 H105 V110 H124 V120 H105 V162 H95 V120 H76 V110 H95 Z');
    A.add(cross({ fill: '#7A7064' }), A.in(cross({}), `<g transform="translate(2.5 3)">${cross({ fill: '#A69C8E' })}</g>`));
    // the headstone: a round-topped stone standing up at the head, seen from above (its top), a long shadow down
    const hs = P('M44 40 C44 24 156 24 156 40 L156 56 L44 56 Z');
    A.add(A.in(P(rounded(inset(slabPts, 100, 126, 0.94), 3))({}), drop(hs, 6, 18, 0.32)));
    A.add(hs({ fill: A.lin('#D9D1C3', '#9A8F80') }), hs({ fill: A.side('#3E3630', 0.28) }));
    A.add(A.in(hs({}), paintCrack([[132, 30], [126, 40], [129, 50]], 2.4, '#5A5046', 0.5)));
  },
};
export const coffin = {
  name: 'coffin', title: 'Coffin', fam: 'graves', cells: [2, 1], sc: 2.0, theme: 'crypt', sh: [[-36, 0, 24], [30, 0, 24]],
  what: 'A plain wooden coffin, six-sided, lid nailed down, two iron straps across it.',
  draw(A) {
    const pts = [[12, 100], [44, 66], [184, 76], [190, 100], [184, 124], [44, 134]];
    A.add(slab(A, pts, { k: 0.9, cx: 100, cy: 100, top: DARKWOOD.top, faces: DARKWOOD.faces, rx: 4 }));
    const lid = P(rounded(inset(pts, 100, 100, 0.9), 3))({});
    A.add(A.in(lid, line('M20 90 H190 M20 110 H190', DARKWOOD.line, 2, 0.45), rect(70, 60, 9, 80)({ fill: '#4A4550' }), rect(140, 60, 9, 80)({ fill: '#4A4550' }), rect(14, 60, 190, 80)({ fill: A.side('#1E120A', 0.25) })));
    for (const x of [74.5, 144.5]) for (const y of [80, 120]) A.add(circle(x, y, 1.8)({ fill: '#8E8890' }));
  },
};
export const sarcophagus = {
  name: 'sarcophagus', title: 'Sarcophagus', fam: 'graves', cells: [2, 1], sc: 2.0, theme: 'crypt', sh: [[-40, 0, 26], [40, 0, 26]],
  what: 'A stone tomb two cells long: its lid carved with a border and a long sword lying on it in low relief.',
  draw(A) {
    const T = box(4, 58, 192, 84);
    A.add(stoneSlab(A, T, ['#D3CABB', '#9A8F80'], 0.92));
    const lid = P(rounded(inset(T, 100, 100, 0.92), 3))({});
    // the carved border: a groove round the lid
    A.add(A.in(lid, rect(20, 70, 160, 60, 4)({ fill: 'none', stroke: '#8A8072', 'stroke-width': 3 }), rect(21.5, 71.5, 160, 60, 4)({ fill: 'none', stroke: '#E2DACB', 'stroke-width': 1.6, opacity: 0.6 })));
    // the sword in relief: raised a little, so it throws a short shadow down-right on the lid; one stone colour
    const sword = P('M40 96 H140 L160 100 L140 104 H40 Z'), guard = rect(36, 84, 8, 32, 3), grip = rect(22, 96.5, 14, 7, 3), pom = circle(18, 100, 6);
    const relief = [sword, guard, grip, pom];
    A.add(A.in(lid, relief.map((s) => drop(s, 2, 3, 0.25))));
    A.add(relief.map((s) => s({ fill: A.lin('#DCD4C6', '#AFA494') })));
  },
};
export const altar = {
  name: 'altar', title: 'Altar', fam: 'shrines', cells: [1, 1], sc: 1.15, theme: 'crypt',
  what: 'A stone altar block, a red cloth laid down its middle and over the front edge, a gold chalice, two candles (unlit).',
  draw(A) {
    const T = box(26, 40, 148, 112);
    A.add(stoneSlab(A, T, ['#C9C0B1', '#958A7C'], 0.9));
    // the cloth: lies on the top, then hangs down over the front edge (on the face below the top, darker)
    const top = P(rounded(inset(T, 100, 96, 0.9), 3))({});
    A.add(rect(80, 46, 40, 108, 2)({ fill: A.lin(CLOTH.red[0], CLOTH.red[1], 0, 0, 0, 1) }));
    A.add(P('M80 146 H120 V166 L113 161 L106 166 L100 161 L94 166 L87 161 L80 166 Z')({ fill: CLOTH.redDk }));
    A.add(line('M85 48 V146 M115 48 V146', '#E8B84A', 2.2, 0.8));
    // the chalice: a gold cup seen from above, its foot showing round the bowl
    A.add(drop(circle(100, 92, 13), 2, 4, 0.35), circle(100, 92, 13)({ fill: A.lin(GOLD.top[0], GOLD.top[1]) }), circle(100, 92, 8.5)({ fill: '#7A2A2E' }), circle(100, 92, 13)({ fill: A.side(GOLD.dark, 0.35) }));
    A.add(candle(A, 48, 64), candle(A, 152, 64));
  },
};
// a skull seen from above (the game's skeletons are drawn this way: the dome, the brow, the sockets at the front)
function skullTop(A, x, y, r, rot) {
  const s = ellipse(0, 0, r, r * 1.12);
  return at(x, y, rot, drop(s, 2, 3, 0.3), s({ fill: A.lin(BONE.top[0], BONE.top[1]) }), s({ fill: A.side('#6E6250', 0.3) }),
    ellipse(-r * 0.4, r * 0.62, r * 0.26, r * 0.22)({ fill: '#3E3630' }), ellipse(r * 0.4, r * 0.62, r * 0.26, r * 0.22)({ fill: '#3E3630' }));
}
function longBone(A, x0, y0, x1, y1, w = 7) {
  const s = P(`M${x0} ${y0} L${x1} ${y1}`), knob = (x, y) => [circle(x - w * 0.4, y, w * 0.7), circle(x + w * 0.4, y, w * 0.7)];
  const a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI, L = Math.hypot(x1 - x0, y1 - y0);
  const shape = [rect(0, -w / 2, L, w, w / 2), circle(0, -w * 0.4, w * 0.62), circle(0, w * 0.4, w * 0.62), circle(L, -w * 0.4, w * 0.62), circle(L, w * 0.4, w * 0.62)];
  void s; void knob;
  return `<g transform="translate(${f(x0)} ${f(y0)}) rotate(${f(a)})">${shape.map((sh) => drop(sh, 1.5, 2.5, 0.25)).join('')}${shape.map((sh) => sh({ fill: A.lin(BONE.top[0], BONE.top[1]) })).join('')}</g>`;
}
export const bones = {
  name: 'bones', title: 'Bone pile', fam: 'graves', cells: [1, 1], sc: 1.15, theme: 'crypt',
  what: 'A heap of old bones: long bones crossed every way, two skulls lying on top.',
  draw(A) {
    const heap = P(smooth(chunkPts(100, 104, 72, 58, 11, 5, 0.18)));
    A.add(heap({ fill: A.lin('#BFB49E', '#8E8470') }), heap({ fill: A.side('#4E4434', 0.3) }));
    A.add(longBone(A, 44, 72, 150, 128, 8), longBone(A, 54, 140, 148, 70, 8), longBone(A, 80, 52, 120, 160, 7), longBone(A, 36, 108, 96, 96, 7));
    A.add(skullTop(A, 72, 92, 17, 10), skullTop(A, 130, 112, 16, -25));
  },
};
export const hoard = {
  name: 'hoard', title: 'Treasure heap', fam: 'treasure', cells: [1, 1], sc: 1.15, theme: 'crypt',
  what: 'A heap of gold: big coins lying over a gold mound, a goblet on its side and one red gem.',
  draw(A) {
    const heap = P(smooth(chunkPts(100, 102, 74, 62, 12, 8, 0.14)));
    A.add(heap({ fill: A.lin('#F2C860', '#B37E22') }), heap({ fill: A.side('#6E4A12', 0.3) }));
    // fewer, bigger coins than before (fine coin texture read as noise): each a disc with a rim
    const R = rng(12), coins = [];
    for (let i = 0; i < 16; i++) { const a = R() * Math.PI * 2, d = Math.sqrt(R()) * 58; coins.push([100 + Math.cos(a) * d, 102 + Math.sin(a) * d * 0.85, 9 + R() * 3]); }
    coins.sort((a, b) => a[1] - b[1]);
    for (const [x, y, r] of coins) A.add(drop(circle(x, y, r), 1.2, 2, 0.25), circle(x, y, r)({ fill: A.lin('#FBE08A', '#C9902E') }), circle(x, y, r * 0.66)({ fill: 'none', stroke: '#B57E22', 'stroke-width': 1.6, opacity: 0.7 }));
    // the goblet lying on its side, the gem
    A.add(at(128, 72, 30, drop(P('M-14 -9 L10 -6 L16 0 L10 6 L-14 9 Z'), 2, 3, 0.3), P('M-14 -9 L10 -6 L16 0 L10 6 L-14 9 Z')({ fill: A.lin('#FBE08A', '#B57E22') }), ellipse(-14, 0, 4, 9)({ fill: '#8E5A16' }), rect(16, -2, 10, 4, 2)({ fill: '#E8B84A' }), ellipse(28, 0, 3, 8)({ fill: '#D9A23A' })));
    A.add(drop(poly(ngon(70, 128, 10, 6, 0.3)), 2, 3, 0.3), poly(ngon(70, 128, 10, 6, 0.3))({ fill: A.lin('#F2707A', '#A82838') }), poly([[70, 128], ngon(70, 128, 10, 6, 0.3)[3], ngon(70, 128, 10, 6, 0.3)[4]])({ fill: '#6E1A26', opacity: 0.4 }));
  },
};

// ---- stone and iron
export const well = {
  name: 'well', title: 'Well', fam: 'stone', cells: [1, 1], sc: 1.15, theme: 'warren',
  what: 'A round stone well: a ring of cut stones, the dark shaft with water far down, a roller across it on two posts, its rope and a bucket.',
  draw(A) {
    const ring = circle(100, 100, 74), hole = circle(100, 100, 44);
    A.add(ring({ fill: A.lin('#CFC6B6', '#8E8476') }), ring({ fill: A.side('#3E3630', 0.3) }));
    const joints = []; for (let i = 0; i < 10; i++) { const a = 0.25 + i / 10 * Math.PI * 2; joints.push(`M${f(100 + Math.cos(a) * 46)} ${f(100 + Math.sin(a) * 46)} L${f(100 + Math.cos(a) * 73)} ${f(100 + Math.sin(a) * 73)}`); }
    A.add(line(joints.join(' '), '#7A7064', 2.4, 0.55));
    A.add(hole({ fill: '#2A2630' }), circle(102, 104, 26)({ fill: A.lin('#3E6E84', '#24485A') }));
    A.add(A.in(hole({}), circle(84, 82, 50)({ fill: 'none', stroke: '#17141C', 'stroke-width': 18, opacity: 0.55 })));
    // the bucket hanging just inside the mouth, then the roller on its posts, with the rope wound on it
    A.add(A.in(hole({}), drop(circle(112, 120, 14), 4, 6, 0.4)), circle(112, 120, 14)({ fill: A.lin(WOOD.top[0], WOOD.faces[2]) }), circle(112, 120, 14)({ fill: 'none', stroke: '#4A4550', 'stroke-width': 3 }), circle(112, 120, 9)({ fill: '#3C2618' }));
    A.add(line('M112 106 V100', '#C9A66B', 3, 1, 'butt'));
    const roller = rect(28, 92, 144, 15, 6);
    A.add(drop(roller, 4, 8, 0.32), roller({ fill: A.lin3('#C99A62', '#A87A4A', '#6E4628', 0.45, 0, 0, 0, 1) }));
    A.add(rect(92, 90, 32, 19, 5)({ fill: A.lin3('#E6D2A0', '#C9AC74', '#8E7244', 0.45, 0, 0, 0, 1) }), line('M98 90 L100 109 M106 90 L108 109 M114 90 L116 109', '#7A5E34', 1.8, 0.6, 'butt'));
    for (const x of [26, 174]) A.add(slab(A, box(x - 10, 88, 20, 23), { k: 0.75, cx: x, cy: 99.5, top: WOOD.top, faces: WOOD.faces, rx: 2 }));
    A.add(`<path d="M184 99.5 H192 V116" fill="none" stroke="#4A4550" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`);
  },
};
export const candelabra = {
  name: 'candelabra', title: 'Candelabrum', fam: 'iron', cells: [1, 1], sc: 1.15, theme: 'crypt',
  what: 'A tall iron candelabrum seen from above: its three feet on the floor, five arms curling out from the stem, a candle in each cup (unlit).',
  draw(A) {
    const iron = A.lin('#7A7480', '#3E3944');
    // the feet far below: their shadows and the feet themselves (small, the stand is tall)
    for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i / 3 * Math.PI * 2; A.add(line(`M100 100 L${f(100 + Math.cos(a) * 38)} ${f(100 + Math.sin(a) * 38)}`, '#4A4550', 6, 1)); }
    // the arms: each a curve out from the stem to a cup, a long soft shadow down-right (they're high above the floor)
    const cups = [];
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i / 5 * Math.PI * 2 + 0.3, x = 100 + Math.cos(a) * 60, y = 100 + Math.sin(a) * 60; cups.push([x, y]);
      const d = `M100 100 Q${f(100 + Math.cos(a + 0.5) * 34)} ${f(100 + Math.sin(a + 0.5) * 34)} ${f(x)} ${f(y)}`;
      A.add(`<path d="${d}" transform="translate(10 14)" fill="none" stroke="${INK}" stroke-width="7" opacity="0.18" stroke-linecap="round"/>`, `<path d="${d}" fill="none" stroke="${iron}" stroke-width="7" stroke-linecap="round"/>`); }
    A.add(circle(100, 100, 11)({ fill: A.lin('#8E8890', '#4A4550') }));
    for (const [x, y] of cups) A.add(circle(x, y, 13)({ fill: A.lin('#8E8890', '#4A4550') }), candle(A, x, y, 8.5));
  },
};
export const anvil = {
  name: 'anvil', title: 'Anvil', fam: 'iron', cells: [1, 1], sc: 1.15, theme: 'warren',
  what: 'A smith’s anvil on a sawn stump, seen from above: its horn to the left, the flat face, the hardy hole; a hammer lying on the face.',
  draw(A) {
    const stump = circle(104, 104, 66);
    A.add(stump({ fill: A.lin('#C89A68', '#8A5E38') }), stump({ fill: A.side('#2B1A10', 0.3) }));
    A.add(circle(104, 104, 46)({ fill: 'none', stroke: '#8A5E38', 'stroke-width': 2, opacity: 0.6 }), circle(104, 104, 26)({ fill: 'none', stroke: '#8A5E38', 'stroke-width': 2, opacity: 0.5 }));
    const body = P('M20 96 C34 84 56 80 72 80 H170 Q176 80 176 86 V114 Q176 120 170 120 H72 C56 120 34 112 20 104 Z');
    A.add(A.in(stump({}), drop(body, 6, 10, 0.4)), body({ fill: A.lin('#8E8892', '#4A4550') }), body({ fill: A.side('#1E1A22', 0.3) }));
    A.add(rect(146, 94, 9, 9, 1)({ fill: '#22202A' }), circle(132, 100, 3.6)({ fill: '#22202A' }));
    A.add(at(104, 104, -14, drop(rect(-30, -4, 50, 8, 3), 2, 4, 0.35), rect(-30, -4, 50, 8, 3)({ fill: A.lin('#B07A4A', '#6E4628') }), rect(16, -10, 14, 20, 3)({ fill: A.lin('#7A7480', '#3E3944') })));
  },
};
export const forge = {
  name: 'forge', title: 'Forge', fam: 'iron', cells: [1, 1], sc: 1.15, theme: 'warren',
  what: 'A square stone forge, its hearth full of coals (dark, a few still red in the middle), the bellows at its side, tongs on the rim.',
  draw(A) {
    const T = box(26, 26, 140, 148);
    A.add(stoneSlab(A, T, ['#B3AA9B', '#7E7468'], 0.9));
    const hearth = rect(48, 50, 96, 100, 8);
    A.add(hearth({ fill: '#2E2622' }), A.in(hearth({}), rect(44, 46, 104, 108, 10)({ fill: 'none', stroke: '#17121A', 'stroke-width': 14, opacity: 0.5, transform: 'translate(-4 -5)' })));
    const R = rng(9), coal = [];
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { const x = 58 + i * 19 + (R() - 0.5) * 6, y = 60 + j * 20 + (R() - 0.5) * 6, d = Math.hypot(x - 96, y - 100);
      const hot = d < 26 ? (d < 14 ? '#E8743A' : '#B8442A') : null, pts = chunkPts(x, y, 8.5, 7.5, 6, 50 + i * 7 + j, 0.3, R() * 3);
      coal.push(P(rounded(pts, 2))({ fill: hot ? A.lin(hot, '#6A2418') : A.lin('#4E4444', '#26201E') })); }
    A.add(A.in(hearth({}), coal));
    // the bellows on the right side: a leather bag between two boards, its nozzle into the forge
    A.add(at(178, 100, 0, drop(P('M-16 -30 L14 -16 L14 16 L-16 30 Z'), 3, 5, 0.3), P('M-16 -30 L14 -16 L14 16 L-16 30 Z')({ fill: A.lin('#8A5A3A', '#4E301E') }), line('M-12 -18 L10 -9 M-12 0 L10 0 M-12 18 L10 9', '#3A2214', 2, 0.6), rect(-28, -5, 14, 10, 3)({ fill: '#4A4550' })));
    A.add(at(70, 160, -8, line('M-28 0 H20 M-28 4 H20', '#3E3944', 3.5, 1)));
  },
};
export const rubble = {
  name: 'rubble', title: 'Rubble', fam: 'stone', cells: [1, 1], sc: 1.15, theme: 'crypt',
  what: 'A heap of fallen cut stone: squared blocks with broken corners lying every way, some on top of others.',
  draw(A) {
    const R = rng(3), blocks = [[64, 122, 52, 34, 16], [132, 128, 46, 32, -20], [100, 72, 54, 34, 8], [56, 66, 34, 26, -30], [146, 72, 34, 28, 26], [104, 112, 46, 30, -6]];
    for (const [x, y, w, h, rot] of blocks) {
      const pts = turn(box(x - w / 2, y - h / 2, w, h), x, y, rot).map((p) => [p[0] + (R() - 0.5) * 4, p[1] + (R() - 0.5) * 4]);
      A.add(drop(P(rounded(pts, 3)), 4, 6, 0.3), stoneSlab(A, pts, ['#C7BEAF', '#8E8476'], 0.84));
    }
  },
};
export const wallBroken = {
  name: 'wall-broken', title: 'Broken wall', fam: 'stone', cells: [2, 1], sc: 2.0, theme: 'crypt', sh: [[-40, 0, 24], [40, 0, 24]],
  what: 'A run of old wall, broken down to different heights along its length: blocks missing from its top, the ends ragged, fallen blocks at its foot.',
  draw(A) {
    // the wall's top, two blocks thick and laid in a bond (staggered joints), as a real wall is; broken down to
    // different heights along its length: each block's height sets its shade and the length of its shadow on the lower
    // ones; blocks gone from the top near the ends, so the ends step down ragged
    const R = rng(7), B = [];
    const course = (y, x0, offs) => { for (let x = x0, i = 0; x < 186; i++) { const w = 26 + R() * 8; B.push({ x: x + w / 2, y, w, h: offs(x + w / 2) }); x += w + 1.5; } };
    const height = (x) => Math.max(0, 1 - Math.abs(x - 96) / 118) * (0.7 + R() * 0.3);
    course(84, 10, height); course(116, 22, height);
    const keep = B.filter((b) => b.h > 0.22 || (b.x > 40 && b.x < 160));
    keep.sort((a, b) => a.h - b.h);
    for (const b of keep) {
      const pts = [[b.x - b.w / 2, b.y - 15], [b.x + b.w / 2, b.y - 15 + (R() - 0.5) * 2], [b.x + b.w / 2, b.y + 15], [b.x - b.w / 2 + (R() - 0.5) * 2, b.y + 15]];
      const l = 0.7 + b.h * 0.3;
      A.add(drop(P(rounded(pts, 2)), 3 + b.h * 7, 4 + b.h * 9, 0.3), stoneSlab(A, pts, [`rgb(${Math.round(140 + 70 * l)},${Math.round(132 + 68 * l)},${Math.round(120 + 64 * l)})`, '#8A8072'], 0.86));
    }
    // the fallen blocks at its foot
    for (const [x, y, w, h, r] of [[40, 146, 22, 16, 20], [150, 150, 26, 18, -14], [178, 56, 18, 14, 30]]) A.add(drop(P(rounded(turn(box(x - w / 2, y - h / 2, w, h), x, y, r), 2)), 3, 4, 0.3), stoneSlab(A, turn(box(x - w / 2, y - h / 2, w, h), x, y, r), ['#C7BEAF', '#8E8476'], 0.82));
  },
};

export default [grave, coffin, sarcophagus, altar, bones, hoard, well, candelabra, anvil, forge, rubble, wallBroken];
