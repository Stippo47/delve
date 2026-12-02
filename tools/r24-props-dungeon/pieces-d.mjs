// Stone and iron: an altar, a sarcophagus with its effigy, a grave, a candelabrum, a cage, an anvil, a forge, a pile of
// cut stone, a broken half wall, a heap of bones, a hoard. Light (a candle's, the forge's) goes in #light, outside the ink.
import { INK, f, path, circle, ellipse, rect, poly, g, at, drop, sheen, line, rounded, chamfer, box, inset, move, turn, slab, rng, flame, crack, hollow,
  WOOD, DARKWOOD, IRON, GOLD, FIRE, BONE, CLOTH } from './lib.mjs';
import { stonePlinth, PLINTH, kingFigure, STONEFIG } from './pieces-a.mjs';
import { chip, bitten } from './pieces-b.mjs';

const STONE_FACES = PLINTH.faces;
const candle = (A, x, y, r = 6) => [drop(circle(x, y, r), 1.5, 2.5, 0.35), circle(x, y, r)({ fill: A.lin('#FFF6E0', '#D9C8A4') }),
  circle(x, y, r * 0.55)({ fill: '#E9DCC0' }), flame(x, y + 1, r * 0.62, FIRE.out), flame(x, y + 0.5, r * 0.36, FIRE.in)];

export const altar = {
  name: 'altar', title: 'Altar', fam: 'shrines', cells: [1, 1], sc: 1.5,
  what: 'A stone altar block with a red cloth laid down its middle and over its front edge, a gold chalice, a candle burning at each back corner.',
  draw(A) {
    const P = chamfer(26, 44, 148, 112, 10), T = path(rounded(inset(P, 100, 100, 0.92), 3))({});
    A.light.push(circle(48, 64, 40)({ fill: A.glow('#FFC86A', 0.45) }), circle(152, 64, 40)({ fill: A.glow('#FFC86A', 0.45) }));
    A.add(slab(A, P, { k: 0.92, cx: 100, cy: 100, top: PLINTH.top, faces: STONE_FACES, rx: 3 }));
    // the cloth: down the middle, hanging over the front edge
    const cloth = path('M76 46 H124 V158 L118 166 L112 158 L106 166 L100 158 L94 166 L88 158 L82 166 L76 158 Z');
    A.add(A.in(T, drop(cloth, 3, 4, 0.3)), cloth({ fill: A.lin(CLOTH.red[0], CLOTH.red[1], 0, 0, 0.6, 1) }), cloth({ fill: A.side(CLOTH.redDk, 0.5) }));
    A.add(line('M80 50 V154 M120 50 V154', '#F2C14E', 3, 0.9, 'butt'), rect(76, 148, 48, 8)({ fill: CLOTH.redDk, opacity: 0.45 }));
    // the chalice: a gold cup seen from above, its rim and the wine in it
    const cup = circle(100, 96, 15);
    A.add(drop(cup, 3, 5, 0.38), cup({ fill: A.lin(GOLD.top[0], GOLD.top[1]) }), circle(100, 96, 10.5)({ fill: '#5E1420' }), ellipse(96.5, 92.5, 4, 1.6, -35)({ fill: '#FFFFFF', opacity: 0.45 }), circle(100, 96, 13)({ fill: 'none', stroke: GOLD.dark, 'stroke-width': 1.2, opacity: 0.5 }));
    A.add(candle(A, 48, 64, 9), candle(A, 152, 64, 9), candle(A, 40, 84, 6));
    A.add(sheen('M36 52 H64', 3.5, 0.35));
  },
};

