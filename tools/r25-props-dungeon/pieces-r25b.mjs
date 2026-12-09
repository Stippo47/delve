// Round 25, lane r25-rooms: the dungeon props redone. Wood: crates, the water barrel, tables, the weapon rack, mine carts.
// No sheen lines; wood is matte (one top-left-lit fill, darker right, the sloping sides of the kept crate).
import { INK, f, path as P, circle, ellipse, rect, poly, g, at, drop, line, smooth, rounded, chamfer, box, inset, move, turn, slab, rng, chunkPts, WOOD, DARKWOOD, IRON, GOLD } from './lib.mjs';

const IRONC = '#55505A', RIVET = '#8E8890';
// One crate, its lid square s across centred on (cx,cy), turned by rot degrees: the kept crate's sloping sides, a lid
// of three boards with two battens across them and one brace between the battens, iron corner caps.
export function crate(A, cx, cy, s, rot = 0, { tone = 0 } = {}) {
  const h = s / 2, k = 0.86, base = box(-h, -h, s, s);
  const W = tone ? DARKWOOD : WOOD, out = [];
  out.push(slab(A, base, { k, cx: 0, cy: 0, top: W.top, faces: W.faces, rx: 3 }));
  const t = s * k / 2, lid = box(-t, -t, t * 2, t * 2), lidP = P(rounded(lid, 1))({});
  const bat = (y) => rect(-t, y - s * 0.07, t * 2, s * 0.14)({ fill: A.lin(W.mid[0], W.mid[1]) });
  out.push(A.in(lidP,
    line(`M${f(-t * 0.33)} ${f(-t)} V${f(t)} M${f(t * 0.33)} ${f(-t)} V${f(t)}`, W.line, 2.4, 0.5), // board joints
    drop(rect(-t, -t * 0.72 - s * 0.07, t * 2, s * 0.14), 0, 3, 0.25), drop(rect(-t, t * 0.72 - s * 0.07, t * 2, s * 0.14), 0, 3, 0.25),
    bat(-t * 0.72), bat(t * 0.72),
    poly([[-t * 0.86, t * 0.6], [-t * 0.6, t * 0.6], [t * 0.86, -t * 0.6], [t * 0.6, -t * 0.6]])({ fill: A.lin(W.mid[0], W.mid[1]) }),
    rect(-t, -t, t * 2, t * 2)({ fill: A.side('#2B1A10', 0.22) })));
  const c = s * 0.16;
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) out.push(P(`M${f(sx * t)} ${f(sy * t)} h${f(-sx * c)} v${f(-sy * 5)} h${f(sx * (c - 5))} v${f(-sy * (c - 5))} h${f(-sx * 5)} Z`)({ fill: IRONC }));
  return at(cx, cy, rot, out);
}
export const crates = {
  name: 'crates', title: 'Crates', fam: 'wood', cells: [2, 2], sc: 2.0, theme: 'warren',
  what: 'Four crates filling two cells by two, one small crate stacked on the lower right one; lids of boards with two battens and a brace.',
  sh: [[-40, -40, 28], [40, -40, 28], [-40, 40, 28], [40, 40, 28]],
  draw(A) {
    A.add(crate(A, 50, 50, 88, -2), crate(A, 151, 49, 86, 3, { tone: 1 }), crate(A, 49, 151, 86, 2, { tone: 1 }), crate(A, 150, 150, 90, -1));
    // the small one on top of the lower right crate: its shadow on that crate's lid
    A.add(A.in(P(rounded(box(111, 111, 78, 78), 2))({}), drop(P(rounded(turn(box(118, 118, 56, 56), 147, 147, 12), 2)), 8, 10, 0.35)));
    A.add(crate(A, 146, 146, 58, 12));
  },
};

