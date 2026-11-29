// Round 20 (lane show20): video mode, for wordless battle clips (YouTube Shorts, Instagram, TikTok).
//   ?video=1&scn=scenarios/rats-paladin.json&seed=1007     a staged fight (js/show.js) in a phone-shaped frame
//   ?video=1&scnj=<base64url JSON>                         the scenario in the address itself
//   &slow=STEP   the fight slows to half speed for the second before that sim step (the killing blow: the step the
//                fight ended on, found headless by tools/show20/scan.mjs --best)
//   &vspeed=1.5  the fight played faster (a long one), the slow killing blow and the end as they are
//   &card=0 &labels=0 &tags=0    no title card / side labels / name tags (a scenario's own card and labels win if set)
// No HUD, no buttons: the camera frames the fight by itself. The only words are unit names (and a commenter's name
// over a unit, from the scenario's tags). The title card counts 3, 2, 1 in shapes; the end shows the winning side's
// crown. The sim steps exactly as in Node (1/60 s), and nothing here draws with the sim's dice, so a seed replays.
import { view } from './render.js';
import { DEFS } from './units.js';
import { SIDES, standing } from './battle.js';
import { newShow, strength } from './show.js';
import { portrait } from './inspect.js';
import { step } from './sim.js';
import { setSeed } from './util.js';

const P = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
export const VIDEO = { on: P.get('video') === '1', slow: +P.get('slow') || 0, speed: +P.get('vspeed') || 1, replay: false, card: P.get('card') !== '0', labels: P.get('labels') !== '0', tags: P.get('tags') !== '0' };
const CARD_T = 3.4;          // the title card: 1.4 s of the line-up, then 3, 2, 1 (two thirds of a second each)
const END_T = 3.2;           // the crown, after the last blow
const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

// ---------------------------------------------------------------- staging
export async function loadScenario() {
  if (P.get('scnj')) return JSON.parse(atob(P.get('scnj').replace(/-/g, '+').replace(/_/g, '/')));
  const f = P.get('scn'); if (!f) return null;
  return (await fetch(f.includes('/') ? f : `scenarios/${f}.json`)).json();
}
// The run for a scenario, on a seed (set right before it is built, as Node does).
// names: a commenters' names file (show.js newShow), handed in by the film tool or, testing in a browser, by
// ?namesj=<base64url JSON> (dev only: the file stays on the PC, never in the repo or the game's files).
export function startShowRun(save, scn, seed, names = null) {
  if (!names && P.get('namesj')) { try { names = JSON.parse(atob(P.get('namesj').replace(/-/g, '+').replace(/_/g, '/'))); } catch {} }
  if (seed != null) setSeed(seed);
  const run = newShow({ ...save, cheat: true }, scn, names); // (everything can be staged; the player's save is left as it is)
  const s = run.show;
  s.vt = 0; s.steps = 0; s.card = VIDEO.card && scn.card !== false; s.labels = VIDEO.labels && scn.labels !== false;
  s.cam = null; run.fade = 0; // (battle.js fades a fight in as it steps: the title card does that here)
  return run;
}
const pics = new Map();
function pic(k) {
  let im = pics.get(k);
  if (!im) { im = new Image(); im.src = portrait(k); pics.set(k, im); }
  return im.complete && im.naturalWidth ? im : null;
}
export function warmVideo(run) { for (const s of [...run.setup.a, ...run.setup.b]) pic(s.k); for (const wv of run.show.waves) pic(wv.k); }

// ---------------------------------------------------------------- the clock
// How much sim time this frame gets: none while the title card is up, half during the slow killing blow.
export function videoClock(run, dt) {
  const s = run.show; s.vt += dt;
  if (s.card && s.vt < CARD_T) return 0;
  if (VIDEO.slow && s.steps >= (VIDEO.replay ? 0 : VIDEO.slow - 70) && s.steps < VIDEO.slow + 20) return dt * 0.5; // (a replay: all of it, up to just after the blow)
  return run.phase === 'fight' ? dt * VIDEO.speed : dt; // (&vspeed=1.5: a long fight played faster; the end at its own pace)
}
// After the fight: the room goes on moving (the winners stand about) under the crown, without the battle's rules.
export function videoTail(run, dt) { if (run.phase !== 'fight' && run.endT >= 1.6) step(run.world, dt); }

