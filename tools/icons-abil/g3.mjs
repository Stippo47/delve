// Round 19 (icons-abil): Grandpa Sickle to Falconer.
import { path, circle, ellipse, rect, poly, burst, spark, arc, band, plus, heartD, at, INK } from '../iconkit/kit.mjs';
import * as K from './props.mjs';
import { def } from './abilities.mjs';
import { towerShield, chevron, link, bone, orb } from './pieces.mjs';
const { put, soft, line, miter, speed, trail, impact, sparkles, floorRing, ground, glow, foe, zzz, crosshair, fuseSpark } = K;

const loaf = () => [{ s: path('M-18 6C-20-6-10-12 0-12C10-12 20-6 18 6Q18 10 14 10H-14Q-18 10-18 6Z'), f: 'bread', hi: [path('M-14-4Q-8-10 0-10')], hio: 0.4,
  ink: [path('M-8-8L-4 0M0-10L4-2M8-8L11-1')], inkw: 1.8, sh: [path('M-20 4H20V12H-20Z')], sho: 0.2 }];
const totem = () => [
  { s: rect(-9, -10, 18, 34, 2), f: 'wood', ink: [path('M-9 2H9M-9 13H9')], inkw: 1.6, raw: `<circle cx="-4" cy="-5" r="2" fill="${INK}"/><circle cx="4" cy="-5" r="2" fill="${INK}"/><path d="M-4 7h8" stroke="${INK}" stroke-width="2"/><circle cx="-4" cy="17" r="1.8" fill="${INK}"/><circle cx="4" cy="17" r="1.8" fill="${INK}"/>` },
  { s: path('M-9-8L-26-16L-22-6L-28-2L-9 0Z'), f: 'red' }, { s: path('M9-8L26-16L22-6L28-2L9 0Z'), f: 'red' },
  { s: path('M-10-10L0-22L10-10Z'), f: 'gold' },
];
const frog = () => [
  { s: ellipse(0, 6, 20, 13), f: 'leaf', sh: [path('M4-8Q24 6 4 22H24V-8Z')], sho: 0.2, raw: `<path d="M-10 8Q0 14 10 8" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>` },
  { s: circle(-9, -6, 7), f: 'leaf', raw: `<circle cx="-9" cy="-6" r="4" fill="#FFFFFF"/><circle cx="-8.4" cy="-5.4" r="2" fill="${INK}"/>` },
  { s: circle(9, -6, 7), f: 'leaf', raw: `<circle cx="9" cy="-6" r="4" fill="#FFFFFF"/><circle cx="9.6" cy="-5.4" r="2" fill="${INK}"/>` },
];
const cauldron = () => [
  { s: path('M-20-6H20Q22 18 0 20Q-22 18-20-6Z'), f: 'coal', hi: [path('M-14-2Q-14 10-6 14')], hio: 0.25, sh: [path('M4-8Q20 6 4 22H24V-8Z')], sho: 0.25 },
  { s: rect(-23, -10, 46, 7, 3.4), f: 'iron' },
  { s: path('M-14 20L-16 26M14 20L16 26'), f: 'coal', w: 4 },
];
const broom = () => [
  { s: path('M-26 10L16-8'), f: 'wood', w: 4.4, k: 0.35 },
  { s: path('M14-8L30-20L34-10L28-2Z'), f: 'straw', ink: [path('M18-8L30-16M20-6L32-12M22-4L30-6')], inkw: 1.3 },
  { s: path('M12-9L18-4'), f: '#B43A30', w: 3.4 },
];
const demonFace = () => [
  { s: path('M-12-10C-16-16-18-24-14-30C-12-22-8-18-4-16Z'), f: 'crimson' }, { s: path('M12-10C16-16 18-24 14-30C12-22 8-18 4-16Z'), f: 'crimson' },
  { s: path('M0-18C14-18 18-8 16 4C14 14 8 20 0 22C-8 20-14 14-16 4C-18-8-14-18 0-18Z'), f: 'red', sh: [path('M4-20Q20 0 4 24H20V-20Z')], sho: 0.22,
    raw: `<path d="M-11-4L-3 0L-11 2Z" fill="#FFE07A"/><path d="M11-4L3 0L11 2Z" fill="#FFE07A"/><path d="M-8 10Q0 15 8 10L6 14H-6Z" fill="${INK}"/><path d="M-5 11l1.4 2.6L-2 11.4M5 11l-1.4 2.6L2 11.4" fill="#FFFFFF"/>` },
];
const scroll = () => [{ s: path('M-14-18H14V16Q14 22 8 22H-14Z'), f: 'cream', ink: [path('M-8-10H8M-8-4H8M-8 2H4')], inkw: 1.6, sh: [path('M2-20H16V24H2Z')], sho: 0.12 },
  { s: rect(-18, -22, 36, 6, 3), f: 'tan' }, { s: rect(-18, 18, 26, 6, 3), f: 'tan' }];