export const sarcophagus = {
  name: 'sarcophagus', title: 'Sarcophagus', fam: 'graves', cells: [2, 1], sc: 2.0,
  what: 'A long stone tomb, its heavy lid carved with the dead king lying in state: crown, hands folded on his sword.',
  draw(A) {
    const P = chamfer(8, 52, 184, 96, 8);
    A.add(slab(A, P, { k: 0.95, cx: 100, cy: 100, top: ['#9E9588', '#7A7064'], faces: STONE_FACES, rx: 3 }));
    // the lid: a raised slab with a moulded edge
    const L = chamfer(16, 60, 168, 80, 6), Lp = path(rounded(L, 3));
    A.add(drop(Lp, 3, 5, 0.35), slab(A, L, { k: 0.92, cx: 100, cy: 100, top: ['#ABA295', '#857B6F'], faces: ['#C9C1B3', '#A9A092', '#7E7466', '#6A6054'], rx: 3 }));
    // the effigy: the statue king in stone, laid on his back (head to the left), low on the lid
    const top = path(rounded(inset(L, 100, 100, 0.92), 3))({});
    A.add(`<g transform="translate(100 100) rotate(-90) scale(0.58 0.92) translate(-100 -110)">${kingFigure(A, STONEFIG, { under: `<rect x="-200" y="-200" width="600" height="600"/>` }).flat(9).filter(Boolean).join('')}</g>`);
    A.add(sheen('M22 66 H90', 3, 0.4));
  },
};

export const grave = {
  name: 'grave', title: 'Grave', fam: 'graves', cells: [1, 1], sc: 1.3,
  what: 'A flat stone grave slab with a cross cut in it, and the round-topped headstone standing at its head, leaning a little.',
  draw(A) {
    const S = chamfer(50, 66, 100, 118, 6);
    A.add(slab(A, S, { k: 0.92, cx: 100, cy: 125, top: ['#B9B0A3', '#8C8276'], faces: STONE_FACES, rx: 3 }));
    A.add(rect(94, 92, 12, 70, 2)({ fill: '#5E5548', opacity: 0.55 }), rect(76, 108, 48, 12, 2)({ fill: '#5E5548', opacity: 0.55 }));
    A.add(rect(95.5, 93.5, 12, 70, 2)({ fill: '#FFFFFF', opacity: 0.0 }), line('M93 92 V162 M75 108 H93', '#FFFFFF', 1.4, 0.3));
    A.add(crack([[134, 150], [124, 160], [128, 176]], 2.2, 0.5));
    // the headstone: seen from above it is a thick slab, rounded on top; its top face and the slope of its front
    const H = [[40, 36], [160, 30], [162, 56], [42, 62]];
    A.add(A.in(path(rounded(S, 3))({}), drop(path(rounded(H, 6)), 4, 8, 0.4)));
    A.add(slab(A, H, { k: 0.8, cx: 101, cy: 46, top: ['#E2DACC', '#AFA493'], faces: ['#D5CCBD', '#B7AD9D', '#81776A', '#6C6357'], rx: 6 }));
    A.add(sheen('M50 42 L110 38', 3, 0.5));
  },
};

export const candelabra = {
  name: 'candelabra', title: 'Candelabrum', fam: 'lights', cells: [1, 1], sc: 1.6,
  what: 'A tall iron candle stand seen from above: five arms curling out from its stem, a burning candle on each, light pooled round it.',
  draw(A) {
    A.light.push(circle(100, 100, 92)({ fill: A.glow('#FFB34A', 0.4) }));
    const feet = [0, 1, 2].map((i) => { const a = Math.PI / 2 + i / 3 * Math.PI * 2; return path(`M100 100 L${f(100 + Math.cos(a - 0.12) * 62)} ${f(100 + Math.sin(a - 0.12) * 62)} Q${f(100 + Math.cos(a) * 72)} ${f(100 + Math.sin(a) * 72)} ${f(100 + Math.cos(a + 0.12) * 62)} ${f(100 + Math.sin(a + 0.12) * 62)} Z`); });
    const arms = [], cups = [];
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i / 5 * Math.PI * 2 + 0.3, x = 100 + Math.cos(a) * 46, y = 100 + Math.sin(a) * 46; arms.push(`M100 100 Q${f(100 + Math.cos(a + 0.5) * 30)} ${f(100 + Math.sin(a + 0.5) * 30)} ${f(x)} ${f(y)}`); cups.push([x, y]); }
    A.add(`<path d="${arms.join(' ')}" fill="none" stroke="${IRON.dark}" stroke-width="7" stroke-linecap="round"/><path d="${arms.join(' ')}" fill="none" stroke="${IRON.lite}" stroke-width="2.4" stroke-linecap="round" opacity="0.6" transform="translate(-1 -1)"/>`);
    A.add(circle(100, 100, 12)({ fill: A.lin(IRON.lite, IRON.dark) }), circle(98, 98, 5)({ fill: '#FFFFFF', opacity: 0.25 }));
    for (const [x, y] of cups) A.add(circle(x, y, 11)({ fill: A.lin(IRON.lite, IRON.dark) }), candle(A, x, y, 7.5));
  },
};

