// Round 24 art lane r24-floors: new places (a floor, its walls, what lies beyond). PREVIEW ONLY: nothing in the game
// loads this; tools/r24-floors/shoot.mjs installs it through render.js's w.paintGround hook for pictures.
// Rules kept from today's rooms (js/env.js Carved, js/floors19.js): a narrow value range on the floor, big soft shapes,
// light from the screen's top left, no outlines on the floor, no speckle; one ink line at the wall's foot and its top's
// far edge; a soft even shadow at the foot of every wall.
import * as K from './kit.js';
import * as F from './f19.js';
const { shade, mix, rgba, TAU, LD, stone, lying, bev, smooth, blobPts, rrect, taper, wander, hash, glow, litFill, mulberry } = K;
const { base, patches, edgeBand, ashlar, bond, plates, crack, pebbles, leaves, puddle, bone, skull } = F;
import { OUTLINES, inkFor } from '../../js/util.js';
import { OUTLINE } from '../../js/render.js';

export const PLACES = {};
const def = (p) => { PLACES[p.id] = p; };

// ---------------------------------------------------------------- shared bits
// Paint fn(lg) on a layer of its own (same transform), then lay it down at alpha a: see-through, overlaps never stack.
function layer(g, a, fn) {
  const c = document.createElement('canvas'); c.width = g.canvas.width; c.height = g.canvas.height;
  const lg = c.getContext('2d'); lg.setTransform(g.getTransform()); fn(lg);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.drawImage(c, 0, 0); g.restore(); c.width = c.height = 0;
}
// Moss lumps draped along a wall's lip, in the strip's own axes (u along, v up the face).
function lipMoss(g, S, col, every = 70, keep = 0.55) {
  const { D } = S;
  for (let u = S.x0 + S.rnd() * every; u < S.x1; u += every * (0.6 + S.rnd() * 0.8)) {
    if (S.rnd() > keep) continue;
    const w = 26 + S.rnd() * 30, h = 7 + S.rnd() * 7, pts = blobPts(u, D + 1, w / 2, h, 0, S.rnd, 9, 0.25);
    // a drip down the face
    const drip = blobPts(u + (S.rnd() - 0.5) * w * 0.3, D - h * 0.7, w * 0.22, h * 0.9, Math.PI / 2, S.rnd, 7, 0.2);
    bev(g, () => { g.beginPath(); smooth(g, pts, true); smooth(g, drip, true); }, col, 1.8, shade(col, 0.14), shade(col, -0.16));
  }
}
// One rail track along a curve f(t): sleepers across, two rails.
function track(g, R, f, o) {
  const gauge = o.gauge ?? 30, step = o.step ?? 26, pts = [];
  for (let t = 0; t <= 1.0001; t += 0.004) pts.push(f(t));
  const at = []; let acc = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); acc += d; if (acc >= step) { acc = 0; at.push(i); } }
  // the gravel bed: a soft sunk band
  const bed = []; for (let i = 0; i < pts.length; i += 6) bed.push(blobPts(pts[i][0], pts[i][1], gauge * 1.15, gauge * 1.15, R.rnd() * TAU, R.rnd, 8, 0.12));
  bev(g, () => { g.beginPath(); for (const b of bed) smooth(g, b, true); }, o.bed, 2, shade(o.bed, -0.1), shade(o.bed, 0.08));
  for (const i of at) {
    const p = pts[i], q = pts[Math.min(pts.length - 1, i + 1)], a = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2 + (R.rnd() - 0.5) * 0.08;
    const L = gauge * 1.75, Wd = 9, col = shade(o.tie, (R.rnd() - 0.5) * 0.1);
    lying(g, () => { g.beginPath(); g.save(); g.translate(p[0], p[1]); g.rotate(a); g.roundRect(-L / 2, -Wd / 2, L, Wd, 2.5); g.restore(); }, col, [p[0] - L, p[1] - L, L * 2, L * 2], { d: 1.6, sh: 1.6, hk: 0.12, lk: 0.14, shadow: 'rgba(40,25,15,0.18)' });
  }
  for (const s of [-1, 1]) {
    const line = pts.map((p, i) => { const q = pts[Math.min(pts.length - 1, i + 1)], r0 = pts[Math.max(0, i - 1)], a = Math.atan2(q[1] - r0[1], q[0] - r0[0]); return [p[0] - Math.sin(a) * gauge / 2 * s, p[1] + Math.cos(a) * gauge / 2 * s]; });
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    const [lx, ly] = LD();
    g.strokeStyle = 'rgba(30,20,15,0.22)'; g.lineWidth = 5; g.beginPath(); line.forEach((p, i) => (i ? g.lineTo(p[0] - lx * 1.6, p[1] - ly * 1.6) : g.moveTo(p[0] - lx * 1.6, p[1] - ly * 1.6))); g.stroke();
    g.strokeStyle = o.rail; g.lineWidth = 4.2; g.beginPath(); line.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke();
    g.strokeStyle = shade(o.rail, 0.35); g.lineWidth = 1.4; g.beginPath(); line.forEach((p, i) => (i ? g.lineTo(p[0] + lx * 0.9, p[1] + ly * 0.9) : g.moveTo(p[0] + lx * 0.9, p[1] + ly * 0.9))); g.stroke();
    g.restore();
  }
}
// Upright timber props on a rough wall: a post up the face every `every`, a cap beam laid along the top.
function shoring(g, S, o) {
  const { D, T } = S, every = o.every ?? 170;
  if (T > 0) stone(g, () => { g.beginPath(); g.rect(S.x0 - 4, D + T * 0.18, S.x1 - S.x0 + 8, T * 0.5); }, [0, D, 300, T], o.beam, { d: 1.6, hk: 0.18, lk: 0.2, k: 0.04 });
  for (let u = 40 + S.rnd() * 40; u < S.len - 30; u += every * (0.85 + S.rnd() * 0.3)) {
    const c = K.faceCol(o.post, S.k), w = 13;
    const gr = g.createLinearGradient(u - w / 2, 0, u + w / 2, 0); gr.addColorStop(0, shade(c, 0.1)); gr.addColorStop(1, shade(c, -0.18));
    g.fillStyle = 'rgba(20,12,8,0.25)'; g.fillRect(u - w / 2 + 2, -3, w, D + 3);
    g.fillStyle = gr; rrect(g, u - w / 2, -4, w, D + 4 + T * 0.7, 2.5); g.fill();
    g.fillStyle = shade(o.post, 0.18); rrect(g, u - w / 2 - 1, D - 1 + T * 0.18, w + 2, T * 0.5, 2); g.fill();
    if (OUTLINES) { g.strokeStyle = rgba(shade(o.post, -0.6), 0.55); g.lineWidth = 1.2; rrect(g, u - w / 2, -4, w, D + 4 + T * 0.7, 2.5); g.stroke(); }
  }
}

