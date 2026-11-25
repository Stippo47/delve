// The icon kit (round 19): the drawing kit every UI icon lane shares. Grown from round 14's design/icons-r14/kit.mjs
// (the three sample styles), which stays as it was. Everything is drawn in a 64x64 box.
// A "part" is one shape with a fill; Ctx.obj() lays the ink outline under a whole group of parts (as the game's
// sprites do: one outline round the figure, no lines between its own pieces) and then paints them on top.
//   import { Ctx, MAT, ELEMENT, ROLE_COL, path, circle, ... } from '../iconkit/kit.mjs';
//   import * as P from '../iconkit/parts.mjs';            (painted pieces: shield, sword, arrow, skull, wolf head...)
//   import { abilityTile } from '../iconkit/tile.mjs';     (the ability tile: square border in the role colour)
export const INK = '#2B2230';      // the sprites' outline
export const UI_INK = '#0E1120';   // the UI's darkest (css/base.css --ink)

// materials: [light, dark], laid as a soft top-left to bottom-right gradient (the sprites' one shade step)
export const MAT = {
  steel: ['#F1F4F8', '#A9B2C0'], steelDk: ['#B4BCC8', '#7D879A'], iron: ['#8F97A3', '#5E6678'], ironDk: ['#5E6678', '#3A4050'],
  gold: ['#FFE07A', '#D9962B'], goldDk: ['#E8B53A', '#B07A22'], brass: ['#F2C46A', '#A8742A'], copper: ['#F0A070', '#A8542E'],
  blue: ['#6C9BE6', '#2E5AA8'], blueDk: ['#3F6FC0', '#234684'], navy: ['#4A5A9A', '#283260'],
  wood: ['#C9965A', '#8A5A30'], woodDk: ['#9A6A3E', '#5E3A20'], tan: ['#E0AC72', '#A66A3C'], leather: ['#9A623A', '#6B4226'], grip: ['#6A5560', '#3F3140'],
  bone: ['#FBF5E4', '#CFC4A6'], cream: ['#FFF6E0', '#EBD9B4'], straw: ['#FFE48A', '#D9A836'], bread: ['#F2B060', '#B0662A'],
  red: ['#F0705A', '#B43A30'], blood: ['#E0504A', '#8E2434'], crimson: ['#D8404A', '#7A1A2A'],
  fire: ['#FFC85A', '#F0702A'], fireCore: ['#FFF6C0', '#FFD45A'], ember: ['#FF8A3D', '#C83A1A'],
  frost: ['#E6F9FF', '#7CC8EA'], frostDk: ['#9FDDF6', '#4A9CC8'], ice: ['#F2FCFF', '#A8E0F6'],
  water: ['#8FDcFF', '#2F86C0'], waterDk: ['#4FA8DA', '#1E5C8A'], foam: ['#FFFFFF', '#CFEFFF'],
  bolt: ['#FFF7C2', '#FFD23A'],
  holy: ['#FFF3C0', '#F2C14E'], light: ['#FFFFFF', '#FFF0B0'],
  leaf: ['#8CC65A', '#3F7A2E'], leafDk: ['#5E9A40', '#2F5E24'], vine: ['#7FB050', '#3E6A28'], moss: ['#A8C86A', '#5E7A30'],
  poison: ['#C8F06A', '#6EA02A'], goo: ['#9AF07A', '#3EA040'],
  shadow: ['#9B86C9', '#4A3A6E'], shadowDk: ['#5E4E86', '#2A2040'], necro: ['#C9B0FF', '#7A5AC0'], ghost: ['#B5F29A', '#5DBB4E'],
  spirit: ['#DFFBFF', '#7CD6F0'], violet: ['#C08AF0', '#6A3AB0'], magenta: ['#FF8AE0', '#B0309A'], pink: ['#FFB8DA', '#E0609E'], rose: ['#FF8AB8', '#C83A78'],
  wolf: ['#AEB8CC', '#66708A'], wolfLt: ['#E4E9F2', '#B4BCCC'], wolfDk: ['#6E7890', '#434A60'], bear: ['#B07A4A', '#6A4224'], fur: ['#E8E0D0', '#A89C88'],
  earth: ['#8A6A52', '#4E382E'], dirt: ['#A07A56', '#5E4230'], stone: ['#A99C8B', '#6E6258'], stoneLt: ['#D8CCBA', '#9A8C78'], sand: ['#F0D8A0', '#C8A060'],
  white: ['#FFFFFF', '#E3E8F0'], night: ['#3B4478', '#1F2440'], coal: ['#5A5060', '#2E2838'],
  feather: ['#FF9A3D', '#D8401F'], skin: ['#F6CFA8', '#D89A72'], goblin: ['#9AD060', '#4E8A30'], foe: ['#8A6AA8', '#4E3A6E'],
  honey: ['#FFD25A', '#E0901A'], slate: ['#9AA6B8', '#5E6A80'],
};