const goblet = () => [
  { s: path('M-14-16H14Q14 6 2 8V16H8V20H-8V16H-2V8Q-14 6-14-16Z'), f: 'gold', sh: [path('M2-18H16V22H2Z')], sho: 0.2 },
  { s: path('M-11-13H11Q11-6 0-4Q-11-6-11-13Z'), f: 'blood', noOutline: true },
];
const candle = () => [{ s: rect(-6, -6, 12, 26, 2), f: 'coal', hi: [rect(-6, -6, 4, 26)], hio: 0.2 }, { s: path('M0-24C4-18 6-14 6-10A6 6 0 0 1-6-10C-6-14-4-18 0-24Z'), f: 'crimson', raw: '<path d="M0-18C2-14 3-12 3-10A3 3 0 0 1-3-10C-3-12-2-14 0-18Z" fill="#FFB0A0"/>' }];
const curvedDagger = () => [
  { s: rect(-3, 8, 6, 12, 2), f: 'coal' },
  { s: path('M-5 8C-8-4-4-16 6-24C2-14 2-4 5 8Z'), f: 'steel', sh: [path('M0 10C0-4 2-14 8-26H12V10Z')], shc: '#7D879A', sho: 0.35 },
  { s: rect(-9, 5, 18, 4.4, 2), f: 'goldDk' },
];
const prayer = () => [
  { s: path('M-2 22V-6Q-2-20-8-22Q-12-20-12-12V8L-18 14L-14 22Z'), f: 'skin', ink: [path('M-12-4H-4M-12 4H-4')], inkw: 1.3 },
  { s: path('M2 22V-6Q2-20 8-22Q12-20 12-12V8L18 14L14 22Z'), f: 'skin', sh: [path('M2-24H20V24H2Z')], sho: 0.15, ink: [path('M12-4H4M12 4H4')], inkw: 1.3 },
  { s: rect(-16, 20, 32, 7, 3), f: '#F0A030' },
];
const crystal = () => [{ s: path('M0-22L12-6L6 18H-6L-12-6Z'), f: 'spirit', hi: [path('M0-22L-12-6L-2-4Z')], hio: 0.75, sh: [path('M0-24L14-6L8 20H0Z')], shc: '#3A7AA0', sho: 0.25 }];
const plate = () => [{ s: ellipse(0, 8, 24, 8), f: 'white', raw: '<ellipse cx="0" cy="7" rx="16" ry="5" fill="#D8DEE8"/>' }, { s: path('M-14 6C-14-6-6-10 0-10S14-6 14 6Z'), f: 'bread', ink: [path('M-6-2L-2 4M2-6L6 2')], inkw: 1.6 }];
const pan = () => [{ s: path('M-4 0H-30'), f: 'coal', w: 5.4 }, { s: ellipse(8, 0, 16, 12), f: 'coal', raw: '<ellipse cx="9" cy="1" rx="11" ry="8" fill="#5A5060"/>' }];
const pie = () => [{ s: path('M-18 0Q0 12 18 0L14 10Q0 18-14 10Z'), f: 'bread' }, { s: path('M-18 0C-16-12 16-12 18 0Q0 8-18 0Z'), f: 'cream', raw: '<circle cx="4" cy="-6" r="3.4" fill="#E0504A"/>' }];
const smoker = () => [
  { s: rect(-8, -6, 16, 26, 3), f: 'copper', hi: [rect(-8, -6, 4, 26)], hio: 0.35, ink: [path('M-8 4H8')], inkw: 1.4 },
  { s: path('M-6-6L0-16L6-6Z'), f: 'copper' },
  { s: path('M8 8H18L22 0V20L18 14H8Z'), f: 'leather' },
];
const hive = () => [
  { s: path('M0-22C12-22 20-12 20 2V16H-20V2C-20-12-12-22 0-22Z'), f: 'straw', sh: [path('M4-24Q22 0 6 18H24V-24Z')], sho: 0.2, ink: [path('M-18-4H18M-20 6H20M-12-14H12')], inkw: 1.6, raw: `<ellipse cx="0" cy="10" rx="4.6" ry="5" fill="${INK}"/>` },
  { s: rect(-24, 15, 48, 6, 2), f: 'woodDk' },
];
const bee = () => [
  { s: ellipse(-2, -7, 5, 6), f: '#FFFFFF', o: 0.85 }, { s: ellipse(4, -7, 5, 6), f: '#FFFFFF', o: 0.85 },
  { s: ellipse(0, 0, 8, 6), f: 'honey', raw: `<path d="M-3-6V6M2-6V6" stroke="${INK}" stroke-width="2.2"/>` },
];
const dipper = () => [{ s: path('M-24 24L4-4'), f: 'wood', w: 3.6, k: 0.35 }, { s: path('M2-2L18-18'), f: 'honey', w: 14, cap: 'round', k: 0.3 }, { s: path('M-2 2l20-20M4-4' ), f: 'honey', w: 0.01, noOutline: true }];
const barricade = () => [
  { s: path('M-24 14L-18-14M24 14L18-14'), f: 'woodDk', w: 5, k: 0.35 },
  { s: rect(-26, -10, 52, 8, 1.6), f: 'wood', ink: [path('M-16-10v8M8-10v8')], inkw: 1.3 }, { s: rect(-26, 2, 52, 8, 1.6), f: 'wood', ink: [path('M-6 2v8M16 2v8')], inkw: 1.3 },
  { s: path('M-20 10L20-6'), f: 'wood', w: 5, k: 0.3 },
];
const pot = () => [{ s: path('M-18-8H18Q20 12 0 14Q-20 12-18-8Z'), f: 'iron', hi: [path('M-12-4Q-12 6-4 10')], hio: 0.3 }, { s: rect(-22, -12, 44, 6, 3), f: 'ironDk' }, { s: rect(-4, 13, 8, 4, 1), f: 'ironDk' }];
const pavise = () => [{ s: path('M-15 24V-16Q0-26 15-16V24Z'), f: 'red', sh: [path('M0-26H18V26H0Z')], sho: 0.2, raw: '<path d="M-15 0H15V8H-15Z" fill="#F2E8D2"/><path d="M-6-16H6" stroke="#F2E8D2" stroke-width="3"/>' },
  { s: path('M-15 24V-16Q0-26 15-16V24Z'), f: 'goldDk', w: 2.4, noOutline: true }];
