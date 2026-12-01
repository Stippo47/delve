// Round 23 (lane fixes23; the designer: "Don't like winner screen. Crown bad"). The end of a video film redone in the
// game's own look (ink outline, lit-from-the-upper-left gradients, a soft gloss, the battle pages' navy card). Three
// looks, picked with &win= (or localStorage delve.win); video.js draws the old one with &win=old:
//   crown   (the default) one real crown: a gold band with a ruby and two sapphires, three rounded points tipped with
//           pearls, set on the winner's card in a soft burst of light; small copies of it pop once over each winner
//           standing (no bobbing) and sit on the winner's side label
//   laurel  no crown at all: a gold laurel wreath closes round the winner's face on the card; each winner standing
//           gets a gold ring on the floor under it
//   banner  the winning side's banner drops from the top of the screen on two cords, swallow-tailed, in its colour with
//           gold trim, the winner's face on it and a small crown above; the room dims except a pool of light round
//           each winner standing
// Drawn over the room in screen units (video.js videoOverlay, after the last blow). No words beyond the side's name.
const P = (() => { try { return new URLSearchParams(location.search); } catch { return new URLSearchParams(''); } })();
const LOOKS = ['crown', 'laurel', 'banner', 'old'];
let look = 'crown';
{ const v = P.get('win'); if (LOOKS.includes(v)) look = v; else { try { const s = localStorage.getItem('delve.win'); if (LOOKS.includes(s)) look = s; } catch {} } }
export const WIN = { look };