// The element palettes for the backdrops: [dark, main, light] (docs/FX-STYLE.md for the first ten; the rest round 19)
export const ELEMENT = {
  steel: ['#4A5266', '#7E899E', '#E6EDF6'], holy: ['#8A5E14', '#D99A2E', '#FFEBA8'], frost: ['#1E5680', '#3E92C2', '#DDF6FF'],
  storm: ['#232C5E', '#4A5A92', '#FFF4B0'], nature: ['#1E4A24', '#3E7E34', '#B8E08A'], shadow: ['#221A34', '#4A3C6C', '#A890D8'],
  necrotic: ['#2A1E4E', '#5A3E98', '#C8F0A8'], blood: ['#4E1424', '#9A2E34', '#FF9A84'], fire: ['#7A2410', '#D2541E', '#FFCE6A'],
  earth: ['#3E3024', '#7A6248', '#EAD8B0'],
  water: ['#16486A', '#2A80B4', '#C8F2FF'], air: ['#34607E', '#6A9EC0', '#F0FAFF'], charm: ['#5A1A44', '#B2447E', '#FFD0E8'],
  poison: ['#22381A', '#4E7A26', '#E0F48A'], arcane: ['#26225E', '#4E48A8', '#D8D2FF'], brass: ['#4E3614', '#966A28', '#FFE2A0'],
  night: ['#141A3C', '#2C3670', '#B8C6FF'], honey: ['#6A3E0C', '#C07A18', '#FFE7A0'],
};
export const ROLE_COL = { tank: '#5B8CDB', melee: '#D0664E', skirmish: '#7DB046', ranged: '#4FA37A', caster: '#9B7BD6', support: '#E6A935' }; // js/ui-kit.js
export const RARITY_COL = { common: '#8F97A3', rare: '#3E8FC7', epic: '#9B5BC9', legendary: '#D9822B' }; // js/progress.js

