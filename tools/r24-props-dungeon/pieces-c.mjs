// Wood: crates stacked, a cluster of barrels, a table laid for a meal, a fallen bookcase, a weapon rack, a coffin, a
// mine cart on its rails. The kept crate and barrel's wood and iron (lib.mjs WOOD, IRON), their sloping sides.
import { INK, f, path, circle, ellipse, rect, poly, g, at, drop, sheen, line, rounded, box, inset, move, turn, slab, rng, flame,
  WOOD, DARKWOOD, IRON, GOLD, FIRE, CLOTH } from './lib.mjs';

// ---- a crate seen from above (the kept crate's build): frame, planks, a diagonal brace, iron corners
export function crate(A, cx, cy, s, rot = 0, pal = WOOD) {
  const h = s / 2, P = turn(box(cx - h, cy - h, s, s), cx, cy, rot), out = [];
  out.push(slab(A, P, { k: 0.9, cx, cy, top: pal.top, faces: pal.faces, rx: 2 }));
  const T = turn(box(cx - h * 0.9, cy - h * 0.9, s * 0.9, s * 0.9), cx, cy, rot), I = turn(box(cx - h * 0.68, cy - h * 0.68, s * 0.68, s * 0.68), cx, cy, rot);
  const tp = poly(T), ip = poly(I);
  out.push(ip({ fill: A.lin(pal.mid[0], pal.mid[1]) }));
  // planks across the inner panel
  const pl = []; for (let i = 1; i < 4; i++) { const y = -h * 0.68 + i * s * 0.68 / 4; const a = turn([[cx - h * 0.68, cy + y], [cx + h * 0.68, cy + y]], cx, cy, rot); pl.push(`M${f(a[0][0])} ${f(a[0][1])} L${f(a[1][0])} ${f(a[1][1])}`); }
  out.push(line(pl.join(' '), pal.line, Math.max(1.5, s * 0.018), 0.7, 'butt'));
  // the inner panel sits a step down: the frame's shadow on its upper left
  out.push(A.in(ip({}), poly(I)({ fill: 'none', stroke: INK, 'stroke-width': f(s * 0.07), opacity: 0.25, transform: `translate(${f(s * 0.02)} ${f(s * 0.025)})` })));
  // the brace, corner to corner
  const br = turn([[cx - h * 0.74, cy + h * 0.6], [cx - h * 0.6, cy + h * 0.74], [cx + h * 0.74, cy - h * 0.6], [cx + h * 0.6, cy - h * 0.74]], cx, cy, rot);
  out.push(A.in(tp({}), drop(poly([br[0], br[1], br[2], br[3]]), s * 0.015, s * 0.03, 0.3)));
  out.push(poly([br[0], br[1], br[2], br[3]])({ fill: A.lin(pal.top[0], pal.top[1]) }));
  // iron corners
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const c = turn([[cx + sx * h * 0.9, cy + sy * h * 0.9]], cx, cy, rot)[0], k = s * 0.13;
    const L = turn([[c[0], c[1]], [c[0] - sx * k, c[1]], [c[0] - sx * k, c[1] - sy * k * 0.35], [c[0] - sx * k * 0.35, c[1] - sy * k * 0.35], [c[0] - sx * k * 0.35, c[1] - sy * k], [c[0], c[1] - sy * k]], c[0], c[1], rot);
    out.push(poly(L)({ fill: IRON.fit }), circle(...turn([[c[0] - sx * k * 0.2, c[1] - sy * k * 0.2]], c[0], c[1], rot)[0], s * 0.018)({ fill: IRON.rivet }));
  }
  out.push(sheen(`M${f(T[0][0] + s * 0.06)} ${f(T[0][1] + s * 0.12)} L${f(T[0][0] + s * 0.06)} ${f(T[0][1] + s * 0.06)} L${f(T[0][0] + s * 0.3)} ${f(T[0][1] + s * 0.06)}`, s * 0.025, 0.3));
  return out;
}

