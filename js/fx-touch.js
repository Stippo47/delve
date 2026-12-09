// School touches, animated (round 25, lane r25-casters). The designer, on round 24's baked "school touch" boards: "Any
// sparkle like that should be a particle effect ontop of sprite", "Most of these effects should be animated. Simply adding
// particles onto them isnt enough". So the held items carry no effect in their art; this module draws one OVER the sprite
// every frame, on the item's effect anchor. Not wired into fights yet (tools/r25-casters/page.html is its preview).
//
// The anchor (the convention every gear lane follows): a held-item generator exports fxAnchor(spec, build), giving
//   { line: [[x0, y0], [x1, y1]], point: [x, y], r, idle, school }
// in the figure's 220 box (centre 100,100, front +y): `line` is what an effect runs along (a staff's top third, a blade
// from guard to tip, an axe head's edge), `point` the focus (a wand's tip, a crystal, an orb), r the focus's size (optional),
// idle the effect the item always has (the amber wand's weak sparks, a censer's smoke, a lantern's candle, the fire bowl's
// blaze), school its school. For a generator that has no fxAnchor yet, anchorFromSvg() works one out from the figure's
// picture (the weapon part's pixels: its long axis, its far end).
//
//   drawTouch(ctx, { anchor, school, x, y, face, sizeU, scale, T, seed, up, map })
// draws the anchor's idle effect and its school's effect for a figure standing at (x, y) in room units, facing `face`
// (radians, 0 = +x, as the sim), drawn sizeU room units per 220 box, at T seconds. scale: canvas pixels per room unit
// (1 when the canvas is already in room units, as render.js's world pass). up: the screen's up in room units (render.js
// upVec(); default [0, -1]): flames, smoke and souls rise up the screen whichever way the figure faces. map(p): an extra
// box -> box step (the arm's pose, when the weapon part swings).
//
// The look is the game's particle style (js/fx.js status effects, fxkit, puddles): solid little shapes, born, moving and
// dying on a clock (hashed, no state, nothing kept between frames), each school with its own MOTION as well as its own
// shape and colours. Round 23's rule: effects take the SOFT outline (a thin line in a darker shade of their own colour,
// util.js setFxInk), never the full ink; lightning takes none. Cheap per frame for an iPhone 11: a dozen small paths per
// item, no gradients except lightning's thin glow, no shadowBlur, no filters.
import { TAU, OUTLINE, OUTLINES, inkFor, setFxInk } from './util.js';
import { FXO } from './fxo.js';

// ---------------------------------------------------------------- small drawing helpers (fx.js's, kept local)
const hash = (a, b = 0, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
// The soft outline in a darker shade of the effect's own colour (round 23). util.js's soft ink takes a pale colour toward
// the ink until it is dark enough, which turns white and pale yellow grey (muddy flakes, khaki glints): for those this
// module names its own shade, keeping the hue. thin: a tiny particle's outline, so it stays a solid spark, not a ring.
const OWN = { '#F4FCFF': '#7DB4D8', '#C4ECFC': '#6FA8CC', '#FFF6C8': '#D8942A', '#FFD86A': '#D8942A', '#FFC040': '#D8701E', '#FFE6A0': '#D8701E',
  '#E8FAF6': '#7EC0B2', '#F2F0E6': '#A8A28C', '#FFF4C0': '#D4A030', '#FFE48A': '#D4A030', '#D4C6FF': '#8A78D0', '#EAE2FF': '#8A78D0',
  '#F4E87A': '#B89A28', '#EDF4D8': '#5E9A80', '#E2FFB8': '#7ABF3A', '#A8EC64': '#6AA83A' };
const inkOf = (fill) => OWN[fill] || inkFor(fill);
function inked(ctx, pathFn, fill, thin = false) {
  if (OUTLINES) { const o = inkOf(fill); ctx.fillStyle = o; ctx.strokeStyle = o; ctx.lineWidth = OUTLINE * (thin ? 0.8 : 2); ctx.lineJoin = 'round'; pathFn(); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = fill; pathFn(); ctx.fill();
}
function inkStroke(ctx, pathFn, color, width, thin = false) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (OUTLINES) { ctx.strokeStyle = inkOf(color); ctx.lineWidth = width + OUTLINE * (thin ? 1 : 2); pathFn(); ctx.stroke(); }
  ctx.strokeStyle = color; ctx.lineWidth = width; pathFn(); ctx.stroke();
}
// a tiny solid particle: a dot with a thin outline in its own darker shade
const dot = (ctx, x, y, r, fill) => inked(ctx, () => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); }, fill, true);
// a flame pointing up its own -y, base round at 0,0, size r
function flamePath(ctx, r, lean = 0) {
  ctx.beginPath(); ctx.moveTo(lean * r, -r * 1.9);
  ctx.bezierCurveTo(r * 0.5 + lean * r * 0.5, -r * 1.1, r * 1.05, -r * 0.4, r * 0.85, r * 0.25);
  ctx.arc(0, r * 0.1, r * 0.87, 0.2, Math.PI - 0.2);
  ctx.bezierCurveTo(-r * 1.05, -r * 0.4, -r * 0.5 + lean * r * 0.5, -r * 1.1, lean * r, -r * 1.9); ctx.closePath();
}
function starPath(ctx, x, y, r, n = 4, inner = 0.38, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = rot + i / (n * 2) * TAU - Math.PI / 2, rr = i % 2 ? r * inner : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath();
}
function dropPath(ctx, x, y, r, dx, dy, len) { // a drop: round end at x,y, its tail towards (dx, dy)
  const nx = -dy, ny = dx;
  ctx.beginPath(); ctx.moveTo(x + dx * len, y + dy * len);
  ctx.quadraticCurveTo(x + nx * r * 1.1 + dx * r * 0.6, y + ny * r * 1.1 + dy * r * 0.6, x + nx * r, y + ny * r);
  ctx.arc(x, y, r, Math.atan2(ny, nx), Math.atan2(ny, nx) + Math.PI);
  ctx.quadraticCurveTo(x - nx * r * 1.1 + dx * r * 0.6, y - ny * r * 1.1 + dy * r * 0.6, x + dx * len, y + dy * len); ctx.closePath();
}
function leafPath(ctx, x, y, a, s) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-s, 0); ctx.quadraticCurveTo(0, -s * 0.85, s, 0); ctx.quadraticCurveTo(0, s * 0.85, -s, 0); ctx.closePath(); ctx.restore(); }
// the life of a particle i: its phase 0..1 in its own cycle and which cycle it is in (to re-roll where it is born)
function life(G, i, per, salt = 0) { const P = per * (0.8 + 0.4 * hash(i, G.seed, 7 + salt)), x = G.T / P + hash(i, G.seed, 3 + salt); return [x % 1, Math.floor(x)]; }
const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const rise = (ph, a = 0.25) => Math.sin(Math.min(1, ph / a) * Math.PI / 2) * (ph > 0.7 ? 1 - (ph - 0.7) / 0.3 : 1); // grow fast, die at the end