// ======================================================================== 1. Mossy ruins (the Wildwood)
// Old cut flagstones half taken back by grass; ruined walls of the same stone, their caps broken, moss over the lip.
const MR = { stone: '#B5B3A0', stone2: '#ABAC96', grout: '#8E9468', grass: '#A0AD72', grass2: '#93A266', moss: '#869A57', earth: '#A99A74', wall: '#8E8F7C', top: '#A9A994', mass: '#26301E' };
def({
  id: 'mossy-ruins', name: 'Mossy ruins', theme: 'wildwood',
  blurb: 'Old flagstones half gone to grass; broken masonry walls with moss over the lip.',
  floor(g, R) {
    base(g, R, shade(MR.grass, 0.02), shade(MR.grass2, -0.03));
    // the flags: laid where the old floor survives (a big soft region round the room's middle and the way through)
    const keep = (x, y) => { const n = 0.5 + 0.5 * Math.sin(x * 0.006 + 1.3) * Math.cos(y * 0.007 - 0.4) + (R.routeDist(x, y) < 120 ? 0.35 : 0); return n > 0.55 + hash(Math.round(x / 50), Math.round(y / 50)) * 0.25; };
    const u = 52;
    const C = Math.ceil(R.W / u) + 1, Rw = Math.ceil(R.H / u) + 1, used = new Uint8Array(C * Rw);
    for (let r = 0; r < Rw; r++) for (let c = 0; c < C; c++) {
      if (used[r * C + c]) continue;
      let sw = R.rnd() < 0.45 ? 2 : 1, sh = R.rnd() < 0.3 ? 2 : 1;
      const fits = (a, b) => { for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) if (c + x >= C || r + y >= Rw || used[(r + y) * C + c + x]) return false; return true; };
      while (!fits(sw, sh)) { if (sw > 1) sw--; else sh--; }
      for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) used[(r + y) * C + c + x] = 1;
      const x = c * u + 3, y = r * u + 3, ww = sw * u - 6, hh = sh * u - 6;
      if (!keep(x + ww / 2, y + hh / 2)) continue;
      const col = shade([MR.stone, MR.stone2][Math.floor(R.rnd() * 2)], (R.rnd() - 0.5) * 0.08);
      lying(g, () => rrect(g, x, y, ww, hh, 8), col, [x, y, ww, hh], { d: 2.2, sh: 2.2, hk: 0.1, lk: 0.1, shadow: 'rgba(40,50,20,0.2)' });
      if (R.rnd() < 0.1) F.crack(g, x + ww * 0.3, y + hh * 0.3, R.rnd() * TAU, Math.min(ww, hh) * 0.7, R.rnd, col, 2.6);
    }
    // grass creeping back over the flags' edges: soft tufts, one union
    patches(g, R, { per: 2.2, r0: 26, r1: 56, col: shade(MR.grass2, 0.01), d: 1.8, hk: 0.07, lk: 0.1, lobes: 10, wob: 0.3 });
    // moss banked against the walls
    edgeBand(g, R, { depth: 26, col: MR.moss, d: 2.4, hk: 0.1, lk: 0.12 });
    for (const [x, y] of R.scatter(220, 24, 0.18)) leaves(g, x, y, R, ['#B9A05E', '#A98457', '#9CAA62'], 3);
  },
  wall: {
    D: 15, T: 16, ink: MR.wall, top: MR.top, over: 0,
    strip(g, S) {
      const { D, T } = S;
      K.masonry({ base: MR.wall, top: MR.top, courses: 2, bw: 44, joint: 0.15 })(g, { ...S, T: 0 });
      if (T > 0) {
        // cap stones, now and then one gone (the earth beyond shows)
        g.fillStyle = shade(MR.mass, 0.25); g.fillRect(S.x0, D, S.x1 - S.x0, T);
        const cw = 44;
        for (let x = Math.floor(S.x0 / cw) * cw; x < S.x1; x += cw) {
          const h = hash(Math.round(x), 3.7 + S.e.p0[0] * 0.01 + S.e.p0[1] * 0.017);
          if (h < 0.14) continue; // missing
          const c = shade(MR.top, (h - 0.5) * 0.08), sunk = h > 0.86 ? T * 0.3 : 0;
          stone(g, () => rrect(g, x + 1.2, D + 0.8, cw - 2.4, T - 1.6 - sunk, 4), [x, D, cw, T], c, { d: 1.6, hk: 0.2, lk: 0.14 });
        }
      }
      lipMoss(g, S, MR.moss, 80, 0.5);
    },
  },
  mass: MR.mass,
});

