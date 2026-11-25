// Round 19 (icons-abil): Grenadier to The Mob.
import { path, circle, ellipse, rect, poly, burst, spark, arc, band, plus, heartD, at, INK } from '../iconkit/kit.mjs';
import * as K from './props.mjs';
import { def } from './abilities.mjs';
import { towerShield, chevron, link, bone, orb } from './pieces.mjs';
const { put, soft, line, miter, speed, trail, impact, sparkles, floorRing, ground, glow, foe, zzz, crosshair, fuseSpark } = K;

const blast = (c, x, y, r) => c.obj([{ s: burst(x, y, r, r * 0.62, 10, -90), f: 'ember' }, { s: burst(x, y, r * 0.66, r * 0.4, 10, -72), f: 'fire', noOutline: true }, { s: circle(x, y, r * 0.3), f: 'fireCore', noOutline: true }], { ow: 2.6 });
const anchor = () => [
  { s: path('M0-18V20'), f: 'iron', w: 5.4 }, { s: path('M-10-10H10'), f: 'iron', w: 4.4 },
  { s: path('M-20 6Q-18 22 0 22Q18 22 20 6'), f: 'iron', w: 5.4 }, { s: path('M-24 8L-18 2L-16 10Z'), f: 'iron' }, { s: path('M24 8L18 2L16 10Z'), f: 'iron' },
  { s: circle(0, -22, 5), f: 'iron', w: 3.6 },
];
const waveCurl = () => [{ s: path('M-28 18C-24 0-12-16 6-16C18-16 26-8 24 2C22 10 12 10 10 4C8-2 14-4 16 0C14-10 0-10-6 2C-12 14-14 18-12 22Z'), f: 'water',
  hi: [path('M-26 12C-20-4-8-14 6-14')], hio: 0.4, raw: '<path d="M-24 14C-18 0-8-10 4-12" stroke="#FFFFFF" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>' }];
