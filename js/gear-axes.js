// Axes (round 25, lane r25-heavy: a redo of round 24's lane a24-axes). The designer, on round 24's art: "go back
// through everything and do it right ... Compare to already approved work."
//
// axeSvg(spec) draws one axe alone (a 220 box, at the size it is held); wieldAxe(folkSvg, spec) puts it in a plain
// person's right fist the way the Werewolf holds his hatchet (fist at 152,136 on his build, the haft turned 16 degrees,
// the head just past the fist, the blade on the inner side), or, for the great axe, in both fists the Granny's way.
// fxAnchor(spec, build) gives the cutting edge as a line and its middle as a point in the figure's frame, for the
// casters lane's animated effects (nothing is baked in). Painted with js/gear-kit-heavy.js (the heroes' paint).
//
// spec: { family, grade (0-4 or crude|plain|good|fine|master), material, haft, condition, decor: [], seed }
//   family    hatchet | bearded | battle | double | pick | great
//   material  steel | iron | black | bronze | copper | gold | stone | flint | obsidian | bone. How it is made changes the
//             shape: forged heads are thin and true with a socket round the haft and a poll behind; cast ones (bronze,
//             copper, gold) are thicker with rounded horns and a collar; knapped ones (stone, flint, obsidian) are chipped
//             all round, have no socket and are lashed into the haft with cord; bone is a shoulder blade's edge, lashed.
//   condition sound | chipped | cracked | broken | rusted
//   decor     any of wrap (a leather grip), langets (iron straps down the haft), paint (a painted band on the cheek),
//             inlay (a gold wire wave laid in the cheek)
import {
  INK, lerp, clamp, rnd, shade, light, mix, cw, ring, tube, rrect, bump, resample, bbox, frame, mapPt,
  MATS, HAFTS, CORD, LEATHER, EDGE, RUST, gradeIx, paintWeapon, paintFist, wieldInto, aloneSvg,
  oneHand, twoHand, figureInfo, folkSvg, grain, wrapLayer, gripLayer, rustDecor, crackDecor, bite, edgeBand,
} from './gear-kit-heavy.js';

const f = (v) => String(Math.round(v * 100) / 100);
const L = (pts, color, o = {}) => ({ pts, color, ...o });
const kindOf = (m) => (MATS[m] || MATS.steel).kind;

