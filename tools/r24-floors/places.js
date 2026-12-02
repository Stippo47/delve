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
    patches(g, R, { per: 1.0, r0: 80, r1: 160, col: MN.worn, d: 2, hk: 0.05, lk: 0.06 });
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
