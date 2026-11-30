// The Horde's look (round 20, lane survive20; the rules are in survive.js): the endless ground and the upgrade moment.
// The ground is never cached whole (it has no end): each frame fills the screen with the meadow's colour, then lays
// soft lighter and darker patches and a little dressing (flowers, stones, mushrooms, old bones) on a fixed grid of world
// cells, each cell's things chosen by a hash of where it is, so the same spot always looks the same and nothing
// repeats in sight. Every patch and every piece of dressing is a small picture painted once (at the floor's own scale),
// so a frame is one fill and a few dozen copies.
// The upgrade: a gold ring bursting off the hero and the bought node's icon rising over its head in a badge (an
// ability's in a gold rim with its tier, a stat's in blue, a keystone's in pink, a level past the whole web in gold).
import { INK, TAU, clamp, OUTLINES, inkFor } from './util.js';
import { icon, statIcon } from './icons.js';
import { paintRock, lookOf } from './convoy-art.js';

const LOOK = lookOf('wildwood');
const GROUND = LOOK.ground; // the meadow, light and dark
const hz = (a, b = 0, c = 0) => { let h = Math.imul((a * 73856093) ^ (b * 19349663) ^ (c * 83492791), 0x9E3779B1) >>> 0; h = Math.imul(h ^ (h >>> 15), 0x85EBCA6B) >>> 0; return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
const PATCH = 300, DRESS = 240;

// ---------------------------------------------------------------- pictures, painted once per scale
let pics = null;
function picsFor(s) {
  if (pics && Math.abs(pics.s - s) < 0.01) return pics;
  const mk = (size, fn) => { const c = document.createElement('canvas'), n = Math.max(2, Math.ceil(size * s)); c.width = c.height = n; const g = c.getContext('2d'); g.scale(n / size, n / size); fn(g, size); return c; };
  const blob = (col, a) => mk(128 / Math.max(0.4, s), (g, S) => { const r = S / 2, gr = g.createRadialGradient(r, r, 0, r, r, r); gr.addColorStop(0, hexA(col, a)); gr.addColorStop(0.55, hexA(col, a * 0.5)); gr.addColorStop(1, hexA(col, 0)); g.fillStyle = gr; g.fillRect(0, 0, S, S); });
  const P = { s, light: blob(GROUND[1], 0.6), dark: blob(GROUND[2], 0.55), dress: [] };
  // flowers in a small drift
  for (let v = 0; v < 3; v++) P.dress.push({ size: 110, c: mk(110, (g) => { const cols = LOOK.flower; for (let j = 0; j < 7; j++) { const x = 55 + (hz(v, j, 1) - 0.5) * 70, y = 55 + (hz(v, j, 2) - 0.5) * 70, col = cols[(v + j) % cols.length];
    g.fillStyle = 'rgba(40,40,20,0.25)'; g.beginPath(); g.arc(x - 1.4, y + 2, 6.4, 0, TAU); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(x, y, 5.6, 0, TAU); g.fill(); g.fillStyle = '#F6C94A'; g.beginPath(); g.arc(x, y, 2.2, 0, TAU); g.fill(); } }) });
  // stones: one or two half sunk in the grass
  for (let v = 0; v < 3; v++) P.dress.push({ size: 90, c: mk(90, (g) => { paintRock(g, 45, 45, 14 + v * 3, LOOK, v + 3); if (v !== 1) paintRock(g, 45 + 22, 45 + 14, 8 + v, LOOK, v + 9); }) });
  // a ring of mushrooms
  P.dress.push({ size: 110, c: mk(110, (g) => { for (let j = 0; j < 7; j++) { const a = j / 7 * TAU + 0.3, x = 55 + Math.cos(a) * 30, y = 55 + Math.sin(a) * 26, r = 5 + hz(j, 4) * 3;
    g.fillStyle = 'rgba(30,30,16,0.3)'; g.beginPath(); g.arc(x - 1, y + 2.5, r + 1, 0, TAU); g.fill(); ink(g, () => { g.beginPath(); g.arc(x, y, r, 0, TAU); }, '#C8553D'); g.fillStyle = '#F2E8D2'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.28, 0, TAU); g.fill(); } }) });
  // old bones from someone who stood here before
  P.dress.push({ size: 100, c: mk(100, (g) => {
    g.fillStyle = 'rgba(30,30,16,0.28)'; g.beginPath(); g.ellipse(48, 56, 30, 16, 0.2, 0, TAU); g.fill();
    for (const [x0, y0, x1, y1] of [[24, 60, 62, 48], [40, 70, 72, 66]]) { ink(g, () => { g.beginPath(); g.lineCap = 'round'; g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineWidth = 6; }, '#E6DFCC', true);
      for (const [x, y] of [[x0, y0], [x1, y1]]) ink(g, () => { g.beginPath(); g.arc(x, y, 4.4, 0, TAU); }, '#E6DFCC'); }
    ink(g, () => { g.beginPath(); g.arc(66, 40, 11, 0, TAU); }, '#EDE6D2'); g.fillStyle = INK; g.beginPath(); g.arc(62, 42, 2.6, 0, TAU); g.arc(70, 42, 2.6, 0, TAU); g.fill(); }) });
  // fallen leaves
  P.dress.push({ size: 90, c: mk(90, (g) => { for (let j = 0; j < 6; j++) { const x = 45 + (hz(j, 7) - 0.5) * 60, y = 45 + (hz(j, 8) - 0.5) * 60, a = hz(j, 9) * TAU;
    g.save(); g.translate(x, y); g.rotate(a); ink(g, () => { g.beginPath(); g.ellipse(0, 0, 7, 3.6, 0, 0, TAU); }, j % 2 ? '#C8963E' : '#A9763A'); g.restore(); } }) });
  return (pics = P);
}
function ink(g, path, fill, line = false) {
  if (OUTLINES) { g.save(); g.strokeStyle = inkFor(fill); g.lineJoin = 'round'; g.lineCap = 'round'; path(); g.lineWidth = (line ? g.lineWidth : 0) + 4.4; g.stroke(); g.restore(); }
  path(); if (line) { g.strokeStyle = fill; g.stroke(); } else { g.fillStyle = fill; g.fill(); }
}
function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }

// ---------------------------------------------------------------- the ground, each frame (render.js w.drawGround)
// What of the world is on screen: the screen's corners taken back through the camera.
function viewBox(view) {
  const [a, b, c, d, e, f] = view.m, det = a * d - b * c || 1;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [sx, sy] of [[0, 0], [view.cw, 0], [0, view.ch], [view.cw, view.ch]]) {
    const x = (d * (sx - e) - c * (sy - f)) / det, y = (-b * (sx - e) + a * (sy - f)) / det;
    if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y;
  }
  return [x0 - 30, y0 - 30, x1 + 30, y1 + 30];
}
// The ground is painted into a picture of the world round the camera, half a screen past it each way, at the screen's
// own pixel size, and only painted again when the camera nears that picture's edge (every few seconds as the party
// drifts) or the zoom moves on: a frame is one copy of it. (Painting it fresh each frame cost 13 ms a frame in a
// headless browser with no GPU: the big soft patches are a lot of see-through pixels.)
const GC = { c: null, box: null, s: 0, at: 0 };
export function drawSurviveGround(ctx, w, view) {
  const s = view.scale * view.dpr, vb = viewBox(view), now = performance.now();
  const inside = GC.box && vb[0] >= GC.box[0] && vb[1] >= GC.box[1] && vb[2] <= GC.box[2] && vb[3] <= GC.box[3];
  const zoomed = GC.s && Math.abs(GC.s - s) / s > 0.01;
  if (!inside || (zoomed && now - GC.at > 250)) {
    const mx = (vb[2] - vb[0]) * 0.5, my = (vb[3] - vb[1]) * 0.5, box = [vb[0] - mx, vb[1] - my, vb[2] + mx, vb[3] + my];
    const cw = Math.ceil((box[2] - box[0]) * s), ch = Math.ceil((box[3] - box[1]) * s);
    if (!GC.c) GC.c = document.createElement('canvas');
    if (GC.c.width !== cw || GC.c.height !== ch) { GC.c.width = cw; GC.c.height = ch; }
    const g = GC.c.getContext('2d');
    g.setTransform(s, 0, 0, s, -box[0] * s, -box[1] * s);
    paintGround(g, box, view);
    GC.box = box; GC.s = s; GC.at = now;
  }
  const B = GC.box;
  ctx.drawImage(GC.c, B[0], B[1], B[2] - B[0], B[3] - B[1]);
}
function paintGround(ctx, box, view) {
  const P = picsFor(view.base * view.dpr);
  const [x0, y0, x1, y1] = box;
  ctx.fillStyle = GROUND[0]; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  // the soft patches (a cell's patch can reach a cell and a half past it)
  for (let i = Math.floor((x0 - 300) / PATCH); i <= Math.floor((x1 + 300) / PATCH); i++) for (let j = Math.floor((y0 - 300) / PATCH); j <= Math.floor((y1 + 300) / PATCH); j++) {
    const h = hz(i, j, 11); if (h < 0.2) continue;
    const r = 150 + hz(i, j, 12) * 170, x = (i + hz(i, j, 13)) * PATCH, y = (j + hz(i, j, 14)) * PATCH;
    if (x + r < x0 || x - r > x1 || y + r < y0 || y - r > y1) continue;
    ctx.drawImage(h < 0.6 ? P.light : P.dark, x - r, y - r, r * 2, r * 2);
  }
  // the dressing: about one cell in four has something
  for (let i = Math.floor((x0 - 60) / DRESS); i <= Math.floor((x1 + 60) / DRESS); i++) for (let j = Math.floor((y0 - 60) / DRESS); j <= Math.floor((y1 + 60) / DRESS); j++) {
    const h = hz(i, j, 21); if (h > 0.27) continue;
    const D = P.dress[Math.floor(hz(i, j, 22) * P.dress.length)], sz = D.size;
    const x = (i + 0.15 + hz(i, j, 23) * 0.7) * DRESS, y = (j + 0.15 + hz(i, j, 24) * 0.7) * DRESS;
    ctx.drawImage(D.c, x - sz / 2, y - sz / 2, sz, sz);
  }
}

