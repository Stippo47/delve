// Round 19 (icons-abil): the painted props the ability icons are built from. Each returns parts for Ctx.obj(),
// drawn about (0,0), about 40 units across unless it says; put() places them with an even ink line whatever the scale.
import { path, circle, ellipse, rect, poly, burst, spark, arc, band, plus, heartD, at, INK } from '../iconkit/kit.mjs';
import * as P0 from '../iconkit/parts.mjs';
export { P0 };
export const OW = 3.3; // the ink round a main subject, as seen in the 64 box (1.25 px at the HUD's 24 px)
const r2 = (n) => Math.round(n * 100) / 100;
const st = (d, w) => `<path d="${d}" stroke-width="${w}"/>`; // a highlight streak

// place parts: the outline stays OW (or ow) wide in the 64 box whatever the scale
export function put(c, parts, x = 32, y = 32, s = 1, rot = 0, ow = OW) {
  return c.obj(parts, { t: `translate(${r2(x)} ${r2(y)})${rot ? ` rotate(${r2(rot)})` : ''}${s !== 1 ? ` scale(${r2(s)})` : ''}`, ow: ow / s });
}
export const soft = (shape, fill, o = 1) => at(shape, `fill="${fill}" opacity="${o}"`);
export const line = (d, col, w, o = 1, cap = 'round') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="${cap}" stroke-linejoin="round" opacity="${o}"/>`;
export const miter = (s) => s.replace(/stroke-linejoin="round"/g, 'stroke-linejoin="miter" stroke-miterlimit="6"');

// ------------------------------------------------------------------ effects
// speed lines: [[x, y, len]], drawn left of where they end
export const speed = (c, ls, col = '#FFF6E0', w = 4.2) => c.obj(ls.map(([x, y, l]) => ({ s: path(`M${x} ${y}h${l}`), f: col, w })), { ow: 2.2 });
// motion lines at an angle (deg), each [x, y, len] measured back from (x, y)
export const trail = (c, ls, ang, col = '#FFF6E0', w = 4) => c.obj(ls.map(([x, y, l]) => { const a = ang * Math.PI / 180; return { s: path(`M${r2(x)} ${r2(y)}L${r2(x - Math.cos(a) * l)} ${r2(y - Math.sin(a) * l)}`), f: col, w }; }), { ow: 2.2 });
export const impact = (c, x, y, r, col = '#FFFFFF', n = 8, core = 'holy') => c.obj([{ s: burst(x, y, r, r * 0.46, n, -80), f: core }, { s: burst(x, y, r * 0.52, r * 0.24, n, -57), f: col, noOutline: true }], { ow: 2.4 });
export const sparkle = (c, x, y, r, col = '#FFFFFF') => c.obj([{ s: spark(x, y, r), f: col }], { ow: 2 });
export const sparkles = (c, list, col = '#FFFFFF') => c.obj(list.map(([x, y, r]) => ({ s: spark(x, y, r), f: col })), { ow: 2 });
// a floor ring seen from the side: lit inside, a band of the material
export const floorRing = (c, x, y, rx, ry, mat = 'gold', inner = '#FFF3C0', o = 0.7, w = 4.6) => c.obj([{ s: ellipse(x, y, rx, ry), f: inner, noOutline: true, o }, { s: ellipse(x, y, rx, ry), f: mat, w, k: 0.25 }], { ow: 2.4 });
export const ground = (c, y, mat = 'earth', top = null) => c.obj([{ s: path(`M-2 ${y}${top || `H66`}V70H-2Z`), f: mat }], { ow: 2.4 });
export const glow = (c, x, y, r, col, o = 0.85) => at(circle(x, y, r), `fill="${c.radial([[0, col, o], [1, col, 0]])}"`);
export const beam = (c, x0, x1, y0, y1, col = '#FFFBEA', o = 0.75) => at(path(`M${x0} ${y1}L${x0 + (x1 - x0) * 0.2} ${y0}H${x1 - (x1 - x0) * 0.2}L${x1} ${y1}Z`), `fill="${c.linear([[0, col, 0], [1, col, o]])}"`);
// a zigzag bolt through points, as one filled band
export function boltLine(pts, w = 5) { return path('M' + pts.map(([x, y]) => `${x} ${y}`).join('L')); }
// a fat bolt glyph about (0,0), ~ 24 x 40
export const boltD = 'M4-20L-9 2H-1L-5 20L10-4H2Z';
export const ripple = (c, x, y, rs, col = '#FFF6E0', w = 3.2, a0 = 200, a1 = 340) => c.obj(rs.map((r) => ({ s: path(arc(x, y, r, a0, a1)), f: col, w })), { ow: 2 });

// ------------------------------------------------------------------ shapes as parts
export const flameD = (s = 1) => `M0 ${-22 * s}C${6 * s} ${-12 * s} ${16 * s} ${-6 * s} ${16 * s} ${6 * s}A${16 * s} ${16 * s} 0 0 1 ${-16 * s} ${6 * s}C${-16 * s} ${-2 * s} ${-10 * s} ${-6 * s} ${-8 * s} ${-12 * s}C${-4 * s} ${-6 * s} ${-2 * s} ${-6 * s} ${-1 * s} ${-4 * s}C${-3 * s} ${-12 * s} ${-2 * s} ${-17 * s} 0 ${-22 * s}Z`;
export function flame(s = 1, outer = 'ember', mid = 'fire', core = 'fireCore') {
  return [
    { s: path(flameD(s)), f: outer, raw: `<path d="${flameD(s * 0.7)}" transform="translate(0 ${r2(6 * s)})" fill="#FFC85A"/><path d="${flameD(s * 0.4)}" transform="translate(0 ${r2(11 * s)})" fill="#FFF6C0"/>` },
  ];
}
export const cloudD = (s = 1) => `M${-18 * s} ${8 * s}A${8 * s} ${8 * s} 0 0 1 ${-14 * s} ${-6 * s}A${11 * s} ${11 * s} 0 0 1 ${6 * s} ${-10 * s}A${9 * s} ${9 * s} 0 0 1 ${20 * s} ${2 * s}A${6 * s} ${6 * s} 0 0 1 ${16 * s} ${12 * s}H${-14 * s}A${6 * s} ${6 * s} 0 0 1 ${-18 * s} ${8 * s}Z`;
export const cloud = (mat = 'white', s = 1, shade = 0.18) => [{ s: path(cloudD(s)), f: mat, sh: [path(`M${-22 * s} ${6 * s}H${24 * s}V${16 * s}H${-22 * s}Z`)], sho: shade }];
export const puffs = (list, mat = 'white') => list.map(([x, y, r]) => ({ s: circle(x, y, r), f: mat }));
export const dropD = (s = 1) => `M0 ${-16 * s}C${5 * s} ${-8 * s} ${11 * s} ${-1 * s} ${11 * s} ${5 * s}A${11 * s} ${11 * s} 0 0 1 ${-11 * s} ${5 * s}C${-11 * s} ${-1 * s} ${-5 * s} ${-8 * s} 0 ${-16 * s}Z`;
export const drop = (mat = 'blood', s = 1) => [{ s: path(dropD(s)), f: mat, hi: [st(`M${-6 * s} ${4 * s}Q${-6 * s} ${-2 * s} ${-2 * s} ${-6 * s}`, 2.6 * s)], hio: 0.6 }];
export const heart = (mat = 'red', s = 1) => [{ s: path(heartD(0, 0, s)), f: mat, sh: [path(`M0 ${23 * s}C${19 * s} ${10 * s} ${26 * s} ${s} ${26 * s} ${-8.4 * s}Q${26 * s} ${-14 * s} ${23 * s} ${-17 * s}Q${22 * s} 0 0 ${14 * s}Z`)], sho: 0.22, hi: [st(`M${-18.6 * s} ${-9.4 * s}Q${-18 * s} ${-15 * s} ${-12.4 * s} ${-16.4 * s}`, 4.2 * s)], hio: 0.75 }];
export const cross = (mat = 'ghost', r = 16, w = 6.4) => [{ s: plus(0, 0, r, w), f: mat, hi: [path(`M${-w} ${-r}h${w * 2}v3h${-w * 2}z`)], hio: 0.45 }];
export const star = (mat = 'gold', r = 18, n = 5) => [{ s: burst(0, 0, r, r * 0.46, n), f: mat, hi: [path(`M${-r} ${-r}H0V0H${-r}Z`)], hio: 0.25 }];
export const ring = (mat, r, w) => [{ s: circle(0, 0, r), f: mat, w }];
export const note = (mat = 'gold', s = 1) => [
  { s: path(`M${4 * s} ${8 * s}V${-18 * s}L${16 * s} ${-14 * s}V${-6 * s}L${8 * s} ${-9 * s}V${8 * s}`), f: mat, w: 4 * s, cap: 'round' },
  { s: ellipse(-1 * s, 9 * s, 7.6 * s, 6 * s), f: mat, t: `rotate(-20 ${-1 * s} ${9 * s})` },
];
export const dblNote = (mat = 'gold', s = 1) => [
  { s: path(`M${-6 * s} ${10 * s}V${-14 * s}L${14 * s} ${-19 * s}V${5 * s}`), f: mat, w: 4.4 * s },
  { s: path(`M${-6 * s} ${-14 * s}L${14 * s} ${-19 * s}`), f: mat, w: 8 * s, cap: 'butt' },
  { s: ellipse(-11 * s, 11 * s, 7 * s, 5.6 * s), f: mat, t: `rotate(-20 ${-11 * s} ${11 * s})` },
  { s: ellipse(9 * s, 6 * s, 7 * s, 5.6 * s), f: mat, t: `rotate(-20 ${9 * s} ${6 * s})` },
];
export const zzz = (c, x, y, s = 1, col = '#FFFFFF') => c.obj([
  { s: path(`M${x} ${y}h${7 * s}l${-7 * s} ${8 * s}h${7 * s}`), f: col, w: 2.6 * s, cap: 'round' },
  { s: path(`M${x + 9 * s} ${y - 9 * s}h${5 * s}l${-5 * s} ${6 * s}h${5 * s}`), f: col, w: 2.2 * s, cap: 'round' },
], { ow: 1.8 });
export const moon = (mat = 'holy', r = 16) => [{ s: path(`M${r * 0.3} ${-r}A${r} ${r} 0 1 0 ${r} ${r * 0.4}A${r * 0.78} ${r * 0.78} 0 0 1 ${r * 0.3} ${-r}Z`), f: mat }];
// a fat arrow along +x from 0 to L (one closed shape)
export const fatArrow = (L, hw = 9, hl = 12, w = 6) => path(`M0 ${-w / 2}H${L - hl}V${-hw}L${L} 0L${L - hl} ${hw}V${w / 2}H0Z`);
// a curved arrow: along an arc (deg), w wide, head at a1
export function curvedArrow(cx, cy, r, a0, a1, w = 6, hw = 9, hl = 11) {
  const dir = a1 > a0 ? 1 : -1, ah = a1 - dir * (hl / r) * 180 / Math.PI, rad = (a) => a * Math.PI / 180;
  const Pt = (rr, a) => [cx + rr * Math.cos(rad(a)), cy + rr * Math.sin(rad(a))];
  const tip = Pt(r, a1), b1 = Pt(r + hw, ah), b2 = Pt(r - hw, ah);
  return [band(cx, cy, r, a0, ah + dir * 0.5, w), poly([tip, b1, b2])];
}
export const crosshair = (c, x, y, r, col = '#FF5A4A') => c.obj([
  { s: circle(x, y, r), f: col, w: 3.4 },
  { s: path(`M${x} ${y - r - 6}V${y - r + 5}M${x} ${y + r - 5}V${y + r + 6}M${x - r - 6} ${y}H${x - r + 5}M${x + r - 5} ${y}H${x + r + 6}`), f: col, w: 3.4, cap: 'butt' },
], { ow: 2 });

// ------------------------------------------------------------------ a foe: a round body, two wide eyes
export function foe(mat = 'foe', r = 10, look = 0, mood = '') {
  const e = r * 0.3, ex = r * 0.36, ey = -r * 0.12, px = look * r * 0.1;
  const brows = mood === 'angry' ? `<path d="M${-ex - e} ${ey - e * 1.6}L${-ex + e} ${ey - e * 0.9}M${ex + e} ${ey - e * 1.6}L${ex - e} ${ey - e * 0.9}" stroke="${INK}" stroke-width="${r2(r * 0.16)}" stroke-linecap="round"/>` : '';
  const pupil = mood === 'daze' ? `<path d="M${-ex - e * 0.5} ${ey - e * 0.5}l${e} ${e}m0 ${-e}l${-e} ${e}M${ex - e * 0.5} ${ey - e * 0.5}l${e} ${e}m0 ${-e}l${-e} ${e}" stroke="${INK}" stroke-width="${r2(r * 0.11)}" stroke-linecap="round"/>`
    : mood === 'sleep' ? `<path d="M${-ex - e * 0.8} ${ey}q${e * 0.8} ${e * 0.7} ${e * 1.6} 0M${ex - e * 0.8} ${ey}q${e * 0.8} ${e * 0.7} ${e * 1.6} 0" stroke="${INK}" stroke-width="${r2(r * 0.12)}" fill="none" stroke-linecap="round"/>`
    : `<circle cx="${r2(-ex + px)}" cy="${r2(ey + r * 0.02)}" r="${r2(e * 0.46)}" fill="${INK}"/><circle cx="${r2(ex + px)}" cy="${r2(ey + r * 0.02)}" r="${r2(e * 0.46)}" fill="${INK}"/>`;
  const whites = mood === 'sleep' ? '' : `<circle cx="${r2(-ex)}" cy="${r2(ey)}" r="${r2(e)}" fill="#FFFFFF"/><circle cx="${r2(ex)}" cy="${r2(ey)}" r="${r2(e)}" fill="#FFFFFF"/>`;
  return [{ s: path(`M${-r} ${r * 0.7}C${-r * 1.1} ${-r * 0.6} ${-r * 0.5} ${-r} 0 ${-r}C${r * 0.5} ${-r} ${r * 1.1} ${-r * 0.6} ${r} ${r * 0.7}Q0 ${r * 1.05} ${-r} ${r * 0.7}Z`), f: mat,
    sh: [path(`M${r * 0.2} ${-r * 1.2}Q${r * 1.4} ${-r * 0.2} ${r * 0.4} ${r * 1.2}H${r * 1.4}V${-r * 1.2}Z`)], sho: 0.2, raw: whites + pupil + brows }];
}
// a goblin's head, facing us: big ears, a long nose pointing at us, wide eyes
export function goblinFace(look = 'scared') {
  return [
    { s: path('M-11-4L-27-12L-19 4Z'), f: 'goblin', sh: [path('M-27-12L-19 4L-14 0Z')], sho: 0.25 },
    { s: path('M11-4L27-12L19 4Z'), f: 'goblin', sh: [path('M27-12L19 4L14 0Z')], sho: 0.25 },
    { s: path('M0-16C11-16 16-8 16 2C16 12 9 17 0 17C-9 17-16 12-16 2C-16-8-11-16 0-16Z'), f: 'goblin', sh: [path('M6-18Q20-2 6 19H20V-18Z')], sho: 0.18,
      raw: `<ellipse cx="-6.4" cy="-3" rx="4.6" ry="5" fill="#FFFFFF"/><ellipse cx="6.4" cy="-3" rx="4.6" ry="5" fill="#FFFFFF"/><circle cx="-6" cy="-2.4" r="2.2" fill="${INK}"/><circle cx="6" cy="-2.4" r="2.2" fill="${INK}"/>
        <path d="M-10-10L-3-8M10-10L3-8" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="0" cy="12" rx="4" ry="2.6" fill="${INK}"/>` },
    // the nose, coming at us: a round bulb with its own shine
    { s: ellipse(0, 5, 4.6, 5), f: 'goblin', hi: [circle(-1.4, 3, 1.6)], hio: 0.7, sh: [path('M-6 7Q0 12 6 7V12H-6Z')], sho: 0.25 },
  ];
}
// a hood seen from in front, two eyes glowing in its dark
export function hoodFace(cloth = 'shadow', eye = '#FFFFFF') {
  return [{ s: path('M0-22C14-20 20-6 20 8C20 16 16 20 16 20H-16S-20 16-20 8C-20-6-14-20 0-22Z'), f: cloth, sh: [path('M2-24Q16-8 8 22H24V-24Z')], sho: 0.25,
    raw: `<path d="M-12 10C-12-2-6-8 0-8S12-2 12 10Z" fill="#1A1428"/><path d="M-8 2l5 1.6-5 1.4zM8 2l-5 1.6 5 1.4z" fill="${eye}"/>` }];
}

// ------------------------------------------------------------------ weapons (point up unless it says)
export const sword = P0.sword;
export const shield = P0.shield;
export const arrow = P0.arrow;
export const skull = P0.skull;
export const wolfHead = P0.wolfHead;
export const spikeBall = P0.spikeBall;
export const fang = P0.fang;
export const knife = P0.knife;
export const boneHand = P0.boneHand;
export const hood = P0.hood;
// a big two-hander, point up, about 16 x 64
export const greatsword = (blade = 'steel') => [
  { s: rect(-3.4, 14, 6.8, 16, 1.6), f: 'leather', ink: [path('M-4 18L4 20M-4 23L4 25')], inkw: 1.3 },
  { s: circle(0, 32, 4.4), f: 'gold' },
  { s: path('M0-34L7.6-26V10H-7.6V-26Z'), f: blade, sh: [path('M0-36H10V12H0Z')], shc: '#7D879A', sho: 0.45, ink: [path('M0-26V6')], inkw: 1.2 },
  { s: path('M-15 9Q0 14 15 9V15Q0 19-15 15Z'), f: 'gold' },
];
// a dagger, point up, about 12 x 36
export const dagger = (blade = 'steel', grip = 'leather') => [
  { s: rect(-2.6, 6, 5.2, 10, 2), f: grip },
  { s: path('M0-20L5-12V5H-5V-12Z'), f: blade, sh: [path('M0-22H7V6H0Z')], shc: '#7D879A', sho: 0.45 },
  { s: rect(-8, 3, 16, 4.4, 2.2), f: 'goldDk' },
];
// a katana, point up-right curve, about 8 x 64
export const katana = () => [
  { s: rect(-3, 12, 6, 18, 2), f: 'navy', ink: [path('M-3 16l6 3M-3 21l6 3M-3 26l6 3')], inkw: 1.2 },
  { s: path('M-3.4 9C-3-8 0-24 6-36C5-22 4-8 3.4 9Z'), f: 'steel', sh: [path('M0 10C1-8 3-24 7-38H12V10Z')], shc: '#7D879A', sho: 0.4 },
  { s: ellipse(0, 10, 8, 3), f: 'gold' },
];
// a spear, point up, about 12 x 70 (shaft from y 34 to -20, head to -36)
export const spear = (head = 'steel', shaft = 'wood', L = 34) => [
  { s: path(`M0 ${L}V-20`), f: shaft, w: 4.4, k: 0.35 },
  { s: path('M0-38L7-24L0-18L-7-24Z'), f: head, sh: [path('M0-40H9V-16H0Z')], shc: '#5E6678', sho: 0.3 },
  { s: rect(-3.6, -20, 7.2, 4, 1.6), f: 'goldDk' },
];
// a warhammer, head up, about 30 x 56
export const hammer = (head = 'iron', shaft = 'wood') => [
  { s: path('M0 26V-6'), f: shaft, w: 5.4, k: 0.35 },
  { s: rect(-15, -20, 30, 16, 3), f: head, sh: [rect(0, -22, 18, 20)], sho: 0.25, hi: [rect(-15, -20, 30, 4)], hio: 0.35, ink: [path('M-8-20V-4M8-20V-4')], inkw: 1.4 },
];
// a studded club, head up, about 22 x 56
export const club = () => [
  { s: path('M-3 28L-5-6C-9-14-8-26 0-28C8-26 9-14 5-6L3 28Z'), f: 'wood', sh: [path('M2-30Q10-10 3 30H12V-30Z')], sho: 0.25,
    raw: '<circle cx="-3" cy="-18" r="2" fill="#D8DCE2"/><circle cx="3" cy="-10" r="2" fill="#D8DCE2"/><circle cx="-2" cy="-4" r="1.8" fill="#D8DCE2"/><circle cx="4" cy="-22" r="1.8" fill="#D8DCE2"/>' },
];
// an axe / hatchet, head up-left, about 26 x 50
export const hatchet = () => [
  { s: path('M2 24V-16'), f: 'wood', w: 5, k: 0.35 },
  { s: path('M0-20C-6-22-14-20-18-12C-14-6-6-6 0-8Z'), f: 'steel', sh: [path('M-20-12H2V-4H-20Z')], shc: '#7D879A', sho: 0.35 },
];
// a scythe, the blade sweeping left from the top of a long snath
export const scythe = () => [
  { s: path('M6 30L-2-22'), f: 'woodDk', w: 4.6, k: 0.35 },
  { s: path('M-2-24C-14-28-28-22-34-10C-24-18-12-18-1-14Z'), f: 'steel', sh: [path('M-36-12C-24-20-12-20 0-14V-10H-36Z')], shc: '#7D879A', sho: 0.4 },
];
// a sickle: a crescent blade on a short handle
export const sickle = () => [
  { s: path('M-2 26L2 8'), f: 'wood', w: 5.4, k: 0.35 },
  { s: path('M2 9C-14 4-18-14-6-24C8-32 22-22 20-10C16-20 4-24-4-18C-12-10-8 2 4 5Z'), f: 'steel', sh: [path('M-20-30H0V10H-20Z')], shc: '#7D879A', sho: 0.2 },
];
// a pitchfork, tines up, about 20 x 64
export const pitchfork = () => [
  { s: path('M0 32V-8'), f: 'wood', w: 4.4, k: 0.35 },
  { s: path('M-10-26V-10Q-10-4 0-4Q10-4 10-10V-26M0-28V-6'), f: 'iron', w: 3.4, cap: 'round' },
];
// a spade, blade down, about 18 x 64
export const spade = () => [
  { s: path('M0-30V10'), f: 'wood', w: 4.4, k: 0.35 },
  { s: path('M-7-32H7'), f: 'wood', w: 4.4 },
  { s: path('M-9 8H9V22Q9 30 0 34Q-9 30-9 22Z'), f: 'steel', sh: [path('M0 6H12V36H0Z')], shc: '#7D879A', sho: 0.35 },
];
// a harpoon along +x, tip at L
export const harpoon = (L = 50) => [
  { s: path(`M0 0H${L - 10}`), f: 'wood', w: 4, k: 0.35 },
  { s: path(`M${L} 0L${L - 14}-7L${L - 11} 0L${L - 14} 7Z`), f: 'steel' },
  { s: path(`M${L - 16}-2L${L - 22}-8M${L - 16} 2L${L - 22} 8`), f: 'steel', w: 2.6 },
];
// a crossbow bolt along +x (heavy, short)
export const bolt = (L = 40) => [
  { s: path(`M2 0H${L - 10}`), f: 'woodDk', w: 4.6, k: 0.35 },
  { s: path(`M${L} 0L${L - 12}-7L${L - 12} 7Z`), f: 'iron' },
  { s: path('M0-5L8 0L0 5L-4 5L2 0L-4-5Z'), f: 'red' },
];
// a musket, muzzle along +x, about 64 long
export const musket = () => [
  { s: path('M-30 6L-14 2H26V-2H-12L-30-2Z'), f: 'woodDk' },
  { s: rect(-12, -4.4, 42, 4.4, 1.6), f: 'iron' },
];
// a flintlock pistol, muzzle along +x, about 40 x 26
export const pistol = () => [
  { s: rect(-4, -7, 26, 6, 2), f: 'iron', hi: [rect(-4, -7, 26, 2)], hio: 0.35 },
  { s: path('M-12-6H0V0L-4 3L-8 16H-16L-12 2Z'), f: 'woodDk' },
  { s: path('M-2 0Q2 6-4 6'), f: 'gold', w: 2 },
];

// ------------------------------------------------------------------ things
export const flask = (liquid = '#9BCB3C', s = 1) => [
  { s: path(`M${-4 * s} ${-18 * s}H${4 * s}V${-8 * s}C${12 * s} ${-5 * s} ${15 * s} ${2 * s} ${15 * s} ${7 * s}A${15 * s} ${13 * s} 0 0 1 ${-15 * s} ${7 * s}C${-15 * s} ${2 * s} ${-12 * s} ${-5 * s} ${-4 * s} ${-8 * s}Z`), f: '#E9F1F4',
    raw: `<path d="M${-16 * s} ${3 * s}Q0 ${-2 * s} ${16 * s} ${3 * s}V${22 * s}H${-16 * s}Z" fill="${liquid}"/><path d="M${-9 * s} ${2 * s}Q${-10 * s} ${10 * s} ${-5 * s} ${14 * s}" stroke="#FFFFFF" stroke-width="${2.4 * s}" fill="none" stroke-linecap="round" opacity=".8"/>` },
  { s: rect(-6 * s, -23 * s, 12 * s, 6 * s, 2 * s), f: 'wood' },
];
export const tube = (liquid = '#B070F0', s = 1) => [
  { s: path(`M${-6 * s} ${-20 * s}H${6 * s}V${14 * s}A${6 * s} ${6 * s} 0 0 1 ${-6 * s} ${14 * s}Z`), f: '#E9F1F4',
    raw: `<path d="M${-7 * s} ${-2 * s}H${7 * s}V${22 * s}H${-7 * s}Z" fill="${liquid}"/><path d="M${-3 * s} ${-14 * s}V${10 * s}" stroke="#FFFFFF" stroke-width="${2 * s}" opacity=".8"/>` },
  { s: rect(-8 * s, -23 * s, 16 * s, 5 * s, 2 * s), f: 'cream' },
];
export const bottle = (glass = '#7FB070') => [
  { s: path('M-4-22H4V-10C10-7 11-2 11 4V18Q11 22 7 22H-7Q-11 22-11 18V4C-11-2-10-7-4-10Z'), f: glass, sh: [path('M2-24H14V24H4Z')], sho: 0.25, hi: [st('M-6 0V14', 2.6)], hio: 0.6,
    raw: '<rect x="-9" y="2" width="18" height="11" rx="1.6" fill="#F2E8D2"/><path d="M-4 5l8 5M4 5l-8 5" stroke="#B43A30" stroke-width="2" stroke-linecap="round"/>' },
  { s: rect(-5, -26, 10, 6, 1.6), f: 'wood' },
];
export const bomb = (mat = 'coal', s = 1) => [
  { s: path(`M${6 * s} ${-14 * s}Q${10 * s} ${-22 * s} ${16 * s} ${-20 * s}`), f: 'tan', w: 2.6 * s },
  { s: circle(0, 0, 15 * s), f: mat, hi: [circle(-6 * s, -6 * s, 4 * s)], hio: 0.4 },
  { s: rect(-1 * s, -17 * s, 10 * s, 6 * s, 1.6 * s), f: 'iron', t: `rotate(30 ${4 * s} ${-14 * s})` },
];
export const fuseSpark = (c, x, y, r = 6) => c.obj([{ s: burst(x, y, r, r * 0.45, 8), f: 'fire' }, { s: circle(x, y, r * 0.35), f: '#FFFFFF', noOutline: true }], { ow: 2 });
export const crate = (s = 1) => [{ s: rect(-16 * s, -14 * s, 32 * s, 28 * s, 2 * s), f: 'wood', sh: [rect(0, -16 * s, 18 * s, 32 * s)], sho: 0.18,
  ink: [path(`M${-16 * s} ${-5 * s}H${16 * s}M${-16 * s} ${5 * s}H${16 * s}M${-12 * s} ${-14 * s}L${12 * s} ${14 * s}`)], inkw: 1.8 * s }];
export const clock = (face = 'cream', rim = 'brass', h = [-90, 0]) => [
  { s: rect(-4, -24, 8, 6, 2), f: rim },
  { s: circle(0, 0, 19), f: rim },
  { s: circle(0, 0, 14.4), f: face, noOutline: true, raw: `<path d="M0 0L${r2(Math.cos(h[0] * Math.PI / 180) * 8)} ${r2(Math.sin(h[0] * Math.PI / 180) * 8)}M0 0L${r2(Math.cos(h[1] * Math.PI / 180) * 11)} ${r2(Math.sin(h[1] * Math.PI / 180) * 11)}" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/><circle r="2.2" fill="${INK}"/>`, ink: [path('M0-14V-11M14 0H11M0 14V11M-14 0H-11')], inkw: 1.6 },
];
export const eye = (iris = '#9B5BC9', s = 1) => [{ s: path(`M${-22 * s} 0C${-14 * s} ${-13 * s} ${14 * s} ${-13 * s} ${22 * s} 0C${14 * s} ${13 * s} ${-14 * s} ${13 * s} ${-22 * s} 0Z`), f: 'white',
  raw: `<circle r="${9 * s}" fill="${iris}"/><circle r="${4 * s}" fill="${INK}"/><circle cx="${-3 * s}" cy="${-3 * s}" r="${2 * s}" fill="#FFFFFF"/>` }];
export const wings = (mat = 'white', s = 1) => {
  const w = (k) => ({ s: path(`M0 0C${-8 * k} ${-14 * s} ${-22 * k} ${-18 * s} ${-30 * k} ${-12 * s}C${-26 * k} ${-8 * s} ${-26 * k} ${-6 * s} ${-28 * k} ${-2 * s}C${-22 * k} ${-2 * s} ${-20 * k} 0 ${-22 * k} ${4 * s}C${-16 * k} ${4 * s} ${-12 * k} ${6 * s} ${-12 * k} ${10 * s}C${-6 * k} ${8 * s} ${-2 * k} ${6 * s} 0 0Z`), f: mat,
    ink: [path(`M${-8 * k} ${-4 * s}L${-24 * k} ${-6 * s}M${-6 * k} ${1 * s}L${-18 * k} ${2 * s}`)], inkw: 1.4 });
  return [w(1), w(-1)];
};
export const wing = (mat = 'white', s = 1) => wings(mat, s).slice(0, 1);
export const fist = (mat = 'skin', s = 1) => [
  { s: path(`M${-14 * s} ${-4 * s}Q${-14 * s} ${-14 * s} ${-6 * s} ${-14 * s}H${10 * s}Q${16 * s} ${-14 * s} ${16 * s} ${-6 * s}V${6 * s}Q${16 * s} ${14 * s} ${8 * s} ${14 * s}H${-6 * s}Q${-14 * s} ${14 * s} ${-14 * s} ${6 * s}Z`), f: mat,
    ink: [path(`M${-6 * s} ${-14 * s}V${-5 * s}M${2 * s} ${-14 * s}V${-5 * s}M${9 * s} ${-14 * s}V${-5 * s}M${-14 * s} ${-1 * s}H${-1 * s}Q${4 * s} ${-1 * s} ${4 * s} ${4 * s}`)], inkw: 1.7 * s, sh: [path(`M${-16 * s} ${5 * s}H${18 * s}V${16 * s}H${-16 * s}Z`)], sho: 0.2 },
];
export const palm = (mat = 'skin', s = 1) => [{ s: path(`M${-12 * s} ${18 * s}V${-4 * s}L${-18 * s} ${-12 * s}Q${-20 * s} ${-17 * s} ${-15 * s} ${-16 * s}L${-10 * s} ${-9 * s}V${-22 * s}Q${-10 * s} ${-26 * s} ${-6 * s} ${-26 * s}Q${-2 * s} ${-26 * s} ${-2 * s} ${-22 * s}V${-12 * s}V${-26 * s}Q${-2 * s} ${-30 * s} ${2 * s} ${-30 * s}Q${6 * s} ${-30 * s} ${6 * s} ${-26 * s}V${-12 * s}V${-23 * s}Q${6 * s} ${-27 * s} ${10 * s} ${-27 * s}Q${14 * s} ${-27 * s} ${14 * s} ${-23 * s}V${-8 * s}V${-16 * s}Q${14 * s} ${-20 * s} ${17 * s} ${-20 * s}Q${20 * s} ${-20 * s} ${20 * s} ${-16 * s}V${4 * s}Q${20 * s} ${18 * s} ${6 * s} ${18 * s}Z`), f: mat,
  ink: [path(`M${-2 * s} ${-12 * s}V${-6 * s}M${6 * s} ${-12 * s}V${-6 * s}M${14 * s} ${-8 * s}V${-4 * s}`)], inkw: 1.4 * s, sh: [path(`M${4 * s} ${-32 * s}Q${24 * s} ${0} ${4 * s} ${20 * s}H${24 * s}V${-32 * s}Z`)], sho: 0.15 }];
export const helmHorned = () => [
  { s: path('M-14-6C-22-8-26-16-24-26C-20-18-16-14-10-14Z'), f: 'bone' },
  { s: path('M14-6C22-8 26-16 24-26C20-18 16-14 10-14Z'), f: 'bone' },
  { s: path('M-16 8V-2C-16-14-8-20 0-20S16-14 16-2V8Z'), f: 'steel', sh: [path('M2-22Q18-6 8 10H20V-22Z')], sho: 0.25, ink: [path('M0-20V8')], inkw: 1.6 },
  { s: rect(-18, 4, 36, 7, 3), f: 'gold' },
];
export const mound = (mat = 'dirt', w = 26, h = 14) => [{ s: path(`M${-w} 0Q${-w * 0.6} ${-h} 0 ${-h}Q${w * 0.6} ${-h} ${w} 0Z`), f: mat, sh: [path(`M0 ${-h - 2}Q${w * 0.6} ${-h} ${w + 2} 2H${w + 4}V${-h - 4}Z`)], sho: 0.22, ink: [path(`M${-w * 0.4} ${-h * 0.4}l2 -2M${w * 0.1} ${-h * 0.6}l2 1M${w * 0.4} ${-h * 0.3}l-2 -1`)], inkw: 1.4 }];
export const rock = (mat = 'stone', s = 1) => [{ s: path(`M${-14 * s} ${8 * s}L${-12 * s} ${-6 * s}L${-2 * s} ${-14 * s}L${10 * s} ${-10 * s}L${15 * s} ${2 * s}L${8 * s} ${12 * s}L${-6 * s} ${13 * s}Z`), f: mat,
  hi: [path(`M${-12 * s} ${-6 * s}L${-2 * s} ${-14 * s}L${0} ${-4 * s}L${-8 * s} ${0}Z`)], hio: 0.3, sh: [path(`M${15 * s} ${2 * s}L${8 * s} ${12 * s}L${-6 * s} ${13 * s}L${2 * s} ${2 * s}Z`)], sho: 0.25 }];
export const spikeD = (w = 8, h = 22) => `M${-w} 0L${-w * 0.2} ${-h}L${w * 0.25} ${-h * 0.8}L${w} 0Z`;
export const iceBlock = (s = 1) => [{ s: path(`M${-12 * s} ${10 * s}L${-14 * s} ${-6 * s}L${-4 * s} ${-14 * s}L${10 * s} ${-12 * s}L${14 * s} ${2 * s}L${8 * s} ${12 * s}Z`), f: 'ice',
  hi: [path(`M${-14 * s} ${-6 * s}L${-4 * s} ${-14 * s}L${-2 * s} ${-6 * s}Z`)], hio: 0.8, sh: [path(`M${14 * s} ${2 * s}L${8 * s} ${12 * s}L${0} ${0}Z`)], shc: '#4A9CC8', sho: 0.35 }];
export const snowflake = (mat = 'ice', r = 20, w = 4.4) => {
  const arms = [0, 60, 120].map((a) => ({ s: path(`M0 ${-r}V${r}`), f: mat, w, t: `rotate(${a})` }));
  const ticks = [0, 60, 120, 180, 240, 300].map((a) => ({ s: path(`M${-r * 0.32} ${-r * 0.8}L0 ${-r * 0.55}L${r * 0.32} ${-r * 0.8}`), f: mat, w: w * 0.7, t: `rotate(${a})` }));
  return [...arms, ...ticks];
};
export const leafShape = (mat = 'leaf', s = 1) => [{ s: path(`M0 ${16 * s}C${-14 * s} ${4 * s} ${-12 * s} ${-14 * s} 0 ${-20 * s}C${12 * s} ${-14 * s} ${14 * s} ${4 * s} 0 ${16 * s}Z`), f: mat, ink: [path(`M0 ${14 * s}V${-14 * s}M0 ${-2 * s}L${-6 * s} ${-8 * s}M0 ${4 * s}L${6 * s} ${-2 * s}`)], inkw: 1.4 * s, sh: [path(`M0 ${-22 * s}H${16 * s}V${18 * s}H0Z`)], sho: 0.18 }];
export const wheat = (s = 1) => {
  const g = [];
  for (let i = 0; i < 4; i++) { const y = (-16 + i * 6) * s; g.push({ s: ellipse(-4 * s, y, 3.2 * s, 5 * s), f: 'straw', t: `rotate(-30 ${-4 * s} ${y})` }, { s: ellipse(4 * s, y, 3.2 * s, 5 * s), f: 'straw', t: `rotate(30 ${4 * s} ${y})` }); }
  return [{ s: path(`M0 ${-24 * s}V${24 * s}`), f: 'straw', w: 2.4 * s }, { s: ellipse(0, -24 * s, 2.6 * s, 4.4 * s), f: 'straw' }, ...g];
};
export const tornadoD = 'M-22-20Q0-26 22-20Q18-10 10-6Q14 0 6 6Q8 12 2 16Q0 22 4 26Q-4 24-4 18Q-10 14-6 8Q-14 4-10-2Q-20-8-22-20Z';
