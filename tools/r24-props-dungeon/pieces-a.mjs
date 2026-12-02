// The first three pieces (the study): a whole pillar, a king's statue, a well.
import { INK, f, path, circle, ellipse, rect, poly, g, at, drop, sheen, line, smooth, rounded, scallop, chamfer, box, inset, move, slab, tier, hollow, crack,
  STONE, WOOD, IRON } from './lib.mjs';

// the fluted shaft: scalloped rim, light wedges on the lobes, the shade on the lower right
export function shaft(A, cx, cy, r, n, top = STONE.pale, rot = 0) {
  const d = scallop(cx, cy, r, n, 0.07, rot), sh = path(d), w = [];
  for (let i = 0; i < n; i++) { const a = rot + (i + 0.5) / n * Math.PI * 2, s = 0.5 / n * Math.PI * 2 * 0.55; w.push(`<path d="M${f(cx)} ${f(cy)} L${f(cx + Math.cos(a - s) * r * 1.3)} ${f(cy + Math.sin(a - s) * r * 1.3)} L${f(cx + Math.cos(a + s) * r * 1.3)} ${f(cy + Math.sin(a + s) * r * 1.3)} Z" fill="#FFFFFF" opacity="0.24"/>`); }
  return [sh({ fill: A.lin(top[0], top[1]) }), A.in(sh({}), w, circle(cx + r * 0.3, cy + r * 0.36, r * 1.12)({ fill: 'none', stroke: '#5E5244', 'stroke-width': f(r * 0.42), opacity: 0.3 }))];
}
// the square plinth every standing stone thing sits on
export function plinth(A, x, y, w, h, { c = 0, k = 0.9, rx = 5, pal = STONE } = {}) {
  const pts = c ? chamfer(x, y, w, h, c) : box(x, y, w, h);
  return slab(A, pts, { k, cx: x + w / 2, cy: y + h / 2, top: pal.side, faces: ['#CFC6B6', '#B3A999', '#7E7466', '#6A6054'], rx });
}

export const pillarWhole = {
  name: 'pillar', title: 'Pillar', fam: 'pillars', cells: [1, 1], sc: 1.2,
  what: 'A whole fluted column on a square plinth, seen from straight above: plinth, round base ring, the fluted shaft, its flat top.',
  draw(A) {
    const base = circle(100, 100, 59), top = circle(100, 100, 35);
    A.add(plinth(A, 28, 28, 144, 144));
    A.add(A.in(rect(28, 28, 144, 144)({}), drop(base, 6, 8, 0.3)));
    A.add(tier(A, 100, 100, 59, 53, { side: STONE.side, top: STONE.top }));
    A.add(A.in(circle(100, 100, 53)({}), drop(path(scallop(100, 100, 47, 16)), 4, 6, 0.26)));
    A.add(shaft(A, 100, 100, 47, 16));
    A.add(circle(100, 100, 37.5)({ fill: '#9C907E' }), top({ fill: A.lin('#F6F0E4', '#CFC4B0') }));
    A.add(A.in(top({}), circle(104, 105, 35)({ fill: 'none', stroke: '#6E6354', 'stroke-width': 7, opacity: 0.2 })));
    A.add(circle(100, 100, 7)({ fill: '#A3977F' }), circle(101, 101.2, 4.6)({ fill: '#6E6354' }));
    A.add(sheen('M76 88 A27 27 0 0 1 96 73', 4.5, 0.6));
    A.add(sheen('M36 60 V36 H60', 4, 0.28));
  },
};

// ---- a stone figure seen from above (the heroes' build: cloak behind, shoulders, head; front = +y)
export const FIG = { lite: ['#F1EBDF', '#C4B9A6'], mid: ['#DDD5C6', '#A99E8C'], dk: ['#C2B8A6', '#8E8372'], shade: '#5E5548' };
const part = (A, shape, pal, { dropOn = null, d = [0, 4, 0.3], sideOp = 0.38 } = {}) => [
  dropOn ? A.in(dropOn, drop(shape, d[0], d[1], d[2])) : null,
  shape({ fill: A.lin(pal[0], pal[1], 0, 0, 0.5, 1) }), shape({ fill: A.side(FIG.shade, sideOp) })];

