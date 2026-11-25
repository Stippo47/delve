// Round 19 (icons-abil): Raise Dead and Chain Lightning, redrawn (the designer liked neither round 14 version).
// Three tries each for the board card; OPTIONS[id] = [{ key, name, line, el, draw }], the first is the one in the game.
import { path, circle, ellipse, rect, burst, arc, at, INK } from '../iconkit/kit.mjs';
import * as K from './props.mjs';
import { def } from './abilities.mjs';
const { put, soft, line, miter, sparkles, ground, glow, foe, impact } = K;

// a small skeleton standing, fist up: skull, ribs, arms (the left one punching up), legs
const skeleton = (eye = '#B5F29A') => [
  { s: path('M-4 10L-8 26M4 10L8 26'), f: 'bone', w: 4.4 },
  { s: path('M-6-4L-16-12L-14-24M6-4L14 6'), f: 'bone', w: 4.2 },
  { s: path('M-8-6H8V10Q0 14-8 10Z'), f: 'bone', ink: [path('M-8-1H8M-8 4H8M0-6V12')], inkw: 1.6 },
  { s: circle(-14, -26, 4.4), f: 'bone' },
  { s: path('M0-28C9-28 12-22 12-16C12-12 10-10 8-9V-6H-8V-9C-10-10-12-12-12-16C-12-22-9-28 0-28Z'), f: 'bone', sh: [path('M3-30H14V-4H6Q9-16 3-30Z')], shc: '#8A7A58', sho: 0.28,
    raw: `<ellipse cx="-4.6" cy="-17" rx="3.6" ry="4" fill="${INK}"/><ellipse cx="4.6" cy="-17" rx="3.6" ry="4" fill="${INK}"/><circle cx="-4.6" cy="-16.6" r="1.8" fill="${eye}"/><circle cx="4.6" cy="-16.6" r="1.8" fill="${eye}"/><path d="M0-12.4l1.6 2.6h-3.2z" fill="${INK}"/>` },
];
const grave = () => [{ s: path('M-14 20V-8Q-14-20 0-20Q14-20 14-8V20Z'), f: 'stone', sh: [path('M2-22H16V22H2Z')], sho: 0.25, ink: [path('M-6-6H6M0-12V2')], inkw: 2.2, raw: '<path d="M-2 4L3 8L-1 12L4 20" stroke="#B5F29A" stroke-width="3" fill="none" stroke-linejoin="round"/>' }];
// a chain link of lightning: a jagged oval band
const boltLink = (rx = 13, ry = 8) => {
  const pts = []; const n = 12;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, j = i % 2 ? 1.12 : 0.9; pts.push([Math.cos(a) * rx * j, Math.sin(a) * ry * j]); }
  return [{ s: path('M' + pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L') + 'Z'), f: 'bolt', w: 4 }];
};

export const OPTIONS = {
  raiseDead: [
    { key: 'a', name: 'A skeleton gets up, fist raised', line: 'One of the small punching skeletons climbing out of the grave dirt, lit green from below.', el: 'necrotic',
      draw: (c) => glow(c, 32, 46, 26, '#B5F29A', 0.9) + put(c, skeleton(), 32, 34, 1) + ground(c, 52, 'earth', 'Q12 46 22 50Q32 44 42 50Q52 46 66 50')
        + sparkles(c, [[50, 18, 3.6], [14, 40, 3]], '#D8FFB0') },
    { key: 'b', name: 'A skull rising', line: 'Bigger and plainer: a skull with green eyes coming up out of the earth.', el: 'necrotic',
      draw: (c) => glow(c, 32, 44, 26, '#B5F29A', 0.8) + put(c, K.skull('#B5F29A', '#B5F29A'), 32, 30, 0.86) + ground(c, 48, 'earth', 'Q10 44 18 47Q26 43 34 47Q42 43 50 47Q58 44 66 48')
        + c.obj([{ s: path('M20 46V38M44 46V36'), f: '#D8FFB0', w: 2.6 }], { ow: 1.4 }) },
    { key: 'c', name: 'A grave cracking open', line: 'A gravestone with green light pouring out of the crack and a hand reaching up beside it.', el: 'necrotic',
      draw: (c) => glow(c, 30, 40, 24, '#B5F29A', 0.8) + put(c, grave(), 26, 32, 1) + put(c, K.boneHand(), 48, 40, 0.5, 10) + ground(c, 52, 'earth') },
  ],
  chainLightning: [
    { key: 'a', name: 'A chain made of lightning', line: 'Three links of a chain, each a crackling ring of lightning: "chain" and "lightning" in one shape.', el: 'storm',
      draw: (c) => put(c, boltLink(11, 6.4), 19, 45, 1, -45) + put(c, boltLink(11, 4.4), 32, 32, 1, 45) + put(c, boltLink(11, 6.4), 45, 19, 1, -45)
        + miter(put(c, [{ s: path(K.boltD), f: 'bolt' }], 15, 18, 0.42, 15)) + miter(put(c, [{ s: path(K.boltD), f: 'bolt' }], 49, 46, 0.42, 15)) },
    { key: 'b', name: 'The bolt arcs from foe to foe', line: 'Two big enemies and the bolt leaping between them in an arc, sparks where it lands.', el: 'storm',
      draw: (c) => miter(c.obj([{ s: path('M15 34L20 20L28 24L32 10L38 20L44 16L49 34'), f: 'bolt', w: 5, cap: 'butt' }], { ow: 2.4 }))
        + put(c, foe('#9AA6DA', 10, 0, 'daze'), 15, 45) + put(c, foe('#9AA6DA', 10, 0, 'daze'), 49, 45) },
    { key: 'c', name: 'A forking bolt', line: 'One bolt splitting into three, each branch ending in a spark: the jumps without the enemies.', el: 'storm',
      draw: (c) => miter(c.obj([{ s: path('M8 10L22 22L18 26L30 32'), f: 'bolt', w: 5.6, cap: 'butt' }, { s: path('M30 32L46 22L44 14M30 32L50 40M30 32L36 46L30 54'), f: 'bolt', w: 4.2, cap: 'butt' }], { ow: 2.4 }))
        + impact(c, 44, 13, 6, '#FFFFFF', 6, 'bolt') + impact(c, 51, 40, 6, '#FFFFFF', 6, 'bolt') + impact(c, 29, 54, 6, '#FFFFFF', 6, 'bolt') },
  ],
};
for (const [id, list] of Object.entries(OPTIONS)) def(id, list[0].el, list[0].draw);
