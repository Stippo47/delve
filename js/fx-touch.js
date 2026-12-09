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
// box -> box step (the arm's pose, when the weapon part swings). Every effect repeats exactly every LOOP (6) seconds
// (round 25 polish, lane p25-fx), so a LOOP-second film loops with no seam.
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
  '#F4E87A': '#B89A28', '#E4DED8': '#A49A94', '#D6CEC8': '#9C928C', '#C8B6FF': '#8A78D0', '#F7D6E6': '#C07A9C', '#C48AF0': '#6E3EA8', '#EDF4D8': '#5E9A80', '#E2FFB8': '#7ABF3A', '#A8EC64': '#6AA83A' };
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
// a tapering ribbon through pts (a wind streak, a feeler, a thought's trail): half-width wd(t) at t 0..1 along it
function ribbon(ctx, pts, wd, fill) {
  const n = pts.length - 1, edge = (j, sg) => { const p = pts[j], q = pts[Math.min(n, j + 1)], o = pts[Math.max(0, j - 1)], dx = q[0] - o[0], dy = q[1] - o[1], dl = Math.hypot(dx, dy) || 1, w = wd(j / n) * sg; ctx.lineTo(p[0] - dy / dl * w, p[1] + dx / dl * w); };
  inked(ctx, () => { ctx.beginPath(); for (let j = 0; j <= n; j++) edge(j, 1); for (let j = n; j >= 0; j--) edge(j, -1); ctx.closePath(); }, fill);
}
function leafPath(ctx, x, y, a, s) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-s, 0); ctx.quadraticCurveTo(0, -s * 0.85, s, 0); ctx.quadraticCurveTo(0, s * 0.85, -s, 0); ctx.closePath(); ctx.restore(); }
// The loop (round 25 polish, lane p25-fx): every motion repeats exactly after LOOP seconds, so a LOOP-second film loops
// with no seam (in a fight a figure's seed staggers it). A rate is snapped to whole turns per loop (tw), a particle's life
// to a whole number of lives per loop, its cycle count wraps (life), a flicker's frames wrap (steps).
export const LOOP = 6;
const wq = (w) => (Math.round(w * LOOP / TAU) || Math.sign(w)) * TAU / LOOP;
const tw = (G, w) => G.T * wq(w);
const steps = (G, dt) => { const n = Math.max(1, Math.round(LOOP / dt)); return Math.floor(G.T * n / LOOP) % n; };
// the life of a particle i: its phase 0..1 in its own cycle and which cycle it is in (to re-roll where it is born)
function life(G, i, per, salt = 0) { const n = Math.max(1, Math.round(LOOP / (per * (0.8 + 0.4 * hash(i, G.seed, 7 + salt))))), x = G.T * n / LOOP + hash(i, G.seed, 3 + salt); return [x % 1, Math.floor(x) % n]; }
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
      const x = bx + G.up[0] * lift - G.up[1] * sway, y = by + G.up[1] * lift + G.up[0] * sway, s = G.k * (1.8 + 3.4 * ph) * Math.min(1, ph / 0.15, (1 - ph) / 0.35);
      if (s < 0.4) continue; // (p25-fx: solid puffs that swell and shrink away; see-through puffs showed their outlines, grey mud)
      inked(ctx, () => { ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.moveTo(x + s * 1.4, y + s * 0.25); ctx.arc(x + s * 0.7, y + s * 0.25, s * 0.7, 0, TAU); }, i % 2 ? '#E4DED8' : '#D6CEC8');
    }
  } },
  // a lantern's candle: one small flame standing in the lantern, flickering in place
  candle: { name: 'Candle', draw(ctx, G) {
    const f = Math.sin(tw(G, 13)) * 0.08 + Math.sin(tw(G, 21) + 1) * 0.06, s = G.k * 2.6 * (1 + f);
    ctx.save(); ctx.translate(G.P[0], G.P[1]); ctx.rotate(upRot(G) + Math.sin(tw(G, 7)) * 0.12); ctx.scale(1 - f, 1 + f);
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
      const grow = clamp01(ph / 0.3), fade = ph > 0.75 ? 1 - (ph - 0.75) / 0.25 : 1, len = G.k * 7 * grow * fade, wd = G.k * 1.8 * (0.4 + 0.6 * fade);
      if (len < 0.3) continue; // (p25-fx: breaks off by shrinking, never see-through: faded shapes showed their outline, muddy)
      inked(ctx, () => { const c = Math.cos(a), s = Math.sin(a); ctx.beginPath(); ctx.moveTo(x - c * len * 0.3, y - s * len * 0.3); ctx.lineTo(x - s * wd, y + c * wd); ctx.lineTo(x + c * len, y + s * len); ctx.lineTo(x + s * wd, y - c * wd); ctx.closePath(); }, '#C4ECFC');
    }
    for (let i = 0; i < 4; i++) { // flakes: drift down the screen, slow, turning
      const [ph, cyc] = life(G, i + 5, 2.4, 4), [bx, by] = spawn(G, i, cyc, 4, 0.5), fall = ph * 16 * G.k, sway = Math.sin(ph * 5 + i) * 3.5 * G.k;
      const x = bx - G.up[0] * fall - G.up[1] * sway, y = by - G.up[1] * fall + G.up[0] * sway, s = G.k * 3.2 * Math.min(1, ph / 0.12, (1 - ph) / 0.3), rot = tw(G, 1.2) + i;
      if (s < 0.5) continue;
      flakeShape(ctx, x, y, s, rot);
    }
    ctx.globalAlpha = 1;
  } },
  // water: drops gather on its underside, swell, let go and fall (faster and faster); droplets hop up out of it like a
  // spring, arc over and fall past it. (p25-fx: round 25's stream circling the focus read as a ring; the hops are arcs.)
  water: { name: 'Water', draw(ctx, G) {
    const rt = [-G.up[1], G.up[0]];
    for (let i = 0; i < 2; i++) { // the hops: up, over, down past where they came from
      const [ph, cyc] = life(G, i + 4, 1.1, 24), [bx, by] = spawn(G, i, cyc, 24, 0.5), side = hash(cyc, i, 25) < 0.5 ? -1 : 1;
      const H = G.k * (6 + 3 * hash(cyc, i, 26)), D = G.k * (5 + 4 * hash(i, cyc, 27)) * side, q = ph;
      const u = 4 * H * q * (1 - q) - q * q * G.k * 7, h = D * q, du = 4 * H * (1 - 2 * q) - 14 * G.k * q, dh = D;
      const x = bx + G.up[0] * u + rt[0] * h, y = by + G.up[1] * u + rt[1] * h, vx = G.up[0] * du + rt[0] * dh, vy = G.up[1] * du + rt[1] * dh, vl = Math.hypot(vx, vy) || 1;
      const s = G.k * 1.9 * (q > 0.8 ? 1 - (q - 0.8) / 0.2 * 0.7 : Math.min(1, 0.4 + q * 4));
      inked(ctx, () => dropPath(ctx, x, y, s, -vx / vl, -vy / vl, s * 2.4), '#7EC8F0');
    }
    for (let i = 0; i < 3; i++) {
      const [ph, cyc] = life(G, i, 1.5, 5), off = (hash(cyc, i, 23) - 0.5) * G.r * 1.2;
      const bx = G.P[0] - G.up[0] * G.r * 0.8 - G.up[1] * off, by = G.P[1] - G.up[1] * G.r * 0.8 + G.up[0] * off;
      if (ph < 0.45) { const s = G.k * (0.6 + 1.8 * ph / 0.45); inked(ctx, () => dropPath(ctx, bx - G.up[0] * s * 0.6, by - G.up[1] * s * 0.6, s, G.up[0], G.up[1], s * 1.8), '#7EC8F0'); continue; }
      const q = (ph - 0.45) / 0.55, fall = q * q * 26 * G.k, s = G.k * 2.3 * (1 - q * q * 0.75); // (p25-fx: shrinks away; a see-through drop showed its outline, muddy)
      inked(ctx, () => dropPath(ctx, bx - G.up[0] * fall, by - G.up[1] * fall, s, G.up[0], G.up[1], s * (2 + q * 1.6)), '#7EC8F0');
    }
    ctx.globalAlpha = 1;
  } },
  // earth: heavy pebbles circling it slowly, bobbing and tumbling; grit crumbling off and dropping
  earth: { name: 'Earth', draw(ctx, G) {
    for (let i = 0; i < 3; i++) { // (p25-fx: bigger and warmer: the grey-beige stones were lost on the light floor)
      const a = tw(G, 0.9) + i / 3 * TAU + hash(i, G.seed), d = G.r * 1.2 + G.k * (4.5 + 0.8 * Math.sin(tw(G, 1.7) + i * 2)), [x, y] = around(G, a, d), s = G.k * (2.9 + 0.9 * hash(i, G.seed, 1)), rot = tw(G, 0.6 + i * 0.2) * (i % 2 ? -1 : 1);
      inked(ctx, () => { ctx.beginPath(); for (let j = 0; j < 5; j++) { const b = rot + j / 5 * TAU, rr = s * (0.75 + 0.35 * hash(i, j, 5)); ctx.lineTo(x + Math.cos(b) * rr, y + Math.sin(b) * rr); } ctx.closePath(); }, ['#B08A5A', '#9A7C58', '#C29E6E'][i]);
    }
    for (let i = 0; i < 3; i++) {
      const [ph, cyc] = life(G, i + 7, 1.2, 6), [bx, by] = spawn(G, i, cyc, 6, 0.3), fall = ph * ph * 12 * G.k;
      const g = G.k * 0.9 * (1 - ph * 0.7);
      inked(ctx, () => { ctx.beginPath(); ctx.rect(bx - G.up[0] * fall - g, by - G.up[1] * fall - g, g * 2, g * 2); }, '#7A6A58', true);
    }
    ctx.globalAlpha = 1;
  } },
  // air: gusts streaming past it across the screen, each a tapering streak (thick at the head) that snakes as it goes and
  // hooks into a curl at its end; a feather riding the gust, fluttering. (p25-fx: round 25's streaks whirled round the
  // focus, three arcs that read as a ring at game size; now the wind blows one way, through and past it.)
  air: { name: 'Air', draw(ctx, G) {
    const rt = [-G.up[1], G.up[0]], n = 9;
    for (let i = 0; i < 3; i++) {
      const [ph, cyc] = life(G, i, 0.8, 7), off = (hash(cyc, i, 26) - 0.5) * (G.r * 2 + G.k * 6), S = G.r * 1.5 + G.k * 10;
      const head = -S + ph * S * 2, len = G.k * 11 * Math.min(1, ph / 0.25, (1 - ph) / 0.3 + 0.15), wv = hash(cyc, i, 27) * TAU, curl = clamp01((ph - 0.55) / 0.45);
      const at = (t) => { // t 0 the head .. 1 the tail: along the wind, snaking; the head hooks up into a curl late in its life
        const b = head - t * len, w = Math.sin(b / G.k * 0.35 + wv) * G.k * 1.6, c = curl * (1 - t) * (1 - t), ca = c * 2.6;
        const hx = b + Math.sin(ca) * G.k * 3 * c - G.k * 2 * c, hu = off + w + (1 - Math.cos(ca)) * G.k * 3;
        return [G.P[0] + rt[0] * hx + G.up[0] * hu, G.P[1] + rt[1] * hx + G.up[1] * hu];
      };
      const pts = []; for (let j = 0; j <= n; j++) pts.push(at(j / n));
      ribbon(ctx, pts, (t) => G.k * (1.5 * (1 - t) + 0.15), '#E8FAF6');
    }
    const [ph, cyc] = life(G, 9, 2, 8), S = G.r * 1.5 + G.k * 12, h = -S + ph * S * 2, u = (hash(cyc, 9, 28) - 0.5) * G.r * 2 + Math.sin(tw(G, 7)) * G.k * 2.5;
    const x = G.P[0] + rt[0] * h + G.up[0] * u, y = G.P[1] + rt[1] * h + G.up[1] * u, fs = G.k * 3 * Math.min(1, ph / 0.12, (1 - ph) / 0.12);
    if (fs > 0.4) inked(ctx, () => leafPath(ctx, x, y, tw(G, 5) + Math.sin(tw(G, 3.1)) * 0.8, fs), '#F2F0E6');
  } },
  // lightning: jagged arcs snapping between points on it, re-struck every few hundredths of a second, flickering on and off;
  // sparks jumping off. No outline (round 23: "The shock effect shouldn't have an outline").
  storm: { name: 'Lightning', ink: 'none', draw(ctx, G) {
    const fr = steps(G, 0.07);
    for (let i = 0; i < 2; i++) {
      if (hash(fr, i, G.seed) < 0.3) continue;
      const p0 = spawn(G, i, fr, 8, 0.55), a = hash(fr, i, 31) * TAU, p1 = around(G, a, G.r * (2 + 1.2 * hash(i, fr, 33)) + G.k * 2.5); // (p25-fx: longer arcs: they were a speck at game size)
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
      let x = bx, y = by, rot = out + Math.sin(tw(G, 3) + i) * 0.2, a = 1;
      if (ph > 0.62) { const q = (ph - 0.62) / 0.38, fall = q * 14 * G.k, sw = Math.sin(q * 6 + i) * 4 * G.k; x = bx - G.up[0] * fall - G.up[1] * sw; y = by - G.up[1] * fall + G.up[0] * sw; rot += q * 3 * side; a = 1 - q * 0.75; }
      const s = G.k * 3.6 * (0.3 + 0.7 * grow) * a, // (p25-fx: a little bigger, to read at game size)
        cx = x + Math.cos(rot) * s, cy = y + Math.sin(rot) * s;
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
      const ms = G.k * 1.9 * Math.sin(ph * Math.PI); if (ms < 0.4) continue;
      inked(ctx, () => starPath(ctx, bx + G.up[0] * lift, by + G.up[1] * lift, ms, 4, 0.5, 0), '#FFE48A', true);
    }
    ctx.globalAlpha = 1;
  } },
  // necromancy: green soul-fire wisps winding up off it in a slow helix, their tails waving behind them
  dark: { name: 'Necromancy', draw(ctx, G) {
    for (let i = 0; i < 4; i++) {
      const [ph] = life(G, i, 2.1, 13), turn = ph * TAU * 1.1 + i / 4 * TAU, lift = ph * 20 * G.k, side = Math.cos(turn) * G.r * 0.95;
      const x = G.P[0] + G.up[0] * lift - G.up[1] * side, y = G.P[1] + G.up[1] * lift + G.up[0] * side, s = G.k * 3 * (1 - ph * 0.5) * Math.min(1, ph / 0.1, (1 - ph) / 0.3);
      if (s < 0.4) continue; // (p25-fx: born and gone by size, not by fading: a see-through wisp showed its own outline through it, muddy)
      ctx.save(); ctx.translate(x, y); ctx.rotate(upRot(G) + Math.sin(turn) * 0.5);
      inked(ctx, () => { ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI); ctx.bezierCurveTo(-s * 1.1, -s * 1.4, s * 0.6 + Math.sin(tw(G, 6) + i) * s * 1.4, -s * 2.4, Math.sin(tw(G, 6) + i + 1) * s * 1.1, -s * 4.2); ctx.bezierCurveTo(s * 0.4 + Math.sin(tw(G, 6) + i) * s * 0.6, -s * 2.2, s * 1.1, -s * 1.1, s, 0); ctx.closePath(); }, '#A8EC64');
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
        for (let j = 0; j < 4; j++) { const a = j / 4 * TAU + 0.4, d = G.k * (2 + 5 * q); dot(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, G.k * 1.2 * (1 - q * 0.7), col); }
      }
    }
  } },
  // hexes: curse sigils written onto the air beside it (each stroke drawn on, quickly), throbbing twice like a heartbeat,
  // then cracking in two along a jagged line, the halves sliding apart, sinking and shrinking away; curse motes sinking in
  // a slow curl. (p25-fx: round 25's runes circled and faded in and out, thin and see-through: soft and thick at game size.
  // Now bold solid strokes, never see-through, and a motion no other school has: written, throb, crack.)
  hex: { name: 'Hexes', draw(ctx, G) {
    for (let i = 0; i < 2; i++) {
      const [ph, cyc] = life(G, i, 1.7, 15), side = (i + cyc) % 2 ? 1 : -1, gi = (cyc + i * 2) % 3;
      const [x, y] = G.L > G.r * 2.5 && hash(i, cyc, 91) < 0.55 ? onLine(G, 0.5 + 0.45 * hash(cyc, i, 92), side * (G.r + G.k * 5.5)) : around(G, hash(cyc, i, 93) * TAU, G.r + G.k * 5);
      const s = G.k * 4, rot = upRot(G) + (hash(cyc, i, 94) - 0.5) * 0.7;
      let sc = 1, split = 0, sink = 0, drawn = 1;
      if (ph < 0.14) drawn = ph / 0.14;
      else if (ph < 0.68) { const q = (ph - 0.14) / 0.54, b = Math.max(0, Math.sin(q * 2 * TAU)); sc = 1 + 0.18 * b * b * b; }
      else { const q = (ph - 0.68) / 0.32; split = q; sink = q * q * G.k * 7; sc = 1 - 0.75 * q * q; }
      const glyph = () => { if (drawn < 1) ctx.setLineDash([drawn * s * 5.2, s * 9]); inkStroke(ctx, () => runePath(ctx, gi, s), '#C48AF0', G.k * 1.9); if (drawn < 1) ctx.setLineDash([]); };
      if (!split) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); glyph(); ctx.restore(); continue; }
      const sx = x - G.up[0] * sink, sy = y - G.up[1] * sink, d = split * G.k * 3.5, big = s * 2.5;
      for (let h = -1; h <= 1; h += 2) { // the two halves, cut along one jagged line
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(rot); ctx.translate(-h * d * 0.3, h * d); ctx.rotate(h * 0.35 * split); ctx.scale(sc, sc);
        ctx.beginPath(); ctx.moveTo(-big, 0); for (let j = 1; j < 6; j++) ctx.lineTo(-big + j * big / 3, (j % 2 ? -0.3 : 0.3) * s); ctx.lineTo(big, 0); ctx.lineTo(big, h * big); ctx.lineTo(-big, h * big); ctx.closePath(); ctx.clip();
        glyph(); ctx.restore();
      }
    }
    for (let i = 0; i < 2; i++) { // curse motes: sinking slowly, curling side to side, shrinking away
      const [ph, cyc] = life(G, i + 3, 1.9, 16), [bx, by] = around(G, hash(cyc, i, 95) * TAU, G.r + G.k * (2 + 4 * hash(i, cyc, 96))), fall = ph * G.k * 11, cu = Math.sin(ph * TAU + i) * G.k * 2.5, r = G.k * 1.4 * Math.min(1, ph / 0.1, (1 - ph) / 0.4);
      if (r > 0.3) dot(ctx, bx - G.up[0] * fall - G.up[1] * cu, by - G.up[1] * fall + G.up[0] * cu, r, '#9A5CC8');
    }
  } },
  // demonic: horned flames, two tongues curling outward like horns, snapping up off it in jerks (they move in snaps, 14 a
  // second, where fire flows), each lashing a new way every snap; brimstone cinders raining DOWN off it, falling faster
  // and faster, flaring then going dark. (p25-fx: round 25's dark flames with black hearts read as red blots small; the
  // horned shape and the falling cinders are what fire does not do. Spaced along the item, a deep crimson body with a hot
  // heart, so they stand off a crimson focus.)
  occult: { name: 'Demonic', draw(ctx, G) {
    const st = steps(G, 1 / 14);
    for (let i = 0; i < 3; i++) {
      const [ph, cyc] = life(G, i, 1.1, 16), [bx, by] = G.L > G.r * 2.5 ? onLine(G, 0.5 + 0.24 * i + 0.08 * hash(cyc, i, 54), (i % 2 ? 1 : -1) * G.r * 0.55) : around(G, i / 3 * TAU + hash(cyc, i, 55), G.r * 0.7), j = hash(st, i, 51), lean = (hash(st, i, 52) - 0.5) * 0.9;
      const s = G.k * 3.3 * rise(ph, 0.12) * (0.82 + 0.36 * j), lift = ph * 5 * G.k;
      if (s < 0.5) continue;
      ctx.save(); ctx.translate(bx + G.up[0] * lift, by + G.up[1] * lift); ctx.rotate(upRot(G) + lean * 0.35);
      inked(ctx, () => hornPath(ctx, s, lean), '#A8173C'); ctx.translate(0, s * 0.35); ctx.fillStyle = '#FF7058'; hornPath(ctx, s * 0.48, lean); ctx.fill();
      ctx.restore();
    }
    for (let i = 0; i < 3; i++) { // cinders falling
      const [ph, cyc] = life(G, i + 5, 0.9, 17), [bx, by] = spawn(G, i, cyc, 17, 0.4), fall = ph * ph * 16 * G.k, sw = (hash(cyc, i, 53) - 0.5) * ph * 9 * G.k;
      const x = bx - G.up[0] * fall - G.up[1] * sw, y = by - G.up[1] * fall + G.up[0] * sw, r = G.k * 1.9 * Math.min(1, ph / 0.08) * (1 - ph * 0.5);
      inked(ctx, () => starPath(ctx, x, y, r, 4, 0.45, ph * 5 + i), ph < 0.45 ? '#FF7A4A' : '#B81E3A', true);
    }
  } },
  // eldritch: feelers groping out of it, one each side, curled tight as they come, uncurling as they reach, a wave running
  // down them, then curling back in; an eye opening beside it, its slit pupil darting to look here, there, a blink, and
  // shutting. (p25-fx: round 25's feelers came out at any angle and clumped over a short blade; now they grow out of the
  // line's sides, thinner and longer, and the eye is bigger, a slit pupil that jumps.)
  eldritch: { name: 'Eldritch', draw(ctx, G) {
    const n = 10;
    for (let i = 0; i < 2; i++) {
      const [ph, cyc] = life(G, i, 2.4, 18), side = (i + cyc) % 2 ? 1 : -1, out = Math.sin(Math.PI * clamp01(ph)); if (out < 0.06) continue;
      const long = G.L > G.r * 2.5, b0 = long ? onLine(G, 0.5 + 0.45 * hash(cyc, i, 61), side * G.r * 0.4) : around(G, hash(cyc, i, 62) * TAU, G.r * 0.5);
      let a = long ? Math.atan2(G.nrm[1] * side + G.dir[1] * 0.45, G.nrm[0] * side + G.dir[0] * 0.45) : Math.atan2(b0[1] - G.P[1], b0[0] - G.P[0]);
      const curl = side * (0.25 + 2.6 * (1 - out)), step = G.k * 17 * (0.3 + 0.7 * out) / n, pts = [[b0[0], b0[1]]];
      for (let j = 1; j <= n; j++) { const t = j / n; a += curl * t * t * t * 0.9 + Math.sin(t * 4 - tw(G, 4) + i * 2) * 0.14; const p = pts[j - 1]; pts.push([p[0] + Math.cos(a) * step, p[1] + Math.sin(a) * step]); }
      ribbon(ctx, pts, (t) => G.k * (1.35 * (1 - t * 0.92)), '#2F9A82');
    }
    const [ph, cyc] = life(G, 9, 2.2, 19);
    let open = Math.min(1, ph / 0.12, (1 - ph) / 0.12); if (ph > 0.5 && ph < 0.58) open = Math.min(open, Math.abs(ph - 0.54) / 0.04);
    if (open > 0.05) {
      const side = cyc % 2 ? 1 : -1, [ex, ey] = G.L > G.r * 2.5 ? onLine(G, 0.55 + 0.35 * hash(cyc, 5, 63), -side * (G.r + G.k * 3.5)) : around(G, hash(cyc, 5, 64) * TAU, G.r + G.k * 4);
      const w = G.k * 4.6, h = G.k * 2.9 * open, look = Math.floor(ph * 5), lx = (hash(cyc, look, 65) - 0.5) * w * 0.9, ly = (hash(look, cyc, 66) - 0.5) * G.k * 1.2;
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(upRot(G));
      const eye = () => { ctx.beginPath(); ctx.moveTo(-w, 0); ctx.quadraticCurveTo(0, -h * 1.5, w, 0); ctx.quadraticCurveTo(0, h * 1.5, -w, 0); ctx.closePath(); };
      inked(ctx, eye, '#EDF4D8'); eye(); ctx.clip();
      const ir = G.k * 2.3; ctx.fillStyle = '#2E9A7E'; ctx.beginPath(); ctx.arc(lx, ly, ir, 0, TAU); ctx.fill();
      ctx.fillStyle = '#14201E'; ctx.beginPath(); ctx.ellipse(lx, ly, ir * 0.32, ir * 0.85, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
  } },
  // blood: drops drawn in to it from all round, spiralling in fast like a siphon; now and then a drop running off
  blood: { name: 'Blood', draw(ctx, G) {
    for (let i = 0; i < 6; i++) {
      const [ph, cyc] = life(G, i, 1.2, 20), a0 = hash(cyc, i, 71) * TAU, q = ph * ph, d = G.r * (0.7 + 2.0 * (1 - q)), a = a0 + q * 2.4;
      const [x, y] = around(G, a, d), va = a + Math.PI / 2 * 0.6, tx = -Math.cos(a) * 0.8 + Math.cos(va) * 0.6, ty = -Math.sin(a) * 0.8 + Math.sin(va) * 0.6, tl = Math.hypot(tx, ty) || 1;
      const bs = Math.min(1, ph / 0.15, (1 - ph) / 0.15); if (bs < 0.2) continue;
      inked(ctx, () => dropPath(ctx, x, y, G.k * 1.5 * bs, -tx / tl, -ty / tl, G.k * (2.5 + 3 * q) * bs), '#C8302E');
    }
    const [ph] = life(G, 8, 1.7, 21);
    if (ph > 0.5) { const q = (ph - 0.5) / 0.5, fall = q * q * 18 * G.k, ds = G.k * 1.7 * (1 - q * q * 0.7); inked(ctx, () => dropPath(ctx, G.P[0] - G.up[0] * (G.r + fall), G.P[1] - G.up[1] * (G.r + fall), ds, G.up[0], G.up[1], ds * 2.4), '#A82030'); }
    ctx.globalAlpha = 1;
  } },
  // mind: two thoughts chasing round it in a figure eight, each a bright mote leading a tapering violet trail, crossing in
  // the middle; little sparks of insight winking on as they cross. (p25-fx: round 25's broken rings pulsing out read as
  // rings round the item at game size; the figure eight is a path no other school takes.)
  mind: { name: 'Mind', draw(ctx, G) {
    const R = G.r + G.k * 6, n = 10, span = 2.1;
    const at = (t) => { const s = Math.sin(t), c = Math.cos(t), den = 1 + s * s, lx = R * c / den, ly = R * s * c / den * 1.3; return [G.P[0] + lx * G.nrm[0] + ly * G.dir[0], G.P[1] + lx * G.nrm[1] + ly * G.dir[1]]; };
    for (let i = 0; i < 2; i++) {
      const t0 = tw(G, 2.1) + i * Math.PI, pts = []; for (let j = 0; j <= n; j++) pts.push(at(t0 - span * j / n));
      ribbon(ctx, pts, (t) => G.k * (1.4 * (1 - t) + 0.12), '#C8B6FF');
      inked(ctx, () => starPath(ctx, pts[0][0], pts[0][1], G.k * 2.6, 4, 0.45, t0), '#EAE2FF');
    }
    for (let i = 0; i < 2; i++) { // sparks of insight: a glint opening and closing near the crossing
      const [ph, cyc] = life(G, i + 4, 1.5, 25); if (ph > 0.35) continue;
      const q = Math.sin(ph / 0.35 * Math.PI), [x, y] = around(G, hash(cyc, i, 67) * TAU, G.k * (1 + 3 * hash(i, cyc, 68)));
      inked(ctx, () => starPath(ctx, x, y, G.k * 2.4 * q + 0.3, 4, 0.3, 0.4), '#EAE2FF', true);
    }
  } },
  // nature (the Druid's): a thin vine growing out along it, winding once, putting out a leaf and opening a flower at its
  // tip; then the wind takes the petals one by one, the vine withers back from its root, and a vine on the other side,
  // half a life behind, is already blooming. (p25-fx: round 25's rising swirl of leaves was too close to Plants; growth
  // and bloom are Nature's alone. Kept to one thin vine and one flower each, so the item still shows through.)
  nature: { name: 'Nature', draw(ctx, G) {
    const long = G.L > G.r * 2.5, rt = [-G.up[1], G.up[0]], wind = [rt[0] * 0.85 + G.up[0] * 0.5, rt[1] * 0.85 + G.up[1] * 0.5];
    for (let v = 0; v < 2; v++) {
      const ph = (G.T * 2 / LOOP + v * 0.5 + hash(v, G.seed, 95) * 0.1) % 1, side = v ? -1 : 1;
      const grow = clamp01(ph / 0.3), wither = clamp01((ph - 0.78) / 0.22);
      const at = (u) => { // the vine's path, u 0 its root .. 1 its tip, standing a little off the item at the tip
        if (long) return onLine(G, 0.45 + 0.6 * u, side * (Math.sin(u * 1.3 * TAU) * (G.r * 0.5 + G.k * 1.5) + u * u * (G.r * 0.6 + G.k * 2)));
        return around(G, side * u * TAU * 0.6 + v * Math.PI, G.r * (0.8 + 0.4 * u) + G.k * 2);
      };
      if (grow > wither + 0.02) {
        const pts = [], m = 10; for (let j = 0; j <= m; j++) pts.push(at(wither + (grow - wither) * j / m));
        inkStroke(ctx, () => { ctx.beginPath(); pts.forEach((p, j) => (j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); }, '#5E9A3A', G.k * 0.95);
        const lu = 0.5; if (grow > lu && wither < lu) { // its leaf
          const p = at(lu), q = at(lu + 0.03), a = Math.atan2(q[1] - p[1], q[0] - p[0]) - side * 1.1, ls = G.k * 2.6 * clamp01((grow - lu) / 0.12) * (1 - clamp01((wither - lu + 0.1) / 0.1));
          if (ls > 0.4) inked(ctx, () => leafPath(ctx, p[0] + Math.cos(a) * ls, p[1] + Math.sin(a) * ls, a, ls), '#7CC24A');
        }
      }
      const openQ = clamp01((ph - 0.3) / 0.12), blow = clamp01((ph - 0.6) / 0.32); // the flower: bud, open, petals away
      if (openQ <= 0 || blow >= 1) continue;
      const [cx, cy] = at(1), R = G.k * 4.3 * (0.35 + 0.65 * openQ), rot = v * 0.6 + 0.3, gone = Math.floor(blow * 5.99);
      for (let j = 0; j < 5; j++) { // each petal stays until its turn, then away on the wind, tumbling, shrinking
        const a = rot + j / 5 * TAU, q = clamp01(blow * 5 - j) * 0.5 + clamp01(blow * 2.5 - j * 0.5) * 0.5;
        const d = q * G.k * (9 + 4 * hash(j, v, 3)), fl = Math.sin(q * 6 + j) * G.k * 2, ps = R * 0.5 * (1 - q * 0.6);
        const px = cx + Math.cos(a) * R * 0.55 + wind[0] * d - wind[1] * fl, py = cy + Math.sin(a) * R * 0.55 + wind[1] * d + wind[0] * fl;
        inked(ctx, () => { ctx.beginPath(); ctx.ellipse(px, py, ps, ps * 0.68, a + q * 7, 0, TAU); }, '#F7D6E6', q > 0);
      }
      if (gone < 5) dot(ctx, cx, cy, R * 0.3, '#F2C440');
    }
  } },
};
TOUCHES.necromancy = TOUCHES.dark; TOUCHES.demonic = TOUCHES.occult; TOUCHES.lightning = TOUCHES.storm; TOUCHES.plants = TOUCHES.plant;

function fireFx(ctx, G, n, size, lineShare) {
  for (let i = 0; i < n; i++) { // licks: born, climbing up the screen and swaying, shrinking away
    const [ph, cyc] = life(G, i, 0.75, 30), [bx, by] = spawn(G, i, cyc, 30, lineShare), lift = ph * 9 * G.k * size;
    const s = G.k * size * (2.4 + 1.6 * hash(cyc, i, 81)) * rise(ph, 0.3);
    if (s < 0.4) continue;
    const x = bx + G.up[0] * lift, y = by + G.up[1] * lift;
    ctx.save(); ctx.translate(x, y); ctx.rotate(upRot(G) + Math.sin(tw(G, 9) + i * 2) * 0.22); ctx.scale(1 + 0.12 * Math.sin(tw(G, 17) + i), 1 - 0.1 * Math.sin(tw(G, 17) + i));
    inked(ctx, () => flamePath(ctx, s), '#FF8A3D'); ctx.fillStyle = '#FFE08A'; flamePath(ctx, s * 0.5); ctx.fill();
    ctx.restore();
  }
  for (let i = 0; i < (size > 1.2 ? 2 : 1); i++) { // embers: a small bright spark or two drifting up, fading out
    const [ph, cyc] = life(G, i + n, 1.3, 31), [bx, by] = spawn(G, i, cyc, 31, lineShare), lift = (6 + ph * 18) * G.k * size, sw = Math.sin(ph * 8 + i) * 3 * G.k;
    const er = G.k * 1.7 * (1 - ph * 0.6) * Math.min(1, (1 - ph) / 0.25), x = bx + G.up[0] * lift - G.up[1] * sw, y = by + G.up[1] * lift + G.up[0] * sw;
    if (er < 0.3) continue;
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
  ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = '#FFE66B'; ctx.lineWidth = k * 2; path(); ctx.stroke();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = k * 0.6; path(); ctx.stroke();
  ctx.restore();
}
function runePath(ctx, i, s) { // (p25-fx) three bold curse marks: a pierced triangle, a witch's mark, the death rune
  ctx.beginPath();
  if (i === 0) { ctx.moveTo(-s * 0.85, -s * 0.5); ctx.lineTo(s * 0.85, -s * 0.5); ctx.lineTo(0, s * 0.95); ctx.closePath(); ctx.moveTo(0, -s * 1.1); ctx.lineTo(0, s * 0.2); }
  else if (i === 1) { ctx.moveTo(s * 0.75, -s * 0.95); ctx.arc(0, -s * 0.95, s * 0.75, 0, Math.PI); ctx.moveTo(0, -s * 0.2); ctx.lineTo(0, s * 1.05); ctx.moveTo(-s * 0.45, s * 0.45); ctx.lineTo(s * 0.45, s * 0.45); }
  else { ctx.moveTo(0, -s * 1.05); ctx.lineTo(0, s * 1.05); ctx.moveTo(-s * 0.75, s * 0.75); ctx.lineTo(0, -s * 0.2); ctx.lineTo(s * 0.75, s * 0.75); }
}
// (p25-fx) a demonic flame pointing up its own -y: a round base and two tongues curling outward like horns; lean throws
// both tips one way (it lashes)
function hornPath(ctx, s, lean) {
  const l = lean * s;
  ctx.beginPath(); ctx.moveTo(l * 0.3, -s * 0.5);
  ctx.quadraticCurveTo(s * 0.4 + l * 0.5, -s * 1.25, s * 1.1 + l, -s * 2.05);
  ctx.quadraticCurveTo(s * 1.0, -s * 0.95, s * 0.9, s * 0.1);
  ctx.arc(0, s * 0.1, s * 0.9, 0, Math.PI);
  ctx.quadraticCurveTo(-s * 1.0, -s * 0.95, -s * 1.1 + l, -s * 2.05);
  ctx.quadraticCurveTo(-s * 0.4 + l * 0.5, -s * 1.25, l * 0.3, -s * 0.5); ctx.closePath();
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