export const cage = {
  name: 'cage', title: 'Cage', fam: 'iron', cells: [1, 1], sc: 1.4,
  what: 'A round iron cage seen from above, its bars bowing up to the ring it hangs by; through them, the bones of whoever was left in it.',
  draw(A) {
    const base = circle(100, 100, 72);
    A.add(base({ fill: A.rad('#6A6470', '#2E2A34', 0.4, 0.4, 0.8) }));
    A.add(circle(100, 100, 66)({ fill: '#3A3440' }));
    // the prisoner's bones on the cage floor
    const sk = circle(84, 112, 15);
    A.add(drop(sk, 2, 3, 0.4), sk({ fill: A.lin(BONE.top[0], BONE.top[1]) }), ellipse(78, 112, 4, 5)({ fill: '#2B2230' }), ellipse(90, 112, 4, 5)({ fill: '#2B2230' }), path('M84 118 l-2 4 h4 Z')({ fill: '#2B2230' }));
    for (const [x1, y1, x2, y2] of [[104, 132, 136, 112], [110, 90, 140, 98], [62, 138, 90, 148]]) A.add(`<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${BONE.dark}" stroke-width="7" stroke-linecap="round"/><path d="M${x1} ${y1} L${x2} ${y2}" stroke="${BONE.top[0]}" stroke-width="4.5" stroke-linecap="round"/>`);
    // the bars: 12 meridians from the rim to the top ring, each lit on its upper left
    const bars = [];
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = 100 + Math.cos(a) * 70, y = 100 + Math.sin(a) * 70, cx = 100 + Math.cos(a + 0.18) * 40, cy = 100 + Math.sin(a + 0.18) * 40; bars.push(`M${f(x)} ${f(y)} Q${f(cx)} ${f(cy)} ${f(100 + Math.cos(a) * 12)} ${f(100 + Math.sin(a) * 12)}`); }
    A.add(`<path d="${bars.join(' ')}" fill="none" stroke="${INK}" stroke-width="5" opacity="0.35" transform="translate(4 6)"/>`);
    A.add(`<path d="${bars.join(' ')}" fill="none" stroke="${IRON.dark}" stroke-width="5" stroke-linecap="round"/><path d="${bars.join(' ')}" fill="none" stroke="${IRON.lite}" stroke-width="1.8" opacity="0.7" transform="translate(-0.8 -0.8)"/>`);
    A.add(circle(100, 100, 70)({ fill: 'none', stroke: A.lin(IRON.top[0], IRON.top[1]), 'stroke-width': 8 }), circle(100, 100, 46)({ fill: 'none', stroke: IRON.dark, 'stroke-width': 4 }));
    A.add(circle(100, 100, 14)({ fill: A.lin(IRON.lite, IRON.dark) }), circle(100, 100, 8)({ fill: 'none', stroke: IRON.lite, 'stroke-width': 3.5 }), circle(100, 100, 5)({ fill: '#2B2230' }));
    A.add(sheen('M40 80 A64 64 0 0 1 80 38', 3.5, 0.4));
  },
};