const crossbow = () => [
  { s: path('M-24 4H14'), f: 'woodDk', w: 6, k: 0.35 },
  { s: path('M10-20Q2 4 10 28'), f: 'iron', w: 4.6 },
  { s: path('M10-20L-6 4L10 28'), f: '#EDE6D0', w: 1.8, noOutline: true },
];
const falcon = () => [
  { s: path('M-4-4C-16-14-26-14-32-8C-24-6-18 0-12 2Z'), f: 'slate', ink: [path('M-12-4L-26-8')], inkw: 1.3 },
  { s: path('M4-4C14-16 24-18 32-14C26-8 18-2 10 2Z'), f: 'slate', sh: [path('M0-20H34V4H0Z')], sho: 0.15, ink: [path('M12-4L26-12')], inkw: 1.3 },
  { s: path('M-8 0C-8-10 8-10 8 0L4 16L0 20L-4 16Z'), f: 'slate', raw: `<path d="M-6-2h12v5h-12z" fill="#F2E8D2"/>` },
  { s: circle(0, -8, 6.4), f: 'slate', raw: `<circle cx="-2" cy="-9" r="1.8" fill="${INK}"/><circle cx="2.4" cy="-9" r="1.8" fill="${INK}"/><path d="M-2.4-5L0-1L2.4-5Z" fill="#FFC85A"/>` },
];
const bird = (s = 1) => [{ s: path(`M${-12 * s} ${-2 * s}Q${-6 * s} ${-8 * s} 0 ${0}Q${6 * s} ${-8 * s} ${12 * s} ${-2 * s}Q${6 * s} ${-3 * s} 0 ${4 * s}Q${-6 * s} ${-3 * s} ${-12 * s} ${-2 * s}Z`), f: 'slate' }];

