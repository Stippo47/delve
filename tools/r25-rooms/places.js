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
import { OUTLINE, FLOOR_PAD, SEAVOID } from '../../js/render.js'; // (round 26, lane fix26: FLOOR_PAD, SEAVOID, the game's ?floorpad / ?seavoid)
import { envVoid } from '../../js/env.js';

export const PLACES = {};
const def = (p) => { PLACES[p.id] = p; };
// an 'rgb(r,g,b)' or '#rrggbb' colour as '#rrggbb' (env.js gives either)
const toHexCol = (c) => (c[0] === '#' ? c : K.toHex(c.match(/[\d.]+/g).slice(0, 3).map(Number)));

// ---------------------------------------------------------------- shared bits
// Paint fn(lg) on a layer of its own (same transform), then lay it down at alpha a: see-through, overlaps never stack.
function layer(g, a, fn) {
  const c = document.createElement('canvas'); c.width = g.canvas.width; c.height = g.canvas.height;
  const lg = c.getContext('2d'); lg.setTransform(g.getTransform()); fn(lg);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.drawImage(c, 0, 0); g.restore(); c.width = c.height = 0;
}
// (round 25: "Moss looks a bit off in walls") moss as it grows on old masonry: long cushions along the lip, their lower
// edge in soft scallops a little way down the face, reaching back over the cap stones; and a band at the damp foot
// where it meets the floor's moss. One soft form per patch, no drips.
function lipMoss(g, S, col, every = 70, keep = 0.55) {
  const { D, T } = S;
  const patch = (u0, u1, vTop, vBot, foot) => {
    const pts = [[u0, vTop]]; const n = Math.max(2, Math.round((u1 - u0) / 16));
    for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n, f = Math.sin(Math.PI * i / n); pts.push([u, vTop + (vBot - vTop) * (0.35 + 0.65 * f) * (0.75 + S.rnd() * 0.5)]); }
    pts.push([u1, vTop]);
    const path = () => { g.beginPath(); g.moveTo(u0, vTop); for (let i = 1; i < pts.length - 1; i++) { const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; g.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); } g.lineTo(u1, vTop); g.closePath(); };
    bev(g, path, shade(col, foot ? -0.04 : 0), 1.8, shade(col, 0.12), shade(col, -0.16));
  };
  for (let u = S.x0 + S.rnd() * every; u < S.x1; u += every * (0.8 + S.rnd() * 0.9)) {
    if (S.rnd() > keep) continue;
    const w = 40 + S.rnd() * 60; patch(u, u + w, D + T * 0.6, D - 6 - S.rnd() * 8, false);
  }
  for (let u = S.x0 + S.rnd() * every; u < S.x1; u += every * (1 + S.rnd())) {
    if (S.rnd() > keep * 0.8) continue;
    const w = 30 + S.rnd() * 50; patch(u, u + w, -2, 5 + S.rnd() * 6, true);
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
    // (round 25: "Idk if u like the stacked puddle look") each puddle is one still shape now, not four lobes heaped
    // together; big and small, kept apart from each other, lying long the way the floor runs
    const pools = [], spots = [];
    for (let i = 0, n = Math.max(3, Math.round(R.area / 160000)), tries = 0; spots.length < n && tries < 200; tries++) {
      const big = R.rnd() < 0.5, rx = big ? 110 + R.rnd() * 60 : 45 + R.rnd() * 35, ry = rx * (0.45 + R.rnd() * 0.2);
      const x = R.rnd() * R.W, y = R.rnd() * R.H;
      if (!R.inCell(x, y, 40) || spots.some(([a, b, r]) => Math.hypot(a - x, b - y) < r + rx + 50)) continue;
      spots.push([x, y, rx]); pools.push(blobPts(x, y, rx, ry, (R.rnd() - 0.5) * 0.5 + (R.rnd() < 0.5 ? 0 : Math.PI / 2), R.rnd, 12, 0.08));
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
    // (round 25: "Walls meh") rough rock held up by proper timber sets now that the face has height.
    // (p25-rooms: "the posts on the side walls read as pegs") a post alone on a face seen side-on is a short stub. Each
    // set is now one frame you can follow: a heavy post standing on the floor's edge, up the whole face into a
    // cap beam that runs along the lip over every post, and boards laid behind the posts (lagging) holding back the rock
    // over most of each bay's height, so the timber reads as one structure along the wall, not pegs stuck in it.
    D: 16, T: 18, ink: MN.rock, top: MN.top, over: 8,
    strip(g, S) {
      K.rockwall({ base: MN.rock, top: MN.top, mass: MN.mass, bw: [44, 80], over: 5 })(g, S);
      if (!S.edge) return;
      const { D } = S, [lu, lv] = K.lightNow(), ink = rgba(shade(MN.post, -0.62), 0.85);
      const wood = (x, y, w, h, c, along, o = {}) => { // one squared timber, lit across its width, its shadow on what is behind
        const gr = along ? g.createLinearGradient(0, y, 0, y + h) : g.createLinearGradient(x, 0, x + w, 0), l = along ? lv : lu;
        gr.addColorStop(0, shade(c, l < 0 ? 0.14 : -0.22)); gr.addColorStop(1, shade(c, l < 0 ? -0.22 : 0.14));
        if (o.sh !== false) { g.fillStyle = 'rgba(20,12,8,0.34)'; rrect(g, x - lu * 3.2, y - lv * 3.2, w, h, 2); g.fill(); }
        if (OUTLINES) { g.fillStyle = ink; rrect(g, x - 1.2, y - 1.2, w + 2.4, h + 2.4, 3); g.fill(); }
        g.fillStyle = gr; rrect(g, x, y, w, h, 2); g.fill();
        g.strokeStyle = rgba(shade(c, -0.45), 0.3); g.lineWidth = 1.1; g.beginPath(); // one grain line down its length
        if (along) { g.moveTo(x + 8, y + h * 0.5); g.lineTo(x + w - 8, y + h * 0.5); } else { g.moveTo(x + w * 0.5, y + 6); g.lineTo(x + w * 0.5, y + h - 6); }
        g.stroke();
      };
      const posts = [];
      for (let u = 70 + S.rnd() * 30; u < S.len - 40; u += 128 + S.rnd() * 24) if (!K.nearDoor(S, u, 84)) posts.push(u);
      // lagging: two or three boards across the upper bay between neighbouring posts, behind them
      for (let i = 0; i + 1 < posts.length; i++) {
        const a = posts[i], b = posts[i + 1]; if (b - a > 190 || S.rnd() < 0.33) continue;
        const nb = S.rnd() < 0.35 ? 3 : 4;
        for (let k = 0; k < nb; k++) { const v = D - 15.5 - k * 7.4, sk = (S.rnd() - 0.5) * 6; wood(a + sk, v, b - a, 6.6, shade(MN.beam, -0.1 + (S.rnd() - 0.5) * 0.1), true, { sh: k === nb - 1 }); }
      }
      for (const u of posts) {
        wood(u - 9, -4, 18, D - 3, MN.post, false); // the post, from the floor up into the cap beam
      }
      // the cap beam over the posts' heads along the lip, broken where a door stands
      for (let a = S.x0; a < S.x1;) {
        let b = a; while (b < S.x1 && !K.nearDoor(S, b, 70)) b += 6;
        if (b - a > 20) wood(a, D - 9, b - a, 13, MN.beam, true);
        a = b + 6; while (a < S.x1 && K.nearDoor(S, a, 70)) a += 6;
      }
    },
    blockTop: K.rockTop({ top: MN.top }),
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
    // (round 25: "Carpets too regular") rugs of different sizes, shapes and colours, laid where they fall: some long,
    // some near square, a few turned a little, off-centre, none in some stretches; never two the same side by side
    const RUGS = [[LB.rug, LB.rugEdge], ['#8E6258', '#B89A6A'], ['#6E7E62', '#B3A274'], ['#8A7A9A', '#BFA878']];
    let last = -1;
    for (const k of R.cells) {
      const n = k.w * k.h > 200000 ? (R.rnd() < 0.5 ? 2 : 1) : (R.rnd() < 0.75 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        let ci = Math.floor(R.rnd() * RUGS.length); if (ci === last) ci = (ci + 1) % RUGS.length; last = ci;
        const long = R.rnd() < 0.5, w = long ? 200 + R.rnd() * 160 : 140 + R.rnd() * 70, h = long ? 110 + R.rnd() * 40 : w * (0.7 + R.rnd() * 0.25);
        const ww = Math.min(w, k.w - 90), hh = Math.min(h, k.h - 90); if (ww < 100 || hh < 80) continue;
        const cx = k.x + 45 + ww / 2 + R.rnd() * (k.w - 90 - ww), cy = k.y + 45 + hh / 2 + R.rnd() * (k.h - 90 - hh);
        if (!R.free(cx, cy, 30)) continue;
        const [field, edge] = RUGS[ci], a = (R.rnd() < 0.35 ? (R.rnd() - 0.5) * 0.3 : 0) + (R.rnd() < 0.3 ? Math.PI / 2 : 0);
        rug(g, cx, cy, ww, hh, a, { edge, field, band: 10 + R.rnd() * 6, inner: R.rnd() < 0.6 ? rgba(edge, 0.4) : null });
      }
    }
    K.edgeFade(g, R, '#3A2A20', 0.14, 50);
  },
  wall: {
    D: 16, T: 16, ink: LB.case, top: LB.caseTop,
    strip(g, S) {
      const { D, T } = S, rnd = mulberry(Math.round(S.e.p0[0] * 3 + S.e.p0[1] * 7 + S.len));
      g.fillStyle = K.faceCol(shade(LB.case, -0.25), S.k * 0.4); g.fillRect(S.x0, 0, S.x1 - S.x0, D);
      // (round 25) the cases are as tall as the doors now: two shelves of books, a shelf board under each row
      const rows = D > 30 ? 2 : 1, rh = D / rows;
      for (let r = 0; r < rows; r++) {
        const v0 = r * rh;
        g.fillStyle = K.faceCol(shade(LB.case, 0.05), S.k * 0.4); g.fillRect(S.x0, v0, S.x1 - S.x0, 3); // the shelf board under the row
        for (let u = S.x0; u < S.x1;) {
          const bw = 5 + rnd() * 5; if (rnd() < 0.06) { u += 10 + rnd() * 14; continue; }
          const c = K.faceCol(LB.books[Math.floor(rnd() * LB.books.length)], S.k * 0.25), h = (rh - 4) * (0.66 + rnd() * 0.3);
          const gr = g.createLinearGradient(0, v0 + 3, 0, v0 + 3 + h); gr.addColorStop(0, shade(c, -0.2)); gr.addColorStop(1, shade(c, 0.03));
          g.fillStyle = gr; rrect(g, u + 0.4, v0 + 3, bw - 0.8, h, 1.2); g.fill();
          if (rnd() < 0.3) { g.fillStyle = rgba('#E8D7A6', 0.3); g.fillRect(u + 0.8, v0 + 3 + h * 0.55, bw - 1.6, 1.4); }
          u += bw;
        }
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
    // (round 25: "Don't like walls") a hall's wall, as tall as the doors: a dark plinth at the foot, big dressed
    // courses, a moulded cornice at the lip; long banners hang from the cornice down the face (never by a door)
    D: 16, T: 16, ink: TH.wall, top: TH.top,
    strip(g, S) {
      const { D, T } = S, [lu, lv] = K.lightNow();
      K.masonry({ base: TH.wall, top: TH.top, courses: S.block ? 2 : 3, bw: 64, joint: 0.12, lip: 0 })(g, { ...S, T: 0 });
      // the plinth: a darker course standing a little proud at the foot
      const pl = Math.min(8, D * 0.2);
      g.fillStyle = K.faceCol(shade(TH.wall, -0.22), S.k); g.fillRect(S.x0, 0, S.x1 - S.x0, pl);
      g.fillStyle = rgba('#FFFFFF', 0.08 + 0.08 * Math.max(0, S.k)); g.fillRect(S.x0, pl - 1.4, S.x1 - S.x0, 1.4);
      // the cornice: a lighter moulding under the lip, a shade line beneath it
      g.fillStyle = 'rgba(16,10,24,0.16)'; g.fillRect(S.x0, D - 7, S.x1 - S.x0, 2.5);
      g.fillStyle = K.faceCol(shade(TH.top, -0.04), S.k); g.fillRect(S.x0, D - 5, S.x1 - S.x0, 5);
      if (T > 0) K.capStones(g, S, { top: TH.top, cw: 64, capR: 3 });
      if (!S.edge) return;
      const n = Math.max(1, Math.round(S.len / 190));
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n * S.len; if (K.nearDoor(S, u, 96)) continue;
        const bw = 19, v1 = D - 5, v0 = 2, c = K.faceCol(TH.banner, S.k * 0.35);
        const shape = () => { g.beginPath(); g.moveTo(u - bw / 2, v1); g.lineTo(u + bw / 2, v1); g.lineTo(u + bw / 2, v0); g.lineTo(u, v0 + 6); g.lineTo(u - bw / 2, v0); g.closePath(); }; // a swallowtail at the floor end
        g.fillStyle = 'rgba(16,10,24,0.22)'; g.save(); g.translate(-lu * 2.5, -lv * 2.5); shape(); g.fill(); g.restore();
        const gr = g.createLinearGradient(u - bw / 2, 0, u + bw / 2, 0); gr.addColorStop(0, shade(c, 0.06)); gr.addColorStop(0.5, shade(c, -0.02)); gr.addColorStop(1, shade(c, -0.14));
        g.fillStyle = gr; shape(); g.fill();
        // a gold border painted on, and a plain gold sun in the field
        g.strokeStyle = rgba(TH.trim, 0.85); g.lineWidth = 1.8; g.lineJoin = 'round'; g.beginPath(); g.moveTo(u - bw / 2 + 3.5, v1 - 2); g.lineTo(u - bw / 2 + 3.5, v0 + 4); g.lineTo(u, v0 + 9); g.lineTo(u + bw / 2 - 3.5, v0 + 4); g.lineTo(u + bw / 2 - 3.5, v1 - 2); g.stroke();
        g.fillStyle = rgba(TH.trim, 0.9); g.beginPath(); g.arc(u, (v0 + v1) / 2 + 4, 3.4, 0, TAU); g.fill();
        // the rod it hangs from, its ends on the cornice
        stone(g, () => rrect(g, u - bw / 2 - 4, v1 - 1, bw + 8, 4, 2), [u - bw, v1 - 2, bw * 2, 6], '#7A6448', { d: 1, hk: 0.18, lk: 0.2 });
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
    // (round 25: "Don't like walls") the round discs read as buttons. The wall is as tall as the doors now, so the
    // columns stand up the face as columns do: a base at the foot, a round shaft lit across, a capital under the lip
    D: 15, T: 16, ink: TP.wall, top: TP.top,
    strip(g, S) {
      const { D, T } = S, [lu] = K.lightNow();
      K.masonry({ base: TP.wall, top: TP.top, courses: 2, bw: 90, joint: 0.08 })(g, S);
      if (!S.edge) return;
      const n = Math.max(1, Math.round(S.len / 150));
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n * S.len; if (K.nearDoor(S, u, 92)) continue;
        const r = 10, col = K.faceCol(TP.col, S.k * 0.4);
        // its shadow on the wall, away from the light
        g.fillStyle = 'rgba(40,30,40,0.16)'; g.fillRect(u - r - lu * 5, 0, r * 2, D);
        // the shaft: lit across its roundness, three faint flutes
        const gr = g.createLinearGradient(u - r, 0, u + r, 0), a = lu < 0;
        gr.addColorStop(0, shade(col, a ? 0.14 : -0.2)); gr.addColorStop(0.4, shade(col, a ? 0.08 : -0.04)); gr.addColorStop(1, shade(col, a ? -0.2 : 0.14));
        g.fillStyle = gr; g.fillRect(u - r, 0, r * 2, D);
        g.strokeStyle = 'rgba(60,50,40,0.1)'; g.lineWidth = 1.2; for (const f of [-0.5, 0, 0.5]) { g.beginPath(); g.moveTo(u + f * r, 6); g.lineTo(u + f * r, D - 6); g.stroke(); }
        // the base and the capital: a block wider than the shaft at each end
        for (const [v, h] of [[0, 5], [D - 6, 6]]) {
          const bg = g.createLinearGradient(u - r - 4, 0, u + r + 4, 0); bg.addColorStop(0, shade(col, a ? 0.12 : -0.14)); bg.addColorStop(1, shade(col, a ? -0.14 : 0.12));
          g.fillStyle = bg; g.fillRect(u - r - 4, v, r * 2 + 8, h);
          g.fillStyle = 'rgba(40,30,40,0.14)'; g.fillRect(u - r - 4, v + (v ? -1.5 : h), r * 2 + 8, 1.5);
        }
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
    blockTop: K.rockTop({ top: '#C8D8E4' }),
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
    // (round 25: "the cracks are separate from the cracks in the ground") the glow now runs in the floor's own seams:
    // the joints between the basalt plates near the walls are still hot, each glowing run starting where a seam meets
    // the wall and going on up the wall's face as a crack (R.lava, read by the wall strip)
    const S0 = 140, J = 30, nx = Math.ceil(R.W / S0) + 2, ny = Math.ceil(R.H / S0) + 2, P = [];
    for (let j = -1; j <= ny; j++) for (let i = -1; i <= nx; i++) P[(j + 1) * (nx + 3) + i + 1] = [i * S0 + (R.rnd() - 0.5) * 2 * J, j * S0 + (R.rnd() - 0.5) * 2 * J];
    const at = (i, j) => P[(j + 1) * (nx + 3) + i + 1];
    g.fillStyle = LV.grout; g.fillRect(-10, -10, R.W + 20, R.H + 20);
    for (let j = -1; j < ny; j++) for (let i = -1; i < nx; i++) {
      const pts = K.shrink([at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], 3.5), col = shade(R.rnd() < 0.5 ? LV.b : LV.b2, (R.rnd() - 0.5) * 0.06);
      stone(g, () => K.roundPoly(g, pts, 16), K.boxOf(pts), col, { d: 2.4, hk: 0.1, lk: 0.12 });
    }
    // hot runs: walks along the plate grid from a corner that lies just inside the wall, two to four seams long
    const inside = (p) => R.inCell(p[0], p[1], 0) && !R.blocks.some((b) => p[0] > b.x && p[0] < b.x + b.w && p[1] > b.y && p[1] < b.y + b.h);
    const runs = []; R.lava = [];
    for (let j = -1; j <= ny; j++) for (let i = -1; i <= nx; i++) {
      const p = at(i, j); if (!p || inside(p) || R.rnd() > 0.22) continue;
      const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [i + a, j + b]).filter(([a, b]) => at(a, b) && inside(at(a, b)));
      if (!nb.length) continue;
      let [ci, cj] = nb[Math.floor(R.rnd() * nb.length)]; const walk = [p, at(ci, cj)];
      for (let k = 0, n = R.rnd() < 0.4 ? 1 : 0; k < n; k++) {
        const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [ci + a, cj + b]).filter(([a, b]) => at(a, b) && inside(at(a, b)) && !walk.includes(at(a, b)) && R.wallDist(...at(a, b)) > R.wallDist(...at(ci, cj)) - 10);
        if (!opts.length) break; [ci, cj] = opts[Math.floor(R.rnd() * opts.length)]; walk.push(at(ci, cj));
      }
      runs.push(walk);
      // where the run's first seam crosses the wall's foot
      const [q0, q1] = walk;
      for (const e of R.edges) {
        const d0 = (q0[0] - e.p0[0]) * e.o[0] + (q0[1] - e.p0[1]) * e.o[1], d1 = (q1[0] - e.p0[0]) * e.o[0] + (q1[1] - e.p0[1]) * e.o[1];
        if (d0 <= 0 || d1 > 0) continue;
        const t = d0 / (d0 - d1), x = q0[0] + (q1[0] - q0[0]) * t, y = q0[1] + (q1[1] - q0[1]) * t, u = (x - e.p0[0]) * e.d[0] + (y - e.p0[1]) * e.d[1];
        if (u > 8 && u < e.len - 8) { R.lava.push({ e, u, lean: Math.max(-0.8, Math.min(0.8, ((q0[0] - q1[0]) * e.d[0] + (q0[1] - q1[1]) * e.d[1]) / (Math.abs(d0 - d1) + 1))) }); break; }
      }
    }
    // the warm light the hot seams throw, then the seams: a dark crust, the hot core, white-hot nearest the wall
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const wk of runs) for (const p of wk.slice(0, 2)) { const gr = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], 90); gr.addColorStop(0, 'rgba(255,110,40,0.14)'); gr.addColorStop(1, 'rgba(255,110,40,0)'); g.fillStyle = gr; g.beginPath(); g.arc(p[0], p[1], 90, 0, TAU); g.fill(); }
    g.restore();
    for (const wk of runs) {
      g.lineCap = 'round'; g.lineJoin = 'round';
      const seg = (w, col, n) => { g.strokeStyle = col; g.beginPath(); g.moveTo(...wk[0]); for (let k = 1; k < Math.min(wk.length, n); k++) g.lineTo(...wk[k]); };
      // the run as one line, thinning to nothing at its far end (a taper along the seams)
      const line = []; for (let k = 1; k < wk.length; k++) for (let t = 0; t < 1; t += 0.1) line.push([wk[k - 1][0] + (wk[k][0] - wk[k - 1][0]) * t, wk[k - 1][1] + (wk[k][1] - wk[k - 1][1]) * t]);
      line.push(wk[wk.length - 1]);
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,110,40,0.16)'; g.lineWidth = 22; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); line.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); g.lineWidth = 12; g.stroke(); g.restore();
      g.fillStyle = '#3A1E18'; g.beginPath(); taper(g, line, 12, 6, true); g.fill();
      g.fillStyle = LV.glow; g.beginPath(); taper(g, line, 7, 2, true); g.fill();
      g.fillStyle = '#FFD08A'; g.beginPath(); taper(g, line.slice(0, 8), 2, 0, true); g.fill();
    }
    K.edgeFade(g, R, '#2A1410', 0.12, 40);
  },
  wall: {
    D: 16, T: 18, ink: LV.wall, top: LV.top, over: 6, ownInk: true, blockTop: K.rockTop({ top: LV.top }),
    strip(g, S) {
      K.rockwall({ base: LV.wall, top: LV.top, mass: LV.mass, bw: [40, 74], over: 5 })(g, S);
      // (round 25) each hot seam of the floor goes on up the face as a crack, the same crust and core, dying out high up
      for (const c of (S.R && S.R.lava) || []) if (c.e === S.e) {
        const rnd = mulberry(Math.round(c.u * 31)), line = [[c.u, -6]]; let u = c.u;
        for (let v = 6; v < S.D * 0.8; v += 7) { u += (rnd() - 0.5) * 7 + c.lean * 2; line.push([u, v]); }
        g.lineCap = 'round'; g.lineJoin = 'round';
        g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,110,40,0.14)'; g.lineWidth = 18; g.lineCap = 'round'; g.beginPath(); line.slice(0, 5).forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); g.restore();
        g.fillStyle = '#2A1410'; g.beginPath(); taper(g, line, 12, 3, true); g.fill();
        g.fillStyle = LV.glow; g.beginPath(); taper(g, line, 7, 0.8, true); g.fill();
        g.fillStyle = '#FFD08A'; g.beginPath(); taper(g, line.slice(0, 3), 1.8, 0.3, true); g.fill();
      }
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
// (round 25: "stacking different shards on top of each other doesn't look good") one clean crystal: a six-sided prism
// seen side-on, three long faces (lit, middle, shaded) running into a short pointed tip; base at (x,y), pointing along a
function crystal(g, x, y, a, L, Wd, col, sunk = 0) { // sunk: how much of its length darkens into the rock it grows from
  const c = Math.cos(a), s = Math.sin(a), px = -s, py = c, P = (t, w) => [x + c * t + px * w, y + s * t + py * w];
  const tipAt = L - Wd * 0.9, out = [P(0, -Wd * 0.8), P(tipAt, -Wd), P(L, 0), P(tipAt, Wd), P(0, Wd * 0.8)];
  const [lx, ly] = K.lightNow(), side = px * lx + py * ly > 0 ? 1 : -1; // which long side faces the light
  if (OUTLINES) { g.strokeStyle = inkFor(col); g.lineWidth = OUTLINE * 1.6; g.lineJoin = 'round'; K.poly(g, out); g.stroke(); }
  K.poly(g, out); g.fillStyle = shade(col, -0.05); g.fill(); // the middle face
  K.poly(g, [P(0, side * Wd * 0.8), P(tipAt, side * Wd), P(L, 0), P(tipAt * 0.98, side * Wd * 0.35), P(0, side * Wd * 0.3)]); g.fillStyle = shade(col, 0.2); g.fill();
  K.poly(g, [P(0, -side * Wd * 0.8), P(tipAt, -side * Wd), P(L, 0), P(tipAt * 0.98, -side * Wd * 0.35), P(0, -side * Wd * 0.3)]); g.fillStyle = shade(col, -0.24); g.fill();
  if (sunk > 0) { // the foot fades into the crevice's dark (its ink too)
    const gr = g.createLinearGradient(x, y, x + c * L * sunk, y + s * L * sunk); gr.addColorStop(0, 'rgba(18,14,30,0.85)'); gr.addColorStop(1, 'rgba(18,14,30,0)');
    g.save(); g.lineWidth = OUTLINE * 3.4; g.lineJoin = 'round'; K.poly(g, out); g.clip(); g.fillStyle = gr; g.fillRect(x - L - Wd * 2, y - L - Wd * 2, (L + Wd * 2) * 2, (L + Wd * 2) * 2); g.restore();
  }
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
    D: 16, T: 18, ink: CC.wall, top: CC.top, over: 26, ownInk: true, blockTop: K.rockTop({ top: CC.top }),
    strip(g, S) {
      K.rockwall({ base: CC.wall, top: CC.top, mass: CC.mass, bw: [40, 70], facets: true, over: 5 })(g, S);
      // (round 25) a crystal now and then, growing out of the face towards the floor.
      // (p25-rooms, the crystal lesson re-checked: "stacking different shards on top of each other doesn't look good")
      // the smaller crystal that sometimes stood beside a big one is gone: one clean crystal per spot, a little bigger,
      // its foot sunk in a lump of the wall's own rock so it grows out of the wall instead of lying on it; one hue per
      // spot, mostly the cave's ice blue
      if (!S.edge) return;
      for (let u = 60 + S.rnd() * 80; u < S.len - 40; u += 170 + S.rnd() * 130) {
        if (K.nearDoor(S, u, 96) || K.nearBlock(S, u, 40)) continue;
        const col = S.rnd() < 0.75 ? CC.cry[0] : CC.cry[1], lean = (S.rnd() - 0.5) * 0.4;
        const L = 40 + S.rnd() * 6, Wd = 13 + S.rnd() * 2, v0 = S.D * 0.86;
        // it grows out of a crevice: a soft dark hollow in the face round its foot, and the crystal darkening into it,
        // so its end is lost in the rock (no cap, no cut end)
        const cg = g.createRadialGradient(u, v0, 0, u, v0, Wd * 1.7); cg.addColorStop(0, 'rgba(18,14,30,0.6)'); cg.addColorStop(0.55, 'rgba(18,14,30,0.35)'); cg.addColorStop(1, 'rgba(18,14,30,0)');
        g.fillStyle = cg; g.beginPath(); g.ellipse(u, v0, Wd * 1.7, Wd * 1.1, 0, 0, TAU); g.fill();
        crystal(g, u, v0, -Math.PI / 2 + lean, L, Wd, col, 0.42);
      }
    },
  },
  mass: CC.mass,
});

