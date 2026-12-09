// Polearms and spears (round 25, lane r25-heavy: a redo of round 24's lane a24-polearms). The designer, on round 24's
// art: "go back through everything and do it right ... Compare to already approved work."
//
// polearmSvg(spec) draws one alone (a 220 box, at the size it is held, corner to corner); heldSvg(folkSvg, spec) puts
// it in a plain person's hands the way the approved heroes hold the same thing: spears, javelins, harpoons and tridents
// in the right fist at the shoulder's outer edge, nearly upright, bare shaft between the fist and the head, the butt
// showing behind the shoulder (the Bulwark, the Harpooner, the Huntress); the pitchfork turned in toward the middle
// (the Haymaker); the halberd, glaive and scythe in both fists at the right side, the head out in front (the Granny).
// fxAnchor(spec, build) gives the spear head (or the blade's edge) as a line and its middle as a point in the figure's
// frame, for the casters lane's animated effects (nothing is baked in). Painted with js/gear-kit-heavy.js.
//
// spec: { family, grade (0-4 or crude|plain|good|fine|master), material, shaft, condition, decor: [], cloth, seed }
//   family    spear | javelin | harpoon | trident | pitchfork | halberd | glaive | scythe
//   material  the head: steel | iron | black | bronze | copper | gold | flint | obsidian | stone | bone. Knapped and bone
//             heads are lashed into a split shaft (no socket); cast ones are thicker with rounded points; forged ones
//             sit on a socket.
//   shaft     wood | oak | dark | green | black
//   condition sound | chipped | cracked | bent | broken
//   decor     any of wrap (a leather grip), bands (iron bands down the shaft), tassel (horsehair under the head),
//             pennant (a cloth tied under the head, trailing back), paint
//   cloth     the pennant's and tassel's colour (red, blue, green, gold, white, black)
import {
  INK, lerp, clamp, rnd, shade, light, mix, cw, symm, ring, tube, rrect, bump, resample, bbox, qcurve, frame, mapPt,
  MATS, HAFTS, CORD, LEATHER, EDGE, RUST, gradeIx, paintWeapon, paintFist, wieldInto, aloneSvg, aloneFrame,
  poleHand, twoHand, figureInfo, fitInBox, allPts, folkSvg, grain, wrapLayer, gripLayer, rustDecor, crackDecor, bite, breakAt,
} from './gear-kit-heavy.js';

const f = (v) => String(Math.round(v * 100) / 100);
const L = (pts, color, o = {}) => ({ pts, color, ...o });
const kindOf = (m) => (MATS[m] || MATS.steel).kind;
export const CLOTH = { red: '#C4473D', blue: '#4F6FA8', green: '#5E8A4A', gold: '#E2A93B', white: '#E8E2D4', black: '#3E3746' };

export const FAMILIES = {
  spear: { name: 'Spear', hold: 'pole', grades: ['Sharpened stick', 'Leaf spear', 'Kite spear', 'Winged spear', 'Masterwork spear'] },
  javelin: { name: 'Javelin', hold: 'pole', thin: true, grades: ['Fire-hardened javelin', 'Javelin', 'Barbed javelin', 'Long-necked javelin', 'Masterwork javelin'] },
  harpoon: { name: 'Harpoon', hold: 'pole', grades: ['Bone harpoon', 'Harpoon', 'Barbed harpoon', 'Twice-barbed harpoon', 'Masterwork harpoon'] },
  trident: { name: 'Trident', hold: 'pole', grades: ['Lashed trident', 'Trident', 'Barbed trident', 'Flared trident', 'Masterwork trident'] },
  pitchfork: { name: 'Pitchfork', hold: 'fork', grades: ['Forked branch', 'Hayfork', 'Pitchfork', 'Four-tined fork', 'War fork'] },
  halberd: { name: 'Halberd', hold: 'two', two: true, grades: ['Voulge', 'Halberd', 'Bearded halberd', 'Crescent halberd', 'Masterwork halberd'] },
  glaive: { name: 'Glaive', hold: 'two', two: true, grades: ['Pole knife', 'Glaive', 'Spurred glaive', 'Broad glaive', 'Masterwork glaive'] },
  scythe: { name: 'Scythe', hold: 'scythe', two: true, grades: ['Pole sickle', 'Scythe', 'Long scythe', 'War scythe', 'Masterwork scythe'] },
};
export const MATERIALS = ['flint', 'obsidian', 'stone', 'bone', 'copper', 'bronze', 'iron', 'steel', 'black', 'gold'];
export const SHAFTS = { wood: 'Ash', oak: 'Dark oak', dark: 'Blackwood', green: 'Green wood', black: 'Black lacquer' };
export const CONDITIONS = { sound: 'As new', chipped: 'Chipped', cracked: 'Cracked', bent: 'Bent', broken: 'Broken' };
export const DECOS = { wrap: 'Leather grip', bands: 'Iron bands', tassel: 'Tassel', pennant: 'Pennant', paint: 'Painted shaft' };
export const GRADES = ['Crude', 'Plain', 'Good', 'Fine', 'Master'];
export const POLE_BASE = { family: 'spear', grade: 2, material: 'steel', shaft: 'oak', condition: 'sound', deco: [], cloth: 'red', seed: 1 };
export function normalSpec(spec = {}) {
  const s = { ...POLE_BASE, ...spec };
  if (spec.decor && !spec.deco) s.deco = spec.decor;
  if (!FAMILIES[s.family]) s.family = 'spear';
  s.grade = gradeIx(s.grade);
  if (!MATERIALS.includes(s.material)) s.material = 'steel';
  if (s.grade === 0 && ['spear', 'javelin', 'pitchfork'].includes(s.family)) s.material = 'wood';
  if (s.family === 'harpoon' && s.grade === 0) s.material = 'bone';
  if (!SHAFTS[s.shaft]) s.shaft = 'oak';
  if (!CONDITIONS[s.condition]) s.condition = 'sound';
  s.deco = (Array.isArray(s.deco) ? s.deco : [s.deco]).filter((d) => DECOS[d]);
  if (!CLOTH[s.cloth]) s.cloth = 'red';
  s.seed = +s.seed || 1;
  return s;
}
export const describe = (sp) => { const s = normalSpec(sp), F = FAMILIES[s.family], base = F.grades[s.grade], mat = s.material === 'steel' || s.material === 'wood' ? '' : ` (${MATS[s.material].name.toLowerCase()})`; return `${s.condition !== 'sound' ? CONDITIONS[s.condition] + ' ' + base.toLowerCase() : base}${mat}${s.deco.length ? ', ' + s.deco.map((d) => DECOS[d].toLowerCase()).join(', ') : ''}`; };
export const polearmKey = (sp) => { const s = normalSpec(sp); return [s.family, s.grade, s.material, s.shaft, s.condition, s.deco.join('+'), s.cloth, s.seed].join('.'); };