// ---------------------------------------------------------------- the effects. G: { A, B (the line), P (the point), r (the
// focus's size), k (the figure's size: 1 for a hero), up, T, seed, dir and nrm (the line's direction and its normal), L }
// Every effect's draw(ctx, G). Spawn points: on the focus (G.P within G.r), or along the line.
const onLine = (G, t, off = 0) => { const p = lerp(G.A, G.B, t); return [p[0] + G.nrm[0] * off, p[1] + G.nrm[1] * off]; };
const around = (G, a, d) => [G.P[0] + Math.cos(a) * d, G.P[1] + Math.sin(a) * d];
function spawn(G, i, cyc, salt, lineShare = 0.5) { // where particle i is born this cycle: on the focus or along the line's far half
  const h = hash(i, cyc, G.seed + salt);
  if (h < lineShare && G.L > G.r * 2.5) return onLine(G, 0.45 + 0.55 * hash(cyc, i, 11 + salt), (hash(i, cyc, 13 + salt) - 0.5) * G.r * 0.9);
  return around(G, hash(cyc, i, 17 + salt) * TAU, G.r * 0.75 * Math.sqrt(hash(i, cyc, 19 + salt)));
}
const upRot = (G) => Math.atan2(G.up[0], -G.up[1]); // turn a shape drawn pointing to -y so it points up the screen