// ---- a barrel seen from above: an iron hoop round its rim, the lid's planks, the bung
export function barrel(A, cx, cy, r, seed = 1, { under, open = false } = {}) {
  const out = [], rim = circle(cx, cy, r), lid = circle(cx, cy, r * 0.8);
  if (under) out.push(A.in(under, drop(rim, r * 0.12, r * 0.16, 0.36)));
  out.push(rim({ fill: A.rad(WOOD.faces[1], WOOD.faces[3], 0.36, 0.34, 0.85) }));
  out.push(circle(cx, cy, r * 0.9)({ fill: 'none', stroke: A.lin(IRON.top[0], IRON.top[1]), 'stroke-width': f(r * 0.12) }));
  if (open) {
    out.push(circle(cx, cy, r * 0.78)({ fill: '#3E2616' }), circle(cx + r * 0.04, cy + r * 0.06, r * 0.66)({ fill: A.rad('#7FC6E2', '#2F6E8E', 0.4, 0.4, 0.75) }),
      ellipse(cx - r * 0.25, cy - r * 0.25, r * 0.22, r * 0.07, -35)({ fill: '#FFFFFF', opacity: 0.6 }));
    out.push(A.in(circle(cx, cy, r * 0.78)({}), circle(cx - r * 0.05, cy - r * 0.07, r * 0.8)({ fill: 'none', stroke: '#1E1410', 'stroke-width': f(r * 0.16), opacity: 0.5 })));
    return out;
  }
  out.push(lid({ fill: A.lin(WOOD.top[0], WOOD.top[1]) }));
  const pl = []; for (const k of [-0.42, 0, 0.42]) pl.push(`M${f(cx - r * 0.8 * Math.sqrt(1 - k * k))} ${f(cy + k * r * 0.8)} H${f(cx + r * 0.8 * Math.sqrt(1 - k * k))}`);
  out.push(line(pl.join(' '), WOOD.line, r * 0.05, 0.7, 'butt'));
  out.push(A.in(lid({}), circle(cx - r * 0.06, cy - r * 0.08, r * 0.84)({ fill: 'none', stroke: INK, 'stroke-width': f(r * 0.12), opacity: 0.22 })));
  out.push(circle(cx + r * 0.42, cy + r * 0.18, r * 0.11)({ fill: '#3C2618' }));
  out.push(sheen(`M${f(cx - r * 0.7)} ${f(cy - r * 0.1)} A${f(r * 0.72)} ${f(r * 0.72)} 0 0 1 ${f(cx - r * 0.15)} ${f(cy - r * 0.7)}`, r * 0.08, 0.4));
  return out;
}

export const crateStack = {
  name: 'crates-stacked', title: 'Stacked crates', fam: 'crates and barrels', cells: [1, 1], sc: 1.5,
  what: 'A big crate with a smaller one set on top of it, turned a little: the top crate’s shadow falls across the lower one.',
  draw(A) {
    A.add(crate(A, 100, 100, 150));
    const top = poly(box(30, 30, 140, 140))({});
    const small = turn(box(52, 48, 84, 84), 94, 90, -14);
    A.add(A.in(top, drop(poly(small), 12, 15, 0.4)));
    A.add(crate(A, 94, 90, 84, -14));
  },
};

export const barrelsTrio = {
  name: 'barrels', title: 'Barrels', fam: 'crates and barrels', cells: [1, 1], sc: 1.5,
  what: 'Three barrels stood together, one of them open with water in it; their hoops and lids, each shading the one beside it.',
  draw(A) {
    const r = 42;
    A.add(barrel(A, 62, 66, r, 1), barrel(A, 140, 78, r, 2, { open: true, under: circle(62, 66, r)({}) }), barrel(A, 96, 140, r, 3, { under: g({}, circle(62, 66, r)({}), circle(140, 78, r)({})) }));
  },
};