// ---------------------------------------------------------------- head pieces (in the head's frame: base at v = 0)
const leaf = (len, w, base = 2.6, at = 0.38) => symm([[base, 0], [w * 0.75, len * at * 0.55], [w, len * at], [w * 0.62, len * 0.72], [0.01, len]]);
const kite = (len, w, base = 3.2) => symm([[base, 0], [w, len * 0.41], [0.01, len]]); // the Bulwark's (12 wide at 15.6 of 37.7)
// a slim tapering prong from (u, 0) to its point, curving out by bow
const prong = (u0, u1, len, w = 2.4, bow = 0, barb = 0) => {
  const sp = qcurve([u0, 0], [lerp(u0, u1, 0.5) + bow, len * 0.5], [u1, len], 7), pts = tube(sp, (t) => lerp(w, 0.9, t * t), 0.9);
  if (!barb) return pts;
  // a barb: a small back-pointing tooth on the outer side near the point
  const s = Math.sign(u1 || 1), tip = sp[sp.length - 1], at = sp[4];
  return cw(pts.concat([[at[0] + s * (w + 4.5), at[1] - 2], [at[0] + s * w * 0.6, at[1] + 4]]));
};

// ---------------------------------------------------------------- families: each returns { head: [layers], hv (head base v),
// tip (furthest v), anchor: { line, point } } in the weapon frame (fist at 0,0; shaft along +v; head from hv forward)
function forged(s) { return { knapped: ['stone', 'flint', 'obsidian'].includes(s.material), bone: s.material === 'bone', cast: kindOf(s.material) === 'cast' }; }
function headPaint(s, pts, o = {}) {
  const m = s.material, c = MATS[m] ? MATS[m].c : MATS.steel.c, K = forged(s);
  let decor = o.decor || '';
  // the approved spear heads: the left half lit, the right half a shade darker (a midrib), flat
  if (!K.knapped && !K.bone && o.rib !== false) decor += `<rect x="${f(o.ribU || 0)}" y="-400" width="60" height="800" fill="${shade(c, 0.55)}" opacity="0.32"/>`;
  if (K.knapped) decor += `<rect x="-60" y="-400" width="120" height="800" fill="none"/>` + o.flakes;
  return L(pts, c, { wide: !K.bone, shadow: o.shadow ?? 2.4, name: 'head', smooth: o.smooth ?? true, corners: o.corners || null, decor });
}
// a knapped point: the leaf's outline chipped into facets, and flake scars down its middle
function knapped(pts, seed) { const R = rnd(seed); return bump(resample(pts, 4), () => (R() - 0.5) * 1.6); }
const socket = (hv, len, w0 = 4.4, w1 = 3.2) => tube([[0, hv - len], [0, hv + 1]], (t) => lerp(w0, w1, t), 0.6, 3);