export const TOUCHES = {
  // ---- idle effects (the item's own, whatever its school)
  // the amber wand's "simple weak sparks": a few small sparks popping off the amber now and then, out and gone
  sparks: { name: 'Weak sparks', draw(ctx, G) {
    for (let i = 0; i < 3; i++) {
      const [ph, cyc] = life(G, i, 1.1, 1); if (ph > 0.42) continue;
      const q = ph / 0.42, a = hash(cyc, i, G.seed) * TAU, d = G.r * (0.85 + 0.7 * Math.sqrt(q)), [x, y] = around(G, a, d), s = G.k * 2.6 * Math.sin(Math.PI * Math.min(1, q * 1.4 + 0.15));
      if (s < 0.3) continue;
      inked(ctx, () => starPath(ctx, x, y, s, 4, 0.34, a), q < 0.35 ? '#FFF6C8' : '#FFD86A', s < 2);
    }
  } },
  // a censer's incense: soft puffs welling up, growing, drifting off, thinning away
  smoke: { name: 'Incense smoke', draw(ctx, G) {
    for (let i = 0; i < 4; i++) {
      const [ph, cyc] = life(G, i, 2.2, 2), [bx, by] = around(G, hash(cyc, i, 5) * TAU, G.r * 0.4);
      const lift = ph * 22 * G.k, sway = Math.sin(ph * 4 + i * 1.7) * 3 * G.k + (hash(cyc, i, 9) - 0.5) * ph * 10 * G.k;
      const x = bx + G.up[0] * lift - G.up[1] * sway, y = by + G.up[1] * lift + G.up[0] * sway, s = G.k * (1.8 + 4.2 * ph);
      ctx.globalAlpha = clamp01(ph / 0.15) * (1 - ph) * 0.95;
      inked(ctx, () => { ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.arc(x + s * 0.7, y + s * 0.25, s * 0.7, 0, TAU); }, i % 2 ? '#D8D2CC' : '#C8C0BC');
    }
    ctx.globalAlpha = 1;
  } },
  // a lantern's candle: one small flame standing in the lantern, flickering in place
  candle: { name: 'Candle', draw(ctx, G) {
    const f = Math.sin(G.T * 13) * 0.08 + Math.sin(G.T * 21 + 1) * 0.06, s = G.k * 2.6 * (1 + f);
    ctx.save(); ctx.translate(G.P[0], G.P[1]); ctx.rotate(upRot(G) + Math.sin(G.T * 7) * 0.12); ctx.scale(1 - f, 1 + f);
    inked(ctx, () => flamePath(ctx, s), '#FF9A3D'); ctx.fillStyle = '#FFE8A0'; flamePath(ctx, s * 0.5); ctx.fill();
    ctx.restore();
  } },
  // the fire bowl's blaze: two big tongues of flame always licking up out of the bowl, a spark now and then
  blaze: { name: 'Blaze', draw(ctx, G) { fireFx(ctx, G, 4, 1.6, 0.35); } },

  // ---- the schools
  // fire: licks born on the item, climbing up the screen, swaying and shrinking away; embers drifting up and going out
  fire: { name: 'Fire', draw(ctx, G) { fireFx(ctx, G, 5, 1, 0.5); } },
  // frost: flakes falling off it slowly, turning; thin ice spikes growing out of it, holding, then breaking off
  frost: { name: 'Frost', draw(ctx, G) {
    for (let i = 0; i < 3; i++) { // ice spikes: grow, hold, snap
      const [ph, cyc] = life(G, i, 1.8, 3), [x, y] = spawn(G, i, cyc, 3, 0.6), a = hash(cyc, i, 41) * TAU;
      const grow = clamp01(ph / 0.3), fade = ph > 0.75 ? 1 - (ph - 0.75) / 0.25 : 1, len = G.k * 7 * grow, wd = G.k * 1.8;
      if (len < 0.3) continue; ctx.globalAlpha = fade;
      inked(ctx, () => { const c = Math.cos(a), s = Math.sin(a); ctx.beginPath(); ctx.moveTo(x - c * len * 0.3, y - s * len * 0.3); ctx.lineTo(x - s * wd, y + c * wd); ctx.lineTo(x + c * len, y + s * len); ctx.lineTo(x + s * wd, y - c * wd); ctx.closePath(); }, '#C4ECFC');
    }
    for (let i = 0; i < 4; i++) { // flakes: drift down the screen, slow, turning
      const [ph, cyc] = life(G, i + 5, 2.4, 4), [bx, by] = spawn(G, i, cyc, 4, 0.5), fall = ph * 16 * G.k, sway = Math.sin(ph * 5 + i) * 3.5 * G.k;
      const x = bx - G.up[0] * fall - G.up[1] * sway, y = by - G.up[1] * fall + G.up[0] * sway, s = G.k * 3.2, rot = G.T * 1.2 + i;
      ctx.globalAlpha = clamp01(ph / 0.12) * (1 - ph);
      flakeShape(ctx, x, y, s, rot);
    }
    ctx.globalAlpha = 1;
  } },
  // water: drops gather on its underside, swell, let go and fall (faster and faster); a thin stream of water circling it
  water: { name: 'Water', draw(ctx, G) {
    const turn = G.T * 2.2, R = G.r * 1.25;
    ctx.save(); // the stream: a crescent of water running round the focus
    const a0 = turn % TAU, span = 1.6;
    inked(ctx, () => { ctx.beginPath(); ctx.arc(G.P[0], G.P[1], R + G.k * 1.2, a0, a0 + span); ctx.arc(G.P[0], G.P[1], R - G.k * 0.6, a0 + span, a0, true); ctx.closePath(); }, '#5DB7E0');
    inked(ctx, () => { ctx.beginPath(); ctx.arc(G.P[0] + Math.cos(a0 + span) * (R + G.k * 0.3), G.P[1] + Math.sin(a0 + span) * (R + G.k * 0.3), G.k * 1.9, 0, TAU); }, '#7EC8F0');
    ctx.restore();
    for (let i = 0; i < 3; i++) {
      const [ph, cyc] = life(G, i, 1.5, 5), off = (hash(cyc, i, 23) - 0.5) * G.r * 1.2;
      const bx = G.P[0] - G.up[0] * G.r * 0.8 - G.up[1] * off, by = G.P[1] - G.up[1] * G.r * 0.8 + G.up[0] * off;
      if (ph < 0.45) { const s = G.k * (0.6 + 1.8 * ph / 0.45); inked(ctx, () => dropPath(ctx, bx - G.up[0] * s * 0.6, by - G.up[1] * s * 0.6, s, G.up[0], G.up[1], s * 1.8), '#7EC8F0'); continue; }
      const q = (ph - 0.45) / 0.55, fall = q * q * 26 * G.k, s = G.k * 2.3 * (1 - q * 0.3);
      ctx.globalAlpha = 1 - q * q;
      inked(ctx, () => dropPath(ctx, bx - G.up[0] * fall, by - G.up[1] * fall, s, G.up[0], G.up[1], s * (2 + q * 1.6)), '#7EC8F0');
    }
    ctx.globalAlpha = 1;
  } },
  // earth: heavy pebbles circling it slowly, bobbing and tumbling; grit crumbling off and dropping
  earth: { name: 'Earth', draw(ctx, G) {
    for (let i = 0; i < 3; i++) {
      const a = G.T * 0.9 + i / 3 * TAU + hash(i, G.seed), d = G.r * (1.45 + 0.18 * Math.sin(G.T * 1.7 + i * 2)), [x, y] = around(G, a, d), s = G.k * (2.3 + 0.9 * hash(i, G.seed, 1)), rot = G.T * (0.6 + i * 0.2);
      inked(ctx, () => { ctx.beginPath(); for (let j = 0; j < 5; j++) { const b = rot + j / 5 * TAU, rr = s * (0.75 + 0.35 * hash(i, j, 5)); ctx.lineTo(x + Math.cos(b) * rr, y + Math.sin(b) * rr); } ctx.closePath(); }, ['#B8A48A', '#A99C8B', '#C8B496'][i]);
    }
    for (let i = 0; i < 3; i++) {
      const [ph, cyc] = life(G, i + 7, 1.2, 6), [bx, by] = spawn(G, i, cyc, 6, 0.3), fall = ph * ph * 12 * G.k;
      ctx.globalAlpha = 1 - ph;
      inked(ctx, () => { ctx.beginPath(); ctx.rect(bx - G.up[0] * fall - G.k * 0.8, by - G.up[1] * fall - G.k * 0.8, G.k * 1.6, G.k * 1.6); }, '#7A6A58', true);
    }
    ctx.globalAlpha = 1;
  } },
  // air: three swift wind streaks whirling round it (thick at the head, thinning to a tail), a feather tumbling in the gust
  air: { name: 'Air', draw(ctx, G) {
    for (let i = 0; i < 3; i++) {
      const a0 = G.T * 5.2 + i / 3 * TAU, R = G.r * (1.25 + 0.25 * Math.sin(G.T * 2.3 + i * 2.1)), span = 1.25, n = 9;
      inked(ctx, () => { ctx.beginPath(); for (let j = 0; j <= n; j++) { const t = j / n, a = a0 - t * span, rr = R + G.k * 1.5 * (1 - t); ctx.lineTo(G.P[0] + Math.cos(a) * rr, G.P[1] + Math.sin(a) * rr); } for (let j = n; j >= 0; j--) { const t = j / n, a = a0 - t * span, rr = R - G.k * 1.5 * (1 - t) * 0.6; ctx.lineTo(G.P[0] + Math.cos(a) * rr, G.P[1] + Math.sin(a) * rr); } ctx.closePath(); }, '#E8FAF6');
    }
    const [ph] = life(G, 9, 2.6, 7), a = G.T * 3.1, d = G.r * (1.1 + ph * 1.2), [x, y] = around(G, a, d);
    ctx.globalAlpha = Math.sin(ph * Math.PI);
    inked(ctx, () => leafPath(ctx, x, y, a + G.T * 5, G.k * 2.8), '#F2F0E6');
    ctx.globalAlpha = 1;
  } },
  // lightning: jagged arcs snapping between points on it, re-struck every few hundredths of a second, flickering on and off;
  // sparks jumping off. No outline (round 23: "The shock effect shouldn't have an outline").
  storm: { name: 'Lightning', ink: 'none', draw(ctx, G) {
    const fr = Math.floor(G.T / 0.07);
    for (let i = 0; i < 2; i++) {
      if (hash(fr, i, G.seed) < 0.3) continue;
      const p0 = spawn(G, i, fr, 8, 0.55), a = hash(fr, i, 31) * TAU, p1 = around(G, a, G.r * (1.7 + 1.1 * hash(i, fr, 33)));
      boltPath(ctx, p0, p1, fr + i * 13, G.k);
    }
    for (let i = 0; i < 3; i++) {
      const [ph, cyc] = life(G, i + 11, 0.55, 9); if (ph > 0.5) continue;
      const q = ph / 0.5, a = hash(cyc, i, 37) * TAU, [x, y] = around(G, a, G.r * (1 + q * 1.1)), s = G.k * 2 * (1 - q);
      ctx.fillStyle = '#FFF7C2'; starPath(ctx, x, y, s + 0.4, 4, 0.3, a); ctx.fill();
    }
  } },
  // plants: leaves sprout from it, unfurl, sway a moment, then come away and drift down turning
  plant: { name: 'Plants', draw(ctx, G) {
    for (let i = 0; i < 4; i++) {
      const [ph, cyc] = life(G, i, 2.4, 10), [bx, by] = spawn(G, i, cyc, 10, 0.65), side = hash(cyc, i, 43) < 0.5 ? -1 : 1;
      const out = Math.atan2(by - G.P[1], bx - G.P[0]) + side * 0.6, grow = clamp01(ph / 0.3);
      let x = bx, y = by, rot = out + Math.sin(G.T * 3 + i) * 0.2, a = 1;
      if (ph > 0.62) { const q = (ph - 0.62) / 0.38, fall = q * 14 * G.k, sw = Math.sin(q * 6 + i) * 4 * G.k; x = bx - G.up[0] * fall - G.up[1] * sw; y = by - G.up[1] * fall + G.up[0] * sw; rot += q * 3 * side; a = 1 - q; }
      const s = G.k * 3 * (0.3 + 0.7 * grow), cx = x + Math.cos(rot) * s, cy = y + Math.sin(rot) * s;
      ctx.globalAlpha = a;
      inked(ctx, () => leafPath(ctx, cx, cy, rot, s), i % 2 ? '#7CC25A' : '#94D06A');
      ctx.strokeStyle = '#4E8A2E'; ctx.lineWidth = G.k * 0.5; ctx.beginPath(); ctx.moveTo(cx - Math.cos(rot) * s * 0.8, cy - Math.sin(rot) * s * 0.8); ctx.lineTo(cx + Math.cos(rot) * s * 0.6, cy + Math.sin(rot) * s * 0.6); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } },
  // radiant: four-pointed glints opening and closing on it, turning as they shine; motes of light rising slow
  radiant: { name: 'Radiant', draw(ctx, G) {
    for (let i = 0; i < 3; i++) {
      const [ph, cyc] = life(G, i, 1.3, 11), [x, y] = spawn(G, i, cyc, 11, 0.45), q = Math.sin(ph * Math.PI), s = G.k * (1.2 + 4.2 * q * q);
      inked(ctx, () => starPath(ctx, x, y, s, 4, 0.22, ph * 0.9), '#FFF4C0');
    }
    for (let i = 0; i < 3; i++) {
      const [ph, cyc] = life(G, i + 4, 2, 12), [bx, by] = spawn(G, i, cyc, 12, 0.4), lift = ph * 18 * G.k;
      ctx.globalAlpha = Math.sin(ph * Math.PI);
      inked(ctx, () => starPath(ctx, bx + G.up[0] * lift, by + G.up[1] * lift, G.k * 1.8, 4, 0.5, 0), '#FFE48A', true);
    }
    ctx.globalAlpha = 1;
  } },
  // necromancy: green soul-fire wisps winding up off it in a slow helix, their tails waving behind them
  dark: { name: 'Necromancy', draw(ctx, G) {
    for (let i = 0; i < 4; i++) {
      const [ph] = life(G, i, 2.1, 13), turn = ph * TAU * 1.1 + i / 4 * TAU, lift = ph * 20 * G.k, side = Math.cos(turn) * G.r * 0.95;
      const x = G.P[0] + G.up[0] * lift - G.up[1] * side, y = G.P[1] + G.up[1] * lift + G.up[0] * side, s = G.k * 3 * (1 - ph * 0.5);
      ctx.globalAlpha = 0.85 * clamp01(ph / 0.12) * (1 - ph * ph);
      ctx.save(); ctx.translate(x, y); ctx.rotate(upRot(G) + Math.sin(turn) * 0.5);
      inked(ctx, () => { ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI); ctx.bezierCurveTo(-s * 1.1, -s * 1.4, s * 0.6 + Math.sin(G.T * 6 + i) * s * 1.4, -s * 2.4, Math.sin(G.T * 6 + i + 1) * s * 1.1, -s * 4.2); ctx.bezierCurveTo(s * 0.4 + Math.sin(G.T * 6 + i) * s * 0.6, -s * 2.2, s * 1.1, -s * 1.1, s, 0); ctx.closePath(); }, '#A8EC64');
      ctx.fillStyle = '#E2FFB8'; ctx.beginPath(); ctx.arc(0, s * 0.15, s * 0.5, 0, Math.PI); ctx.quadraticCurveTo(s * 0.3, -s * 0.9, 0, -s * 1.5); ctx.quadraticCurveTo(-s * 0.3, -s * 0.9, -s * 0.5, s * 0.15); ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  } },
  // alchemy: bubbles welling out of it, wobbling up, swelling, and popping into a spit of droplets
  alchemy: { name: 'Alchemy', draw(ctx, G) {
    for (let i = 0; i < 4; i++) {
      const [ph, cyc] = life(G, i, 1.7, 14), [bx, by] = spawn(G, i, cyc, 14, 0.3), col = i % 2 ? '#F27FC8' : '#8FE05A';
      if (ph < 0.8) {
        const q = ph / 0.8, lift = q * 15 * G.k, sw = Math.sin(q * 9 + i) * 2 * G.k, x = bx + G.up[0] * lift - G.up[1] * sw, y = by + G.up[1] * lift + G.up[0] * sw, s = G.k * (1 + 2.2 * q);
        inked(ctx, () => { ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); }, col);
        ctx.fillStyle = '#FFFFFF'; ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.arc(x - s * 0.35, y - s * 0.35, s * 0.3, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      } else { // the pop: four droplets flung out, falling away
        const q = (ph - 0.8) / 0.2, lift = 15 * G.k, x = bx + G.up[0] * lift, y = by + G.up[1] * lift;
        ctx.globalAlpha = 1 - q;
        for (let j = 0; j < 4; j++) { const a = j / 4 * TAU + 0.4, d = G.k * (2 + 5 * q); dot(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, G.k * 1.1, col); }
        ctx.globalAlpha = 1;
      }
    }
  } },
  // hexes: three little runes circling it slowly, each turning on itself, fading in and out by turns
  hex: { name: 'Hexes', draw(ctx, G) {
    for (let i = 0; i < 3; i++) {
      const a = -G.T * 0.8 + i / 3 * TAU, [x, y] = around(G, a, G.r * 1.55), s = G.k * 3, q = 0.5 + 0.5 * Math.sin(G.T * 2.2 + i * 2.1);
      ctx.globalAlpha = 0.25 + 0.75 * q;
      ctx.save(); ctx.translate(x, y); ctx.rotate(G.T * 1.6 * (i % 2 ? -1 : 1));
      inkStroke(ctx, () => runePath(ctx, i, s), '#A66CE0', G.k * 0.9);
      ctx.restore();
    }
    for (let i = 0; i < 2; i++) { // a curse mote or two drifting off
      const [ph, cyc] = life(G, i + 3, 1.9, 15), [bx, by] = spawn(G, i, cyc, 15, 0.4), lift = ph * 10 * G.k;
      ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.9;
      dot(ctx, bx + G.up[0] * lift + Math.sin(ph * 7) * G.k * 2, by + G.up[1] * lift, G.k * (1.7 - ph * 0.7), '#7A3AA8');
    }
    ctx.globalAlpha = 1;
  } },
  // demonic: sharp dark-red flames with black hearts, snapping and flaring fast round it; ash falling off it
  occult: { name: 'Demonic', draw(ctx, G) {
    const fr = Math.floor(G.T / 0.06);
    for (let i = 0; i < 4; i++) {
      const [ph, cyc] = life(G, i, 0.9, 16), [x, y] = spawn(G, i, cyc, 16, 0.45), j = 0.8 + 0.4 * hash(fr, i, 51), s = G.k * 3.2 * rise(ph, 0.2) * j;
      if (s < 0.4) continue;
      ctx.save(); ctx.translate(x + G.up[0] * ph * 6 * G.k, y + G.up[1] * ph * 6 * G.k); ctx.rotate(upRot(G));
      inked(ctx, () => hellPath(ctx, s, fr + i), '#B81E3A');
      ctx.fillStyle = '#2A0E1A'; hellPath(ctx, s * 0.45, fr + i + 3); ctx.fill();
      ctx.restore();
    }
    for (let i = 0; i < 3; i++) {
      const [ph, cyc] = life(G, i + 6, 1.6, 17), [bx, by] = spawn(G, i, cyc, 17, 0.3), fall = ph * 12 * G.k, rot = ph * 6 + i;
      ctx.globalAlpha = 1 - ph;
      inked(ctx, () => { ctx.beginPath(); ctx.ellipse(bx - G.up[0] * fall + Math.sin(ph * 5) * 2 * G.k, by - G.up[1] * fall, G.k * 1.3, G.k * 0.6, rot, 0, TAU); }, '#3A2A30');
    }
    ctx.globalAlpha = 1;
  } },
  // eldritch: feelers reaching out of it, a wave running down each as it gropes, drawn back in; an eye opening and closing
  eldritch: { name: 'Eldritch', draw(ctx, G) {
    for (let i = 0; i < 3; i++) {
      const [ph, cyc] = life(G, i, 2.6, 18), a = hash(cyc, i, 61) * TAU, out = Math.sin(clamp01(ph) * Math.PI), L = G.r * (1 + 1.9 * out), n = 8;
      if (out < 0.08) continue;
      const pts = []; for (let j = 0; j <= n; j++) { const t = j / n, w = Math.sin(t * 5 - G.T * 5 + i) * G.k * 2.4 * t, d = G.r * 0.6 + L * t; pts.push([G.P[0] + Math.cos(a) * d - Math.sin(a) * w, G.P[1] + Math.sin(a) * d + Math.cos(a) * w]); }
      inked(ctx, () => { ctx.beginPath(); for (let j = 0; j <= n; j++) { const t = j / n, wd = G.k * 1.8 * (1 - t * 0.85), p = pts[j], q = pts[Math.min(n, j + 1)], o = pts[Math.max(0, j - 1)], dx = q[0] - o[0], dy = q[1] - o[1], dl = Math.hypot(dx, dy) || 1; ctx.lineTo(p[0] - dy / dl * wd, p[1] + dx / dl * wd); } for (let j = n; j >= 0; j--) { const t = j / n, wd = G.k * 1.8 * (1 - t * 0.85), p = pts[j], q = pts[Math.min(n, j + 1)], o = pts[Math.max(0, j - 1)], dx = q[0] - o[0], dy = q[1] - o[1], dl = Math.hypot(dx, dy) || 1; ctx.lineTo(p[0] + dy / dl * wd, p[1] - dx / dl * wd); } ctx.closePath(); }, '#3A9C86');
    }
    const [ph, cyc] = life(G, 9, 3, 19), open = Math.max(0, Math.sin(clamp01((ph - 0.1) / 0.6) * Math.PI)), [ex, ey] = around(G, hash(cyc, 5, 63) * TAU, G.r * 1.7);
    if (open > 0.05) {
      const w = G.k * 3.4, h = G.k * 2.2 * open;
      inked(ctx, () => { ctx.beginPath(); ctx.moveTo(ex - w, ey); ctx.quadraticCurveTo(ex, ey - h * 1.6, ex + w, ey); ctx.quadraticCurveTo(ex, ey + h * 1.6, ex - w, ey); ctx.closePath(); }, '#EDF4D8');
      ctx.fillStyle = '#2E8A6E'; ctx.beginPath(); ctx.arc(ex, ey, Math.min(h, G.k * 1.3), 0, TAU); ctx.fill();
    }
  } },
  // blood: drops drawn in to it from all round, spiralling in fast like a siphon; now and then a drop running off
  blood: { name: 'Blood', draw(ctx, G) {
    for (let i = 0; i < 6; i++) {
      const [ph, cyc] = life(G, i, 1.2, 20), a0 = hash(cyc, i, 71) * TAU, q = ph * ph, d = G.r * (0.7 + 2.0 * (1 - q)), a = a0 + q * 2.4;
      const [x, y] = around(G, a, d), va = a + Math.PI / 2 * 0.6, tx = -Math.cos(a) * 0.8 + Math.cos(va) * 0.6, ty = -Math.sin(a) * 0.8 + Math.sin(va) * 0.6, tl = Math.hypot(tx, ty) || 1;
      ctx.globalAlpha = clamp01(ph / 0.15) * (ph > 0.85 ? (1 - ph) / 0.15 : 1);
      inked(ctx, () => dropPath(ctx, x, y, G.k * 1.5, -tx / tl, -ty / tl, G.k * (2.5 + 3 * q)), '#C8302E');
    }
    const [ph] = life(G, 8, 1.7, 21);
    if (ph > 0.5) { const q = (ph - 0.5) / 0.5, fall = q * q * 18 * G.k; ctx.globalAlpha = 1 - q; inked(ctx, () => dropPath(ctx, G.P[0] - G.up[0] * (G.r + fall), G.P[1] - G.up[1] * (G.r + fall), G.k * 1.7, G.up[0], G.up[1], G.k * 4), '#A82030'); }
    ctx.globalAlpha = 1;
  } },
  // mind: broken rings of thought pulsing out of it one after another, turning as they spread; motes weaving a figure eight
  mind: { name: 'Mind', draw(ctx, G) {
    for (let i = 0; i < 2; i++) {
      const ph = (G.T / 1.4 + i / 2) % 1, R = G.r * (0.9 + 1.6 * ph), rot = G.T * 0.9 + i;
      ctx.globalAlpha = 1 - ph;
      for (let j = 0; j < 3; j++) { const a = rot + j / 3 * TAU; inkStroke(ctx, () => { ctx.beginPath(); ctx.arc(G.P[0], G.P[1], R, a, a + 1.25); }, '#D4C6FF', G.k * 1.4 * (1 - ph * 0.5)); }
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 3; i++) {
      const t = G.T * 1.3 + i / 3 * TAU, s = Math.sin(t), c = Math.cos(t), den = 1 + s * s, R = G.r * 1.7;
      const lx = R * c / den, ly = R * s * c / den, x = G.P[0] + lx * G.nrm[0] + ly * G.dir[0], y = G.P[1] + lx * G.nrm[1] + ly * G.dir[1];
      inked(ctx, () => starPath(ctx, x, y, G.k * 2, 4, 0.5, t), '#EAE2FF', true);
    }
  } },
  // nature (the Druid's): leaves on a little wind, whirling up round it in a rising spiral; pollen bobbing and winking
  nature: { name: 'Nature', draw(ctx, G) {
    for (let i = 0; i < 4; i++) {
      const [ph] = life(G, i, 2.8, 22), a = ph * TAU * 1.4 + i / 4 * TAU, d = G.r * (1 + ph * 0.9), lift = ph * 12 * G.k;
      const [x0, y0] = around(G, a, d), x = x0 + G.up[0] * lift, y = y0 + G.up[1] * lift;
      const ls = G.k * 2.8 * Math.min(1, ph / 0.12) * (ph > 0.85 ? (1 - ph) / 0.15 : 1); if (ls < 0.3) continue;
      inked(ctx, () => leafPath(ctx, x, y, a + Math.PI / 2 + Math.sin(G.T * 4 + i) * 0.4, ls), ['#6FB040', '#9AD45A', '#7CC24A', '#C8D25A'][i]);
    }
    for (let i = 0; i < 3; i++) {
      const [ph, cyc] = life(G, i + 5, 1.6, 23), [bx, by] = spawn(G, i, cyc, 23, 0.3), b = Math.sin(G.T * 3 + i) * 2 * G.k;
      ctx.globalAlpha = Math.sin(ph * Math.PI);
      dot(ctx, bx + G.up[0] * (b + 4 * G.k), by + G.up[1] * (b + 4 * G.k), G.k * 1.2, '#F4E87A');
    }
    ctx.globalAlpha = 1;
  } },
};
TOUCHES.necromancy = TOUCHES.dark; TOUCHES.demonic = TOUCHES.occult; TOUCHES.lightning = TOUCHES.storm; TOUCHES.plants = TOUCHES.plant;

function fireFx(ctx, G, n, size, lineShare) {
  for (let i = 0; i < n; i++) { // licks: born, climbing up the screen and swaying, shrinking away
    const [ph, cyc] = life(G, i, 0.75, 30), [bx, by] = spawn(G, i, cyc, 30, lineShare), lift = ph * 9 * G.k * size;
    const s = G.k * size * (2.4 + 1.6 * hash(cyc, i, 81)) * rise(ph, 0.3);
    if (s < 0.4) continue;
    const x = bx + G.up[0] * lift, y = by + G.up[1] * lift;
    ctx.save(); ctx.translate(x, y); ctx.rotate(upRot(G) + Math.sin(G.T * 9 + i * 2) * 0.22); ctx.scale(1 + 0.12 * Math.sin(G.T * 17 + i), 1 - 0.1 * Math.sin(G.T * 17 + i));
    inked(ctx, () => flamePath(ctx, s), '#FF8A3D'); ctx.fillStyle = '#FFE08A'; flamePath(ctx, s * 0.5); ctx.fill();
    ctx.restore();
  }
  for (let i = 0; i < (size > 1.2 ? 2 : 1); i++) { // embers: a small bright spark or two drifting up, fading out
    const [ph, cyc] = life(G, i + n, 1.3, 31), [bx, by] = spawn(G, i, cyc, 31, lineShare), lift = (6 + ph * 18) * G.k * size, sw = Math.sin(ph * 8 + i) * 3 * G.k;
    const er = G.k * 1.7 * (1 - ph * 0.6), x = bx + G.up[0] * lift - G.up[1] * sw, y = by + G.up[1] * lift + G.up[0] * sw;
    ctx.globalAlpha = 1 - ph * ph;
    inked(ctx, () => starPath(ctx, x, y, er, 4, 0.45, ph * 3), ph < 0.5 ? '#FFE6A0' : '#FFC040', true);
  }
  ctx.globalAlpha = 1;
}
function flakeShape(ctx, x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const arms = () => { ctx.beginPath(); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI; ctx.moveTo(Math.cos(a) * s, Math.sin(a) * s); ctx.lineTo(-Math.cos(a) * s, -Math.sin(a) * s); } };
  inkStroke(ctx, arms, '#F4FCFF', s * 0.36, true); // crisp: thin arms, a thin pale-blue line round them
  ctx.restore();
}
function boltPath(ctx, p0, p1, seed, k) { // a jagged arc: a thin glow under, a bright core
  const n = 5, L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1, nx = -(p1[1] - p0[1]) / L, ny = (p1[0] - p0[0]) / L;
  const path = () => { ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); for (let i = 1; i < n; i++) { const t = i / n, o = (hash(seed, i) - 0.5) * L * 0.5 * Math.sin(t * Math.PI); ctx.lineTo(p0[0] + (p1[0] - p0[0]) * t + nx * o, p0[1] + (p1[1] - p0[1]) * t + ny * o); } ctx.lineTo(p1[0], p1[1]); };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,240,140,0.28)'; ctx.lineWidth = k * 4; path(); ctx.stroke();
  ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = '#FFE66B'; ctx.lineWidth = k * 1.6; path(); ctx.stroke();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = k * 0.6; path(); ctx.stroke();
  ctx.restore();
}
function hellPath(ctx, s, seed) { // a flame of three sharp tongues, the tallest wavering
  const t = [hash(seed, 1), hash(seed, 2), hash(seed, 3)];
  ctx.beginPath(); ctx.moveTo(-s, s * 0.4);
  ctx.lineTo(-s * 0.85, -s * (0.9 + 0.4 * t[0])); ctx.lineTo(-s * 0.35, -s * 0.2);
  ctx.lineTo(0, -s * (1.9 + 0.5 * t[1])); ctx.lineTo(s * 0.35, -s * 0.2);
  ctx.lineTo(s * 0.85, -s * (0.9 + 0.4 * t[2])); ctx.lineTo(s, s * 0.4);
  ctx.quadraticCurveTo(0, s * 1.2, -s, s * 0.4); ctx.closePath();
}
function runePath(ctx, i, s) { // three marks: a forked line, a crossed ring, a broken triangle
  ctx.beginPath();
  if (i === 0) { ctx.moveTo(0, s); ctx.lineTo(0, -s); ctx.moveTo(0, -s * 0.1); ctx.lineTo(-s * 0.7, -s * 0.8); ctx.moveTo(0, -s * 0.1); ctx.lineTo(s * 0.7, -s * 0.8); }
  else if (i === 1) { ctx.arc(0, 0, s * 0.75, 0, TAU); ctx.moveTo(-s, s); ctx.lineTo(s, -s); }
  else { ctx.moveTo(-s * 0.4, -s * 0.85); ctx.lineTo(-s, s * 0.7); ctx.lineTo(s, s * 0.7); ctx.lineTo(s * 0.4, -s * 0.85); ctx.moveTo(0, -s * 0.4); ctx.lineTo(0, s * 0.2); }
}

