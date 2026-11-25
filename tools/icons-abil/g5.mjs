// Round 19 (icons-abil): Clockmaker to Water Mage.
import { path, circle, ellipse, rect, poly, burst, spark, arc, band, plus, heartD, at, INK } from '../iconkit/kit.mjs';
import * as K from './props.mjs';
import { def } from './abilities.mjs';
import { link, orb } from './pieces.mjs';
const { put, soft, line, miter, speed, trail, impact, sparkles, floorRing, ground, glow, foe, zzz } = K;

const hourglass = () => [
  { s: rect(-14, -22, 28, 5, 2), f: 'brass' }, { s: rect(-14, 17, 28, 5, 2), f: 'brass' },
  { s: path('M-10-17H10C10-6 3-4 3 0S10 6 10 17H-10C-10 6-3 4-3 0S-10-6-10-17Z'), f: 'frost', raw: '<path d="M-7-12H7C6-7 2-5 0-2C-2-5-6-7-7-12ZM-7 15C-6 9-2 7 0 4C2 7 6 9 7 15Z" fill="#E8C878"/>' },
];
const manacles = () => [
  { s: circle(-12, 6, 9), f: 'iron', w: 5 }, { s: circle(12, 6, 9), f: 'iron', w: 5 },
  { s: path('M-4-2Q0-10 4-2'), f: 'steelDk', w: 3.4 },
];
const key = () => [{ s: circle(0, -14, 9), f: 'brass', raw: '<circle cx="0" cy="-14" r="3.6" fill="#2B2230"/>' }, { s: path('M0-5V22'), f: 'brass', w: 5 }, { s: path('M0 12H8M0 19H6'), f: 'brass', w: 4, cap: 'butt' }];
const tornado = () => [{ s: path(K.tornadoD), f: 'white', sh: [path('M2-28Q24-10 4 28H26V-28Z')], shc: '#6A9EC0', sho: 0.3, ink: [path('M-16-12Q0-8 16-14M-8 0Q4 2 10-2M-4 10Q2 12 6 8')], inkw: 1.6 }];
const slab = (s = 1) => [{ s: path(`M${-9 * s} ${14 * s}L${-10 * s} ${-12 * s}L${-2 * s} ${-16 * s}L${9 * s} ${-12 * s}L${10 * s} ${14 * s}Z`), f: 'stone', hi: [path(`M${-10 * s} ${-12 * s}L${-2 * s} ${-16 * s}L${-2 * s} ${14 * s}H${-10 * s}Z`)], hio: 0.25, sh: [path(`M${4 * s} ${-16 * s}H${12 * s}V${16 * s}H${4 * s}Z`)], sho: 0.25, ink: [path(`M${-6 * s} ${-2 * s}l${6 * s} ${-3 * s}`)], inkw: 1.4 }];

// ======================================================================== Clockmaker
def('rewind', 'brass', (c) => c.obj(K.curvedArrow(32, 32, 22, 60, -200, 4.8, 8, 9).map((s) => ({ s, f: 'cream' })), { ow: 2.2 })
  + put(c, K.clock('cream', 'brass', [-90, 200]), 32, 33, 0.72));
def('timeBubble', 'arcane', (c) => put(c, [{ s: circle(0, 0, 22), f: '#BFE9F8', o: 0.3, noOutline: true }, { s: circle(0, 0, 22), f: '#DFFBFF', w: 2.6 }], 32, 32, 1, 0, 2)
  + line('M18 22a16 16 0 0 1 8-8', '#FFFFFF', 2.6, 0.8)
  + put(c, hourglass(), 32, 33, 0.82));
def('stopClock', 'brass', (c) => put(c, K.clock('cream', 'brass', [-90, -30]), 30, 34, 1)
  + put(c, [{ s: rect(-7, -8, 5, 16, 1.4), f: 'white' }, { s: rect(2, -8, 5, 16, 1.4), f: 'white' }], 50, 14, 0.9));

// ======================================================================== Air Mage
def('gale', 'air', (c) => c.obj([{ s: path('M4 18H40C48 18 50 8 44 6C40 4 36 8 38 12'), f: '#FFFFFF', w: 4.4 }, { s: path('M4 32H48C56 32 58 42 52 44C48 46 44 42 46 38'), f: '#FFFFFF', w: 4.4 }, { s: path('M8 46H32'), f: '#FFFFFF', w: 4 }], { ow: 2.2 }));
def('updraft', 'air', (c) => c.obj([{ s: path('M20 58V40M32 60V44M44 58V40'), f: '#FFFFFF', w: 3.6 }, { s: path('M14 44L20 38L26 44M26 48L32 42L38 48M38 44L44 38L50 44'), f: '#FFFFFF', w: 3.6 }], { ow: 1.8 })
  + put(c, foe('#8A6AA8', 11, 0, 'daze'), 32, 22, 1, 15));
def('cyclone', 'air', (c) => put(c, tornado(), 32, 32, 1.05));

// ======================================================================== Warden
def('manacle', 'steel', (c) => c.obj([{ s: path('M24 32L40 28'), f: 'steelDk', w: 3, dash: '3 3' }], { ow: 1.8 })
  + put(c, [{ s: circle(0, 0, 10), f: 'iron', w: 5.4 }, { s: rect(-5, -14, 10, 7, 1.6), f: 'ironDk' }], 18, 38, 1, -20)
  + put(c, [{ s: circle(0, 0, 10), f: 'iron', w: 5.4 }, { s: rect(-5, -14, 10, 7, 1.6), f: 'ironDk' }], 46, 26, 1, 20)
  + sparkles(c, [[52, 50, 4]], '#FFFFFF'));
