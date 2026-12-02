// The first three pieces (the study): a whole pillar, a king's statue, a well.
import { INK, f, path, circle, ellipse, rect, poly, g, at, drop, sheen, line, smooth, rounded, scallop, chamfer, box, inset, move, slab, tier, hollow, crack,
  STONE, WOOD, IRON } from './lib.mjs';

// the fluted shaft: scalloped rim, light wedges on the lobes, the shade on the lower right
export function shaft(A, cx, cy, r, n, top = STONE.pale, rot = 0) {
  const d = scallop(cx, cy, r, n, 0.1, rot), sh = path(d), w = [];
  for (let i = 0; i < n; i++) { const a = rot + (i + 0.5) / n * Math.PI * 2, s = 0.5 / n * Math.PI * 2 * 0.55; w.push(`<path d="M${f(cx)} ${f(cy)} L${f(cx + Math.cos(a - s) * r * 1.3)} ${f(cy + Math.sin(a - s) * r * 1.3)} L${f(cx + Math.cos(a + s) * r * 1.3)} ${f(cy + Math.sin(a + s) * r * 1.3)} Z" fill="#FFFFFF" opacity="0.24"/>`); }
  return [sh({ fill: A.lin(top[0], top[1]) }), A.in(sh({}), w, circle(cx + r * 0.3, cy + r * 0.36, r * 1.12)({ fill: 'none', stroke: '#5E5244', 'stroke-width': f(r * 0.42), opacity: 0.3 }))];
}
// the square plinth every standing stone thing sits on
export function plinth(A, x, y, w, h, { c = 0, k = 0.9, rx = 5, pal = STONE } = {}) {
  const pts = c ? chamfer(x, y, w, h, c) : box(x, y, w, h);
  return slab(A, pts, { k, cx: x + w / 2, cy: y + h / 2, top: pal.side, faces: ['#CFC6B6', '#B3A999', '#7E7466', '#6A6054'], rx });
}

// the dungeon's cut stone, a step darker than the columns that stand on it so the column's top reads as the high thing
export const PLINTH = { top: ['#ABA295', '#7E7468'], faces: ['#BDB4A6', '#958C7F', '#685F55', '#554D44'] };
export const COL = ['#F6F0E5', '#C9BDA8'];
// a column's fluted top with its shadow thrown down-right on whatever lies under it (under = a clip shape)
export function columnTop(A, cx, cy, r, { under, n = 22, lift = 1, top = COL } = {}) {
  const d = scallop(cx, cy, r, n, 0.045), sh = path(d), out = [];
  if (under) out.push(A.in(under, drop(sh, 13 * lift, 16 * lift, 0.42)));
  out.push(sh({ fill: A.lin(top[0], top[1]) }));
  // the round shaft's own shade: dark on the lower right where it turns from the light, bright on the upper left
  out.push(A.in(sh({}), circle(cx + r * 0.34, cy + r * 0.4, r * 1.15)({ fill: 'none', stroke: '#5E5244', 'stroke-width': f(r * 0.5), opacity: 0.34 }),
    circle(cx - r * 0.3, cy - r * 0.34, r * 1.1)({ fill: 'none', stroke: '#FFFFFF', 'stroke-width': f(r * 0.3), opacity: 0.35 })));
  const gr = [];
  for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; gr.push(`M${f(cx + Math.cos(t) * r * 0.86)} ${f(cy + Math.sin(t) * r * 0.86)} L${f(cx + Math.cos(t) * r * 0.99)} ${f(cy + Math.sin(t) * r * 0.99)}`); }
  out.push(A.in(sh({}), line(gr.join(' '), '#6E6252', 2.4, 0.45)));
  out.push(sheen(`M${f(cx - r * 0.62)} ${f(cy - r * 0.2)} A${f(r * 0.66)} ${f(r * 0.66)} 0 0 1 ${f(cx - r * 0.16)} ${f(cy - r * 0.62)}`, 5, 0.6));
  return out;
}
export function stonePlinth(A, x = 30, y = 30, w = 140, h = 140, c = 14) {
  return slab(A, chamfer(x, y, w, h, c), { k: 0.9, cx: x + w / 2, cy: y + h / 2, top: PLINTH.top, faces: PLINTH.faces, rx: 3 });
}