export const table = {
  name: 'table', title: 'Table', fam: 'furniture', cells: [2, 1], sc: 2.1,
  what: 'A long plank table laid for a meal, seen from above: a plate of bread, a tankard, a knife, a candle burning in a dish.',
  draw(A) {
    const T = box(6, 62, 188, 76);
    A.add(slab(A, T, { k: 0.95, cx: 100, cy: 100, top: ['#D79C5E', '#A0663A'], faces: WOOD.faces, rx: 4 }));
    const tp = path(rounded(inset(T, 100, 100, 0.95), 4))({});
    A.add(line('M10 84 H190 M10 101 H190 M10 118 H190', WOOD.line, 2.2, 0.6, 'butt'));
    A.add(line('M60 67 V84 M132 84 V101 M84 101 V118 M156 118 V134', WOOD.line, 2, 0.5, 'butt'));
    A.add(sheen('M14 70 H80', 3, 0.35));
    // the plate with bread
    const pl = circle(48, 100, 20);
    A.add(A.in(tp, drop(pl, 3, 4, 0.3)), pl({ fill: A.lin('#F2EEE6', '#B9B1A4') }), circle(48, 100, 14)({ fill: '#D8D1C4' }));
    const br = ellipse(46, 99, 11, 7.5, -20);
    A.add(drop(br, 1.5, 2.5, 0.3), br({ fill: A.lin('#F0B86A', '#B0702E') }), line('M41 96 L44 101 M46 94 L49 100', '#8A5424', 1.6, 0.7));
    // the tankard: a pewter cup and its handle
    const tk = circle(96, 92, 12);
    A.add(A.in(tp, drop(path('M106 88 h8 a5 5 0 0 1 0 10 h-8 Z'), 3, 4, 0.3), drop(tk, 3, 5, 0.32)));
    A.add(path('M106 88 h8 a5 5 0 0 1 0 10 h-8 Z')({ fill: IRON.lite }), tk({ fill: A.lin('#C9C4CC', '#6E6874') }), circle(96, 92, 9)({ fill: '#7A3E1E' }), ellipse(93, 89, 3.5, 1.5, -30)({ fill: '#FFFFFF', opacity: 0.5 }));
    // the knife
    A.add(A.in(tp, drop(path('M82 122 L114 116 L116 119 L84 126 Z'), 2, 3, 0.3)), path('M96 120.5 L118 116 L120 118.5 L97 124 Z')({ fill: A.lin('#EEF1F5', '#9AA2AC') }), path('M80 123 L96 120 L97 124 L81 127 Z')({ fill: WOOD.deep }));
    // the candle in its dish, its light pooled on the table
    A.add(circle(150, 98, 30)({ fill: A.glow('#FFC86A', 0.45) }));
    const ds = circle(150, 98, 13);
    A.add(A.in(tp, drop(ds, 3, 4, 0.3)), ds({ fill: A.lin(GOLD.band[0], GOLD.band[1]) }), circle(150, 98, 7)({ fill: A.lin('#FFF6E0', '#E2D2B0') }));
    A.add(flame(150, 100, 4.2, FIRE.out), flame(150, 99.5, 2.4, FIRE.in));
  },
};

export const bookcaseFallen = {
  name: 'bookcase-fallen', title: 'Fallen bookcase', fam: 'furniture', cells: [2, 1], sc: 2.1,
  what: 'A tall bookcase toppled onto its back, shelves facing up: its dark frame and four bays of books, some slid loose.',
  draw(A) {
    const F = box(8, 56, 184, 88);
    A.add(slab(A, F, { k: 0.97, cx: 100, cy: 100, top: DARKWOOD.top, faces: DARKWOOD.faces, rx: 3 }));
    const R = rng(5), cols = ['#B84A3E', '#3E6EB4', '#D9A23E', '#4E8A4E', '#7A4A9E', '#C8C0B0', '#8E3A2E', '#2E5A8E'];
    const bays = [[16, 40], [62, 38], [106, 40], [152, 32]];
    for (const [x, w] of bays) {
      const bay = rect(x, 64, w, 72, 2);
      A.add(bay({ fill: '#2A1A10' }));
      // books standing in a row (seen from their spine edge: strips across the bay), leaning at the end
      const bk = []; let y = 66;
      while (y < 128) { const t = 5 + R() * 5, c = cols[Math.floor(R() * cols.length)], ww = w - 4 - R() * 10;
        bk.push(rect(x + 2, y, ww, t, 1.4)({ fill: A.lin(c, c, 0, 0, 1, 0) }), rect(x + 2, y, ww, t, 1.4)({ fill: A.side('#1A1018', 0.45, 0.3) }), line(`M${f(x + 3)} ${f(y + 1.2)} H${f(x + ww)}`, '#FFFFFF', 1, 0.3)); y += t + 0.8; }
      A.add(A.in(bay({}), bk, rect(x, 64, w, 72)({ fill: 'none', stroke: INK, 'stroke-width': 6, opacity: 0.35, transform: 'translate(2 2)' })));
    }
    // shelf boards between the bays
    for (const x of [56, 100, 146]) A.add(rect(x, 62, 6, 76, 1.5)({ fill: A.lin(DARKWOOD.top[0], DARKWOOD.top[1]) }));
    // two books slid out onto the floor
    A.add(at(70, 154, -12, rect(-14, -9, 28, 18, 2.5)({ fill: A.lin('#C8483E', '#8E2A2C') }), rect(-14, -9, 5, 18, 2)({ fill: '#6E1E22' }), line('M-6 -5 H10', '#F2C14E', 1.4, 0.8)));
    A.add(at(132, 42, 18, rect(-12, -8, 24, 16, 2.5)({ fill: A.lin('#5B8CDB', '#2E5AA8') }), rect(-12, -8, 5, 16, 2)({ fill: '#1F3F7A' })));
    A.add(sheen('M14 60 H70', 3, 0.3));
  },
};