// ======================================================================== 2. Flooded cellar (the Sewers)
// Brick floor gone under a skin of still water in its low half; walls of the same brick with a dark wet line.
const FC = { brick: '#ADA88E', brick2: '#A4A088', grout: '#8E8B74', water: '#6A8A84', wall: '#7F8470', top: '#9A9E88', mass: '#1F2620', wet: '#5E6A5C' };
def({
  id: 'flooded-cellar', name: 'Flooded cellar', theme: 'sewers',
  blurb: 'Brick floor half under a skin of still water; damp walls with a dark wet line.',
  floor(g, R) {
    bond(g, R, { tw: 66, th: 33, gap: 4, cols: [FC.brick, FC.brick2], grout: FC.grout, r: 5, vary: 0.035, o: { d: 1.8, hk: 0.09, lk: 0.09 } });
    // the water: big still lobes, one union, sunk a little (a dark rim on the lit side, a pale one away), laid
    // see-through on its own layer so the bricks show under it and overlaps never darken
    const pools = [];
    for (let i = 0, n = Math.max(2, Math.round(R.area / 260000)); i < n; i++) {
      const x = R.rnd() * R.W, y = R.rnd() * R.H, r = 130 + R.rnd() * 90;
      for (let k = 0; k < 4; k++) { const a = R.rnd() * TAU, d = r * 0.6 * R.rnd(); pools.push(blobPts(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.6 + R.rnd() * 0.3), r * (0.45 + R.rnd() * 0.25), R.rnd() * TAU, R.rnd, 10, 0.12)); }
    }
    const path = () => { g2.beginPath(); for (const p of pools) smooth(g2, p, true); };
    let g2 = g;
    // the wet rim: the bricks darkened just round the water's edge
    layer(g, 0.3, (lg) => { lg.fillStyle = FC.wet; lg.beginPath(); for (const p of pools) smooth(lg, p.map(([x, y], i) => { const c = p[0]; return [x, y]; }), true); lg.lineWidth = 16; lg.lineJoin = 'round'; lg.strokeStyle = FC.wet; lg.stroke(); });
    layer(g, 0.7, (lg) => { g2 = lg; bev(lg, path, litFill(lg, [0, 0, R.W, R.H], FC.water, 0.06), 3, shade(FC.water, 0.32), shade(FC.water, -0.3), true); });
    g2 = g;
    // a few soft glints, towards the light
    const [lx, ly] = LD();
    g.save(); path(); g.clip(); g.fillStyle = 'rgba(235,248,240,0.16)';
    for (let i = 0; i < pools.length; i += 3) { const c = pools[i][0]; g.beginPath(); g.ellipse(c[0] + lx * 20, c[1] + ly * 20, 30 + R.rnd() * 24, 4, Math.atan2(ly, lx) + Math.PI / 2, 0, TAU); g.fill(); }
    g.restore();
    K.edgeFade(g, R, FC.wet, 0.22, 40);
    for (const [x, y] of R.scatter(300, 30, 0.18)) if (R.rnd() < 0.5) F.grate(g, x, y, 0.8, 0, shade(FC.brick, -0.05), '#4A5046');
  },
  wall: {
    D: 15, T: 16, ink: FC.wall, top: FC.top,
    strip(g, S) {
      K.masonry({ base: FC.wall, top: FC.top, courses: 2, bw: 40, joint: 0.18 })(g, S);
      // the wet line: dark up to about a third of the face, its top edge soft
      // the wet line: the face dark to about half way, a soft ragged top; green slime streaks run down from the lip now and then
      g.fillStyle = rgba(FC.wet, 0.55); g.beginPath(); g.moveTo(S.x0, -2);
      for (let u = S.x0; u <= S.x1 + 12; u += 12) g.lineTo(u, S.D * (0.42 + 0.08 * Math.sin(u * 0.05 + S.len) + 0.05 * hash(Math.round(u), S.len)));
      g.lineTo(S.x1 + 12, -2); g.closePath(); g.fill();
      for (let u = S.rnd() * 90; u < S.len; u += 70 + S.rnd() * 110) { const w = 7 + S.rnd() * 6; g.fillStyle = rgba('#6E8A4E', 0.55); rrect(g, u, S.D * (0.25 + S.rnd() * 0.2), w, S.D, w / 2); g.fill(); }
    },
  },
  mass: FC.mass,
});

// ======================================================================== 3. Mine with rails (the Warren)
// Packed earth, one rail line from the way in to the doors, rough rock walls held up by timber.
const MN = { earth: '#BDA27E', earth2: '#AD9270', worn: '#C8AF8C', bed: '#A69479', tie: '#8E6E4E', rail: '#7E7E80', rock: '#8C7458', top: '#9E8466', mass: '#2E221A', post: '#8A6440', beam: '#9C7650' };
def({
  id: 'mine-rails', name: 'Mine with rails', theme: 'warren',
  blurb: 'Packed earth with one rail line from door to door; rough rock walls held up by timber.',
  floor(g, R) {
    base(g, R, shade(MN.earth, 0.02), shade(MN.earth2, -0.02));
    patches(g, R, { per: 0.8, r0: 70, r1: 140, col: mix(MN.worn, MN.earth, 0.45), d: 2, hk: 0.05, lk: 0.06 });
    patches(g, R, { per: 0.6, r0: 50, r1: 100, col: shade(MN.earth2, -0.04), sunk: true, d: 2, hk: 0.06, lk: 0.06 });
    edgeBand(g, R, { depth: 22, col: shade(MN.earth2, -0.06), d: 2.4, hk: 0.1, lk: 0.12 });
    track(g, R, R.routes[0], { bed: MN.bed, tie: MN.tie, rail: MN.rail });
    for (const [x, y] of R.scatter(240, 26, 0.25)) if (R.routeDist(x, y) > 60) pebbles(g, x, y, R, '#B4A088', 3);
  },
  wall: {
    D: 16, T: 18, ink: MN.rock, top: MN.top, over: 6,
    strip(g, S) {
      K.rockwall({ base: MN.rock, top: MN.top, mass: MN.mass, bw: [38, 70], over: 5 })(g, S);
      if (S.edge) shoring(g, S, { post: MN.post, beam: MN.beam, every: 190 });
    },
    ownInk: true,
  },
  mass: MN.mass,
});

