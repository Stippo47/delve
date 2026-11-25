// Round 19 (icons-abil): Old Guard to Digger.
import { path, circle, ellipse, rect, poly, burst, spark, arc, band, plus, heartD, at, INK } from '../iconkit/kit.mjs';
import * as K from './props.mjs';
import { def } from './abilities.mjs';
import { towerShield, chevron, link, bone, orb } from './pieces.mjs';
const { put, soft, line, miter, speed, trail, impact, sparkles, floorRing, ground, glow, foe, zzz, crosshair } = K;

// a kite shield, point down (the Dame's: green face, gold rim)
const kite = (face = 'leaf', rim = 'gold') => [
  { s: path('M-16-18Q0-24 16-18Q16 6 0 26Q-16 6-16-18Z'), f: rim },
  { s: path('M-12-15Q0-20 12-15Q12 4 0 20Q-12 4-12-15Z'), f: face, noOutline: true, sh: [path('M0-22H14V24H0Z')], sho: 0.22, raw: '<path d="M-8-12Q-4-14.6 0-15" stroke="#FFFFFF" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round"/>' },
];
const roundShield = (face = 'bear', rim = 'goldDk') => [{ s: circle(0, 0, 18), f: rim }, { s: circle(0, 0, 13.6), f: face, noOutline: true, sh: [path('M0-16H16V16H0Z')], sho: 0.2, raw: '<circle r="4.6" fill="#E8B53A" stroke="#2B2230" stroke-width="2"/>' }];
const claws = (c, x, y, s = 1, col = '#FFF6E0') => c.obj([0, 1, 2].map((i) => ({ s: path(`M${x - 12 * s + i * 10 * s} ${y - 16 * s}Q${x - 4 * s + i * 10 * s} ${y} ${x - 10 * s + i * 10 * s} ${y + 18 * s}`), f: col, w: 4.6 * s })), { ow: 2.4 });
const gauntlet = () => [{ s: path('M-12 20V0L-16-8Q-17-12-13-12L-8-4V-18Q-8-22-4-22Q0-22 0-18V-6V-20Q0-24 4-24Q8-24 8-20V-6V-17Q8-21 12-21Q15-21 15-17V2Q15 12 8 14V20Z'), f: 'steel',
  sh: [path('M2-26Q20 0 6 22H18V-26Z')], shc: '#7D879A', sho: 0.35, ink: [path('M-12 14H8M-8-4V2M0-6V2M8-6V2')], inkw: 1.5 }, { s: rect(-15, 18, 26, 8, 2.4), f: 'gold' }];
const banner = (cloth = 'red') => [
  { s: path('M-14 30V-26'), f: 'woodDk', w: 4, k: 0.35 },
  { s: path('M-12-24H16L10-14L16-4H-12Z'), f: cloth, sh: [path('M-12-12H18V-2H-12Z')], sho: 0.2, raw: '<path d="M-2-20L1-14L6-13L2-10L3-5L-2-8L-6-5L-5-10L-9-13L-4-14Z" fill="#FFE07A"/>' },
  { s: circle(-14, -27, 3), f: 'gold' },
];
const hay = (s = 1) => [{ s: path(`M${-16 * s} ${8 * s}C${-18 * s} ${-6 * s} ${-6 * s} ${-14 * s} ${2 * s} ${-12 * s}C${14 * s} ${-14 * s} ${20 * s} ${-2 * s} ${16 * s} ${8 * s}Z`), f: 'straw',
  ink: [path(`M${-10 * s} ${4 * s}L${-6 * s} ${-6 * s}M${-2 * s} ${6 * s}L${0} ${-8 * s}M${6 * s} ${6 * s}L${8 * s} ${-6 * s}M${12 * s} ${4 * s}L${14 * s} ${-2 * s}`)], inkw: 1.3 * s }];
const bale = () => [{ s: circle(0, 0, 18), f: 'straw', ink: [circle(0, 0, 12), circle(0, 0, 6)], inkw: 1.6, sh: [path('M0-20H20V20H0Z')], sho: 0.12 }, { s: path('M-18-4H18M-18 4H18'), f: '#B07A30', w: 2.4, noOutline: true }];

// ======================================================================== Old Guard
def('greatSweep', 'steel', (c) => c.obj([{ s: band(32, 40, 24, 190, 350, 7), f: 'cream' }], { ow: 2.4 })
  + put(c, K.greatsword(), 32, 30, 0.72, 70));