function spear(s) {
  const g = s.grade, K = forged(s), m = s.material, c = MATS[m] ? MATS[m].c : '#B58552', out = [];
  if (g === 0) { // the shaft itself whittled to a point, the point charred in the fire
    return { head: [], hv: 60, tip: 82, point: true, anchor: { line: [[0, 62], [0, 82]], point: [0, 72] } };
  }
  const hv = 44, sizes = { 1: [30, 9], 2: [37.7, 12], 3: [37.7, 12], 4: [44, 13.5] }[g], [len, w] = sizes;
  let pts = g === 1 || g === 4 ? leaf(len, w) : kite(len, w);
  if (g === 4) pts = symm([[3, 0], [7, 3], [w, 3], [w * 0.9, 6], [w, len * 0.4], [w * 0.55, len * 0.75], [0.01, len]]); // lugs at the base, then a long leaf
  pts = pts.map(([u, v]) => [u, v + hv]);
  const corners = g === 2 || g === 3 ? new Set(pts.map((p, i) => i).filter((i) => Math.abs(pts[i][0]) > w - 0.1 || pts[i][1] > hv + len - 0.1)) : new Set([pts.findIndex((p) => p[1] > hv + len - 0.1)]);
  if (K.knapped || K.bone) {
    const kp = K.bone ? pts : knapped(pts, s.seed);
    out.push(headPaint(s, kp, { smooth: K.bone, flakes: `<path d="M -3 ${f(hv + 8)} L 2 ${f(hv + 14)} L -2 ${f(hv + 21)} L 1.5 ${f(hv + 27)}" fill="none" stroke="${shade(c, 0.6)}" stroke-width="2.4" stroke-linejoin="round" opacity="0.5"/>` }));
    out.push(wrapLayer(hv - 3, 3, 3.6, CORD, { turn: 2.6, shadow: 1.4, name: 'lash' }));
  } else {
    out.push(L(socket(hv, 10, K.cast ? 5 : 4.2, K.cast ? 4 : 3.2), c, { wide: true, shadow: 1.6, name: 'socket' }));
    out.push(headPaint(s, pts, { corners: K.cast ? null : corners }));
    if (g >= 3) { // the Bulwark's gold wing bar and collar
      const gold = m === 'gold' ? MATS.bronze.c : MATS.gold.c;
      out.push(L(cw([[-12, hv - 4.5], [12, hv - 4.5], [10, hv + 0.5], [-10, hv + 0.5]]), gold, { wide: true, shadow: 1.6, smooth: false, name: 'wings' }));
      out.push(L(rrect(0, hv - 8, 9, 8, 2), gold, { wide: true, shadow: 1.4, name: 'collar' }));
    }
    if (g === 4) out.push(L(rrect(0, hv - 13, 10, 4.4, 1.8), m === 'gold' ? MATS.bronze.c : MATS.gold.c, { wide: true, shadow: 1.2 }));
  }
  return { head: out, hv, tip: hv + len, anchor: { line: [[0, hv + 2], [0, hv + len]], point: [0, hv + len * 0.42] } };
}
function javelin(s) {
  const g = s.grade, K = forged(s), m = s.material, c = MATS[m] ? MATS[m].c : '#B58552', out = [];
  if (g === 0) return { head: [], hv: 50, tip: 68, point: true, thin: true, anchor: { line: [[0, 52], [0, 68]], point: [0, 60] } };
  const hv = [0, 22, 22, 30, 26][g], len = [0, 36, 34, 30, 40][g], w = [0, 10, 9, 7, 10][g];
  // the Huntress's slim leaf (M 0 154 C -10 140 -9 128 -4 118 L 4 118 C 9 128 10 140 0 154)
  let pts = symm([[4, 0], [8, len * 0.28], [w, len * 0.5], [6, len * 0.78], [0.01, len]]);
  if (g === 2) pts = symm([[4, 0], [w + 3.5, len * 0.12], [5, len * 0.28], [w, len * 0.52], [5.5, len * 0.8], [0.01, len]]); // barbs at the foot
  pts = pts.map(([u, v]) => [u, v + hv]);
  if (g === 3) out.push(L(tube([[0, hv - 16], [0, hv + 2]], 2, 0.6, 3), c, { wide: true, shadow: 1.2, name: 'neck' })); // the long iron neck
  if (K.knapped || K.bone) { out.push(headPaint(s, K.bone ? pts : knapped(pts, s.seed), { smooth: K.bone, flakes: '' })); out.push(wrapLayer(hv - 3, 3, 3, CORD, { turn: 2.4, shadow: 1.2, name: 'lash' })); }
  else { out.push(L(rrect(0, hv - 7, 9, 14, 3), g >= 3 ? MATS.gold.c : CORD, { wide: g >= 3, shadow: 1.4, name: 'binding', decor: g >= 3 ? '' : [3, 7, 11].map((d) => `<path d="M -5 ${f(hv - 14 + d + 1)} L 5 ${f(hv - 14 + d - 1)}" stroke="${shade(CORD, 0.6)}" stroke-width="1.2" opacity="0.6"/>`).join('') })); out.push(headPaint(s, pts, { corners: new Set([pts.findIndex((p) => p[1] > hv + len - 0.1)]) })); }
  if (g === 4) for (const sd of [-1, 1]) out.push(L(rrect(sd * 2.8, hv - 22, 2.6, 14, 1), shade(c, 0.8), { shadow: 1 }));
  return { head: out, hv, tip: hv + len, thin: true, anchor: { line: [[0, hv + 2], [0, hv + len]], point: [0, hv + len * 0.5] } };
}
function harpoon(s) {
  const g = s.grade, K = forged(s), m = s.material, c = MATS[m] ? MATS[m].c : MATS.bone.c, out = [];
  const hv = 30, len = [26, 38, 40, 42, 44][g];
  let half;
  if (g === 0) half = null; // one-sided bone point
  else if (g === 1) half = [[3, 0], [5, len * 0.2], [8, len * 0.25], [5.5, len * 0.45], [0.01, len]];
  else if (g === 2) half = [[5, 0], [6, 12], [17, 8], [11, 18], [0.01, 40]].map(([u, v]) => [u, v * len / 40]); // the Harpooner's: barbs back at 8
  else if (g === 3) half = [[5, 0], [6, 8], [14, 4], [9, 14], [11, 22], [8, 25], [0.01, len]];
  else half = [[5, 0], [6, 6], [14, 2], [9, 11], [15, 14], [9, 22], [12, 28], [7, 31], [0.01, len]];
  let pts = half ? symm(half) : cw([[3.5, 0], [4.5, 12], [9, 8], [5, 18], [2, len], [-3, 16], [-3.5, 0]]);
  pts = pts.map(([u, v]) => [u, v + hv]);
  const corners = new Set(pts.map((p, i) => i).filter((i) => Math.abs(pts[i][0]) > 7 || pts[i][1] > hv + len - 0.5));
  out.push(L(tube([[0, hv - 22], [0, hv + 4]], 3, 0.8, 3), K.bone ? MATS.bone.c : c, { wide: !K.bone, shadow: 1.6, name: 'neck' })); // the Harpooner's iron neck (s2)
  if (K.knapped || K.bone) { out.push(headPaint(s, K.bone ? pts : knapped(pts, s.seed), { smooth: K.bone, corners: K.bone ? corners : null, flakes: '' })); out.push(wrapLayer(hv - 2, 3, 3.6, CORD, { turn: 2.4, shadow: 1.2, name: 'lash' })); }
  else { out.push(headPaint(s, pts, { corners })); out.push(L(rrect(0, hv - 1.5, 12, 7, 2.5), shade(c, 0.9), { wide: true, shadow: 1.4, name: 'collar' })); }
  return { head: out, hv, tip: hv + len, rope: true, anchor: { line: [[0, hv + 2], [0, hv + len]], point: [0, hv + len * 0.4] } };
}
function trident(s) {
  const g = s.grade, K = forged(s), m = s.material, out = [];
  const wood = g === 0, c = wood ? MATS.wood.c : MATS[m].c, hv = 34, len = [30, 34, 36, 38, 40][g], spread = [9, 12, 13, 15, 16][g];
  if (wood) { // three sharpened sticks lashed round the shaft's end
    for (const u of [-6, 0, 6]) out.push(L(tube([[u * 0.5, hv - 8], [u * 1.4, hv + len - (u ? 4 : 0)]], (t) => lerp(2.8, 1.2, t), 0.9, 4), c, { shadow: 1.6, name: 'head' }));
    out.push(wrapLayer(hv - 4, 3, 4.6, CORD, { turn: 2.6, shadow: 1.4, name: 'lash' }));
    return { head: out, hv, tip: hv + len, anchor: { line: [[-9, hv + len - 4], [9, hv + len - 4]], point: [0, hv + len * 0.6] } };
  }
  const barb = g >= 2, bowO = g >= 3 ? 5 : 0;
  // the bar across and the three prongs: one moulded fork (the Haymaker's bar shape)
  const bar = cw([[-spread - 2, hv + 1], [-spread, hv - 3], [spread, hv - 3], [spread + 2, hv + 1], [spread + 1, hv + 5], [-spread - 1, hv + 5]]);
  out.push(L(socket(hv - 2, 10, 4.4, 3.4), c, { wide: true, shadow: 1.4, name: 'socket' }));
  const prongs = [prong(-spread, -spread - bowO, len - 6, 2.4, -bowO, barb), prong(0, 0, len, 2.8, 0, barb), prong(spread, spread + bowO, len - 6, 2.4, bowO, barb)].map((p) => p.map(([u, v]) => [u, v + hv + 2]));
  for (const p of prongs) out.push(L(p, c, { wide: true, shadow: 0, name: 'head', mass: 'fork' }));
  out.push(L(bar, c, { wide: true, shadow: 0, smooth: true, name: 'head', mass: 'fork' }));
  if (g === 4) out.push(L(rrect(0, hv - 6, 10, 5, 2), MATS.gold.c, { wide: true, shadow: 1.4 }));
  return { head: out, hv, tip: hv + 2 + len, anchor: { line: [[-spread - bowO, hv + len - 6], [spread + bowO, hv + len - 6]], point: [0, hv + len * 0.55] } };
}
function pitchfork(s) {
  const g = s.grade, m = s.material, out = [], hv = 30;
  if (g === 0) { // a forked branch: two wooden tines growing from the shaft (one mass with it)
    const c = HAFTS[s.shaft];
    for (const sd of [-1, 1]) out.push(L(tube(qcurve([0, hv - 6], [sd * 10, hv + 8], [sd * 11, hv + 34], 8), (t) => lerp(3.6, 1.6, t), 0.9), c, { shadow: 0, mass: 'shaft', name: 'head' }));
    return { head: out, hv, tip: hv + 34, branch: true, anchor: { line: [[-11, hv + 30], [11, hv + 30]], point: [0, hv + 22] } };
  }
  const c = MATS[m].c, n = [0, 2, 3, 4, 2][g], spread = [0, 9, 23, 25, 14][g], len = [0, 36, 36, 34, 44][g];
  // the Haymaker's fork: one grey piece: socket, a bar across, the tines (the outer ones curve out and back in)
  out.push(L(rrect(0, hv - 6, 12, 13, 3), c, { wide: true, shadow: 1.2, name: 'socket', mass: 'fork' }));
  const bar = g === 4 ? cw([[-6, hv - 1], [6, hv - 1], [7, hv + 6], [-7, hv + 6]]) : cw([[-spread - 2, hv + 2], [-spread + 2, hv - 3], [spread - 2, hv - 3], [spread + 2, hv + 2], [spread, hv + 6], [-spread, hv + 6]]);
  const tines = [];
  for (let i = 0; i < n; i++) { const u = n === 1 ? 0 : lerp(-spread, spread, i / (n - 1)), outer = Math.abs(u) > spread * 0.9 && n > 2; tines.push(prong(u * (outer ? 0.85 : 1), u * (outer ? 0.92 : 1), len, 3, outer ? Math.sign(u) * 4 : 0).map(([a, b]) => [a, b + hv + 3])); }
  if (g === 4) tines.push(cw([[6, hv + 8], [17, hv + 4], [14, hv + 12], [7, hv + 16]])); // the war fork's side hook
  for (const t of tines) out.push(L(t, c, { wide: true, shadow: 0, name: 'head', mass: 'fork' }));
  out.push(L(bar, c, { wide: true, shadow: 0, name: 'head', mass: 'fork' }));
  return { head: out, hv, tip: hv + 3 + len, anchor: { line: [[-spread, hv + len - 2], [spread, hv + len - 2]], point: [0, hv + len * 0.6] } };
}
// two-handed blades: in the weapon frame the blade is on the +u side, the outer side when held (round 25, lane p25-gear:
// on the -u side, turned in, the halberd's axe and the glaive's edge sat under the chin; turned out they clear the face
// and the head reads against the floor)
function halberd(s) {
  const g = s.grade, m = s.material, c = MATS[m].c, K = forged(s), out = [], hv = 70, k = 1.2;
  let axe, spike = null, fluke = null;
  const S = (pts) => pts.map(([u, v]) => [-u * k, hv + (v - hv) * k]); // (p25-gear: mirrored, the axe outward)
  if (g === 0) axe = cw(S([[-3, hv - 18], [-20, hv - 10], [-24, hv + 22], [-10, hv + 26], [-3, hv + 18]])); // the voulge: a cleaver tied on at two rings
  else {
    const H = [[-4, hv - 6], [-20, hv - 12], [-25, hv - 4], [-26, hv + 6], [-23, hv + 14], [-19, hv + 19], [-4, hv + 10]];
    if (g === 2) { H[5] = [-23, hv + 23]; H[4] = [-27, hv + 15]; }
    if (g >= 3) { H.splice(1, 6, [-15, hv - 10], [-25, hv - 18], [-21, hv - 6], [-29, hv + 4], [-23, hv + 14], [-27, hv + 25], [-13, hv + 14]); }
    axe = cw(S(H));
    spike = tube([[0, hv - 10], [0, hv + [0, 22, 24, 27, 30][g]]], (t) => lerp(3.6, 0.8, t), 0.8, 4);
    fluke = cw(S([[3.5, hv - 4], [10, hv - 2], [17 + g, hv + 6], [10, hv + 4], [3.5, hv + 6]]));
  }
  if (fluke) out.push(L(fluke, c, { wide: true, shadow: 0, name: 'head', mass: 'h', smooth: false }));
  if (spike) out.push(L(spike, c, { wide: true, shadow: 0, name: 'head', mass: 'h' }));
  out.push(L(axe, c, { wide: true, shadow: 0, name: 'head', mass: 'h', smooth: false, decor: EDGE[m] ? `<rect x="-60" y="-400" width="1" height="1" fill="none"/>` : '' }));
  out.push(L(rrect(0, hv + 2, 9.6, g === 0 ? 34 : 26, 2.5), shade(c, 0.92), { wide: true, shadow: 1.6, name: 'socket' }));
  if (g === 0) for (const v of [hv - 14, hv + 20]) out.push(wrapLayer(v, 2, 4.2, CORD, { turn: 2.6, shadow: 1.2, name: 'lash' }));
  const ab = bbox(axe);
  return { head: out, hv: hv - 14, tip: spike ? hv + [0, 22, 24, 27, 30][g] : ab[3], anchor: { line: [[ab[2], ab[1] + 4], [ab[2], ab[3] - 4]], point: [ab[2] - 4, (ab[1] + ab[3]) / 2] } };
}
function glaive(s) {
  const g = s.grade, m = s.material, c = MATS[m].c, out = [], hv = 54;
  const len = [34, 42, 44, 46, 48][g], w = [8, 11, 11, 15, 16][g];
  // a single-edged blade, the edge on -u curving to the point, the back straight (a spur on the back from good)
  const pts = [[3.5, hv], [4, hv + len * 0.6], [1, hv + len], [-w * 0.6, hv + len * 0.82], [-w, hv + len * 0.5], [-w * 0.75, hv + len * 0.15], [-3.5, hv]];
  if (g >= 2) pts.splice(1, 0, [4, hv + len * 0.3], [11, hv + len * 0.26], [4, hv + len * 0.4]);
  if (g === 4) pts.splice(1, 0, [7, hv + 6], [4, hv + 9]);
  const corner = new Set([pts.findIndex((p) => p[1] === hv + len), ...(g >= 2 ? [pts.findIndex((p) => p[0] === 11)] : [])]);
  const outPts = pts.map(([u, v]) => [-u, v]); // (p25-gear: mirrored, the edge outward)
  out.push(L(outPts, c, { wide: true, shadow: 2.4, name: 'head', corners: corner, decor: `<rect x="0.6" y="${hv - 10}" width="30" height="${len + 20}" fill="${shade(c, 0.55)}" opacity="0.3"/>` }));
  if (g === 0) out.push(wrapLayer(hv + 2, 4, 4.2, CORD, { turn: 2.6, shadow: 1.2, name: 'lash' }));
  else out.push(L(rrect(0, hv - 2, 10, 10, 3), g >= 3 ? MATS.gold.c : shade(c, 0.9), { wide: true, shadow: 1.4, name: 'collar' }));
  return { head: out, hv: hv - 6, tip: hv + len, anchor: { line: [[w, hv + len * 0.2], [1, hv + len]], point: [w * 0.7, hv + len * 0.55] } };
}
function scythe(s) {
  const g = s.grade, m = s.material, c = MATS[m].c, out = [];
  // the Granny's: the blade leaves the snath's end and sweeps across the front (-u), curving back toward the body
  const hv = 79, reach = [70, 132, 146, 140, 150][g], wd = [9, 11, 12, 13, 14][g];
  // (the Granny's blade, in her snath's frame: it bows forward and its point comes back level, 14 in front of the snath's end)
  const tipV = hv + 14 * reach / 142;
  const back = qcurve([0, hv + 4], [-reach * 0.5, hv + 38], [-reach, tipV], 12);
  const edge = qcurve([-reach, tipV], [-reach * 0.52, hv + 38 - wd * 2.2], [-2, hv - wd + 4], 12);
  const pts = cw(back.concat(edge));
  out.push(L(pts, c, { wide: true, shadow: 2.6, name: 'head', smooth: true, corners: new Set([back.length - 1]), decor: g === 3 ? `<path d="M 0 ${f(hv + 2)} Q ${f(-reach * 0.5)} ${f(hv + 27)} ${f(-reach + 6)} ${f(hv - 2)}" fill="none" stroke="${shade(c, 0.55)}" stroke-width="3" opacity="0.45"/>` : '' }));
  if (g === 4) out.push(L(cw([[3, hv - 2], [14, hv + 6], [4, hv + 8]]), c, { wide: true, shadow: 1.2, smooth: false }));
  out.push(L(rrect(0, hv + 3, 12, 12, 3.5), g === 0 ? CORD : '#5B6270', { wide: g !== 0, shadow: 1.6, name: 'collar' })); // the Granny's dark ring at the blade's foot
  // the snath's nibs (handles) are the fists' own; a crude pole sickle is lashed on
  return { head: out, hv: hv - 3, tip: hv + 12, anchor: { line: [[-reach + 4, hv - 2], [-6, hv + wd - 2]], point: back[6] }, sweep: true };
}

