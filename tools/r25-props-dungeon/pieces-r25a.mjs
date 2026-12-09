// Round 25, lane r25-rooms: the dungeon props redone. Pillars and statues.
// The lessons applied to every piece: no sheen strokes, no white rims or crescents, matte stone (one top-left-lit fill,
// a darker lower-right side, the part's own shadow on what lies under it); cracks are painted on and follow the form;
// pieces line up; things the game already has are reused (the statue is the Paladin's own art, turned to bronze).
import fs from 'node:fs';
import path from 'node:path';
import { INK, f, path as P, circle, ellipse, rect, poly, g, at, drop, line, smooth, rounded, scallop, chamfer, box, inset, move, slab, rng } from './lib.mjs';

const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'));
const root = path.resolve(here, '..', '..');

// ---- stone
export const PLINTH = { top: ['#ABA295', '#857B6E'], faces: ['#B7AE9F', '#958C7F', '#6C6359', '#5A5249'] };
export const COL = ['#E9E2D4', '#BDB19D'];
export function stonePlinth(A, x, y, w, h, c) {
  return slab(A, chamfer(x, y, w, h, c), { k: 0.9, cx: x + w / 2, cy: y + h / 2, top: PLINTH.top, faces: PLINTH.faces, rx: 3 });
}
// a round shaft's top seen from above: matte, lit from the top left, shaded on the lower right where it turns away;
// a shallow scallop at the rim is all the fluting that shows. Its shadow falls down-right on what's under it.
export function shaftTop(A, d, cx, cy, r, { under, lift = 1, pal = COL } = {}) {
  const s = P(d), out = [];
  if (under) out.push(A.in(under, drop(s, 12 * lift, 15 * lift, 0.36)));
  out.push(s({ fill: A.lin(pal[0], pal[1]) }));
  out.push(s({ fill: A.side('#3E3428', 0.3, 0.4) })); // the darker right side, as the heroes carry it (no crescent)
  return out;
}
const plinthUnder = (x, y, w, h, c) => P(rounded(chamfer(x, y, w, h, c), 3))({});
// one crack, painted flat: a tapering dark line, wider in the middle
export function paintCrack(pts, w = 3.2, c = '#5A5046', op = 0.75) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const t = i / (n - 1), hw = w / 2 * Math.sin(Math.PI * Math.min(1, t * 1.1 + 0.04)) + 0.25;
    L.push([pts[i][0] - dy / l * hw, pts[i][1] + dx / l * hw]); R.push([pts[i][0] + dy / l * hw, pts[i][1] - dx / l * hw]);
  }
  const all = [...L, ...R.reverse()];
  return `<path d="M${all.map((p) => f(p[0]) + ' ' + f(p[1])).join(' L')} Z" fill="${c}" opacity="${op}"/>`;
}

export const pillar = {
  name: 'pillar', title: 'Pillar', fam: 'pillars', cells: [1, 1], sc: 1.31, theme: 'crypt',
  what: 'A whole fluted column on its cut-cornered plinth, seen from straight above: the shaft’s top, matte, its shadow on the plinth.',
  draw(A) {
    const under = plinthUnder(22, 22, 156, 156, 16);
    A.add(stonePlinth(A, 22, 22, 156, 156, 16));
    A.add(shaftTop(A, scallop(96, 96, 54, 20, 0.04), 96, 96, 54, { under }));
  },
};