export const anvil = {
  name: 'anvil', title: 'Anvil', fam: 'smithy', cells: [1, 1], sc: 1.3,
  what: 'A smith’s anvil on a sawn tree stump, seen from above: the horn pointing left, the flat face, a hammer left lying on it.',
  draw(A) {
    const stump = circle(104, 104, 62);
    A.add(stump({ fill: A.rad(WOOD.faces[1], WOOD.faces[3], 0.36, 0.34, 0.85) }), circle(104, 104, 54)({ fill: A.lin('#E8C08A', '#B88650') }));
    A.add(line('M104 104 m-40 0 a40 40 0 1 0 80 0 a40 40 0 1 0 -80 0 M104 104 m-26 0 a26 26 0 1 0 52 0 a26 26 0 1 0 -52 0 M104 104 m-12 0 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0', '#A87644', 2, 0.6));
    A.add(crack([[150, 110], [134, 104], [126, 108]], 2.4, 0.5, '#6A4122'));
    // the anvil: horn to the left, heel and face, the hardy hole
    const an = path('M18 96 Q40 82 66 80 L176 78 Q184 78 184 86 V122 Q184 130 176 130 L66 128 Q40 126 18 112 Q12 104 18 96 Z');
    A.add(A.in(stump({}), drop(an, 8, 11, 0.4)));
    A.add(an({ fill: A.lin('#8C8894', '#3A3640', 0, 0, 0.3, 1) }), an({ fill: A.side('#1E1A22', 0.4) }));
    const face = path('M70 86 L172 84 Q176 84 176 88 V120 Q176 124 172 124 L70 122 Z');
    A.add(face({ fill: A.lin('#C9C6D0', '#6E6A76', 0, 0, 0.4, 1) }), rect(152, 96, 9, 9, 1)({ fill: '#2B2230' }), circle(138, 100, 2.8)({ fill: '#2B2230' }));
    A.add(sheen('M28 98 Q46 88 70 88 L168 87', 3, 0.5));
    // the hammer lying across the face
    A.add(at(104, 104, -24, drop(rect(-6, -2, 12, 50, 3), 3, 4, 0.35), rect(-4, -2, 8, 48, 3)({ fill: A.lin('#B98049', '#6A4122') }),
      drop(rect(-16, -14, 32, 15, 3), 3, 4, 0.35), rect(-16, -14, 32, 15, 3)({ fill: A.lin(IRON.lite, IRON.dark, 0, 0, 0, 1) }), line('M-13 -11 H13', '#FFFFFF', 1.6, 0.4)));
  },
};

export const forge = {
  name: 'forge', title: 'Forge', fam: 'smithy', cells: [1, 1], sc: 1.5,
  what: 'A square stone forge with a bed of glowing coals sunk in its top, the leather bellows at its side and tongs left across the rim.',
  draw(A) {
    A.light.push(circle(96, 96, 96)({ fill: A.glow('#FF7A2A', 0.5) }));
    const P = chamfer(32, 32, 128, 128, 12);
    A.add(slab(A, P, { k: 0.9, cx: 96, cy: 96, top: ['#9E9488', '#6E655A'], faces: STONE_FACES, rx: 3 }));
    // the bricks of its top
    A.add(line('M44 56 H148 M44 136 H148 M56 44 V148 M136 44 V148', '#4E463C', 2, 0.4));
    // the fire pit: dark hollow, coals glowing hot in the middle
    const pit = rect(60, 60, 72, 72, 10);
    A.add(pit({ fill: '#2A1A18' }));
    const R = rng(4), coals = [];
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + R(), d = 14 + R() * 16, x = 96 + Math.cos(a) * d, y = 96 + Math.sin(a) * d, r = 8 + R() * 4;
      const pts = []; for (let j = 0; j < 6; j++) { const t = (j + R() * 0.5) / 6 * Math.PI * 2; pts.push([x + Math.cos(t) * r, y + Math.sin(t) * r * 0.85]); }
      const c = path(rounded(pts, 3)); coals.push(c({ fill: '#3A1E18' }), A.in(c({}), c({ fill: 'none', stroke: '#FF8A3D', 'stroke-width': 4, opacity: 0.8, transform: 'translate(-1.5 -1.5)' }))); }
    A.add(A.in(pit({}), rect(60, 60, 72, 72)({ fill: A.rad('#FFE08A', '#B2381E', 0.5, 0.5, 0.6) }), coals, pit({ fill: 'none', stroke: '#140C0C', 'stroke-width': 12, opacity: 0.55, transform: 'translate(-3 -3)' })));
    A.add(flame(92, 100, 7, FIRE.out), flame(104, 94, 5, FIRE.mid), flame(92, 99, 3.8, FIRE.in));
    // the bellows on the right side
    const bel = path('M160 70 L196 84 Q200 96 196 108 L160 122 Q154 96 160 70 Z');
    A.add(drop(bel, 4, 6, 0.35), bel({ fill: A.lin('#B07A4A', '#6A4122') }), line('M166 80 Q186 96 166 112 M174 84 Q188 96 174 108', '#4A2E1A', 2.2, 0.6), rect(140, 92, 22, 8, 3)({ fill: A.lin(IRON.lite, IRON.dark, 0, 0, 0, 1) }));
    // tongs across the lower rim
    A.add(at(96, 148, 8, `<path d="M-44 -2 L18 -4 M-44 4 L18 4" stroke="${INK}" stroke-width="5" opacity="0.3" transform="translate(3 5)" stroke-linecap="round"/>`,
      `<path d="M-44 -2 L18 -4 M-44 4 L18 4" stroke="${IRON.dark}" stroke-width="4.5" stroke-linecap="round"/><path d="M-44 -3 L18 -5" stroke="${IRON.lite}" stroke-width="1.5" stroke-linecap="round" opacity="0.7"/>`));
  },
};