// ======================================================================== 10. Sewer works (the Sewers, a redo)
// Big worn setts and a shallow gutter down the middle with a trickle in it; brick walls with arched outfalls.
const SR = { sett: '#A9AE98', sett2: '#A1A790', grout: '#7E8470', gut: '#8E9480', trickle: '#6E8C84', wall: '#80866E', top: '#9AA086', mass: '#1E2620', slime: '#7E9A56' };
def({
  id: 'sewer-works', name: 'Sewer works', theme: 'sewers',
  blurb: 'Big worn setts, a shallow gutter with a trickle down the middle; brick walls with arched outfalls.',
  floor(g, R) {
    ashlar(g, R, { u: 48, gap: 5, cols: [SR.sett, SR.sett2], grout: SR.grout, r: 9, vary: 0.04, sizes: [[1, 1, 4], [2, 1, 2], [1, 2, 1]], o: { d: 2.2, hk: 0.1, lk: 0.1 } });
    // the gutter: a sunk stone channel straight along the room from the way in, a thin trickle of water in its bed
    const y = R.din ?? R.H / 2, gw = 40;
    bev(g, () => { g.beginPath(); g.rect(-40, y - gw / 2, R.W + 80, gw); }, litFill(g, [0, y - gw / 2, R.W, gw], SR.gut, 0.04), 3, shade(SR.gut, 0.14), shade(SR.gut, -0.2), true);
    g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 1.4; for (let x = 0; x < R.W; x += 64) { g.beginPath(); g.moveTo(x, y - gw / 2 + 2); g.lineTo(x, y + gw / 2 - 2); g.stroke(); }
    const line = []; for (let x = -40; x <= R.W + 40; x += 20) line.push([x, y + Math.sin(x * 0.02) * 3]);
    g.fillStyle = rgba(SR.trickle, 0.8); g.beginPath(); taper(g, line, 14, 14, true); g.fill();
    g.strokeStyle = 'rgba(220,240,230,0.25)'; g.lineWidth = 1.6; g.setLineDash([18, 30]); g.beginPath(); line.forEach((p, i) => (i ? g.lineTo(p[0], p[1] - 3) : g.moveTo(p[0], p[1] - 3))); g.stroke(); g.setLineDash([]);
    K.edgeFade(g, R, '#3E4A36', 0.16, 46);
    for (const [x, yy] of R.scatter(300, 30, 0.2)) if (Math.abs(yy - y) > 80) F.grate(g, x, yy, 0.8, 0, shade(SR.sett, -0.04), '#46503F');
  },
  wall: {
    D: 16, T: 16, ink: SR.wall, top: SR.top, over: 4,
    strip(g, S) {
      const { D } = S;
      K.masonry({ base: SR.wall, top: SR.top, courses: 2, bw: 34, joint: 0.18 })(g, S);
      if (!S.edge) return;
      // outfalls: a dark arched mouth at the wall's foot, a stone ring round it, a green stain running out of it
      for (let u = 90 + S.rnd() * 80; u < S.len - 60; u += 260 + S.rnd() * 120) {
        const r = 12;
        g.fillStyle = rgba(SR.slime, 0.45); g.beginPath(); g.ellipse(u, -2, r * 1.2, 9, 0, 0, TAU); g.fill();
        stone(g, () => { g.beginPath(); g.arc(u, 0, r + 5, Math.PI, 0, true); g.lineTo(u + r + 5, -1); g.lineTo(u - r - 5, -1); g.closePath(); }, [u - 20, 0, 40, 20], shade(SR.top, 0.04), { d: 1.4, hk: 0.2, lk: 0.18 });
        g.fillStyle = '#1C221C'; g.beginPath(); g.arc(u, 0, r, Math.PI, 0, true); g.closePath(); g.fill();
        g.fillStyle = rgba(SR.slime, 0.6); g.beginPath(); g.ellipse(u, 1, r * 0.8, 3, 0, 0, TAU); g.fill();
        if (OUTLINES) { g.strokeStyle = S.ink; g.lineWidth = OUTLINE * 0.8; g.beginPath(); g.arc(u, 0, r + 5, Math.PI, 0, true); g.stroke(); }
        void D;
      }
    },
  },
  mass: SR.mass,
});