export function kingFigure(A, { head = true, under } = {}) {
  // everything the figure's shadows may fall on (the plinth top + the figure itself)
  const cloak = path('M56 100 C44 86 42 62 54 46 Q66 32 79 42 Q90 31 100 40 Q110 31 121 42 Q134 32 146 46 C158 62 156 86 144 100 Z');
  const shoulders = path('M50 106 C50 90 70 85 100 85 C130 85 150 90 150 106 C150 122 130 127 100 127 C70 127 50 122 50 106 Z');
  const paulL = ellipse(60, 107, 16, 19), paulR = ellipse(140, 107, 16, 19);
  const armL = path('M52 112 C50 128 62 142 84 147 L92 150 L96 136 L88 133 C76 130 70 122 70 112 Z');
  const armR = path('M148 112 C150 128 138 142 116 147 L108 150 L104 136 L112 133 C124 130 130 122 130 112 Z');
  const blade = path('M92.5 150 L107.5 150 L105 170 L100 178 L95 170 Z');
  const guard = path(rounded([[74, 146], [126, 146], [128, 150.5], [126, 155], [74, 155], [72, 150.5]], 3));
  const fists = path('M84 131 H116 Q121 131 121 137 V145 Q121 150 116 150 H84 Q79 150 79 145 V137 Q79 131 84 131 Z');
  const pommel = circle(100, 133, 7.5);
  const headS = path('M100 66 C120 66 132 80 132 99 C132 114 124 125 114 130 C109 132.5 104.5 133.5 100 133.5 C95.5 133.5 91 132.5 86 130 C76 125 68 114 68 99 C68 80 80 66 100 66 Z');
  const out = [];
  out.push(part(A, cloak, FIG.dk, { dropOn: under, d: [4, 6, 0.3] }));
  out.push(A.in(cloak({}), line('M100 38 C97 58 97 80 100 100', '#7E7466', 4, 0.45), line('M76 42 C70 60 70 82 74 100', '#7E7466', 3, 0.3), line('M124 42 C130 60 130 82 126 100', '#7E7466', 3, 0.3)));
  // the sword, point down on the plinth in front of him, leaning out a touch so the blade shows
  out.push(part(A, blade, FIG.lite, { dropOn: under, d: [3, 4, 0.3] }), A.in(blade({}), rect(100, 140, 12, 44)({ fill: FIG.shade, opacity: 0.3 })));
  out.push(part(A, guard, FIG.mid, { dropOn: under, d: [3, 5, 0.3] }));
  out.push(part(A, armL, FIG.mid, { dropOn: under }), part(A, armR, FIG.mid, { dropOn: under }));
  out.push(part(A, shoulders, FIG.mid, { dropOn: under }));
  out.push(part(A, paulL, FIG.lite), part(A, paulR, FIG.lite));
  out.push(A.in(paulL({}), ellipse(60, 120, 16, 9)({ fill: '#8E8372', opacity: 0.4 })), A.in(paulR({}), ellipse(140, 120, 16, 9)({ fill: '#8E8372', opacity: 0.45 })));
  out.push(part(A, fists, FIG.lite, { dropOn: under, d: [0, 4, 0.3] }), line('M100 139 V150', '#8E8372', 2.5, 0.6));
  out.push(drop(pommel, 0, 3, 0.25), pommel({ fill: A.lin(FIG.lite[0], FIG.mid[1]) }));
  if (head) {
    out.push(A.in(g({}, shoulders({}), paulL({}), paulR({}), cloak({}), fists({})), drop(headS, 0, 5, 0.32)));
    out.push(part(A, headS, FIG.lite, { sideOp: 0.34 }));
    // the crown: a band round the top of the head, its points outward
    const pts = []; const n = 9;
    for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i / (n * 2) * Math.PI * 2, r = i % 2 ? 23.5 : 30.5; pts.push([100 + Math.cos(a) * r, 93 + Math.sin(a) * r * 0.98]); }
    const crown = path(rounded(pts, 2.5));
    out.push(A.in(headS({}), drop(crown, 0, 4, 0.28)), crown({ fill: A.lin('#CFC6B6', '#8E8372') }), circle(100, 93, 18.5)({ fill: A.lin('#EDE6D9', '#BDB29F') }));
    out.push(A.in(circle(100, 93, 18.5)({}), circle(103, 97, 19)({ fill: 'none', stroke: FIG.shade, 'stroke-width': 6, opacity: 0.22 })));
    out.push(sheen('M86 88 A15 15 0 0 1 97 78', 3.5, 0.55));
    // the beard's point over the chest, a line for the brow under the crown
    out.push(line('M90 124 Q100 130 110 124', '#8E8372', 2.5, 0.55));
  }
  return out;
}

export const statueKing = {
  name: 'statue-king', title: 'Statue', fam: 'statues', cells: [1, 1], sc: 1.2,
  what: 'A stone king on a cut-cornered plinth, seen from above like the heroes: crown, cloak, both hands on a sword set point down before him.',
  draw(A) {
    const P = chamfer(26, 26, 148, 148, 16), top = path(rounded(inset(P, 100, 100, 0.9), 4));
    A.add(plinth(A, 26, 26, 148, 148, { c: 16 }));
    A.add(sheen('M36 62 V44 L44 36 H62', 4, 0.3));
    A.add(scaleFig(kingFigure(A, { under: top({}) })));
  },
};
// the figure is drawn in the heroes' proportions and set on its plinth a little smaller
export const scaleFig = (m, s = 0.94, cx = 100, cy = 104) => `<g transform="translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy - 6})">${m.flat(9).filter(Boolean).join('')}</g>`;

export const well = {
  name: 'well', title: 'Well', fam: 'water', cells: [1, 1], sc: 1.25,
  what: 'A round well: a ring of cut stones, the dark shaft with water far down, a windlass across it with its rope, crank and bucket.',
  draw(A) {
    const hole = circle(100, 100, 44), ringTop = circle(100, 100, 69);
    A.add(circle(100, 100, 76)({ fill: A.rad(STONE.side[0], STONE.side[1], 0.32, 0.3, 0.85) }));
    A.add(A.in(circle(100, 100, 76)({}), circle(110, 113, 76)({ fill: 'none', stroke: INK, 'stroke-width': 20, opacity: 0.16 })));
    A.add(ringTop({ fill: A.lin(STONE.top[0], STONE.top[1]) }));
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
    A.add(`<path d="M177 99.5 H190 V121" fill="none" stroke="${IRON.dark}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M177 98.5 H189" fill="none" stroke="${IRON.lite}" stroke-width="2" stroke-linecap="round" opacity="0.7"/>`);
    A.add(rect(185.5, 116, 9, 15, 4)({ fill: A.lin(WOOD.top[0], WOOD.top[1]) }));
  },
};

export default [pillarWhole, statueKing, well];