// ---- a cut block of stone: a squared slab with sloping sides, turned
const block = (A, cx, cy, w, h, rot, pal = PLINTH) => slab(A, turn(box(cx - w / 2, cy - h / 2, w, h), cx, cy, rot), { k: 0.84, cx, cy, top: ['#D2C9BA', '#9E9384'], faces: ['#CBC3B6', '#A69D90', '#776E63', '#625A50'], rx: 3 });

export const rubble = {
  name: 'rubble', title: 'Rubble', fam: 'ruins', cells: [1, 1], sc: 1.4,
  what: 'A heap of fallen cut stone: squared blocks with their faces and edges, broken bricks and grit, the top ones lying on the ones below.',
  draw(A) {
    const R = rng(21), items = [[56, 132, 54, 34, 12], [138, 138, 50, 38, -20], [100, 150, 40, 26, 40], [70, 76, 48, 36, -8], [138, 72, 44, 30, 28], [104, 104, 58, 40, -16], [92, 62, 28, 20, 55]];
    items.forEach(([x, y, w, h, r], i) => { if (i >= 3) A.add(drop(poly(turn(box(x - w / 2, y - h / 2, w, h), x, y, r)), 6, 8, 0.38)); A.add(block(A, x, y, w, h, r)); });
    A.add(chip(A, 30, 104, 6, 3), chip(A, 168, 108, 7, 5), chip(A, 118, 176, 5, 7), chip(A, 44, 162, 4.5, 9));
  },
};

export const halfWall = {
  name: 'wall-broken', title: 'Broken wall', fam: 'ruins', cells: [2, 1], sc: 2.1,
  what: 'A run of old wall knocked down to waist height, two cells long: two courses of cut stone, broken off at both ends, its fallen blocks at its foot.',
  draw(A) {
    // the wall's top: two courses of stones in a row, the line stepping down at the broken ends
    const top = path('M10 78 L28 74 L34 66 L168 66 L172 72 L188 76 L192 92 L184 100 L190 116 L180 130 L22 130 L14 118 L18 104 L8 94 Z');
    A.add(top({ fill: A.lin('#CFC6B6', '#8E8475') }));
    A.add(A.in(top({}), rect(0, 116, 200, 20)({ fill: '#5E5548', opacity: 0.35 }), rect(0, 60, 200, 10)({ fill: '#FFFFFF', opacity: 0.18 }),
      line('M0 98 H200 M42 66 V98 M86 66 V98 M128 66 V98 M168 66 V98 M22 98 V130 M64 98 V130 M108 98 V130 M150 98 V130', '#6E6456', 2.6, 0.7, 'butt')));
    // a stone missing from the top course, the one under it showing
    A.add(rect(88, 68, 38, 28, 3)({ fill: '#9E9384' }), rect(88, 68, 38, 8, 2)({ fill: '#4E463C', opacity: 0.45 }));
    A.add(sheen('M38 70 H84 M130 70 H164', 3, 0.4));
    A.add(block(A, 40, 158, 34, 24, 16), block(A, 150, 160, 30, 22, -24));
    A.add(chip(A, 78, 150, 5, 3), chip(A, 182, 146, 5, 5));
  },
};