// ======================================================================== 11. Forest clearing (the Wildwood)
// Short grass with soft sunlit dapples and clover, a few flowers only by the edges; walls of thick bushes.
// (round 25: forest clearing marked PROBLEM) the hedge of round clumps read as a cobbled chain and the sun pools as
// stains. Now the wall is the forest's edge, as tall as the doors: tree trunks standing up the face out of ferns at
// their feet, the canopy's edge hanging down over the top of the face. The floor is plain short grass and clover.
function forestwall(o) {
  return (g, S) => {
    const { D, T } = S, rnd = mulberry(Math.round(S.e.p0[0] * 3 + S.e.p0[1] * 7 + S.len)), [lu, lv] = K.lightNow();
    // the dark under the trees
    const bg = g.createLinearGradient(0, 0, 0, D); bg.addColorStop(0, shade(o.under, -0.1)); bg.addColorStop(1, shade(o.under, -0.35));
    g.fillStyle = bg; g.fillRect(S.x0, -2, S.x1 - S.x0, D + T + 4);
    // trunks, lit across their roundness
    for (let u = S.x0 + rnd() * 30; u < S.x1; u += 34 + rnd() * 40) {
      const w = 11 + rnd() * 8, c = K.faceCol(shade(o.bark, (rnd() - 0.5) * 0.12), S.k * 0.3), gr = g.createLinearGradient(u - w / 2, 0, u + w / 2, 0);
      gr.addColorStop(0, shade(c, lu < 0 ? 0.12 : -0.25)); gr.addColorStop(1, shade(c, lu < 0 ? -0.25 : 0.12));
      g.fillStyle = gr; g.beginPath(); g.moveTo(u - w / 2 - 3, 0); g.quadraticCurveTo(u - w / 2, 4, u - w / 2, 10); g.lineTo(u - w / 2, D); g.lineTo(u + w / 2, D); g.lineTo(u + w / 2, 10); g.quadraticCurveTo(u + w / 2, 4, u + w / 2 + 3, 0); g.closePath(); g.fill();
    }
    // the canopy's edge: big leafy lobes hanging down from the top over the upper face
    const lobe = (cv, col, r0) => { for (let u = S.x0 - 10; u < S.x1 + 20;) { const r = r0 + rnd() * r0 * 0.5, cy = cv - rnd() * 4; const pts = blobPts(u, cy, r, r * 0.8, 0, rnd, 9, 0.14); bev(g, () => smooth(g, pts), col, 2.2, shade(col, 0.12), shade(col, -0.14)); u += r * 1.3; } };
    lobe(D + T * 0.6, shade(o.leaf, -0.12), 14);
    lobe(D - 4, o.leaf, 12);
    // ferns and undergrowth at the trees' feet, leaning out a little over the grass
    for (let u = S.x0 + rnd() * 20; u < S.x1; u += 26 + rnd() * 30) {
      const r = 9 + rnd() * 6, col = shade(o.fern, (rnd() - 0.5) * 0.1), pts = blobPts(u, 3, r * 1.2, r * 0.75, 0, rnd, 9, 0.22);
      g.fillStyle = 'rgba(16,24,8,0.25)'; g.save(); g.translate(-lu * 2, -lv * 2); g.beginPath(); smooth(g, pts); g.fill(); g.restore();
      bev(g, () => smooth(g, pts), col, 2, shade(col, 0.14), shade(col, -0.14));
    }
  };
}
const FO = { grass: '#A6B474', grass2: '#97A766', clover: '#93A462', under: '#3E4A2A', bark: '#6E5A44', leaf: '#5E7A3C', fern: '#7A9448', mass: '#1C2814', flower: ['#F2E6C8', '#E8C860', '#D8A8C8'] };
def({
  id: 'forest-clearing', name: 'Forest clearing', theme: 'wildwood',
  blurb: 'Short grass and clover in a clearing; the forest edge for walls: trunks, ferns at their feet, the canopy over.',
  floor(g, R) {
    base(g, R, shade(FO.grass, 0.02), shade(FO.grass2, -0.03));
    patches(g, R, { per: 0.9, r0: 50, r1: 110, col: FO.clover, d: 1.6, hk: 0.05, lk: 0.07, lobes: 11, wob: 0.25 });
    // the trees' shade lies along the edge, and their leaves drift onto the grass there
    K.edgeFade(g, R, '#2E3A1C', 0.2, 60);
    for (const [x, y] of R.along(60, () => 6 + R.rnd() * 30, 0.6)) leaves(g, x, y, R, ['#B9A05E', '#A98457', '#8FA25E'], 2);
    for (const [x, y] of R.along(170, () => 14 + R.rnd() * 26, 0.4)) {
      const col = FO.flower[Math.floor(R.rnd() * FO.flower.length)];
      for (let i = 0; i < 2; i++) { const px = x + (R.rnd() - 0.5) * 20, py = y + (R.rnd() - 0.5) * 20;
        lying(g, () => { g.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; g.moveTo(px + Math.cos(a) * 3.2 + 2.4, py + Math.sin(a) * 3.2); g.arc(px + Math.cos(a) * 3.2, py + Math.sin(a) * 3.2, 2.4, 0, TAU); } }, col, [px - 6, py - 6, 12, 12], { d: 0.8, sh: 1, hk: 0.08, lk: 0.08 });
        g.fillStyle = '#C89A3A'; g.beginPath(); g.arc(px, py, 1.5, 0, TAU); g.fill(); }
    }
  },
  wall: { D: 18, T: 18, ink: FO.under, top: FO.leaf, strip: forestwall(FO),
    blockTop(g, b, S) { const rnd = S.rnd; g.fillStyle = shade(FO.leaf, -0.2); g.fillRect(...b); for (let i = 0; i < b[2] * b[3] / 260; i++) { const x = b[0] + rnd() * b[2], y = b[1] + rnd() * b[3], r = 10 + rnd() * 7; const pts = blobPts(x, y, r, r * 0.85, 0, rnd, 9, 0.12), c = shade(FO.leaf, (rnd() - 0.5) * 0.12); bev(g, () => smooth(g, pts), c, 2.2, shade(c, 0.14), shade(c, -0.16)); } } },
  mass: FO.mass,
});