const INK = '#2B2230', TAU = Math.PI * 2;
const k01 = (v) => Math.max(0, Math.min(1, v));
const easeOut = (t) => 1 - Math.pow(1 - k01(t), 3);
const back = (t) => { t = k01(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }; // overshoots a little: a pop

// ---------------------------------------------------------------- the crown
// Centred on (x, y) (the band's middle), s: half its width.
export function drawCrown(g, x, y, s, a = 1) {
  if (a <= 0 || s <= 0) return;
  if (look === 'laurel') { g.save(); g.globalAlpha *= a; drawLaurel(g, x, y, s * 0.75, 1); g.restore(); return; } // (laurel: a small wreath wherever a crown would be)
  g.save(); g.globalAlpha *= a; g.translate(x, y);
  const top = () => { // the points and the band as one shape
    g.beginPath();
    g.moveTo(-s, s * 0.55);
    g.lineTo(-s, -s * 0.05);
    g.lineTo(-s * 0.98, -s * 0.5);                       // left point
    g.quadraticCurveTo(-s * 0.72, -s * 0.08, -s * 0.42, -s * 0.22);
    g.lineTo(0, -s * 0.86);                              // the middle, tallest
    g.lineTo(s * 0.42, -s * 0.22);
    g.quadraticCurveTo(s * 0.72, -s * 0.08, s * 0.98, -s * 0.5); // right point
    g.lineTo(s, -s * 0.05);
    g.lineTo(s, s * 0.55);
    g.quadraticCurveTo(0, s * 0.68, -s, s * 0.55);
    g.closePath();
  };
  const lw = Math.max(1.5, s * 0.16);
  // ink: the shape and the pearls, one outline round the lot
  g.lineJoin = 'round'; g.lineWidth = lw * 2; g.strokeStyle = INK; g.fillStyle = INK;
  top(); g.stroke(); g.fill();
  for (const [px, py] of [[-s * 0.98, -s * 0.5], [0, -s * 0.86], [s * 0.98, -s * 0.5]]) { g.beginPath(); g.arc(px, py, s * 0.17 + lw, 0, TAU); g.fill(); }
  // gold, lit from the upper left
  const gold = g.createLinearGradient(-s, -s, s * 0.6, s * 0.7);
  gold.addColorStop(0, '#FFE69A'); gold.addColorStop(0.45, '#F5BE3C'); gold.addColorStop(1, '#C9862A');
  g.fillStyle = gold; top(); g.fill();
  // the band: a darker strip under the points, with its lower edge in shade
  g.save(); top(); g.clip();
  g.fillStyle = 'rgba(160,96,24,0.45)'; g.fillRect(-s, s * 0.08, s * 2, s * 0.08);
  const band = g.createLinearGradient(0, s * 0.16, 0, s * 0.68); band.addColorStop(0, '#F7C44A'); band.addColorStop(1, '#B9741F');
  g.fillStyle = band; g.fillRect(-s, s * 0.16, s * 2, s * 0.6);
  g.fillStyle = 'rgba(120,64,20,0.35)'; g.fillRect(s * 0.25, -s, s, s * 2); // its right side in shade, as the art's are
  g.restore();
  // gems on the band: a ruby in the middle, a sapphire each side
  const gem = (gx, gy, r, c0, c1) => { g.fillStyle = INK; g.beginPath(); g.arc(gx, gy, r + lw * 0.6, 0, TAU); g.fill();
    const gg = g.createRadialGradient(gx - r * 0.35, gy - r * 0.4, r * 0.1, gx, gy, r * 1.1); gg.addColorStop(0, c0); gg.addColorStop(1, c1);
    g.fillStyle = gg; g.beginPath(); g.arc(gx, gy, r, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(gx - r * 0.32, gy - r * 0.35, r * 0.32, r * 0.2, -0.6, 0, TAU); g.fill(); };
  gem(0, s * 0.36, s * 0.17, '#FF8A80', '#B8282E');
  gem(-s * 0.58, s * 0.38, s * 0.11, '#8FD0FF', '#2C64B8');
  gem(s * 0.58, s * 0.38, s * 0.11, '#8FD0FF', '#2C64B8');
  // pearls on the points
  for (const [px, py] of [[-s * 0.98, -s * 0.5], [0, -s * 0.86], [s * 0.98, -s * 0.5]]) {
    const pg = g.createRadialGradient(px - s * 0.06, py - s * 0.07, s * 0.02, px, py, s * 0.19); pg.addColorStop(0, '#FFFFFF'); pg.addColorStop(1, '#E8D6AE');
    g.fillStyle = pg; g.beginPath(); g.arc(px, py, s * 0.17, 0, TAU); g.fill();
  }
  // the gloss: a soft pale oval, upper left
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(-s * 0.5, -s * 0.12, s * 0.2, s * 0.09, -0.7, 0, TAU); g.fill();
  g.restore();
}
// A burst of light behind a thing: soft rays turning slowly, and a glow.
function burst(g, x, y, r, t, a, col = '255,214,110') {
  if (a <= 0) return;
  g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter';
  const glow = g.createRadialGradient(0, 0, 0, 0, 0, r); glow.addColorStop(0, `rgba(${col},${0.45 * a})`); glow.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = glow; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
  g.rotate(t * 0.25);
  for (let i = 0; i < 12; i++) { const b = i / 12 * TAU, w = 0.11;
    const rg = g.createRadialGradient(0, 0, r * 0.15, 0, 0, r * 1.15); rg.addColorStop(0, `rgba(${col},${0.22 * a})`); rg.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = rg; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r * 1.15, b - w, b + w); g.closePath(); g.fill(); }
  g.restore();
}

// ---------------------------------------------------------------- the laurel
function leaf(g, x, y, ang, L, W) {
  g.save(); g.translate(x, y); g.rotate(ang);
  const path = () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * 0.5, -W, L, 0); g.quadraticCurveTo(L * 0.5, W, 0, 0); g.closePath(); };
  g.lineWidth = Math.max(2, W * 0.5); g.strokeStyle = INK; g.lineJoin = 'round'; path(); g.stroke();
  const lg = g.createLinearGradient(0, -W, L * 0.4, W); lg.addColorStop(0, '#FFE69A'); lg.addColorStop(1, '#D89A2E');
  g.fillStyle = lg; path(); g.fill();
  g.strokeStyle = 'rgba(150,90,20,0.6)'; g.lineWidth = Math.max(0.8, W * 0.14); g.beginPath(); g.moveTo(L * 0.1, 0); g.lineTo(L * 0.85, 0); g.stroke();
  g.restore();
}
// A wreath round (x, y), radius R; k 0..1 how far it has closed (it grows up both sides from the bottom).
export function drawLaurel(g, x, y, R, k) {
  if (k <= 0) return;
  const n = 8, L = R * 0.42, W = R * 0.13;
  g.save();
  for (const side of [-1, 1]) {
    // the stem
    const a0 = Math.PI / 2 + side * 0.5, a1 = a0 + side * (Math.PI * 0.7) * k;
    g.lineCap = 'round'; g.lineWidth = Math.max(3, R * 0.07); g.strokeStyle = INK; g.beginPath(); g.arc(x, y, R, Math.min(a0, a1), Math.max(a0, a1)); g.stroke();
    g.lineWidth = Math.max(1.5, R * 0.035); g.strokeStyle = '#C98A2A'; g.beginPath(); g.arc(x, y, R, Math.min(a0, a1), Math.max(a0, a1)); g.stroke();
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n; if (f > k) break;
      const a = a0 + side * Math.PI * 0.7 * f, px = x + Math.cos(a) * R, py = y + Math.sin(a) * R, tan = a + side * Math.PI / 2;
      const grow = k01((k - f) / 0.12);
      leaf(g, px, py, tan - side * 0.55, L * grow, W * grow); // outer leaf
      leaf(g, px, py, tan + side * 0.55 + Math.PI * 0, L * 0.8 * grow, W * 0.85 * grow); // inner leaf
    }
  }
  g.restore();
}

