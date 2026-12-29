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
import { SIDES, standing, isHero } from './battle.js'; // (round 21, lane show21: isHero, a hero's face in a rounded square as the game shows it)
import { newShow, strength } from './show.js';
import { portrait } from './inspect.js';
import { step } from './sim.js';
import { setSeed } from './util.js';
import { WIN, drawCrown, winScreen } from './wincard.js'; // (round 23, lane fixes23: the winner screen redone)
import { DUEL_T, duelClock, duelShot, duelPunch, duelPreStep, duelPreDraw, duelRestore, duelDone, drawDuel, duelTags, WIN_AT, barFoot } from './video-duel.js'; // (round 27, lane formula27): &intro=duel, the formula every battle video follows
import { lookOf } from './video-clear.js'; // (round 27, lane formula27)
import { INTRO_CAM, drawIntro } from './video-intros.js'; // (round 24, lane video24: more openings)

const P = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
// Round 21 (lane show21; the designer: "I don't like the replay. I don't like the introduction/ set up to the fight.
// Doesnt look good."): three openings and three endings, each behind a switch; the defaults are the two lines below.
//   &intro=drop   the room is there from the first frame and the fighters land in it, a ripple, the counts filling up
//   &intro=board  the whole room from above with each side's line-up on a card at its own edge (the battle setup
//                 page's cards), then the camera drops in and the cards fold into the side labels as the fight starts
//   &intro=hook   straight in (the film tool puts the last moments first, then a rewind to the start)
//   &intro=card   round 20's title card (dark veil, big faces, crossed blades, 3 2 1), kept to compare
//   &replay=freeze  the last blow freezes for a moment, the camera snaps close on it, then the crown
//   &replay=close   the last two seconds again, slower, close on the two who settled it, then the crown (film tool)
//   &replay=none    no replay: the last second at half speed with the camera leaning in, then the crown
//   &replay=old     round 20's replay (half speed, a little closer, dark bars and a rewind sign), kept to compare
// Round 24 (lane video24; the designer: "I also want a few variants of the intro. The camera position can stay but the
// overlay/ui stuff can change."): three more openings, each riding one of the camera moves above (js/video-intros.js):
//   &intro=versus    (the board's camera) the two sides' panels close in on a crest in the middle, then shrink into the bars
//   &intro=callout   (the board's camera) a tag for each kind points at its fighters in the room, then flies to its bar
//   &intro=rollcall  (the drop's camera) the bars build themselves as the fighters land, each face flying up from its landing
// Round 24 (lane video24): &vcam=old the camera as it was (to compare); the new one keeps a margin round the fight, holds
// still through small moves (a dead zone) and eases with a critically damped spring. Wide frames (landscape) put both
// side bars along the top, Blue's left and Red's right. &labels=0 leaves out the side bars (the openings and the crown stay).
export const INTRO_DEFAULT = 'drop', REPLAY_DEFAULT = 'freeze';
export const VIDEO = { on: P.get('video') === '1', slow: +P.get('slow') || 0, speed: +P.get('vspeed') || 1, replay: false, card: P.get('card') !== '0', labels: P.get('labels') !== '0', tags: P.get('tags') !== '0',
  intro: P.get('intro') || INTRO_DEFAULT, rp: P.get('replay') || REPLAY_DEFAULT, focus: null, cam: P.get('vcam') || 'new' }; // (round 21, lane show21: intro, rp, and the last blow's victim and killer from the film tool's search, show.js lastBlow) (round 24, lane video24: cam)