// ======================================================================== 4. Library (the Spire)
// Long oak boards with a worn rug down the middle; walls of bookcases (spines on the face, the case's top beyond).
const LB = { oak: '#B08E68', oak2: '#A6855F', grout: '#8C6E4E', rug: '#7F8CA0', rug2: '#6E7A8E', rugEdge: '#B39A6A', case: '#6E4E36', caseTop: '#8A6446', mass: '#2A2030',
  books: ['#8C5A4E', '#5E7086', '#6E7E5A', '#9A8256', '#7A5A72', '#A07A5E'] };
// A rug: a soft-cornered rectangle with a band and a quiet field, lying flat with a soft shadow.
function rug(g, x, y, w, h, a, o) {
  g.save(); g.translate(x, y); g.rotate(a);
  lying(g, () => rrect(g, -w / 2, -h / 2, w, h, 6), o.edge, [-w / 2, -h / 2, w, h], { d: 1.6, sh: 2, hk: 0.1, lk: 0.1, shadow: 'rgba(30,20,20,0.16)' });
  const b = o.band ?? 12;
  stone(g, () => rrect(g, -w / 2 + b, -h / 2 + b, w - b * 2, h - b * 2, 4), [-w / 2, -h / 2, w, h], o.field, { d: 1.4, hk: -0.06, lk: -0.04 });
  if (o.inner) { g.strokeStyle = o.inner; g.lineWidth = 3; rrect(g, -w / 2 + b + 9, -h / 2 + b + 9, w - b * 2 - 18, h - b * 2 - 18, 3); g.stroke(); }
  g.restore();
}
// A runner along a route f, made of short overlapping rug lengths turned to follow the curve.
function runner(g, R, f, wid, o) {
  const pts = []; for (let t = 0.0; t <= 1.0001; t += 0.002) pts.push(f(t));
  const line = [pts[0]]; let acc = 0; for (let i = 1; i < pts.length; i++) { acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc > 8) { acc = 0; line.push(pts[i]); } }
  const sides = (s) => line.map((p, i) => { const q = line[Math.min(line.length - 1, i + 1)], r0 = line[Math.max(0, i - 1)], a = Math.atan2(q[1] - r0[1], q[0] - r0[0]); return [p[0] - Math.sin(a) * s, p[1] + Math.cos(a) * s]; });
  const band = (s0, s1) => { const A = sides(s0), B = sides(s1).reverse(); g.beginPath(); g.moveTo(...A[0]); for (const p of A) g.lineTo(...p); for (const p of B) g.lineTo(...p); g.closePath(); };
  const [lx, ly] = LD();
  g.save(); g.translate(-lx * 2, -ly * 2); g.fillStyle = 'rgba(30,20,20,0.16)'; band(-wid / 2, wid / 2); g.fill(); g.restore();
  bev(g, () => band(-wid / 2, wid / 2), o.edge, 1.6, shade(o.edge, 0.12), shade(o.edge, -0.14));
  bev(g, () => band(-wid / 2 + o.b, wid / 2 - o.b), litFill(g, [0, 0, R.W, R.H], o.field, 0.04), 1.4, shade(o.field, -0.1), shade(o.field, 0.06));
  if (o.inner) { g.strokeStyle = o.inner; g.lineWidth = 2.6; for (const s of [-1, 1]) { const A = sides(s * (wid / 2 - o.b - 8)); g.beginPath(); A.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); } }
}
def({
  id: 'library', name: 'Library', theme: 'spire',
  blurb: 'Long oak boards and a worn rug down the middle; walls of bookcases.',
  floor(g, R) {
    bond(g, R, { tw: 150, th: 34, gap: 3, cols: [LB.oak, LB.oak2], grout: LB.grout, r: 3, vary: 0.035, shift: 0.37, o: { d: 1.4, hk: 0.08, lk: 0.08 } });
    // a rug in each big stretch of floor, square to the room, kept off the walls
    for (const k of R.cells) {
      const w = Math.min(k.w * 0.55, 420), h = Math.min(k.h * 0.5, 240); if (w < 160 || h < 120) continue;
      rug(g, k.x + k.w / 2, k.y + k.h / 2, w, h, 0, { edge: LB.rugEdge, field: LB.rug, band: 14, inner: rgba(LB.rugEdge, 0.4) });
    }
    K.edgeFade(g, R, '#3A2A20', 0.14, 50);
  },
  wall: {
    D: 16, T: 16, ink: LB.case, top: LB.caseTop,
    strip(g, S) {
      const { D, T } = S, rnd = mulberry(Math.round(S.e.p0[0] * 3 + S.e.p0[1] * 7 + S.len));
      g.fillStyle = K.faceCol(shade(LB.case, -0.25), S.k); g.fillRect(S.x0, 0, S.x1 - S.x0, D);
      // the books: spines side by side, their tops at different heights, now and then a gap or one leaning
      for (let u = S.x0; u < S.x1;) {
        const bw = 5 + rnd() * 5; if (rnd() < 0.05) { u += 10 + rnd() * 14; continue; }
        const c = K.faceCol(LB.books[Math.floor(rnd() * LB.books.length)], S.k * 0.6), h = D * (0.62 + rnd() * 0.3);
        const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, shade(c, -0.22)); gr.addColorStop(1, shade(c, 0.04));
        g.fillStyle = gr; rrect(g, u + 0.4, 0, bw - 0.8, h, 1.2); g.fill();
        if (rnd() < 0.3) { g.fillStyle = rgba('#E8D7A6', 0.35); g.fillRect(u + 0.8, h * 0.55, bw - 1.6, 1.4); }
        u += bw;
      }
      // uprights every case length
      for (let u = Math.floor(S.x0 / 120) * 120; u < S.x1; u += 120) { g.fillStyle = K.faceCol(LB.case, S.k); g.fillRect(u - 3, 0, 6, D); }
      g.strokeStyle = `rgba(255,240,210,${0.12 + 0.12 * Math.max(0, S.k)})`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(S.x0, D); g.lineTo(S.x1, D); g.stroke();
      if (T > 0) { // the cases' tops: one board along, joints at each case
        stone(g, () => { g.beginPath(); g.rect(S.x0 - 4, D + 0.5, S.x1 - S.x0 + 8, T - 1); }, [0, D, 200, T], LB.caseTop, { d: 1.8, hk: 0.16, lk: 0.18, k: 0.03 });
        g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 1.3; for (let u = Math.floor(S.x0 / 120) * 120; u < S.x1; u += 120) { g.beginPath(); g.moveTo(u, D + 1); g.lineTo(u, D + T - 1); g.stroke(); }
      }
    },
  },
  mass: LB.mass,
});