export const barrelWater = {
  name: 'barrel-water', title: 'Open water barrel', fam: 'wood', cells: [1, 1], sc: 1.15, theme: 'warren',
  what: 'One open barrel full of still water: the staves’ ends round the rim, two iron hoops, the water inside, dark at its edge.',
  draw(A) {
    const R = 74;
    A.add(circle(100, 100, R)({ fill: A.rad('#C98A50', '#7A4A26', 0.36, 0.34, 0.8) }), circle(100, 100, R)({ fill: A.side('#2B1A10', 0.35) }));
    A.add(circle(100, 100, R - 3)({ fill: 'none', stroke: IRONC, 'stroke-width': 7 }));
    A.add(circle(100, 100, R - 13)({ fill: A.lin('#B98049', '#8A5A32') }));
    const st = []; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; st.push(`M${f(100 + Math.cos(a) * (R - 22))} ${f(100 + Math.sin(a) * (R - 22))} L${f(100 + Math.cos(a) * (R - 6))} ${f(100 + Math.sin(a) * (R - 6))}`); }
    A.add(line(st.join(' '), '#5E3A1E', 2, 0.45));
    // the water: sunk a little below the rim, its near (upper left) edge in the rim's shadow
    const w = circle(100, 100, R - 22);
    A.add(w({ fill: A.lin('#5C9AB4', '#3A6E86') }), A.in(w({}), circle(108, 110, R - 18)({ fill: 'none', stroke: '#1E3A4A', 'stroke-width': 16, opacity: 0.35, transform: 'translate(-16 -18)' })));
  },
};

// ---- tables: board tops (lengthwise boards, end cleats), no sheen; what's on them lies flat with a small shadow
function tableTop(A, pts, { rx = 4 } = {}) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  return slab(A, pts, { k: 0.95, cx, cy, top: ['#C89A68', '#9A6A40'], faces: ['#B98A58', '#A07246', '#6E4628', '#5E3C22'], rx });
}
const plate = (A, x, y, r, food) => [drop(circle(x, y, r), 1.5, 2.5, 0.3), circle(x, y, r)({ fill: A.lin('#EFE8DA', '#C9BFAD') }), circle(x, y, r * 0.66)({ fill: '#DCD3C2' }), food];
const mug = (A, x, y) => [drop(circle(x, y, 10), 1.5, 3, 0.32), rect(x + 7, y - 3.5, 8, 7, 3)({ fill: '#6E4628' }), circle(x, y, 10)({ fill: A.lin('#A87A4E', '#6E4628') }), circle(x, y, 7.2)({ fill: '#5A3A22' }), circle(x, y, 6.2)({ fill: '#C89A52' })];
const bread = (A, x, y) => [ellipse(x, y, 9.5, 6.5, -20)({ fill: A.lin('#E8B870', '#B57A3A') }), line(`M${x - 3} ${y - 2} l3 3 M${x} ${y - 3} l3 3`, '#8A5A2A', 1.4, 0.6)];
const candle = (A, x, y) => [drop(circle(x, y, 6.5), 1, 2.5, 0.3), circle(x, y, 6.5)({ fill: A.lin('#8E8890', '#55505A') }), circle(x, y, 3.6)({ fill: A.lin('#F4EAD2', '#D3C6A8') }), circle(x, y, 1)({ fill: '#3A3430' })]; // unlit: a flame is an effect
export const tableLong = {
  name: 'table-long', title: 'Long table', fam: 'tables', cells: [2, 1], sc: 2.0, theme: 'spire', sh: [[-40, 0, 26], [40, 0, 26]],
  what: 'A long board table laid for a meal: plates with bread, mugs, a jug and an unlit candle. Two cells long.',
  draw(A) {
    const T = box(4, 62, 192, 76);
    A.add(tableTop(A, T));
    A.add(A.in(P(rounded(inset(T, 100, 100, 0.95), 3))({}), line('M8 81 H192 M8 100 H192 M8 119 H192', '#7A5030', 2, 0.4), rect(8, 64, 12, 72)({ fill: '#8A5E38', opacity: 0.5 }), rect(180, 64, 12, 72)({ fill: '#8A5E38', opacity: 0.5 })));
    A.add(plate(A, 40, 86, 16, bread(A, 40, 86)), plate(A, 98, 116, 16, bread(A, 98, 116)), plate(A, 154, 86, 16, ellipse(154, 86, 8, 5.5)({ fill: '#B86A48' })));
    A.add(mug(A, 70, 112), mug(A, 128, 86), mug(A, 170, 116));
    A.add(drop(circle(100, 82, 9), 1.5, 3, 0.3), circle(100, 82, 9)({ fill: A.lin('#C9A07A', '#8A5E3A') }), circle(100, 82, 4.5)({ fill: '#4A2E1A' }));
    A.add(candle(A, 24, 116));
  },
};
export const tableRound = {
  name: 'table-round', title: 'Round table', fam: 'tables', cells: [1, 1], sc: 1.2, theme: 'warren',
  what: 'A round tavern table with two stools pulled up to it and a bowl on it.',
  draw(A) {
    for (const [x, y] of [[40, 158], [166, 52]]) A.add(drop(circle(x, y, 17), 2, 4, 0.3), circle(x, y, 17)({ fill: A.lin('#B98A58', '#7A4E2C') }), circle(x, y, 17)({ fill: A.side('#2B1A10', 0.3) }));
    const top = circle(100, 100, 66);
    A.add(circle(100, 100, 68)({ fill: '#6E4628' }), top({ fill: A.lin('#C89A68', '#9A6A40') }));
    A.add(A.in(top({}), line('M34 78 H166 M34 100 H166 M34 122 H166', '#7A5030', 2, 0.4), top({ fill: A.side('#2B1A10', 0.25) })));
    A.add(drop(circle(88, 92, 16), 2, 3.5, 0.3), circle(88, 92, 16)({ fill: A.lin('#B9A88E', '#857660') }), circle(88, 92, 11)({ fill: '#C8A070' }), circle(84, 90, 3)({ fill: '#E8D8A8' }), circle(92, 95, 2.6)({ fill: '#E8D8A8' }));
    A.add(mug(A, 124, 120));
  },
};
export const tableSmall = {
  name: 'table-small', title: 'Writing table', fam: 'tables', cells: [1, 1], sc: 1.2, theme: 'spire',
  what: 'A small square table: an open book, an ink pot with its quill, an unlit candle.',
  draw(A) {
    const T = box(28, 34, 144, 132);
    A.add(tableTop(A, T, { rx: 3 }));
    A.add(A.in(P(rounded(inset(T, 100, 100, 0.95), 2))({}), line('M32 78 H168 M32 122 H168', '#7A5030', 2, 0.4)));
    // the book open flat: two pages, a dark spine between, its cover showing round the pages
    A.add(drop(rect(54, 74, 80, 56, 3), 2, 3, 0.3), rect(54, 74, 80, 56, 3)({ fill: '#6E3A3A' }));
    A.add(rect(58, 77, 35, 50, 2)({ fill: A.lin('#F2EAD6', '#D6C9AC') }), rect(95, 77, 35, 50, 2)({ fill: A.lin('#EDE4CE', '#CFC1A2') }));
    A.add(line('M63 88 H88 M63 96 H86 M63 104 H88 M100 88 H125 M100 96 H122 M100 104 H125 M100 112 H118', '#8A7E66', 1.8, 0.55));
    A.add(drop(circle(148, 64, 7), 1, 2.5, 0.3), circle(148, 64, 7)({ fill: A.lin('#5A6A7A', '#2E3A48') }), circle(148, 64, 3.5)({ fill: '#101820' }));
    A.add(P('M150 62 L170 40 Q172 44 168 48 Z')({ fill: '#EDE6D8' }));
    A.add(candle(A, 54, 148));
  },
};

