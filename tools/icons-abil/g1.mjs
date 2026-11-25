// Round 19 (icons-abil): the first fifteen heroes' other abilities (Paladin to Plague Doctor).
import { path, circle, ellipse, rect, poly, burst, spark, arc, band, plus, at, INK } from '../iconkit/kit.mjs';
import * as K from './props.mjs';
import { def } from './abilities.mjs';
import { towerShield, chevron, link, bone, orb, beakMask } from './pieces.mjs';
const OW2 = 2.8;
const { put, soft, line, miter, speed, impact, sparkles, floorRing, ground, glow, foe, zzz } = K;

// ======================================================================== Tower
def('holdTheLine', 'steel', (c) => ground(c, 50, 'stone') + put(c, towerShield(), 32, 31, 0.98)
  + put(c, chevron(), 12, 30, 1) + put(c, chevron(), 52, 30, 1, 180));
def('charge', 'earth', (c) => speed(c, [[6, 22, 12], [5, 34, 10], [7, 46, 12]])
  + c.obj([{ s: K.P0.puff(16, 54, 6), f: 'stone' }], { ow: 2.2 })
  + put(c, foe('#8A6AA8', 7.4, 0, 'daze'), 51, 17, 1, 35)
  + put(c, towerShield(), 35, 35, 0.86, 10));
def('groundPound', 'earth', (c) => c.obj([{ s: ellipse(32, 47, 26, 8), f: '#FFF6E0', w: 3.4 }, { s: ellipse(32, 47, 16, 5), f: '#FFF6E0', w: 3 }], { ow: 2 })
  + line('M14 47l-6 4M50 47l6 4M32 52v6', INK, 2.2)
  + put(c, towerShield(), 32, 28, 0.86));

// ======================================================================== Twinfang
def('dash', 'shadow', (c) => put(c, [...K.puffs([[-8, 4, 7], [0, -2, 8], [-2, 8, 6]], 'shadowDk')], 14, 36, 1, 0, 2.2)
  + c.obj([{ s: path('M0-14L14 0L0 14L-6 14L8 0L-6-14Z'), f: 'cream' }], { ow: OW2, t: 'translate(30 33)' })
  + c.obj([{ s: path('M0-14L14 0L0 14L-6 14L8 0L-6-14Z'), f: 'cream' }], { ow: OW2, t: 'translate(44 33)' })
  + speed(c, [[4, 20, 12], [4, 46, 12]], '#C9B0FF', 3.4));
def('fanOfKnives', 'steel', (c) => c.obj([{ s: path(arc(32, 32, 9, 0, 300)), f: '#FFF6E0', w: 3 }], { ow: 1.8 })
  + [0, 60, 120, 180, 240, 300].map((a) => { const r = a * Math.PI / 180; return put(c, K.dagger(), 32 + Math.sin(r) * 15, 32 - Math.cos(r) * 15, 0.62, a); }).join(''));

// ======================================================================== Wildmane
def('rage', 'blood', (c) => put(c, [
    { s: burst(0, 2, 25, 17, 13, -90), f: 'ember' },
    { s: circle(0, 4, 14), f: 'skin', sh: [path('M4-12Q18 4 4 20H18V-12Z')], sho: 0.15,
      raw: `<path d="M-11-4L-3 0M11-4L3 0" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="-5.6" cy="2.4" r="2" fill="${INK}"/><circle cx="5.6" cy="2.4" r="2" fill="${INK}"/>
        <path d="M-7 9H7Q7 15 0 15Q-7 15-7 9Z" fill="${INK}"/><path d="M-5.6 9.4H5.6V11.4H-5.6Z" fill="#FFFFFF"/>` },
  ], 32, 31));
def('leap', 'earth', (c) => c.obj([{ s: path('M10 48Q18 6 40 16'), f: '#FFF6E0', w: 3.4, dash: '6 5' }], { ow: 1.8 })
  + impact(c, 42, 50, 12, '#FFFFFF', 8, 'straw')
  + put(c, K.sword({ w: 6.6, len: 32 }), 42, 26, 0.78, 180));
def('cleave', 'steel', (c) => c.obj([{ s: band(32, 32, 21, 120, 400, 6), f: 'cream' }], { ow: 2.4 })
  + put(c, K.sword({ w: 6.6, len: 34 }), 32, 31, 0.82, 55));

// ======================================================================== Berserker
def('shockwave', 'earth', (c) => soft(rect(0, 48, 64, 20), '#3A2C20', 0.9) + line('M4 48H60', INK, 2.4)
  + c.obj([22, 32, 42].map((r) => ({ s: band(10, 48, r, -78, -2, 4.6), f: 'cream' })), { ow: 2.2 })
  + put(c, K.spikeBall(8, 8), 14, 38));