// a ring of points, pulled in over the bitten arcs [from, to, depth] (degrees)
export function bitten(cx, cy, r, n, bites, seed = 1, jit = 0.025) {
  const R = rng(seed), pts = [];
  for (let i = 0; i < n; i++) {
    const t = i / n * 360; let k = 1 - jit / 2 + R() * jit;
    for (const [a, b, dp] of bites) { const span = ((b - a) + 360) % 360, u = ((t - a) + 360) % 360; if (u <= span) { const m = Math.sin(u / span * Math.PI); k -= dp * (0.55 + 0.45 * m) * (0.8 + R() * 0.4) * Math.min(1, m * 4); } }
    pts.push([cx + Math.cos(t * Math.PI / 180) * r * k, cy + Math.sin(t * Math.PI / 180) * r * k]);
  }
  return pts;
}
export function chip(A, cx, cy, r, seed, { under, pal = ['#DDD5C6', '#A69A88'] } = {}) {
  const R = rng(seed), pts = [];
  for (let i = 0; i < 6; i++) { const a = (i + R() * 0.6) / 6 * Math.PI * 2, k = 0.7 + R() * 0.45; pts.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]); }
  const s = P(rounded(pts, r * 0.3));
  return [under ? A.in(under, drop(s, 2, 3, 0.32)) : drop(s, 2, 3, 0.28), s({ fill: A.lin(pal[0], pal[1]) }),
    A.in(s({}), circle(cx + r * 0.55, cy + r * 0.65, r)({ fill: '#5E5244', opacity: 0.25 }))];
}

export const pillarCracked = {
  name: 'pillar-cracked', title: 'Cracked pillar', fam: 'pillars', cells: [1, 1], sc: 1.31, theme: 'crypt',
  what: 'The column with a bite knocked out of its rim; one crack runs from the bite straight across the top to the far rim, and the chips lie under the bite.',
  draw(A) {
    const under = plinthUnder(22, 22, 156, 156, 16), cx = 96, cy = 96, r = 54;
    A.add(stonePlinth(A, 22, 22, 156, 156, 16));
    const pts = bitten(cx, cy, r, 72, [[300, 350, 0.3]], 7);
    A.add(shaftTop(A, rounded(pts, 2), cx, cy, r, { under }));
    // the bite's broken face: rough, a shade darker than the worn top, lit on its far side
    A.add(A.in(P(rounded(pts, 2))({}), P('M124 52 L138 60 L147 74 L139 79 L127 70 L120 58 Z')({ fill: '#A69A86', opacity: 0.85 })));
    // the crack starts in the bite's deepest point and runs in one line to the opposite rim, wandering a little
    // but never doubling back; a short branch off its middle
    const main = [[133, 68], [124, 76], [116, 81], [106, 90], [97, 97], [88, 106], [79, 113], [70, 122], [62, 131], [57, 137]];
    A.add(A.in(P(rounded(pts, 2))({}), paintCrack(main, 4, '#5A5046', 0.7), paintCrack([[97, 97], [99, 110], [95, 122]], 2.4, '#5A5046', 0.55)));
    // where the crack leaves the shaft it goes on down its side: on the plinth, under the column's shadow edge, in line
    A.add(A.in(under, paintCrack([[57, 137], [52, 145], [46, 152], [40, 160]], 3, '#4E463C', 0.55)));
    A.add(chip(A, 154, 46, 8, 3, { under }), chip(A, 160, 64, 5.5, 5, { under }), chip(A, 145, 36, 4.5, 9, { under }));
  },
};