export const AXE_FAMILIES = {
  hatchet: { name: 'Hatchet', grades: ['Crude hatchet', 'Hatchet', 'Good hatchet', 'Fine hatchet', 'Masterwork hatchet'] },
  bearded: { name: 'Bearded axe', grades: ['Crude bearded axe', 'Bearded axe', 'Long-bearded axe', 'Hooked bearded axe', 'Masterwork bearded axe'] },
  battle: { name: 'Battle axe', grades: ['Crude battle axe', 'Battle axe', 'Spiked battle axe', 'Horned battle axe', 'Masterwork battle axe'] },
  double: { name: 'Double axe', grades: ['Crude double axe', 'Double axe', 'Butterfly axe', 'Crowned double axe', 'Masterwork double axe'] },
  pick: { name: 'War pick', grades: ['Stone pick', 'War pick', "Crow's beak", 'Spiked pick', 'Masterwork pick'] },
  great: { name: 'Great axe', two: true, grades: ['Crude great axe', 'Great axe', 'Bearded great axe', 'Double great axe', 'Masterwork great axe'] },
};
export const AXE_MATERIALS = ['stone', 'flint', 'obsidian', 'bone', 'copper', 'bronze', 'iron', 'steel', 'black', 'gold'];
export const AXE_DECOR = { wrap: 'Leather grip', langets: 'Iron straps', paint: 'Painted band', inlay: 'Gold inlay' };
export const AXE_CONDITIONS = { sound: 'As new', chipped: 'Chipped', cracked: 'Cracked', broken: 'Broken', rusted: 'Rusted' };
export const AXE_BASE = { family: 'hatchet', grade: 1, material: 'steel', haft: 'oak', condition: 'sound', decor: [], seed: 1 };
export function normalAxe(spec = {}) {
  const s = { ...AXE_BASE, ...spec };
  if (!AXE_FAMILIES[s.family]) s.family = 'hatchet';
  s.grade = gradeIx(s.grade);
  if (!AXE_MATERIALS.includes(s.material)) s.material = s.grade === 0 ? 'iron' : 'steel';
  if (s.family === 'pick' && s.grade === 0 && !['stone', 'flint', 'obsidian', 'bone'].includes(s.material)) s.material = 'flint';
  if (!HAFTS[s.haft]) s.haft = 'oak';
  if (!AXE_CONDITIONS[s.condition]) s.condition = 'sound';
  s.decor = (Array.isArray(s.decor) ? s.decor : [s.decor]).filter((d) => AXE_DECOR[d]);
  s.seed = +s.seed || 1;
  return s;
}
export function axeName(spec) {
  const s = normalAxe(spec), base = AXE_FAMILIES[s.family].grades[s.grade];
  const mat = s.material === 'steel' || (s.grade === 0 && s.material === 'iron') ? '' : MATS[s.material].name.toLowerCase() + ' ';
  const c = s.condition !== 'sound' ? AXE_CONDITIONS[s.condition] + ' ' : '';
  return (c + (mat ? base.replace(/^(Crude|Good|Fine|Masterwork|Long-bearded|Hooked|Spiked|Horned|Butterfly|Crowned|Double|Stone)?\s?/, (m) => m ? m + mat : mat) : base) + (s.decor.length ? ', ' + s.decor.map((d) => AXE_DECOR[d].toLowerCase()).join(', ') : '')).replace(/^./, (x) => x.toUpperCase());
}
export const axeKey = (spec) => { const s = normalAxe(spec); return [s.family, s.grade, s.material, s.haft, s.condition, s.decor.join('+'), s.seed].join('.'); };

