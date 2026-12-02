// Pillars and statues, the variants: each changes the shape (a bite out of the rim, a stump, a column lying down, a king
// without his head), not the colour.
import { INK, f, path, circle, ellipse, rect, poly, g, at, drop, sheen, line, smooth, rounded, chamfer, box, inset, move, turn, slab, crack, rng } from './lib.mjs';
import { columnTop, stonePlinth, COL, PLINTH, kingFigure, scaleFig, BRONZE } from './pieces-a.mjs';

// a ring of points round a circle, the radius pulled in over the bitten arcs [from, to, depth] (angles in degrees)
export function bitten(cx, cy, r, n, bites, seed = 1, jit = 0.03) {
  const R = rng(seed), pts = [];
  for (let i = 0; i < n; i++) {
    const t = i / n * 360; let k = 1 - jit / 2 + R() * jit;
    for (const [a, b, dp] of bites) { const span = ((b - a) + 360) % 360, u = ((t - a) + 360) % 360; if (u <= span) { const m = Math.sin(u / span * Math.PI); k -= dp * (0.55 + 0.45 * m) * (0.75 + R() * 0.5) * Math.min(1, m * 4); } }
    pts.push([cx + Math.cos(t * Math.PI / 180) * r * k, cy + Math.sin(t * Math.PI / 180) * r * k]);
  }
  return pts;
}
// a fallen stone chip lying on something (under: clip shape for its little shadow)
export function chip(A, cx, cy, r, seed, { under, pal = ['#E9E2D5', '#A89C8A'] } = {}) {
  const R = rng(seed), pts = [];
  for (let i = 0; i < 6; i++) { const a = (i + R() * 0.6) / 6 * Math.PI * 2, k = 0.7 + R() * 0.45; pts.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]); }
  const s = path(rounded(pts, r * 0.3));
  return [under ? A.in(under, drop(s, 2, 3, 0.35)) : drop(s, 2, 3, 0.3), s({ fill: A.lin(pal[0], pal[1]) }),
    A.in(s({}), circle(cx + r * 0.5, cy + r * 0.6, r)({ fill: '#5E5244', opacity: 0.3 }))];
}
// the fresh broken face of stone: a jagged shape, lit facets and dark facets
export function breakFace(A, pts, cx, cy, seed) {
  const s = path(rounded(pts, 2)), R = rng(seed), fac = [];
  for (let i = 0; i < pts.length; i += 2) { const p = pts[i], q = pts[(i + 2) % pts.length]; const lit = ((p[0] + q[0]) / 2 - cx) * -0.6 + ((p[1] + q[1]) / 2 - cy) * -0.8 > 0;
    fac.push(poly([[cx + (R() - 0.5) * 8, cy + (R() - 0.5) * 8], p, q])({ fill: lit ? '#FFFFFF' : '#5E5244', opacity: lit ? 0.22 : 0.18 })); }
  return [s({ fill: A.lin('#F2ECDF', '#BCB09C') }), A.in(s({}), fac)];
}

const plinthUnder = () => path(rounded(chamfer(30, 30, 140, 140, 14), 3))({});

export const pillarCracked = {
  name: 'pillar-cracked', title: 'Cracked pillar', fam: 'pillars', cells: [1, 1], sc: 1.3,
  what: 'The whole column with a bite knocked out of its rim and a crack running across its top; the chips lie on the plinth below.',
  draw(A) {
    const under = plinthUnder(), cx = 96, cy = 96, r = 52;
    A.add(stonePlinth(A));
    A.add(sheen('M38 62 V44 L44 38 H62', 4, 0.32));
    const pts = bitten(cx, cy, r, 64, [[300, 352, 0.3]], 7), s = path(rounded(pts, 2));
    A.add(A.in(under, drop(s, 13, 16, 0.42)));
    A.add(s({ fill: A.lin(COL[0], COL[1]) }));
    A.add(A.in(s({}), circle(cx + r * 0.34, cy + r * 0.4, r * 1.15)({ fill: 'none', stroke: '#5E5244', 'stroke-width': f(r * 0.5), opacity: 0.34 }),
      circle(cx - r * 0.3, cy - r * 0.34, r * 1.1)({ fill: 'none', stroke: '#FFFFFF', 'stroke-width': f(r * 0.3), opacity: 0.35 })));
    const gr = []; for (let i = 0; i < 22; i++) { const t = i / 22 * Math.PI * 2; if (i >= 18 && i <= 21) continue; gr.push(`M${f(cx + Math.cos(t) * r * 0.86)} ${f(cy + Math.sin(t) * r * 0.86)} L${f(cx + Math.cos(t) * r * 0.99)} ${f(cy + Math.sin(t) * r * 0.99)}`); }
    A.add(A.in(s({}), line(gr.join(' '), '#6E6252', 2.4, 0.45)));
    // the bite's broken face, darker: it looks down-right... it faces up-right so a mid tone
    A.add(A.in(s({}), path('M128 54 L140 64 L146 80 L132 78 L124 66 Z')({ fill: '#B3A791', opacity: 0.8 })));
    A.add(crack([[134, 70], [118, 82], [110, 80], [98, 96], [86, 100], [76, 116], [64, 120]], 3.2, 0.6));
    A.add(crack([[98, 96], [100, 110], [94, 124]], 2.4, 0.5));
    A.add(sheen(`M${f(cx - r * 0.62)} ${f(cy - r * 0.2)} A${f(r * 0.66)} ${f(r * 0.66)} 0 0 1 ${f(cx - r * 0.16)} ${f(cy - r * 0.62)}`, 5, 0.6));
    A.add(chip(A, 156, 48, 8, 3, { under }), chip(A, 158, 150, 6.5, 5, { under }), chip(A, 145, 160, 4.5, 9, { under }));
  },
};