// ======================================================================== 12. Swamp (the Wildwood)
// Olive mud with murky green pools; reeds standing at the walls; walls of muddy bank with reeds on the lip.
const SW2 = { mud: '#9A9468', mud2: '#8C8760', pool: '#6E7E58', reed: '#8E9A52', reed2: '#A8A868', bank: '#7A6E4E', top: '#857A56', mass: '#1E2214' };
function reeds(g, x, y, R, n, cols, lean = 0) {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + lean + (R.rnd() - 0.5) * 0.9, L = 20 + R.rnd() * 18, px = x + (R.rnd() - 0.5) * 18, py = y + (R.rnd() - 0.5) * 12;
    const line = [[px, py], [px + Math.cos(a) * L * 0.5, py + Math.sin(a) * L * 0.5], [px + Math.cos(a + 0.15) * L, py + Math.sin(a + 0.15) * L]];
    lying(g, () => taper(g, line, 4.2, 0.6), cols[i % cols.length], [px - L, py - L, L * 2, L * 2], { d: 0.8, sh: 2, hk: 0.15, lk: 0.1, shadow: 'rgba(20,24,10,0.2)' });
  }
}
def({
  id: 'swamp', name: 'Swamp', theme: 'wildwood',
  blurb: 'Olive mud with murky green pools; reeds at the walls; walls of muddy bank.',
  floor(g, R) {
    base(g, R, shade(SW2.mud, 0.02), shade(SW2.mud2, -0.03));
    patches(g, R, { per: 1.0, r0: 60, r1: 130, col: shade(SW2.mud, 0.05), d: 2, hk: 0.06, lk: 0.06 });
    const pools = [];
    for (let i = 0, n = Math.max(2, Math.round(R.area / 220000)); i < n; i++) { const x = R.rnd() * R.W, y = R.rnd() * R.H, r = 90 + R.rnd() * 70; for (let k = 0; k < 3; k++) { const a = R.rnd() * TAU; pools.push(blobPts(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.4, r * 0.7, r * 0.5, R.rnd() * TAU, R.rnd, 10, 0.14)); } }
    const path = () => { g.beginPath(); for (const p of pools) smooth(g, p, true); };
    g.save(); g.globalAlpha = 0.35; g.strokeStyle = shade(SW2.mud2, -0.25); g.lineWidth = 12; g.lineJoin = 'round'; path(); g.stroke(); g.restore();
    bev(g, path, litFill(g, [0, 0, R.W, R.H], SW2.pool, 0.05), 3, shade(SW2.pool, 0.25), shade(SW2.pool, -0.3), true);
    g.save(); path(); g.clip(); g.fillStyle = rgba('#B8C08A', 0.35);
    for (let i = 0; i < pools.length; i += 2) { const c = pools[i][3]; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(c[0] + (R.rnd() - 0.5) * 40, c[1] + (R.rnd() - 0.5) * 30, 6 + R.rnd() * 4, 4 + R.rnd() * 3, R.rnd() * 3, 0, TAU); g.fill(); } }
    g.restore();
    edgeBand(g, R, { depth: 26, col: shade(SW2.mud2, -0.08), d: 2.4, hk: 0.08, lk: 0.1 });
    for (const [x, y, e] of R.along(90, () => 6 + R.rnd() * 18, 0.6)) reeds(g, x, y, R, 4 + Math.floor(R.rnd() * 3), [SW2.reed, SW2.reed2], Math.atan2(-e.o[1], -e.o[0]) + Math.PI / 2);
  },
  wall: {
    D: 16, T: 18, ink: SW2.bank, top: SW2.top, over: 6, ownInk: true, blockTop: K.rockTop({ top: SW2.top }),
    strip(g, S) {
      K.rockwall({ base: SW2.bank, top: SW2.top, mass: SW2.mass, bw: [50, 90], over: 4 })(g, S);
      // grass tufts along the bank's top
      for (let u = S.x0 + S.rnd() * 40; u < S.x1; u += 30 + S.rnd() * 40) { const pts = blobPts(u, S.D + 3, 12 + S.rnd() * 8, 5, 0, S.rnd, 8, 0.3); bev(g, () => smooth(g, pts), SW2.reed, 1.4, shade(SW2.reed, 0.15), shade(SW2.reed, -0.15)); }
    },
  },
  mass: SW2.mass,
});

// ======================================================================== 13. Bone ossuary (the Crypt)
// Dusty flags with bones drifted only against the walls; walls built of stacked skulls and long bones.
const OS = { flag: '#B8B0A4', flag2: '#AFA89D', grout: '#8E8780', dust: '#C9C0B0', bone: '#DCD2BC', wall: '#B9AE96', top: '#A69C88', mass: '#2A2530' };
def({
  id: 'ossuary', name: 'Bone ossuary', theme: 'crypt',
  blurb: 'Dusty flags, bones drifted only against the walls; walls of stacked skulls and long bones.',
  floor(g, R) {
    ashlar(g, R, { u: 50, gap: 5, cols: [OS.flag, OS.flag2], grout: OS.grout, r: 7, vary: 0.04, sizes: [[1, 1, 3], [2, 1, 3], [1, 2, 3], [2, 2, 2]], o: { d: 2.2, hk: 0.1, lk: 0.1 } });
    edgeBand(g, R, { depth: 24, step: 36, col: OS.dust, alpha: 0.75, d: 1.6, hk: 0.06, lk: 0.08 });
    for (const [x, y, e] of R.along(46, () => 8 + R.rnd() * 26, 0.75)) { if (R.rnd() < 0.18) skull(g, x, y, R.rnd() * TAU, 0.9, OS.bone); else bone(g, x, y, R.rnd() * TAU, 18 + R.rnd() * 8, OS.bone); }
  },
  wall: {
    // (round 25) the walls are now as tall as the doors, so the bone work has room to read: a course of long-bone ends
    // packed end-on at the foot, a band of skulls facing the room, another course of bone ends, a stone coping
    D: 17, T: 16, ink: OS.wall, top: OS.top,
    strip(g, S) {
      const { D, T } = S, k = Math.min(1, D / 40);
      g.fillStyle = K.faceCol(shade(OS.wall, -0.62), S.k); g.fillRect(S.x0, 0, S.x1 - S.x0, D);
      const [lu, lv] = K.lightNow();
      const boneCol = (h) => shade(K.faceCol(OS.bone, S.k * 0.5), (h - 0.5) * 0.1);
      // one long bone seen end-on: two knuckles side by side, one form
      const end = (cx, cy, r, h) => {
        const c = boneCol(h), path = () => { g.beginPath(); g.ellipse(cx - r * 0.45, cy, r * 0.62, r * 0.7, 0, 0, TAU); g.ellipse(cx + r * 0.45, cy, r * 0.62, r * 0.7, 0, 0, TAU); g.rect(cx - r * 0.45, cy - r * 0.5, r * 0.9, r); };
        g.fillStyle = 'rgba(10,6,12,0.35)'; g.save(); g.translate(-lu * 1.2, -lv * 1.2); path(); g.fill(); g.restore();
        bev(g, path, c, 1.2, shade(c, 0.1), shade(c, -0.16));
      };
      const course = (v, r) => { for (let u = Math.floor(S.x0 / (r * 2.3)) * r * 2.3; u < S.x1 + r * 2; u += r * 2.3) { const h = hash(Math.round(u * 3), v + S.len * 0.01); end(u + (h - 0.5) * 1.6, v + (hash(u, 7.7) - 0.5) * 1.4, r * (0.9 + h * 0.15), h); } };
      // a skull facing the room: the dome towards the lip, the jaw towards the floor
      const skullF = (cx, cy, s, h) => {
        const c = shade(K.faceCol(OS.bone, S.k * 0.5), (h - 0.5) * 0.08 + 0.03);
        const path = () => { g.beginPath(); g.ellipse(cx, cy + s * 0.14, s * 0.5, s * 0.46, 0, 0, TAU); g.roundRect(cx - s * 0.3, cy - s * 0.48, s * 0.6, s * 0.5, s * 0.16); };
        g.fillStyle = 'rgba(10,6,12,0.4)'; g.save(); g.translate(-lu * 1.6, -lv * 1.6); path(); g.fill(); g.restore();
        bev(g, path, c, 1.4, shade(c, 0.1), shade(c, -0.18));
        g.fillStyle = shade(OS.wall, -0.7);
        for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(cx + sx * s * 0.21, cy + s * 0.02, s * 0.15, s * 0.16, 0, 0, TAU); g.fill(); }
        g.beginPath(); g.moveTo(cx, cy - s * 0.12); g.lineTo(cx - s * 0.07, cy - s * 0.24); g.lineTo(cx + s * 0.07, cy - s * 0.24); g.closePath(); g.fill();
      };
      course(6 * k, 5 * k);
      const sk = 15 * k, sp = sk * 1.15;
      for (let u = Math.floor(S.x0 / sp) * sp; u < S.x1 + sp; u += sp) { const h = hash(Math.round(u * 7), S.len * 0.013); skullF(u + sp / 2 + (h - 0.5) * 1.5, 21 * k + (h - 0.5) * 1.2, sk * (0.94 + h * 0.1), h); }
      course(35 * k, 4.6 * k);
      g.strokeStyle = `rgba(255,255,255,${0.1 + 0.1 * Math.max(0, S.k)})`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(S.x0, D); g.lineTo(S.x1, D); g.stroke();
      if (T > 0) K.capStones(g, S, { top: OS.top, cw: 52, capR: 3 });
    },
  },
  mass: OS.mass,
});