const javelin = (L = 30) => [{ s: path(`M${-L} 0H${L - 8}`), f: 'wood', w: 3.6, k: 0.35 }, { s: path(`M${L + 6} 0L${L - 10}-6L${L - 10} 6Z`), f: 'steel' }, { s: path(`M${-L + 4}-4L${-L + 10} 0L${-L + 4} 4`), f: '#E0504A', w: 2.4 }];
const kunai = () => [{ s: path('M0-18L5-6L2-4V4H-2V-4L-5-6Z'), f: 'steel', sh: [path('M0-20H6V6H0Z')], shc: '#7D879A', sho: 0.35 }, { s: rect(-2, 4, 4, 9, 1), f: 'crimson' }, { s: circle(0, 16, 3), f: 'iron', w: 2 }];
const logD = () => [{ s: rect(-18, -8, 34, 16, 4), f: 'wood', ink: [path('M-10-8Q-6 0-10 8M4-8Q0 0 4 8')], inkw: 1.3 }, { s: ellipse(16, 0, 6, 8), f: 'tan', ink: [ellipse(16, 0, 3, 4.4)], inkw: 1.3 }];
const caltrop = (s = 1) => [{ s: path(`M0 ${-10 * s}L${3 * s} ${2 * s}L${10 * s} ${7 * s}L0 ${4 * s}L${-10 * s} ${7 * s}L${-3 * s} ${2 * s}Z`), f: 'iron', hi: [path(`M0 ${-10 * s}L${-3 * s} ${2 * s}L0 ${4 * s}Z`)], hio: 0.4 }];
const cannonball = (r = 9) => [{ s: circle(0, 0, r), f: 'coal', hi: [circle(-r * 0.35, -r * 0.35, r * 0.3)], hio: 0.4 }];
const ramHead = () => [
  { s: path('M-6-12C-22-22-30-4-18 4C-12 8-8 2-12-2C-16-6-20-4-18 0'), f: 'tan', w: 6 },
  { s: path('M6-12C22-22 30-4 18 4C12 8 8 2 12-2C16-6 20-4 18 0'), f: 'tan', w: 6 },
  { s: path('M0-16C10-16 12-6 10 6C8 16 4 20 0 20C-4 20-8 16-10 6C-12-6-10-16 0-16Z'), f: 'fur', sh: [path('M2-18Q16 2 2 22H16V-18Z')], sho: 0.2,
    raw: `<circle cx="-4.6" cy="-2" r="2" fill="${INK}"/><circle cx="4.6" cy="-2" r="2" fill="${INK}"/><ellipse cx="0" cy="13" rx="5" ry="3.6" fill="#E8B0A8"/><path d="M-2 13h4" stroke="${INK}" stroke-width="1.6"/>` },
  { s: path('M-8-14Q0-22 8-14Q4-10 0-12Q-4-10-8-14Z'), f: 'white' },
];
const sheep = () => [
  { s: path('M-16 4A7 7 0 0 1-12-8A8 8 0 0 1 2-12A8 8 0 0 1 14-6A7 7 0 0 1 14 8H-14A6 6 0 0 1-16 4Z'), f: 'white' },
  { s: path('M-12 8L-14 16M-4 8V16M6 8V16M12 8L14 16'), f: 'coal', w: 3 },
  { s: ellipse(18, -6, 6, 5), f: 'coal', raw: '<circle cx="20" cy="-7" r="1.4" fill="#FFFFFF"/>' },
];
const jaws = () => [
  { s: path('M-24 4A24 24 0 0 1 24 4'), f: 'iron', w: 5.4 },
  { s: path('M-22 2L-18-8L-14 0L-10-12L-6-2L-2-14L2-2L6-12L10 0L14-8L18 2Z'), f: 'steel' },
  { s: path('M-26 8H26'), f: 'ironDk', w: 5 },
  { s: circle(0, 8, 5), f: 'ironDk' },
];
const barrels = () => [{ s: rect(-26, -10, 40, 8, 3), f: 'iron', hi: [rect(-26, -10, 40, 2.6)], hio: 0.4 }, { s: rect(-26, -1, 40, 8, 3), f: 'iron', hi: [rect(-26, -1, 40, 2.6)], hio: 0.4 }, { s: path('M-26 -12H-34L-40 12H-26Z'), f: 'woodDk' }];
const bush = () => [
  { s: path('M-22 14A10 10 0 0 1-16-4A12 12 0 0 1 2-14A12 12 0 0 1 18-4A10 10 0 0 1 22 14Z'), f: 'leaf', sh: [path('M6-16Q26 0 10 16H26V-16Z')], sho: 0.2,
    ink: [path('M-12 2q3-3 6 0M6-4q3-3 6 0M-2 8q3-3 6 0')], inkw: 1.4, raw: '<path d="M-8-2l5 1.6-5 1.4zM10-2l-5 1.6 5 1.4z" fill="#FFFFFF"/>' },
];
const gladius = () => [{ s: rect(-2.6, 8, 5.2, 10, 2), f: 'leather' }, { s: path('M0-24L5-16V6H-5V-16Z'), f: 'gold', sh: [path('M0-26H7V8H0Z')], sho: 0.25 }, { s: rect(-8, 4, 16, 4.6, 2), f: 'goldDk' }, { s: circle(0, 19, 3.4), f: 'goldDk' }];
const swapArrows = () => [...K.curvedArrow(0, 0, 16, 200, 340, 5, 8, 9), ...K.curvedArrow(0, 0, 16, 20, 160, 5, 8, 9)];
const boot = () => [{ s: path('M-10-18H6V2L18 8Q22 10 22 16V20H-12V-2Z'), f: 'red', sh: [path('M-14 14H24V22H-14Z')], sho: 0.4 }, { s: path('M18 8Q26 4 24-2'), f: 'gold', w: 3 }];
const turret = () => [
  { s: path('M-16 20L-10 4H10L16 20Z'), f: 'iron', sh: [path('M2 2H18V22H2Z')], sho: 0.2 },
  { s: circle(0, -2, 11), f: 'copper', hi: [circle(-4, -6, 3)], hio: 0.5 },
  { s: rect(6, -6, 20, 4, 1.4), f: 'iron' }, { s: rect(6, 0, 20, 4, 1.4), f: 'iron' },
];
const wrench = () => [{ s: path('M-20 20L6-6'), f: 'steelDk', w: 6.4 }, { s: path('M2-10A10 10 0 1 1 14 2L10-2L8-8L2-10Z'), f: 'steelDk' }];
const gear = (r = 12, n = 8) => [{ s: burst(0, 0, r, r * 0.78, n, -90).replace(/L/g, 'L'), f: 'brass', raw: `<circle r="${r * 0.36}" fill="#2B2230"/>` }];
const drone = () => [
  { s: ellipse(0, 4, 14, 11), f: 'copper', hi: [ellipse(-4, -1, 5, 3)], hio: 0.5, raw: `<circle cx="-4" cy="4" r="2.4" fill="#2B2230"/><circle cx="5" cy="4" r="2.4" fill="#2B2230"/>` },
  { s: path('M0-7V-14M-6-14H6M-6-18V-10M6-18V-10'), f: 'brass', w: 2.8 },
  { s: path('M-10 14L-12 20M10 14L12 20'), f: 'iron', w: 3 },
];
const wingedHeart = () => [...K.wings('white', 0.8).map((p) => ({ ...p, t: 'translate(0 -2)' })), ...K.heart('rose', 0.42)];
const lips = () => [{ s: path('M-16 0Q-8-10 0-5Q8-10 16 0Q8 12 0 12Q-8 12-16 0Z'), f: 'rose', raw: `<path d="M-15 0Q0 4 15 0" stroke="${INK}" stroke-width="1.8" fill="none"/><path d="M-8-4Q-4-7 0-4" stroke="#FFFFFF" stroke-width="1.8" fill="none" opacity=".7"/>` }];
const torch = () => [{ s: path('M0 26V-4'), f: 'wood', w: 4.4, k: 0.35 }, { s: rect(-4, -8, 8, 6, 1.4), f: 'iron' }, ...K.flame(0.5).map((p) => ({ ...p, t: 'translate(0 -14)' }))];