def('rallyCry', 'holy', (c) => put(c, banner('red'), 30, 32, 0.92)
  + c.obj([{ s: path('M44 46L50 40L56 46'), f: '#FFF6E0', w: 4 }, { s: path('M44 56L50 50L56 56'), f: '#FFF6E0', w: 4 }], { ow: 2 }));
def('pommelStrike', 'steel', (c) => put(c, K.greatsword(), 32, 32, 0.7, -40) + put(c, K.sword({ w: 5.4, len: 30 }), 32, 32, 0.76, 45)
  + impact(c, 32, 22, 9, '#FFFFFF', 8, 'holy'));

// ======================================================================== Dame
def('riposte', 'steel', (c) => put(c, K.sword({ w: 5.4, len: 34, blade: 'steel' }), 44, 26, 0.74, 60)
  + put(c, kite(), 26, 36, 0.92)
  + sparkles(c, [[54, 14, 4.6]]));
def('challenge', 'holy', (c) => impact(c, 32, 48, 14, '#FFFFFF', 8, 'straw')
  + put(c, gauntlet(), 32, 30, 0.9, -12));
def('disarm', 'steel', (c) => c.obj(K.curvedArrow(32, 30, 20, 200, 330, 4.4, 7, 9).map((s) => ({ s, f: 'cream' })), { ow: 2 })
  + put(c, K.sword({ w: 5.6, len: 30 }), 34, 30, 0.74, 125)
  + impact(c, 18, 46, 8, '#FFFFFF', 6, 'holy'));

// ======================================================================== Griffon
def('swoop', 'air', (c) => c.obj([{ s: path(arc(32, 48, 14, 180, 400)), f: '#FFFFFF', w: 3.4 }], { ow: 2 })
  + c.obj([{ s: path('M32 30V44'), f: '#FFFFFF', w: 3.4 }, { s: path('M26 38L32 44L38 38'), f: '#FFFFFF', w: 3.4 }], { ow: 1.8 })
  + put(c, K.wings('white', 1.05), 32, 22));
def('hammerThrow', 'storm', (c) => c.obj(K.curvedArrow(32, 32, 21, 30, 300, 4.4, 7, 9).map((s) => ({ s, f: 'bolt' })), { ow: 2 })
  + put(c, K.hammer('iron'), 32, 32, 0.72, 30)
  + miter(put(c, [{ s: path(K.boltD), f: 'bolt' }], 49, 46, 0.4)));
def('wingShield', 'air', (c) => put(c, [
    { s: path('M0 26C-20 20-26 2-22-18C-14-10-8-8 0-8Z'), f: 'white', ink: [path('M-6 16Q-16 8-18-6M-4 6Q-12 2-14-8')], inkw: 1.5 },
    { s: path('M0 26C20 20 26 2 22-18C14-10 8-8 0-8Z'), f: 'white', sh: [path('M0-20H30V30H0Z')], shc: '#7AA0C0', sho: 0.25, ink: [path('M6 16Q16 8 18-6M4 6Q12 2 14-8')], inkw: 1.5 },
  ], 32, 32, 0.95)
  + c.obj([{ s: path(arc(32, 32, 27, 150, 210)), f: '#FFFFFF', w: 3 }, { s: path(arc(32, 32, 27, -30, 30)), f: '#FFFFFF', w: 3 }], { ow: 1.6 }));

// ======================================================================== Bulwark
def('brace', 'steel', (c) => impact(c, 44, 20, 11, '#FFFFFF', 8, 'holy')
  + put(c, K.spear('steel'), 28, 38, 0.8, 45)
  + put(c, foe('#8A6AA8', 7, -1, 'daze'), 51, 13));
def('shieldWall', 'steel', (c) => ground(c, 52, 'stone') + put(c, towerShield('blueDk'), 16, 34, 0.7) + put(c, towerShield('blueDk'), 48, 34, 0.7) + put(c, towerShield(), 32, 32, 0.82));
def('impale', 'blood', (c) => soft(ellipse(32, 54, 20, 5), '#2A0E14', 0.6) + put(c, foe('#8A6AA8', 12, 0, 'daze'), 32, 42)
  + put(c, K.spear('steel'), 34, 22, 0.8, 175));