// ======================================================================== 14. Castle courtyard (the Spire)
// Square setts with grass in some seams and a worn flagged way across; battlement walls with merlons.
const CY = { sett: '#B9B3A3', sett2: '#B0AA9A', grout: '#A3A684', flag: '#C4BEAE', wall: '#A39C8C', top: '#B8B2A2', mass: '#2E2A3A' };
def({
  id: 'courtyard', name: 'Castle courtyard', theme: 'spire',
  blurb: 'Square setts, grass in the seams, a flagged way across; battlement walls with merlons.',
  floor(g, R) {
    bond(g, R, { tw: 42, th: 42, gap: 6, cols: [CY.sett, CY.sett2], grout: CY.grout, r: 7, vary: 0.04, shift: 0.5, o: { d: 2, hk: 0.1, lk: 0.1 } });
    // the flagged way: long slabs laid across the route from the way in
    const y = R.din ?? R.H / 2;
    for (let x = -20, i = 0; x < R.W + 40; i++) { const w = 70 + R.rnd() * 30, h = 110; lying(g, () => rrect(g, x + 2, y - h / 2, w - 4, h, 6), shade(CY.flag, (R.rnd() - 0.5) * 0.06), [x, y - h / 2, w, h], { d: 2.2, sh: 2, hk: 0.1, lk: 0.1 }); x += w; }
    edgeBand(g, R, { depth: 22, col: shade(CY.grout, 0.04), d: 2, hk: 0.08, lk: 0.1 });
  },
  wall: {
    D: 15, T: 20, ink: CY.wall, top: CY.top, D25: 32, T25: 16, // (round 25) a wall walk wide enough for its merlons
    strip(g, S) {
      const { D, T } = S;
      K.masonry({ base: CY.wall, top: CY.top, courses: 2, bw: 46, joint: 0.15 })(g, { ...S, T: 0 });
      if (T <= 0) return;
      // the wall walk, then merlons standing up on its far half, the gaps between them dark
      g.fillStyle = shade(CY.top, -0.06); g.fillRect(S.x0, D, S.x1 - S.x0, T);
      g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 1.3; for (let x = Math.floor(S.x0 / 40) * 40; x < S.x1; x += 40) { g.beginPath(); g.moveTo(x, D + 1); g.lineTo(x, D + T * 0.5); g.stroke(); }
      const mw = 26, gap = 18;
      for (let x = Math.floor(S.x0 / (mw + gap)) * (mw + gap); x < S.x1; x += mw + gap) {
        g.fillStyle = 'rgba(16,10,24,0.25)'; g.fillRect(x - 2, D + T * 0.42, mw + 4, 4);
        stone(g, () => rrect(g, x, D + T * 0.48, mw, T * 0.52, 2.5), [x, D, mw, T], CY.top, { d: 1.8, hk: 0.22, lk: 0.16 });
        if (OUTLINES) { g.strokeStyle = S.ink; g.lineWidth = OUTLINE * 0.8; rrect(g, x, D + T * 0.48, mw, T * 0.52, 2.5); g.stroke(); }
      }
    },
  },
  mass: CY.mass,
});

// ======================================================================== 15. Ship deck (the Sewers' docks)
// Long honey-coloured deck planks with dark caulked seams; the ship's rail for walls; the sea beyond.
const SH = { plank: '#B8956A', plank2: '#AE8C62', seam: '#6E5236', rail: '#7E5A3A', railTop: '#A07A52', sea: '#24484E' };
def({
  id: 'ship-deck', name: 'Ship deck', theme: 'sewers',
  blurb: 'Long deck planks with caulked seams and a hatch; the ship’s rail for walls; the sea beyond.',
  floor(g, R) {
    bond(g, R, { tw: 210, th: 30, gap: 2.5, cols: [SH.plank, SH.plank2], grout: SH.seam, r: 2, vary: 0.035, shift: 0.33, o: { d: 1.3, hk: 0.08, lk: 0.08 },
      each: (x, y, w, h) => { g.fillStyle = rgba(SH.seam, 0.5); for (const k of [8, w - 8]) { g.beginPath(); g.arc(x + k, y + h / 2, 1.8, 0, TAU); g.fill(); } } });
    // a hatch: a raised frame and a grid of bars, in the biggest stretch of floor
    const k = R.cells.reduce((a, c) => (c.w * c.h > a.w * a.h ? c : a), R.cells[0]), cx = k.x + k.w * 0.5, cy = k.y + k.h * 0.5;
    if (R.free(cx, cy, 80)) {
      lying(g, () => rrect(g, cx - 56, cy - 44, 112, 88, 5), shade(SH.rail, 0.1), [cx - 56, cy - 44, 112, 88], { d: 2.2, sh: 3, hk: 0.16, lk: 0.18 });
      bev(g, () => rrect(g, cx - 44, cy - 32, 88, 64, 3), '#3E2E22', 2, shade('#3E2E22', 0.2), shade('#3E2E22', -0.3), true);
      for (let i = -1; i <= 1; i++) stone(g, () => rrect(g, cx + i * 24 - 4, cy - 32, 8, 64, 2), [cx - 44, cy - 32, 88, 64], shade(SH.rail, 0.06), { d: 1.4, hk: 0.18, lk: 0.18 });
      for (const j of [-0.5, 0.5]) stone(g, () => rrect(g, cx - 44, cy + j * 32 - 4, 88, 8, 2), [cx - 44, cy - 32, 88, 64], shade(SH.rail, 0.06), { d: 1.4, hk: 0.18, lk: 0.18 });
    }
    K.edgeFade(g, R, '#3A2818', 0.12, 40);
  },
  // (round 25: "Could have more outside the deck walls") the ship's side was a bulwark with an open rail as tall as the
  // doors, the sea only between its stanchions, and past the floor picture's 48 units the screen's flat dark.
  // (p25-rooms) A ship's rail is low: the long sides are now a low bulwark and cap rail, then the hull's edge, a line of
  // foam where it meets the water, and open sea out to the picture's edge, darkening into the screen's own dark colour
  // there (envVoid), so the sea runs on past it with no seam. The doors stand in deckhouses (the fore and aft cabins:
  // planked walls as tall as the doors, a roof of boards, mitred ends), so the doors still sit in walls their height.
  wall: { D: 15, T: 16, ink: SH.rail, top: SH.railTop,
    strip(g, S) {
      const { D, T } = S, [lu, lv] = K.lightNow(), F = D + T; // F: the picture's edge (48)
      if (S.block) { K.boards({ base: SH.rail, top: SH.railTop, strakes: 2, bl: 120 })(g, S); return; }
      const BW = 13, CAP = 8, HULL = BW + CAP, SEA = HULL + 3;
      const voidC = PREVIEW.wiredVoid ? SH.sea : toHexCol(envVoid(S.R.w)); // (see PREVIEW.wiredVoid)
      // the sea: from the hull out to the edge, the deep teal darkening into the screen's dark
      const sg = g.createLinearGradient(0, SEA, 0, F); sg.addColorStop(0, shade(SH.sea, 0.06)); sg.addColorStop(0.55, SH.sea); sg.addColorStop(1, voidC);
      g.fillStyle = sg; g.fillRect(S.x0, HULL, S.x1 - S.x0, F - HULL + 1);
      // long soft swells running along the ship, fading out with the depth
      g.lineCap = 'round';
      for (let u = Math.floor(S.x0 / 52) * 52; u < S.x1; u += 52) for (const [v, a] of [[SEA + 7, 0.2], [SEA + 13, 0.14], [SEA + 19, 0.08]]) {
        const o = hash(u, v + S.len) * 34, L = 16 + hash(u + 3, v) * 14;
        g.strokeStyle = `rgba(170,225,225,${a})`; g.lineWidth = 2; g.beginPath(); g.moveTo(u + o, v); g.quadraticCurveTo(u + o + L / 2, v - 2.4, u + o + L, v); g.stroke();
      }
      // foam where the hull meets the water: a broken pale band hugging it
      g.fillStyle = 'rgba(214,236,232,0.55)';
      g.beginPath(); g.moveTo(S.x0 - 10, HULL); for (let u = Math.floor(S.x0 / 9) * 9 - 9; u <= S.x1 + 9; u += 9) g.lineTo(u, SEA + 1.2 + hash(Math.round(u), S.len + 1.7) * 2.6); g.lineTo(S.x1 + 10, HULL); g.closePath(); g.fill();
      g.fillStyle = 'rgba(214,236,232,0.3)';
      for (let u = Math.floor(S.x0 / 23) * 23; u < S.x1; u += 23) { const h = hash(Math.round(u), S.len + 4.4); if (h < 0.5) continue; g.beginPath(); g.ellipse(u + h * 10, SEA + 4.5 + h * 2, 4 + h * 4, 1.4, 0, 0, TAU); g.fill(); }
      // the hull's dark outer edge and its shadow on the water
      g.fillStyle = 'rgba(8,16,18,0.4)'; g.fillRect(S.x0, HULL, S.x1 - S.x0, 3.2);
      g.fillStyle = shade(SH.rail, -0.42); g.fillRect(S.x0, HULL - 1.5, S.x1 - S.x0, 2.4);
      // the bulwark: two strakes of planking, then the cap rail's top
      K.boards({ base: SH.rail, top: SH.railTop, strakes: 2, bl: 160 })(g, { ...S, D: BW, T: 0 });
      stone(g, () => { g.beginPath(); g.rect(S.x0 - 5, BW + 0.4, S.x1 - S.x0 + 10, CAP - 0.8); }, [0, BW, 200, CAP], SH.railTop, { d: 1.6, hk: 0.18, lk: 0.18, k: 0.03 });
      g.strokeStyle = 'rgba(0,0,0,0.16)'; g.lineWidth = 1.2; for (let x = Math.floor(S.x0 / 170) * 170 + 60; x < S.x1; x += 170) { g.beginPath(); g.moveTo(x, BW + 1.5); g.lineTo(x, HULL - 1.5); g.stroke(); }
      if (OUTLINES) { g.strokeStyle = S.ink; g.lineWidth = OUTLINE; g.beginPath(); g.moveTo(S.x0, HULL); g.lineTo(S.x1, HULL); g.stroke(); }
      // the deckhouses: round every door (and doors close together share one), as deep as the doors
      const spans = [];
      for (let u = S.x0; u < S.x1; u += 4) {
        if (!K.nearDoor(S, u, 104)) continue;
        const last = spans[spans.length - 1];
        if (last && u - last[1] < 130) last[1] = u; else spans.push([u, u]);
      }
      const DD = 40;
      for (let [a, b] of spans) {
        a -= 4; b += 4;
        const front = [[a, 0], [b, 0], [b - DD, DD], [a + DD, DD]], top = [[a + DD, DD], [b - DD, DD], [b - DD, F + 2], [a + DD, F + 2]];
        const endL = [[a, 0], [a + DD, DD], [a + DD, F + 2], [a, F + 2]], endR = [[b, 0], [b - DD, DD], [b - DD, F + 2], [b, F + 2]];
        const planks = (q, k, horiz) => { // a face of planks, lit as a face turned k to the light
          g.save(); K.poly(g, q); g.clip();
          const c = K.faceCol(mix(SH.rail, SH.railTop, 0.45), k); g.fillStyle = c; g.fillRect(a - 2, -2, b - a + 4, F + 6);
          g.strokeStyle = 'rgba(0,0,0,0.2)'; g.lineWidth = 1.4;
          if (horiz) for (let v = 8; v < DD; v += 8) { g.beginPath(); g.moveTo(a, v); g.lineTo(b, v); g.stroke(); }
          else for (let v = 8; v < F; v += 8) { g.beginPath(); g.moveTo(a, v); g.lineTo(b, v); g.stroke(); }
          const fg = g.createLinearGradient(0, 0, 0, DD); fg.addColorStop(0, 'rgba(0,0,0,0.16)'); fg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = fg; g.fillRect(a - 2, 0, b - a + 4, DD);
          g.restore();
        };
        planks(front, S.k, true);
        planks(endL, -lu * 0.6, true);
        planks(endR, lu * 0.6, true);
        // the roof: boards across, a ridge of darker trim at its eaves
        g.save(); K.poly(g, top); g.clip();
        stone(g, () => { g.beginPath(); g.rect(a, DD, b - a, F - DD + 2); }, [a, DD, b - a, F - DD], shade(SH.railTop, -0.04), { d: 1.6, hk: 0.16, lk: 0.18, k: 0.03 });
        g.strokeStyle = 'rgba(0,0,0,0.16)'; g.lineWidth = 1.2; for (let x = a + DD + 30; x < b - DD; x += 30) { g.beginPath(); g.moveTo(x, DD + 1); g.lineTo(x, F + 2); g.stroke(); }
        g.restore();
        if (OUTLINES) { g.strokeStyle = S.ink; g.lineWidth = OUTLINE; g.lineJoin = 'round'; g.beginPath(); g.moveTo(a, F + 2); g.lineTo(a, 0); g.moveTo(b, 0); g.lineTo(b, F + 2); g.moveTo(a + DD, F + 2); g.lineTo(a + DD, DD); g.lineTo(b - DD, DD); g.lineTo(b - DD, F + 2); g.stroke(); }
        g.strokeStyle = `rgba(255,240,210,${0.08 + 0.08 * Math.max(0, S.k)})`; g.lineWidth = 1.2; g.beginPath(); g.moveTo(a, 0); g.lineTo(a + DD, DD); g.moveTo(b, 0); g.lineTo(b - DD, DD); g.stroke();
      }
    },
  },
  mass: SH.sea,
  voidCol: SH.sea, // what the screen past the floor picture should show (only with the render.js line in PREVIEW.wiredVoid)
  massPaint(g, R, pad) { // (p25-rooms) the open sea past the hull: as deep as the sea at the picture's edge (the screen's
    // own dark, so a notch of sea inside the room matches what lies past the walls), with faint long swells
    const x0 = -pad, y0 = -pad, X = R.W + pad, Y = R.H + pad;
    g.fillStyle = PREVIEW.wiredVoid ? SH.sea : toHexCol(envVoid(R.w)); g.fillRect(x0, y0, X - x0, Y - y0);
    g.strokeStyle = 'rgba(160,220,220,0.06)'; g.lineWidth = 3; g.lineCap = 'round';
    for (let i = 0; i < (X - x0) * (Y - y0) / 5000; i++) { const x = x0 + hash(i, 1.1) * (X - x0), y = y0 + hash(i, 2.2) * (Y - y0), L = 20 + hash(i, 3.3) * 30; g.beginPath(); g.moveTo(x - L / 2, y); g.quadraticCurveTo(x, y - 5, x + L / 2, y); g.stroke(); }
  },

});