// ---------------------------------------------------------------- the whole polearm
const LENS = { spear: [-100, 0], javelin: [-92, 0], harpoon: [-104, 0], trident: [-100, 0], pitchfork: [-96, 0], halberd: [-46, 0], glaive: [-46, 0], scythe: [-44, 0] };
export function polearmModel(spec) {
  const s = normalSpec(spec), F = FAMILIES[s.family], H = { spear, javelin, harpoon, trident, pitchfork, halberd, glaive, scythe }[s.family](s);
  const shaftC = s.shaft === 'black' ? '#3E3746' : HAFTS[s.shaft] || HAFTS.oak, thin = F.thin || H.thin, w = thin ? 3.2 : F.two ? 4.2 : 3.4;
  const back = LENS[s.family][0], out = [];
  // the shaft: ends inside the head's socket, or whittled to the point (a sharpened stick)
  let shaft;
  if (H.point) { // the shaft itself, tapering evenly from H.hv to a blunt-tipped point at H.tip (one outline)
    const v1 = H.tip, v0 = H.hv, n = 16; shaft = tube(Array.from({ length: n }, (_, i) => [0, lerp(back, v1 - 1.2, i / (n - 1))]), (t) => { const v = lerp(back, v1 - 1.2, t); return v < v0 ? w : lerp(w, 1.1, Math.pow((v - v0) / (v1 - 1.2 - v0), 0.85)); }, 1); }
  else shaft = tube([[0, back], [0, H.hv + 4]], w, 1, 3);
  let decor = grain(back + 6, (H.hv || 40) - 6, w * 0.7, shaftC, s.seed);
  if (s.shaft === 'green') decor += [back + 20, back + 52, 10].map((v) => `<ellipse cx="0.5" cy="${f(v)}" rx="1.2" ry="2" fill="${shade(shaftC, 0.5)}" opacity="0.7"/>`).join('');
  if (H.point) decor += `<path d="M -6 ${f(H.tip - 9)} L 6 ${f(H.tip - 11)} L 6 ${f(H.tip + 2)} L -6 ${f(H.tip + 2)} Z" fill="#3A2A22" opacity="0.5"/>`; // the fire-charred tip
  if (s.deco.includes('paint')) decor += [0, 10, 20].map((d) => `<rect x="-8" y="${f(H.hv - 40 + d)}" width="16" height="5.5" fill="#B8473A" opacity="0.92"/>`).join('');
  out.push(L(shaft, shaftC, { shadow: 0, name: 'shaft', mass: H.branch ? 'shaft' : undefined, corners: null, decor }));
  if (H.branch) out[0].mass = 'shaft';
  if (F.two && s.family !== 'scythe' && s.grade >= 3) out.push(L(ring(0, back - 1, w + 1.6, w + 1.6, 16), MATS[s.material].c, { wide: true, shadow: 1.2 })); // a butt cap
  if (s.family === 'scythe') for (const v of [back + 12]) out.push(L(rrect(0, v, 2 * w + 4, 6, 2.5), shade(shaftC, 0.75), { shadow: 1.2 }));
  // the Harpooner's rope, tied on just in front of the fist
  if (H.rope) out.push(L(tube(qcurve([1, 16], [-12, 22], [-22, 14], 7), 2, 1), '#D8C08A', { shadow: 1.4, name: 'rope' }), wrapLayer(16, 2, w, '#D8C08A', { turn: 2.6, shadow: 1, name: 'rope' }));
  out.push(...H.head);
  const M = { layers: out, s, H, two: !!F.two, hold: F.hold, anchor: H.anchor, w, back };
  return finish(M);
}
function finish(M) {
  const s = M.s, out = M.layers, heads = out.filter((l) => l.name === 'head'), head = heads[heads.length - 1], cloth = CLOTH[s.cloth];
  if (s.deco.includes('wrap')) out.splice(1, 0, gripLayer(-14, 14, M.w, LEATHER));
  if (s.deco.includes('bands')) out.splice(1, 0, ...[-64, -40, 24].map((v) => L(rrect(0, v, M.w * 2 + 3, 6, 2), shade(MATS.iron.c, 0.8), { shadow: 1.6, name: 'band' })));
  const hv = M.H.hv;
  if (s.deco.includes('tassel')) { // a tuft of horsehair tied under the head, hanging back along the shaft
    const base = hv - 6; out.push(L(cw([[-4, base], [4, base], [9, base - 10], [7, base - 22], [2, base - 17], [0, base - 25], [-2, base - 17], [-7, base - 22], [-9, base - 10]]), cloth, { shadow: 2, name: 'tassel', decor: [-3, 3].map((u) => `<path d="M ${f(u)} ${f(base - 4)} L ${f(u * 1.6)} ${f(base - 18)}" stroke="${shade(cloth, 0.62)}" stroke-width="1.6" opacity="0.6" fill="none"/>`).join('') }));
    out.push(L(rrect(0, base - 1, 10, 5, 2), '#E2AE3E', { wide: true, shadow: 1.2, name: 'tie' })); }
  if (s.deco.includes('pennant')) { // tied under the head, trailing back along the shaft (it would stream back as they run)
    const v0 = hv - 8; out.splice(1, 0, L(cw([[1, v0], [1, v0 - 26], [14, v0 - 30], [8, v0 - 20], [15, v0 - 10]]), cloth, { shadow: 1.6, name: 'pennant', smooth: false, decor: `<rect x="1" y="${f(v0 - 30)}" width="20" height="4" fill="${shade(cloth, 0.7)}" opacity="0.5"/>` }));
    out.push(wrapLayer(v0 - 1, 2, M.w, shade(cloth, 0.8), { turn: 2.2, shadow: 1, name: 'tie' })); }
  if (s.condition === 'chipped' && head) { const b = bbox(head.pts); head.pts = bite(head.pts, [[b[0] + 1, lerp(b[1], b[3], 0.42), 3.4, 5], [b[2] - 1, lerp(b[1], b[3], 0.68), 3, 4.5]]); head.corners = null; }
  if (s.condition === 'cracked' && head) { const b = bbox(head.pts), u = (b[0] + b[2]) / 2; head.decor = (head.decor || '') + crackDecor([[u + 1, b[1] + 6], [u - 1.5, lerp(b[1], b[3], 0.4)], [u + 2, lerp(b[1], b[3], 0.62)]], INK, 2.2); head.pts = bite(head.pts, [[b[0] + 1, lerp(b[1], b[3], 0.5), 2.6, 3.6]]); head.corners = null; }
  if (s.condition === 'bent') { const b = bbox(out.filter((l) => l.name === 'head' || l.name === 'socket' || l.name === 'collar').flatMap((l) => l.pts)), pv = b[1], a = 16 * Math.PI / 180;
    for (const l of out) if (['head', 'socket', 'collar', 'wings', 'binding', 'neck', 'lash', 'tassel'].includes(l.name) || (l.pts && bbox(l.pts)[1] >= pv - 1 && l.name !== 'shaft')) l.pts = l.pts.map(([u, v]) => v < pv ? [u, v] : [u * Math.cos(a) - (v - pv) * Math.sin(a), pv + u * Math.sin(a) + (v - pv) * Math.cos(a)]);
    M.anchor = { line: M.anchor.line.map(([u, v]) => v < pv ? [u, v] : [u * Math.cos(a) - (v - pv) * Math.sin(a), pv + u * Math.sin(a) + (v - pv) * Math.cos(a)]), point: ((p) => p[1] < pv ? p : [p[0] * Math.cos(a) - (p[1] - pv) * Math.sin(a), pv + p[0] * Math.sin(a) + (p[1] - pv) * Math.cos(a)])(M.anchor.point) }; }
  if (s.condition === 'broken' && head) { // the point snapped off on a jagged line
    const b = bbox(head.pts), cut = lerp(b[1], b[3], 0.62);
    for (const l of heads) { if (bbox(l.pts)[1] > cut) { l.pts = []; continue; } l.pts = breakAt(resample(l.pts, 1.6), cut, s.seed, 2.6); l.corners = null; l.smooth = true; }
    M.layers = out.filter((l) => !l.pts || l.pts.length);
    M.anchor = { line: [M.anchor.line[0], [M.anchor.line[1][0], Math.min(M.anchor.line[1][1], cut)]], point: M.anchor.point };
  }
  return M;
}