// ======================================================================== 5. Throne hall (the Crypt)
// Big dark-polished flags, a wine runner from the way in to the doors; walls with piers and hanging banners.
const TH = { flag: '#A3A2AE', flag2: '#9998A6', grout: '#7E7C8C', run: '#8E5A5E', runEdge: '#B79A5E', wall: '#8A8698', top: '#A6A3B2', mass: '#2A2633', banner: '#7E4A52', trim: '#C9A65E' };
def({
  id: 'throne-hall', name: 'Throne hall', theme: 'crypt',
  blurb: 'Big polished flags and a wine runner door to door; piers and banners on the walls.',
  floor(g, R) {
    ashlar(g, R, { u: 64, gap: 4, cols: [TH.flag, TH.flag2], grout: TH.grout, r: 5, vary: 0.035, sizes: [[2, 2, 4], [2, 1, 2], [1, 2, 2], [1, 1, 1]], o: { d: 2, hk: 0.12, lk: 0.1 } });
    // the runner: straight from the way in to the far wall
    const y0 = R.din ?? R.H / 2; runner(g, R, (t) => [-30 + t * (R.W + 60), y0], 120, { edge: TH.runEdge, field: TH.run, b: 9 });
  },
  wall: {
    D: 16, T: 16, ink: TH.wall, top: TH.top,
    strip(g, S) {
      const { D, T } = S;
      K.masonry({ base: TH.wall, top: TH.top, courses: 2, bw: 48, joint: 0.15 })(g, S);
      if (!S.edge) return;
      const every = 200, n = Math.max(1, Math.round(S.len / every));
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n * S.len;
        if (false) { // a pier (dropped: at game size its ink read as stray ticks): a squared column standing out of the face, its top a cap stone
          const pw = 30, c = K.faceCol(shade(TH.wall, 0.08), S.k);
          g.fillStyle = 'rgba(16,10,24,0.18)'; g.fillRect(u - pw / 2 - 2, -8, pw + 4, 8);
          const gr = g.createLinearGradient(0, -6, 0, D); gr.addColorStop(0, shade(c, -0.16)); gr.addColorStop(1, c);
          g.fillStyle = gr; g.fillRect(u - pw / 2, -6, pw, D + 6);
          g.fillStyle = rgba('#000000', 0.12); g.fillRect(u + (S.k >= 0 ? pw / 2 - 5 : -pw / 2), -6, 5, D + 6);
          stone(g, () => rrect(g, u - pw / 2 - 3, D - 1, pw + 6, T + 1, 3), [u - pw, D, pw * 2, T], shade(TH.top, 0.05), { d: 1.6, hk: 0.2, lk: 0.16 });
          if (OUTLINES) { g.strokeStyle = S.ink; g.lineWidth = OUTLINE; g.beginPath(); g.moveTo(u - pw / 2, D); g.lineTo(u - pw / 2, -6); g.lineTo(u + pw / 2, -6); g.lineTo(u + pw / 2, D); g.stroke(); }
        } else { // a banner hanging over the face from the top, its tail on the floor's edge
          const bw = 34, c = K.faceCol(TH.banner, S.k * 0.5);
          g.fillStyle = 'rgba(16,10,24,0.16)'; g.beginPath(); g.moveTo(u - bw / 2 + 2, D + 4); g.lineTo(u + bw / 2 + 2, D + 4); g.lineTo(u + bw / 2 + 2, -4); g.lineTo(u + 2, -12); g.lineTo(u - bw / 2 + 2, -4); g.closePath(); g.fill();
          const gr = g.createLinearGradient(u - bw / 2, 0, u + bw / 2, 0); gr.addColorStop(0, shade(c, 0.08)); gr.addColorStop(1, shade(c, -0.12));
          g.fillStyle = gr; g.beginPath(); g.moveTo(u - bw / 2, D + 6); g.lineTo(u + bw / 2, D + 6); g.lineTo(u + bw / 2, -2); g.lineTo(u, -10); g.lineTo(u - bw / 2, -2); g.closePath(); g.fill();
          g.strokeStyle = TH.trim; g.lineWidth = 2; g.beginPath(); g.moveTo(u - bw / 2 + 4, D + 2); g.lineTo(u - bw / 2 + 4, -1); g.lineTo(u, -6); g.lineTo(u + bw / 2 - 4, -1); g.lineTo(u + bw / 2 - 4, D + 2); g.stroke();
          g.fillStyle = TH.trim; g.beginPath(); g.arc(u, D * 0.45, 3.4, 0, TAU); g.fill();
          stone(g, () => rrect(g, u - bw / 2 - 4, D + 4, bw + 8, 4.5, 2), [u - bw, D, bw * 2, 8], '#6E5A44', { d: 1, hk: 0.25, lk: 0.2 });
          if (OUTLINES) { g.strokeStyle = inkFor(TH.banner); g.lineWidth = OUTLINE * 0.8; g.beginPath(); g.moveTo(u - bw / 2, D + 4); g.lineTo(u - bw / 2, -2); g.lineTo(u, -10); g.lineTo(u + bw / 2, -2); g.lineTo(u + bw / 2, D + 4); g.stroke(); }
        }
      }
    },
  },
  mass: TH.mass,
});