def('nullify', 'arcane', (c) => c.obj([{ s: circle(32, 32, 21), f: '#FF6A6A', w: 4.4 }, { s: path('M17 47L47 17'), f: '#FF6A6A', w: 4.4 }], { ow: 2 })
  + put(c, key(), 32, 33, 0.85, 30));
def('chainGang', 'steel', (c) => c.obj([{ s: path('M32 32L12 14M32 32L54 20M32 32L24 54'), f: 'steelDk', w: 4, dash: '4 3' }], { ow: 2 })
  + put(c, foe('#8A6AA8', 7, 0, 'angry'), 12, 14) + put(c, foe('#8A6AA8', 7, 0, 'angry'), 52, 20) + put(c, foe('#8A6AA8', 7, 0, 'angry'), 24, 52)
  + put(c, orb('iron', 7), 32, 32));

// ======================================================================== Telekinetic
def('hurl', 'arcane', (c) => glow(c, 36, 28, 20, '#D8D2FF', 0.8) + speed(c, [[4, 40, 12], [6, 50, 10]], '#D8D2FF', 3.6)
  + put(c, K.rock('stone', 1.2), 36, 28));
def('levitate', 'arcane', (c) => floorRing(c, 32, 52, 16, 5, 'violet', '#D8D2FF', 0.5, 3.4)
  + c.obj([{ s: path('M20 44V36M44 44V36'), f: '#D8D2FF', w: 3 }], { ow: 1.6 })
  + glow(c, 32, 26, 18, '#D8D2FF', 0.7) + put(c, foe('#8A6AA8', 12, 0, 'daze'), 32, 26));
def('mindShield', 'arcane', (c) => put(c, [{ s: path('M-26 18A26 26 0 0 1 26 18Z'), f: '#B0A8FF', o: 0.45, noOutline: true }, { s: path('M-26 18A26 26 0 0 1 26 18'), f: '#E0DAFF', w: 3.4 }], 32, 40, 1, 0, 2)
  + put(c, K.arrow(18, { fletch: null, big: 0.8, w: 2.8 }), 4, 26, 1, 20) + put(c, K.arrow(18, { fletch: null, big: 0.8, w: 2.8 }), 60, 24, 1, 160) + put(c, K.arrow(16, { fletch: null, big: 0.8, w: 2.8 }), 32, 0, 1, 90)
  + sparkles(c, [[22, 30, 3.4], [42, 30, 3.4]], '#E0DAFF'));

// ======================================================================== Earth Mage
def('earthquake', 'earth', (c) => ground(c, 40, 'dirt', 'L14 36L24 42L34 34L44 40L54 35L66 40')
  + line('M18 44l6 8-4 6M40 44l-4 8 6 6', INK, 2.6)
  + c.obj([{ s: path('M10 22h8M46 18h8M28 14h8'), f: '#FFF6E0', w: 3.4 }], { ow: 1.6 }));
def('spikeChain', 'earth', (c) => ground(c, 50, 'dirt')
  + c.obj([[12, 7, 14], [26, 8, 20], [40, 9, 26], [54, 9, 32]].map(([x, w, h]) => ({ s: path(K.spikeD(w, h)), f: 'stone', t: `translate(${x} 52)`, sh: [path(`M0 0L${w * 0.25} ${-h * 0.8}L${w} 0Z`)], sho: 0.3 })), { ow: 2.6 }));
def('stoneWall', 'earth', (c) => ground(c, 52, 'dirt') + put(c, slab(1), 16, 38) + put(c, slab(1), 48, 38) + put(c, slab(1.15), 32, 34));

// ======================================================================== Water Mage
def('bubbleShield', 'water', (c) => put(c, K.heart('red', 0.4), 32, 34)
  + put(c, [{ s: circle(0, 0, 21), f: '#BFE9F8', o: 0.3, noOutline: true }, { s: circle(0, 0, 21), f: '#DFF8FF', w: 3 }], 32, 33, 1, 0, 2)
  + line('M19 24a15 15 0 0 1 8-8', '#FFFFFF', 3, 0.9));
def('waterDome', 'water', (c) => ground(c, 48, 'stone')
  + put(c, [{ s: path('M-26 0A26 26 0 0 1 26 0Z'), f: '#7FD0F0', o: 0.5, noOutline: true }, { s: path('M-26 0A26 26 0 0 1 26 0'), f: 'foam', w: 3.4 }], 32, 48, 1, 0, 2)
  + line('M14 36a20 20 0 0 1 8-12', '#FFFFFF', 3, 0.85) + put(c, foe('#8A6AA8', 7), 32, 40));
def('waterCannon', 'water', (c) => c.obj([{ s: path('M4 26H40L58 18V46L40 38H4Z'), f: 'water' }], { ow: 2.4 })
  + line('M6 32H52', '#FFFFFF', 3, 0.85)
  + c.obj([[54, 12, 3], [58, 54, 2.6]].map(([x, y, r]) => ({ s: circle(x, y, r), f: 'foam' })), { ow: 1.6 }));