// ======================================================================== Grenadier
def('bigBomb', 'fire', (c) => put(c, K.bomb('coal', 1.25), 30, 36) + fuseSpark(c, 51, 12, 7));
def('stickyBomb', 'poison', (c) => c.obj([{ s: burst(30, 40, 20, 12, 9, -70), f: 'goo' }], { ow: 2.4 }) + put(c, K.bomb('coal', 0.9), 30, 38) + fuseSpark(c, 46, 20, 6));
def('blastOff', 'fire', (c) => blast(c, 32, 50, 16)
  + c.obj([{ s: K.fatArrow(30, 10, 12, 8), f: 'cream', t: 'translate(32 40) rotate(-90)' }], { ow: 2.6 }));

// ======================================================================== Harpooner
def('reelIn', 'water', (c) => c.obj([{ s: path('M6 50Q20 56 28 40'), f: '#F2E8D2', w: 2.6 }], { ow: 1.6 })
  + put(c, K.harpoon(44), 14, 46, 1, -40)
  + put(c, foe('#8A6AA8', 8, -1, 'daze'), 50, 18));
def('rogueWave', 'water', (c) => put(c, waveCurl(), 32, 34, 1.1)
  + c.obj([[50, 44, 3], [54, 30, 2.4], [14, 12, 2.6]].map(([x, y, r]) => ({ s: circle(x, y, r), f: 'foam' })), { ow: 1.6 }));
def('anchorDrop', 'water', (c) => put(c, anchor(), 32, 30, 0.95)
  + impact(c, 32, 54, 9, '#FFFFFF', 8, 'foam')
  + c.obj([{ s: path('M32 4V9'), f: 'iron', w: 3, dash: '2 3' }], { ow: 1.6 }));

// ======================================================================== Javelin Huntress
def('runningThrow', 'earth', (c) => speed(c, [[4, 22, 14], [4, 42, 14]]) + put(c, K.spear('steel', 'wood', 30), 32, 32, 0.95, 90)
  + impact(c, 56, 32, 8, '#FFFFFF', 6, 'holy'));
def('bound', 'nature', (c) => c.obj(K.curvedArrow(30, 44, 16, -20, -170, 4.6, 7, 9).map((s) => ({ s, f: 'cream' })), { ow: 2 })
  + put(c, javelin(22), 34, 22, 1, -20));
def('prey', 'nature', (c) => ground(c, 54, 'earth') + put(c, javelin(16), 18, 30, 1, 100) + put(c, javelin(18), 34, 26, 1, 90) + put(c, javelin(16), 48, 32, 1, 80));