def('unstoppable', 'fire', (c) => impact(c, 32, 32, 13, '#FFFFFF', 8, 'holy')
  + put(c, [{ s: path('M-10-6A10 8 0 1 0 8 4'), f: 'steelDk', w: 5 }, { s: ellipse(-22, -8, 9, 6), f: 'steelDk', w: 5 }], 22, 42, 1, -35)
  + put(c, [{ s: path('M10 6A10 8 0 1 0 -8-4'), f: 'steelDk', w: 5 }, { s: ellipse(22, 8, 9, 6), f: 'steelDk', w: 5 }], 42, 22, 1, -35));
def('reap', 'blood', (c) => c.obj([{ s: band(32, 34, 21, 110, 380, 5), f: 'cream' }], { ow: 2.2 })
  + put(c, K.scythe(), 38, 32, 0.92, 15)
  + put(c, orb('blood', 5), 13, 46));
def('hook', 'steel', (c) => c.obj([{ s: path('M4 4L22 16'), f: 'steelDk', w: 4, dash: '3.4 3' }], { ow: 2 })
  + c.obj([{ s: path('M24 14V36A9 9 0 0 0 42 36V30'), f: 'steel', w: 6.4, k: 0.3, cap: 'butt' }, { s: path('M36 31L42 20L48 31Z'), f: 'steel' }, { s: circle(24, 12, 4.4), f: 'iron', w: 3 }], { ow: OW2 })
  + put(c, foe('#8A6AA8', 9, -1, 'daze'), 50, 46, 1, -10)
  + speed(c, [[52, 28, 8]], '#FFF6E0', 3.4));
def('oldBones', 'necrotic', (c) => put(c, bone('bone', 15), 32, 32, 1, -40)
  + put(c, K.heart('red', 0.34), 32, 33));

// ======================================================================== Pyromancer
def('flameWall', 'fire', (c) => soft(rect(0, 50, 64, 20), '#4A1A0A', 0.85) + line('M4 50H60', INK, 2.4)
  + put(c, K.flame(0.78), 14, 40) + put(c, K.flame(0.78), 50, 40) + put(c, K.flame(1), 32, 34));
def('inferno', 'fire', (c) => [0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const r = a * Math.PI / 180; return put(c, K.flame(0.42), 32 + Math.sin(r) * 18, 32 - Math.cos(r) * 18, 1, a); }).join('')
  + put(c, orb('fireCore', 8), 32, 32));

// ======================================================================== Frost Mage
def('iceShard', 'frost', (c) => soft(path('M2 62L24 34L32 42Z'), '#FFFFFF', 0.5)
  + put(c, [{ s: path('M-24 0L-10-7L22-2L28 0L22 2L-10 7Z'), f: 'ice', sh: [path('M-26 0H30V9H-26Z')], shc: '#4A9CC8', sho: 0.3, hi: [path('M-10-7L22-2L-6-1Z')], hio: 0.7 }], 32, 32, 1.05, -45)
  + sparkles(c, [[16, 20, 4.6], [46, 46, 4]]));
def('frostNova', 'frost', (c) => c.obj([{ s: burst(32, 32, 26, 15, 12, -90), f: '#DDF6FF', o: 0.6, noOutline: true }], {})
  + put(c, K.snowflake('ice', 20, 5), 32, 32, 1)
  + put(c, orb('white', 5), 32, 32));
def('iceWall', 'frost', (c) => soft(rect(0, 50, 64, 20), '#1E4A6A', 0.8) + line('M4 50H60', INK, 2.4)
  + put(c, K.iceBlock(0.9), 18, 40) + put(c, K.iceBlock(0.9), 46, 40) + put(c, K.iceBlock(0.9), 32, 26));

// ======================================================================== Storm Mage
def('thunderclap', 'storm', (c) => miter(c.obj([{ s: burst(32, 34, 26, 17, 9, -90), f: 'bolt' }], { ow: 2.6 }))
  + put(c, foe('#9AA6DA', 11, 0, 'daze'), 32, 35));
def('stormCloud', 'storm', (c) => miter(put(c, [{ s: path(K.boltD), f: 'bolt' }], 34, 40, 1.15, 8))
  + put(c, K.cloud('slate', 1), 32, 18, 1.15));

// ======================================================================== Cleric
def('mend', 'holy', (c) => at(path('M4 4L16 2L46 38L38 46Z'), `fill="${c.linear([[0, '#FFFBEA', 0.1], [1, '#FFFBEA', 0.85]], 0, 0, 1, 1)}"`)
  + put(c, K.cross('ghost', 13, 5), 42, 42)
  + sparkles(c, [[22, 16, 4.6], [52, 24, 3.6]]));