const r2 = (n) => Math.round(n * 100) / 100;
export { r2 };
export const at = (shape, attrs) => shape.replace(/\/>\s*$/, ` ${attrs}/>`);
export const path = (d) => `<path d="${d}"/>`;
export const circle = (cx, cy, r) => `<circle cx="${r2(cx)}" cy="${r2(cy)}" r="${r2(r)}"/>`;
export const ellipse = (cx, cy, rx, ry) => `<ellipse cx="${r2(cx)}" cy="${r2(cy)}" rx="${r2(rx)}" ry="${r2(ry)}"/>`;
export const rect = (x, y, w, h, rx = 0) => `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" rx="${r2(rx)}"/>`;
export const poly = (pts) => path('M' + pts.map(([x, y]) => `${r2(x)} ${r2(y)}`).join('L') + 'Z');
// a star / burst: n points, alternating outer and inner radius
export function burst(cx, cy, ro, ri, n, rot = -90) {
  const p = [];
  for (let i = 0; i < n * 2; i++) { const a = (rot + i * 180 / n) * Math.PI / 180, r = i % 2 ? ri : ro; p.push(`${r2(cx + r * Math.cos(a))} ${r2(cy + r * Math.sin(a))}`); }
  return path('M' + p.join('L') + 'Z');
}
// a four-point sparkle
export const spark = (cx, cy, r) => path(`M${r2(cx)} ${r2(cy - r)}Q${r2(cx + r * 0.18)} ${r2(cy - r * 0.18)} ${r2(cx + r)} ${r2(cy)}Q${r2(cx + r * 0.18)} ${r2(cy + r * 0.18)} ${r2(cx)} ${r2(cy + r)}Q${r2(cx - r * 0.18)} ${r2(cy + r * 0.18)} ${r2(cx - r)} ${r2(cy)}Q${r2(cx - r * 0.18)} ${r2(cy - r * 0.18)} ${r2(cx)} ${r2(cy - r)}Z`);
// a pie sector (for the cooldown wipe), clockwise from 12 o'clock, frac 0..1
export function sector(cx, cy, r, frac) {
  if (frac >= 0.999) return circle(cx, cy, r);
  const a = frac * 2 * Math.PI - Math.PI / 2;
  return path(`M${cx} ${cy}L${cx} ${cy - r}A${r} ${r} 0 ${frac > 0.5 ? 1 : 0} 1 ${r2(cx + r * Math.cos(a))} ${r2(cy + r * Math.sin(a))}Z`);
}
// an arc as a path (degrees, 0 = east, clockwise on screen)
export function arc(cx, cy, r, a0, a1) {
  const p = (a) => `${r2(cx + r * Math.cos(a * Math.PI / 180))} ${r2(cy + r * Math.sin(a * Math.PI / 180))}`;
  return `M${p(a0)}A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${p(a1)}`;
}
// a band of even width along an arc (a slash or a sweep): from a0 to a1 at radius r, w wide, the ends cut square
export function band(cx, cy, r, a0, a1, w) {
  const ro = r + w / 2, ri = r - w / 2, rad = (a) => a * Math.PI / 180;
  const P = (rr, a) => `${r2(cx + rr * Math.cos(rad(a)))} ${r2(cy + rr * Math.sin(rad(a)))}`;
  const big = Math.abs(a1 - a0) > 180 ? 1 : 0, sw = a1 > a0 ? 1 : 0;
  return path(`M${P(ro, a0)}A${ro} ${ro} 0 ${big} ${sw} ${P(ro, a1)}L${P(ri, a1)}A${ri} ${ri} 0 ${big} ${1 - sw} ${P(ri, a0)}Z`);
}
// a plus sign (the heal mark), arm half-width w, reach r
export const plus = (x, y, r, w) => path(`M${r2(x - w)} ${r2(y - r)}h${r2(w * 2)}v${r2(r - w)}h${r2(r - w)}v${r2(w * 2)}h-${r2(r - w)}v${r2(r - w)}h-${r2(w * 2)}v-${r2(r - w)}h-${r2(r - w)}v-${r2(w * 2)}h${r2(r - w)}z`);
// a heart about (0,0), s = 1 is about 52 x 46
export const heartD = (x = 0, y = 0, s = 1) => `M${r2(x)} ${r2(y + 23 * s)}C${r2(x - 19 * s)} ${r2(y + 10 * s)} ${r2(x - 26 * s)} ${r2(y + s)} ${r2(x - 26 * s)} ${r2(y - 8.4 * s)}A${r2(13 * s)} ${r2(13 * s)} 0 0 1 ${r2(x)} ${r2(y - 12.6 * s)}A${r2(13 * s)} ${r2(13 * s)} 0 0 1 ${r2(x + 26 * s)} ${r2(y - 8.4 * s)}C${r2(x + 26 * s)} ${r2(y + s)} ${r2(x + 19 * s)} ${r2(y + 10 * s)} ${r2(x)} ${r2(y + 23 * s)}Z`;

function hex(h) { return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); }
const toHex = (a) => '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const lighten = (h, k) => toHex(hex(h).map((v) => v + (255 - v) * k));
export const darken = (h, k) => toHex(hex(h).map((v) => v * (1 - k)));
export const mix = (a, b, k) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * k));