export const pillarBroken = {
  name: 'pillar-broken', title: 'Broken pillar', fam: 'pillars', cells: [1, 1], sc: 1.31, theme: 'crypt',
  what: 'A column snapped off low: the stump and its rough fresh break, and the top drum fallen off the plinth beside it.',
  draw(A) {
    const under = plinthUnder(22, 22, 156, 156, 16), cx = 92, cy = 92, r = 50;
    A.add(stonePlinth(A, 22, 22, 156, 156, 16));
    const ring = bitten(cx, cy, r, 48, [], 2, 0.02);
    A.add(shaftTop(A, rounded(ring, 2), cx, cy, r, { under, lift: 0.45, pal: ['#DAD1C1', '#A89C8A'] }));
    // the break: an uneven face, standing highest on its upper left, a few big facets (not a star)
    const R = rng(21), bp = [];
    for (let i = 0; i < 9; i++) { const t = (i + R() * 0.5) / 9 * Math.PI * 2, k = 0.62 + R() * 0.28; bp.push([cx - 3 + Math.cos(t) * r * k, cy - 3 + Math.sin(t) * r * k]); }
    const bs = P(rounded(bp, 3));
    A.add(A.in(P(rounded(ring, 2))({}), drop(bs, 5, 7, 0.3)));
    A.add(bs({ fill: A.lin('#ECE5D8', '#B9AD99') }));
    A.add(A.in(bs({}), poly([[cx - 3, cy - 3], bp[3], bp[4], bp[5]])({ fill: '#6E6252', opacity: 0.2 }), poly([[cx - 3, cy - 3], bp[5], bp[6]])({ fill: '#6E6252', opacity: 0.12 })));
    // the drum that fell: lying on its side off the plinth's lower right (a short cylinder, lit along its top)
    A.add(at(150, 156, -32, drop(rect(-24, -16, 48, 32, 4), 3, 5, 0.3), rect(-24, -16, 48, 32, 4)({ fill: A.lin3('#E8E0D2', '#D3C9B7', '#968A77', 0.45, 0, 0, 0, 1) }),
      ellipse(-24, 0, 6, 16)({ fill: A.lin('#DDD4C4', '#A99D89') })));
    A.add(chip(A, 52, 152, 7, 4, { under }), chip(A, 64, 162, 4.5, 8, { under }));
  },
};