// ---- the weapon rack, seen from straight above: a rail on two A-frame trestles; the weapons lean on the rail, their
// feet on the floor in front of it and their heads lying over it, so each shows almost its whole length
const STEEL = ['#D9DDE4', '#8A93A3'];
function leaning(A, x0, y0, x1, y1, kind) {
  const a = Math.atan2(y0 - y1, x0 - x1) * 180 / Math.PI - 90, L = Math.hypot(x1 - x0, y1 - y0), out = [];
  const shaft = (w, c) => rect(-w / 2, 0, w, L, w / 2)({ fill: c });
  const body = [];
  // a sword stands in a rack point down: its pommel and grip over the rail, the blade down to the floor
  if (kind === 'sword') body.push(P(`M-6 ${f(L * 0.33)} L-6 ${f(L * 0.92)} L0 ${f(L)} L6 ${f(L * 0.92)} L6 ${f(L * 0.33)} Z`)({ fill: A.lin(STEEL[0], STEEL[1], 0, 0, 1, 0) }),
    rect(-3, 4, 6, L * 0.27, 2)({ fill: '#6E4222' }), rect(-13, L * 0.28, 26, 7, 3)({ fill: A.lin(GOLD.top[0], GOLD.top[1]) }), circle(0, 4, 5.5)({ fill: A.lin(GOLD.top[0], GOLD.top[1]) }));
  if (kind === 'spear') body.push(shaft(5, A.lin('#A67A4E', '#6E4A2A', 0, 0, 1, 0)), P('M-6 22 L0 -6 L6 22 L3 28 L-3 28 Z')({ fill: A.lin(STEEL[0], STEEL[1], 0, 0, 1, 0) }));
  if (kind === 'axe') body.push(shaft(6, A.lin('#A67A4E', '#6E4A2A', 0, 0, 1, 0)), P('M2 6 C16 2 22 10 20 26 C14 22 8 22 2 26 Z')({ fill: A.lin(STEEL[0], STEEL[1]) }), rect(-4, 4, 8, 22, 2)({ fill: IRONC }));
  if (kind === 'mace') body.push(shaft(6, A.lin('#A67A4E', '#6E4A2A', 0, 0, 1, 0)), circle(0, 10, 11)({ fill: A.lin('#A9A4AE', '#4E4954') }),
    ...[0, 1, 2, 3, 4, 5].map((i) => circle(Math.cos(i * 1.05) * 11, 10 + Math.sin(i * 1.05) * 11, 3.2)({ fill: '#6A6470' })));
  if (kind === 'halberd') body.push(shaft(5, A.lin('#A67A4E', '#6E4A2A', 0, 0, 1, 0)), P('M-2 8 C-18 4 -22 16 -20 30 C-14 26 -8 26 -2 30 Z')({ fill: A.lin(STEEL[0], STEEL[1]) }), P('M-4 12 L0 -10 L4 12 Z')({ fill: A.lin(STEEL[0], STEEL[1]) }), P('M2 14 L14 20 L2 24 Z')({ fill: STEEL[1] }));
  out.push(`<g transform="translate(${f(x1)} ${f(y1)}) rotate(${f(a)})">`, `<g transform="translate(5 7)" opacity="0.28">${body.join('').replace(/fill="[^"]*"/g, `fill="${INK}"`)}</g>`, body.join(''), '</g>');
  return out.join('');
}
export const weaponRack = {
  name: 'weapon-rack', title: 'Weapon rack', fam: 'wood', cells: [2, 1], sc: 2.0, theme: 'crypt', sh: [[-40, 0, 24], [40, 0, 24]],
  what: 'A weapon rack seen from straight above: a rail on two trestles, a sword, a spear, an axe, a mace and a halberd leaning on it.',
  draw(A) {
    // the trestles: each an A-frame, seen from above as a short beam across the rail's end with its two feet
    for (const x of [16, 184]) A.add(slab(A, box(x - 7, 66, 14, 68), { k: 0.8, cx: x, cy: 100, top: ['#B98A58', '#7E5432'], faces: ['#A87A4A', '#8E6238', '#5E3C22', '#4E3220'], rx: 3 }));
    // the rail
    const rail = rect(8, 86, 184, 14, 4);
    A.add(drop(rail, 3, 6, 0.3), rail({ fill: A.lin3('#C89A68', '#A87A4A', '#6E4628', 0.45, 0, 0, 0, 1) }));
    // weapons: feet on the floor in front (+y), heads lying over the rail
    A.add(leaning(A, 40, 160, 34, 42, 'spear'), leaning(A, 70, 156, 66, 66, 'sword'), leaning(A, 102, 158, 104, 60, 'axe'), leaning(A, 134, 156, 138, 66, 'mace'), leaning(A, 164, 160, 168, 40, 'halberd'));
  },
};