// ---------------------------------------------------------------- the blade
// One single-edged blade on the -u side of the haft (the Werewolf's: the blade on the inner side), as one outline with
// its socket round the haft and its poll behind: neck (where the blade leaves the socket, half-heights nt / nb), the
// horns (top: tu out, tv up from the head's middle; bottom: bu, bv), the edge's bulge, the socket (half-height sh) and
// the poll (pu behind the haft). Points from the top of the socket round the blade and back; corners: the horn tips.
function blade(o) {
  const { cv, nt = 8, nb = 8, tu, tv, bu, bv, bulge = 6, pu = 7, hw = 4.5, spike = 0, top = 0, curlT = 0, curlB = 0 } = o;
  const sh = Math.max(nt, nb) + 1.5; // the socket no taller than the blade's neck: one moulded head, not a block on the haft
  const P = [], C = new Set();
  const push = (p, corner = false) => { if (corner) C.add(P.length); P.push(p); };
  const nu = -hw - 2.5; // where the blade leaves the socket
  // the poll behind (+u): a rounded back, or a back spike
  push([hw + 1, cv - sh]);
  if (spike) { push([hw + 3, cv - 4.5]); push([hw + spike, cv], true); push([hw + 3, cv + 4.5]); }
  else { push([hw + 2.4, cv - sh * 0.55]); push([hw + 2.8, cv]); push([hw + 2.4, cv + sh * 0.55]); }
  push([hw + 1, cv + sh]);
  push([-hw, cv + sh]);
  // the beard: a concave sweep from the neck out to the bottom horn (the Werewolf's curve, C -14 50 -24 54 -30 60)
  const sweep = (a, b, ctrl, n = 6) => { for (let i = 1; i < n; i++) { const t = i / n; push([(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * ctrl[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * ctrl[1] + t * t * b[1]]); } };
  const nB = [nu, cv + nb], hB = [-bu, cv + bv + curlB], nT = [nu, cv - nt], hT = [-tu, cv - tv - curlT];
  push(nB);
  sweep(nB, hB, [lerp(nu, -bu, 0.55), cv + nb + (bv - nb) * 0.15]);
  push(hB, true);
  // the edge, bulging out, from the bottom horn to the top horn
  for (let i = 1; i < 7; i++) { const t = i / 7, u = lerp(hB[0], hT[0], t) - Math.sin(t * Math.PI) * bulge, v = lerp(hB[1], hT[1], t); push([u, v]); }
  push(hT, true);
  sweep(hT, nT, [lerp(nu, -tu, 0.55), cv - nt - (tv - nt) * 0.15]);
  push(nT);
  push([-hw, cv - sh]);
  if (top) { push([-2.2, cv - sh]); push([0, cv - sh - top], true); push([2.2, cv - sh]); }
  return { pts: P, corners: C, edge: [P.indexOf(hB), P.indexOf(hT)] };
}
// mirror a blade outline onto the other side (the double axe's second blade, its own shape)
const flipU = (b) => ({ ...b, pts: b.pts.map(([u, v]) => [-u, v]) });
// knapped: the outline chipped into flat facets all round, sharp corners
function knap(pts, seed, amt = 1.4, step = 5) { const R = rnd(seed); return bump(resample(pts, step), () => (R() - 0.55) * amt * 2); }

// ---------------------------------------------------------------- families (the head's middle at cv)
// each returns { b (the blade outline), two (a second blade), extra layers, cv, len (haft front end), back }
const HATCHET = [
  { cv: 38, tu: 24, tv: 9, bu: 25, bv: 11, bulge: 3, sh: 8, pu: 6 },                       // crude: a small lumpy wedge
  { cv: 40, tu: 31, tv: 17, bu: 31, bv: 17, bulge: 4, sh: 9, pu: 6.5 },                    // the Werewolf's (horns 12 and 10 past a 16-tall socket, edge 30 out)
  { cv: 41, tu: 33, tv: 21, bu: 33, bv: 21, bulge: 5, sh: 9, pu: 7, nt: 7, nb: 7 },       // good: the horns reach further
  { cv: 42, tu: 35, tv: 24, bu: 35, bv: 23, bulge: 6, sh: 9.5, spike: 15, nt: 6.5, nb: 6.5, curlT: 2, curlB: 2 }, // fine: sweeping horns, a back spike
  { cv: 43, tu: 37, tv: 27, bu: 36, bv: 26, bulge: 7, sh: 10, spike: 17, top: 9, nt: 6, nb: 6, curlT: 4, curlB: 4 }, // masterwork: long curled horns, a top spike
];
const BEARDED = [
  { cv: 38, tu: 22, tv: 9, bu: 25, bv: 20, bulge: 3, sh: 8, pu: 6 },
  { cv: 38, tu: 27, tv: 10, bu: 31, bv: 30, bulge: 4, sh: 10, pu: 7, nt: 7, nb: 5 },        // the Axe Bandit's: a long beard down toward the hand
  { cv: 40, tu: 29, tv: 11, bu: 33, bv: 36, bulge: 5, sh: 10, pu: 7, nt: 7, nb: 4 },
  { cv: 40, tu: 31, tv: 13, bu: 32, bv: 38, bulge: 6, sh: 10, spike: 14, nt: 7, nb: 4, curlB: 6 },   // the beard hooks back
  { cv: 42, tu: 33, tv: 17, bu: 34, bv: 40, bulge: 7, sh: 10.5, spike: 16, top: 9, nt: 6.5, nb: 4, curlB: 7, curlT: 3 },
];
const BATTLE = [
  { cv: 40, tu: 26, tv: 16, bu: 26, bv: 16, bulge: 8, sh: 9, pu: 6 },
  { cv: 42, tu: 30, tv: 24, bu: 30, bv: 24, bulge: 10, sh: 10, pu: 7, nt: 7, nb: 7 },       // the Brute's broad crescent
  { cv: 42, tu: 31, tv: 26, bu: 31, bv: 26, bulge: 11, sh: 10, spike: 16, nt: 7, nb: 7 },   // a back spike
  { cv: 44, tu: 30, tv: 31, bu: 30, bv: 31, bulge: 12, sh: 10.5, spike: 17, nt: 6.5, nb: 6.5, curlT: 6, curlB: 6 }, // the horns curl in
  { cv: 46, tu: 32, tv: 33, bu: 32, bv: 33, bulge: 13, sh: 11, spike: 19, top: 10, nt: 6, nb: 6, curlT: 8, curlB: 8 },
];
const DOUBLE = [
  { cv: 40, tu: 20, tv: 10, bu: 20, bv: 10, bulge: 3, sh: 9 },
  { cv: 42, tu: 25, tv: 17, bu: 25, bv: 17, bulge: 5, sh: 10, nt: 7, nb: 7 },
  { cv: 43, tu: 27, tv: 23, bu: 27, bv: 23, bulge: 7, sh: 10, nt: 6, nb: 6 },               // butterfly: wider flare
  { cv: 44, tu: 28, tv: 26, bu: 28, bv: 26, bulge: 8, sh: 10.5, top: 10, nt: 6, nb: 6, curlT: 3, curlB: 3 },
  { cv: 46, tu: 30, tv: 29, bu: 30, bv: 29, bulge: 9, sh: 11, top: 12, nt: 5.5, nb: 5.5, curlT: 6, curlB: 6 },
];
const GREAT = [
  { cv: 0, tu: 30, tv: 13, bu: 32, bv: 17, bulge: 5, sh: 11, pu: 7, hw: 5.5 },
  { cv: 0, tu: 36, tv: 22, bu: 36, bv: 22, bulge: 9, sh: 12, pu: 8, hw: 5.5, nt: 8, nb: 8 },          // a big single crescent
  { cv: 0, tu: 34, tv: 14, bu: 38, bv: 32, bulge: 8, sh: 12, pu: 8, hw: 5.5, nt: 8, nb: 6 },          // bearded (the Dane axe)
  { cv: 0, tu: 32, tv: 22, bu: 32, bv: 22, bulge: 9, sh: 12, hw: 5.5, top: 11, nt: 7, nb: 7, double: true },
  { cv: 0, tu: 35, tv: 24, bu: 35, bv: 24, bulge: 10, sh: 13, hw: 5.5, top: 13, nt: 7, nb: 7, curlT: 5, curlB: 5, double: true },
];
// war pick: a beak on the inner side (pointed, curving forward), a hammer or spike behind
function pickHead(g, cv) {
  const P = [], C = new Set(), push = (p, c = false) => { if (c) C.add(P.length); P.push(p); };
  const beak = [30, 34, 36, 38, 40][g], curve = [2, 3, 8, 9, 10][g], back = g === 0 ? 0 : [0, 8, 9, 15, 16][g], tooth = g === 4;
  push([5.5, cv - 7]);
  if (g === 3) { push([8, cv - 3]); push([20, cv], true); push([8, cv + 3]); }
  else if (back) { push([back, cv - 6.5]); if (tooth) { push([back + 2.6, cv - 3.5], true); push([back, cv - 1.5]); push([back + 2.6, cv + 1], true); push([back, cv + 3.5]); } push([back, cv + 6.5]); }
  push([5.5, cv + 7]);
  push([-5.5, cv + 7]);
  push([-12, cv + 4.5]);
  push([-beak * 0.6, cv + 3 + curve * 0.4]);
  push([-beak, cv + curve], true);
  push([-beak * 0.6, cv - 2.5 + curve * 0.3]);
  push([-12, cv - 4.5]);
  push([-5.5, cv - 7]);
  if (g === 4) { push([-2, cv - 7]); push([0, cv - 17], true); push([2, cv - 7]); }
  return { pts: P, corners: C, tip: [-beak, cv + curve] };
}

// ---------------------------------------------------------------- the whole axe, in its frame (fist at 0,0)
export function axeModel(spec) {
  const s = normalAxe(spec), g = s.grade, m = s.material, kind = kindOf(m), c = MATS[m].c, F = AXE_FAMILIES[s.family];
  const knapped = kind === 'stone' || m === 'bone', cast = kind === 'cast', haftC = HAFTS[s.haft], out = [];
  const two = !!F.two, big = two;
  let B, B2 = null, cv, edgeLine, point;
  if (s.family === 'pick') {
    cv = 40; const H = pickHead(g, cv); B = { pts: H.pts, corners: H.corners };
    edgeLine = [[-12, cv], H.tip]; point = [lerp(-12, H.tip[0], 0.65), cv + 1];
  } else {
    const T = { hatchet: HATCHET, bearded: BEARDED, battle: BATTLE, double: DOUBLE, great: GREAT }[s.family][g];
    // the head stays out past the fist: its top horn never reaches back under the chin (the arm is drawn under the body)
    cv = Math.max(T.cv, (two ? 52 : 19) + T.tv + (T.curlT || 0));
    const o = { ...T, cv };
    if (cast) { o.bulge += 1.5; o.sh += 1.5; o.curlT = (o.curlT || 0) * 0.6; o.curlB = (o.curlB || 0) * 0.6; }
    if (s.family === 'double' || T.double) { o.spike = 0; o.pu = 0; }
    B = blade(o);
    if (s.family === 'double' || T.double) B2 = flipU(blade({ ...o, top: 0 }));
    const lo = B.pts[B.edge[0]], hi = B.pts[B.edge[1]];
    edgeLine = [hi, lo]; point = [lerp(hi[0], lo[0], 0.5) - o.bulge * 0.8, lerp(hi[1], lo[1], 0.5)];
  }
  // the haft: the Werewolf's (half-width 4.5, 13 behind the fist), a little past the head; longer for two hands
  const back = two ? -40 : (g >= 3 ? -16 : -14), front = cv + 6, hw = two ? 5.5 : 4.5;
  const bendHaft = g === 0 && !knapped;
  const haftPts = tube(bendHaft ? [[0, back], [1.5, 0], [-1, cv - 12], [0.5, front]] : [[0, back], [0, front]], hw, 1, bendHaft ? 14 : 3);
  out.push(L(haftPts, haftC, { shadow: 0, name: 'haft', decor: grain(back + 4, front - 4, hw * 0.7, haftC, s.seed) }));
  if (g >= 3 && !knapped) out.push(L(ring(0, back - 1, hw + 1.4, hw + 1.4, 16), c, { wide: !cast || true, shadow: 1.4, name: 'cap' }));
  // knapped heads: no socket; the haft is split round the stone and bound with cord above and below it
  let head = { pts: B.pts, corners: B.corners };
  if (knapped) {
    head = { pts: m === 'bone' ? bump(resample(B.pts.filter((p) => p[0] < hw + 2 || s.family === 'pick'), 3), (i, n) => 0.8 * Math.sin(i / n * 37 + s.seed)) : knap(B.pts.filter((p) => p[0] < hw + 2 || s.family === 'pick'), s.seed + 3, 1.2, 5), corners: null };
    if (B2) B2 = { pts: knap(B2.pts.filter((p) => p[0] > -hw - 2), s.seed + 9, 1.2, 5) };
  }
  const edgeC = EDGE[m];
  const headDecor = (pts, side = -1) => {
    let d = '';
    if (knapped && m !== 'bone') { // the knapped edge: a band of flake scars along it, scalloped, a shade darker
      const P = resample(pts, 1.5), n = P.length, ex = side < 0 ? bbox(pts)[0] : bbox(pts)[2], near = (p) => Math.abs(p[0] - ex) < 11;
      let lo = P.reduce((a, p, i) => Math.abs(p[0] - ex) < Math.abs(P[a][0] - ex) ? i : a, 0), i0 = lo, i1 = lo;
      while (near(P[(i0 - 1 + n) % n]) && (lo - i0 + n) % n < n / 2) i0 = (i0 - 1 + n) % n; while (near(P[(i1 + 1) % n]) && (i1 - lo + n) % n < n / 2) i1 = (i1 + 1) % n;
      d += edgeBand(P, i0, i1, 6, shade(c, m === 'obsidian' ? 0.62 : 0.8)).replace('opacity="0.55"', 'opacity="0.7"');
    }
    if (edgeC && s.family !== 'pick') { const P = resample(pts, 1.5), lo = P.reduce((a, p, i) => (side < 0 ? p[0] < P[a][0] : p[0] > P[a][0]) ? i : a, 0); const n = P.length; let i0 = lo, i1 = lo; const xs = side < 0 ? (p) => p[0] < bbox(pts)[0] + 10 : (p) => p[0] > bbox(pts)[2] - 10; while (xs(P[(i0 - 1 + n) % n]) && (i0 - lo + n) % n < n / 2) i0 = (i0 - 1 + n) % n; while (xs(P[(i1 + 1) % n]) && (i1 - lo + n) % n < n / 2) i1 = (i1 + 1) % n; d += edgeBand(P, i0, i1, 4.5, edgeC); }
    if (edgeC && s.family === 'pick') d += '';
    return d;
  };
  if (B2) out.push(L(B2.pts, c, { wide: true, shadow: 2.4, name: 'head', smooth: !knapped, corners: B2.corners, decor: headDecor(B2.pts, 1) }));
  out.push(L(head.pts, c, { wide: true, shadow: 2.6, name: 'head', smooth: !knapped || m === 'bone', corners: head.corners, decor: headDecor(head.pts, -1) }));
  // what holds the head on: cord round a knapped head; a cast collar; forged heads sit on their socket
  if (knapped) { out.push(wrapLayer(cv - (s.family === 'pick' ? 9.5 : 12), 3, hw, CORD, { turn: 2.6, shadow: 1.6, name: 'lash' })); out.push(wrapLayer(cv + (s.family === 'pick' ? 9.5 : 12), 3, hw, CORD, { turn: 2.6, shadow: 1.6, name: 'lash' })); }
  // crude forged heads are tied on too (no true socket yet)
  if (g === 0 && !knapped && s.family !== 'pick') out.push(wrapLayer(cv + 14, 2, hw, CORD, { turn: 2.6, shadow: 1.4, name: 'lash' }));
  return finish({ layers: out, cv, two, anchor: { line: edgeLine, point }, s, c, hw, front, back }, s);
}
function finish(M, s) {
  const out = M.layers, heads = out.filter((l) => l.name === 'head'), head = heads[heads.length - 1], hb = bbox(head.pts), c = M.c;
  if (s.decor.includes('wrap')) out.splice(1, 0, gripLayer(-13, 13, M.hw, LEATHER));
  if (s.decor.includes('langets')) { out.splice(out.indexOf(head) + 1, 0, ...[-1, 1].map((sd) => L(rrect(sd * (M.hw - 1.2), M.cv - 21, 2.6, 22, 1), MATS.iron.c, { wide: true, shadow: 1.2, name: 'langet' }))); }
  if (s.decor.includes('paint')) head.decor += `<path d="M ${f(hb[0] + 8)} ${f(hb[1] - 4)} L ${f(hb[0] + 15)} ${f(hb[1] - 4)} L ${f(hb[0] + 15)} ${f(hb[3] + 4)} L ${f(hb[0] + 8)} ${f(hb[3] + 4)} Z" fill="#B8473A" opacity="0.9"/>`;
  if (s.decor.includes('inlay')) { const u0 = hb[0] + 14, pts = []; for (let i = 0; i <= 8; i++) pts.push([u0 + (i % 2 ? 3 : -3), lerp(M.cv - 12, M.cv + 12, i / 8)]); head.decor += `<path d="M ${pts.map(([u, v]) => `${f(u)} ${f(v)}`).join(' L ')}" fill="none" stroke="#E2AE3E" stroke-width="2.2" stroke-linejoin="round" opacity="0.95"/>`; }
  if (s.condition === 'chipped') { const [a, b] = M.anchor.line; head.pts = bite(head.pts, [[lerp(a[0], b[0], 0.3) - 2, lerp(a[1], b[1], 0.3), 3, 5], [lerp(a[0], b[0], 0.72) - 3, lerp(a[1], b[1], 0.72), 2.4, 4]]); head.corners = null; }
  if (s.condition === 'cracked') { const [a, b] = M.anchor.line, e = [lerp(a[0], b[0], 0.55) - 4, lerp(a[1], b[1], 0.55)]; head.decor += crackDecor([e, [e[0] + 7, e[1] - 2], [e[0] + 11, e[1] + 2], [e[0] + 16, e[1] - 1]], INK, 1.8); head.pts = bite(head.pts, [[e[0] - 1, e[1], 2, 3]]); head.corners = null; }
  if (s.condition === 'broken') { const cut = M.cv + 3; head.pts = resample(head.pts, 1.4).map(([u, v]) => (v > cut && u < -M.hw - 3) ? [u, cut + Math.abs(Math.sin(u * 0.8 + s.seed)) * 4] : [u, v]); head.corners = null; head.smooth = false; M.anchor.line = [M.anchor.line[0], [M.anchor.line[1][0], cut]]; }
  if (s.condition === 'rusted') { const rc = RUST[s.material]; if (rc) for (const l of heads) l.decor += rustDecor(l.pts, rc, s.seed + 4, 0.6); }
  return M;
}

// ---------------------------------------------------------------- putting it in a hand, alone, and the effect anchor
function placeIn(info, M) {
  if (M.two) { const W = twoHand(info, 40); W.m = -1; return { W, fists: [{ x: 0, y: 0, a: 0, s: 1, m: 1 }, { x: 0, y: 30, a: 0, s: 1, m: 1 }] }; }
  return { W: oneHand(info, 'axe'), fists: [{ x: 0, y: 0, a: 0, s: 1, m: 1 }] };
}
export function wieldAxe(fig, spec) {
  const M = axeModel(spec);
  return wieldInto(fig || folkSvg({}), (pen, info) => {
    const { W, fists } = placeIn(info, M);
    paintWeapon(pen, M.layers, W);
    for (const fp of fists) paintFist(pen, W, fp, info.k);
    return { two: M.two, note: `${axeName(spec)} (round 25, lane r25-heavy)` };
  }, 'aw');
}
export function axeSvg(spec) {
  const M = axeModel(spec);
  return aloneSvg((pen) => {
    const b = M.layers.reduce((a, l) => { const q = bbox(l.pts); return [Math.min(a[0], q[0]), Math.min(a[1], q[1]), Math.max(a[2], q[2]), Math.max(a[3], q[3])]; }, [1e9, 1e9, -1e9, -1e9]);
    const a = 135, T = frame(0, 0, a), c = mapPt(T, [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]); // the head up and to the left, as an icon
    paintWeapon(pen, M.layers, frame(100 - c[0], 100 - c[1], a));
  }, axeName(spec));
}
export function fxAnchor(spec, build = {}) {
  const M = axeModel(spec), info = figureInfo(folkSvg(typeof build === 'string' ? { body: build } : build)), { W } = placeIn(info, M);
  const r = (p) => mapPt(W, p).map((v) => Math.round(v * 10) / 10);
  return { line: M.anchor.line.map(r), point: r(M.anchor.point) };
}
export const alone = axeSvg, wield = wieldAxe;