// ======================================================================== Grandpa Sickle
def('breadToss', 'holy', (c) => c.obj([{ s: path('M10 54Q20 10 46 22'), f: '#FFF6E0', w: 3.2, dash: '5 4' }], { ow: 1.6 })
  + put(c, loaf(), 34, 28, 1, -10)
  + put(c, K.cross('ghost', 7, 2.8), 50, 46));
def('harvest', 'nature', (c) => c.obj([{ s: band(32, 36, 22, 150, 330, 5), f: 'cream' }], { ow: 2.2 })
  + put(c, K.sickle(), 32, 34, 1, -20)
  + put(c, K.wheat(0.5), 12, 50, 1, -20) + put(c, K.wheat(0.5), 52, 50, 1, 20));
def('oldTales', 'nature', (c) => put(c, K.wheat(1), 26, 34, 1, -14) + put(c, K.wheat(1), 38, 34, 1, 14) + put(c, K.wheat(1), 32, 32, 1)
  + put(c, [{ s: rect(-12, -3, 24, 6, 2), f: '#B43A30' }], 32, 40));

// ======================================================================== Alchemist
def('acidFlask', 'poison', (c) => c.obj([{ s: ellipse(32, 50, 24, 7), f: '#C8F06A', o: 0.85 }], { ow: 2.4 })
  + c.obj([[22, 44, 3.4], [40, 46, 4], [32, 40, 2.6]].map(([x, y, r]) => ({ s: circle(x, y, r), f: '#E0FF9A' })), { ow: 1.8 })
  + put(c, K.flask('#7FD6F5', 0.62), 20, 24, 1, -25) + put(c, K.flask('#FF7A3D', 0.62), 44, 24, 1, 25));
def('elixir', 'holy', (c) => glow(c, 32, 32, 26, '#FFFBEA', 0.9) + put(c, K.tube('#FF6A8A', 1.1), 32, 32, 1, 20)
  + sparkles(c, [[14, 18, 4.6], [50, 44, 4]]));
def('bangFlask', 'arcane', (c) => put(c, K.tube('#B070F0', 1), 22, 38, 1, -20)
  + put(c, K.fist('violet', 0.9), 42, 24, 1, -20)
  + impact(c, 52, 46, 7, '#FFFFFF', 6, 'violet'));

// ======================================================================== Shaman
def('healTotem', 'nature', (c) => ground(c, 54, 'earth') + glow(c, 32, 34, 24, '#E0F8C0', 0.6) + put(c, totem(), 32, 33, 0.92));
def('spiritLink', 'arcane', (c) => c.obj([{ s: path('M16 20L48 20L32 48Z'), f: '#7CD6F0', w: 3 }], { ow: 1.8 })
  + put(c, K.heart('pink', 0.28), 16, 20) + put(c, K.heart('pink', 0.28), 48, 20) + put(c, K.heart('pink', 0.28), 32, 48));
def('rainDance', 'arcane', (c) => glow(c, 32, 34, 24, '#DFFBFF', 0.5) + put(c, [
    { s: circle(-13, -13, 7), f: 'spirit' }, { s: circle(13, -13, 7), f: 'spirit' },
    { s: ellipse(0, 2, 20, 16), f: 'spirit', sh: [path('M6-16Q24 0 6 20H24V-16Z')], shc: '#3A7AA0', sho: 0.25,
      raw: `<ellipse cx="0" cy="8" rx="8" ry="6" fill="#BFEFFF"/><ellipse cx="0" cy="5" rx="3" ry="2.2" fill="${INK}"/><circle cx="-8" cy="-3" r="2.4" fill="${INK}"/><circle cx="8" cy="-3" r="2.4" fill="${INK}"/>` },
  ], 32, 36, 1, 0, 2.8)
  + sparkles(c, [[12, 16, 4], [52, 18, 4]], '#DFFBFF'));

// ======================================================================== Witch
def('frogHex', 'arcane', (c) => sparkles(c, [[14, 16, 5], [50, 14, 4], [52, 40, 3.6]], '#E0D0FF') + put(c, frog(), 32, 38, 1));
def('cursedBrew', 'poison', (c) => put(c, [...K.puffs([[-10, 0, 8], [2, -6, 9], [12, 0, 7]], 'poison')], 32, 18, 1, 0, 2.4)
  + put(c, cauldron(), 32, 40, 0.95));
def('broomRide', 'night', (c) => put(c, [{ s: circle(0, 0, 13), f: 'holy' }], 44, 20)
  + put(c, broom(), 30, 36, 0.95, -15)
  + put(c, K.bomb('violet', 0.36), 18, 52));

