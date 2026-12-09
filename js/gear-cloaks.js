// The back slot (round 24, lane a24-cloaks; redone in round 25, lane r25-wear): capes, cloaks, shoulder mantles, and
// what is carried on the back (a quiver, a sword, a shield, a pack), for the planned unit creator (docs/creator22.md,
// docs/creator22b.md).
//
// Round 25: the designer stopped reviewing before this pool; the faults they named on the others were all in it (busy
// fur and feather textures, spiky edges, ermine dots, baked "school touches", pieces that sat on top instead of on the
// body). So this is a smaller pool of plain, readable pieces drawn like the approved heroes' (docs/r25-wear.md):
//   - a cape is the Old Guard's / Paladin's: a broad fan behind the shoulders, a few panels with dark seams, the head's
//     and shoulders' shadow cast on it; it sways (#back has the shoulder pivot);
//   - mantles sit on the shoulders (round 24's ruling: garments hug the torso; the fists pass over them, never wrapped);
//   - matte shading only (one soft top-left-lit fill, a darker right side, contact shadows; metal split on the centre
//     line). No conditions, no emblems, no school touches: an effect is the game's, never baked into a sprite.
//
// Spec: { item, grade, c1, c2, metal }: item a key of ITEMS; grade 0.. (each item has 1 to 3 steps, named in its
// `grades`); c1 / c2 the player's colours (default per item); metal the fittings (gold, silver, iron, bronze).
//
// wearBack(folkSvgText, spec, body): a js/folk.js figure (or one already wearing other gear) with the piece spliced in:
//   #back       (data-pivot at the shoulders): cloth that lags behind turns, as the heroes' capes (js/parts.js pose.back);
//   #back-gear  (no pivot): rigid things behind the body (quiver, sword, shield, pack);
//   over        shapes right after the tunic, under the head: what lies on the shoulders (mantles).
// dressSvg(folkSpec, spec) = wearBack(folkSvg(folkSpec), spec, its build). backAloneSvg(spec): the piece by itself.
// Every piece fits all seven builds (each build's shoulder width and top, FITS). Nothing here touches folk.js.

import { folkSvg, normal as normalFolk } from './folk.js';
import { shade, light, f, circ, ell, cw, blob, mir, sym, ribbon, ellPts, qcurve, INK, HS, paintPath } from './gear-kit.js';

// ---------------------------------------------------------------- fitting the builds
// each build's shoulder band (in its own frame; old and young are scaled by folk.js round (100,104))
const FITS = {
  average: { hw: 74, top: 76, bot: 140, cy: 108 }, skinny: { hw: 65, top: 84, bot: 126, cy: 104 }, fat: { hw: 84, top: 60, bot: 150, cy: 112 },
  brute: { hw: 98, top: 65, bot: 146, cy: 110 }, feminine: { hw: 63, top: 80, bot: 146, cy: 104 }, old: { hw: 67, top: 63, bot: 128, cy: 96 }, young: { hw: 62, top: 81, bot: 135, cy: 108 },
};
export function fitFor(body = 'average') {
  const b = FITS[body] || FITS.average, k = b.hw / 74;
  // back pieces: drawn for the average build, scaled across by the shoulders' width and moved to their top
  // (never stretched taller, and moved only half way to the shoulders' top, so nothing leaves the sprite's raster box)
  const X = (x) => 100 + (x - 100) * k, Y = (y) => 76 + (b.top - 76) * 0.5 + (y - 76) * Math.min(1, Math.max(0.85, k));
  // over pieces: the average shoulder band mapped onto this one
  const OY = (y) => (y <= 108 ? b.cy + (y - 108) * ((b.cy - b.top) / 32) : b.cy + (y - 108) * ((b.bot - b.cy) / 32));
  return { body, ...b, k, X, Y, OY, M: (pts) => pts.map(([x, y]) => [X(x), Y(y)]), MO: (pts) => pts.map(([x, y]) => [X(x), OY(y)]) };
}
// the shoulder band as a loop of points, grown by e (the average one: 148 x 64 round (100, 108))
function shoulderLoop(e = 0, n = 48) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    pts.push([100 + (74 + e) * Math.sign(c) * Math.pow(Math.abs(c), 0.78), 108 + (32 + e) * Math.sign(s) * Math.pow(Math.abs(s), 0.9)]);
  }
  return pts;
}