// ======================================================================== 6. Temple (the Spire)
// Pale marble squares on the diagonal, one great faint ring inlaid under the room's middle; walls of marble with
// engaged round columns.
const TP = { m: '#E2DACB', m2: '#D9D0C0', grout: '#C4B79E', ring: '#CDB98A', wall: '#C8BDA8', top: '#E0D7C4', mass: '#3A3248', col: '#E6DED0' };
def({
  id: 'temple', name: 'Temple', theme: 'spire',
  blurb: 'Pale marble on the diagonal, one great inlaid ring under the middle; columns in the walls.',
  floor(g, R) {
    // squares turned 45 degrees: paint a straight grid in a turned frame
    g.save(); g.translate(R.W / 2, R.H / 2); g.rotate(Math.PI / 4); const big = Math.hypot(R.W, R.H) / 2 + 80;
    const RR = { ...R, W: big * 2, H: big * 2, rnd: R.rnd };
    g.translate(-big, -big);
    bond(g, RR, { tw: 74, th: 74, gap: 3, cols: [TP.m, TP.m2], grout: TP.grout, r: 4, vary: 0.03, shift: 0, o: { d: 1.6, hk: 0.12, lk: 0.08 } });
    g.restore();
    // a border of warm marble laid square along every wall, a thin gold line on its inner edge (a ring in the middle
    // read as a spell's mark on the floor, so the pattern keeps to the edges)
    for (const e of R.edges) {
      const L = e.len, q = (a, b) => [[e.p0[0] - e.o[0] * a, e.p0[1] - e.o[1] * a], [e.p1[0] - e.o[0] * a, e.p1[1] - e.o[1] * a], [e.p1[0] - e.o[0] * b, e.p1[1] - e.o[1] * b], [e.p0[0] - e.o[0] * b, e.p0[1] - e.o[1] * b]];
      const bandP = () => K.poly(g, q(-2, 40));
      stone(g, bandP, [Math.min(e.p0[0], e.p1[0]) - 40, Math.min(e.p0[1], e.p1[1]) - 40, Math.abs(e.p1[0] - e.p0[0]) + 80, Math.abs(e.p1[1] - e.p0[1]) + 80], TP.ring, { d: 1.6, hk: 0.14, lk: 0.1, k: 0.02 });
      g.strokeStyle = rgba(shade(TP.ring, -0.25), 0.5); g.lineWidth = 1.4; g.beginPath();
      for (let u = 0; u < L; u += 40) { const x = e.p0[0] + (e.p1[0] - e.p0[0]) * u / L, y = e.p0[1] + (e.p1[1] - e.p0[1]) * u / L; g.moveTo(x, y); g.lineTo(x - e.o[0] * 40, y - e.o[1] * 40); }
      g.stroke();
      g.strokeStyle = rgba('#C9A65E', 0.7); g.lineWidth = 2.4; const a = q(44, 44); g.beginPath(); g.moveTo(...a[0]); g.lineTo(...a[1]); g.stroke();
    }
    K.edgeFade(g, R, '#8A7A60', 0.1, 40);
  },
  wall: {
    D: 15, T: 16, ink: TP.wall, top: TP.top, over: 14,
    strip(g, S) {
      const { D, T } = S;
      K.masonry({ base: TP.wall, top: TP.top, courses: 1, bw: 70, joint: 0.1 })(g, S);
      if (!S.edge) return;
      const every = 170, n = Math.max(1, Math.round(S.len / every));
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n * S.len, r = 17;
        // a round column standing half out of the wall: seen from above, its round top over the face and the floor's edge
        const cy = S.D * 0.45, [cu, cv] = K.lightNow();
        g.fillStyle = 'rgba(30,20,40,0.2)'; g.beginPath(); g.arc(u - cu * 3, cy - cv * 3, r + 2, 0, TAU); g.fill();
        if (OUTLINES) { g.fillStyle = S.ink; g.beginPath(); g.arc(u, cy, r + OUTLINE, 0, TAU); g.fill(); }
        const rg = g.createRadialGradient(u + cu * r * 0.4, cy + cv * r * 0.4, 1, u, cy, r); rg.addColorStop(0, shade(TP.col, 0.12)); rg.addColorStop(1, shade(TP.col, -0.14));
        g.fillStyle = rg; g.beginPath(); g.arc(u, cy, r, 0, TAU); g.fill();
        g.strokeStyle = rgba(shade(TP.col, -0.3), 0.45); g.lineWidth = 1.4; g.beginPath(); g.arc(u, cy, r * 0.62, 0, TAU); g.stroke();
        continue;
        // a round column half out of the wall: its round body bulging over the face, its capital on the top
        g.fillStyle = 'rgba(30,20,40,0.16)'; g.beginPath(); g.ellipse(u + 1, -2, r + 3, 10, 0, 0, Math.PI, true); g.fill();
        const body = () => { g.beginPath(); g.moveTo(u - r, D + T * 0.5); g.lineTo(u - r, 0); g.ellipse(u, 0, r, 8, 0, Math.PI, 0, true); g.lineTo(u + r, D + T * 0.5); g.closePath(); };
        const gr = g.createLinearGradient(u - r, 0, u + r, 0), lu = K.LD(); const c = TP.col;
        const lit = S.k * 0.5; gr.addColorStop(0, shade(c, 0.1 + lit * 0.1)); gr.addColorStop(0.45, shade(c, 0.02)); gr.addColorStop(1, shade(c, -0.2));
        g.fillStyle = gr; body(); g.fill();
        g.strokeStyle = 'rgba(0,0,0,0.08)'; g.lineWidth = 1.4; for (const f of [-0.45, 0, 0.45]) { g.beginPath(); g.moveTo(u + f * r, -4); g.lineTo(u + f * r, D); g.stroke(); }
        stone(g, () => rrect(g, u - r - 4, D - 2, r * 2 + 8, T + 2, 4), [u - r * 2, D, r * 4, T], shade(TP.top, 0.04), { d: 1.6, hk: 0.2, lk: 0.18 });
        if (OUTLINES) { g.strokeStyle = S.ink; g.lineWidth = OUTLINE; body(); g.stroke(); }
      }
    },
  },
  mass: TP.mass,
});