// ---------------------------------------------------------------- the camera
// It frames the fight where the sides meet: each unit weighs by how near it is to its nearest enemy (stragglers far
// from the fighting count for little), and each side weighs the same however many it has. It zooms so that most of
// everyone fits between the two side labels; a small side (a lone hero against a horde) and a boss are always kept
// in. Eased, so it never jerks.
const LABEL_SPACE = 100; // screen px each label takes, top and bottom
export function videoCamera(run, dt) {
  const w = run.world, s = run.show;
  const sides = ['a', 'b'].map((sd) => standing(run, sd).filter((u) => !u.ethereal || u.kit));
  const pts = [];
  for (let si = 0; si < 2; si++) {
    const us = sides[si], them = sides[1 - si];
    for (const u of us) {
      let d = 9e9; for (const e of them) { const q = Math.hypot(e.x - u.x, e.y - u.y); if (q < d) d = q; }
      const keep = us.length <= 6 || !!u.def.boss || !!u.nameTag;
      pts.push({ x: u.x, y: u.y, r: u.vr || u.r, wt: (keep ? 2 : 1) * Math.exp(-Math.min(d, 2000) / 320) / us.length, keep });
    }
  }
  let tx = w.W / 2, ty = w.H / 2, ex = 300, ey = 200;
  if (pts.length) {
    let sw = 0; tx = ty = 0; for (const p of pts) { tx += p.x * p.wt; ty += p.y * p.wt; sw += p.wt; }
    if (sw > 1e-9) { tx /= sw; ty /= sw; } else { tx = pts[0].x; ty = pts[0].y; }
    // the extent: everyone kept in, and 80% of the rest
    const dx = [], dy = [];
    for (const p of pts) { dx.push([Math.abs(p.x - tx) + p.r, p.keep]); dy.push([Math.abs(p.y - ty) + p.r, p.keep]); }
    const ext = (arr) => { const kept = arr.filter((a) => a[1]).map((a) => a[0]), rest = arr.map((a) => a[0]).sort((a, b) => a - b); return Math.max(0, ...kept, rest[Math.floor(rest.length * 0.8)] || 0); };
    ex = ext(dx) + 60; ey = ext(dy) + 50;
  }
  // portrait: the room's x runs up the screen (render.js layout), so its x fits the frame's height, its y the width
  const base = view.base || 1, cw = view.cw || 360, ch = view.ch || 640;
  const scale = Math.min(cw / (2 * ey), (ch - 2 * LABEL_SPACE) / (2 * ex));
  const zoom = Math.max(0.42, Math.min(VIDEO.replay ? 1.5 : 1.3, (scale / base) * (VIDEO.replay ? 1.3 : 1))); // (a replay looks closer)
  // after the last blow the winners sit a little above the middle, clear of the winner's face below them
  if (run.phase !== 'fight') { if (view.rot) tx -= (ch * 0.1) / (base * zoom); else ty += (ch * 0.1) / (base * zoom); }
  if (!s.cam) s.cam = { x: tx, y: ty, z: zoom };
  const k = 1 - Math.exp(-dt / 0.55), kz = 1 - Math.exp(-dt / 1.0);
  s.cam.x += (tx - s.cam.x) * k; s.cam.y += (ty - s.cam.y) * k;
  s.cam.z += (zoom - s.cam.z) * kz;
  view.zoom = s.cam.z; view.camSlack = s.labels ? LABEL_SPACE : 0;
  w.camAt = { x: s.cam.x, y: s.cam.y };
}

// ---------------------------------------------------------------- what's drawn over the room
const toScreen = (x, y) => { const m = view.m; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; };
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }
const ease = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
// the side's kinds, biggest stack first, then its waves' kinds
function kindsOf(run, sd) {
  const list = run.setup[sd].map((x) => ({ k: x.k, n: x.n, rank: x.rank }));
  for (const wv of run.show.scn.waves || []) if ((wv.side === 'blue' ? 'a' : wv.side === 'red' ? 'b' : wv.side) === sd) { const o = list.find((x) => x.k === wv.k); if (o) o.n += wv.n || 1; else list.push({ k: wv.k, n: wv.n || 1, rank: wv.rank }); }
  return list;
}
function face(g, k, x, y, r, col, dim = 1) {
  g.save();
  g.fillStyle = '#1B1A2A'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  const im = pic(k);
  g.globalAlpha = dim;
  if (im) { g.save(); g.beginPath(); g.arc(x, y, r - 2, 0, Math.PI * 2); g.clip(); const a = im.naturalWidth / im.naturalHeight, h = r * 2.15, wd = h * a; g.drawImage(im, x - wd / 2, y - h / 2 + r * 0.08, wd, h); g.restore(); }
  g.globalAlpha = 1;
  g.lineWidth = Math.max(2.5, r * 0.12); g.strokeStyle = col; g.beginPath(); g.arc(x, y, r - g.lineWidth / 2, 0, Math.PI * 2); g.stroke();
  g.restore();
}
function text(g, s, x, y, size, col = '#FFF6E6', align = 'center', weight = 800) {
  g.font = `${weight} ${size}px ${FONT}`; g.textAlign = align; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = Math.max(3, size * 0.22); g.strokeStyle = 'rgba(20,16,28,0.95)'; g.strokeText(s, x, y);
  g.fillStyle = col; g.fillText(s, x, y);
}
const nameOf = (x) => (DEFS[x.k] ? (x.rank === 2 ? 'Major ' : x.rank === 1 ? 'Elite ' : '') + DEFS[x.k].name : x.k);