// ---------------------------------------------------------------- placing and drawing
// a point in the figure's 220 box -> room units, for a figure at (x, y) facing face, sizeU room units per box
export function boxToRoom(p, x, y, face, sizeU) {
  const k = sizeU / 220, a = face - Math.PI / 2, dx = (p[0] - 100) * k, dy = (p[1] - 100) * k;
  return [x + dx * Math.cos(a) - dy * Math.sin(a), y + dx * Math.sin(a) + dy * Math.cos(a)];
}
// the effects an anchor shows: its item's own (idle) and its school's
export function touchesFor(anchor, school) {
  const out = []; if (!anchor) return out;
  if (anchor.idle && TOUCHES[anchor.idle]) out.push(anchor.idle);
  const s = school || anchor.school; if (s && s !== 'none' && TOUCHES[s]) out.push(s);
  return out;
}
export function drawTouch(ctx, o) {
  const an = o.anchor; if (!an) return;
  const list = touchesFor(an, o.school); if (!list.length) return;
  const sizeU = o.sizeU || 86.4, face = o.face == null ? Math.PI / 2 : o.face, mp = o.map || ((p) => p);
  const to = (p) => boxToRoom(mp(p), o.x || 0, o.y || 0, face, sizeU);
  const A = to(an.line ? an.line[0] : an.point), B = to(an.line ? an.line[1] : an.point), P = to(an.point || an.line[1]);
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), dir = L ? [(B[0] - A[0]) / L, (B[1] - A[1]) / L] : [0, 1];
  const k = sizeU / 86.4, r = Math.max(2.5 * k, (an.r || 8) * sizeU / 220);
  const G = { A, B, P, L, dir, nrm: [-dir[1], dir[0]], r, k, up: o.up || [0, -1], T: o.T || 0, seed: o.seed || 1 };
  const sc = o.scale || 1;
  ctx.save(); if (sc !== 1) ctx.scale(sc, sc);
  const soft = FXO === 'none' ? 'none' : 'soft';
  try {
    for (const name of list) { const E = TOUCHES[name]; setFxInk(E.ink || soft); E.draw(ctx, G); }
  } finally { setFxInk(null); ctx.restore(); ctx.globalAlpha = 1; }
}