// ---------------------------------------------------------------- colours
export const METALS = { gold: '#F2B53A', silver: '#CCD2DB', iron: '#9AA1AD', bronze: '#C98A3E' };
const LEATHER = '#8A5A36', WOOD = '#A8744A';

// ---------------------------------------------------------------- the pieces
// draw(H, s, B): H the shape builder (H.L picks the layer: 'back' | 'gear' | 'over'), s the spec, B the build's fit.
// The figure's shoulder and head shapes (B.fig: their ids) cast their shadow on what is behind them: shadeBehind.
const shadeBehind = (B, dy = 5, op = 0.28) => (B.fig || []).map((id) => `<use href="#${id}" transform="translate(0 ${dy})" fill="${INK}" opacity="${op}"/>`).join('');

// a cape: a fan from behind the shoulders up past the head, its top edge a row of n soft panels with dark seams
function capeShape(B, top, n) {
  const half = 84, low = 112; // top corners at 100 +- half; the bottom hidden behind the shoulders
  const edge = [];
  for (let i = 0; i <= n * 4; i++) { const t = i / (n * 4), x = 100 - half + 2 * half * t, bump = Math.sin(Math.PI * ((t * n) % 1)); edge.push([x, top - 3 * bump + 2 * Math.pow((x - 100) / half, 2)]); }
  const pts = [[100 - half + 14, low], [100 - half - 2, top + 30], ...edge.slice(1, -1), [100 + half + 2, top + 30], [100 + half - 14, low]];
  const seams = [];
  for (let i = 1; i < n; i++) { const x = 100 - half + 2 * half * i / n, xb = 100 + (x - 100) * 0.35; seams.push(blob(B.M([[x - 1.6, top + 2], [x + 1.6, top + 2], [xb + 0.6, 96], [xb - 0.6, 96]]), 0.4)); }
  return { d: blob(B.M(pts), 0.6), seams, edge: B.M(edge) };
}
function drawCape(H, s, B, o = {}) {
  const g = o.grade ?? s.grade, top = g === 0 ? 40 : 18, n = g === 0 ? 3 : 4;
  const c = capeShape(B, top, n);
  const trim = g === 2 ? paintPath(ribbon(c.edge, () => 4.5 * B.k, 0.9), s.c2) : '';
  H.L = 'back';
  H.shape(c.d, { color: s.c1, shadow: 0, name: 'cape', paint: c.seams.map((d) => paintPath(d, shade(s.c1, 0.6), 0.75)).join('') + trim + shadeBehind(B) });
  return c;
}

export const ITEMS = {};
const def = (id, o) => { ITEMS[id] = { id, ...o }; };

def('cape', { name: 'Cape', family: 'cape', grades: ['Short cape', 'Cape', 'Trimmed cape'], c1: '#B8423A', c2: '#F2B53A', draw: (H, s, B) => { drawCape(H, s, B); } });

def('hooded-cloak', { name: 'Hooded cloak', family: 'cape', grades: ['Hooded cloak'], c1: '#6B7A4E', c2: '#4E5A38',
  draw(H, s, B) { // the cape, with its hood lying down on the back: a soft point above the head
    drawCape(H, s, B, { grade: 1 });
    // (round 25, lane p25-gear: the hood lying back read as a lighter lobe above the head, "a cloak", not "a hood".
    // Now it is the cape's own cloth and it is open: from above you look into it, a dark hollow inside a rim of cloth,
    // closed only at its point, the way a hood fallen back on the shoulders shows)
    const hollow = blob(B.M(sym([[100, 12], [86, 18], [72, 34], [67, 60], [72, 96]])), 1);
    H.shape(blob(B.M(sym([[100, -6], [80, 6], [60, 30], [54, 60], [62, 92]])), 1), { color: s.c1, on: ['cape'], shadow: 4, split: true, splitOp: 0.24, paint: paintPath(hollow, shade(s.c1, 0.42), 0.95) + shadeBehind(B, 5, 0.3) });
  } });