// ======================================================================== Marksman
def('aimedShot', 'steel', (c) => crosshair(c, 38, 32, 14, '#FF5A4A')
  + c.obj([{ s: path('M4 32H30'), f: '#FFF6E0', w: 3.6 }], { ow: 1.8 })
  + put(c, [{ s: path('M-6-3.6H2A4 3.6 0 0 1 2 3.6H-6Z'), f: 'gold' }], 36, 32, 1.2));
def('bayonet', 'steel', (c) => put(c, K.musket(), 28, 38, 0.9, -30)
  + put(c, [{ s: path('M0-3L24 0L0 3Z'), f: 'steel' }], 46, 21, 1, -30)
  + impact(c, 52, 14, 7, '#FFFFFF', 6, 'holy'));
def('ricochet', 'storm', (c) => c.obj([{ s: path('M6 50L22 20L40 46L56 16'), f: '#FFF6E0', w: 3, dash: '5 3' }], { ow: 1.6 })
  + impact(c, 22, 20, 7, '#FFFFFF', 6, 'bolt') + impact(c, 40, 46, 7, '#FFFFFF', 6, 'bolt')
  + put(c, [{ s: path('M-6-3.6H2A4 3.6 0 0 1 2 3.6H-6Z'), f: 'gold' }], 54, 20, 1.3, -60));

// ======================================================================== Ninja
def('shurikenFan', 'shadow', (c) => [[16, 18, 150], [32, 14, 180], [48, 18, 210], [18, 44, 120], [46, 44, 240]].map(([x, y, a]) => put(c, kunai(), x, y, 0.72, a)).join('')
  + c.obj([{ s: circle(32, 34, 5), f: '#C9B0FF', o: 0.8 }], { ow: 1.6 }));
def('substitution', 'earth', (c) => put(c, [...K.puffs([[-12, 4, 10], [2, -4, 12], [14, 6, 9], [0, 10, 9]], 'white')], 32, 28, 1, 0, 2.4)
  + put(c, logD(), 30, 44, 1, -12));
def('caltrops', 'steel', (c) => ground(c, 56, 'stone') + put(c, caltrop(1.3), 20, 30) + put(c, caltrop(1.1), 44, 22, 1, 30) + put(c, caltrop(1.2), 40, 46, 1, -20) + put(c, caltrop(0.9), 16, 50, 1, 15));

// ======================================================================== Pirate
def('pointBlank', 'fire', (c) => put(c, [...K.puffs([[-6, 0, 8], [6, -4, 9], [8, 8, 7]], 'white')], 46, 26, 1, 0, 2.2)
  + impact(c, 40, 30, 8, '#FFFFFF', 8, 'fire')
  + put(c, K.pistol(), 24, 40, 1.05, -15));
def('grog', 'earth', (c) => put(c, bottle_(), 32, 34, 1, 12));
function bottle_() { return K.bottle('#7FB070'); }
def('broadside', 'water', (c) => c.obj([{ s: path('M4 50Q22 0 44 24'), f: '#FFF6E0', w: 3, dash: '5 4' }], { ow: 1.6 })
  + put(c, cannonball(9), 44, 26) + blast(c, 46, 50, 10));

// ======================================================================== Slinger
def('stunStone', 'earth', (c) => put(c, foe('#8A6AA8', 13, 0, 'daze'), 32, 44)
  + put(c, K.rock('stone', 0.7), 32, 18)
  + sparkles(c, [[14, 30, 4.4], [50, 30, 4.4]], '#FFE07A'));
def('ramCharge', 'earth', (c) => speed(c, [[4, 50, 10]]) + put(c, ramHead(), 32, 32, 1.05));
def('gravel', 'night', (c) => c.obj([{ s: path('M8 48Q30 6 56 44'), f: '#FFF6E0', w: 2.6, dash: '4 4' }], { ow: 1.4 })
  + put(c, sheep(), 32, 26, 0.95)
  + zzz(c, 44, 50, 0.8));

// ======================================================================== Trapper
def('jawTrap', 'steel', (c) => put(c, jaws(), 32, 34, 1) + ground(c, 46, 'earth'));
def('snareNet', 'fire', (c) => put(c, barrels(), 30, 34, 0.95)
  + impact(c, 48, 30, 8, '#FFFFFF', 8, 'fire')
  + c.obj([[54, 16, 2.6], [58, 28, 2.6], [56, 42, 2.6], [50, 50, 2.4]].map(([x, y, r]) => ({ s: circle(x, y, r), f: 'iron' })), { ow: 1.6 }));