// ---------------------------------------------------------------- an anchor for a generator that doesn't export fxAnchor yet
// Works it out from the figure's own picture: the weapon part's pixels (its group: o.part, or the first of arm-r-weapon,
// arm-r-axe, arm-r-sword, arm-r), their long axis (the mean and the main direction of the pixels), the end of that axis
// furthest from the shoulder (data-pivot) is the tip. kind 'blade': the line runs from 40% of the way out to the tip, the
// point at 75%; kind 'head' (an axe, a hammer): the point is the middle of the far end's pixels, the line the far end's
// outer edge (its pixels furthest out to the side). Browser only (it draws the part on a canvas). Asynchronous.
export async function anchorFromSvg(svg, o = {}) {
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
  const ids = o.part ? [o.part] : ['arm-r-weapon', 'arm-r-axe', 'arm-r-sword', 'arm-r'];
  const part = ids.map((id) => doc.getElementById(id)).find(Boolean); if (!part) return null;
  const pv = (part.getAttribute('data-pivot') || '154 108').trim().split(/[\s,]+/).map(Number);
  const sprite = doc.getElementById('sprite');
  [...sprite.children].forEach((c) => { if (c !== part) c.remove(); });
  const S = 2, W = 220 * S, text = new XMLSerializer().serializeToString(doc).replace(/width="220" height="220"/, `width="${W}" height="${W}"`);
  const url = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
  const img = new Image(); img.src = url; await img.decode(); URL.revokeObjectURL(url);
  const c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'); g.drawImage(img, 0, 0, W, W);
  const d = g.getImageData(0, 0, W, W).data, pts = [];
  for (let y = 0; y < W; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 128) pts.push([x / S - 10, y / S - 10]);
  if (pts.length < 10) return null;
  let mx = 0, my = 0; for (const p of pts) { mx += p[0]; my += p[1]; } mx /= pts.length; my /= pts.length;
  let sxx = 0, syy = 0, sxy = 0; for (const [x, y] of pts) { sxx += (x - mx) ** 2; syy += (y - my) ** 2; sxy += (x - mx) * (y - my); }
  const th = 0.5 * Math.atan2(2 * sxy, sxx - syy); let ax = [Math.cos(th), Math.sin(th)];
  let lo = Infinity, hi = -Infinity; for (const [x, y] of pts) { const t = (x - mx) * ax[0] + (y - my) * ax[1]; if (t < lo) lo = t; if (t > hi) hi = t; }
  const end = (t) => [mx + ax[0] * t, my + ax[1] * t];
  if (Math.hypot(...end(lo).map((v, i) => v - pv[i])) > Math.hypot(...end(hi).map((v, i) => v - pv[i]))) { ax = [-ax[0], -ax[1]]; [lo, hi] = [-hi, -lo]; } // the tip: away from the shoulder
  const at = (u) => end(lo + (hi - lo) * u), rd = (p) => p.map((v) => Math.round(v * 10) / 10);
  if ((o.kind || 'blade') === 'head') {
    const nrm = [-ax[1], ax[0]], far = pts.filter(([x, y]) => (x - mx) * ax[0] + (y - my) * ax[1] > lo + (hi - lo) * 0.72);
    let cx = 0, cy = 0; for (const p of far) { cx += p[0]; cy += p[1]; } cx /= far.length; cy /= far.length;
    const side = far.map(([x, y]) => (x - mx) * nrm[0] + (y - my) * nrm[1]), sMax = Math.max(...side), sMin = Math.min(...side), dom = Math.abs(sMax) > Math.abs(sMin) ? sMax : sMin;
    const edge = far.filter((p, i) => Math.abs(side[i] - dom) < Math.abs(dom) * 0.2 + 1);
    const ts = edge.map(([x, y]) => (x - mx) * ax[0] + (y - my) * ax[1]), e0 = Math.min(...ts), e1 = Math.max(...ts), base = [mx + nrm[0] * dom * 0.92, my + nrm[1] * dom * 0.92];
    return { line: [rd([base[0] + ax[0] * e0, base[1] + ax[1] * e0]), rd([base[0] + ax[0] * e1, base[1] + ax[1] * e1])], point: rd([cx, cy]), r: Math.round(Math.abs(dom) * 0.5 * 10) / 10, idle: null, school: o.school || 'none', fallback: true };
  }
  return { line: [rd(at(0.4)), rd(at(0.98))], point: rd(at(0.75)), r: 9, idle: null, school: o.school || 'none', fallback: true };
}
// the anchor for an item of a gear module: its own fxAnchor if it has one, else the fallback from its figure's picture
export async function anchorFor(M, spec, svg, build, kind) {
  if (M && typeof M.fxAnchor === 'function') return M.fxAnchor(spec, build);
  return anchorFromSvg(svg, { kind });
}