def('capelet', { name: 'Capelet', family: 'mantle', grades: ['Capelet', 'Scalloped capelet'], c1: '#7188A6', c2: '#E9D8A6',
  draw(H, s, B) { // a short cape over the shoulders: the shoulder band grown a little; the second step's edge in round scallops with a trim
    H.L = 'over';
    let pts = shoulderLoop(6, 72);
    if (s.grade) { const nrm = pts.map((p, i) => { const a = pts[(i + 71) % 72], b = pts[(i + 1) % 72], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy); return [dy / d, -dx / d]; }); pts = pts.map(([x, y], i) => { const lobe = Math.abs(Math.sin(i * Math.PI / 6)); return [x + nrm[i][0] * 4 * lobe, y + nrm[i][1] * 4 * lobe]; }); }
    const d = blob(B.MO(pts), 1);
    H.shape(d, { color: s.c1, shadow: 3, paint: s.grade ? `<path d="${d}" fill="none" stroke="${s.c2}" stroke-width="${f(9 * B.k)}"/>` : '' });
  } });

def('fur-mantle', { name: 'Fur mantle', family: 'mantle', grades: ['Fur mantle'], c1: '#A08C76',
  draw(H, s, B) { // a pelt round the shoulders: its edge a ring of big soft tufts (the Bearskin's, rounder and fewer)
    H.L = 'over';
    const loop = shoulderLoop(2, 16), lobes = loop.map(([x, y]) => B.MO([[x, y]])[0]).map(([x, y]) => circ(x, y, 12 * B.k)).join(' ');
    H.shape(blob(B.MO(shoulderLoop(4, 48)), 1) + ' ' + lobes, { color: s.c1, shadow: 4 });
  } });

def('quiver', { name: 'Quiver', family: 'quiver', grades: ['Quiver', 'Fine quiver'], c1: LEATHER, c2: '#EFE6D2',
  draw(H, s, B) { // the Archer's: a leather tube across the back, its mouth over the right shoulder, the fletchings fanned out of it
    H.L = 'gear';
    const g = s.grade, a = [74, 126], b = [146, 30], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux, w = 12;
    const P = (t, k) => [a[0] + (b[0] - a[0]) * t + nx * k, a[1] + (b[1] - a[1]) * t + ny * k];
    // the fletchings first (the tube's mouth goes over their feet): leaf shapes, fanned
    const feathers = (g ? [-15, -5, 5, 15] : [-10, 0, 10]).map((off) => { const base = P(0.92, off * 0.6), tip = [base[0] + ux * 34 + nx * off * 1.1, base[1] + uy * 34 + ny * off * 1.1];
      return blob(B.M([[base[0] - nx * 3, base[1] - ny * 3], [(base[0] + tip[0]) / 2 - nx * 7.5, (base[1] + tip[1]) / 2 - ny * 7.5], tip, [(base[0] + tip[0]) / 2 + nx * 7.5, (base[1] + tip[1]) / 2 + ny * 7.5], [base[0] + nx * 3, base[1] + ny * 3]]), 0.8); });
    H.shape(feathers.join(' '), { color: s.c2, shadow: 0, name: 'fl', split: false });
    const tube = blob(B.M([P(0, -w), P(0.5, -w * 1.04), P(1, -w), P(1.02, 0), P(1, w), P(0.5, w * 1.04), P(0, w)]), 0.7);
    const band = (t0, t1) => blob(B.M([P(t0, -w - 1), P(t1, -w - 1), P(t1, w + 1), P(t0, w + 1)]), 0.3);
    H.shape(tube, { color: s.c1, on: ['fl'], shadow: 4, paint: paintPath(band(0.86, 0.95), g ? METALS[s.metal] || METALS.gold : shade(s.c1, 0.7)) + (g ? paintPath(band(0.3, 0.38), METALS[s.metal] || METALS.gold) : '') + shadeBehind(B) });
  } });