// A side's label: its faces and names, how many are still up, and a bar of its strength left.
function sideLabel(g, run, sd, cw, ch, fade, top) {
  const col = SIDES[sd].color, all = kindsOf(run, sd), list = all.slice(0, 4);
  let up = standing(run, sd).length; const st = strength(run, sd), H = 74, y0 = top ? 14 : ch - H - 14;
  const win = run.phase !== 'fight' && run.winner === sd, lose = run.phase !== 'fight' && run.winner && run.winner !== sd;
  g.save(); g.globalAlpha = fade * (lose ? 0.55 : 1);
  g.fillStyle = 'rgba(16,14,26,0.62)'; rr(g, 12, y0, cw - 24, H, 18); g.fill();
  g.fillStyle = col; rr(g, 12, top ? y0 + H - 7 : y0, (cw - 24), 7, 4); g.globalAlpha *= 0.25; g.fill(); g.globalAlpha = fade * (lose ? 0.55 : 1);
  g.fillStyle = col; rr(g, 12, top ? y0 + H - 7 : y0, (cw - 24) * st, 7, 4); g.fill();
  const cy = y0 + (top ? H / 2 - 3 : H / 2 + 3), right = cw - (win ? 84 : 26);
  // faces: one big with its name; several smaller, overlapping, with the names only if they fit
  const fr = list.length === 1 ? 24 : 21, step = list.length === 1 ? 0 : fr * 1.55;
  let x = 26 + fr;
  list.forEach((s, i) => face(g, s.k, x + i * step, cy, fr, col));
  x += (list.length - 1) * step + fr + 12;
  const label = list.length === 1 ? nameOf(list[0]) : list.map((s) => (DEFS[s.k] ? DEFS[s.k].name : s.k)).join(' + ');
  let size = 22; g.font = `800 ${size}px ${FONT}`; while (size > 15 && g.measureText(label).width > right - x) { size--; g.font = `800 ${size}px ${FONT}`; }
  const named = g.measureText(label).width <= right - x;
  if (named) text(g, label, x, cy - 11, size, '#FFF6E6', 'left');
  // how many are up (a dot per unit when few, a number when many)
  // (waves still to come count: dots for everyone the side will field, lit while up or still to come)
  const pend = run.show.waves.filter((wv) => (wv.side === 'blue' ? 'a' : wv.side === 'red' ? 'b' : wv.side) === sd).reduce((t, wv) => t + (wv.n || 1), 0);
  const sent = (run.show.scn.waves || []).filter((wv) => (wv.side === 'blue' ? 'a' : wv.side === 'red' ? 'b' : wv.side) === sd).reduce((t, wv) => t + (wv.n || 1), 0);
  const total = run.start[sd] + sent, dy = named ? cy + 15 : cy;
  up += pend;
  g.fillStyle = col;
  const dot = Math.min(17, (right - x) / Math.max(1, total));
  if (total <= 12) { for (let i = 0; i < total; i++) { g.globalAlpha = fade * (i < up ? 1 : 0.22) * (lose ? 0.55 : 1); g.beginPath(); g.arc(x + 7 + i * dot, dy, Math.min(6.5, dot * 0.4), 0, Math.PI * 2); g.fill(); } g.globalAlpha = fade; }
  else text(g, `×${up}`, x, dy, named ? 20 : 24, col, 'left', 900);
  if (win) crown(g, cw - 52, cy, 22, 1);
  g.restore();
}
function crown(g, x, y, s, a) {
  g.save(); g.globalAlpha *= a; g.translate(x, y);
  g.beginPath(); g.moveTo(-s, s * 0.6); g.lineTo(-s, -s * 0.35); g.lineTo(-s * 0.5, s * 0.1); g.lineTo(0, -s * 0.7); g.lineTo(s * 0.5, s * 0.1); g.lineTo(s, -s * 0.35); g.lineTo(s, s * 0.6); g.closePath();
  g.lineJoin = 'round'; g.lineWidth = s * 0.28; g.strokeStyle = '#2B2230'; g.stroke(); g.fillStyle = '#F5C542'; g.fill();
  g.fillStyle = '#FFF1B0'; for (const px of [-s, 0, s]) { g.beginPath(); g.arc(px, px ? -s * 0.35 : -s * 0.7, s * 0.16, 0, Math.PI * 2); g.fill(); }
  g.restore();
}
// The title card: Red's line-up above, Blue's below, crossed blades between; then 3, 2, 1 as shrinking rings of dots.
function titleCard(g, run, cw, ch) {
  const t = run.show.vt, out = t > CARD_T - 0.25 ? 1 - (t - (CARD_T - 0.25)) / 0.25 : 1;
  g.save(); g.globalAlpha = Math.max(0, out);
  g.fillStyle = 'rgba(12,10,22,0.78)'; g.fillRect(0, 0, cw, ch);
  const row = (sd, y, from) => {
    const list = kindsOf(run, sd), col = SIDES[sd].color, a = ease((t - from) / 0.45), n = list.length;
    const r = Math.min(n === 1 ? 70 : n === 2 ? 56 : 44, (cw - 24 - (n - 1) * 14) / (2 * n)), gap = r * 2 + 14, x0 = cw / 2 - ((n - 1) * gap) / 2;
    g.save(); g.globalAlpha *= a; g.translate((1 - a) * (sd === 'b' ? -cw : cw) * 0.4, 0);
    list.forEach((s, i) => {
      const x = x0 + i * gap;
      face(g, s.k, x, y, r, col);
      if (s.n > 1) text(g, `×${s.n}`, x + r * 0.72, y + r * 0.78, Math.round(r * 0.5), '#FFF6E6', 'center', 900);
      // the name, as big as fits its own column (a long one shrinks; none at all if it still won't fit)
      let fs = n > 2 ? 17 : 22; const nm = nameOf(s); g.font = `800 ${fs}px ${FONT}`;
      while (fs > 11 && g.measureText(nm).width > gap - 6) { fs--; g.font = `800 ${fs}px ${FONT}`; }
      if (g.measureText(nm).width <= gap - 6 || n === 1) text(g, nm, x, y + r + 22, fs, col);
    });
    g.restore();
  };
  row('b', ch * 0.22, 0.05);
  row('a', ch * 0.68, 0.35);
  // crossed blades, then (in their place) 3, 2, 1
  const ct = t - 1.4, a = ease((t - 0.7) / 0.35) * (ct < 0 ? 1 : Math.max(0, 1 - ct / 0.15)), cx = cw / 2, cy = ch * 0.47, L = 54 * a;
  g.save(); g.translate(cx, cy); g.lineCap = 'round';
  for (const sg of [-1, 1]) { g.save(); g.rotate(sg * Math.PI / 4); g.strokeStyle = '#2B2230'; g.lineWidth = 13; g.beginPath(); g.moveTo(0, -L); g.lineTo(0, L); g.stroke(); g.strokeStyle = '#E9E4D8'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, -L); g.lineTo(0, L * 0.6); g.stroke(); g.strokeStyle = '#C8933A'; g.beginPath(); g.moveTo(0, L * 0.62); g.lineTo(0, L); g.stroke(); g.restore(); }
  g.restore();
  if (ct >= 0 && ct < 2) {
    const i = Math.floor(ct / (2 / 3)), f = (ct % (2 / 3)) / (2 / 3), num = 3 - i;
    const R = 34 + 22 * (1 - f);
    g.save(); g.globalAlpha *= 1 - f * 0.6;
    g.fillStyle = 'rgba(245,197,66,0.18)'; g.beginPath(); g.arc(cx, cy, R + 26, 0, Math.PI * 2); g.fill();
    text(g, String(num), cx, cy + 2, Math.round(64 + 30 * (1 - f)), '#F5C542', 'center', 900);
    g.restore();
  }
  g.restore();
}
function nameTags(g, run) {
  for (const u of run.world.units) {
    if (!u.nameTag || u.dead) continue;
    const [ux, uy] = toScreen(u.x, u.y), sx = ux, sy = uy - (u.vr || u.r) * view.scale * 1.35 - 22; // above its head on screen, clear of its bar
    g.save(); g.globalAlpha = u.downed ? 0.5 : 1;
    g.font = `800 15px ${FONT}`; const tw = g.measureText(u.nameTag).width;
    const sd = run.world.battle.side[u.trueTeam || u.team];
    g.fillStyle = 'rgba(16,14,26,0.78)'; rr(g, sx - tw / 2 - 9, sy - 13, tw + 18, 24, 12); g.fill();
    g.strokeStyle = sd ? SIDES[sd].color : '#FFF'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#FFF6E6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(u.nameTag, sx, sy);
    g.restore();
  }
}
function veil(g, run, cw, ch) { const a = ease(((run.endT || 0) - 0.9) / 0.6); if (a > 0 && run.winner && run.winner !== 'draw') { g.save(); g.globalAlpha = a * 0.35; g.fillStyle = '#0C0A16'; g.fillRect(0, 0, cw, ch); g.restore(); } }
function endCard(g, run, cw, ch) {
  const t = run.endT || 0, a = ease((t - 0.9) / 0.6); if (a <= 0) return;
  const sd = run.winner; if (!sd || sd === 'draw') return;
  g.save();
  // a crown over each winner still standing (a few), so the eye goes to them; the side's face above
  const ups = standing(run, sd);
  if (ups.length <= 8) for (const u of ups) { const [ux, uy] = toScreen(u.x, u.y), r = (u.vr || u.r) * view.scale; crown(g, ux, uy - r * 1.35 - (u.nameTag ? 52 : 18) - 6 * Math.sin(t * 4), 15, a); }
  const cx = cw / 2, cy = ch * 0.68, s = 0.6 + 0.4 * ease((t - 0.9) / 0.45);
  // the winning side's faces (one, or a row of its kinds) under a crown; a name only for a side of one kind
  const list = kindsOf(run, sd).slice(0, 4), n = list.length, r = (n === 1 ? 60 : Math.min(40, (cw - 60) / (2.3 * n))) * s, gap = r * 2.2;
  g.globalAlpha = a * 0.25; g.fillStyle = SIDES[sd].color; rr(g, cx - (n - 1) * gap / 2 - r - 30 * s, cy - r - 30 * s, (n - 1) * gap + 2 * r + 60 * s, 2 * r + 60 * s, r + 30 * s); g.fill(); g.globalAlpha = a;
  list.forEach((k, i) => face(g, k.k, cx + (i - (n - 1) / 2) * gap, cy, r, SIDES[sd].color));
  crown(g, cx, cy - r - 18 * s, 28 * s, 1);
  if (n === 1) text(g, nameOf(list[0]), cx, cy + r + 20, 22, SIDES[sd].color);
  g.restore();
}
// The replay (tools/show20/film.mjs re-steps the fight to two and a half seconds before the last blow and shows it again
// at half speed, closer): bars top and bottom and a pulsing rewind sign, no words.
function rewindMark(g, run, cw, ch) {
  g.save();
  g.fillStyle = 'rgba(8,6,14,0.85)'; g.fillRect(0, 0, cw, 26); g.fillRect(0, ch - 26, cw, 26);
  g.globalAlpha = 0.65 + 0.35 * Math.sin(run.show.vt * 6);
  const x = cw - 64, y = 150, s = 13;
  g.fillStyle = '#FFF6E6'; g.strokeStyle = '#2B2230'; g.lineWidth = 4; g.lineJoin = 'round';
  for (const dx of [0, s * 1.5]) { g.beginPath(); g.moveTo(x + dx + s, y - s); g.lineTo(x + dx, y); g.lineTo(x + dx + s, y + s); g.closePath(); g.stroke(); g.fill(); }
  g.restore();
}
export function videoOverlay(ctx, run) {
  const g = ctx, cw = view.cw, ch = view.ch, s = run.show;
  g.save(); g.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  const carding = s.card && s.vt < CARD_T;
  if (VIDEO.tags && !carding) nameTags(g, run);
  if (VIDEO.replay && run.phase === 'fight') rewindMark(g, run, cw, ch);
  if (run.phase !== 'fight') veil(g, run, cw, ch);
  if (s.labels && !carding) { const f = s.card ? ease((s.vt - CARD_T) / 0.5) : 1; sideLabel(g, run, 'b', cw, ch, f, true); sideLabel(g, run, 'a', cw, ch, f, false); }
  if (carding) titleCard(g, run, cw, ch);
  if (run.phase !== 'fight') endCard(g, run, cw, ch);
  g.restore();
}
export const videoDone = (run) => run.phase !== 'fight' && (run.endT || 0) > END_T;

// The page: nothing but the room.
export function videoPage() {
  const st = document.createElement('style');
  st.textContent = 'body.video #hud, body.video #dock, body.video #inspect, body.video #banner, body.video #leaveAsk, body.video #camp, body.video #result, body.video #battle { display: none !important; } body.video { background: #0E1120; }';
  document.head.appendChild(st); document.body.classList.add('video');
}
