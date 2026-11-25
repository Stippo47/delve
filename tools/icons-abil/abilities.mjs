// Round 19 (icons-abil): every hero ability's picture. Each entry: el (the backdrop's element, tools/iconkit/kit.mjs
// ELEMENT), draw(c) -> markup in the 64 box (clipped to the tile's window, 7.6..56.4), and optionally glow ([x, y] 0..1).
// The rule for all of them: one bold subject that fills the window, at most one helper (an effect, a foe), the ink line
// even (props.mjs put()), so the picture still reads at the HUD's 24 px.
import { path, circle, ellipse, rect, poly, burst, spark, arc, band, plus, heartD, at, INK } from '../iconkit/kit.mjs';
import * as K from './props.mjs';
const { put, soft, line, miter, speed, trail, impact, sparkle, sparkles, floorRing, ground, glow, beam, ripple, foe, zzz, crosshair, fuseSpark } = K;

export const ICONS = {};
export const def = (id, el, draw, o = {}) => { ICONS[id] = { el, draw, ...o }; };

// ======================================================================== Paladin
// (round 14's style A drawing, which the designer liked better: the shield driven into a white-gold bang)
def('shieldBash', 'holy', (c) => speed(c, [[8, 26, 9], [7, 36, 7], [9, 46, 8]])
  + impact(c, 45, 22, 13)
  + put(c, K.shield(), 29, 35, 0.98, -12));
def('guard', 'steel', (c) => put(c, K.heart('red', 0.56), 42, 23)
  + put(c, K.shield('blue', 'gold'), 26, 38, 0.8, -8));
def('consecrate', 'holy', (c) => K.beam(c, 10, 54, 4, 46, '#FFFBEA', 0.7)
  + floorRing(c, 32, 46, 21, 7, 'gold', '#FFFBEA', 0.85)
  + put(c, K.sword({ w: 6.4, len: 32 }), 32, 22, 0.86, 180)
  + sparkles(c, [[14, 22, 4.6], [50, 30, 4]]));

// ======================================================================== Archer
def('barrage', 'nature', (c) => line('M6 60L22 14M6 60L42 18M6 60L54 40', '#E4F5C8', 5, 0.28)
  + put(c, [...K.arrow(40, { fletch: 'cream', big: 1.2, w: 3.6 })], 9, 55, 1, -72)
  + put(c, [...K.arrow(44, { fletch: 'cream', big: 1.2, w: 3.6 })], 9, 55, 1, -45)
  + put(c, [...K.arrow(40, { fletch: 'cream', big: 1.2, w: 3.6 })], 9, 55, 1, -18));

def('frostArrow', 'frost', (c) => soft(path('M4 64L26 30L36 40Z'), '#FFFFFF', 0.5)
  + put(c, K.arrow(54, { head: 'frost', fletch: 'frostDk', shaft: 'frost', big: 2, w: 4.4 }), 9, 55, 1, -45)
  + sparkles(c, [[46, 44, 5], [20, 19, 5.4]]));

def('roll', 'earth', (c) => soft(rect(0, 49, 64, 20), '#3A2C20', 0.9) + line('M4 49H60', INK, 2.4)
  + c.obj(K.curvedArrow(30, 34, 19, 30, -165, 6, 9, 11).map((s) => ({ s, f: 'cream' })), { ow: 2.4 })
  + c.obj([{ s: K.P0.puff(46, 51, 6.4), f: 'cream' }], { ow: 2.2 })
  + put(c, K.hood(), 29, 35, 0.86, -50));

// ======================================================================== Twinfang
// (the goblin faces us now, nose forward; the shadow and the fang come from behind it)
def('backstab', 'shadow', (c) => soft(path('M4 6C14-4 40-4 46 10C50 20 40 26 30 22C20 18 8 16 4 6Z'), '#160F24', 0.85)
  + at(path('M16 11l6 2-6 2zM34 11l-6 2 6 2z'), 'fill="#FFFFFF"')
  + put(c, K.goblinFace(), 28, 44, 0.86)
  + put(c, K.fang(), 49, 22, 0.56, 30));

// ======================================================================== Berserker
// (from above: the Berserker in the middle, the flail going round; the sweep now even all the way, not tapered)
def('whirl', 'blood', (c) => c.obj([{ s: band(32, 33, 18, -60, 200, 7), f: 'cream' }], { ow: 2.4 })
  + c.obj([{ s: path('M33 33L43 23'), f: '#DDE3EC', w: 3, dash: '0.1 4.6' }], { ow: 2 })
  + put(c, [
    { s: circle(0, 5, 8.4), f: '#F2C7A0' },
    { s: path('M-10.4 5C-11.4-6-6-12.4 0-12.4C6-12.4 11.4-6 10.4 5Q0-1.6-10.4 5Z'), f: '#5A3F44' },
    { s: path('M0-18L2.8-12.6L6-13.6L4.6-7.4L7.6-5.6L3.6-2L0 2.4L-3.6-2L-7.6-5.6L-4.6-7.4L-6-13.6L-2.8-12.6Z'), f: 'fire' },
  ], 30, 36, 0.86, -24)
  + put(c, K.spikeBall(7.6, 8), 44.6, 21.6));

// ======================================================================== Cleric
// (round 14's style A drawing, tied with C: the ring of light and the mending it gives)
def('sanctuary', 'holy', (c) => K.beam(c, 11, 53, 6, 45, '#FFFBEA', 0.65)
  + floorRing(c, 32, 45, 21, 8, 'gold', '#FFFBEA', 0.7, 5)
  + put(c, K.cross('ghost', 14, 5.4), 32, 25));

// ======================================================================== Druid
// (round 14's style A drawing, which the designer liked better: the wolf howling over the ring that called it)
def('callWolf', 'nature', (c) => floorRing(c, 32, 52, 22, 6, 'leaf', '#D8F2A8', 0.5, 4)
  + put(c, K.wolfHead(), 31, 33, 0.98, -36));

// ======================================================================== Storm Mage
def('chainLightning', 'storm', (c) => miter(c.obj([{ s: path('M10 18L22 30L18 34L32 42L30 46L44 50'), f: 'bolt', w: 5, cap: 'butt' }], { ow: 2.4 }))
  + put(c, K.foe('#9AA6DA', 8, 0, 'daze'), 12, 18) + put(c, K.foe('#9AA6DA', 8, 0, 'daze'), 30, 40) + put(c, K.foe('#9AA6DA', 8, 0, 'daze'), 48, 52));

// ======================================================================== Necromancer
def('raiseDead', 'necrotic', (c) => glow(c, 32, 44, 26, '#B5F29A', 0.8)
  + put(c, K.skull('#B5F29A', '#B5F29A'), 32, 28, 0.8)
  + ground(c, 46, 'earth', 'Q10 42 18 45Q26 41 34 45Q42 41 50 45Q58 42 66 46'));

// ======================================================================== Pyromancer
def('fireball', 'fire', (c) => put(c, [
    { s: path('M-26 30Q-14 12-10-8A14 14 0 1 1 8 12Q-10 18-26 30Z'), f: 'ember' },
    { s: path('M-16 22Q-8 10-6-4A9 9 0 1 1 6 7Q-6 12-16 22Z'), f: 'fire', noOutline: true },
    { s: circle(1, 0, 5), f: 'fireCore', noOutline: true },
  ], 38, 26));