// ---------------------------------------------------------------- holding it, alone, the effect anchor
function placeIn(info, M) {
  let W, fists = [0];
  if (M.hold === 'scythe') { W = twoHand(info, 19.5); fists = [0, 28]; }
  else if (M.two) { W = twoHand(info, 20); fists = [0, 28]; }
  else {
    // one hand at the shoulder's outer edge; the fork turned in toward the middle (the Haymaker's "aimed more forwards
    // and centred", slid in towards the middle)
    W = poleHand(info, M.hold === 'fork' ? 18 : 5);
    if (M.hold === 'fork') W.x -= 22 * info.k * info.sc;
  }
  const fit = fitInBox(W, allPts(M.layers));
  return { W: fit.W, fists: fists.map((v) => v + fit.fistShift) };
}
export function heldSvg(fig, spec) {
  const M = polearmModel(spec);
  return wieldInto(fig || folkSvg({}), (pen, info) => {
    const { W, fists } = placeIn(info, M);
    paintWeapon(pen, M.layers, W);
    for (const v of fists) paintFist(pen, W, { x: 0, y: v, a: 0, s: 1, m: 1 }, info.k);
    return { two: M.two, note: `${describe(spec)} (round 25, lane r25-heavy)` };
  }, 'pw');
}
export function polearmSvg(spec) {
  const M = polearmModel(spec);
  return aloneSvg((pen) => {
    paintWeapon(pen, M.layers, aloneFrame(allPts(M.layers)));
  }, describe(spec));
}
export function fxAnchor(spec, build = {}) {
  const M = polearmModel(spec), info = figureInfo(folkSvg(typeof build === 'string' ? { body: build } : build)), { W } = placeIn(info, M);
  const r = (p) => mapPt(W, p).map((v) => Math.round(v * 10) / 10);
  return { line: M.anchor.line.map(r), point: r(M.anchor.point) };
}
export const alone = polearmSvg, wield = heldSvg;