def('smite', 'holy', (c) => at(rect(20, 0, 24, 50), `fill="${c.linear([[0, '#FFFBEA', 0.2], [1, '#FFFBEA', 0.95]])}"`)
  + floorRing(c, 32, 50, 18, 5, 'gold', '#FFFBEA', 0.9, 3.4)
  + put(c, foe('#8A6AA8', 10, 0, 'daze'), 32, 44)
  + sparkles(c, [[14, 20, 4], [50, 26, 4.4]]));

// ======================================================================== Bard
def('warSong', 'holy', (c) => put(c, K.sword({ w: 5, len: 26 }), 32, 34, 0.7, -40) + put(c, K.sword({ w: 5, len: 26 }), 32, 34, 0.7, 40)
  + put(c, K.dblNote('fireCore', 1), 32, 30, 0.95));
def('lullaby', 'night', (c) => put(c, K.moon('holy', 17), 28, 32, 1)
  + put(c, K.note('cream', 0.62), 46, 44)
  + zzz(c, 40, 18, 1.1));
def('encore', 'holy', (c) => c.obj(K.curvedArrow(32, 32, 18, 120, 420, 6, 9, 10).map((s) => ({ s, f: 'cream' })), { ow: 2.6 })
  + put(c, K.star('gold', 12), 32, 33));

// ======================================================================== Druid
def('entangle', 'nature', (c) => ground(c, 52, 'earth') + put(c, foe('#8A6AA8', 12, 0, 'daze'), 32, 36)
  + c.obj([{ s: path('M14 54C8 40 30 44 44 34C52 28 50 18 42 18'), f: 'vine', w: 5 }, { s: path('M50 54C56 44 34 44 22 30C16 24 18 16 24 16'), f: 'vine', w: 5 }], { ow: 2.6 })
  + put(c, K.leafShape('leaf', 0.36), 42, 15, 1, 60) + put(c, K.leafShape('leaf', 0.36), 22, 13, 1, -60));
def('rejuvenate', 'nature', (c) => glow(c, 32, 32, 24, '#E0F8C0', 0.7) + put(c, K.leafShape('leaf', 1.15), 28, 34, 1, -20)
  + put(c, K.cross('ghost', 8, 3), 46, 18)
  + sparkles(c, [[48, 44, 3.6], [14, 18, 3.4]]));

// ======================================================================== Necromancer
def('lifeDrain', 'blood', (c) => c.obj([{ s: path('M46 44C36 44 38 30 28 30C20 30 22 18 12 16'), f: '#E0504A', w: 6 }], { ow: 2.4 })
  + put(c, orb('blood', 4.4), 34, 33) + put(c, orb('blood', 3.6), 20, 23)
  + put(c, foe('#8A6AA8', 10, -1, 'daze'), 47, 46)
  + put(c, K.heart('red', 0.3), 14, 16));
def('boneSpear', 'necrotic', (c) => soft(path('M2 62L24 34L32 42Z'), '#C9B0FF', 0.4)
  + put(c, [{ s: path('M-28 0H14'), f: 'bone', w: 5.6, k: 0.3 }, { s: path('M30 0L12-9L15 0L12 9Z'), f: 'bone', sh: [path('M10 0H32V10H10Z')], shc: '#8A7A58', sho: 0.3 },
    { s: circle(-29, -3, 3.6), f: 'bone' }, { s: circle(-29, 3, 3.6), f: 'bone' }], 32, 32, 1, -45));

// ======================================================================== Plague Doctor
def('miasma', 'poison', (c) => put(c, [...K.puffs([[-10, 4, 11], [4, -4, 13], [14, 8, 10], [-2, 12, 10]], 'poison')], 36, 26)
  + put(c, K.skull(INK), 36, 26, 0.42)
  + put(c, K.flask('#9BCB3C', 0.72), 18, 46, 1, -30));
def('cure', 'nature', (c) => c.obj([{ s: path('M50 12C40 14 46 26 36 30'), f: '#FF7A5A', w: 3.4 }, { s: path('M52 30C44 30 44 38 36 36'), f: '#7FD6F5', w: 3.4 }, { s: path('M44 50C40 44 40 40 34 40'), f: '#C8F06A', w: 3.4 }], { ow: 1.8 })
  + put(c, K.flask('#E0F8C0', 0.92), 24, 38, 1, 20)
  + put(c, K.cross('ghost', 6, 2.4), 50, 46));
def('leeches', 'poison', (c) => put(c, [...K.puffs([[-14, 10, 10], [0, 14, 11], [14, 10, 10], [-6, 2, 9], [8, 0, 9]], 'goo')], 30, 38, 1, 0, 2.6)
  + put(c, beakMask(), 26, 26, 0.95, -20));