export const pillarWhole = {
  name: 'pillar', title: 'Pillar', fam: 'pillars', cells: [1, 1], sc: 1.2,
  what: 'A whole fluted column on its cut-cornered plinth, seen from straight above: the shaft’s fluted top, its shadow thrown on the plinth.',
  draw(A) {
    const P = chamfer(30, 30, 140, 140, 14), under = path(rounded(P, 3))({});
    A.add(stonePlinth(A));
    A.add(sheen('M38 62 V44 L44 38 H62', 4, 0.32));
    A.add(columnTop(A, 96, 96, 52, { under }));
  },
};

// ---- a figure seen from above (the heroes' build: cloak behind, shoulders, head; front = +y). Old bronze gone green,
// its worn high points polished back to gold-brown: the colour keeps it apart from the grey plinth and floor at game size.
export const BRONZE = { lite: ['#A8DCC6', '#5BA592'], mid: ['#86C4AE', '#468A79'], dk: ['#6AAA96', '#2F6A5C'], shade: '#173A33', line: '#2C5E52',
  gold: ['#FBE39A', '#C38E36'], goldDk: '#8A5E1E' };
export const STONEFIG = { lite: ['#F1EBDF', '#BFB4A1'], mid: ['#DDD5C6', '#A2978A'], dk: ['#C2B8A6', '#857A6A'], shade: '#4E463C', line: '#7E7466',
  gold: ['#F1EBDF', '#BFB4A1'], goldDk: '#7E7466' };
const part = (A, P, shape, pal, { dropOn = null, d = [0, 4, 0.3], sideOp = 0.42 } = {}) => [
  dropOn ? A.in(dropOn, drop(shape, d[0], d[1], d[2])) : null,
  shape({ fill: A.lin(pal[0], pal[1], 0, 0, 0.5, 1) }), shape({ fill: A.side(P.shade, sideOp) })];

export const KING = {
  cloak: path('M52 104 C40 84 40 58 56 45 C70 35 86 34 100 34 C114 34 130 35 144 45 C160 58 160 84 148 104 Z'),
  shoulders: path('M48 106 C48 89 70 84 100 84 C130 84 152 89 152 106 C152 123 130 128 100 128 C70 128 48 123 48 106 Z'),
  paulL: ellipse(58, 106, 17, 20), paulR: ellipse(142, 106, 17, 20),
  armL: path('M50 112 C48 130 62 144 86 148 L93 150 L96 135 L88 132 C76 129 70 121 70 112 Z'),
  armR: path('M150 112 C152 130 138 144 114 148 L107 150 L104 135 L112 132 C124 129 130 121 130 112 Z'),
  blade: path('M93.5 156 L106.5 156 L105 172 L100 181 L95 172 Z'),
  guard: path(rounded([[74, 150], [126, 150], [129, 155], [126, 160], [74, 160], [71, 155]], 3.5)),
  fists: path('M85 128 H115 Q120 128 120 134 V143 Q120 149 115 149 H85 Q80 149 80 143 V134 Q80 128 85 128 Z'),
  head: circle(100, 99, 31),
};
export function kingFigure(A, P, { head = true, under } = {}) {
  const K = KING, out = [];
  out.push(part(A, P, K.cloak, P.dk, { dropOn: under, d: [5, 7, 0.32] }));
  out.push(A.in(K.cloak({}), line('M100 36 C98 56 98 78 100 98', P.line, 4, 0.5), line('M74 42 C66 58 64 80 68 100', P.line, 3.5, 0.45), line('M126 42 C134 58 136 80 132 100', P.line, 3.5, 0.5)));
  out.push(part(A, P, K.blade, P.lite, { dropOn: under, d: [4, 5, 0.32] }), A.in(K.blade({}), rect(100, 140, 12, 44)({ fill: P.shade, opacity: 0.35 })));
    out.push(part(A, P, K.armL, P.mid, { dropOn: under, d: [3, 6, 0.32] }), part(A, P, K.armR, P.mid, { dropOn: under, d: [3, 6, 0.32] }));
  out.push(part(A, P, K.shoulders, P.dk, { dropOn: under, d: [3, 6, 0.32] }));
  out.push(part(A, P, K.paulL, P.lite), part(A, P, K.paulR, P.lite));
  out.push(A.in(K.paulL({}), ellipse(58, 121, 17, 9)({ fill: P.shade, opacity: 0.28 })), A.in(K.paulR({}), ellipse(142, 121, 17, 9)({ fill: P.shade, opacity: 0.34 })));
  out.push(part(A, P, K.guard, P.gold, { dropOn: under, d: [3, 6, 0.34] }));
  out.push(part(A, P, K.fists, P.lite, { dropOn: under, d: [1, 5, 0.34] }), line('M100 136 V149', P.line, 2.5, 0.7));
  const pommel = circle(100, 132, 7.5);
  out.push(drop(pommel, 1, 3, 0.3), pommel({ fill: A.lin(P.gold[0], P.gold[1]) }));
  if (head) {
    out.push(A.in(g({}, K.shoulders({}), K.paulL({}), K.paulR({}), K.cloak({}), K.fists({})), drop(K.head, 3, 8, 0.48)));
    out.push(part(A, P, K.head, P.lite, { sideOp: 0.36 }));
    // the crown seen from above: a thick gold band round the crown of the head, five points standing up from it
    const band = circle(100, 95, 21.5), hair = circle(100, 95, 15);
    out.push(A.in(K.head({}), drop(band, 2, 4, 0.3)));
    out.push(band({ fill: 'none', stroke: A.lin(P.gold[0], P.gold[1]), 'stroke-width': 9 }));
    out.push(band({ fill: 'none', stroke: P.goldDk, 'stroke-width': 1.4, opacity: 0.5, transform: 'translate(0 0)' }));
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i / 5 * Math.PI * 2, x = 100 + Math.cos(a) * 21.5, y = 95 + Math.sin(a) * 21.5;
      out.push(circle(x + 1, y + 1.6, 5.2)({ fill: P.goldDk, opacity: 0.6 }), circle(x, y, 4.6)({ fill: A.lin(P.gold[0], P.gold[1]) }), circle(x - 1.4, y - 1.4, 1.5)({ fill: '#FFFFFF', opacity: 0.7 })); }
    out.push(hair({ fill: A.lin(P.mid[0], P.dk[1]) }), A.in(hair({}), circle(103, 98, 15)({ fill: 'none', stroke: P.shade, 'stroke-width': 5, opacity: 0.3 })));
    out.push(sheen('M80 86 A22 22 0 0 1 90 76', 3.5, 0.5));
    out.push(line('M86 124 Q100 131 114 124', P.line, 3, 0.6));
  }
  return out;
}