export const weaponRack = {
  name: 'weapon-rack', title: 'Weapon rack', fam: 'furniture', cells: [2, 1], sc: 2.1,
  what: 'A wooden rack two cells long with arms laid across it: two swords, a spear, an axe and a mace, their blades toward the front.',
  draw(A) {
    // the rack: two end trestles and the long top rail
    const rail = rect(10, 82, 180, 16, 5);
    for (const x of [16, 184]) A.add(slab(A, box(x - 9, 64, 18, 60), { k: 0.78, cx: x, cy: 94, top: WOOD.top, faces: WOOD.faces, rx: 2 }));
    A.add(rail({ fill: A.lin3('#E2AA6C', '#B97C46', '#7A4B28', 0.5, 0, 0, 0, 1) }), sheen('M16 86 H184', 2.5, 0.35));
    const steel = A.lin('#F2F5F8', '#8E96A2'), grip = A.lin('#8E5A30', '#4A2E1A');
    const sw = (x, rot) => at(x, 92, rot, drop(path('M-4 -30 L4 -30 L4 30 L0 40 L-4 30 Z'), 3, 4, 0.3),
      path('M-4.5 -6 L4.5 -6 L4.5 30 L0 41 L-4.5 30 Z')({ fill: steel }), line('M0 -4 V32', '#6E7682', 1.4, 0.5),
      rect(-12, -10, 24, 5, 2)({ fill: A.lin(GOLD.band[0], GOLD.band[1]) }), rect(-2.5, -26, 5, 16, 2)({ fill: grip }), circle(0, -28, 4)({ fill: A.lin(GOLD.band[0], GOLD.band[1]) }));
    const spear = (x) => at(x, 96, 4, drop(rect(-2.5, -46, 5, 82), 3, 4, 0.3), rect(-2.5, -46, 5, 78, 2)({ fill: grip }), path('M-6 30 L0 26 L6 30 L0 50 Z')({ fill: steel }));
    const axe = (x) => at(x, 94, -6, drop(rect(-3, -36, 6, 66), 3, 4, 0.3), rect(-3, -36, 6, 62, 2.5)({ fill: grip }), path('M2 14 Q22 12 22 28 Q22 42 2 40 Z')({ fill: steel }), line('M4 16 V38', '#6E7682', 2, 0.5));
    const mace = (x) => at(x, 94, 8, drop(rect(-3, -34, 6, 60), 3, 4, 0.3), rect(-3, -34, 6, 56, 2.5)({ fill: grip }), circle(0, 28, 11)({ fill: A.lin(IRON.lite, IRON.dark) }),
      ...[0, 1, 2, 3, 4, 5].map((i) => { const a = i / 6 * Math.PI * 2; return circle(Math.cos(a) * 10, 28 + Math.sin(a) * 10, 3.4)({ fill: IRON.lite }); }));
    A.add(sw(40, -4), spear(70), axe(100), sw(130, 5), mace(162));
  },
};