// ---- the fallen column: one cell per piece, so it can lie as long as wanted (a start, any number of middles, an end).
// The shaft runs the whole cell (x -1.9 .. 201.9 at sc 1, exactly 80 room units), its flutes in the same places in every
// piece so they run on from one to the next; the joints between drums are a plain straight groove.
// (p25-rooms: "a row of round shadows") each piece's shadow is a line of small discs every 20 units along its length
// (sh, in room units in the art's frame), their solid cores overlapping, so the game's one shadow layer joins them into
// one even band under the whole column, from piece to piece, rounding off only at the start and the end.
const SHAFT_SH = (from, to, r = 24) => { const o = []; for (let x = from; x <= to + 0.1; x += 20) o.push([x, 0, r]); return o; };
const SH = { y0: 46, y1: 154 }; // the shaft's sides (about the standing column's width)
const FL = [58, 74, 90, 106, 122, 138]; // flute lines, along the shaft
function drum(A, x0, x1, { jointL = true, jointR = true } = {}) {
  const s = rect(x0, SH.y0, x1 - x0, SH.y1 - SH.y0, 2.5), out = [];
  out.push(drop(s, 0, 9, 0.3));
  out.push(s({ fill: A.lin3('#ECE5D8', '#D6CCBA', '#8E8270', 0.42, 0, 0, 0, 1) }));
  out.push(A.in(s({}), line(FL.map((y) => `M${x0} ${y} H${x1}`).join(' '), '#7E7262', 1.6, 0.32)));
  if (jointL) out.push(rect(x0 - 0.5, SH.y0, 2.2, SH.y1 - SH.y0)({ fill: '#5E5244', opacity: 0.55 }));
  if (jointR) out.push(rect(x1 - 1.7, SH.y0, 2.2, SH.y1 - SH.y0)({ fill: '#5E5244', opacity: 0.55 }));
  return out;
}
export const fallenMid = {
  name: 'pillar-fallen-mid', title: 'Fallen pillar, middle', fam: 'pillars', cells: [1, 1], sc: 1.0, theme: 'crypt', flatSide: true, sh: SHAFT_SH(-30, 30),
  what: 'One drum of a fallen column, a cell long: lay as many as wanted between the start and the end.',
  draw(A) { A.add(drum(A, -1.9, 201.9)); },
};
export const fallenStart = {
  name: 'pillar-fallen-start', title: 'Fallen pillar, start', fam: 'pillars', cells: [1, 1], sc: 1.0, theme: 'crypt', sh: [[-30, -4, 27], ...SHAFT_SH(-10, 30)],
  what: 'The capital end of a fallen column: the square abacus block standing proud of the shaft, its moulding ring, then the shaft running on.',
  draw(A) {
    A.add(drum(A, 52, 201.9, { jointL: false }));
    // the moulding ring where shaft meets capital, a little wider than the shaft
    const ring = rect(40, SH.y0 - 6, 16, SH.y1 - SH.y0 + 12, 3);
    A.add(drop(ring, 0, 8, 0.3), ring({ fill: A.lin3('#E6DFD1', '#CFC5B3', '#8A7E6C', 0.42, 0, 0, 0, 1) }));
    // the abacus: a square block lying on its side, taller than everything else, its top face and its end face
    A.add(slab(A, box(4, 24, 40, 152), { k: 0.86, cx: 24, cy: 100, top: ['#E2DACB', '#B3A794'], faces: ['#D2C9B9', '#B6AB99', '#857A69', '#71675A'], rx: 2 }));
  },
};
export const fallenEnd = {
  name: 'pillar-fallen-end', title: 'Fallen pillar, end', fam: 'pillars', cells: [1, 1], sc: 1.0, theme: 'crypt', sh: [...SHAFT_SH(-30, -10), [6, 0, 22]],
  what: 'The broken end of a fallen column: the shaft snapped off in a rough break, a chip or two beside it.',
  draw(A) {
    const R = rng(5), br = [];
    for (let i = 0; i <= 10; i++) { const y = SH.y0 + (SH.y1 - SH.y0) * i / 10; br.push([132 + (R() - 0.5) * 22 + (i % 2 ? 8 : 0), y]); }
    const shape = P(`M-1.9 ${SH.y0} L${br.map((p) => f(p[0]) + ' ' + f(p[1])).join(' L')} L-1.9 ${SH.y1} Z`);
    A.add(drop(shape, 0, 9, 0.3), shape({ fill: A.lin3('#ECE5D8', '#D6CCBA', '#8E8270', 0.42, 0, 0, 0, 1) }));
    A.add(A.in(shape({}), line(FL.map((y) => `M-2 ${y} H160`).join(' '), '#7E7262', 1.6, 0.32)));
    A.add(rect(-2.4, SH.y0, 2.2, SH.y1 - SH.y0)({ fill: '#5E5244', opacity: 0.55 }));
    // the break's face: the end of the shaft seen a little, paler, a few facets
    const face = P(`M${br.map((p) => f(p[0] - 6) + ' ' + f(p[1])).join(' L')} L${br.slice().reverse().map((p) => f(p[0] + 3) + ' ' + f(p[1])).join(' L')} Z`);
    A.add(face({ fill: '#B9AD99' }));
    A.add(chip(A, 170, 70, 7, 11), chip(A, 164, 132, 5, 13), chip(A, 184, 100, 4, 17));
  },
};