// ======================================================================== 7. Ice cave (Frost Hollow)
// Big ice plates with a frosted skin, snow banked at the walls; walls of faceted blue ice with snow on top.
const IC = { ice: '#C2D5E3', ice2: '#B8CDDC', grout: '#9DB4C6', snow: '#E2EBF2', wall: '#8FAFC8', top: '#D8E5EE', mass: '#1C2836' };
def({
  id: 'ice-cave', name: 'Ice cave', theme: 'frost',
  blurb: 'Big ice plates under a frosted skin, snow banked at the walls; faceted ice walls.',
  floor(g, R) {
    plates(g, R, { S: 120, J: 34, gap: 5, cols: [IC.ice, IC.ice2], grout: IC.grout, r: 10, vary: 0.03, split: 0.2, o: { d: 2.2, hk: 0.18, lk: 0.08 },
      each: (s, box, col) => { if (R.rnd() < 0.25) { const [lx, ly] = LD(); g.save(); g.beginPath(); K.roundPoly(g, s, 10); g.clip(); g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 3; g.lineCap = 'round'; const cx = box[0] + box[2] / 2, cy = box[1] + box[3] / 2; g.beginPath(); g.moveTo(cx + lx * 30 - ly * 20, cy + ly * 30 + lx * 20); g.lineTo(cx + lx * 10 + ly * 20, cy + ly * 10 - lx * 20); g.stroke(); g.restore(); } } });
    patches(g, R, { per: 0.6, r0: 60, r1: 120, col: shade(IC.ice, 0.12), d: 2, hk: 0.1, lk: 0.08, alpha: 0.3 });
    edgeBand(g, R, { depth: 30, step: 44, col: IC.snow, d: 2.6, hk: 0.3, lk: 0.1 });
  },
  wall: {
    D: 16, T: 18, ink: IC.wall, top: IC.top, over: 6, ownInk: true,
    strip: K.rockwall({ base: IC.wall, top: IC.top, mass: IC.mass, bw: [30, 56], facets: true, over: 5, snow: '#E6EEF4' }),
  },
  mass: IC.mass,
});