// ======================================================================== Warlock
def('eldritchBeam', 'charm', (c) => c.obj([{ s: path('M14 46C22 38 18 30 28 26C38 22 36 14 48 12'), f: '#FF8AE0', w: 7 }], { ow: 2.4 })
  + line('M14 46C22 38 18 30 28 26C38 22 36 14 48 12', '#FFFFFF', 2.4, 0.8)
  + put(c, [{ s: circle(0, 0, 11), f: 'violet', raw: `<ellipse rx="6" ry="4" fill="#FFE07A"/><ellipse rx="1.6" ry="3.6" fill="${INK}"/>` }], 16, 46)
  + impact(c, 48, 13, 8, '#FFFFFF', 6, 'magenta'));
def('summonImp', 'fire', (c) => glow(c, 32, 36, 24, '#FFCE6A', 0.6) + put(c, demonFace(), 32, 36, 1));
def('darkBargain', 'blood', (c) => put(c, scroll(), 28, 34, 0.9, -8)
  + put(c, K.drop('blood', 0.8), 44, 26));

// ======================================================================== Cultist
def('bloodPact', 'blood', (c) => put(c, goblet(), 32, 36, 1.05)
  + put(c, K.drop('blood', 0.5), 20, 16) + put(c, K.drop('blood', 0.4), 46, 14));
def('ritualCircle', 'necrotic', (c) => c.obj([{ s: ellipse(32, 44, 24, 9), f: '#FF7A5A', w: 3.6 }], { ow: 2 })
  + line('M14 44l4-3M24 37l3 3M40 37l-3 3M50 44l-4-3M32 52v-4', '#FFCE6A', 2, 0.9)
  + put(c, candle(), 32, 30, 0.92));
def('soulCandle', 'blood', (c) => c.obj([{ s: band(30, 34, 20, 200, 320, 5), f: '#FF8A7A' }], { ow: 2.2 })
  + put(c, curvedDagger(), 34, 34, 1, 35)
  + put(c, K.drop('blood', 0.4), 16, 48));

// ======================================================================== Monk
def('flurry', 'earth', (c) => put(c, K.fist('skin', 0.6), 18, 22, 1, 0) + put(c, K.fist('skin', 0.6), 18, 46, 1, 0) + put(c, K.fist('skin', 0.8), 36, 34, 1, 0)
  + impact(c, 52, 34, 9, '#FFFFFF', 8, 'holy'));
def('palmStrike', 'air', (c) => c.obj([{ s: path(arc(18, 32, 30, -40, 40)), f: '#FFFFFF', w: 3.4 }, { s: path(arc(18, 32, 38, -35, 35)), f: '#FFFFFF', w: 3 }], { ow: 1.8 })
  + put(c, K.palm('skin', 0.8), 26, 36, 1, 90));
def('innerPeace', 'holy', (c) => glow(c, 32, 30, 26, '#FFFBEA', 0.95) + c.obj([{ s: circle(32, 28, 21), f: '#FFF6E0', w: 2.6 }], { ow: 1.6 })
  + put(c, prayer(), 32, 32, 0.95));

// ======================================================================== Seer
def('foresight', 'arcane', (c) => glow(c, 32, 30, 26, '#D8D2FF', 0.6) + put(c, K.eye('#9B5BC9', 1), 32, 30, 1)
  + c.obj([{ s: path('M20 46L32 54L44 46'), f: '#FFE07A', w: 3.4 }], { ow: 1.8 }));
def('premonition', 'holy', (c) => c.obj([{ s: burst(32, 32, 27, 10, 8, -90), f: '#FFFBEA', o: 0.85, noOutline: true }], {})
  + put(c, crystal(), 32, 33, 1));
def('starfall', 'shadow', (c) => c.obj([{ s: path(arc(32, 28, 22, 20, 160)), f: '#A890D8', w: 2.6, dash: '4 4' }], { ow: 1.4 })
  + put(c, K.star('coal', 17, 5), 32, 26, 1)
  + put(c, foe('#8A6AA8', 7, 0, 'daze'), 16, 50) + put(c, foe('#8A6AA8', 7, 0, 'daze'), 48, 50));

// ======================================================================== Chef
def('hotMeal', 'fire', (c) => put(c, plate(), 32, 38, 1)
  + c.obj([{ s: path('M24 22Q20 16 24 10M32 20Q28 14 32 8M40 22Q36 16 40 10'), f: '#FFFFFF', w: 2.6 }], { ow: 1.6 }));