export const bones = {
  name: 'bones', title: 'Bone pile', fam: 'graves', cells: [1, 1], sc: 1.2,
  what: 'A heap of old bones: three skulls looking up out of it, long bones crossed through, ribs, all the one aged ivory.',
  draw(A) {
    // a low heap under it all (dust and small bones), then long bones, then the skulls on top
    const heap = path('M30 110 Q32 62 76 50 Q110 40 140 56 Q176 74 170 116 Q164 152 118 160 Q70 166 44 146 Q28 132 30 110 Z');
    A.add(heap({ fill: A.rad('#D9CDB4', '#8E806A', 0.4, 0.38, 0.75) }));
    A.add(A.in(heap({}), line('M50 80 Q60 92 52 108 M70 134 Q86 128 92 144 M140 80 Q130 96 146 110 M118 128 Q132 134 128 150', '#7A6E58', 3, 0.45)));
    const long = (x1, y1, x2, y2) => { const d = `M${x1} ${y1} L${x2} ${y2}`; return [A.in(heap({}), `<path d="${d}" stroke="${INK}" stroke-width="9" stroke-linecap="round" opacity="0.3" transform="translate(3 5)"/>`),
      `<path d="${d}" stroke="${BONE.dark}" stroke-width="9" stroke-linecap="round"/>`, `<path d="${d}" stroke="${BONE.top[0]}" stroke-width="6" stroke-linecap="round"/>`,
      circle(x1, y1, 7)({ fill: BONE.top[1] }), circle(x2, y2, 7)({ fill: BONE.top[1] }), circle(x1 - 1.5, y1 - 1.5, 3)({ fill: '#FFFFFF', opacity: 0.5 })]; };
    A.add(long(36, 150, 112, 72), long(84, 52, 168, 128), long(48, 76, 120, 156));
    const skull = (x, y, s, rot) => at(x, y, rot, drop(circle(0, 0, 17 * s), 3, 5, 0.38), path(`M${-17 * s} 0 A${17 * s} ${17 * s} 0 1 1 ${17 * s} 0 Q${17 * s} ${12 * s} ${8 * s} ${15 * s} L${8 * s} ${21 * s} H${-8 * s} L${-8 * s} ${15 * s} Q${-17 * s} ${12 * s} ${-17 * s} 0 Z`)({ fill: A.lin(BONE.top[0], BONE.top[1], 0, 0, 0.6, 1) }),
      ellipse(-6.5 * s, 3 * s, 5 * s, 5.5 * s)({ fill: '#2B2230' }), ellipse(6.5 * s, 3 * s, 5 * s, 5.5 * s)({ fill: '#2B2230' }), path(`M0 ${10 * s} l${-2.5 * s} ${4 * s} h${5 * s} Z`)({ fill: '#2B2230' }),
      line(`M${-5 * s} ${19 * s} V${21 * s} M0 ${19 * s} V${21 * s} M${5 * s} ${19 * s} V${21 * s}`, '#6E6250', 1.5 * s, 0.8), sheen(`M${-12 * s} ${-6 * s} Q${-8 * s} ${-13 * s} 0 ${-14 * s}`, 2.6 * s, 0.5));
    A.add(skull(74, 96, 1.05, -14), skull(128, 104, 1.0, 18), skull(98, 136, 0.9, 4));
  },
};

