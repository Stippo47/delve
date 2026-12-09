// Blunt weapons (round 25, lane r25-heavy: a redo of round 24's lane a24-blunt). The designer, on round 24's art:
// "go back through everything and do it right ... Compare to already approved work." And for the unit creator's base
// weapons: "stick, wooden club, slingshot, amber wand (simple weak sparks), and rock (lobbed attack)" with material
// levels; the stick and club lines are the ones to make excellent.
//
// A generator: bluntSvg(spec) draws one weapon alone (a 220 box, at the size it is held); bluntHeld(folkSvg, spec)
// puts it in a plain person's hands (js/folk.js), as the approved heroes hold the same kind of thing (js/gear-kit-heavy.js
// HOLDS: the Bearskin's club, the Tower's mace, the Berserker's flail, the Warhelm's hammer, the Chef's pan; two hands:
// the Granny's hold). fxAnchor(spec, build) says where an animated effect attaches (the casters lane draws effects:
// nothing is baked in here). Drawn with the kit's paint: one soft top-left-lit fill, a darker right side, contact shadows;
// marks are flat paint; no outline in the file (js/parts.js grows the game's ink round it).
//
// spec: { family, grade (0-4 or crude|plain|good|fine|master), material, haft, condition, decor: [], seed }
//   family    stick | club | mace | star | flail | hammer | maul | pan
//   material  what the striking part is made of; on the wooden families (stick, club) wood kinds are the whole piece and
//             the others change how it is made: bone (a long bone, knuckled ends), stone (a knapped stone set in the
//             split end and lashed), copper or iron (a cast or forged cap over the end, riveted)
//   condition sound | chipped | cracked | broken | rusted
//   decor     any of wrap (a leather grip), bands, studs, spikes, paint
import {
  INK, lerp, clamp, rnd, shade, light, mix, cw, symm, ring, tube, rrect, bump, resample, bbox, qcurve, frame, mapPt,
  MATS, HAFTS, CORD, LEATHER, RUST, gradeIx, GRADE_NAMES, CONDITIONS as COND_NAMES, paintWeapon, paintFist, wieldInto, aloneSvg, aloneFrame,
  oneHand, twoHand, figureInfo, fitInBox, allPts, folkSvg, grain, wrapLayer, gripLayer, rustDecor, crackDecor, bite, compose, breakAt,
} from './gear-kit-heavy.js';

const f = (v) => String(Math.round(v * 100) / 100);
const isWood = (m) => MATS[m] && MATS[m].kind === 'wood';
const isMetal = (m) => MATS[m] && (MATS[m].kind === 'forged' || MATS[m].kind === 'cast');
const matC = (m) => (MATS[m] || MATS.iron).c;

// ---------------------------------------------------------------- the families
// grades: each step a new outline seen from above. mats: the materials that family is made in. hold: HOLDS key.
export const FAMILIES = {
  stick: { name: 'Stick', hold: 'stick', mats: ['green', 'wood', 'oak', 'bone', 'copper', 'iron'], mat: 'wood',
    grades: ['Crooked branch', 'Stick', 'Knobstick', 'Shillelagh', 'Knobkerrie'] },
  club: { name: 'Club', hold: 'club', mats: ['green', 'wood', 'oak', 'bone', 'stone', 'copper', 'iron'], mat: 'wood',
    grades: ['Tree branch', 'Carved club', 'Root club', 'War club', 'Ringed war club'] },
  mace: { name: 'Mace', hold: 'mace', mats: ['stone', 'bronze', 'iron', 'steel', 'black', 'gold'], mat: 'steel',
    grades: ['Lump mace', 'Ball mace', 'Knobbed mace', 'Flanged mace', 'Winged mace'] },
  star: { name: 'Morning star', hold: 'mace', mats: ['wood', 'bronze', 'iron', 'steel', 'black'], mat: 'steel',
    grades: ['Nail bat', 'Spiked ball', 'Morning star', 'Crowned star', 'Great star'] },
  flail: { name: 'Flail', hold: 'flail', mats: ['wood', 'bronze', 'iron', 'steel', 'black'], mat: 'steel',
    grades: ['Grain flail', 'Ball flail', 'Spiked flail', 'War flail', 'Twin flail'] },
  hammer: { name: 'War hammer', hold: 'hammer', mats: ['wood', 'stone', 'bronze', 'iron', 'steel', 'black'], mat: 'steel',
    grades: ['Mallet', "Smith's hammer", 'War hammer', 'Bearded hammer', 'Lucerne hammer'] },
  maul: { name: 'Maul', hold: 'two', two: true, mats: ['wood', 'stone', 'iron', 'steel', 'black'], mat: 'iron',
    grades: ['Beetle', 'Sledgehammer', 'Maul', 'Great hammer', 'War maul'] },
  pan: { name: 'Frying pan', hold: 'pan', mats: ['copper', 'iron', 'black'], mat: 'black', grades: ['Skillet', 'Frying pan', 'Cast pan'] },
};
export const DECOR = { wrap: 'Leather grip', bands: 'Iron bands', studs: 'Studs', spikes: 'Spikes', paint: 'Painted bands' };
export const CONDITIONS = { sound: COND_NAMES.sound, chipped: 'Chipped', cracked: 'Cracked', broken: 'Broken', rusted: 'Rusted' };
export const BLUNT_DEFAULT = { family: 'club', grade: 1, material: null, haft: null, condition: 'sound', decor: [], seed: 1 };
export function bluntNormal(spec = {}) {
  const s = { ...BLUNT_DEFAULT, ...spec }, F = FAMILIES[s.family] ? s : { ...s, family: 'club' }, Fm = FAMILIES[F.family];
  F.grade = clamp(gradeIx(F.grade), 0, Fm.grades.length - 1);
  if (!Fm.mats.includes(F.material)) F.material = Fm.mat;
  if (!HAFTS[F.haft]) F.haft = F.material === 'green' ? 'green' : F.material === 'oak' ? 'oak' : F.family === 'pan' ? 'dark' : 'oak';
  if (!CONDITIONS[F.condition]) F.condition = 'sound';
  F.decor = (Array.isArray(F.decor) ? F.decor : [F.decor]).filter((d) => DECOR[d]);
  F.seed = +F.seed || 1;
  return F;
}
export const bluntKey = (spec) => { const s = bluntNormal(spec); return [s.family, s.grade, s.material, s.haft, s.condition, s.decor.join('+'), s.seed].join('.'); };
export function bluntName(spec) {
  const s = bluntNormal(spec), F = FAMILIES[s.family], base = F.grades[s.grade];
  const mat = s.material === F.mat ? '' : (MATS[s.material].name.toLowerCase() + ' ');
  return `${s.condition !== 'sound' ? CONDITIONS[s.condition] + ' ' : ''}${mat}${s.condition !== 'sound' || mat ? base.toLowerCase() : base}${s.decor.length ? ' with ' + s.decor.map((d) => DECOR[d].toLowerCase()).join(', ') : ''}`.replace(/^./, (c) => c.toUpperCase());
}
export const bluntCatalogue = () => Object.entries(FAMILIES).flatMap(([family, F]) => F.grades.map((name, grade) => ({ family, grade, name, two: !!F.two })));