export const statueKing = {
  name: 'statue-king', title: 'Statue', fam: 'statues', cells: [1, 1], sc: 1.3,
  what: 'An old bronze king gone green on a cut-cornered plinth, seen from above like the heroes: crown, cloak, both hands on a sword set point down.',
  draw(A) {
    const P = chamfer(24, 24, 152, 152, 16), top = path(rounded(inset(P, 100, 100, 0.9), 4));
    A.add(stonePlinth(A, 24, 24, 152, 152, 16));
    A.add(sheen('M34 60 V42 L42 34 H60', 4, 0.3));
    A.add(scaleFig(kingFigure(A, BRONZE, { under: top({}) }), 0.98));
  },
};
// the figure is drawn in the heroes' proportions and set on its plinth a little smaller
export const scaleFig = (m, s = 0.94, cx = 100, cy = 104) => `<g transform="translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy - 6})">${m.flat(9).filter(Boolean).join('')}</g>`;

export const well = {
  name: 'well', title: 'Well', fam: 'water', cells: [1, 1], sc: 1.25,
  what: 'A round well: a ring of cut stones, the dark shaft with water far down, a windlass across it with its rope, crank and bucket.',
  draw(A) {
    const hole = circle(100, 100, 44), ringTop = circle(100, 100, 69);
    A.add(circle(100, 100, 76)({ fill: A.rad('#B3A99B', '#6E655A', 0.32, 0.3, 0.85) }));
    A.add(A.in(circle(100, 100, 76)({}), circle(110, 113, 76)({ fill: 'none', stroke: INK, 'stroke-width': 20, opacity: 0.16 })));
    A.add(ringTop({ fill: A.lin('#E6DFD2', '#A79C8D') }));
    const joints = [], tones = [];
    for (let i = 0; i < 9; i++) {
      const a = 0.2 + i / 9 * Math.PI * 2, b = 0.2 + (i + 1) / 9 * Math.PI * 2;
      joints.push(`M${f(100 + Math.cos(a) * 44)} ${f(100 + Math.sin(a) * 44)} L${f(100 + Math.cos(a) * 69)} ${f(100 + Math.sin(a) * 69)}`);
      if (i % 3 !== 1) tones.push(`<path d="M100 100 L${f(100 + Math.cos(a) * 90)} ${f(100 + Math.sin(a) * 90)} L${f(100 + Math.cos(b) * 90)} ${f(100 + Math.sin(b) * 90)} Z" fill="${i % 3 ? '#5E5548' : '#FFFFFF'}" opacity="${i % 3 ? 0.1 : 0.16}"/>`);
    }
    A.add(A.in(ringTop({}), tones), line(joints.join(' '), '#7A6F62', 2.6, 0.6));
    A.add(sheen('M42 78 A62 62 0 0 1 84 40', 5, 0.4));
    // the shaft: the inner stone face, then the dark, the water a long way down
    A.add(circle(100, 100, 47)({ fill: '#6A6054' }), hole({ fill: '#2A2630' }));
    A.add(circle(101, 103, 27)({ fill: A.rad('#4E93B4', '#234A62', 0.4, 0.4, 0.7) }));
    A.add(ellipse(92, 96, 9, 3, -30)({ fill: '#CDEFFF', opacity: 0.55 }));
    A.add(A.in(hole({}), circle(108, 110, 46)({ fill: 'none', stroke: '#17141C', 'stroke-width': 22, opacity: 0.55 }), circle(92, 90, 50)({ fill: 'none', stroke: '#17141C', 'stroke-width': 16, opacity: 0.5 })));
    // the bucket hanging in the mouth of the shaft
    const bk = circle(108, 121, 15.5);
    A.add(A.in(hole({}), drop(bk, 5, 7, 0.4)));
    A.add(bk({ fill: A.rad(WOOD.top[0], WOOD.faces[2], 0.36, 0.34, 0.8) }), circle(108, 121, 13.6)({ fill: 'none', stroke: A.lin(IRON.top[0], IRON.top[1]), 'stroke-width': 3.4 }));
    A.add(circle(108, 121, 10.5)({ fill: '#3C2618' }), circle(108.6, 122, 8.6)({ fill: A.rad('#8FD3EE', '#3E86AC', 0.4, 0.4, 0.7) }), ellipse(105, 119, 3.4, 1.4, -30)({ fill: '#FFFFFF', opacity: 0.7 }));
    A.add(line('M93.5 121 Q108 110 122.5 121', '#4A454E', 2.6, 1));
    // the windlass: two posts on the ring, the roller across, the rope wound on it, the crank
    const roller = rect(30, 92, 140, 15, 5), post = (x) => slab(A, box(x - 11, 88, 22, 23), { k: 0.74, cx: x, cy: 99.5, top: WOOD.top, faces: WOOD.faces, rx: 2 });
    A.add(A.in(circle(100, 100, 76)({}), drop(roller, 5, 9, 0.34)));
    A.add(line('M108 107 V114', '#C9A66B', 3.2, 1, 'butt'));
    A.add(roller({ fill: A.lin3('#E9B678', '#B97C46', '#7A4B28', 0.45) }));
    A.add(A.in(roller({}), line('M34 96 H166', '#FFFFFF', 2.5, 0.3)));
    const coil = rect(84, 89.5, 34, 20, 5);
    A.add(coil({ fill: A.lin3('#F0DCA8', '#D2B278', '#8E7244', 0.45) }));
    A.add(A.in(coil({}), line('M88 86 L92 113 M94.5 86 L98.5 113 M101 86 L105 113 M107.5 86 L111.5 113 M114 86 L118 113', '#7A5E34', 1.8, 0.65, 'butt')));
    A.add(post(34), post(166));
    A.add(`<path d="M177 99.5 H186 V118" fill="none" stroke="${IRON.dark}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M177 98.5 H185" fill="none" stroke="${IRON.lite}" stroke-width="2" stroke-linecap="round" opacity="0.7"/>`);
    A.add(rect(181.5, 113, 9, 14, 4)({ fill: A.lin(WOOD.top[0], WOOD.top[1]) }));
  },
};

export default [pillarWhole, statueKing, well];