def('sword-back', { name: 'Sword on the back', family: 'scabbard', grades: ['Sword on the back', 'Greatsword on the back'], c1: '#5B3A26', c2: '#7B4A2E',
  draw(H, s, B) { // a sheath across the back, the hilt standing up over the right shoulder: guard, wrapped grip, pommel
    H.L = 'gear';
    const g = s.grade, a = [64, 140], b = g ? [150, 26] : [144, 40], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux, w = g ? 10 : 7.5;
    const P = (t, k, p = b) => [p[0] + ux * t + nx * k, p[1] + uy * t + ny * k];
    const metal = METALS[s.metal] || METALS.iron;
    H.shape(blob(B.M([[a[0] + nx * w, a[1] + ny * w], P(0, w), P(2, 0), P(0, -w), [a[0] - nx * w, a[1] - ny * w]]), 0.5), { color: s.c1, shadow: 0, name: 'sheath', paint: shadeBehind(B) });
    const gl = g ? 22 : 17, grip = g ? 34 : 26, gw = g ? 5.5 : 4.5;
    H.shape(blob(B.M([P(4, -gw), P(grip, -gw), P(grip, gw), P(4, gw)]), 0.4), { color: s.c2, on: ['sheath'], shadow: 3, name: 'grip' }); // the wrapped grip
    // the crossguard: a bar across the blade's line, its ends rounded; the pommel a ball at the grip's end. One metal.
    H.shape(blob(B.M([P(-1, -gl), P(-3, -gl + 4), P(-3, gl - 4), P(-1, gl), P(6, gl - 2), P(7, 0), P(6, -gl + 2)]), 0.7) + ' ' + circ(...B.M([P(grip + 5, 0)])[0], (g ? 8 : 7) * B.k), { color: metal, shadow: 3 }); // guard and pommel
  } });

def('shield-back', { name: 'Shield on the back', family: 'shield', grades: ['Round shield on the back'], c1: '#3F7A4A', c2: '#F2B53A',
  draw(H, s, B) { // a big round shield slung behind: its rim shows round the head and past the shoulders
    H.L = 'gear';
    const [cx, cy] = B.M([[100, 62]])[0], r = 56 * B.k;
    H.shape(circ(cx, cy, r), { color: s.c1, shadow: 0, split: true, splitOp: 0.22, splitX: cx, paint: `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r - 4.5 * B.k)}" fill="none" stroke="${METALS[s.metal] || s.c2}" stroke-width="${f(9 * B.k)}"/>` + shadeBehind(B) });
  } });

def('pack', { name: 'Pack', family: 'pack', grades: ['Rucksack', 'Pack and bedroll'], c1: '#B39466', c2: '#6E7F5A',
  draw(H, s, B) { // a leather pack behind the shoulders, its flap darker; the second step a rolled blanket strapped across its top
    H.L = 'gear';
    const d = blob(B.M([[56, 104], [53, 34], [64, 18], [100, 14], [136, 18], [147, 34], [144, 104]]), 0.9);
    const flap = blob(B.M([[50, 46], [54, 26], [68, 12], [100, 9], [132, 12], [146, 26], [150, 46], [126, 54], [100, 56], [74, 54]]), 0.9);
    H.shape(d, { color: s.c1, shadow: 0, name: 'pack', paint: paintPath(flap, LEATHER) + shadeBehind(B) });
    if (s.grade) { // the bedroll: a long round roll across the top, its ends a little lighter (the cloth rolled up)
      const roll = blob(B.M([[42, 14], [46, -2], [100, -5], [154, -2], [158, 14], [154, 30], [100, 33], [46, 30]]), 0.9);
      H.shape(roll, { color: s.c2, on: ['pack'], shadow: 4, paint: paintPath(blob(B.M([[72, -6], [79, -6], [79, 34], [72, 34]]), 0.3), LEATHER) + paintPath(blob(B.M([[121, -6], [128, -6], [128, 34], [121, 34]]), 0.3), LEATHER) });
    }
  } });

// ---------------------------------------------------------------- the spec
export const BACK_BASE = { item: 'cape', metal: 'gold' };
export function normalBack(spec = {}) {
  const s = { ...BACK_BASE, ...spec };
  if (!ITEMS[s.item]) s.item = BACK_BASE.item;
  const it = ITEMS[s.item];
  s.grade = Math.max(0, Math.min(it.grades.length - 1, Math.round(+(spec.grade ?? (it.grades.length > 1 ? 1 : 0)) || 0)));
  s.c1 = /^#[0-9a-f]{6}$/i.test(s.c1 || '') ? s.c1 : it.c1;
  s.c2 = /^#[0-9a-f]{6}$/i.test(s.c2 || '') ? s.c2 : (it.c2 || '#D8C9A2');
  if (!METALS[s.metal]) s.metal = 'gold';
  return s;
}
export const itemName = (spec) => { const s = normalBack(typeof spec === 'string' ? { item: spec } : spec); return ITEMS[s.item].grades[s.grade]; };
const ORDER = ['item', 'grade', 'metal', 'c1', 'c2'];
export const backKey = (spec) => { const s = normalBack(spec); return ORDER.map((k) => String(s[k]).replace('#', '')).join('.'); };
export function parseBackKey(key) { const p = String(key).split('.'), s = {}; ORDER.forEach((k, i) => { if (p[i]) s[k] = /^c[12]$/.test(k) ? '#' + p[i] : k === 'grade' ? +p[i] : p[i]; }); return normalBack(s); }