// ---- mine carts: on a short run of track, so they read as carts; a tub that widens to its rim (less square), iron
// corners, the wheels showing under the rim at the sides
function track(A) {
  const out = [];
  for (let y = -6; y < 210; y += 26) out.push(rect(36, y, 128, 11, 2)({ fill: A.lin('#9A7650', '#6E5034') }));
  for (const x of [58, 142]) out.push(rect(x - 3.5, -10, 7, 220, 2)({ fill: A.lin('#A9A4AE', '#5A5560', 0, 0, 1, 0) }));
  return out;
}
function cartBody(A, { full }) {
  const rim = [[40, 26], [160, 26], [168, 40], [168, 160], [160, 174], [40, 174], [32, 160], [32, 40]];
  const floorP = [[62, 52], [138, 52], [142, 58], [142, 142], [138, 148], [62, 148], [58, 142], [58, 58]];
  const out = [];
  // the wheels: dark iron discs peeking out from under the rim at each corner
  for (const [x, y] of [[30, 54], [170, 54], [30, 146], [170, 146]]) out.push(rect(x - 7, y - 16, 14, 32, 5)({ fill: A.lin('#5A5560', '#2E2A32', 0, 0, 1, 0) }));
  out.push(drop(P(rounded(rim, 10)), 4, 6, 0.3));
  // the rim (thick, iron-bound wood), then the inside: walls sloping down to the floor of the tub
  out.push(P(rounded(rim, 10))({ fill: A.lin('#8E8890', '#4E4954') }));
  const inner = [[48, 36], [152, 36], [158, 44], [158, 156], [152, 164], [48, 164], [42, 156], [42, 44]];
  out.push(P(rounded(inner, 6))({ fill: '#3E2A1C' }));
  if (!full) {
    out.push(slab(A, inner, { k: 1, topShape: floorP, cx: 100, cy: 100, top: ['#7A5434', '#5A3C24'], faces: ['#8E6440', '#7A5434', '#4A2E1A', '#3E2616'], rx: 6 }));
    out.push(A.in(P(rounded(floorP, 4))({}), line('M58 76 H142 M58 100 H142 M58 124 H142', '#3A2414', 2, 0.5)));
  } else {
    // the ore: a heap of broken rock, angular lumps, some of them ore with its colour in the stone
    out.push(P(rounded(inner, 6))({ fill: '#4A4038' }));
    const R = rng(4), lumps = [];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) lumps.push([60 + i * 40 + (R() - 0.5) * 14, 56 + j * 30 + (R() - 0.5) * 10, 17 + R() * 6, R()]);
    lumps.sort((a, b) => a[1] - b[1]);
    const clipIn = P(rounded(inner, 6))({});
    const parts = [];
    lumps.forEach(([x, y, r, h], k) => {
      const ore = k % 4 === 1, pts = chunkPts(x, y, r, r * 0.85, 6, 30 + k, 0.3, R() * 3), s = P(rounded(pts, 3));
      const c = ore ? ['#D9A24A', '#8E5A24'] : ['#8E8276', '#564C44'];
      parts.push(drop(s, 2, 4, 0.4), s({ fill: A.lin(c[0], c[1]) }),
        poly([[x, y], pts[3], pts[4]])({ fill: '#2B2230', opacity: 0.22 }), poly([[x, y], pts[0], pts[5]])({ fill: '#FFFFFF', opacity: 0.1 }));
      if (!ore && k % 3 === 0) parts.push(poly([[x - 3, y - 2], [x + 5, y - 6], [x + 2, y + 3]])({ fill: '#D9A24A', opacity: 0.9 }));
    });
    out.push(A.in(clipIn, parts));
  }
  // the iron corners on the rim
  for (const [x, y, rx, ry] of [[40, 26, 1, 1], [160, 26, -1, 1], [40, 174, 1, -1], [160, 174, -1, -1]]) out.push(P(`M${x} ${y} h${rx * 22} v${ry * 8} h${-rx * 14} v${ry * 14} h${-rx * 8} Z`)({ fill: IRONC }), circle(x + rx * 6, y + ry * 5, 2)({ fill: RIVET }));
  return out;
}
export const mineCart = {
  name: 'mine-cart', title: 'Mine cart', fam: 'wood', cells: [1, 1], sc: 1.15, theme: 'warren',
  what: 'A mine cart standing on its track, heaped with broken ore: dark rock and gold-bearing lumps.',
  draw(A) { A.add(track(A), cartBody(A, { full: true })); },
};
export const mineCartEmpty = {
  name: 'mine-cart-empty', title: 'Empty mine cart', fam: 'wood', cells: [1, 1], sc: 1.15, theme: 'warren',
  what: 'The same cart, empty: the inside walls sloping down to its board floor.',
  draw(A) { A.add(track(A), cartBody(A, { full: false })); },
};

export default [crates, barrelWater, tableLong, tableRound, tableSmall, weaponRack, mineCart, mineCartEmpty];