export const pillarBroken = {
  name: 'pillar-broken', title: 'Broken pillar', fam: 'pillars', cells: [1, 1], sc: 1.3,
  what: 'A column snapped off low: the stump’s jagged fresh break, a short shadow, and the broken pieces fallen across the plinth and off it.',
  draw(A) {
    const under = plinthUnder(), cx = 92, cy = 92, r = 48;
    A.add(stonePlinth(A));
    A.add(sheen('M38 62 V44 L44 38 H62', 4, 0.32));
    const ring = path(rounded(bitten(cx, cy, r, 48, [], 2, 0.02), 2));
    A.add(A.in(under, drop(ring, 6, 8, 0.4)));
    A.add(ring({ fill: A.lin('#D9CFBE', '#9E9280') }));
    A.add(A.in(ring({}), circle(cx + r * 0.34, cy + r * 0.4, r * 1.15)({ fill: 'none', stroke: '#5E5244', 'stroke-width': f(r * 0.5), opacity: 0.3 })));
    const gr = []; for (let i = 0; i < 20; i++) { const t = i / 20 * Math.PI * 2; gr.push(`M${f(cx + Math.cos(t) * r * 0.84)} ${f(cy + Math.sin(t) * r * 0.84)} L${f(cx + Math.cos(t) * r * 0.99)} ${f(cy + Math.sin(t) * r * 0.99)}`); }
    A.add(A.in(ring({}), line(gr.join(' '), '#6E6252', 2.4, 0.45)));
    // the break: a jagged face standing up off the stump, highest on the upper left, its own shadow across the lower stump
    const R = rng(11), bp = [];
    for (let i = 0; i < 11; i++) { const t = i / 11 * Math.PI * 2, k = 0.6 + R() * 0.24 + (i % 3 ? -0.04 : 0.06); bp.push([cx - 4 + Math.cos(t) * r * k, cy - 4 + Math.sin(t) * r * k]); }
    A.add(A.in(ring({}), drop(path(rounded(bp, 2)), 6, 8, 0.38)));
    A.add(breakFace(A, bp, cx - 4, cy - 4, 4));
    A.add(sheen('M60 74 Q66 60 80 54', 4, 0.5));
    // the fallen drum section lying off the plinth's lower right, and chips
    const drum = at(150, 154, -34, rect(-22, -15, 44, 30, 6)({ fill: A.lin('#F2EBDF', '#B5A994', 0, 0, 0, 1) }),
      line('M-18 -6 H18 M-18 3 H18', '#7A6E5E', 2, 0.4), ellipse(-22, 0, 6, 15)({ fill: A.lin('#E2D9C8', '#A99D89') }),
      rect(-22, 4, 44, 11, 5)({ fill: '#5E5244', opacity: 0.22 }));
    A.add(drum);
    A.add(chip(A, 54, 150, 7, 4, { under }), chip(A, 66, 160, 4.5, 8, { under }), chip(A, 160, 46, 6, 12, { under }));
  },
};