// ======================================================================== 16. Market street (the Wildwood's town)
// (p25-rooms: round 24 PROBLEM, round 25 still "a walled square, not a busy street") A street is a way through with
// trade along both sides. The floor now runs somewhere: cobbles with a dished drain down the middle following the way
// from the door in to the doors out, flagged pavements with a kerb along the house fronts. The walls are a row of
// different houses (each its own width, plaster, roof and front): open shops with their counters out, goods in baskets
// and crates on the counter and spilling onto the pavement, plain canvas awnings of different colours over them;
// shuttered windows with flower boxes; house doors with a step. Muted colours, big shapes, no fairground stripes.
const MK = { sett: '#B9AE98', sett2: '#B0A48C', grout: '#978B72', flag: '#C4B8A0', kerb: '#A39880', drain: '#9A8E76', wall: '#A08A6E', top: '#B89E7E', mass: '#2E241E',
  timber: '#5E4632', plaster: ['#E2D5B8', '#DCC39C', '#E4CDBE', '#CBCDB6', '#D8CCB0', '#E8DFCC'],
  roof: ['#A8634C', '#8E5444', '#6E7684', '#9A7452', '#B0745A'],
  awn: ['#A8584A', '#C49A4E', '#5E7894', '#7A8E56', '#D8CCB0', '#8E5E7A'],
  goods: [['#C8503C', '#B0402E'], ['#E2953A', '#C87A28'], ['#8DB060', '#6E9446'], ['#D8AA62', '#B88844'], ['#8E6AA0', '#6E4E84'], ['#E6D26A', '#C8B040']] };