// ---- the statues: the Paladin's own art (art/heroes/paladin.svg) cast in bronze, on a plinth two cells across
export function heroInBronze(A, name, { headless = false, s = 0.84, cx = 100, cy = 100 } = {}) {
  let t = fs.readFileSync(path.join(root, 'art', 'heroes', name + '.svg'), 'utf8');
  const pre = 'h' + name.replace(/\W/g, '') + '_';
  t = t.replace(/id="([^"]+)"/g, (m, id) => `id="${pre}${id}"`).replace(/url\(#([^)]+)\)/g, (m, id) => `url(#${pre}${id})`).replace(/href="#([^"]+)"/g, (m, id) => `href="#${pre}${id}"`);
  const defs = (t.match(/<defs>([\s\S]*?)<\/defs>/) || [, ''])[1];
  let spr = t.slice(t.indexOf(`<g id="${pre}sprite">`)); spr = spr.slice(0, spr.lastIndexOf('</svg>'));
  spr = spr.replace(/<!--[\s\S]*?-->/g, (c) => (c.includes('head') || c.includes('sallet') || c.includes('comb') ? c : ''));
  if (headless) { // drop the head, the helmet and its comb from the body (the parts after the "head" comment in #body)
    const a = spr.indexOf('<!-- head -->'), b = spr.indexOf(`<g id="${pre}arm-l"`);
    if (a < 0 || b < 0) throw new Error('head parts not found in ' + name);
    spr = spr.slice(0, a) + '</g>\n' + spr.slice(b);
  }
  spr = spr.replace(/<!--[\s\S]*?-->/g, '').replace(`id="${pre}sprite"`, `id="${pre}figure"`);
  A.defs.push(defs);
  const fid = A.def('metal', (id) => `<filter id="${id}" color-interpolation-filters="sRGB" x="-5%" y="-5%" width="110%" height="110%"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="table" tableValues="0.14 0.38 0.61 0.80"/><feFuncG type="table" tableValues="0.15 0.36 0.56 0.72"/><feFuncB type="table" tableValues="0.11 0.25 0.38 0.48"/></feComponentTransfer></filter>`);
  return `<g transform="translate(${cx} ${cy}) scale(${s}) translate(-100 -100)"><g filter="url(#${fid})">${spr}</g></g>`;
}
const STATUE_PLINTH = [4, 4, 192, 192, 18];
export const statue = {
  name: 'statue', title: 'Statue', fam: 'statues', cells: [2, 2], sc: 2.0, theme: 'crypt',
  what: 'The Paladin cast in old bronze, sword and shield, on a plinth two cells square: the hero’s own proportions, turned to metal.',
  draw(A) {
    const under = plinthUnder(...STATUE_PLINTH);
    A.add(stonePlinth(A, ...STATUE_PLINTH));
    // the figure's shadow on the plinth, then the figure
    A.add(A.in(under, `<g transform="translate(9 12)" opacity="0.32"><g transform="translate(100 100) scale(0.84) translate(-100 -100)"><circle cx="100" cy="104" r="74" fill="${INK}"/></g></g>`));
    A.add(heroInBronze(A, 'paladin'));
  },
};
export const statueHeadless = {
  name: 'statue-headless', title: 'Headless statue', fam: 'statues', cells: [2, 2], sc: 2.0, theme: 'crypt',
  what: 'The same bronze Paladin with the head broken off at the neck: the snapped neck on the shoulders, the helmeted head lying on the plinth.',
  draw(A) {
    const under = plinthUnder(...STATUE_PLINTH);
    A.add(stonePlinth(A, ...STATUE_PLINTH));
    A.add(A.in(under, `<g transform="translate(9 12)" opacity="0.3"><g transform="translate(100 100) scale(0.84) translate(-100 -100)"><ellipse cx="100" cy="112" rx="76" ry="40" fill="${INK}"/></g></g>`));
    A.add(heroInBronze(A, 'paladin', { headless: true }));
    // the neck where it snapped: a ragged bronze stump, its break paler where the metal shows
    const neck = P(rounded(bitten(100, 104, 14, 12, [], 3, 0.28), 2));
    A.add(drop(neck, 2, 4, 0.35), neck({ fill: A.lin('#A08A62', '#5E4A30') }), circle(100, 104, 8)({ fill: '#B3A27A', opacity: 0.55 }));
    // the head on the plinth by the feet: a bronze helmet seen from above, its comb along it, rolled on its side
    A.add(at(38, 160, -50, drop(ellipse(0, 0, 24, 21), 4, 6, 0.35), ellipse(0, 0, 24, 21)({ fill: A.lin('#B49A6E', '#6A5436') }),
      ellipse(0, 0, 24, 21)({ fill: A.side('#2A1E12', 0.4) }), rect(-4, -22, 8, 44, 4)({ fill: A.lin('#C9B080', '#8A7048') })));
  },
};

export default [pillar, pillarCracked, pillarBroken, fallenStart, fallenMid, fallenEnd, statue, statueHeadless];