// ======================================================================== Bearskin
def('maul', 'earth', (c) => ground(c, 50, 'earth') + c.obj([{ s: ellipse(36, 52, 16, 5), f: '#2A1E16' }], { ow: 2 })
  + line('M22 52l-6 6M50 52l6 6M36 56v6', INK, 2.4)
  + impact(c, 38, 46, 11, '#FFFFFF', 8, 'straw')
  + put(c, K.club(), 28, 28, 0.84, -125));
def('hibernate', 'night', (c) => put(c, [
    { s: circle(-12, -12, 7), f: 'bear' }, { s: circle(12, -12, 7), f: 'bear' },
    { s: ellipse(0, 2, 20, 16), f: 'bear', sh: [path('M6-16Q24 0 6 20H24V-16Z')], sho: 0.2,
      raw: `<ellipse cx="0" cy="8" rx="8" ry="6" fill="#E0C090"/><ellipse cx="0" cy="5" rx="3" ry="2.2" fill="${INK}"/><path d="M-11-1q3 2.6 6 0M5-1q3 2.6 6 0" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>` },
  ], 28, 38, 1)
  + zzz(c, 42, 16, 1.2));
def('bearRoar', 'blood', (c) => claws(c, 34, 32, 1.15, '#FFF6E0')
  + put(c, [{ s: ellipse(0, 4, 10, 8), f: 'bear' }, { s: circle(-9, -6, 4), f: 'bear' }, { s: circle(-3, -10, 4), f: 'bear' }, { s: circle(4, -10, 4), f: 'bear' }, { s: circle(10, -6, 4), f: 'bear' }], 18, 48, 0.8));

// ======================================================================== Warhelm
def('thunderBlow', 'storm', (c) => impact(c, 46, 30, 14, '#FFFFFF', 8, 'bolt')
  + put(c, K.helmHorned(), 26, 34, 0.95, 15)
  + speed(c, [[4, 46, 8]], '#FFF6E0', 3.4));
def('warHorn', 'storm', (c) => c.obj([{ s: ellipse(32, 36, 24, 10), f: 'bolt', w: 3, dash: '7 5' }], { ow: 1.8 })
  + put(c, K.hammer('iron'), 32, 28, 0.74, -20)
  + miter(put(c, [{ s: path(K.boltD), f: 'bolt' }], 50, 48, 0.42)) + miter(put(c, [{ s: path(K.boltD), f: 'bolt' }], 13, 22, 0.36, 10)));
def('skullSplitter', 'earth', (c) => ground(c, 50, 'earth') + line('M34 50l-8 10M34 50l6 10M34 50l14 4M34 50l-14 4', INK, 2.4)
  + impact(c, 36, 48, 11, '#FFFFFF', 8, 'straw')
  + put(c, K.hammer('iron'), 30, 30, 0.84, -120));

// ======================================================================== Bandit
def('smokeBomb', 'earth', (c) => c.obj([{ s: path('M32 32L12 18M32 32L52 22M32 32L32 54'), f: '#E8D8B0', w: 2.6 }], { ow: 1.8 })
  + c.obj([{ s: path(arc(32, 34, 26, 200, 330)), f: '#FFF6E0', w: 3, dash: '5 5' }], { ow: 1.6 })
  + put(c, orb('iron', 7), 12, 18) + put(c, orb('iron', 7), 52, 22) + put(c, orb('iron', 7), 32, 54) + put(c, orb('leather', 3.6), 32, 32));
def('pickpocket', 'steel', (c) => impact(c, 42, 30, 13, '#FFFFFF', 8, 'holy')
  + put(c, K.fist('skin', 0.86), 24, 36, 1)
  + put(c, K.dagger(), 50, 14, 0.5, 130)
  + speed(c, [[2, 30, 8], [2, 42, 8]], '#FFF6E0', 3.4));
def('lowBlow', 'blood', (c) => put(c, foe('#8A6AA8', 13, 0, 'daze'), 30, 30)
  + put(c, [{ s: path('M-20 0C-8 8 10 8 22-2L22 4C10 14-8 14-20 6Z'), f: 'steel', sh: [path('M-24 6H26V16H-24Z')], shc: '#7D879A', sho: 0.35 },
    { s: path('M22-8C28-8 32-2 30 8L26 6C28 0 26-4 22-4Z'), f: 'gold' }, { s: rect(26, 4, 6, 12, 2), f: 'leather' }], 28, 40, 1));