// one basket (or crate) of goods, sitting at (x,y) in the strip's axes (u along, v up the face), w wide: its body and a
// heap of round goods in it, lit from the light, all big enough to read at game size
function goodsBasket(g, x, y, w, kind, crate, lu, lv) {
  const h = w * (crate ? 0.72 : 0.8), body = crate ? '#9A7650' : '#A8844E', [c0, c1] = MK.goods[kind % MK.goods.length];
  g.fillStyle = 'rgba(30,20,12,0.28)'; rrect(g, x - w / 2 - lu * 2, y - lv * 2 - h * 0.1, w, h, crate ? 2.5 : h * 0.42); g.fill();
  if (OUTLINES) { g.fillStyle = rgba(shade(body, -0.6), 0.8); rrect(g, x - w / 2 - 1.1, y - h * 0.1 - 1.1, w + 2.2, h + 2.2, crate ? 3 : h * 0.42 + 1); g.fill(); }
  const gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); gr.addColorStop(0, shade(body, lu < 0 ? 0.12 : -0.15)); gr.addColorStop(1, shade(body, lu < 0 ? -0.15 : 0.12));
  g.fillStyle = gr; rrect(g, x - w / 2, y - h * 0.1, w, h, crate ? 2.5 : h * 0.42); g.fill();
  // the goods: round heads in two rows filling its mouth
  const r = w * 0.17, n = Math.max(2, Math.round(w / (r * 2.4)));
  for (let row = 0; row < 2; row++) for (let i = 0; i < n - row; i++) {
    const cx = x - w / 2 + r * 1.3 + (i + row * 0.5) * (w - r * 2.6) / Math.max(1, n - 1), cy = y + h * 0.32 + row * r * 1.05;
    const rg = g.createRadialGradient(cx + lu * r * 0.4, cy + lv * r * 0.4, r * 0.1, cx, cy, r); rg.addColorStop(0, shade(c0, 0.15)); rg.addColorStop(1, c1);
    g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
  }
}
function marketFront(g, S) {
  const { D, T } = S, [lu, lv] = K.lightNow(), k = S.k * 0.35;
  const timber = K.faceCol(MK.timber, k), ink = rgba(shade(MK.timber, -0.5), 0.8);
  // the houses: cut the run at seeded widths (the same cut whichever strip draws it)
  const seedE = Math.round(S.e.p0[0] * 0.37 + S.e.p0[1] * 0.71 + S.len * 0.13);
  const houses = []; for (let u = S.x0 - 40, i = 0; u < S.x1; i++) { const w = 110 + Math.floor(hash(i + 0.3, seedE) * 5) * 16; houses.push([u, w, i]); u += w; }
  for (const [u, w, i] of houses) {
    const h = hash(i + 0.7, seedE + 1.9), hh = hash(i + 2.1, seedE + 0.4);
    const pc = K.faceCol(MK.plaster[Math.floor(hash(i, seedE + 5.5) * MK.plaster.length)], k);
    const gr = g.createLinearGradient(0, 0, 0, D); gr.addColorStop(0, shade(pc, -0.14)); gr.addColorStop(1, pc);
    g.fillStyle = gr; g.fillRect(u, 0, w, D);
    const mid = u + w / 2, near = S.edge && K.nearDoor(S, mid, 70 + w / 2);
    const type = near ? 'plain' : h < 0.55 ? 'shop' : h < 0.8 ? 'window' : 'door';
    if (type === 'shop') {
      const x0 = u + 12, x1 = u + w - 12, aw = MK.awn[Math.floor(hh * MK.awn.length)];
      // the open front: dark inside, the counter's front at the foot, goods on the counter and on the pavement
      g.fillStyle = '#3A2E26'; g.fillRect(x0, 2, x1 - x0, D - 12);
      const cg = K.faceCol('#8E6C4A', k); g.fillStyle = cg; g.fillRect(x0 - 2, 0, x1 - x0 + 4, 9);
      g.fillStyle = shade(cg, 0.14); g.fillRect(x0 - 2, 8, x1 - x0 + 4, 2.4);
      const nb = Math.max(2, Math.floor((x1 - x0) / 30));
      for (let j = 0; j < nb; j++) goodsBasket(g, x0 + (j + 0.5) * (x1 - x0) / nb, 8, 19 + hash(j, i + seedE) * 4, Math.floor(hash(j + 9, i * 3 + seedE) * 6), hash(j, i + 0.5) < 0.4, lu, lv);
      // two more on the pavement in front of the counter (over the floor's edge)
      // out on the pavement at one end of the counter (or both): a little stack, a crate and a basket or two side by side
      for (const f of [0.16, 0.84]) {
        if (hash(f * 10 + i, seedE) > (f < 0.5 ? 0.85 : 0.45)) continue;
        const n = 2 + Math.floor(hash(f * 3 + i, seedE + 1.1) * 2), dir = f < 0.5 ? 1 : -1;
        for (let j = 0; j < n; j++) goodsBasket(g, x0 + (x1 - x0) * f + dir * j * 23, -16 - (j % 2) * 3, 21, Math.floor(hash(f * 7 + i + j * 2.3, seedE + 3) * 6), hash(f + i + j, 2.2) < 0.45, lu, lv);
      }
      // the awning: plain canvas from the eaves out over the counter, its lower edge in soft scallops
      const top = D - 3, bot = D - 13, ac = K.faceCol(aw, k * 0.8);
      const shape = () => { g.beginPath(); g.moveTo(x0 - 6, top); g.lineTo(x1 + 6, top); g.lineTo(x1 + 6, bot); const n = Math.max(3, Math.round((x1 - x0 + 12) / 16)), st = (x1 - x0 + 12) / n; for (let x = x1 + 6; x > x0 - 6 + 0.1; x -= st) g.quadraticCurveTo(x - st / 2, bot - 5, x - st, bot); g.closePath(); };
      g.fillStyle = 'rgba(20,12,8,0.3)'; g.save(); g.translate(-lu * 3, -lv * 3 - 2); shape(); g.fill(); g.restore();
      if (OUTLINES) { g.save(); g.strokeStyle = rgba(shade(aw, -0.55), 0.85); g.lineWidth = 2.2; g.lineJoin = 'round'; shape(); g.stroke(); g.restore(); }
      const ag = g.createLinearGradient(0, bot, 0, top); ag.addColorStop(0, shade(ac, -0.12)); ag.addColorStop(1, shade(ac, 0.06)); g.fillStyle = ag; shape(); g.fill();
      g.strokeStyle = rgba(shade(aw, -0.4), 0.35); g.lineWidth = 1.2; for (let x = x0 + 14; x < x1 - 4; x += 22) { g.beginPath(); g.moveTo(x, top - 1); g.lineTo(x + 1, bot + 2); g.stroke(); } // the canvas' folds, not stripes
    } else if (type === 'window') {
      const cx = mid, ww = 24, wv = 13, wh = D - 22;
      g.fillStyle = '#3A3430'; g.fillRect(cx - ww / 2, wv, ww, wh);
      g.fillStyle = 'rgba(170,190,200,0.3)'; g.fillRect(cx - ww / 2 + 2, wv + 2, ww * 0.4, wh - 4);
      g.fillStyle = timber; g.fillRect(cx - 1, wv, 2, wh);
      const shc = K.faceCol(['#6E8A6A', '#7A6A92', '#9A6A4E', '#5E7A94'][Math.floor(hh * 4)], k);
      for (const sx of [-1, 1]) { g.fillStyle = shc; g.fillRect(cx + sx * (ww / 2 + 6) - 6, wv - 1, 12, wh + 2); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(cx + sx * (ww / 2 + 6) - 1, wv, 1.6, wh); }
      // the flower box under it: a board and a row of blooms
      g.fillStyle = K.faceCol('#7A5A3E', k); g.fillRect(cx - ww / 2 - 4, wv - 7, ww + 8, 7);
      const fl = ['#D8586A', '#E8B040', '#E6E0D0', '#B86AA8'][Math.floor(hash(i, 4.4) * 4)];
      for (let x = cx - ww / 2 - 2; x <= cx + ww / 2 + 2; x += 6) { g.fillStyle = '#6E8E44'; g.beginPath(); g.arc(x, wv - 1, 3.2, 0, TAU); g.fill(); g.fillStyle = fl; g.beginPath(); g.arc(x + 1, wv - 0.5, 2.3, 0, TAU); g.fill(); }
    } else if (type === 'door') {
      const cx = mid + (hh - 0.5) * (w - 60);
      g.fillStyle = timber; g.fillRect(cx - 13, 0, 26, D - 9);
      const dc = K.faceCol(['#6E4A32', '#5E6E50', '#7A3E34', '#4E5E74'][Math.floor(hh * 4)], k);
      g.fillStyle = dc; g.fillRect(cx - 10, 0, 20, D - 12);
      g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 1.2; for (const x of [-3.3, 3.3]) { g.beginPath(); g.moveTo(cx + x, 1); g.lineTo(cx + x, D - 13); g.stroke(); }
      g.fillStyle = '#C8A860'; g.beginPath(); g.arc(cx + 6, (D - 12) * 0.5, 1.6, 0, TAU); g.fill();
      stone(g, () => rrect(g, cx - 16, -7, 32, 8, 2), [cx - 16, -7, 32, 8], shade(MK.flag, -0.04), { d: 1.4, hk: 0.14, lk: 0.14 }); // the step
    }
    // the framing: a post at each end of the house, the sill and the beam under the eaves
    g.fillStyle = timber; g.fillRect(u - 3, 0, 6, D);
    if (OUTLINES) { g.fillStyle = ink; g.fillRect(u - 3.6, 0, 1.2, D); }
  }
  g.fillStyle = shade(timber, -0.1); g.fillRect(S.x0, 0, S.x1 - S.x0, 3.5);
  g.fillStyle = timber; g.fillRect(S.x0, D - 4, S.x1 - S.x0, 4);
  // the roofs: each house its own tiles, rows of soft scallops, a dark seam between houses
  if (T > 0) for (const [u, w, i] of houses) {
    const rc = MK.roof[Math.floor(hash(i + 4.2, seedE + 7.7) * MK.roof.length)];
    g.save(); g.beginPath(); g.rect(u, D, w, T + 2); g.clip();
    g.fillStyle = shade(rc, -0.22); g.fillRect(u, D, w, T + 2);
    for (let r = 0; r < 3; r++) { const v = D + r * T / 3, c = shade(rc, 0.06 - r * 0.07);
      g.fillStyle = c; g.beginPath(); g.moveTo(u - 10, D + T + 2); g.lineTo(u - 10, v + 2);
      for (let x = Math.floor(u / 10) * 10 - 10 + (r % 2) * 5; x < u + w + 10; x += 10) g.quadraticCurveTo(x + 5, v - 2, x + 10, v + 2);
      g.lineTo(u + w + 10, D + T + 2); g.closePath(); g.fill(); }
    g.restore();
    g.fillStyle = 'rgba(20,10,8,0.35)'; g.fillRect(u - 1, D, 2, T);
  }
}
def({
  id: 'market-street', name: 'Market street', theme: 'wildwood',
  blurb: 'A cobbled street with a drain down the middle and flagged pavements; a row of houses and open shops, goods out.',
  floor(g, R) {
    // setts laid across the street (their long side across the way through, as a street's are), not in a square's grid
    bond(g, R, { tw: 30, th: 46, gap: 4.5, cols: [MK.sett, MK.sett2], grout: MK.grout, r: 7, vary: 0.04, shift: 0.5, o: { d: 1.7, hk: 0.09, lk: 0.09 } });
    // the way the traffic goes, from the door in to each door out: the setts there worn paler and smoother, a broad soft
    // band (not a line), so the street has a direction
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    for (const f of R.routes) {
      const pts = []; for (let t = 0; t <= 1.0001; t += 0.02) pts.push(f(t));
      for (const [wd, a] of [[150, 0.05], [100, 0.06], [56, 0.06]]) { g.strokeStyle = `rgba(240,232,212,${a})`; g.lineWidth = wd; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); }
    }
    g.restore();
    // the pavements: long flags along every house front, a kerb of darker stones on the street side
    for (const e of R.edges) {
      const n = Math.max(1, Math.round(e.len / 64));
      for (let i = 0; i < n; i++) {
        const a = i / n, b = (i + 1) / n, P = (t, o) => [e.p0[0] + (e.p1[0] - e.p0[0]) * t - e.o[0] * o, e.p0[1] + (e.p1[1] - e.p0[1]) * t - e.o[1] * o];
        const box = (o0, o1) => { const q = [P(a, o0), P(b, o0), P(b, o1), P(a, o1)], xs = q.map((p) => p[0]), ys = q.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)]; };
        const fb = box(0, 30), kb = box(30, 38);
        g.fillStyle = MK.grout; g.fillRect(...box(0, 38));
        stone(g, () => rrect(g, fb[0] + 1.5, fb[1] + 1.5, fb[2] - 3, fb[3] - 3, 3), fb, shade(MK.flag, (R.rnd() - 0.5) * 0.05), { d: 1.8, hk: 0.1, lk: 0.12 });
        stone(g, () => rrect(g, kb[0] + 1, kb[1] + 1, kb[2] - 2, kb[3] - 2, 2), kb, shade(MK.kerb, (R.rnd() - 0.5) * 0.05), { d: 1.4, hk: 0.12, lk: 0.16 });
      }
    }
    // what a market leaves on the street: straw, a cabbage leaf, a dropped apple; kept few and by the pavements
    for (const [x, y] of R.along(150, () => 44 + R.rnd() * 40, 0.6)) {
      const r = R.rnd();
      if (r < 0.45) { g.strokeStyle = rgba('#D8BC70', 0.8); g.lineWidth = 1.6; g.lineCap = 'round'; for (let k = 0; k < 5; k++) { const a = R.rnd() * TAU, L = 6 + R.rnd() * 6; g.beginPath(); g.moveTo(x + (R.rnd() - 0.5) * 10, y + (R.rnd() - 0.5) * 10); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); } }
      else if (r < 0.75) F.leaves(g, x, y, R, ['#8DB060', '#7A9E50'], 2);
      else { const c = ['#C8503C', '#E2953A'][Math.floor(R.rnd() * 2)]; lying(g, () => { g.beginPath(); g.arc(x, y, 4, 0, TAU); }, c, [x - 4, y - 4, 8, 8], { d: 1, sh: 1.6, hk: 0.2, lk: 0.2 }); }
    }
  },
  wall: {
    D: 15, T: 20, ink: MK.wall, top: MK.top, D25: 34, T25: 14, over: 24,
    strip: marketFront,
    blockTop(g, b, S) { // a house in the middle of the street: its roof, tiles in rows along its length
      const rc = MK.roof[Math.floor(S.rnd() * MK.roof.length)];
      g.fillStyle = litFill(g, b, rc, 0.06); g.fillRect(...b);
      g.strokeStyle = 'rgba(0,0,0,0.16)'; g.lineWidth = 1.3; const long = b[2] > b[3];
      for (let t = 7; t < (long ? b[3] : b[2]); t += 7) { g.beginPath(); if (long) { g.moveTo(b[0], b[1] + t); g.lineTo(b[0] + b[2], b[1] + t); } else { g.moveTo(b[0] + t, b[1]); g.lineTo(b[0] + t, b[1] + b[3]); } g.stroke(); }
      g.strokeStyle = shade(rc, -0.35); g.lineWidth = 3; g.beginPath(); if (long) { g.moveTo(b[0], b[1] + b[3] / 2); g.lineTo(b[0] + b[2], b[1] + b[3] / 2); } else { g.moveTo(b[0] + b[2] / 2, b[1]); g.lineTo(b[0] + b[2] / 2, b[1] + b[3]); } g.stroke(); // the ridge
    },
  },
  mass: MK.mass,
  massPaint(g, R, pad) { // (p25-rooms) what lies past the houses is more town: roofs in the dark, not cave rock
    const x0 = -pad, y0 = -pad, X = R.W + pad, Y = R.H + pad;
    g.fillStyle = shade(MK.mass, -0.1); g.fillRect(x0, y0, X - x0, Y - y0);
    for (let j = 0, y = y0; y < Y; j++, y += 96) for (let i = 0, x = x0 - hash(j, 1.7) * 80; x < X; i++) {
      const w = 90 + Math.floor(hash(i, j + 0.3) * 4) * 22, rc = shade(MK.roof[Math.floor(hash(i + 0.5, j) * MK.roof.length)], -0.62);
      g.fillStyle = rc; g.fillRect(x + 3, y + 3, w - 6, 90);
      g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 2; for (let t = y + 14; t < y + 90; t += 12) { g.beginPath(); g.moveTo(x + 3, t); g.lineTo(x + w - 3, t); g.stroke(); }
      g.strokeStyle = 'rgba(255,240,220,0.07)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 3, y + 48); g.lineTo(x + w - 3, y + 48); g.stroke(); // the ridge
      x += w;
    }
  },
});