// ---------------------------------------------------------------- helpers in the weapon's frame (fist at 0,0, head +y)
const L = (pts, color, o = {}) => ({ pts, color, ...o });
const metal = (m) => ({ wide: true, color: matC(m) });
const dot = (u, v, r, c, op = 0.6) => `<circle cx="${f(u)}" cy="${f(v)}" r="${f(r)}" fill="${c}" opacity="${op}"/>`;
const line = (pts, c, w, op = 0.5) => `<path d="M ${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
// a wooden piece along the haft: profile w(v) from v0 to v1 (the round end at v1), optional lumps
function woodBody(v0, v1, W, o = {}) {
  const n = Math.max(12, Math.round((v1 - v0) / 3)), cap = o.cap ?? 1;
  v1 -= W(v1) * cap * 0.85; v0 += W(v0) * cap * 0.85; // (the round ends reach v0 and v1, not past them)
  const spine = Array.from({ length: n }, (_, i) => { const v = lerp(v0, v1, i / (n - 1)); return [o.bend ? o.bend(v) : 0, v]; });
  let pts = tube(spine, (t) => W(lerp(v0, v1, t)), o.cap ?? 1);
  if (o.lumps) { const R = rnd(o.seed || 1), ls = Array.from({ length: o.lumps }, () => [R(), (R() - 0.35) * (o.lh || 1.6), 0.015 + R() * 0.02]); pts = bump(resample(pts, 1.6), (i, nn) => ls.reduce((a, [c, h, w]) => { let d = Math.abs(i / nn - c); d = Math.min(d, 1 - d); return a + h * Math.exp(-(d * d) / (2 * w * w)); }, 0)); }
  return pts;
}
// bark: short flat dashes along the length (green wood); knots: a dark ring with a darker eye (the Bearskin's)
const barkDecor = (v0, v1, w, color, seed = 2) => { const R = rnd(seed), out = []; for (let v = v0 + 4; v < v1 - 3; v += 5 + R() * 4) { const u = (R() - 0.5) * w * 1.3; out.push(line([[u, v], [u + (R() - 0.5) * 1.5, v + 3 + R() * 3]], shade(color, 0.55), 1.3, 0.4)); v += 3; } return out.join(''); };
const knot = (u, v, rx, ry, color) => `<ellipse cx="${f(u)}" cy="${f(v)}" rx="${f(rx)}" ry="${f(ry)}" fill="${shade(color, 0.7)}" opacity="0.8"/><ellipse cx="${f(u)}" cy="${f(v)}" rx="${f(rx * 0.45)}" ry="${f(ry * 0.45)}" fill="${shade(color, 0.45)}"/>`;
// a domed rivet or stud: one small round shape of its metal
const stud = (u, v, r, m) => L(ring(u, v, r, r, 14), matC(m), { wide: true, shadow: 1.6, name: 'stud' });
// cord lashing: a band of turns across the piece at v (width w each side), one shape with its turns painted on
const lash = (v, w, turns = 3, color = CORD) => wrapLayer(v, turns, w, color, { turn: 2.8, shadow: 1.6 });

// ---------------------------------------------------------------- stick
function stick(s) {
  const g = s.grade, m = s.material, R = rnd(s.seed), bone = m === 'bone', wood = bone ? MATS.bone.c : isWood(m) ? matC(m) : HAFTS.oak;
  const out = [], tip = g === 0 ? 84 : g === 1 ? 86 : g === 2 ? 78 : g === 3 ? 74 : 76;
  const w0 = g === 3 ? 4.9 : g === 4 ? 4.4 : g === 0 ? 4.6 : 4.4, w1 = g === 0 ? 3.4 : g === 3 ? 4.2 : 3.7;
  const bend = g === 0 ? (v) => Math.sin(v / 19 + s.seed) * 2.2 + (v > 40 ? (v - 40) * 0.05 : 0) : null;
  const W = (v) => lerp(w0, w1, clamp((v + 22) / (tip + 22), 0, 1));
  const shaft = woodBody(-24, tip, W, { bend, lumps: g === 0 ? 5 : g === 3 ? 9 : 0, lh: g === 3 ? 1.3 : 1.1, seed: s.seed + 4 });
  const end = [bend ? bend(tip) : 0, tip];
  // stubs where twigs were cut off (the crooked branch, the shillelagh): one mass with the stick
  if (g === 0 || g === 3) for (const [v, side, len] of g === 0 ? [[32, 1, 8], [60, -1, 6.5]] : [[22, -1, 4.5], [50, 1, 4]]) {
    const b = bend ? bend(v) : 0, a = side * 0.9;
    out.push(L(tube([[b, v], [b + side * len, v + len * 0.7]], (t) => lerp(2.6, 2.0, t), 1, 4), wood, { mass: 'wood', shadow: 0 }));
  }
  let knob = null;
  if (g === 2) knob = ring(end[0], tip + 2, 7.4, 7.4, 24);
  if (g === 3) knob = bump(ring(end[0], tip + 3, 10, 9.4, 30), (i, n) => 1.1 * Math.sin(i / n * Math.PI * 2 * 5 + s.seed) + 0.6 * Math.sin(i / n * Math.PI * 2 * 3));
  if (g === 4) knob = ring(0, tip + 6, 11.5, 11.5, 30);
  if (bone && knob) { const c = knob.reduce((a, p) => [a[0] + p[0] / knob.length, a[1] + p[1] / knob.length], [0, 0]), r = (bbox(knob)[2] - bbox(knob)[0]) / 2; knob = null; out.push(L(ring(c[0] - r * 0.45, c[1], r * 0.68, r * 0.78, 22), wood, { mass: 'wood', shadow: 0 }), L(ring(c[0] + r * 0.45, c[1] + 1, r * 0.68, r * 0.78, 22), wood, { mass: 'wood', shadow: 0 })); }
  if (bone && !knob && g < 2) for (const side of [-1, 1]) out.push(L(ring(end[0] + side * 3.4, tip - 1, 4.6, 5.6, 18), wood, { mass: 'wood', shadow: 0 }));
  let decor = g === 0 || m === 'green' ? barkDecor(-20, tip, 3.4, wood, s.seed) : grain(-20, tip - 6, 3.4, wood, s.seed);
  if (g === 1) decor += knot(0.6, 44, 1.6, 2.6, wood);
  if (g === 0) decor += knot(0.4 + (bend ? bend(32) : 0), 32, 1.6, 2.4, wood) + knot(-0.4 + (bend ? bend(60) : 0), 60, 1.4, 2.2, wood);
  out.push(L(shaft, wood, { mass: 'wood', shadow: 0, decor, name: 'head' }));
  if (knob) out.push(L(knob, wood, { mass: 'wood', shadow: 0, name: 'head', decor: g === 3 ? knot(-2, tip + 1, 2.2, 1.8, wood) : '' }));
  if (g === 4 && !bone) out.push(L(ring(0, -24, 5.8, 5.8, 20), wood, { mass: 'wood', shadow: 0 }));
  // a metal-shod stick (copper, iron): a cast metal knob on the knobbed grades; a cap and a ring on the plain ones
  if (isMetal(m)) {
    if (knob) { const kl = out.find((l) => l.pts === knob); if (kl) { kl.color = matC(m); kl.wide = true; kl.mass = undefined; kl.shadow = 2.4; kl.decor = ''; } const b = bbox(knob); out.push(L(rrect(end[0], b[1] + 0.5, 10.5, 4.4, 1.8), matC(m), { wide: true, shadow: 1.6, name: 'ring' })); }
    else { out.push(L(tube([[end[0], tip - 12], [end[0], tip - w1 * 0.9]], (t) => lerp(w1 + 1.1, w1 + 0.7, t), 1, 4), matC(m), { wide: true, shadow: 1.8, name: 'cap' })); out.push(L(rrect(end[0], tip - 21, (w1 + 1.2) * 2, 3.6, 1.4), matC(m), { wide: true, shadow: 1.4 })); }
  }
  const kb = knob ? bbox(knob) : null;
  return { layers: out, grips: [0], reach: kb ? kb[3] : tip + 3, anchor: { line: [[end[0], tip - 22], [end[0], kb ? kb[3] : tip + 2]], point: kb ? [(kb[0] + kb[2]) / 2, (kb[1] + kb[3]) / 2] : [end[0], tip - 6] }, headPts: knob || shaft, woodC: wood, tip };
}

// ---------------------------------------------------------------- club
// profiles: [v, half-width] along the club; the end is rounded
const CLUB_PROF = { // (the war clubs' collar is a ring in the outline at v 20)
  0: [[-22, 5.6], [0, 5.4], [20, 6.8], [40, 9.2], [58, 11.6], [70, 12]],
  1: [[-20, 5.2], [0, 5.3], [14, 6.2], [30, 10], [48, 14], [62, 15.4], [72, 14.6]],
  3: [[-20, 5.4], [0, 5.4], [12, 5.8], [15, 9.2], [21, 9.2], [24, 6.2], [34, 11], [52, 17.6], [66, 19.2], [80, 17]],
  4: [[-20, 5.4], [0, 5.4], [12, 5.8], [15, 9.2], [21, 9.2], [24, 6.4], [34, 12], [52, 17.6], [66, 18.4], [80, 16.4]],
};
// the Bearskin's root club (art/heroes/r12/bearskin.svg, c12_s3): its outline's own points
const BEARSKIN_HEAD = [[-6, 8], [-8, 22], [-15, 34], [-13, 45], [-20, 56], [-17, 69], [-6, 78], [7, 77], [18, 67], [16, 54], [20, 44], [13, 32], [8, 20], [6, 8]];
function club(s) {
  const g = s.grade, m = s.material, R = rnd(s.seed), out = [];
  const bone = m === 'bone', stone = m === 'stone', wood = bone ? MATS.bone.c : isWood(m) ? matC(m) : MATS.wood.c;
  const haftC = bone ? MATS.bone.c : g === 2 ? shade(wood, 0.72) : wood;
  let head, tip, decor = '';
  const prof = (P) => (v) => { for (let i = 1; i < P.length; i++) if (v <= P[i][0]) return lerp(P[i - 1][1], P[i][1], (v - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[P.length - 1][1]; };
  if (g === 2 && !bone) {
    // the approved Bearskin club: a dark grip, the gnarled head, a knot stub, a dark band over the join
    out.push(L(rrect(0, -1, 11, 34, 4), haftC, { mass: 'grip', shadow: 0, decor: grain(-16, 14, 3, haftC, s.seed) }));
    out.push(L(ring(22.5, 43, 7.2, 6.2, 16), wood, { mass: 'wood', shadow: 0 })); // the cut branch stub (c12_s2)
    head = cw(BEARSKIN_HEAD.map(([u, v]) => [u, v])); tip = 78;
    decor = line([[5, 22], [8, 36], [9, 50], [6, 66]], shade(wood, 0.6), 2.4, 0.45) + knot(-3, 54, 7, 5.5, wood) + knot(8, 38, 4.6, 3.6, wood);
    out.push(L(head, wood, { mass: 'wood', shadow: 2, decor, name: 'head', smooth: true }));
    out.push(L(rrect(0, 11, 14, 9, 3), shade(wood, 0.5), { shadow: 1, name: 'band' }));
  } else {
    const P = CLUB_PROF[g] || CLUB_PROF[1]; tip = P[P.length - 1][0];
    head = woodBody(-22, tip, prof(P), { lumps: g === 0 ? 9 : 0, lh: 2.4, seed: s.seed + 1, cap: 0.95 });
    if (g === 4) { // carved rings: the head bulges in three lobes with a groove between each
      head = bump(resample(head, 1.2), (i, n, p) => p[1] > 30 && p[1] < tip - 4 ? 2.6 * Math.cos((p[1] - 34) / 14 * Math.PI) - 0.8 : 0);
    }
    if (g === 0) for (const [v, side, len] of [[30, -1, 8], [52, 1, 7]]) out.push(L(tube([[side * prof(P)(v) * 0.7, v], [side * (prof(P)(v) + len), v + len * 0.5]], (t) => lerp(3.2, 2.4, t), 1, 4), wood, { mass: 'wood', shadow: 0 }));
    decor = g === 0 || m === 'green' ? barkDecor(-18, tip, 8, wood, s.seed) : grain(-18, tip - 8, g === 1 ? 6 : 8, wood, s.seed);
    if (g === 1) decor += knot(5, 50, 2.6, 3.8, wood);
    if (g === 0) decor += knot(-3, 44, 2.4, 3.4, wood) + knot(4, 22, 1.8, 2.6, wood);
    // the grooves between the carved rings: flat darker bands, bowed as they wrap round the head
    if (g === 4) decor = grain(-18, 24, 3.5, wood, s.seed) + [41, 55, 69].map((v) => `<path d="M -22 ${f(v - 4)} Q 0 ${f(v + 1)} 22 ${f(v - 4)} L 22 ${f(v - 1)} Q 0 ${f(v + 4)} -22 ${f(v - 1)} Z" fill="${shade(wood, 0.6)}" opacity="0.55"/>`).join('');
    if (g >= 3) decor += `<rect x="-12" y="14.6" width="24" height="7" fill="${shade(wood, 0.66)}" opacity="0.8"/>`; // the carved collar, a shade darker
    out.push(L(head, wood, { mass: 'wood', shadow: 0, decor, name: 'head' }));
    if (g >= 3) out.push(L(ring(0, -22, 9.6, 8.6, 22), wood, { mass: 'wood', shadow: 0 })); // a pommel knob
    if (g === 4) out.push(L(ring(0, tip + 2.5, 5, 4.4, 16), wood, { mass: 'wood', shadow: 0 })); // the crown knob
  }
  let hb = bbox(head);
  // bone: a great thighbone (the knuckled end replaces the head's round end)
  if (bone) { out.length = 0; const sh = woodBody(-22, 58, (v) => lerp(5.6, 7.2, clamp((v + 22) / 80, 0, 1)), { cap: 0.6 }); out.push(L(sh, wood, { mass: 'wood', shadow: 0, name: 'head' }));
    for (const sd of [-1, 1]) out.push(L(ring(sd * 7.4, 66 + (sd > 0 ? 1.5 : 0), 9.4, 10.5, 22), wood, { mass: 'wood', shadow: 0, name: 'head' }));
    out.push(L(ring(0, -24, 8.2, 6, 18), wood, { mass: 'wood', shadow: 0 }));
    head = sh; hb = [-17, 0, 17, 77]; tip = 76;
  }
  // stone: the head end split round a knapped stone, lashed below it
  if (stone) { const v = tip - 8, st = bump(ring(0, v + 4, 14, 12.5, 11), (i) => [0.8, -1.2, 1.4, -0.4, 1, -1.4, 0.6, -0.8, 1.2, -1, 0.4][i % 11]); out.push(L(st, MATS.stone.c, { shadow: 3, smooth: false, name: 'stone', decor: `<path d="M -16 ${f(v + 6)} L -4 ${f(v + 2)} L 6 ${f(v + 9)} L 16 ${f(v + 5)} L 16 ${f(v + 20)} L -16 ${f(v + 20)} Z" fill="${shade(MATS.stone.c, 0.82)}" opacity="0.8"/>` })); out.push(lash(v - 12, 11, 3)); hb = [-15, 0, 15, v + 17]; tip = v + 16; }
  // copper and iron: a cap over the end, riveted (cast copper is rounder and thicker; forged iron thinner and true)
  if (isMetal(m)) { // a cast or forged cap over the head's end: the head's own outline there, a little proud of it, a rim
    const cast = MATS[m].kind === 'cast', v0 = hb[3] - (cast ? 20 : 17), hp = resample(head, 1.5);
    let cap = hp.filter((p) => p[1] >= v0); cap = bump(cw(cap), () => (cast ? 1.6 : 1.2));
    out.push(L(cap, matC(m), { wide: true, shadow: 2.4, name: 'cap' }));
    const wv = halfWidthAt(head, v0 + 1);
    out.push(L(rrect(0, v0 + 1, wv * 2 + (cast ? 5 : 4), cast ? 5 : 4, 2), shade(matC(m), 0.9), { wide: true, shadow: 1.6, name: 'rim' }));
    for (const sd of [-1, 1]) out.push(stud(sd * wv * 0.45, v0 + 8, cast ? 2.6 : 2.2, m)); }
  return { layers: out, grips: [0], reach: hb[3], anchor: { line: [[0, Math.max(26, tip - 40)], [0, hb[3]]], point: [0, (Math.max(26, tip - 40) + hb[3]) / 2] }, headPts: head, woodC: wood, tip };
}

// ---------------------------------------------------------------- mace
const TOWER_HEAD = [[0, 25], [10.6, 28.9], [9.5, 32.3], [25.8, 45.2], [15.1, 65.3], [11.2, 66.4], [0, 72]];
function maceHead(s) {
  const g = s.grade, m = s.material, c = matC(m), stone = m === 'stone', cast = MATS[m].kind === 'cast', out = [];
  let head, collar = null, knob = null, decor = '', cy = 50, top; // (sized to the Tower's mace: its head 51 wide)
  if (g === 0 || stone) {
    const R = rnd(s.seed + 7), n = stone ? 9 : 18;
    head = bump(ring(0, cy, 18, 17, n), (i) => (R() - 0.4) * (stone ? 3 : 2));
    top = cy + 18;
  } else if (g === 1) { head = ring(0, cy, 18, 18, 36); collar = rrect(0, 31, 14, 7, 2.4); top = cy + 18; }
  else if (g === 2) { head = ring(0, cy, 18.5, 18.5, 84, (a) => 1 + 0.13 * Math.max(0, Math.cos(a * 6))); collar = rrect(0, 29, 15, 7, 2.4); knob = ring(0, cy + 21, 4.6, 4.6, 14); top = cy + 25; }
  else if (g === 3) { head = symm(TOWER_HEAD.slice(1, -1).concat([[0.01, 72]]).reverse().reverse()); head = cw([[0, 25], ...TOWER_HEAD.slice(1, -1), [0, 72], ...TOWER_HEAD.slice(1, -1).reverse().map(([u, v]) => [-u, v])]); collar = rrect(0, 23, 15, 8, 3); knob = ring(0, 73.5, 4.5, 4.5, 14); top = 78;
    decor = [-1, 1].map((sd) => `<path d="M ${f(sd * 9)} 28.4 C ${f(sd * 14)} 37.3 ${f(sd * 15.1)} 59.7 ${f(sd * 9)} 68.7 C ${f(sd * 10.1)} 59.7 ${f(sd * 10.6)} 37.3 ${f(sd * 9)} 28.4 Z" fill="${shade(c, 0.45)}" opacity="0.5"/>`).join(''); }
  else { // winged: six swept flanges (three a side) and a crown spike
    const half = [[0, 24], [9, 27], [8, 30], [25, 36], [12, 41], [29, 50], [13, 55], [25, 65], [10, 67], [6, 72], [3.4, 80], [0, 86]];
    head = cw([...half, ...half.slice(1, -1).reverse().map(([u, v]) => [-u, v])]); collar = rrect(0, 23, 15, 8, 3); top = 86;
    decor = [-1, 1].map((sd) => [[37, 41], [50, 54], [64, 66]].map(([a, b]) => `<path d="M ${f(sd * 9)} ${f(a - 4)} L ${f(sd * 22)} ${f(a + 1)} L ${f(sd * 10)} ${f(b)} Z" fill="${shade(c, 0.45)}" opacity="0.4"/>`).join('')).join('');
  }
  if (g === 4) for (const sd of [-1, 1]) out.push(L(rrect(sd * 3.4, 12, 3.4, 22, 1.2), shade(c, 0.8), { shadow: 1.2, name: 'langet' }));
  if (stone) out.push(lash(31, 6, 3));
  if (collar && !stone) out.push(L(collar, g >= 3 ? (m === 'gold' ? c : MATS.gold.c) : c, { wide: true, shadow: 1.6, name: 'collar' }));
  out.push(L(head, c, { wide: true, shadow: 3, name: 'head', decor, smooth: g === 4 || g === 3 ? false : !stone, corners: null }));
  if (knob) out.push(L(knob, c, { wide: true, shadow: 1.6 }));
  const hb = bbox(head);
  return { layers: out, headPts: head, top, hb };
}
function mace(s) {
  const g = s.grade, haftC = HAFTS[s.haft], out = [], H = maceHead(s);
  out.push(L(tube([[0, -38], [0, 34]], 4.5, 1, 3), haftC, { shadow: 0, name: 'haft', decor: grain(-34, 30, 3, haftC, s.seed) }));
  if (g >= 2) out.push(L(ring(0, -38, 6, 6, 18), g >= 3 ? MATS.gold.c : matC(s.material), { wide: true, shadow: 1.6, name: 'pommel' }));
  out.push(...H.layers);
  return { layers: out, grips: [0], reach: H.top, anchor: { line: [[H.hb[0], (H.hb[1] + H.hb[3]) / 2], [H.hb[2], (H.hb[1] + H.hb[3]) / 2]], point: [0, (H.hb[1] + H.hb[3]) / 2] }, headPts: H.headPts };
}

// ---------------------------------------------------------------- spiked heads (morning star, flail): the Berserker's
// cone spikes round the ball, each lit on one face (a darker half on the side away from the light), and the four-sided
// spike on the top face seen from straight above (four facets, lit top left)
function spikedBall(cx, cy, r, n, len, c, o = {}) {
  const out = [], sp = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (o.turn || 0), ca = Math.cos(a), sa = Math.sin(a), w = o.w || r * 0.38, rb = r * 0.82;
    const b0 = [cx + ca * rb - sa * w, cy + sa * rb + ca * w], b1 = [cx + ca * rb + sa * w, cy + sa * rb - ca * w], t = [cx + ca * (r + len), cy + sa * (r + len)];
    sp.push([b0, t, b1]);
  }
  for (const tri of sp) out.push(L(tri, c, { wide: true, shadow: 0, smooth: false, round: 2, name: 'spike', decor: `<path d="M ${f(tri[1][0])} ${f(tri[1][1])} L ${f(tri[2][0])} ${f(tri[2][1])} L ${f((tri[0][0] + tri[2][0]) / 2)} ${f((tri[0][1] + tri[2][1]) / 2)} Z" fill="${shade(c, 0.4)}" opacity="0.4"/>` }));
  out.push(L(ring(cx, cy, r, r, 30), c, { wide: true, shadow: 2.6, name: 'ball', decor: o.decor || '' }));
  if (o.top) { // the Berserker's four-sided spike on the top face: four flat facets, lit top left
    const k = r * 0.7, q = [[cx - k, cy], [cx, cy - k], [cx + k, cy], [cx, cy + k]], C = [cx, cy], steel = Math.abs(parseInt(c.slice(1, 3), 16) - 0xB5) < 12;
    const fac = [[q[0], q[1], '#F6F8FB'], [q[1], q[2], '#C3CAD4'], [q[3], q[0], '#A4ACB9'], [q[2], q[3], '#6C7484']];
    for (const [a, b, col] of fac) out.push({ pts: [a, b, C], fill: steel ? col : mix(col, c, 0.55), shadow: 0, smooth: false, side: false, catch: false }); }
  return out;
}
function star(s) {
  const g = s.grade, m = s.material, haftC = HAFTS[s.haft], out = [];
  if (g === 0) { // the nail bat: a wooden club head with nails driven through
    const P = CLUB_PROF[1], prof = (v) => { for (let i = 1; i < P.length; i++) if (v <= P[i][0]) return lerp(P[i - 1][1], P[i][1], (v - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[P.length - 1][1]; };
    const nails = [[34, -1], [44, 1], [52, -1], [60, 1], [66, -1]];
    for (const [v, sd] of nails) { const w = prof(v); out.push(L(tube([[sd * (w - 2), v], [sd * (w + 6), v + 2]], 1.2, 0.6, 3), MATS.iron.c, { wide: true, shadow: 0, name: 'spike' })); }
    out.push(L(woodBody(-22, 72, prof), MATS.wood.c, { shadow: 2, name: 'head', decor: grain(-18, 64, 6, MATS.wood.c, s.seed) + nails.map(([v, sd]) => dot(sd * (prof(v) - 3.4), v + 0.6, 1.4, '#4A4A56', 0.8)).join('') }));
    return { layers: out, grips: [0], reach: 74, anchor: { line: [[0, 30], [0, 72]], point: [0, 52] } };
  }
  const n = g === 1 ? 6 : g === 4 ? 8 : 6, r = g >= 4 ? 17.5 : 16.5, cy = 52, len = g >= 4 ? 12.5 : g === 1 ? 8 : 11; // the Berserker's: 16.5 ball, tips at 27.5
  out.push(L(tube([[0, -36], [0, cy - 8]], 4.6, 1, 3), haftC, { shadow: 0, name: 'haft', decor: grain(-32, 30, 3, haftC, s.seed) }));
  if (g >= 2) out.push(L(rrect(0, cy - r - 2, 13, 6, 2), matC(m), { wide: true, shadow: 1.6, name: 'collar' }));
  if (g >= 4) for (const sd of [-1, 1]) out.push(L(rrect(sd * 3.2, 14, 3, 24, 1.2), shade(matC(m), 0.8), { shadow: 1.2 }));
  if (g >= 4) out.push(L([[-4, -36], [0, -46], [4, -36]], matC(m), { wide: true, shadow: 0, smooth: false }));
  out.push(...spikedBall(0, cy, r, n, len, matC(m), { top: g >= 3, turn: Math.PI / n }));
  return { layers: out, grips: [0], reach: cy + r + len, anchor: { line: [[-r - len, cy], [r + len, cy]], point: [0, cy] } };
}

// ---------------------------------------------------------------- flail: handle, chain, head (the Berserker's)
function chain(v0, v1, c) { const out = []; const n = Math.max(2, Math.round((v1 - v0) / 5.5)); for (let i = 0; i < n; i++) { const v = lerp(v0, v1, (i + 0.5) / n), flat = i % 2 === 0; out.push(L(ring(0, v, flat ? 5.4 : 3.2, flat ? 3.8 : 5, 16), c, { wide: true, shadow: 1.2, name: 'chain', decor: `<ellipse cx="0" cy="${f(v)}" rx="${f(flat ? 2.6 : 1.1)}" ry="${f(flat ? 1.2 : 2.4)}" fill="${shade(c, 0.4)}" opacity="0.7"/>` })); } return out; }
function flail(s) {
  const g = s.grade, m = s.material, haftC = HAFTS[s.haft], out = [];
  out.push(L(tube([[0, -34], [0, 12]], 5, 1, 3), haftC, { shadow: 0, name: 'haft', decor: grain(-30, 10, 3.4, haftC, s.seed) }));
  if (g === 0) { // the grain flail: a short swingle tied to the handle's end by a leather thong
    // the swingle hangs from the thong at an angle, so the hinge shows: two pieces, not one long stick
    const a = 28 * Math.PI / 180, end = [-Math.sin(a) * 40, 22 + Math.cos(a) * 40];
    out.push(L(tube([[0, 10], [0, 16], [end[0] * 0.08, 22]], 1.8, 1, 5), LEATHER, { shadow: 1, name: 'thong' }));
    const sw = tube([[end[0] * 0.08, 22], end], (t) => lerp(5.4, 6.6, t), 1, 4); out.push(L(sw, MATS.wood.c, { shadow: 2, name: 'head' }));
    out.push(L(rrect(0, 10, 11, 5, 2), LEATHER, { shadow: 1.2 }));
    return { layers: out, grips: [0], reach: 66, anchor: { line: [[end[0] * 0.1, 24], end], point: [end[0] * 0.55, (22 + end[1]) / 2] } };
  }
  out.push(L(rrect(0, 11.5, 12, 5.4, 2), matC(m), { wide: true, shadow: 1.4, name: 'cap' }));
  if (g === 4) { // twin flail: two chains, two balls, spread
    const heads = [[-12, 48, -14], [13, 52, 14]], c = matC(m);
    for (const [u, v, a] of heads) { const cc = chain(14, v - 13, c).map((l) => ({ ...l, pts: l.pts.map(([x, y]) => { const t = (y - 14) / (v - 27); return [x + u * t, y]; }) })); out.push(...cc); }
    for (const [u, v] of heads) out.push(...spikedBall(u, v, 13, 6, 8, c, { top: false, turn: Math.PI / 6 }));
    return { layers: out, grips: [0], reach: 70, anchor: { line: [[-24, 50], [26, 54]], point: [0, 50] } };
  }
  const r = g === 1 ? 14 : 16.5, cy = 34 + r - 6;
  out.push(...chain(14, cy - r + 1, matC(m)));
  if (g === 1) out.push(L(ring(0, cy, r, r, 30), matC(m), { wide: true, shadow: 2.6, name: 'ball' }));
  else out.push(...spikedBall(0, cy, r, 6, g === 2 ? 9 : 11, matC(m), { top: g >= 3, turn: Math.PI / 6 }));
  return { layers: out, grips: [0], reach: cy + r + 8, anchor: { line: [[-r - 8, cy], [r + 8, cy]], point: [0, cy] } };
}

// ---------------------------------------------------------------- war hammer (the Warhelm's, into the right hand)
const WARHELM_HEAD = [[-9.2, 35.35], [23, 31.9], [29.9, 38.8], [29.9, 57.2], [23, 64.1], [-9.2, 60.65], [-31.05, 49.73], [-31.05, 46.27]];
function hammerHead(s, cy = 48, big = 1) {
  const g = s.grade, m = s.material, c = matC(m), out = [], stone = m === 'stone';
  let head, decor = '', top = cy + 16 * big, face = null;
  const S = (pts) => pts.map(([u, v]) => [u * big, cy + (v - 48) * big]);
  if (g === 0 || m === 'wood') { // a wooden mallet: a barrel across the haft
    head = S(rrect(0, 48, 52, 30, 11));
    if (m !== 'wood') { out.push(L(S(rrect(-23.5, 48, 5, 31, 1.6)), c, { wide: true, shadow: 1.2 })); }
    return { layers: [L(head, m === 'wood' || g === 0 ? MATS.wood.c : c, { shadow: 3, name: 'head', decor: '' }), ...out], headPts: head, top: cy + 15 * big, face: [[-26 * big, cy - 12 * big], [-26 * big, cy + 12 * big]] };
  }
  if (stone) { head = S(bump(rrect(0, 48, 50, 26, 6, 3), (i) => [1, -0.8, 1.2, -1, 0.6, -0.4][i % 6])); out.push(L(head, c, { shadow: 3, name: 'head', smooth: false })); out.push(lash(48 + 0 * big, 6, 3)); return { layers: out, headPts: head, top: cy + 13, face: [[-25, cy - 12], [-25, cy + 12]] }; }
  if (g === 1) { // smith's hammer: a square face one side, a wedge peen the other
    head = S([[-7, 36], [22, 36], [24, 38], [24, 58], [22, 60], [-7, 60], [-26, 52], [-29, 49], [-29, 47], [-26, 44]]); face = [[24 * big, cy - 10 * big], [24 * big, cy + 10 * big]];
  } else if (g === 2) { head = S(WARHELM_HEAD); face = [[29.9 * big, cy - 10 * big], [29.9 * big, cy + 10 * big]]; decor = `<rect x="${f(15 * big)}" y="${f(cy - 20 * big)}" width="${f(15 * big)}" height="${f(42 * big)}" fill="${shade(c, 0.45)}" opacity="0.28"/>`; }
  else if (g === 3) { // bearded: the face flared, the beak longer and hooked, a top spike
    head = S([[-8, 30], [-4, 20], [0, 14], [4, 20], [8, 30], [22, 27], [32, 32], [32, 64], [22, 69], [-8, 66], [-24, 58], [-38, 58], [-28, 50], [-12, 42], [-8, 38]]); face = [[32 * big, cy - 14 * big], [32 * big, cy + 14 * big]];
    decor = `<rect x="${f(18 * big)}" y="${f(cy - 24 * big)}" width="${f(16 * big)}" height="${f(48 * big)}" fill="${shade(c, 0.45)}" opacity="0.28"/>`; top = cy + 20 * big;
  } else { // Lucerne: three prongs on the face, a long curved beak, a top spike
    head = S([[-6, 30], [-3, 10], [0, 4], [3, 10], [6, 30], [22, 30], [33, 26], [28, 36], [35, 40], [29, 48], [35, 56], [28, 60], [33, 70], [22, 66], [-6, 66], [-20, 60], [-42, 66], [-28, 52], [-12, 42], [-6, 38]]); face = [[33 * big, cy - 18 * big], [33 * big, cy + 18 * big]]; top = cy + 22 * big;
  }
  out.push(L(head, c, { wide: true, shadow: 3, name: 'head', decor, smooth: false }));
  if (g >= 2) out.push(L(S(rrect(-0.6, 48, 18, 7, 2)), m === 'gold' ? c : MATS.gold.c, { wide: true, shadow: 1.4, name: 'collar' })); // (the Warhelm's gold band round the socket)
  return { layers: out, headPts: head, top, face };
}
function hammer(s) {
  const g = s.grade, haftC = HAFTS[s.haft], out = [], H = hammerHead(s, 48);
  out.push(L(tube([[0, -50], [0, 50]], 5, 1, 3), haftC, { shadow: 0, name: 'haft', decor: grain(-46, 30, 3.4, haftC, s.seed) + (g >= 2 ? `<rect x="-5" y="16" width="10" height="4" fill="${shade(haftC, 0.6)}" opacity="0.6"/><rect x="-5" y="24" width="10" height="4" fill="${shade(haftC, 0.6)}" opacity="0.6"/>` : '') }));
  if (g >= 2) out.push(L(ring(0, -51, 6, 6, 18), matC(s.material === 'wood' ? 'iron' : s.material), { wide: true, shadow: 1.6, name: 'pommel' }));
  if (g >= 3) for (const sd of [-1, 1]) out.push(L(rrect(sd * 3.6, 22, 3, 24, 1.2), shade(matC(s.material), 0.8), { shadow: 1.2 }));
  out.push(...H.layers);
  return { layers: out, grips: [0], reach: H.top, anchor: { line: H.face, point: [(H.face[0][0] + H.face[1][0]) / 2, (H.face[0][1] + H.face[1][1]) / 2] } };
}

// ---------------------------------------------------------------- maul (two hands)
function maul(s) {
  const g = s.grade, haftC = HAFTS[s.haft], out = [], cy = 104;
  out.push(L(tube([[0, -40], [0, cy + 6]], 5.6, 1, 3), haftC, { shadow: 0, name: 'haft', decor: grain(-36, cy, 3.8, haftC, s.seed) }));
  let head, face, top;
  const c = s.material === 'wood' || g === 0 ? MATS.wood.c : matC(s.material);
  if (g === 0 || s.material === 'wood') { head = rrect(0, cy, 46, 30, 12); face = [[-23, cy - 12], [-23, cy + 12]]; out.push(L(head, c, { shadow: 3, name: 'head', decor: knot(-12, cy - 2, 2.4, 3.6, c) })); out.push(L(rrect(-16, cy, 4.4, 30.5, 1.6), MATS.iron.c, { wide: true, shadow: 1 }), L(rrect(16, cy, 4.4, 30.5, 1.6), MATS.iron.c, { wide: true, shadow: 1 })); top = cy + 15; }
  else if (s.material === 'stone') { head = bump(rrect(0, cy, 52, 30, 7, 3), (i) => [1.2, -1, 1.4, -0.8, 0.6, -0.4][i % 6]); face = [[-26, cy - 12], [-26, cy + 12]]; out.push(L(head, c, { shadow: 3, name: 'head', smooth: false })); out.push(lash(cy, 7, 3)); top = cy + 15; }
  else {
    const W = [0, 44, 50, 56, 60][g], Hh = [0, 22, 28, 32, 34][g];
    head = g >= 3 ? cw([[-W / 2 - 2, cy - Hh / 2 - 2], [-W / 2 + 6, cy - Hh / 2 + 3], [W / 2 - 6, cy - Hh / 2 + 3], [W / 2 + 2, cy - Hh / 2 - 2], [W / 2 + 2, cy + Hh / 2 + 2], [W / 2 - 6, cy + Hh / 2 - 3], [-W / 2 + 6, cy + Hh / 2 - 3], [-W / 2 - 2, cy + Hh / 2 + 2]]) : rrect(0, cy, W, Hh, g === 2 ? 9 : 3);
    face = [[-W / 2, cy - Hh / 2], [-W / 2, cy + Hh / 2]];
    const dec = g === 2 ? [-1, 1].map((sd) => `<rect x="${f(sd * W * 0.3 - 2.4)}" y="${f(cy - Hh / 2)}" width="4.8" height="${f(Hh)}" fill="${shade(c, 0.5)}" opacity="0.45"/>`).join('') : '';
    out.push(L(head, c, { wide: true, shadow: 3, name: 'head', smooth: g === 2, decor: dec }));
    if (g >= 3) out.push(L([[-5, cy + Hh / 2 - 4], [0, cy + Hh / 2 + 14], [5, cy + Hh / 2 - 4]], c, { wide: true, shadow: 0, smooth: false, name: 'spike' }));
    if (g >= 3) out.push(L(rrect(0, cy, 12, Hh + 6, 2.4), MATS.gold.c, { wide: true, shadow: 1.4 }));
    if (g === 4) for (const sd of [-1, 1]) out.push(L(rrect(sd * 4, cy - 32, 3.2, 30, 1.2), shade(c, 0.8), { shadow: 1.2 }));
    top = cy + Hh / 2 + (g >= 3 ? 14 : 2);
  }
  return { layers: out, grips: [0, 28], reach: top, two: true, anchor: { line: face, point: [(face[0][0] + face[1][0]) / 2, cy] } };
}

// ---------------------------------------------------------------- frying pan (the Chef's)
function pan(s) {
  const g = s.grade, c = matC(s.material), dark = s.material === 'black' ? '#2F2C35' : shade(c, 0.55), out = [];
  const R = [20, 25, 26][g], cy = 32 + R, rim = g === 2 ? 4 : 3;
  out.push(L(tube([[0, -8], [0, cy - R + 4]], g === 0 ? 4 : 5, 1, 3), g === 0 ? HAFTS.oak : s.material === 'copper' ? HAFTS.dark : c, { shadow: 0, wide: g !== 0, name: 'handle' }));
  if (g === 2) { out.push(L(ring(0, cy + R + 3, 6, 4.5, 16), c, { wide: true, shadow: 1.4 })); for (const sd of [-1, 1]) out.push(L(ring(sd * R * 0.98, cy - 3, 5, 4, 14), c, { wide: true, shadow: 0 })); }
  out.push(L(ring(0, cy, R, R, 40), c, { wide: true, shadow: 3, name: 'head', decor: `<circle cx="1.5" cy="${f(cy + 1.5)}" r="${f(R - rim)}" fill="${dark}"/>` + (s.condition === 'rusted' ? '' : '') }));
  return { layers: out, grips: [0], reach: cy + R, anchor: { line: [[-R, cy], [R, cy]], point: [0, cy] } };
}

// ---------------------------------------------------------------- decoration and condition (any family)
function finish(model, s) {
  const out = model.layers, m = s.material, F = FAMILIES[s.family];
  const head = out.find((l) => l.name === 'head') || out[out.length - 1];
  const hb = head && head.pts && head.pts.length ? bbox(head.pts) : [-10, 30, 10, 70];
  const wooden = s.family === 'stick' || s.family === 'club';
  const add = [];
  if (s.decor.includes('wrap')) add.push(['grip', gripLayer(-14, 14, wooden ? 5.6 : 4.8, LEATHER)]);
  if (s.decor.includes('bands') && wooden) for (const t of [0.42, 0.72]) { const v = lerp(hb[1] + 18, hb[3] - 4, t), w = halfWidthAt(head.pts, v); add.push(['over', L(rrect(0, v, w * 2 + 3, 6.4, 2), shade(MATS.iron.c, 0.8), { shadow: 2, name: 'band' })]); }
  if (s.decor.includes('studs') && wooden) { const vs = [hb[3] - 26, hb[3] - 16, hb[3] - 26, hb[3] - 36, hb[3] - 36].map((v) => v); [[0, 0], [0, 1], [-1, 0.5], [1, 0.5], [0, -0.2]].forEach(([sd, k], i) => { const v = lerp(hb[1] + 30, hb[3] - 10, [0.9, 0.5, 0.7, 0.7, 0.28][i]), w = halfWidthAt(head.pts, v); add.push(['over', stud(sd * w * 0.5, v, 4.4, 'iron')]); }); }
  if (s.decor.includes('spikes') && wooden) { for (const t of [0.35, 0.6, 0.85]) for (const sd of [-1, 1]) { const v = lerp(hb[1] + 26, hb[3] - 6, t) + (sd > 0 ? 4 : 0), w = halfWidthAt(head.pts, v); add.push(['under', L([[sd * (w - 3), v - 4], [sd * (w + 8), v + 1.5], [sd * (w - 3), v + 4]], MATS.iron.c, { wide: true, shadow: 0, smooth: false, round: 2.2, name: 'spike' })]); } add.push(['under', L([[-4, hb[3] - 3], [0, hb[3] + 8], [4, hb[3] - 3]], MATS.iron.c, { wide: true, shadow: 0, smooth: false, round: 2.2, name: 'spike' })]); }
  if (s.decor.includes('paint') && head) { const col = '#B8473A'; head.decor = (head.decor || '') + [0.32, 0.6].map((t) => { const v = lerp(hb[1] + 22, hb[3] - 6, t); return `<rect x="-40" y="${f(v)}" width="80" height="5" fill="${col}" opacity="0.9"/>`; }).join(''); }
  // condition
  if (s.condition === 'chipped' && head) { const pts = head.pts, R = rnd(s.seed + 11); const spots = [0.62, 0.88].map((t, i) => { const v = lerp(hb[1] + 10, hb[3], t), w = halfWidthAt(pts, v) * (i ? -1 : 1); return [w, v, 4.2, 6.5]; }); head.pts = bite(pts, spots); head.smooth = true; }
  if (s.condition === 'cracked' && head) { const R = rnd(s.seed + 5), v1 = hb[3] - 2, v0 = lerp(hb[1], hb[3], 0.45); const path = [[1.5, v1], [-0.5, lerp(v0, v1, 0.75)], [2, lerp(v0, v1, 0.5)], [0, lerp(v0, v1, 0.22)], [1, v0]]; head.decor = (head.decor || '') + crackDecor(path, INK, 2.4); head.pts = bite(head.pts, [[1.2, hb[3] + 0.5, 3.6, 4.6]]); }
  if (s.condition === 'broken' && head) { // the end of the head knocked away: a jagged line across it
    const cut = lerp(hb[1], hb[3], wooden ? 0.78 : 0.7), R = rnd(s.seed + 3);
    head.pts = breakAt(resample(head.pts, 2), cut, s.seed, 3.6); head.smooth = true; head.corners = null;
    head.decor = (head.decor || '') + `<rect x="-40" y="${f(cut - 3)}" width="80" height="8" fill="${shade(head.color || '#888888', 0.75)}" opacity="0.45"/>`;
    for (let i = out.length - 1; i >= 0; i--) { const l = out[i]; if (l !== head && l.pts && l.name !== 'haft' && bbox(l.pts)[1] > cut - 1) out.splice(i, 1); }
  }
  if (s.condition === 'rusted') { for (const l of out) if (l.wide && l.pts && l.pts.length > 6) l.decor = (l.decor || '') + rustDecor(l.pts, RUST[m] || RUST.iron, s.seed + out.indexOf(l), 0.5);
    if (wooden && !isMetal(m)) head.decor = (head.decor || '') + rustDecor(head.pts, '#6B7A4A', s.seed + 2, 0.3); }
  for (const [where, l] of add) if (where === 'grip') { const i = out.findIndex((x) => x.name === 'haft'), j = i >= 0 ? i : out.findIndex((x) => x.name === 'head'); out.splice(j + 1, 0, l); }
  else if (where === 'under') out.splice(out.findIndex((x) => x.name === 'head' || x.name === 'stub' || x.mass === 'wood'), 0, l); else out.push(l);
  return model;
}
function halfWidthAt(pts, v) { let w = 4; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] - v) * (b[1] - v) <= 0 && a[1] !== b[1]) { const u = lerp(a[0], b[0], (v - a[1]) / (b[1] - a[1])); w = Math.max(w, Math.abs(u)); } } return w; }

const BUILD = { stick, club, mace, star, flail, hammer, maul, pan };
export function bluntModel(spec) { const s = bluntNormal(spec); const m = BUILD[s.family](s); return finish(m, s); }

// ---------------------------------------------------------------- where it goes
function placeIn(info, s, model) {
  const F = FAMILIES[s.family];
  const W = F.two ? twoHand(info, 34) : oneHand(info, F.hold), fists = F.two ? [0, 28] : [0];
  const fit = fitInBox(W, allPts(model.layers));
  return { W: fit.W, fists: fists.map((v) => ({ x: 0, y: v + fit.fistShift, a: 0, s: 1, m: 1 })) };
}
export function bluntHeld(fig, spec) {
  const s = bluntNormal(spec), model = bluntModel(s);
  return wieldInto(fig || folkSvg({}), (pen, info) => {
    const { W, fists } = placeIn(info, s, model);
    paintWeapon(pen, model.layers, W);
    for (const fp of fists) paintFist(pen, W, fp, info.k);
    return { two: !!model.two, note: `${bluntName(s)} (round 25, lane r25-heavy)` };
  }, 'bw');
}
export function bluntSvg(spec) {
  const s = bluntNormal(spec), model = bluntModel(s);
  return aloneSvg((pen) => { paintWeapon(pen, model.layers, aloneFrame(allPts(model.layers))); }, bluntName(s));
}
// where an animated effect attaches when a figure of this build holds it: { line: [[x0,y0],[x1,y1]] along the head's
// striking face, point: its centre }, in the figure's 220-box frame
export function fxAnchor(spec, build = {}) {
  const s = bluntNormal(spec), model = bluntModel(s), fig = folkSvg(typeof build === 'string' ? { body: build } : build), info = figureInfo(fig);
  const { W } = placeIn(info, s, model), r = (p) => mapPt(W, p).map((v) => Math.round(v * 10) / 10);
  return { line: model.anchor.line.map(r), point: r(model.anchor.point) };
}
// the shared names the preview tools use
export const alone = bluntSvg, wield = bluntHeld;