// ======================================================================== Shade
def('shadowWalk', 'shadow', (c) => put(c, [...K.puffs([[-14, 10, 9], [0, 14, 10], [14, 10, 9]], 'shadowDk')], 32, 40, 1, 0, 2.4)
  + put(c, K.dagger(), 24, 28, 0.82, -30) + put(c, K.dagger(), 40, 28, 0.82, 30)
  + sparkles(c, [[50, 14, 4.4], [12, 16, 3.6]], '#E0D0FF'));
def('blackout', 'shadow', (c) => glow(c, 32, 32, 28, '#FFE7A0', 0.8)
  + c.obj([{ s: burst(32, 32, 26, 20, 16, -90), f: '#FFE7A0', o: 0.9 }], { ow: 1.6 })
  + put(c, [{ s: circle(0, 0, 18), f: 'shadowDk', raw: '<path d="M-10-2l7 2.4-7 2zM10-2l-7 2.4 7 2z" fill="#E0D0FF"/>' }], 32, 32, 1));
def('deathMark', 'shadow', (c) => put(c, K.hoodFace('shadowDk', '#E0D0FF'), 16, 34, 0.62) + put(c, K.hoodFace('shadowDk', '#E0D0FF'), 48, 34, 0.62)
  + put(c, K.hoodFace('shadow', '#FFFFFF'), 32, 36, 0.86));

// ======================================================================== Haymaker
def('toss', 'earth', (c) => c.obj([{ s: path('M38 40Q30 6 12 22'), f: '#FFF6E0', w: 3.2, dash: '5 4' }], { ow: 1.6 })
  + put(c, foe('#8A6AA8', 8, 0, 'daze'), 14, 22, 1, 160)
  + put(c, K.pitchfork(), 42, 34, 0.74, 20));
def('pitchHay', 'nature', (c) => put(c, hay(1), 38, 22, 1, 20) + put(c, hay(0.6), 50, 40, 1, -10)
  + put(c, K.pitchfork(), 22, 38, 0.72, 50));
def('forkCharge', 'earth', (c) => soft(rect(0, 50, 64, 20), '#3A2C20', 0.9) + line('M4 50H60', INK, 2.4)
  + speed(c, [[2, 24, 10], [2, 36, 8]])
  + put(c, [{ s: path('M-14-16H10V16H-14A6 16 0 0 1-14-16Z'), f: 'straw', ink: [path('M-10-10H8M-12 0H8M-10 10H8')], inkw: 1.3 },
    { s: ellipse(10, 0, 9, 16), f: 'straw', ink: [path('M10-8A5 8 0 1 1 10 8M10-2A2 2 0 1 1 10 2')], inkw: 1.4 }, { s: path('M-4-16V16'), f: '#B07A30', w: 2.4, noOutline: true }], 34, 33, 1));

// ======================================================================== Digger
def('dirtFling', 'earth', (c) => c.obj([[46, 14, 5], [52, 28, 5.4], [48, 42, 4.6], [36, 12, 3.6], [56, 50, 3.4]].map(([x, y, r]) => ({ s: circle(x, y, r), f: 'dirt' })), { ow: 2.2 })
  + put(c, K.spade(), 24, 36, 0.8, -50));
def('burrow', 'earth', (c) => ground(c, 44, 'dirt', 'Q12 38 20 44H44Q52 36 60 44H66') + line('M16 52Q32 60 48 52', INK, 2.4) + line('M16 52Q32 60 48 52', '#C8A070', 3.4, 1)
  + put(c, K.mound('dirt', 12, 9), 14, 44) + put(c, K.mound('dirt', 12, 9), 50, 44)
  + c.obj([{ s: path('M50 34V14'), f: '#FFF6E0', w: 4 }, { s: path('M42 20L50 12L58 20'), f: '#FFF6E0', w: 4 }], { ow: 2 }));
def('spadeBat', 'earth', (c) => ground(c, 52, 'dirt')
  + put(c, K.mound('dirt', 22, 18), 32, 52)
  + at(path('M24 40l6 2-6 2zM40 40l-6 2 6 2z'), 'fill="#FFFFFF"')
  + put(c, K.spade(), 46, 22, 0.66, 20));