export const pillarToppled = {
  name: 'pillar-toppled', title: 'Fallen pillar', fam: 'pillars', cells: [2, 1], sc: 2.1,
  what: 'A whole column lying on the floor, two cells long: its drums parted at the joints, the square capital at one end, the snapped base at the other.',
  draw(A) {
    // a cylinder lying across the box: lit along its top, shaded under; three drums with gaps, the capital block on the right
    const cyl = (x, w) => { const s = rect(x, 82, w, 38, 7); return [s({ fill: A.lin3('#FBF6EC', '#E0D6C4', '#8E8270', 0.4, 0, 0, 0, 1) }),
      A.in(s({}), line(`M${x} 90 H${x + w} M${x} 99 H${x + w} M${x} 108 H${x + w}`, '#8A7E6C', 1.8, 0.45), rect(x, 112, w, 10, 0)({ fill: '#5E5244', opacity: 0.25 })),
      sheen(`M${x + 6} 87 H${x + w - 6}`, 3, 0.55)]; };
    A.add(cyl(12, 52), cyl(67, 48), cyl(118, 46));
    // the joints' dark gaps
    A.add(rect(63.5, 84, 4, 34, 2)({ fill: '#4E463C', opacity: 0.7 }), rect(114.5, 84, 4, 34, 2)({ fill: '#4E463C', opacity: 0.7 }));
    // the snapped base end on the left: a jagged break
    A.add(path('M12 82 L18 86 L13 93 L20 100 L12 107 L17 114 L12 120 L8 113 L5 101 L8 88 Z')({ fill: A.lin('#EDE6D7', '#A99D89') }));
    // the capital: a square block on its side at the right end, taller than the shaft
    A.add(slab(A, box(162, 70, 28, 62), { k: 0.8, cx: 176, cy: 101, top: ['#F4EEE2', '#C4B8A3'], faces: ['#D9D0C0', '#BDB29F', '#8E8270', '#776C5C'], rx: 3 }));
  },
};

export const statueHeadless = {
  name: 'statue-headless', title: 'Headless statue', fam: 'statues', cells: [1, 1], sc: 1.3,
  what: 'The bronze king with his head broken off at the neck: the snapped neck on his shoulders, the crowned head lying on the plinth by his feet.',
  draw(A) {
    const P = chamfer(24, 24, 152, 152, 16), top = path(rounded(inset(P, 100, 100, 0.9), 4));
    A.add(stonePlinth(A, 24, 24, 152, 152, 16));
    A.add(sheen('M34 60 V42 L42 34 H60', 4, 0.3));
    const neck = path(rounded(bitten(100, 99, 15, 14, [], 3, 0.25), 2));
    A.add(scaleFig([kingFigure(A, BRONZE, { head: false, under: top({}) }),
      drop(neck, 2, 4, 0.35), neck({ fill: A.lin('#C9A267', '#8C6A36') }), A.in(neck({}), circle(103, 102, 15)({ fill: 'none', stroke: '#173A33', 'stroke-width': 5, opacity: 0.3 })),
      circle(100, 99, 7)({ fill: '#5E4424', opacity: 0.5 })], 0.98));
    // what fell: the head (a bronze ball, its ear and the break showing) and the crown, rolled off it, lying flat on the plinth
    const hx = 52, hy = 150, H = circle(hx, hy, 14);
    A.add(A.in(top({}), drop(H, 4, 6, 0.4)), H({ fill: A.lin(BRONZE.lite[0], BRONZE.dk[1]) }), H({ fill: A.side(BRONZE.shade, 0.4) }));
    A.add(circle(hx + 6, hy + 5, 5.5)({ fill: A.lin('#C9A267', '#8C6A36') }), sheen(`M${hx - 9} ${hy - 1} A10 10 0 0 1 ${hx - 2} ${hy - 9}`, 3, 0.5));
    const cx = 146, cy = 150, band = circle(cx, cy, 13);
    A.add(A.in(top({}), drop(band, 3, 5, 0.38)), band({ fill: 'none', stroke: A.lin(BRONZE.gold[0], BRONZE.gold[1]), 'stroke-width': 7 }), circle(cx, cy, 9.5)({ fill: '#3E3228', opacity: 0.45 }));
    for (let i = 0; i < 5; i++) { const a = -1.2 + i / 5 * Math.PI * 2, x = cx + Math.cos(a) * 13, y = cy + Math.sin(a) * 13;
      A.add(circle(x, y, 3.6)({ fill: A.lin(BRONZE.gold[0], BRONZE.gold[1]) }), circle(x - 1, y - 1, 1.2)({ fill: '#FFFFFF', opacity: 0.7 })); }
  },
};

export default [pillarCracked, pillarBroken, pillarToppled, statueHeadless];