// ---------------------------------------------------------------- the upgrade moment (render.js w.drawOver)
const imgs = new Map();
function svgImg(key, svg) {
  let e = imgs.get(key);
  if (!e) {
    e = { img: new Image(), ok: false }; imgs.set(key, e);
    e.img.onload = () => { e.ok = true; };
    e.img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" '));
  }
  return e.ok ? e.img : null;
}
// the stat a node raises, as the game's stat icon (icons.js statIcon)
const STAT_ICON = { dmg: 'dmg', abDmg: 'dmg', hp: 'hp', atkSpeed: 'aps', moveSpeed: 'speed', range: 'range', haste: 'haste', abCd: 'cd', heal: 'heal', abHeal: 'heal', status: 'potency', abStatus: 'potency', armor: 'armor' };
// the picture for a bought node (an SVG string): an ability's own icon, a stat's, a keystone's, a level's
export function upSvg(n) {
  if (!n) return ['st:xp', statIcon('xp')];
  if (n.kind === 'ability' || n.kind === 'tier') return ['ab:' + n.ability, icon('ability', n.ability)];
  if (n.kind === 'keystone') { const id = n.id === 'juggernaut' ? 'armor' : 'dmg'; return ['st:' + id, statIcon(id)]; }
  if (/Mastery$/.test(n.id)) return ['st:best', statIcon('best')];
  const k = n.stats && n.stats[0] && n.stats[0].k, id = STAT_ICON[k] || 'best';
  return ['st:' + id, statIcon(id)];
}
export function upIcon(up) { const [key, svg] = upSvg(up.node); return svgImg(key, svg); }
export const RIM = { ability: '#FFD45A', tier: '#FFD45A', keystone: '#FF9CF0', level: '#FFE14D', stat: '#9FE8FF' };
const ROMAN = ['', 'I', 'II', 'III'];
const BADGE = 1.55; // the badge's size (x its 17-unit drawing)
export function drawSurviveOver(ctx, run, view) {
  if (!run.ups.length) return;
  const ux = view.rot ? 1 : 0, uy = view.rot ? 0 : -1; // up the screen, in world units
  const stack = new Map();
  for (const f of run.ups) {
    const u = f.u; if (!u || u.dead) continue;
    const i = stack.get(u) || 0; stack.set(u, i + 1);
    const t = f.t; if (t > 2.2) continue;
    // the ring bursting off the hero
    if (t < 0.5) {
      const k = t / 0.5, R = u.vr * 1.1 + 110 * Math.sqrt(k);
      ctx.save(); ctx.globalAlpha = 1 - k;
      ctx.strokeStyle = INK; ctx.lineWidth = 9 * (1 - k) + 2; ctx.beginPath(); ctx.arc(u.x, u.y, R, 0, TAU); ctx.stroke();
      ctx.strokeStyle = RIM[f.kind] || RIM.stat; ctx.lineWidth = 5 * (1 - k) + 1.5; ctx.stroke();
      ctx.restore();
    }
    // the badge, popping in, rising and fading
    const pop = t < 0.18 ? t / 0.18 * 1.25 : t < 0.32 ? 1.25 - (t - 0.18) / 0.14 * 0.25 : 1;
    const a = t > 1.7 ? clamp(1 - (t - 1.7) / 0.5, 0, 1) : 1;
    const rise = u.vr + 40 + 22 * Math.min(1, t / 1.2) + i * 17 * 2.4 * BADGE;
    const x = u.x + ux * rise, y = u.y + uy * rise, r = Math.max(3, 17 * pop);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); if (view.rot) ctx.rotate(Math.PI / 2); ctx.scale(BADGE, BADGE); // (big enough to read on a phone with the camera pulled back)
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, r + 3.4, 0, TAU); ctx.fill();
    ctx.fillStyle = RIM[f.kind] || RIM.stat; ctx.beginPath(); ctx.arc(0, 0, r + 1, 0, TAU); ctx.fill();
    ctx.fillStyle = '#262A44'; ctx.beginPath(); ctx.arc(0, 0, r - 2.2, 0, TAU); ctx.fill();
    const img = upIcon(f);
    if (img) { const s = r * 1.45; ctx.drawImage(img, -s / 2, -s / 2, s, s); }
    const tag = f.kind === 'tier' || f.kind === 'ability' ? ROMAN[f.tier || 1] : f.kind === 'level' ? String(f.lv) : '';
    if (tag && pop > 0.6) {
      ctx.translate(r * 0.78, -r * 0.78);
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 9.5, 0, TAU); ctx.fill(); ctx.fillStyle = RIM[f.kind]; ctx.beginPath(); ctx.arc(0, 0, 7.6, 0, TAU); ctx.fill();
      ctx.fillStyle = INK; ctx.font = '900 9.5px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tag, 0, 0.6);
    }
    ctx.restore();
  }
}