def('tripwire', 'nature', (c) => put(c, bush(), 32, 36, 1.1));

// ======================================================================== Gladiator
def('netThrow', 'blood', (c) => soft(path('M2 62L24 34L32 42Z'), '#FFCE6A', 0.35) + put(c, K.spear('gold', 'woodDk', 30), 32, 32, 1, 45));
def('showboat', 'earth', (c) => floorRing(c, 32, 44, 24, 9, 'sand', '#F0D8A0', 0.5, 5) + put(c, gladius(), 32, 30, 0.9, -35) + put(c, gladius(), 32, 30, 0.9, 35));
def('shieldRush', 'steel', (c) => speed(c, [[4, 22, 10], [2, 32, 12], [4, 42, 10]]) + put(c, [{ s: circle(0, 0, 18), f: 'gold' }, { s: circle(0, 0, 13.6), f: 'red', noOutline: true, sh: [path('M0-16H16V16H0Z')], sho: 0.2, raw: '<circle r="4.6" fill="#E8B53A" stroke="#2B2230" stroke-width="2"/>' }], 38, 32, 1.05));

// ======================================================================== Jester
def('mock', 'charm', (c) => c.obj(swapArrows().map((s) => ({ s, f: 'cream' })), { ow: 2.4, t: 'translate(32 32)' })
  + c.obj([[22, 22, 2.6, '#FFE07A'], [42, 40, 2.6, '#7FD6F5'], [44, 20, 2.2, '#9AF07A'], [20, 42, 2.2, '#FF7A9A']].map(([x, y, r, f]) => ({ s: rect(x - r, y - r, r * 2, r * 2, 0.6), f, t: `rotate(30 ${x} ${y})` })), { ow: 1.4 }));
def('befuddle', 'charm', (c) => put(c, [{ s: path('M-16-16H0V0Q14 2 20-4Q24-8 22-14Q28-8 26 0Q22 12 4 12H-18V-4Z'), f: 'violet', sh: [path('M-20 6H30V14H-20Z')], sho: 0.3 }, { s: circle(22, -16, 4), f: 'gold' }], 30, 38, 1)
  + c.obj([{ s: path('M44 50a4 4 0 1 1 4 4a7 7 0 1 1 7-7'), f: '#FFF6E0', w: 2.6 }], { ow: 1.6 }));
def('juggle', 'charm', (c) => c.obj([{ s: path(arc(32, 40, 18, 180, 360)), f: '#FFF6E0', w: 2.6, dash: '4 4' }], { ow: 1.4 })
  + put(c, orb('red', 7), 14, 38) + put(c, orb('blue', 7), 32, 20) + put(c, orb('gold', 7), 50, 38));

// ======================================================================== Samurai
def('iaido', 'steel', (c) => c.obj([{ s: path('M6 44L58 18'), f: '#FFFFFF', w: 3.4 }], { ow: 1.6 }) + put(c, K.katana(), 30, 36, 0.86, 64)
  + sparkles(c, [[50, 30, 4.6]]));
def('focus', 'holy', (c) => glow(c, 32, 32, 26, '#FFFBEA', 0.8) + put(c, K.katana(), 32, 32, 0.86, 8)
  + sparkles(c, [[16, 22, 4.4], [48, 40, 4.4], [46, 14, 3.4]]));
def('crescentCut', 'steel', (c) => c.obj([{ s: path('M14 14A26 26 0 0 1 50 50A22 22 0 0 0 14 14Z'), f: 'white' }], { ow: 2.4 })
  + put(c, K.katana(), 26, 40, 0.74, -40));

// ======================================================================== Valkyrie
def('valkyrieCall', 'holy', (c) => glow(c, 32, 32, 26, '#FFFBEA', 0.9) + put(c, wingedHeart(), 32, 32, 1));
def('spearThrow', 'storm', (c) => put(c, K.spear('gold', 'wood', 30), 34, 32, 0.95, 45) + put(c, K.wings('white', 0.55), 20, 44, 1, 45)
  + sparkles(c, [[50, 46, 4]], '#FFF7C2'));