export const coffin = {
  name: 'coffin', title: 'Coffin', fam: 'graves', cells: [2, 1], sc: 2.0,
  what: 'A plain wooden coffin, the old six-sided shape, its lid nailed down and banded with iron, a cross burnt into it.',
  draw(A) {
    const P = [[10, 82], [58, 56], [192, 76], [192, 124], [58, 144], [10, 118]];
    A.add(slab(A, P, { k: 0.9, cx: 104, cy: 100, top: DARKWOOD.top, faces: ['#9A6A44', '#7A5034', '#4E3020', '#40261A'], rx: 5 }));
    const T = path(rounded(inset(P, 104, 100, 0.9), 4));
    A.add(A.in(T({}), line('M10 86 H196 M10 100 H196 M10 114 H196', DARKWOOD.line, 2, 0.6, 'butt'),
      rect(92, 40, 9, 120)({ fill: A.lin(IRON.top[0], IRON.top[1]) }), rect(158, 40, 9, 120)({ fill: A.lin(IRON.top[0], IRON.top[1]) })));
    for (const x of [96.5, 162.5]) for (const y of [74, 126]) A.add(circle(x, y, 2.2)({ fill: IRON.rivet }));
    A.add(path('M112 93 H140 V107 H112 Z M120 84 H128 V116 H120 Z')({ fill: '#3A2214', opacity: 0.0 }));
    A.add(rect(30, 96, 38, 8, 1.5)({ fill: '#2E1A10', opacity: 0.7 }), rect(42, 84, 8, 32, 1.5)({ fill: '#2E1A10', opacity: 0.7 }));
    A.add(sheen('M30 92 L58 66 L120 72', 3, 0.3));
  },
};

export const mineCart = {
  name: 'mine-cart', title: 'Mine cart', fam: 'mine', cells: [1, 1], sc: 1.5,
  what: 'An iron-banded ore cart heaped with rock and a few gold-flecked lumps, standing on a short run of rail and sleepers.',
  draw(A) {
    // the rails and sleepers under it (they run on past the cart, front to back)
    for (const y of [16, 44, 156, 184]) A.add(rect(44, y - 6, 112, 12, 3)({ fill: A.lin(WOOD.faces[1], WOOD.faces[3]) }));
    for (const x of [62, 138]) A.add(rect(x - 4, 6, 8, 188, 2)({ fill: A.lin(IRON.lite, IRON.dark, 0, 0, 1, 0) }));
    // the cart: a tub wider at the top (sides sloping out to its rim), iron rim and corner bands
    const P = box(40, 40, 120, 120);
    A.add(A.in(g({}, rect(44, 6, 112, 188)({})), drop(poly(P), 6, 8, 0.4)));
    A.add(slab(A, P, { k: 0.82, cx: 100, cy: 100, top: ['#5A4030', '#3A2618'], faces: ['#C98A50', '#A86E3C', '#6E4424', '#5A361C'], rx: 6 }));
    const rim = path(rounded(box(40, 40, 120, 120), 6));
    A.add(rim({ fill: 'none', stroke: A.lin(IRON.top[0], IRON.top[1]), 'stroke-width': 7 }));
    for (const [x, y] of [[46, 46], [154, 46], [154, 154], [46, 154]]) A.add(circle(x, y, 3)({ fill: IRON.rivet }));
    // the heap of ore: one mound of dark rock rising out of the tub, its lumps drawn as the shade between them, three gold nuggets
    const inner = rect(50, 50, 100, 100, 5)({});
    const mound = path('M54 70 Q58 54 76 56 Q90 48 104 55 Q122 50 134 60 Q150 66 146 84 Q152 100 144 116 Q148 136 128 142 Q112 150 96 144 Q76 150 64 138 Q50 128 56 112 Q48 92 54 70 Z');
    A.add(A.in(inner, rect(50, 50, 100, 100)({ fill: '#2A2028' }), drop(mound, 4, 6, 0.5)));
    A.add(mound({ fill: A.rad('#9A94A0', '#3E3A46', 0.4, 0.38, 0.7) }));
    A.add(A.in(mound({}), line('M60 92 Q74 84 84 92 Q92 76 108 80 Q120 70 136 78 M70 120 Q82 108 98 116 Q110 102 128 110 Q138 104 146 110 M84 60 Q86 72 84 92 M118 56 Q114 68 120 80 M98 116 Q100 130 96 146 M128 110 Q126 124 132 140', '#2E2A34', 3.2, 0.5)));
    A.add(sheen('M66 80 Q70 66 84 64', 3.2, 0.4), sheen('M98 70 Q104 62 116 62', 3, 0.35));
    for (const [x, y, r] of [[112, 92, 7], [80, 108, 5.5], [130, 124, 5]]) A.add(drop(circle(x, y, r), 1.5, 2.5, 0.45), circle(x, y, r)({ fill: A.lin(GOLD.top[0], GOLD.top[1]) }), circle(x - r * 0.35, y - r * 0.35, r * 0.3)({ fill: '#FFFFFF', opacity: 0.8 }));
  },
};

export default [crateStack, barrelsTrio, table, bookcaseFallen, weaponRack, coffin, mineCart];