// ---------------------------------------------------------------- the whole end screen
// H: video.js's own helpers and numbers { toScreen, view, standing, kindsOf, nameOf, panel, topLine, tile, gtext, GFONT,
// SIDE_C, SIDE_D, rr }.
export function winScreen(g, run, cw, ch, H) {
  const t = run.endT || 0, a = easeOut((t - 0.9) / 0.5); if (a <= 0) return;
  const sd = run.winner; if (!sd || sd === 'draw') return;
  const ups = H.standing(run, sd), few = ups.length <= 8;
  const at = (u) => { const [ux, uy] = H.toScreen(u.x, u.y); return [ux, uy, (u.vr || u.r) * H.view.scale]; };
  g.save();
  if (look === 'banner') { spot(g, ups.map(at), cw, ch, a); banner(g, run, cw, ch, H, t, a); g.restore(); return; }
  // over the winners
  if (few) ups.forEach((u, i) => { const [ux, uy, r] = at(u);
    if (look === 'crown') { const p = back((t - 1.0 - i * 0.06) / 0.35); if (p > 0) drawCrown(g, ux, uy - r * 1.3 - (u.nameTag ? 50 : 16), 11 * p, k01(p * 2)); }
    else floorRing(g, ux, uy, r, t - i * 0.06, a); });
  // the card
  const list = H.kindsOf(run, sd).slice(0, 4), n = list.length, r = n === 1 ? 34 : 26, gap = r * 2 + 12;
  const w = Math.max(n === 1 ? 190 : 0, (n - 1) * gap + 2 * r + 48), h = n === 1 ? 2 * r + 64 : 2 * r + 40;
  const x0 = cw / 2 - w / 2, y0 = ch * 0.62 + (1 - a) * 24, fy = y0 + 22 + r;
  g.globalAlpha = a;
  if (look === 'crown') burst(g, cw / 2, y0 - 6, 92, t, a);
  H.panel(g, x0, y0, w, h, sd); H.topLine(g, x0, y0, w, sd, 1);
  list.forEach((q, i) => H.tile(g, q.k, cw / 2 + (i - (n - 1) / 2) * gap, fy, r, q.rank || 0));
  if (look === 'laurel') { const R = r + 9; list.forEach((q, i) => drawLaurel(g, cw / 2 + (i - (n - 1) / 2) * gap, fy, R, easeOut((t - 1.0 - i * 0.08) / 0.7))); } // (a wreath round each face)
  if (n === 1) nameLine(g, H, H.nameOf(list[0]), cw / 2, y0 + h - 22, w);
  if (look === 'crown') { const p = back((t - 0.95) / 0.4); drawCrown(g, cw / 2, y0 - 8, 24 * p, k01(p * 2)); }
  g.restore();
}
function nameLine(g, H, nm, x, y, w) {
  let fs = 19; g.font = `850 ${fs}px ${H.GFONT}`; while (fs > 12 && g.measureText(nm).width > w - 24) { fs--; g.font = `850 ${fs}px ${H.GFONT}`; }
  H.gtext(g, nm, x, y, fs, '#F2E8D2', 'center');
}
// laurel: a gold ring on the floor under a winner, drawn flat (squashed), widening in once
function floorRing(g, x, y, r, t, a) {
  const p = easeOut((t - 1.0) / 0.45); if (p <= 0) return;
  g.save(); g.globalAlpha *= a; g.translate(x, y + r * 0.35); g.scale(1, 0.42);
  const R = r * (1.15 + 0.25 * (1 - p));
  g.lineWidth = 6; g.strokeStyle = 'rgba(43,34,48,0.55)'; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
  g.lineWidth = 3; g.strokeStyle = `rgba(255,214,110,${0.95 * p})`; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
  g.restore();
}
// banner: the room dimmed, a soft pool of light left round each winner (a layer of its own: the dark, with soft holes
// cut out of it)
let SPOT = null;
function spot(g, pts, cw, ch, a) {
  const dpr = g.getTransform ? g.getTransform().a || 1 : 1, W = Math.ceil(cw * dpr), Hh = Math.ceil(ch * dpr);
  if (!SPOT) SPOT = document.createElement('canvas');
  if (SPOT.width !== W || SPOT.height !== Hh) { SPOT.width = W; SPOT.height = Hh; }
  const s = SPOT.getContext('2d'); s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, W, Hh);
  s.globalCompositeOperation = 'source-over'; s.fillStyle = `rgba(12,10,22,${0.4 * a})`; s.fillRect(0, 0, W, Hh);
  s.globalCompositeOperation = 'destination-out'; s.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (const [x, y, r] of pts.slice(0, 12)) { const R = r * 2.4, gr = s.createRadialGradient(x, y, R * 0.45, x, y, R); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    s.fillStyle = gr; s.beginPath(); s.arc(x, y, R, 0, TAU); s.fill(); }
  s.globalCompositeOperation = 'source-over';
  g.save(); g.drawImage(SPOT, 0, 0, cw, ch); g.restore();
}
function banner(g, run, cw, ch, H, t, a) {
  const sd = run.winner, list = H.kindsOf(run, sd).slice(0, 3), n = list.length;
  const W = Math.max(150, n * 62 + 40), Hh = 196, x0 = cw / 2 - W / 2, drop = easeOut((t - 0.9) / 0.55), swing = Math.sin(t * 2.2) * 0.012 * (1 - k01((t - 1.6) / 1.2) * 0.6);
  const y0 = 92 - (1 - drop) * (Hh + 120);
  g.save(); g.translate(cw / 2, y0 - 40); g.rotate(swing); g.translate(-cw / 2, -(y0 - 40));
  // cords and the rod
  g.lineWidth = 4; g.strokeStyle = INK; g.beginPath(); g.moveTo(x0 + 14, y0); g.lineTo(cw / 2, y0 - 40); g.lineTo(x0 + W - 14, y0); g.stroke();
  g.lineWidth = 2; g.strokeStyle = '#E8C27A'; g.beginPath(); g.moveTo(x0 + 14, y0); g.lineTo(cw / 2, y0 - 40); g.lineTo(x0 + W - 14, y0); g.stroke();
  // the cloth, swallow-tailed
  const cloth = () => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + W, y0); g.lineTo(x0 + W, y0 + Hh); g.lineTo(cw / 2, y0 + Hh - 34); g.lineTo(x0, y0 + Hh); g.closePath(); };
  g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = INK; cloth(); g.stroke();
  const cg = g.createLinearGradient(x0, y0, x0 + W, y0 + Hh); cg.addColorStop(0, H.SIDE_C[sd]); cg.addColorStop(1, H.SIDE_D[sd]);
  g.fillStyle = cg; cloth(); g.fill();
  g.save(); cloth(); g.clip(); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(cw / 2, y0, W, Hh); g.restore(); // its right half in shade
  // gold trim inside the edge
  g.lineWidth = 3; g.strokeStyle = '#F5BE3C'; g.beginPath(); g.moveTo(x0 + 8, y0 + 4); g.lineTo(x0 + 8, y0 + Hh - 14); g.lineTo(cw / 2, y0 + Hh - 44); g.lineTo(x0 + W - 8, y0 + Hh - 14); g.lineTo(x0 + W - 8, y0 + 4); g.stroke();
  // the rod across the top
  g.fillStyle = INK; H.rr(g, x0 - 12, y0 - 7, W + 24, 14, 7); g.fill();
  const rg = g.createLinearGradient(0, y0 - 5, 0, y0 + 5); rg.addColorStop(0, '#C98A54'); rg.addColorStop(1, '#7A4A2A'); g.fillStyle = rg; H.rr(g, x0 - 10, y0 - 5, W + 20, 10, 5); g.fill();
  for (const ex of [x0 - 12, x0 + W + 12]) { g.fillStyle = INK; g.beginPath(); g.arc(ex, y0, 9, 0, TAU); g.fill(); g.fillStyle = '#F5BE3C'; g.beginPath(); g.arc(ex, y0, 6.5, 0, TAU); g.fill(); }
  // the crown, the faces, the name
  drawCrown(g, cw / 2, y0 + 38, 20, 1);
  const r = n === 1 ? 32 : 24, gap = r * 2 + 10, fy = y0 + 64 + r;
  list.forEach((q, i) => H.tile(g, q.k, cw / 2 + (i - (n - 1) / 2) * gap, fy, r, q.rank || 0));
  if (n === 1) nameLine(g, H, H.nameOf(list[0]), cw / 2, fy + r + 22, W);
  g.restore();
  void a;
}