// One drawing's context: collects <defs> (gradients, clips) with ids that are unique to the icon.
export class Ctx {
  constructor(prefix) { this.prefix = prefix; this.defs = []; this.n = 0; this.grads = {}; }
  id() { return `${this.prefix}-${this.n++}`; }
  // a material or a plain colour -> a fill value
  fill(f) {
    if (!f) return 'none';
    if (!MAT[f]) return f;
    if (!this.grads[f]) { const id = this.id(); this.grads[f] = id; this.defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="${MAT[f][0]}"/><stop offset="1" stop-color="${MAT[f][1]}"/></linearGradient>`); }
    return `url(#${this.grads[f]})`;
  }
  flat(f, k = 0.5) { // a material's middle colour (for strokes, whose box can be flat)
    if (!MAT[f]) return f;
    const [a, b] = MAT[f].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
    return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join('');
  }
  clip(shapes, t) { const id = this.id(); this.defs.push(`<clipPath id="${id}">${[].concat(shapes).map((s) => (t ? at(s, `transform="${t}"`) : s)).join('')}</clipPath>`); return id; }
  radial(stops, cx = 0.5, cy = 0.5, r = 0.5) { const id = this.id(); this.defs.push(`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('')}</radialGradient>`); return `url(#${id})`; }
  linear(stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) { const id = this.id(); this.defs.push(`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`); return `url(#${id})`; }

  // parts: [{ s: shape, f: fill | material, w: stroke width (a line part: s is stroked, not filled), t: transform,
  //           sh: [shapes] darker, clipped to s,  hi: [shapes] lighter, clipped to s,  ink: [shapes] thin ink lines, clipped,
  //           shc / hic: colours for those, sho / hio: opacities, raw: markup drawn after (clipped to s), o: opacity,
  //           noOutline: no ink under it, cap: line cap, dash: line dash, k: where on the material a line's colour sits }]
  // opts: ow = outline width as seen (the stroke under is twice that), t = a transform for the whole object, ink colour
  obj(parts, opts = {}) {
    const ow = opts.ow === undefined ? 3 : opts.ow, ink = opts.ink || INK;
    const tr = (p) => (p.t ? ` transform="${p.t}"` : '');
    let under = '', top = '';
    for (const p of parts) {
      if (p.noOutline) continue;
      if (p.w) under += at(p.s, `fill="none" stroke="${ink}" stroke-width="${r2(p.w + ow * 2)}" stroke-linecap="${p.cap || 'round'}" stroke-linejoin="round"${p.dash ? ` stroke-dasharray="${p.dash}"` : ''}${tr(p)}`);
      else under += at(p.s, `fill="${ink}" stroke="${ink}" stroke-width="${r2(ow * 2)}" stroke-linejoin="round"${tr(p)}`);
    }
    for (const p of parts) {
      if (p.w) { top += at(p.s, `fill="none" stroke="${this.flat(p.f, p.k)}" stroke-width="${p.w}" stroke-linecap="${p.cap || 'round'}" stroke-linejoin="round"${p.dash ? ` stroke-dasharray="${p.dash}"` : ''}${p.o ? ` opacity="${p.o}"` : ''}${tr(p)}`); continue; }
      top += at(p.s, `fill="${this.fill(p.f)}"${p.o ? ` opacity="${p.o}"` : ''}${tr(p)}`);
      if (p.sh || p.hi || p.ink || p.raw) {
        const cid = this.clip(p.s);
        let inner = '';
        for (const s of [].concat(p.sh || [])) inner += at(s, `fill="${p.shc || INK}" opacity="${p.sho === undefined ? 0.22 : p.sho}"`);
        for (const s of [].concat(p.hi || [])) inner += /stroke-width/.test(s) ? at(s, `fill="none" stroke="${p.hic || '#FFFFFF'}" stroke-linecap="round" opacity="${p.hio === undefined ? 0.75 : p.hio}"`) : at(s, `fill="${p.hic || '#FFFFFF'}" opacity="${p.hio === undefined ? 0.6 : p.hio}"`);
        for (const s of [].concat(p.ink || [])) inner += at(s, `fill="none" stroke="${ink}" stroke-width="${p.inkw || 1.8}" stroke-linecap="round" stroke-linejoin="round"`);
        if (p.raw) inner += p.raw;
        top += `<g${tr(p)}><g clip-path="url(#${cid})">${inner}</g></g>`;
      }
    }
    const g = `<g>${under}</g><g>${top}</g>`;
    return opts.t ? `<g transform="${opts.t}">${g}</g>` : g;
  }
  svg(inner, { size = 64, vb = '0 0 64 64', cls = '' } = {}) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${size ? ` width="${size}" height="${size}"` : ''}${cls ? ` class="${cls}"` : ''}>${this.defs.length ? `<defs>${this.defs.join('')}</defs>` : ''}${inner}</svg>`;
  }
}