// ======================================================================== 17. Bandit camp (the Wildwood)
// Trodden earth worn bare in the middle, grass holding on at the edges, straw and kicked logs; a stake palisade.
const BC = { earth: '#B8A27A', earth2: '#AA9470', grass: '#9EA86E', straw: '#D2B670', log: '#8A6A48', bark: '#7A5A3C', wood: '#C8A878', mass: '#1E2414' };
def({
  id: 'bandit-camp', name: 'Bandit camp', theme: 'wildwood',
  blurb: 'Trodden earth worn bare, grass at the edges, straw and a few logs; a stake palisade for walls.',
  floor(g, R) {
    base(g, R, shade(BC.earth, 0.02), shade(BC.earth2, -0.03));
    patches(g, R, { per: 0.8, r0: 70, r1: 140, col: shade(BC.earth, 0.05), d: 2, hk: 0.05, lk: 0.06 });
    edgeBand(g, R, { depth: 46, step: 50, col: BC.grass, d: 2.4, hk: 0.08, lk: 0.1 });
    // a few logs kicked against the walls, lying along them
    for (const [x, y, e] of R.along(380, 40, 0.5)) {
      const a = Math.atan2(e.d[1], e.d[0]) + (R.rnd() - 0.5) * 0.4, L = 70 + R.rnd() * 30, r = 10;
      g.save(); g.translate(x, y); g.rotate(a);
      lying(g, () => rrect(g, -L / 2, -r, L, r * 2, r), BC.bark, [-L / 2, -r, L, r * 2], { d: 2, sh: 3, hk: 0.14, lk: 0.18, shadow: 'rgba(30,20,10,0.22)' });
      stone(g, () => { g.beginPath(); g.ellipse(L / 2 - 2, 0, 4, r - 1, 0, 0, TAU); }, [L / 2 - 6, -r, 8, r * 2], BC.wood, { d: 1, hk: 0.2, lk: 0.2 });
      g.restore();
    }
    for (const [x, y] of R.scatter(260, 30, 0.22)) F.pebbles(g, x, y, R, '#B4A68C', 2);
    for (const [x, y] of R.along(150, () => 50 + R.rnd() * 40, 0.4)) { for (let i = 0; i < 7; i++) { const a = R.rnd() * 1.4 - 0.7, L = 16 + R.rnd() * 10, sx = x + (R.rnd() - 0.5) * 24, sy = y + (R.rnd() - 0.5) * 16; lying(g, () => taper(g, [[sx - Math.cos(a) * L / 2, sy - Math.sin(a) * L / 2], [sx, sy], [sx + Math.cos(a) * L / 2, sy + Math.sin(a) * L / 2]], 3.4, 2.2), i % 3 ? BC.straw : shade(BC.straw, -0.1), [sx - L, sy - L, L * 2, L * 2], { d: 1, sh: 1.4, shadow: 'rgba(60,40,20,0.14)' }); } }
  },
  wall: { D: 16, T: 18, ink: BC.bark, top: BC.wood, strip: K.palisade({ base: BC.bark, top: BC.wood, lw: 18 }) },
  mass: BC.mass,
});

// ======================================================================== 18. Mushroom grotto (the Warren's deep end)
// Soft plum-brown loam with pale moss; giant mushroom caps sitting on the wall lips, a faint glow under them.
const MG = { loam: '#9C8A8C', loam2: '#8F7E82', moss: '#A8A88A', wall: '#6E5E66', top: '#7E6C74', mass: '#1C1620', cap: ['#C47A6A', '#B88AB0', '#D0A070'], stem: '#E6DCC8', glow: '170,230,200' };
def({
  id: 'mushroom-grotto', name: 'Mushroom grotto', theme: 'warren',
  blurb: 'Soft plum loam and pale moss; giant mushroom caps on the wall lips, a faint glow under them.',
  floor(g, R) {
    base(g, R, shade(MG.loam, 0.03), shade(MG.loam2, -0.03));
    patches(g, R, { per: 1.0, r0: 60, r1: 130, col: shade(MG.loam2, -0.03), sunk: true, d: 2, hk: 0.06, lk: 0.06 });
    patches(g, R, { per: 0.7, r0: 40, r1: 80, col: mix(MG.moss, MG.loam, 0.55), d: 2, hk: 0.06, lk: 0.08, alpha: 0.35, lobes: 10, wob: 0.3 });
    edgeBand(g, R, { depth: 22, col: shade(MG.loam2, -0.08), d: 2.2, hk: 0.08, lk: 0.1 });
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const [x, y] of R.along(240, 6, 0.6)) { const gr = g.createRadialGradient(x, y, 0, x, y, 90); gr.addColorStop(0, `rgba(${MG.glow},0.1)`); gr.addColorStop(1, `rgba(${MG.glow},0)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 90, 0, TAU); g.fill(); }
    g.restore();
  },
  wall: {
    D: 16, T: 18, ink: MG.wall, top: MG.top, over: 26, ownInk: true, blockTop: K.rockTop({ top: MG.top }),
    strip(g, S) {
      K.rockwall({ base: MG.wall, top: MG.top, mass: MG.mass, bw: [44, 80], over: 4 })(g, S);
      if (!S.edge) return;
      // caps: a big one with one or two small beside it, seen from above, leaning out over the floor
      const [lu, lv] = K.lightNow();
      for (let u = 60 + S.rnd() * 80; u < S.len - 40; u += 200 + S.rnd() * 160) {
        if (K.nearDoor(S, u, 100)) continue; // (round 25: caps peeked out from under the doors' frames)
        const col = MG.cap[Math.floor(S.rnd() * MG.cap.length)], set = [[0, 22 + S.rnd() * 6, 6], [24 + S.rnd() * 6, 12 + S.rnd() * 4, 2], [-20 - S.rnd() * 6, 9 + S.rnd() * 3, 0]];
        for (const [du, r, dv] of set.slice(0, 2 + (S.rnd() < 0.5 ? 1 : 0)).sort((a, b) => a[1] - b[1])) {
          const cx = u + du, cy = S.D * 0.3 - dv;
          g.fillStyle = 'rgba(20,10,20,0.22)'; g.beginPath(); g.ellipse(cx - lu * 4, cy - lv * 4, r, r * 0.9, 0, 0, TAU); g.fill();
          if (OUTLINES) { g.fillStyle = inkFor(col); g.beginPath(); g.ellipse(cx, cy, r + OUTLINE, r * 0.9 + OUTLINE, 0, 0, TAU); g.fill(); }
          const rg = g.createRadialGradient(cx + lu * r * 0.35, cy + lv * r * 0.35, r * 0.1, cx, cy, r); rg.addColorStop(0, shade(col, 0.2)); rg.addColorStop(1, shade(col, -0.18));
          g.fillStyle = rg; g.beginPath(); g.ellipse(cx, cy, r, r * 0.9, 0, 0, TAU); g.fill();
          g.fillStyle = rgba(MG.stem, 0.75); for (let k = 0; k < 3; k++) { const a = S.rnd() * TAU, d = r * (0.3 + S.rnd() * 0.35); g.beginPath(); g.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.9, r * 0.13, r * 0.11, 0, 0, TAU); g.fill(); }
        }
      }
    },
  },
  mass: MG.mass,
});

// ---------------------------------------------------------------- painting a room
// g: the floor cache, (0,0) the floor's corner. Paints the rock beyond, the floor (inside the cells, round the
// free-standing walls), the foot shadow, then every wall.
export function paintPlace(g, w, id, pad = 48) {
  const P = PLACES[id]; if (!P) return;
  const seed = [...id].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) | 0, 7);
  const R = K.roomOf(w, seed);
  if (PREVIEW.wiredVoid && P.voidCol) w.voidCol = P.voidCol;
  g.save();
  if (P.massPaint) P.massPaint(g, R, pad + 4); else K.massLumps(g, R, pad + 4, P.mass);
  g.save();
  g.beginPath(); for (const k of R.cells) g.rect(k.x, k.y, k.w, k.h); g.clip();
  g.beginPath(); g.rect(-100, -100, R.W + 200, R.H + 200); for (const b of R.blocks) g.rect(b.x - 2, b.y - 2, b.w + 4, b.h + 4); g.clip('evenodd');
  P.floor(g, R);
  F.footShadow(g, R);
  g.restore();
  // (round 25) every wall as tall as the doors: door-shut.svg's opening peaks 43 room units past the floor's edge and its
  // frame's crown 56; the floor cache reaches 48 past it (render.js floor: pad 48), so face + top = 48
  // (p25-rooms) the door frame's crown rises 8 past that. Within this art there is no room for it: the cache ends at 48.
  // pad is the floor cache's pad (render.js floor(): FLOOR_PAD, 48, or 56 with ?floorpad=56; round 26, lane fix26); shoot.mjs --pad 56 sets that
  // line in the page and sets this, and every wall's top grows by the difference, so the crown sits flush in the wall.
  const WL = { ...P.wall, D: P.wall.D25 ?? 40, T: (P.wall.T25 ?? 8) + (pad - 48) }; // (round 26, lane fix26: the pad render.js really caches with)
  K.paintWalls(g, R, WL, seed);
  g.restore();
}
// Preview only: every room world gets the place's painter (render.js calls w.paintGround while it fills the floor
// cache). On Object.prototype so no game file changes; set PREVIEW.id to switch.
// PREVIEW.wiredVoid (p25-rooms): shoot.mjs --wire-void patches render.js in the page so the screen past the floor
// picture is filled with w.voidCol when a room has one (drawScene: `ctx.fillStyle = w.voidCol || voidColor(w);`, the one
// line a wiring would add), and paintPlace sets w.voidCol from the place's voidCol (the ship deck: its sea). Off, the
// places fade into the screen's own dark instead, as today's renderer leaves it.
export const PREVIEW = { id: null, wiredVoid: SEAVOID, pad: FLOOR_PAD }; // (round 26, lane fix26: the game's switches, ?seavoid=1 and ?floorpad=56, set these)
export function install() {
  if (Object.getOwnPropertyDescriptor(Object.prototype, 'paintGround')) return;
  Object.defineProperty(Object.prototype, 'paintGround', {
    configurable: true,
    get() {
      if (!PREVIEW.id || !this || !this.theme || !this.pillars || typeof this.W !== 'number') return undefined;
      const id = PREVIEW.id; return (g, w, pad = PREVIEW.pad) => paintPlace(g, w, id, pad); // (round 26, lane fix26: render.js passes its pad)
    },
    set(v) { Object.defineProperty(this, 'paintGround', { value: v, writable: true, configurable: true, enumerable: true }); },
  });
}