// ======================================================================== 8. Lava cave (Ember Deep)
// Basalt in big plates, cooled; a few seams still glowing, and only near the walls; dark rock walls lit from their foot.
const LV = { b: '#8A7068', b2: '#81675F', grout: '#5E4842', glow: '#FF8A3C', wall: '#6A4C44', top: '#7E5E52', mass: '#1C0F0D' };
def({
  id: 'lava-cave', name: 'Lava cave', theme: 'ember',
  blurb: 'Cooled basalt plates, a few seams still glowing near the walls; dark rock lit from its foot.',
  floor(g, R) {
    plates(g, R, { S: 110, J: 26, gap: 6, cols: [LV.b, LV.b2], grout: LV.grout, r: 9, vary: 0.04, split: 0.3, o: { d: 2.2, hk: 0.12, lk: 0.1 } });
    // the warm seams: the grout lit from below, near the walls only, fading into the room
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const [x, y] of R.along(150, 10, 0.6)) { const gr = g.createRadialGradient(x, y, 0, x, y, 110); gr.addColorStop(0, 'rgba(255,110,40,0.16)'); gr.addColorStop(1, 'rgba(255,110,40,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 110, 0, TAU); g.fill(); }
    g.restore();
    for (const [x, y, e] of R.along(330, 6, 0.55)) { // a glowing crack running in from the wall's foot
      const a = Math.atan2(-e.o[1], -e.o[0]) + (R.rnd() - 0.5) * 0.9, line = wander(x, y, a, 6, 15, 0.7, R.rnd);
      g.save(); g.globalCompositeOperation = 'lighter'; const m = line[2]; const gr = g.createRadialGradient(m[0], m[1], 0, m[0], m[1], 60); gr.addColorStop(0, 'rgba(255,120,40,0.18)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.beginPath(); g.arc(m[0], m[1], 60, 0, TAU); g.fill(); g.restore();
      g.fillStyle = '#3A1E18'; g.beginPath(); taper(g, line, 11, 1.5, true); g.fill();
      g.fillStyle = LV.glow; g.beginPath(); taper(g, line, 5.5, 0.4, true); g.fill();
      g.fillStyle = '#FFD08A'; g.beginPath(); taper(g, line.slice(0, 4), 2.2, 0.2, true); g.fill();
    }
    K.edgeFade(g, R, '#2A1410', 0.12, 40);
  },
  wall: {
    D: 16, T: 18, ink: LV.wall, top: LV.top, over: 6, ownInk: true,
    strip(g, S) {
      K.rockwall({ base: LV.wall, top: LV.top, mass: LV.mass, bw: [40, 74], over: 5 })(g, S);
      // the foot lit warm from the floor
      const gr = g.createLinearGradient(0, -6, 0, S.D * 0.6); gr.addColorStop(0, 'rgba(255,120,50,0.22)'); gr.addColorStop(1, 'rgba(255,120,50,0)');
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(S.x0, -8, S.x1 - S.x0, S.D * 0.6 + 8); g.restore();
    },
  },
  mass: LV.mass,
});

// ======================================================================== 9. Crystal cave (Frost Hollow)
// Smooth dark-violet stone, worn in soft hollows; clusters of crystal growing from the walls over the lip.
const CC = { s: '#9C93AA', s2: '#918AA0', wall: '#6E6584', top: '#857C9A', mass: '#1A1624', cry: ['#9FD8E6', '#B9A8E8', '#8FC4E8'] };
function crystal(g, x, y, a, L, Wd, col) { // one prism, base at (x,y), pointing along a; lit facet towards the light
  const c = Math.cos(a), s = Math.sin(a), px = -s, py = c, tip = [x + c * L, y + s * L];
  const l = [x + px * Wd, y + py * Wd], r = [x - px * Wd, y - py * Wd], ml = [x + c * L * 0.78 + px * Wd, y + s * L * 0.78 + py * Wd], mr = [x + c * L * 0.78 - px * Wd, y + s * L * 0.78 - py * Wd];
  const [lx, ly] = K.lightNow(), litLeft = px * lx + py * ly > 0;
  const mid0 = [x + c * L * 0.1, y + s * L * 0.1];
  K.poly(g, [l, ml, tip, mr, r]); g.fillStyle = shade(col, -0.2); g.fill();
  K.poly(g, litLeft ? [l, ml, tip, mid0] : [r, mr, tip, mid0]); g.fillStyle = shade(col, 0.22); g.fill();
  if (OUTLINES) { g.strokeStyle = inkFor(col); g.lineWidth = OUTLINE * 0.8; g.lineJoin = 'round'; K.poly(g, [l, ml, tip, mr, r]); g.stroke(); }
}
def({
  id: 'crystal-cave', name: 'Crystal cave', theme: 'frost',
  blurb: 'Smooth violet stone worn in soft hollows; crystal clusters growing over the wall lips.',
  floor(g, R) {
    base(g, R, shade(CC.s, 0.03), shade(CC.s2, -0.03));
    patches(g, R, { per: 1.1, r0: 60, r1: 140, col: shade(CC.s2, -0.03), sunk: true, d: 2.4, hk: 0.08, lk: 0.08, lobes: 8 });
    patches(g, R, { per: 0.7, r0: 40, r1: 90, col: shade(CC.s, 0.05), d: 2, hk: 0.08, lk: 0.08 });
    edgeBand(g, R, { depth: 22, col: shade(CC.s2, -0.08), d: 2.2, hk: 0.08, lk: 0.1 });
    // a faint cold light where crystals stand
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const [x, y] of R.along(220, 4, 0.55)) { const gr = g.createRadialGradient(x, y, 0, x, y, 90); gr.addColorStop(0, 'rgba(140,200,255,0.12)'); gr.addColorStop(1, 'rgba(140,200,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 90, 0, TAU); g.fill(); }
    g.restore();
  },
  wall: {
    D: 16, T: 18, ink: CC.wall, top: CC.top, over: 26, ownInk: true,
    strip(g, S) {
      K.rockwall({ base: CC.wall, top: CC.top, mass: CC.mass, bw: [40, 70], facets: true, over: 5 })(g, S);
      // clusters: three to five prisms from one root at the lip, fanning out over the face towards the floor
      if (!S.edge) return;
      for (let u = 50 + S.rnd() * 90; u < S.len - 30; u += 170 + S.rnd() * 160) {
        const n = 3 + Math.floor(S.rnd() * 3), col = CC.cry[Math.floor(S.rnd() * CC.cry.length)];
        const ks = []; for (let i = 0; i < n; i++) ks.push([(i - (n - 1) / 2) * 0.45 + (S.rnd() - 0.5) * 0.2, 18 + S.rnd() * 18 - Math.abs(i - (n - 1) / 2) * 5]);
        ks.sort((a, b) => a[1] - b[1]);
        for (const [da, L] of ks) crystal(g, u + da * 16, S.D + 6, -Math.PI / 2 + da, L + 10, 6 + L * 0.12, col);
      }
    },
  },
  mass: CC.mass,
});

// ---------------------------------------------------------------- painting a room
// g: the floor cache, (0,0) the floor's corner. Paints the rock beyond, the floor (inside the cells, round the
// free-standing walls), the foot shadow, then every wall.
export function paintPlace(g, w, id, pad = 48) {
  const P = PLACES[id]; if (!P) return;
  const seed = [...id].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) | 0, 7);
  const R = K.roomOf(w, seed);
  g.save();
  K.massLumps(g, R, pad + 4, P.mass);
  g.save();
  g.beginPath(); for (const k of R.cells) g.rect(k.x, k.y, k.w, k.h); g.clip();
  g.beginPath(); g.rect(-100, -100, R.W + 200, R.H + 200); for (const b of R.blocks) g.rect(b.x - 2, b.y - 2, b.w + 4, b.h + 4); g.clip('evenodd');
  P.floor(g, R);
  F.footShadow(g, R);
  g.restore();
  K.paintWalls(g, R, P.wall, seed);
  g.restore();
}
// Preview only: every room world gets the place's painter (render.js calls w.paintGround while it fills the floor
// cache). On Object.prototype so no game file changes; set PREVIEW.id to switch.
export const PREVIEW = { id: null };
export function install() {
  if (Object.getOwnPropertyDescriptor(Object.prototype, 'paintGround')) return;
  Object.defineProperty(Object.prototype, 'paintGround', {
    configurable: true,
    get() {
      if (!PREVIEW.id || !this || !this.theme || !this.pillars || typeof this.W !== 'number') return undefined;
      const id = PREVIEW.id; return (g, w) => paintPlace(g, w, id);
    },
    set(v) { Object.defineProperty(this, 'paintGround', { value: v, writable: true, configurable: true, enumerable: true }); },
  });
}