def('skyDive', 'holy', (c) => impact(c, 32, 52, 12, '#FFFFFF', 8, 'holy')
  + put(c, K.wings('white', 0.5), 32, 16)
  + c.obj([{ s: K.fatArrow(28, 10, 12, 8), f: 'cream', t: 'translate(32 12) rotate(90)' }], { ow: 2.6 }));

// ======================================================================== Engineer
def('deployTurret', 'steel', (c) => ground(c, 52, 'stone') + put(c, turret(), 28, 36, 1)
  + c.obj([[50, 26, 2.4], [56, 32, 2.4]].map(([x, y, r]) => ({ s: circle(x, y, r), f: 'gold' })), { ow: 1.4 }));
def('tinker', 'brass', (c) => put(c, gear(14, 9), 38, 38) + put(c, wrench(), 28, 26, 1));
def('shockMine', 'storm', (c) => put(c, drone(), 32, 36, 1.15) + miter(put(c, [{ s: path(K.boltD), f: 'bolt' }], 50, 16, 0.42)) + miter(put(c, [{ s: path(K.boltD), f: 'bolt' }], 14, 18, 0.34, -20)));

// ======================================================================== Werewolf
def('turnWolf', 'night', (c) => put(c, [{ s: circle(0, 0, 20), f: 'holy' }], 38, 24) + put(c, K.wolfHead(), 28, 40, 0.8, -30));
def('frenzy', 'blood', (c) => c.obj([0, 1, 2].map((i) => ({ s: path(`M${18 + i * 10} 12Q${26 + i * 10} 32 ${20 + i * 10} 52`), f: '#FFF6E0', w: 4.6 })), { ow: 2.4 })
  + c.obj([{ s: path('M44 18L52 12L60 18'), f: '#FFE07A', w: 3.4 }, { s: path('M44 26L52 20L60 26'), f: '#FFE07A', w: 3.4 }], { ow: 1.8 }));
def('pounce', 'night', (c) => c.obj([{ s: path('M6 50Q18 10 44 22'), f: '#FFF6E0', w: 3, dash: '5 4' }], { ow: 1.6 })
  + put(c, K.wolfHead(), 40, 34, 0.68, 20));

// ======================================================================== Enchantress
def('heartstring', 'charm', (c) => c.obj([{ s: path('M14 46C22 34 14 26 26 22C38 18 40 34 52 26'), f: '#FF8AC8', w: 3.2 }], { ow: 1.8 })
  + put(c, K.heart('rose', 0.42), 16, 46) + put(c, foe('#8A6AA8', 8, -1), 50, 22));
def('sweetheart', 'charm', (c) => put(c, lips(), 24, 40, 1, -10) + put(c, K.heart('pink', 0.34), 44, 22) + put(c, K.heart('pink', 0.22), 50, 40));
def('heartbreak', 'charm', (c) => put(c, [{ s: path('M-2 23C-19 10-26 1-26-8.4A13 13 0 0 1-2-12.6L-6-2L2 4L-4 14Z'), f: 'rose' }, { s: path('M4 21L10 12L4 4L12-4L6-12.6A13 13 0 0 1 28-8.4C28 1 21 10 4 21Z'), f: 'pink' }], 32, 32, 0.95));

// ======================================================================== The Mob
def('pileOn', 'fire', (c) => put(c, K.pitchfork(), 32, 32, 0.8, -35) + put(c, torch(), 32, 34, 0.8, 35) + put(c, foe('#8A6AA8', 9, 0, 'daze'), 32, 50));
def('surround', 'earth', (c) => [0, 90, 180, 270].map((a) => c.obj([{ s: K.fatArrow(14, 7, 8, 5), f: 'cream' }], { ow: 2.2, t: `translate(32 32) rotate(${a}) translate(-24 0)` })).join('')
  + put(c, foe('#8A6AA8', 7, 0, 'daze'), 32, 32));
def('scatter', 'earth', (c) => [45, 135, 225, 315].map((a) => c.obj([{ s: K.fatArrow(16, 7, 8, 5), f: 'cream' }], { ow: 2.2, t: `translate(32 32) rotate(${a}) translate(6 0)` })).join('')
  + c.obj([{ s: K.P0.puff(32, 34, 6), f: 'white' }], { ow: 2 }));