const CARD_T = 3.4;          // the title card: 1.4 s of the line-up, then 3, 2, 1 (two thirds of a second each)
const END_T = 3.2;           // the crown, after the last blow
const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
const GFONT = 'ui-rounded, "SF Pro Rounded", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'; // (round 21, lane show21: the game's own type, css/base.css --font)
const FREEZE_T = 1.1;        // (round 21, lane show21) how long the last blow holds still (&replay=freeze)
const ZOOM_K = +P.get('vzoom') || 0.8; // (round 22, lane fixes22; the designer: "The clips zoom a bit too close.": every framing but the opening's whole-room view drawn this much wider; &vzoom=1 as before)
const BOARD_FOLD = 1.5, BOARD_T = 2.0; // (round 21, lane show21) &intro=board: the cards fold into labels at 1.5 s; the fight starts at 2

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
  // (round 21, lane show21) which opening, and how long it holds the fight back
  s.intro = s.card ? VIDEO.intro : 'none'; s.fz = 0;
  s.introCam = INTRO_CAM[s.intro] || s.intro; // (round 24, lane video24: a new opening rides an old one's camera and clock)
  s.introT = s.introCam === 'card' ? CARD_T : s.introCam === 'board' ? BOARD_T : s.intro === 'duel' ? DUEL_T : 0; // (round 27, lane formula27)
  if (s.introCam === 'drop') dropPlan(run);
  return run;
}
// (round 21, lane show21) &intro=drop: when each fighter lands. Blue's first, then Red's, each side in a sweep round the
// room's middle (a ring lands as a ripple going round), all in about 1.3 s; the fight starts just after the last lands.
function dropPlan(run) {
  const w = run.world, s = run.show, at = new Map(), cx = w.W / 2, cy = w.H / 2;
  let t0 = 0.15, end = 0;
  for (const sd of ['a', 'b']) {
    const us = run.sides[sd].filter((u) => !u.dead), n = us.length; if (!n) continue;
    const ang = (u) => { const a = Math.atan2(u.y - cy, u.x - cx); return (a + Math.PI * 2.5) % (Math.PI * 2); };
    us.sort((p, q) => ang(p) - ang(q));
    const span = sd === 'a' ? 0.3 : 0.8, gap = Math.min(0.09, span / n);
    us.forEach((u, i) => { const t = t0 + i * gap; at.set(u, t); end = Math.max(end, t); });
    t0 = end + 0.22;
  }
  s.drop = at; s.introT = end + 0.42;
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
  if (s.intro === 'duel') return duelClock(run, dt, VIDEO); // (round 27, lane formula27)
  if (s.vt < s.introT) return 0; // (round 21, lane show21: whichever opening, s.introT long)
  if (VIDEO.rp === 'freeze' && !VIDEO.replay && run.phase !== 'fight' && s.fz < FREEZE_T) { s.fz += dt; return 0; } // (round 21, lane show21: the last blow held still)
  if (VIDEO.replay && VIDEO.rp === 'close' && VIDEO.slow && s.steps < VIDEO.slow + 18) return dt * 0.4; // (round 21, lane show21: the close replay, slower than the old one)
  if (VIDEO.slow && s.steps >= (VIDEO.replay ? 0 : VIDEO.slow - (VIDEO.rp === 'freeze' ? 36 : 70)) && s.steps < VIDEO.slow + (VIDEO.rp === 'freeze' ? 0 : 20)) return dt * 0.5; // (a replay: all of it, up to just after the blow) (round 21, lane show21: before a freeze, a shorter slow-down)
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
export function videoCamera(run, dt) { if (VIDEO.cam === 'old') videoCameraOld(run, dt); else videoCamera24(run, dt); } // (round 24, lane video24)
function videoCameraOld(run, dt) {
  const w = run.world, s = run.show;
  w.camExact = false; // (round 24, lane video24: render.js eases and fits it, as before)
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
  const shot = framing(run); // (round 21, lane show21: the opening's wide shot, the last blow close up, the replay's two)
  if (shot) { tx = shot.x; ty = shot.y; ex = shot.ex; ey = shot.ey; }
  else if (pts.length) {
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
  let zoom = Math.max(0.42, Math.min(VIDEO.replay ? 1.5 : 1.3, (scale / base) * (VIDEO.replay ? 1.3 : 1))); // (a replay looks closer)
  if (shot) zoom = Math.max(shot.lo ?? 0.2, Math.min(shot.hi ?? 2.6, (scale / base) * (shot.k || 1))); // (round 21, lane show21)
  if (!(shot && shot.wide)) zoom = Math.max(0.42 * ZOOM_K, zoom * ZOOM_K); // (round 22, lane fixes22: a step further out)
  // after the last blow the winners sit a little above the middle, clear of the winner's face below them
  if (run.phase !== 'fight' && !(shot && shot.still)) { if (view.rot) tx -= (ch * 0.1) / (base * zoom); else ty += (ch * 0.1) / (base * zoom); }
  if (!s.cam) s.cam = { x: tx, y: ty, z: zoom };
  const ek = shot && shot.ease || (s.introCam === 'board' && s.vt < BOARD_FOLD + 1.2 ? [0.3, 0.4] : s.vt < s.introT + 0.05 && s.introCam !== 'card' ? [0.01, 0.01] : [0.55, 1.0]), k = 1 - Math.exp(-dt / ek[0]), kz = 1 - Math.exp(-dt / ek[1]); // (round 21, lane show21: a shot can ease faster)
  s.cam.x += (tx - s.cam.x) * k; s.cam.y += (ty - s.cam.y) * k;
  s.cam.z += (zoom - s.cam.z) * kz;
  view.zoom = s.cam.z; view.camSlack = s.labels ? LABEL_SPACE : 0;
  w.camAt = { x: s.cam.x, y: s.cam.y };
  dropHide(run); // (round 21, lane show21: &intro=drop, the fighters not landed yet are left out of this frame's drawing)
}

// ---------------------------------------------------------------- round 24 (lane video24): the camera, smoother
// The designer: "I would even add more of a min buffer on the camera so there is a bit more blank space on the side of
// the camera. Also move a lot smoother. Should not have small jitter from fine movements."
// Same aim as before (where the sides meet, everyone kept in), in five steps:
//  1. the aim, smoothed (a fighter's step or a swing barely moves it);
//  2. a dead zone: the goal moves only by as much as the aim leaves a box round it (a tenth of the view), and the zoom
//     only when the fit is off by more than a few percent (out sooner than in, so no one leaves the frame);
//  3. a lead when the whole fight drifts one way, so the camera doesn't trail behind it;
//  4. a critically damped spring from where the camera is to the goal (it speeds up and slows down smoothly, never
//     overshoots, never jumps when the goal does);
//  5. the framing fits the free part of the frame (between the bars, or under them in a wide frame) less a margin, and
//     leaves more room round the fight than before.
// The opening's moves, the last blow and the close replay take the same path as before (eased the same, no dead zone).
const MARGIN = 16;            // screen px kept blank round the framed fight
const DUEL_PAD = 0.4, DUEL_HI = 1.75; // (round 27, lane formula27: the formula's films look closer)
const PAD_X = 70, PAD_Y = 60;  // room units round the fight's extent (were 60 / 50): with the margin, about a sixth more room round a close fight
const AIM_T = 0.35;           // the aim's smoothing (s)
const DEAD = 0.1;             // the dead zone, as a share of the half view
const ZOUT = 0.04, ZIN = 0.06; // the zoom's dead zone (log): out when the fit wants 4% wider, in at 6% closer
const SPRING_T = 0.85, SPRING_TZ = 0.95; // the spring's times (s): about how long a move takes
const LEAD_T = 0.7;           // how long the lead's speed is smoothed over (s)
const LAG_T = 0.539;          // render.js's old 0.06-a-frame ease at 30 fps, kept for the shots
export const TOPBAR = 84;     // (wide frames) the strip the two bars take along the top
export const isWide = () => !!view.cw && !view.rot;
// The part of the frame the fight is framed in (screen px): between the bars (portrait), under them (wide), or all of it.
// After the fight, the part above the winner's card (it sits at 0.62 of the height).
function freeRect(run, after = false) {
  const cw = view.cw || 360, ch = view.ch || 640, s = run.show;
  if (s.intro === 'duel') return { x0: 0, y0: barFoot(cw), x1: cw, y1: ch }; // (round 27, lane formula27): under the title bar
  const F = !s.labels ? { x0: 0, y0: 0, x1: cw, y1: ch } : isWide() ? { x0: 0, y0: TOPBAR, x1: cw, y1: ch } : { x0: 0, y0: LABEL_SPACE, x1: cw, y1: ch - LABEL_SPACE };
  if (after) F.y1 = Math.min(F.y1, ch * 0.6);
  return F;
}
// the free part's length along the room's x and across it (portrait: the room's x runs up the screen)
const spans = (F) => (view.rot ? [F.y1 - F.y0, F.x1 - F.x0] : [F.x1 - F.x0, F.y1 - F.y0]);
function sdamp(cur, goal, v, T, dt) { // a critically damped spring (as game engines' SmoothDamp)
  const om = 2 / T, x = om * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), d = cur - goal, tmp = (v + om * d) * dt;
  return [goal + (d + tmp) * e, (v - om * tmp) * e];
}
// keep the room's walls from coming further into the free part than a strip (the camera's centre, room units)
function clampC(c, half, size, blank) { const pad = 26, lo = half - pad - blank, hi = size - half + pad + blank; return lo > hi ? size / 2 : Math.max(lo, Math.min(hi, c)); }
function videoCamera24(run, dt) {
  const w = run.world, s = run.show, base = view.base || 1, shot = framing(run), F = freeRect(run, run.phase !== 'fight' && !(shot && shot.still)), [along, across] = spans(F);
  // the aim and the fit, as before
  const sides = ['a', 'b'].map((sd) => standing(run, sd).filter((u) => !u.ethereal || u.kit));
  const pts = [];
  for (let si = 0; si < 2; si++) {
    const us = sides[si], them = sides[1 - si];
    for (const u of us) {
      let d = 9e9; for (const e of them) { const q = Math.hypot(e.x - u.x, e.y - u.y); if (q < d) d = q; }
      const keep = us.length <= 6 || !!u.def.boss || !!u.nameTag;
      pts.push({ x: u.x, y: u.y, r: (u.vr || u.r) * (u.vr > 40 ? 1.5 : 1) /* (a big body's drawing reaches well past its size) */, wt: (keep ? 2 : 1) * Math.exp(-Math.min(d, 2000) / 320) / us.length, keep });
    }
  }
  let tx = w.W / 2, ty = w.H / 2, ex = 300, ey = 200;
  if (shot) { tx = shot.x; ty = shot.y; ex = shot.ex; ey = shot.ey; }
  else if (pts.length) {
    let sw = 0; tx = ty = 0; for (const p of pts) { tx += p.x * p.wt; ty += p.y * p.wt; sw += p.wt; }
    if (sw > 1e-9) { tx /= sw; ty /= sw; } else { tx = pts[0].x; ty = pts[0].y; }
    const dx = [], dy = [];
    for (const p of pts) { dx.push([Math.abs(p.x - tx) + p.r, p.keep]); dy.push([Math.abs(p.y - ty) + p.r, p.keep]); }
    const ext = (arr) => { const kept = arr.filter((a) => a[1]).map((a) => a[0]), rest = arr.map((a) => a[0]).sort((a, b) => a - b); return Math.max(0, ...kept, rest[Math.floor(rest.length * 0.8)] || 0); };
    const pk = s.intro === 'duel' && lookOf().close ? DUEL_PAD : 1; ex = ext(dx) + PAD_X * pk; ey = ext(dy) + PAD_Y * pk;
  }
  let zoom;
  if (shot) { const scale = Math.min(across / (2 * ey), along / (2 * ex)); zoom = Math.max(shot.lo ?? 0.2, Math.min(shot.hi ?? 2.6, (scale / base) * (shot.k || 1))); if (!shot.wide) zoom = Math.max(0.42 * ZOOM_K, zoom * ZOOM_K); }
  else { const scale = Math.min((across - 2 * MARGIN) / (2 * ey), (along - 2 * MARGIN) / (2 * ex)); zoom = Math.max(0.42 * ZOOM_K, Math.min(s.intro === 'duel' && lookOf().close ? DUEL_HI : VIDEO.replay ? 1.5 : 1.3, (scale / base) * (VIDEO.replay ? 1.3 : 1)) * ZOOM_K); }
  // (after the last blow the winners are framed above the winner's card: freeRect)
  // the room's centre as the camera sees it, clamped to the walls for a zoom
  // (it may look past a wall by up to a third of the half view, so a fight in a corner sits nearer the middle; it used to
  // stop at the wall)
  const clampXY = (x, y, z) => { const sc = base * z, ha = along / (2 * sc), hc = across / (2 * sc); return [clampC(x, ha, w.W, ha * 0.33 + (view.rot ? 0 : 50) / sc), clampC(y, hc, w.H, hc * 0.33 + (view.rot ? 60 : 0) / sc)]; };
  const legacy = !!shot || (s.introCam === 'board' && s.vt < BOARD_FOLD + 1.2) || (s.vt < s.introT + 0.05 && s.introCam !== 'card');
  let C = s.c24;
  if (!C) { const [cx, cy] = clampXY(tx, ty, zoom); C = s.c24 = { ax: tx, ay: ty, az: Math.log(zoom), gx: tx, gy: ty, gz: Math.log(zoom), x: cx, y: cy, lz: Math.log(zoom), vx: 0, vy: 0, vz: 0, mx: tx, my: ty, mz: zoom, legacy: true }; }
  const px = C.x, py = C.y, pz = C.lz;
  if (legacy) {
    // the shots and the opening's moves: as before (an ease to the target, then render.js's ease of the centre)
    const ek = shot && shot.ease || (s.introCam === 'board' && s.vt < BOARD_FOLD + 1.2 ? [0.3, 0.4] : s.vt < s.introT + 0.05 && s.introCam !== 'card' ? [0.01, 0.01] : [0.55, 1.0]);
    if (!C.legacy) { C.mx = C.x; C.my = C.y; C.mz = Math.exp(C.lz); }
    const k = 1 - Math.exp(-dt / ek[0]), kz = 1 - Math.exp(-dt / ek[1]);
    C.mx += (tx - C.mx) * k; C.my += (ty - C.my) * k; C.mz += (zoom - C.mz) * kz;
    const [cx, cy] = clampXY(C.mx, C.my, C.mz), kl = 1 - Math.exp(-dt / (shot && shot.lag || LAG_T)); // (round 27, lane formula27): shot.lag
    C.x += (cx - C.x) * kl; C.y += (cy - C.y) * kl; C.lz = Math.log(C.mz);
    C.ax = C.gx = tx; C.ay = C.gy = ty; C.az = C.gz = Math.log(zoom); C.vax = C.vay = 0; C.pax = C.pay = null;
  } else {
    // 1. the aim, smoothed
    C.pax = C.ax; C.pay = C.ay;
    const ka = 1 - Math.exp(-dt / AIM_T);
    C.ax += (tx - C.ax) * ka; C.ay += (ty - C.ay) * ka; C.az += (Math.log(zoom) - C.az) * ka;
    // 2. the dead zone (in room units: a tenth of the half view at the goal's zoom)
    const sc = base * Math.exp(C.gz), hx = DEAD * along / (2 * sc), hy = DEAD * across / (2 * sc);
    const drag = (g, a, h) => (a > g + h ? a - h : a < g - h ? a + h : g);
    C.gx = drag(C.gx, C.ax, hx); C.gy = drag(C.gy, C.ay, hy);
    const dz = C.az - C.gz; if (dz < -ZOUT) C.gz = C.az + ZOUT * 0.4; else if (dz > ZIN) C.gz = C.az - ZIN * 0.4;
    // 3. a lead: when the fight drifts one way (a mob chasing across the room), the aim's speed, smoothed over most of a
    // second, carried ahead by about as long as the steps above lag; a twitch averages out of it
    const kv = 1 - Math.exp(-dt / LEAD_T), ivx = (C.ax - (C.pax ?? C.ax)) / Math.max(dt, 1e-3), ivy = (C.ay - (C.pay ?? C.ay)) / Math.max(dt, 1e-3);
    C.vax = (C.vax || 0) + (ivx - (C.vax || 0)) * kv; C.vay = (C.vay || 0) + (ivy - (C.vay || 0)) * kv;
    const ahead = (SPRING_T + AIM_T) * 0.85, lim = (k, h) => Math.max(-h, Math.min(h, k));
    const lx = lim(C.vax * ahead, 0.4 * along / (2 * sc)), ly = lim(C.vay * ahead, 0.4 * across / (2 * sc));
    // 4. the spring, to the goal (and its lead) clamped to the walls
    const [gx, gy] = clampXY(C.gx + lx, C.gy + ly, Math.exp(C.gz));
    if (C.legacy) { C.vx = (C.x - (C.px ?? C.x)) / Math.max(dt, 1e-3); C.vy = (C.y - (C.py ?? C.y)) / Math.max(dt, 1e-3); C.vz = (C.lz - (C.pz ?? C.lz)) / Math.max(dt, 1e-3); }
    [C.x, C.vx] = sdamp(C.x, gx, C.vx, SPRING_T, dt); [C.y, C.vy] = sdamp(C.y, gy, C.vy, SPRING_T, dt); [C.lz, C.vz] = sdamp(C.lz, C.gz, C.vz, SPRING_TZ, dt);
  }
  C.legacy = legacy; C.px = px; C.py = py; C.pz = pz;
  C.dbg = { tx, ty, ex, ey, zoom, along, across, base, legacy }; // (for the film tools: what it aimed at)
  // 5. where the room's centre goes on screen: the free part's middle
  const z = Math.exp(C.lz) * (s.intro === 'duel' ? duelPunch(run) : 1), sc = base * z, cw = view.cw || 360, ch = view.ch || 640, fx = (F.x0 + F.x1) / 2, fy = (F.y0 + F.y1) / 2;
  view.zoom = z; view.camSlack = 0;
  w.camAt = view.rot ? { x: C.x + (fy - ch / 2) / sc, y: C.y - (fx - cw / 2) / sc } : { x: C.x - (fx - cw / 2) / sc, y: C.y - (fy - ch / 2) / sc };
  w.camExact = true; // (render.js takes it as it is: no second ease, no second fit)
  s.cam = { x: C.x, y: C.y, z };
  dropHide(run);
}
// (round 21, lane show21) A shot the camera should take instead of framing the fight, or null: the opening's wide
// view of the whole room (&intro=board), the last blow up close (&replay=freeze, and leaning in with &replay=none),
// the two who settled it (&replay=close). ex/ey: how far from the middle must be in view; k: closer than that fits.
const unitAt = (run, sd, i) => (i >= 0 && run.sides[sd] && run.sides[sd][i]) || null;
function framing(run) {
  const s = run.show, w = run.world;
  if (VIDEO.shotFn) { const o = VIDEO.shotFn(run); if (o) return o; } // (round 22, lane tell22: a film tool's own camera, tools/tell22/close.mjs; never set in the game)
  if (s.intro === 'duel') return duelShot(run, VIDEO); // (round 27, lane formula27)
  if (s.introCam === 'board' && s.vt < BOARD_FOLD) return { x: w.W / 2, y: w.H / 2, ex: w.W / 2 + 30, ey: w.H / 2 + 30, lo: 0.2, still: true, wide: true /* (round 22, lane fixes22: the whole room, not pulled back) */, ease: [0.05, 0.05] };
  const b = s.blow || VIDEO.focus; if (!b) return null;
  const v = unitAt(run, b.side, b.v), kk = unitAt(run, b.side === 'a' ? 'b' : 'a', b.k);
  const vx = v ? v.x : b.x, vy = v ? v.y : b.y;
  // (round 23, lane fixes23; the designer on a boss's end: "Zooms in too close on its death".) The shot sized to the
  // bodies in it: a big one (a boss, vr 34 to 70; a hero's is 22 to 24) gets its whole body and room round it, and the
  // push-in is held back in proportion (at most to 0.55 of it); a hero-sized death is framed as before.
  const vr = Math.max(v ? v.vr || 0 : 0, kk ? kk.vr || 0 : 0), big = Math.min(1, Math.max(0.55, 26 / Math.max(1, vr))), pad = Math.max(0, vr * 2.4 - 90);
  const pair = (k, lo, hi, ease) => { const kx = kk ? kk.x : vx, ky = kk ? kk.y : vy; return { x: (vx + kx) / 2, y: (vy + ky) / 2, ex: Math.abs(vx - kx) / 2 + 110 + pad, ey: Math.abs(vy - ky) / 2 + 90 + pad, k, lo: lo * big, hi: hi * big, still: true, ease }; };
  if (VIDEO.replay && VIDEO.rp === 'close' && run.phase === 'fight') return pair(1, 1.5, 2.3, [0.25, 0.3]);
  if (VIDEO.rp === 'freeze' && !VIDEO.replay && run.phase !== 'fight' && s.fz < FREEZE_T) return { ...pair(1, 1.7, 2.6, [0.07, 0.09]), x: s.blow ? s.blow.x : vx, y: s.blow ? s.blow.y : vy };
  if (VIDEO.rp === 'none' && VIDEO.slow && VIDEO.focus && run.phase === 'fight' && s.steps >= VIDEO.slow - 70) return pair(1, 1.25, 1.8, [0.4, 0.6]);
  return null;
}
// (round 21, lane show21) &intro=drop: leave out of the drawing the fighters still to land, and draw the ones landing
// bigger (nearer the eye: falling in from above), for this frame only. Put back (videoOverlay) before the fight steps.
function dropHide(run) {
  const s = run.show, w = run.world;
  if (!s.drop || s.vt >= s.introT + 0.05) return;
  const hid = new Set(w.units.filter((u) => { const t = s.drop.get(u); return t != null && s.vt < t; })); // (round 21, lead: swap the list only while someone is hidden)
  s.dropVr = [];
  if (hid.size) { s.dropKept = w.units; s.dropHid = hid; w.units = w.units.filter((u) => !hid.has(u)); }
  for (const u of w.units) {
    const t = s.drop.get(u); if (t == null) continue;
    const f = (s.vt - t) / 0.22; if (f >= 1) continue;
    s.dropVr.push([u, u.vr]); u.vr *= 1 + 0.9 * Math.pow(1 - f, 2);
  }
}
function dropBack(run) {
  const s = run.show;
  if (s.dropVr) { for (const [u, vr] of s.dropVr) u.vr = vr; s.dropVr = null; }
  if (!s.dropKept) return;
  // (round 21, lead: keep what changed in the shown list meanwhile: units added or removed while some were hidden were
  // lost before, so a fight that spawns (the Sand Wurm's body) didn't replay its seed)
  const cur = run.world.units, inCur = new Set(cur), kept = new Set(s.dropKept);
  run.world.units = s.dropKept.filter((u) => s.dropHid.has(u) || inCur.has(u)).concat(cur.filter((u) => !kept.has(u)));
  s.dropKept = null; s.dropHid = null;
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
// (round 25, lead; the designer on the wide bars: "Ability to name the team instead of just saying who it is.") A side can
// carry a team name: the scenario's "team": { "blue": "...", "red": "..." }, or &team_blue= / &team_red= in the address.
// When set it replaces the list of kinds in the side's bar; the faces still show who is in it.
const teamName = (run, sd) => { const k = sd === 'a' ? 'blue' : 'red', q = P.get('team_' + k); if (q) return q.slice(0, 40); const t = run && run.show && run.show.scn && run.show.scn.team; return t && typeof t[k] === 'string' ? t[k].slice(0, 40) : ''; };
const nameOf = (x) => (DEFS[x.k] ? (x.rank === 2 ? 'Major ' : x.rank === 1 ? 'Elite ' : '') + DEFS[x.k].name : x.k);

// A side's label: its faces and names, how many are still up, and a bar of its strength left.
function sideLabel(g, run, sd, cw, ch, fade, top) {
  const col = SIDES[sd].color, all = kindsOf(run, sd), list = all.slice(0, 4);
  const N = labelNums(run, sd); let up = N.up; const st = N.st, H = 74 /* (round 24, lane video24: frozen at the end) */, y0 = top ? 14 : ch - H - 14;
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
  const label = teamName(run, sd) || (list.length === 1 ? nameOf(list[0]) : list.map((s) => (DEFS[s.k] ? DEFS[s.k].name : s.k)).join(' + ')); // (round 25, lead: teamName)
  let size = 22; g.font = `800 ${size}px ${FONT}`; while (size > 15 && g.measureText(label).width > right - x) { size--; g.font = `800 ${size}px ${FONT}`; }
  const named = g.measureText(label).width <= right - x;
  if (named) text(g, label, x, cy - 11, size, '#FFF6E6', 'left');
  // how many are up (a dot per unit when few, a number when many)
  // (waves still to come count: dots for everyone the side will field, lit while up or still to come)
  const pend = run.show.waves.filter((wv) => (wv.side === 'blue' ? 'a' : wv.side === 'red' ? 'b' : wv.side) === sd).reduce((t, wv) => t + (wv.n || 1), 0);
  const sent = (run.show.scn.waves || []).filter((wv) => (wv.side === 'blue' ? 'a' : wv.side === 'red' ? 'b' : wv.side) === sd).reduce((t, wv) => t + (wv.n || 1), 0);
  const total = N.total, dy = named ? cy + 15 : cy; void pend; void sent;
  g.fillStyle = col;
  const dot = Math.min(17, (right - x) / Math.max(1, total));
  if (total <= 12) { for (let i = 0; i < total; i++) { g.globalAlpha = fade * (i < up ? 1 : 0.22) * (lose ? 0.55 : 1); g.beginPath(); g.arc(x + 7 + i * dot, dy, Math.min(6.5, dot * 0.4), 0, Math.PI * 2); g.fill(); } g.globalAlpha = fade; }
  else text(g, `×${up}`, x, dy, named ? 20 : 24, col, 'left', 900);
  if (win) crown(g, cw - 52, cy, 22, 1);
  g.restore();
}
function crown(g, x, y, s, a) {
  if (WIN.look !== 'old') { drawCrown(g, x, y + s * 0.05, s * 0.95, a); return; } // (round 23, lane fixes23: the new crown, wincard.js; &win=old the zigzag)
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
  if (s.intro === 'duel') { if (run.phase === 'fight' || s.vt - (s.endVt ?? s.vt) < WIN_AT) duelTags(g, run, cw, ch, introHelp()); duelRestore(run); drawDuel(g, run, cw, ch, introHelp(), VIDEO); g.restore(); return; } // (round 27, lane formula27)
  dropBack(run); // (round 21, lane show21: everyone back as they were, before anything steps)
  const carding = s.intro === 'card' && s.vt < CARD_T; // (round 21, lane show21: only round 20's own card)
  if (s.introCam === 'drop' && s.vt < s.introT + 0.6) dropDust(g, run); // (round 21, lane show21)
  if (VIDEO.tags && !carding) nameTags(g, run);
  if (VIDEO.replay && run.phase === 'fight' && VIDEO.rp === 'old') rewindMark(g, run, cw, ch); // (round 21, lane show21: round 20's replay only)
  if (VIDEO.rp === 'freeze' && !VIDEO.replay && run.phase !== 'fight') freezeFx(g, run, cw, ch); // (round 21, lane show21)
  if (run.phase !== 'fight') veil(g, run, cw, ch);
  const closeRp = VIDEO.replay && VIDEO.rp === 'close' && run.phase === 'fight'; // (round 21, lane show21: no labels over the close replay: their counts would run backwards)
  if (!carding && !closeRp) {
    // (round 21, lane show21: round 20's labels with round 20's card; the game's own panels otherwise)
    // (round 24, lane video24: the openings drawn whether or not the bars are; a wide frame has both bars along the top)
    const H = introHelp();
    let f = 1;
    if (s.intro === 'card') f = ease((s.vt - CARD_T) / 0.5);
    else if (INTRO_CAM[s.intro]) f = drawIntro(g, run, cw, ch, H, 0);
    else if (s.intro === 'board') { f = ease((s.vt - BOARD_FOLD - 0.26) / 0.12); if (f < 1) boardCards(g, run, cw, ch); }
    if (s.labels && f > 0) {
      if (s.intro === 'card' && !isWide()) { sideLabel(g, run, 'b', cw, ch, f, true); sideLabel(g, run, 'a', cw, ch, f, false); }
      else { panelLabel(g, run, 'b', barRect('b', cw, ch), f); panelLabel(g, run, 'a', barRect('a', cw, ch), f); }
    }
    if (INTRO_CAM[s.intro]) drawIntro(g, run, cw, ch, H, 1);
  }
  if (closeRp) replayChip(g, run, cw, ch); // (round 21, lane show21)
  if (carding) titleCard(g, run, cw, ch);
  if (run.phase !== 'fight') { if (s.intro === 'card') endCard(g, run, cw, ch); else winCard(g, run, cw, ch); } // (round 21, lane show21: the winner on the game's own card)
  g.restore();
}
// ---------------------------------------------------------------- round 21 (lane show21): the game's own look
// The side labels and the opening's cards are drawn as the battle pages draw theirs (css/battle.css): a navy panel
// (--surf) with a 1.5 px rim in the side's dark colour and its bright colour along the top, faces on the game's dark
// round tiles (a hero's tile a rounded square), names in the game's rounded type, counts in its gold.
const SIDE_D = { a: '#1C3358', b: '#55231F' }, SIDE_C = { a: '#5FA8FF', b: '#FF6B5A' };
const RANK_RIM = ['#3B4478', '#B99A4A', '#F5B841'];
function gtext(g, str, x, y, size, col = '#F2E8D2', align = 'left', weight = 850) {
  g.font = `${weight} ${size}px ${GFONT}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(str, x, y);
}
function panel(g, x, y, w, h, sd) {
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 14; g.shadowOffsetY = 4;
  g.fillStyle = '#171B2E'; rr(g, x, y, w, h, 16); g.fill();
  g.shadowColor = 'transparent';
  g.lineWidth = 1.5; g.strokeStyle = SIDE_D[sd]; rr(g, x + 0.75, y + 0.75, w - 1.5, h - 1.5, 15.25); g.stroke();
  g.restore();
}
// the side's colour along the panel's top, as long as its strength left (the panel's own top line is the bar)
function topLine(g, x, y, w, sd, st, mirror = false) {
  g.save(); rr(g, x, y, w, 40, 16); g.clip();
  g.fillStyle = SIDE_D[sd]; g.fillRect(x, y, w, 4);
  const f = w * Math.max(0, Math.min(1, st));
  g.fillStyle = SIDE_C[sd]; g.fillRect(mirror ? x + w - f : x, y, f, 4); // (round 24, lane video24: the right-hand bar of a wide frame drains towards its own edge)
  g.restore();
}
function tile(g, k, x, y, r, rank = 0, dim = 1) {
  const hero = isHero(k);
  g.save();
  const path = () => { if (hero) rr(g, x - r, y - r, r * 2, r * 2, r * 0.44); else { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); } };
  const grad = g.createRadialGradient(x, y - r * 0.4, r * 0.1, x, y, r * 1.5); grad.addColorStop(0, '#343C6A'); grad.addColorStop(0.75, '#1B2038');
  path(); g.fillStyle = grad; g.fill();
  const im = pic(k);
  if (im) { g.save(); path(); g.clip(); g.globalAlpha *= dim; const a = im.naturalWidth / im.naturalHeight, s = r * 1.76, wd = a >= 1 ? s : s * a, ht = a >= 1 ? s / a : s; g.drawImage(im, x - wd / 2, y - ht / 2, wd, ht); g.restore(); }
  path(); g.lineWidth = rank ? 2 : 1.5; g.strokeStyle = RANK_RIM[rank] || RANK_RIM[0]; g.stroke();
  g.restore();
}
const LH = 64; // a side label's height
const sideOfWave = (wv) => (wv.side === 'blue' ? 'a' : wv.side === 'red' ? 'b' : wv.side);
// (round 24, lane video24) Where a side's bar sits: portrait, Red's along the top and Blue's along the bottom; wide (the
// designer: "When horizontal. Both of the side bars should go onto the top of the screen. Split left and right."),
// both along the top, Blue's on the left and Red's on the right, the right one mirrored (faces at its outer edge).
export function barRect(sd, cw, ch) {
  if (isWide()) { const w = (cw - 30) / 2; return sd === 'a' ? { x: 10, y: 10, w, h: LH, top: true, mirror: false } : { x: cw - 10 - w, y: 10, w, h: LH, top: true, mirror: true }; }
  return sd === 'b' ? { x: 10, y: 10, w: cw - 20, h: LH, top: true, mirror: false } : { x: 10, y: ch - LH - 10, w: cw - 20, h: LH, top: false, mirror: false };
}
// where a bar's faces go (the first kind outermost)
export function labelSlots(R, n) {
  const fr = 19, step = n === 1 ? 0 : 27, cy = R.y + R.h / 2 + 2, xs = [];
  for (let i = 0; i < n; i++) xs.push(R.mirror ? R.x + R.w - 12 - fr - i * step : R.x + 12 + fr + i * step);
  return { xs, cy, fr };
}
// (round 24, lane video24) how many a side has up, and its strength; frozen when the fight ends (the room goes on moving
// under the winner's card: Momma Spider's eggs kept hatching, x6 to x10, and the Gladiator side's bar filled back up)
function labelNums(run, sd) {
  const s = run.show;
  if (run.phase !== 'fight' && s.endNums && s.endNums[sd]) return s.endNums[sd];
  const dropping = s.drop && s.vt < s.introT;
  let up = standing(run, sd).length;
  if (dropping) { up = 0; for (const [u, t] of s.drop) if (t <= s.vt && run.sides[sd].includes(u)) up++; } // (the count fills as they land)
  const st = dropping ? up / Math.max(1, run.start[sd]) : strength(run, sd);
  const pend = s.waves.filter((wv) => sideOfWave(wv) === sd).reduce((t, wv) => t + (wv.n || 1), 0);
  const sent = (s.scn.waves || []).filter((wv) => sideOfWave(wv) === sd).reduce((t, wv) => t + (wv.n || 1), 0);
  const o = { up: up + (dropping ? sent : pend), st, total: run.start[sd] + sent };
  if (run.phase !== 'fight') (s.endNums || (s.endNums = {}))[sd] = o;
  return o;
}
// A side's bar in rect R. o (the openings): wk its width so far (0..1, from its outer edge), tileA(i) each face's
// alpha, nameA the words' alpha, countA the dots' or count's.
export function panelLabel(g, run, sd, R, fade, o = {}) {
  const list = kindsOf(run, sd).slice(0, 4), n = list.length;
  const win = run.phase !== 'fight' && run.winner === sd, lose = run.phase !== 'fight' && run.winner && run.winner !== sd;
  const N = labelNums(run, sd), wk = o.wk ?? 1; if (wk <= 0) return;
  const W = Math.max(R.h * 0.6, R.w * wk), X = R.mirror ? R.x + R.w - W : R.x;
  g.save(); g.globalAlpha = fade * (lose ? 0.6 : 1);
  panel(g, X, R.y, W, R.h, sd); topLine(g, X, R.y, W, sd, N.st, R.mirror);
  g.save(); rr(g, X, R.y, W, R.h, 16); g.clip();
  const { xs, cy, fr } = labelSlots(R, n);
  for (let i = n - 1; i >= 0; i--) { const a = o.tileA ? o.tileA(i) : 1; if (a <= 0) continue; g.save(); g.globalAlpha *= a; tile(g, list[i].k, xs[i], cy, fr, list[i].rank || 0, lose ? 0.55 : 1); g.restore(); }
  const inner = n ? (R.mirror ? xs[n - 1] - fr - 10 : xs[n - 1] + fr + 10) : (R.mirror ? R.x + R.w - 14 : R.x + 14);
  const lo = R.mirror ? R.x + (win ? 54 : 14) : inner, hi = R.mirror ? inner : R.x + R.w - (win ? 54 : 14), room = hi - lo;
  const al = R.mirror ? 'right' : 'left', tx = R.mirror ? hi : lo, nameA = o.nameA ?? 1;
  const team = teamName(run, sd); // (round 25, lead)
  let label = team || (n === 1 ? nameOf(list[0]) : list.map((q) => (DEFS[q.k] ? DEFS[q.k].name : q.k)).join(' + '));
  let size = 16; g.font = `850 ${size}px ${GFONT}`; while (size > 12 && g.measureText(label).width > room) { size--; g.font = `850 ${size}px ${GFONT}`; }
  // (round 24, lane video24: when all the names won't fit, the first and how many more kinds, rather than no words at all)
  if (!team && n > 1 && g.measureText(label).width > room) { (run.show.shortName || (run.show.shortName = {}))[sd] = 1; label = `${DEFS[list[0].k] ? DEFS[list[0].k].name : list[0].k} +${n - 1}`; size = 16; g.font = `850 ${size}px ${GFONT}`; while (size > 12 && g.measureText(label).width > room) { size--; g.font = `850 ${size}px ${GFONT}`; } }
  const named = g.measureText(label).width <= room;
  const base = fade * (lose ? 0.6 : 1);
  if (named && nameA > 0) { g.globalAlpha = base * nameA; gtext(g, label, tx, cy - 10, size, lose ? '#9BA2C0' : '#F2E8D2', al); g.globalAlpha = base; }
  const dy = named ? cy + 11 : cy, up = N.up, total = N.total, countA = o.countA ?? 1;
  g.globalAlpha = base * countA;
  if (countA > 0 && total <= 12) {
    const dot = Math.min(15, room / Math.max(1, total));
    for (let i = 0; i < total; i++) { g.globalAlpha = base * countA * (i < up ? 1 : 0.5); g.fillStyle = i < up ? SIDE_C[sd] : '#3B4478'; g.beginPath(); g.arc(R.mirror ? tx - 5 - i * dot : tx + 5 + i * dot, dy, Math.min(5, dot * 0.36), 0, Math.PI * 2); g.fill(); }
  } else if (countA > 0) gtext(g, `×${up}`, tx, dy, named ? 15 : 20, '#FFD77A', al, 900);
  g.globalAlpha = base;
  g.restore();
  if (win) crown(g, R.mirror ? R.x + 30 : R.x + R.w - 30, cy, 15, 1);
  g.restore();
}
// (round 24, lane video24) what js/video-intros.js draws with
let HELP = null;
export function introHelp() { return HELP || (HELP = { view, toScreen, rr, ease, panel, topLine, tile, gtext, kindsOf, nameOf, barRect, labelSlots, panelLabel, isWide, GFONT, SIDE_C, SIDE_D, RANK_RIM, BOARD_FOLD, LH, labelNums, teamName, pic /* (round 27, lane formula27) */ }); }
// &intro=board: each side's line-up on a card at its own edge, as the battle setup page lists it (a row a kind: its
// face, its name, how many), sliding in; from BOARD_FOLD the cards fold down into the side labels.
function boardCards(g, run, cw, ch) {
  const t = run.show.vt, labels = run.show.labels;
  // (round 24, lane video24: without the bars (&labels=0) the cards slide back out instead of folding; a wide frame's two
  // cards hang side by side from the top, each over its own bar)
  const fold = labels ? ease((t - BOARD_FOLD) / 0.35) : 0, away = labels ? 0 : ease((t - BOARD_FOLD) / 0.4);
  for (const sd of ['b', 'a']) {
    const R = barRect(sd, cw, ch), top = R.top, first = sd === 'b';
    const all = kindsOf(run, sd), rows = all.slice(0, all.length > 3 ? 2 : 3), more = all.slice(rows.length);
    const rowH = 72, H0 = 14 + rows.length * rowH + (more.length ? 44 : 0) + 6, H = H0 + (LH - H0) * fold;
    const a = ease((t - (first ? 0.05 : 0.2)) / 0.4) * (1 - away), x0 = R.x, w = R.w;
    const y0 = top ? R.y - (1 - a) * (H + 30) : R.y + R.h - H + (1 - a) * (H + 30);
    const cnt = w < 340 ? 22 : 28; // (a half-width card's counts a little smaller)
    g.save(); g.globalAlpha = labels ? 1 - ease((t - BOARD_FOLD - 0.26) / 0.12) : 1; // (round 24, lane video24: gone as the bar comes in over it; it used to go a few frames before, a blink with neither)
    panel(g, x0, y0, w, H, sd); topLine(g, x0, y0, w, sd, 1);
    g.save(); rr(g, x0, y0, w, H, 16); g.clip();
    rows.forEach((q, i) => {
      const ra = ease((t - (first ? 0.15 : 0.3) - i * 0.08) / 0.3), cy = y0 + 10 + rowH * i + rowH / 2, x = x0 + 14 + (1 - ra) * 30;
      g.save(); g.globalAlpha *= ra * Math.max(0, 1 - fold * 2.5);
      g.fillStyle = '#1F2440'; rr(g, x0 + 8, cy - rowH / 2 + 3, w - 16, rowH - 6, 14); g.fill(); g.lineWidth = 1; g.strokeStyle = q.rank ? RANK_RIM[q.rank] : '#2E3560'; g.stroke();
      tile(g, q.k, x + 26, cy, 27, q.rank || 0);
      let fs = 21; const nm = nameOf(q); g.font = `850 ${fs}px ${GFONT}`; while (fs > 12 && g.measureText(nm).width > w - 140) { fs--; g.font = `850 ${fs}px ${GFONT}`; }
      gtext(g, nm, x + 66, cy, fs);
      if (q.n > 1) gtext(g, `×${q.n}`, x0 + w - 24, cy, cnt, '#FFD77A', 'right', 900);
      g.restore();
    });
    if (more.length) { const cy = y0 + 10 + rowH * rows.length + 22; more.slice(0, 8).forEach((q, i) => tile(g, q.k, x0 + 34 + i * 40, cy, 16, q.rank || 0)); }
    g.restore(); g.restore();
  }
}
// &intro=drop: a ring of dust where each fighter lands (the game's cream), spreading and fading
function dropDust(g, run) {
  const s = run.show; if (!s.drop) return;
  g.save();
  for (const [u, t] of s.drop) {
    const f = (s.vt - t - 0.18) / 0.45; if (f < 0 || f > 1) continue;
    const [x, y] = toScreen(u.x, u.y), r = (u.vr || u.r) * view.scale;
    g.globalAlpha = (1 - f) * 0.35; g.strokeStyle = '#F2E8D2'; g.lineWidth = 1 + 1.5 * (1 - f);
    g.beginPath(); g.ellipse(x, y, r * (1 + 1.3 * ease(f)), r * (0.8 + 1.0 * ease(f)), 0, 0, Math.PI * 2); g.stroke();
    g.fillStyle = 'rgba(242,232,210,0.55)';
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + u.r, d = r * (1 + 1.6 * ease(f)); g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, Math.max(0.5, r * 0.16 * (1 - f)), 0, Math.PI * 2); g.fill(); }
  }
  g.restore();
}
// &replay=freeze: while the blow holds still, the room round it darkens and a burst marks the hit
function freezeFx(g, run, cw, ch) {
  const s = run.show, b = s.blow; if (!b || s.fz <= 0) return;
  const t = s.fz, inA = ease(t / 0.12), outA = s.fz >= FREEZE_T ? Math.max(0, 1 - (run.endT || 0) / 0.35) : 1, a = inA * outA;
  if (a <= 0) return;
  const [x, y] = toScreen(b.x, b.y);
  g.save();
  const grad = g.createRadialGradient(x, y, 70, x, y, Math.max(cw, ch) * 0.8); grad.addColorStop(0, 'rgba(14,17,32,0)'); grad.addColorStop(1, 'rgba(14,17,32,0.72)');
  g.globalAlpha = a; g.fillStyle = grad; g.fillRect(0, 0, cw, ch);
  if (t < 0.4) {
    const f = t / 0.4, R = 18 + 70 * ease(f);
    g.globalAlpha = 1 - f; g.lineCap = 'round';
    g.strokeStyle = '#1B1A2A'; g.lineWidth = 9 * (1 - f) + 3; g.beginPath(); g.arc(x, y, R, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#FFF4D8'; g.lineWidth = 5 * (1 - f) + 1.5; g.stroke();
    for (let i = 0; i < 8; i++) {
      const an = i * Math.PI / 4 + 0.2, r1 = R + 8, r2 = R + 8 + 26 * (1 - f);
      g.beginPath(); g.moveTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); g.lineTo(x + Math.cos(an) * r2, y + Math.sin(an) * r2);
      g.strokeStyle = '#1B1A2A'; g.lineWidth = 7; g.stroke(); g.strokeStyle = '#F5B841'; g.lineWidth = 3.5; g.stroke();
    }
  }
  g.restore();
}
// The end: a crown over each winner still standing (a few), and the winning side on one of the game's cards (its faces
// on their tiles, the name for a side of one kind), a crown on its top edge. Rises in a little as it fades in.
function winCard(g, run, cw, ch) {
  if (WIN.look !== 'old') { winScreen(g, run, cw, ch, { toScreen, view, standing, kindsOf, nameOf, panel, topLine, tile, gtext, GFONT, SIDE_C, SIDE_D, rr }); return; } // (round 23, lane fixes23; the designer: "Don't like winner screen. Crown bad": wincard.js, &win=crown|laurel|banner|old)
  const t = run.endT || 0, a = ease((t - 0.9) / 0.5); if (a <= 0) return;
  const sd = run.winner; if (!sd || sd === 'draw') return;
  g.save();
  const ups = standing(run, sd);
  if (ups.length <= 8) for (const u of ups) { const [ux, uy] = toScreen(u.x, u.y), r = (u.vr || u.r) * view.scale; crown(g, ux, uy - r * 1.35 - (u.nameTag ? 52 : 18) - 4 * Math.sin(t * 4), 13, a); }
  const list = kindsOf(run, sd).slice(0, 4), n = list.length, r = n === 1 ? 34 : 26, gap = r * 2 + 12;
  const w = Math.max(n === 1 ? 190 : 0, (n - 1) * gap + 2 * r + 48), h = n === 1 ? 2 * r + 64 : 2 * r + 40;
  const x0 = cw / 2 - w / 2, y0 = ch * 0.62 + (1 - a) * 24;
  g.globalAlpha = a;
  panel(g, x0, y0, w, h, sd); topLine(g, x0, y0, w, sd, 1);
  list.forEach((q, i) => tile(g, q.k, cw / 2 + (i - (n - 1) / 2) * gap, y0 + 22 + r, r, q.rank || 0));
  if (n === 1) { let fs = 19; const nm = nameOf(list[0]); g.font = `850 ${fs}px ${GFONT}`; while (fs > 12 && g.measureText(nm).width > w - 24) { fs--; g.font = `850 ${fs}px ${GFONT}`; } gtext(g, nm, cw / 2, y0 + h - 22, fs, '#F2E8D2', 'center'); }
  crown(g, cw / 2, y0 - 2, 20, 1);
  g.restore();
}
// &replay=close: a flash as it cuts in, then a small tag (the game's dark pill, two gold rewind marks); nothing else
function replayChip(g, run, cw, ch) {
  const t = run.show.vt;
  g.save();
  if (t < 0.2) { g.globalAlpha = 0.75 * (1 - t / 0.2); g.fillStyle = '#FFF6E6'; g.fillRect(0, 0, cw, ch); g.globalAlpha = 1; }
  const x = 14, y = 14, w = 62, h = 34;
  g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 12; g.shadowOffsetY = 3;
  g.fillStyle = '#171B2E'; rr(g, x, y, w, h, 17); g.fill(); g.shadowColor = 'transparent';
  g.lineWidth = 1.5; g.strokeStyle = '#3B4478'; g.stroke();
  g.fillStyle = '#F5B841'; const cy = y + h / 2, sz = 9;
  for (const dx of [0, 15]) { const px = x + 18 + dx; g.beginPath(); g.moveTo(px + sz, cy - sz); g.lineTo(px - 2, cy); g.lineTo(px + sz, cy + sz); g.closePath(); g.fill(); }
  g.restore();
}
export const videoPreStep = (run) => { if (run.show.intro === 'duel') duelPreStep(run); }, videoPreDraw = (run, a) => { if (run.show.intro === 'duel') duelPreDraw(run, a); }; // (round 27, lane formula27)
export const videoDone = (run) => run.show.intro === 'duel' ? duelDone(run) : run.phase !== 'fight' && (run.endT || 0) > END_T;

// The page: nothing but the room.
export function videoPage() {
  const st = document.createElement('style');
  st.textContent = 'body.video #hud, body.video #dock, body.video #inspect, body.video #banner, body.video #leaveAsk, body.video #camp, body.video #result, body.video #battle { display: none !important; } body.video { background: #0E1120; }';
  document.head.appendChild(st); document.body.classList.add('video');
}