export const hoard = {
  name: 'hoard', title: 'Treasure heap', fam: 'treasure', cells: [1, 1], sc: 1.3,
  what: 'A heap of gold coin spilling over the floor, a jewelled goblet and a crown sunk in it, a red gem and a few loose coins at its foot.',
  draw(A) {
    const heap = path('M26 116 Q24 70 64 54 Q100 38 140 54 Q178 72 174 116 Q172 150 130 162 Q100 170 66 160 Q28 148 26 116 Z');
    A.add(heap({ fill: A.rad('#FFF0A8', '#C9862A', 0.4, 0.36, 0.75) }));
    // the coins: rims of overlapping discs, lit on their tops
    const R = rng(13), coins = [];
    for (let i = 0; i < 46; i++) { const a = R() * Math.PI * 2, d = Math.sqrt(R()) * 64, x = 100 + Math.cos(a) * d, y = 106 + Math.sin(a) * d * 0.82;
      const rr = R() * 60 - 30; coins.push(ellipse(x + 1, y + 2, 9.5, 7.5, rr)({ fill: GOLD.dark, opacity: 0.8 }), ellipse(x, y, 9.5, 7.5, rr)({ fill: A.lin(GOLD.lite, GOLD.band[1]) }), ellipse(x, y, 6, 4.6, rr)({ fill: 'none', stroke: GOLD.dark, 'stroke-width': 1.1, opacity: 0.5 })); }
    A.add(A.in(heap({}), coins, path('M26 130 Q100 186 174 130 L174 180 H26 Z')({ fill: '#8A5E1E', opacity: 0.3 })));
    // the crown, sunk at the heap's left
    const band = circle(66, 92, 19);
    A.add(drop(band, 3, 5, 0.4), band({ fill: 'none', stroke: A.lin(GOLD.top[0], GOLD.dark), 'stroke-width': 8 }), circle(66, 92, 14.5)({ fill: CLOTH.red[1] }), circle(63, 89, 8)({ fill: CLOTH.red[0], opacity: 0.7 }));
    for (let i = 0; i < 5; i++) { const a = -1.3 + i / 5 * Math.PI * 2; A.add(circle(66 + Math.cos(a) * 19, 92 + Math.sin(a) * 19, 5.2)({ fill: A.lin(GOLD.lite, GOLD.band[1]) }), circle(66 + Math.cos(a) * 19 - 1.5, 92 + Math.sin(a) * 19 - 1.5, 1.6)({ fill: '#FFFFFF', opacity: 0.8 })); }
    // the goblet, upright: a cup seen from above
    const gob = circle(128, 84, 14);
    A.add(drop(gob, 4, 6, 0.4), gob({ fill: A.lin(GOLD.top[0], GOLD.dark) }), circle(128, 84, 9.5)({ fill: '#7A4A12' }), circle(128, 84, 12)({ fill: 'none', stroke: '#3E86AC', 'stroke-width': 0 }),
      circle(120, 94, 3)({ fill: '#5BC0E8' }), circle(136, 94, 3)({ fill: '#E8584E' }), ellipse(124, 80, 3.5, 1.4, -35)({ fill: '#FFFFFF', opacity: 0.5 }));
    // the gem and loose coins at the foot
    const gem = path('M112 136 L124 130 L134 138 L128 150 L114 148 Z');
    A.add(drop(gem, 3, 4, 0.35), gem({ fill: A.lin('#FF8A8A', '#A81E2A') }), path('M112 136 L124 130 L124 140 Z')({ fill: '#FFFFFF', opacity: 0.45 }));
    for (const [x, y] of [[40, 160], [164, 156], [176, 136], [92, 172]]) A.add(circle(x, y, 7)({ fill: A.lin(GOLD.top[0], GOLD.dark) }), circle(x, y, 4.5)({ fill: 'none', stroke: GOLD.dark, 'stroke-width': 1.2, opacity: 0.6 }));
    A.add(sheen('M44 86 Q60 62 92 56', 4, 0.6));
  },
};

export default [altar, sarcophagus, grave, candelabra, anvil, forge, rubble, halfWall, bones, hoard];