def('greaseFire', 'fire', (c) => put(c, pan(), 34, 44, 1, -15)
  + c.obj([[22, 20, 3.4], [34, 14, 4], [46, 22, 3.4], [40, 30, 2.4]].map(([x, y, r]) => ({ s: circle(x, y, r), f: 'honey' })), { ow: 1.8 })
  + put(c, K.flame(0.42), 50, 34));
def('foodFight', 'holy', (c) => speed(c, [[4, 28, 10], [6, 38, 8]]) + put(c, pie(), 34, 32, 1.1, -10)
  + c.obj([[52, 18, 3], [54, 44, 2.6]].map(([x, y, r]) => ({ s: circle(x, y, r), f: 'cream' })), { ow: 1.6 }));

// ======================================================================== Beekeeper
def('swarm', 'air', (c) => put(c, [...K.puffs([[-10, 0, 9], [4, -6, 11], [14, 4, 8], [0, 8, 8]], 'white')], 40, 22, 1, 0, 2.4)
  + put(c, smoker(), 22, 40, 0.9, 30));
def('honeyPot', 'honey', (c) => put(c, hive(), 30, 34, 1) + put(c, bee(), 50, 16, 0.8) + put(c, bee(), 14, 18, 0.7));
def('royalJelly', 'honey', (c) => put(c, K.heart('red', 0.56), 32, 38)
  + put(c, [{ s: path('M-18-6C-18-16 18-16 18-6V0C18 4 15 6 13 3C11 0 9 0 9 4V10C9 14 4 14 4 10V2C4-2 0-2-1 2C-2 6-6 6-7 2C-8-2-12-2-13 2C-14 6-18 6-18 0Z'), f: 'honey', hi: [path('M-14-10Q-6-14 4-13')], hio: 0.5 }], 32, 26, 1));

// ======================================================================== Quartermaster
def('resupply', 'earth', (c) => put(c, K.crate(1), 32, 36, 1)
  + put(c, K.cross('ghost', 8, 3), 48, 18));
def('oilBlades', 'earth', (c) => ground(c, 52, 'earth') + put(c, barricade(), 32, 36, 0.95));
def('flare', 'steel', (c) => put(c, foe('#8A6AA8', 13, 0, 'daze'), 32, 46)
  + put(c, pot(), 32, 30, 0.82, 8)
  + sparkles(c, [[12, 18, 4], [52, 16, 4]], '#FFE07A'));

// ======================================================================== Crossbowman
def('pavise', 'steel', (c) => ground(c, 54, 'stone') + put(c, pavise(), 32, 32, 0.95)
  + put(c, K.arrow(14, { fletch: null, big: 0.6, w: 2.4 }), 20, 18, 1, 200) + put(c, K.arrow(14, { fletch: null, big: 0.6, w: 2.4 }), 44, 30, 1, 160));
def('pinBolt', 'steel', (c) => soft(rect(46, 0, 20, 64), '#3E4456', 0.9) + line('M46 0V64', INK, 2.4)
  + put(c, foe('#8A6AA8', 10, 0, 'daze'), 38, 32)
  + put(c, K.bolt(36), 10, 32, 1));
def('crankUp', 'fire', (c) => put(c, K.bolt(40), 10, 46, 1.1, -40)
  + impact(c, 48, 15, 10, '#FFFFFF', 8, 'fire')
  + put(c, [{ s: circle(0, 0, 8), f: 'iron', w: 3.4 }, { s: path('M0 0L8 8'), f: 'iron', w: 3.4 }, { s: circle(8, 8, 3), f: 'wood' }], 18, 20, 1));

// ======================================================================== Falconer
def('looseFalcon', 'air', (c) => crosshair(c, 40, 42, 12, '#FF5A4A') + put(c, falcon(), 28, 26, 0.9, 20));
def('keenEye', 'holy', (c) => crosshair(c, 32, 32, 16, '#FFFFFF') + put(c, K.dagger('gold'), 32, 32, 0.7, 45) + sparkles(c, [[48, 14, 5]], '#FFF6C0'));
def('flock', 'air', (c) => put(c, bird(1), 20, 20) + put(c, bird(1.2), 40, 30) + put(c, bird(0.9), 22, 44) + put(c, bird(0.8), 48, 50));