// the pieces of one back item for a build; fig: the ids of the figure's shoulder and head shapes (their shadow falls
// on what is behind them), T: the build's own transform (old, young)
export function backPieces(spec, body = 'average', fig = [], T = '', under = []) {
  const s = normalBack(spec), B = { ...fitFor(body), fig, T };
  const H = new HS('bk', under); H.out = { back: [], gear: [], over: [] };
  ITEMS[s.item].draw(H, s, B);
  return { H, s, B };
}

// ---------------------------------------------------------------- putting it on a folk person
export function wearBack(svg, spec = {}, body = 'average') {
  const lines = svg.split('\n');
  const bodyAt = lines.findIndex((l) => l.startsWith('<g id="body"'));
  const T = (lines[bodyAt].match(/transform="([^"]*)"/) || [])[1] || '';
  const sh = ((lines[bodyAt + 1] || '').match(/<use href="#(s\d+)"/) || [])[1];
  const headAt = lines.findIndex((l, i) => i > bodyAt && /fill="url\(#g(Face|Bald)\)"/.test(l));
  const head = headAt >= 0 ? (lines[headAt].match(/<use href="#(s\d+)" fill="url\(#g(?:Face|Bald)\)"/) || [])[1] : null;
  const { H, s, B } = backPieces(spec, body, [sh, head].filter(Boolean), T, sh ? [sh] : []);
  const desc = `BACK (round 25, lane r25-wear; js/gear-cloaks.js): ${itemName(s)}`;
  // over: just before the ears and head (the ears are the plain-filled lines right before the head)
  let at = headAt; while (at > bodyAt + 1 && /^<use href="#s\d+" fill="#[0-9A-Fa-f]{6}"\/>$/.test(lines[at - 1])) at--;
  if (H.out.over.length) lines.splice(at, 0, `<!-- ${desc}: on the shoulders -->`, ...H.out.over);
  svg = lines.join('\n');
  const tr = T ? ` transform="${T}"` : '';
  let backs = '';
  if (H.out.gear.length) backs += `<g id="back-gear"${tr}><!-- ${desc}: rigid, behind -->\n${H.out.gear.join('\n')}\n</g>\n`;
  if (H.out.back.length) {
    const pv = `100 ${f(fitFor(body).top + 12)}`;
    // a person's own #back (a tail of hair) keeps hanging over the cloth
    if (svg.includes('<g id="back"')) svg = svg.replace(/<g id="back" data-pivot="[^"]*"([^>]*)>/, `<g id="back" data-pivot="${pv}"$1><!-- ${desc} -->\n${H.out.back.join('\n')}\n`);
    else backs += `<g id="back" data-pivot="${pv}"${tr}><!-- ${desc}: cloth, lags behind turns -->\n${H.out.back.join('\n')}\n</g>\n`;
  }
  svg = svg.replace('<g id="sprite">\n', '<g id="sprite">\n' + backs);
  return svg.replace('</defs>', H.defs.join('\n') + '\n</defs>');
}
export function dressSvg(folkSpec = {}, backSpec = {}) { const fs = normalFolk(folkSpec); return wearBack(folkSvg(fs), backSpec, fs.body); }
// the piece alone (no person), in the same 220 box: for close-ups and icons
export function backAloneSvg(backSpec = {}, body = 'average') {
  const { H, s } = backPieces(backSpec, body);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220" width="220" height="220">\n<!-- BACK piece alone (round 25, lane r25-wear): ${itemName(s)} -->\n<defs>\n${H.defs.join('\n')}\n</defs>\n<g id="sprite">\n<g id="back-gear">${H.out.gear.join('\n')}</g>\n<g id="back">${H.out.back.join('\n')}</g>\n<g id="body">${H.out.over.join('\n')}</g>\n</g>\n</svg>\n`;
}
export function allBacks() { const out = []; for (const id of Object.keys(ITEMS)) for (let g = 0; g < ITEMS[id].grades.length; g++) out.push({ item: id, grade: g }); return out; }
