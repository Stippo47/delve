// Round 24 (lane video24; the designer: "I also want a few variants of the intro. The camera position can stay but the
// overlay/ui stuff can change."). Three more openings for the video films (js/video.js), each on one of the camera moves
// already there (the camera, its timing and when the fight starts are that opening's own), in the game's own look:
// navy panels with the side's colour along the top, faces on the game's dark tiles, its rounded type, gold counts.
//   versus    (the board's camera: the whole room, then the drop in) the two sides' panels close in on each other and
//             meet on a gold crest with crossed blades in the middle, the room dimmed behind; then they shrink into the
//             side bars (without the bars, &labels=0, they slide back out)
//   callout   (the board's camera) over the whole room, a ring round each kind's fighters and a tag pointing at them (its
//             face, its name, how many), popping in one by one; then each tag flies into its place in its side's bar
//             (without the bars, the tags shrink away where they are)
//   rollcall  (the drop's camera: the fighters land) the bars build themselves as the fighters land: a bar unrolls when
//             its side's first fighter lands, and each kind's face flies up from where its first one landed into its
//             place, the dots filling as they land; a gold shine runs along both bars as the fight starts (without the
//             bars, each face pops up over its first fighter with its name and fades)
// drawIntro(g, run, cw, ch, H, phase): phase 0 draws under the bars and returns how far the bars are faded in (0..1);
// phase 1 draws over them. H: video.js's drawing helpers.
export const INTRO_CAM = { versus: 'board', callout: 'board', rollcall: 'drop' };
export const INTROS = Object.keys(INTRO_CAM);

const INK = '#2B2230', TAU = Math.PI * 2;
const k01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;
const back = (t, c = 1.4) => { t = k01(t); return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const lerpR = (A, B, t) => ({ x: lerp(A.x, B.x, t), y: lerp(A.y, B.y, t), w: lerp(A.w, B.w, t), h: lerp(A.h, B.h, t) });

export function drawIntro(g, run, cw, ch, H, phase) {
  const s = run.show;
  if (s.intro === 'versus') return versus(g, run, cw, ch, H, phase);
  if (s.intro === 'callout') return callout(g, run, cw, ch, H, phase);
  if (s.intro === 'rollcall') return rollcall(g, run, cw, ch, H, phase);
  return 1;
}
// the bars come in as the board's do: once the handover has nearly reached them
const barIn = (t, H) => H.ease((t - H.BOARD_FOLD - 0.26) / 0.12);

// ---------------------------------------------------------------- versus
// The crest: a gold ring (inked, lit from the upper left) round a navy disc with two crossed blades.
function crest(g, x, y, R, rot = 0, a = 1) {
  if (R <= 0.5 || a <= 0) return;
  g.save(); g.globalAlpha *= a; g.translate(x, y);
  g.shadowColor = 'rgba(0,0,0,0.4)'; g.shadowBlur = 16; g.shadowOffsetY = 5;
  g.fillStyle = INK; g.beginPath(); g.arc(0, 0, R + 3, 0, TAU); g.fill();
  g.shadowColor = 'transparent';
  const gold = g.createLinearGradient(-R, -R, R * 0.6, R * 0.7); gold.addColorStop(0, '#FFE69A'); gold.addColorStop(0.45, '#F5BE3C'); gold.addColorStop(1, '#C9862A');
  g.fillStyle = gold; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
  g.fillStyle = INK; g.beginPath(); g.arc(0, 0, R * 0.78, 0, TAU); g.fill();
  const navy = g.createRadialGradient(0, -R * 0.3, R * 0.1, 0, 0, R * 0.8); navy.addColorStop(0, '#343C6A'); navy.addColorStop(1, '#171B2E');
  g.fillStyle = navy; g.beginPath(); g.arc(0, 0, R * 0.72, 0, TAU); g.fill();
  // studs round the ring
  g.fillStyle = '#FFF1C2'; for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + TAU / 16; g.beginPath(); g.arc(Math.cos(an) * R * 0.89, Math.sin(an) * R * 0.89, R * 0.05, 0, TAU); g.fill(); }
  // the blades
  g.rotate(rot); g.lineCap = 'round';
  const L = R * 0.5;
  for (const sg of [-1, 1]) {
    g.save(); g.rotate(sg * Math.PI / 4);
    g.strokeStyle = INK; g.lineWidth = R * 0.2; g.beginPath(); g.moveTo(0, -L); g.lineTo(0, L); g.stroke();
    g.strokeStyle = '#E9E4D8'; g.lineWidth = R * 0.1; g.beginPath(); g.moveTo(0, -L); g.lineTo(0, L * 0.45); g.stroke();
    g.strokeStyle = '#C8933A'; g.lineWidth = R * 0.11; g.beginPath(); g.moveTo(0, L * 0.55); g.lineTo(0, L); g.stroke();
    g.strokeStyle = '#C8933A'; g.lineWidth = R * 0.08; g.beginPath(); g.moveTo(-R * 0.14, L * 0.5); g.lineTo(R * 0.14, L * 0.5); g.stroke();
    g.restore();
  }
  g.rotate(-rot);
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(-R * 0.45, -R * 0.55, R * 0.22, R * 0.09, -0.7, 0, TAU); g.fill();
  g.restore();
}
function vsLayout(run, sd, cw, ch, H) {
  const list = H.kindsOf(run, sd).slice(0, 4), n = Math.max(1, list.length), wide = H.isWide(), gap = wide ? 78 : 76;
  const w = wide ? (cw - 20 - gap) / 2 : cw - 20;
  const r = Math.min(n === 1 ? 46 : n === 2 ? 40 : 33, (w - 28 - (n - 1) * 14) / (2 * n), wide ? 34 : 99);
  const step = n === 1 ? 0 : Math.min((w - 28) / n, 2 * r + 56); // (the faces spread out, so each name has room under its own)
  const h = 2 * r + 64;
  let x, y;
  if (wide) { y = Math.max(TOPGAP, ch / 2 - h / 2 + 8); x = sd === 'a' ? 10 : cw - 10 - w; }
  else { x = 10; y = sd === 'b' ? ch / 2 - gap / 2 - h : ch / 2 + gap / 2; }
  return { list, n, r, step, rect: { x, y, w, h } };
}
const TOPGAP = 16;
function versus(g, run, cw, ch, H, phase) {
  const s = run.show, t = s.vt, wide = H.isWide();
  if (t > H.BOARD_FOLD + 0.6) return 1;
  const hand = H.ease((t - H.BOARD_FOLD) / 0.35);
  if (phase === 1) return 1;
  // the room dimmed while the two face off
  const veil = 0.5 * H.ease(t / 0.25) * (1 - hand);
  if (veil > 0) { g.save(); g.globalAlpha = veil; g.fillStyle = '#0C0E1C'; g.fillRect(0, 0, cw, ch); g.restore(); }
  const hit = 0.5; // when they meet
  const shake = t > hit ? Math.sin((t - hit) * 60) * 3 * Math.exp(-(t - hit) * 9) : 0;
  const barA = s.labels ? barIn(t, H) : 0;
  for (const sd of ['b', 'a']) {
    const L = vsLayout(run, sd, cw, ch, H), first = sd === 'b', B = H.barRect(sd, cw, ch);
    const a = back((t - (first ? 0.06 : 0.12)) / 0.4, 1.1);
    // in from its own edge (Red from the top, Blue from the bottom; wide: Blue from the left, Red from the right)
    const off = (1 - a) * (wide ? cw * 0.6 : ch * 0.6), dir = sd === 'b' ? -1 : 1;
    let R = { ...L.rect };
    if (wide) R.x += (sd === 'a' ? -off : off) + (sd === 'a' ? -shake : shake); else R.y += dir * (off + shake);
    const R0 = { ...R };
    if (s.labels) R = lerpR(R, B, hand);
    else { const o = hand * (wide ? cw * 0.6 : ch * 0.6); if (wide) R.x += sd === 'a' ? -o : o; else R.y += dir * o; }
    g.save(); g.globalAlpha = 1 - barA; // (gone as the bar comes in over it)
    H.panel(g, R.x, R.y, R.w, R.h, sd); H.topLine(g, R.x, R.y, R.w, sd, 1, wide && sd === 'b');
    const { list, n, r, step } = L, cx = R0.x + R0.w / 2, fy = R0.y + 18 + r;
    // with the bars, each face travels to its place in its bar as the panel shrinks to it; the names and counts fade
    const S = s.labels ? H.labelSlots(B, n) : null, words = s.labels ? 1 - k01(hand * 2) : 1;
    if (!s.labels) { g.save(); H.rr(g, R.x, R.y, R.w, R.h, 16); g.clip(); }
    list.forEach((q, i) => {
      const x0 = s.labels ? cx + (i - (n - 1) / 2) * step : R.x + R.w / 2 + (i - (n - 1) / 2) * step, y0 = s.labels ? fy : R.y + 18 + r;
      const x = S ? lerp(x0, S.xs[i], hand) : x0, y = S ? lerp(y0, S.cy, hand) : y0, rr = S ? lerp(r, S.fr, hand) : r;
      const pa = back((t - (first ? 0.3 : 0.36) - i * 0.07) / 0.3);
      g.save(); g.translate(x, y); g.scale(0.6 + 0.4 * pa, 0.6 + 0.4 * pa); g.translate(-x, -y); g.globalAlpha *= k01(pa * 1.5);
      H.tile(g, q.k, x, y, rr, q.rank || 0);
      g.globalAlpha *= words;
      if (q.n > 1 && words > 0) { // a gold count on a small navy pill at the face's lower right
        const str = `\u00d7${q.n}`; g.font = `900 ${Math.round(r * 0.42)}px ${H.GFONT}`; const tw = g.measureText(str).width + 12, ph = r * 0.5, px = x + r * 0.62, py = y + r * 0.7;
        g.fillStyle = '#171B2E'; H.rr(g, px - tw / 2, py - ph / 2, tw, ph, ph / 2); g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#3B4478'; g.stroke();
        H.gtext(g, str, px, py + 1, Math.round(r * 0.42), '#FFD77A', 'center', 900);
      }
      if (words > 0) {
        let fs = n > 2 ? 15 : 18; const nm = H.nameOf(q), room = n === 1 ? R0.w - 24 : step - 8; g.font = `850 ${fs}px ${H.GFONT}`;
        while (fs > 11 && g.measureText(nm).width > room) { fs--; g.font = `850 ${fs}px ${H.GFONT}`; }
        H.gtext(g, nm, x, y + r + 22, fs, '#F2E8D2', 'center');
      }
      g.restore();
    });
    if (!s.labels) g.restore();
    g.restore();
  }
  // the crest in the seam: pops in as they meet, a ring of light off it; gone as they leave
  const LA = vsLayout(run, 'a', cw, ch, H), cx = cw / 2, cy = wide ? LA.rect.y + LA.rect.h / 2 : ch / 2;
  const pop = back((t - hit + 0.04) / 0.3, 1.6), R = (wide ? 30 : 32) * pop * (1 - hand);
  crest(g, cx, cy, R, (1 - k01((t - hit) / 0.3)) * 0.8, 1);
  if (t > hit && t < hit + 0.45) { const f = (t - hit) / 0.45; g.save(); g.globalAlpha = (1 - f) * 0.8; g.strokeStyle = '#FFF1C2'; g.lineWidth = 6 * (1 - f) + 1; g.beginPath(); g.arc(cx, cy, 34 + 90 * H.ease(f), 0, TAU); g.stroke(); g.restore(); }
  return barA;
}

// ---------------------------------------------------------------- callout
function groups(run, sd, H) {
  const list = H.kindsOf(run, sd).slice(0, 4);
  return list.map((q, i) => {
    const us = run.sides[sd].filter((u) => u.kind === q.k && !u.dead);
    if (!us.length) return { q, i, us, pts: [] };
    let x = 0, y = 0; const pts = us.map((u) => { const [px, py] = H.toScreen(u.x, u.y); x += px; y += py; return [px, py, (u.vr || u.r) * H.view.scale]; });
    x /= pts.length; y /= pts.length;
    let an = pts[0], best = 9e9; for (const p of pts) { const d = Math.hypot(p[0] - x, p[1] - y); if (d < best) { best = d; an = p; } } // (the tag points at the one nearest the kind's middle)
    return { q, i, us, pts, x: an[0], y: an[1], r: an[2] * 1.2 + 5 };
  });
}
// (the faces of a side that have reached their bar, for its bar's own drawing)
const flyT = (H, i) => H.BOARD_FOLD + i * 0.04 + 0.34;
function tagSize(g, q, H) { const nm = H.nameOf(q), cnt = q.n > 1 ? `×${q.n}` : ''; g.font = `850 15px ${H.GFONT}`; const a = g.measureText(nm).width; g.font = `900 15px ${H.GFONT}`; const b = cnt ? g.measureText(cnt).width + 8 : 0; return { nm, cnt, w: 44 + a + b + 14, h: 38, a }; }
function callout(g, run, cw, ch, H, phase) {
  const s = run.show, t = s.vt, wide = H.isWide();
  if (t > H.BOARD_FOLD + 0.6) return 1;
  const hand = H.ease((t - H.BOARD_FOLD) / 0.38);
  if (phase === 0) {
    if (!s.labels) return 0;
    // the bars come in under the faces flying to them, each face showing in its bar once it's there
    let all = true;
    for (const sd of ['b', 'a']) { const n = H.kindsOf(run, sd).slice(0, 4).length; if (t < flyT(H, n - 1)) all = false; }
    if (all) return 1;
    const fade = H.ease((t - H.BOARD_FOLD - 0.06) / 0.22);
    if (fade > 0) for (const sd of ['b', 'a']) H.panelLabel(g, run, sd, H.barRect(sd, cw, ch), fade, { tileA: (i) => (t >= flyT(H, i) ? 1 : 0), nameA: fade });
    return 0;
  }
  // place the tags: each beside its group, out towards its own side's edge, pushed apart where they'd overlap
  const tags = [];
  for (const sd of ['b', 'a']) {
    const out = wide ? -1 : sd === 'b' ? -1 : 1, gs = groups(run, sd, H);
    for (const G of gs) {
      if (!G.us.length) continue;
      const z = tagSize(g, G.q, H);
      const x = Math.max(z.w / 2 + 8, Math.min(cw - z.w / 2 - 8, G.x)), y = G.y + out * (G.r + 40);
      tags.push({ sd, G, z, x, y, out, at: (sd === 'b' ? 0.12 : 0.42) + G.i * 0.12 });
    }
  }
  const topY = wide ? 24 : 24, botY = ch - 24;
  for (let it = 0; it < 8; it++) {
    for (const T of tags) T.y = Math.max(topY, Math.min(botY, T.y));
    for (let i = 0; i < tags.length; i++) for (let j = i + 1; j < tags.length; j++) {
      const A = tags[i], B = tags[j], ox = (A.z.w + B.z.w) / 2 + 6 - Math.abs(A.x - B.x), oy = (A.z.h + B.z.h) / 2 + 6 - Math.abs(A.y - B.y);
      if (ox > 0 && oy > 0) { if (ox < oy * 1.5) { const d = (ox / 2 + 0.5) * (A.x <= B.x ? 1 : -1); A.x -= d; B.x += d; } else { const d = (oy / 2 + 0.5) * (A.y <= B.y ? 1 : -1); A.y -= d; B.y += d; } }
    }
    for (const T of tags) T.x = Math.max(T.z.w / 2 + 8, Math.min(cw - T.z.w / 2 - 8, T.x));
  }
  for (const T of tags) {
    const { sd, G, z } = T, p = back((t - T.at) / 0.32, 1.8), a = k01((t - T.at) / 0.15);
    if (a <= 0) continue;
    const col = H.SIDE_C[sd];
    // a ring on the floor round each of the kind's fighters (bright as its tag comes in, then quieter), and a line from
    // one of them to the tag; gone as the tags leave
    const ringA = a * (1 - hand) * (0.5 + 0.5 * (1 - k01((t - T.at - 0.5) / 0.3)));
    if (ringA > 0) {
      g.save();
      G.pts.forEach(([px, py, ur], j) => {
        const pj = back((t - T.at - j * 0.03) / 0.3, 1.8); if (pj <= 0) return;
        const R = (ur * 1.2 + 5) * pj;
        g.globalAlpha = ringA * 0.16; g.fillStyle = col; g.beginPath(); g.arc(px, py, R, 0, TAU); g.fill();
        g.globalAlpha = ringA; g.lineWidth = 4.5; g.strokeStyle = 'rgba(20,16,28,0.7)'; g.beginPath(); g.arc(px, py, R, 0, TAU); g.stroke();
        g.lineWidth = 2.2; g.strokeStyle = col; g.stroke();
      });
      g.globalAlpha = a * (1 - hand);
      const rr = G.r * p, ty = T.y - T.out * z.h / 2, ang = Math.atan2(ty - G.y, T.x - G.x), sx = G.x + Math.cos(ang) * rr, sy = G.y + Math.sin(ang) * rr;
      if (Math.hypot(T.x - sx, ty - sy) > 6) {
        g.lineCap = 'round'; g.lineWidth = 5; g.strokeStyle = 'rgba(20,16,28,0.75)'; g.beginPath(); g.moveTo(sx, sy); g.lineTo(T.x, ty); g.stroke();
        g.lineWidth = 2.5; g.strokeStyle = col; g.stroke();
        g.fillStyle = col; g.beginPath(); g.arc(sx, sy, 3.5, 0, TAU); g.fill();
      }
      g.restore();
    }
    // the tag; going to the bar, its body fades where it is and its face flies into its place
    let f = 0, body = 1;
    const fx0 = T.x - z.w / 2 + 22;
    let fx = fx0, fy = T.y, fr = 15;
    if (s.labels) {
      const R = H.barRect(sd, cw, ch), L = H.labelSlots(R, H.kindsOf(run, sd).slice(0, 4).length);
      f = H.ease((t - H.BOARD_FOLD - G.i * 0.04) / 0.34); if (t >= flyT(H, G.i)) continue; // (in its bar by now)
      fx = lerp(fx0, L.xs[G.i], f); fy = lerp(T.y, L.cy, f) - Math.sin(Math.PI * f) * 30; fr = lerp(15, L.fr, f); body = 1 - k01(f * 2.2);
    } else body = 1 - hand;
    if (body <= 0 && !s.labels) continue;
    g.save(); g.translate(T.x, T.y); g.scale(p, p); g.translate(-T.x, -T.y); g.globalAlpha = a;
    if (body > 0) {
      g.save(); g.globalAlpha *= body;
      const bx = T.x - z.w / 2, by = T.y - z.h / 2;
      g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 10; g.shadowOffsetY = 3;
      g.fillStyle = '#171B2E'; H.rr(g, bx, by, z.w, z.h, z.h / 2); g.fill(); g.shadowColor = 'transparent';
      g.lineWidth = 2; g.strokeStyle = col; H.rr(g, bx + 1, by + 1, z.w - 2, z.h - 2, z.h / 2 - 1); g.stroke();
      H.gtext(g, z.nm, bx + 42, T.y + 1, 15, '#F2E8D2', 'left');
      if (z.cnt) H.gtext(g, z.cnt, bx + 42 + z.a + 8, T.y + 1, 15, '#FFD77A', 'left', 900);
      g.restore();
    }
    if (!s.labels) g.globalAlpha *= body;
    H.tile(g, G.q.k, fx, fy, fr, G.q.rank || 0);
    g.restore();
  }
  return 1;
}

// ---------------------------------------------------------------- rollcall
function rollPlan(run, H) {
  const s = run.show; if (s.roll) return s.roll;
  const plan = {};
  for (const sd of ['a', 'b']) {
    const list = H.kindsOf(run, sd).slice(0, 4);
    let t0 = 9e9, t1 = 0;
    for (const [u, t] of s.drop || []) if (run.sides[sd].includes(u)) { t0 = Math.min(t0, t); t1 = Math.max(t1, t); }
    if (t0 > 1e8) { t0 = 0.15; t1 = 0.3; }
    const kinds = list.map((q, i) => {
      let first = null, ft = 9e9;
      for (const [u, t] of s.drop || []) if (u.kind === q.k && run.sides[sd].includes(u) && t < ft) { ft = t; first = u; }
      return { q, i, u: first, land: first ? ft : t1, fly: (first ? ft : t1) + 0.1 };
    });
    plan[sd] = { t0, t1, kinds, done: Math.max(...kinds.map((k) => k.fly + 0.38)) };
  }
  return (s.roll = plan);
}
const FLY = 0.38;
function rollcall(g, run, cw, ch, H, phase) {
  const s = run.show, t = s.vt, end = s.introT + 0.6;
  if (t > end + 0.6) return 1;
  const plan = rollPlan(run, H);
  if (s.labels) {
    if (phase === 0) {
      if (t > end) return 1;
      for (const sd of ['b', 'a']) {
        const P = plan[sd], R = H.barRect(sd, cw, ch), wk = H.ease((t - P.t0 + 0.12) / 0.32);
        H.panelLabel(g, run, sd, R, 1, { wk, tileA: (i) => (t >= P.kinds[i].fly + FLY ? 1 : 0), nameA: H.ease((t - P.done) / 0.25), countA: H.ease((t - P.t0) / 0.15) });
      }
      return 0;
    }
    // over the bars: the faces flying up, a flash where each lands, the shine as the fight starts
    for (const sd of ['b', 'a']) {
      const P = plan[sd], R = H.barRect(sd, cw, ch), L = H.labelSlots(R, P.kinds.length);
      for (const K of P.kinds) {
        const f = (t - K.fly) / FLY;
        if (f >= 0 && f < 1) {
          const e = H.ease(f);
          let sx = L.xs[K.i], sy = L.cy + (R.top ? 60 : -60), sr = 12;
          if (K.u) { const [ux, uy] = H.toScreen(K.u.x, K.u.y); sx = ux; sy = uy; sr = Math.max(10, (K.u.vr || K.u.r) * H.view.scale); }
          const x = lerp(sx, L.xs[K.i], e), y = lerp(sy, L.cy, e), r = lerp(sr, L.fr, e);
          g.save(); g.globalAlpha = k01(f * 4);
          // a short trail behind it
          for (let j = 1; j <= 3; j++) { const e2 = H.ease(Math.max(0, f - j * 0.07)); g.globalAlpha = k01(f * 4) * 0.18 * (4 - j) / 3; g.fillStyle = H.SIDE_C[sd]; g.beginPath(); g.arc(lerp(sx, L.xs[K.i], e2), lerp(sy, L.cy, e2), lerp(sr, L.fr, e2) * 0.8, 0, TAU); g.fill(); }
          g.globalAlpha = k01(f * 4);
          H.tile(g, K.q.k, x, y, r, K.q.rank || 0);
          g.restore();
        }
        const lf = (t - K.fly - FLY) / 0.3;
        if (lf >= 0 && lf < 1) { g.save(); g.globalAlpha = (1 - lf) * 0.9; g.lineWidth = 3 * (1 - lf) + 1; g.strokeStyle = '#FFE69A'; g.beginPath(); g.arc(L.xs[K.i], L.cy, L.fr + 3 + 12 * H.ease(lf), 0, TAU); g.stroke(); g.restore(); }
      }
      // the shine: a soft gold band running along the bar as the fight starts
      const sf = (t - s.introT + 0.1) / 0.5;
      if (sf > 0 && sf < 1) {
        g.save(); H.rr(g, R.x, R.y, R.w, R.h, 16); g.clip();
        const bx = R.mirror ? R.x + R.w - (R.w + 120) * sf + 60 : R.x - 60 + (R.w + 120) * sf;
        const gr = g.createLinearGradient(bx - 50, 0, bx + 50, 0); gr.addColorStop(0, 'rgba(255,230,154,0)'); gr.addColorStop(0.5, 'rgba(255,230,154,0.32)'); gr.addColorStop(1, 'rgba(255,230,154,0)');
        g.fillStyle = gr; g.fillRect(bx - 50, R.y, 100, R.h);
        g.restore();
      }
    }
    return 1;
  }
  // without the bars: each kind's face pops up over its first fighter with its name, then fades
  if (phase === 0) return 0;
  for (const sd of ['b', 'a']) for (const K of plan[sd].kinds) {
    if (!K.u) continue;
    const f = (t - K.fly) / 1.1; if (f < 0 || f > 1) continue;
    const p = back(f / 0.25, 1.8), a = k01(f / 0.1) * (1 - H.ease((f - 0.75) / 0.25));
    const [ux, uy] = H.toScreen(K.u.x, K.u.y), ur = (K.u.vr || K.u.r) * H.view.scale, z = tagSize(g, K.q, H);
    const x = Math.max(z.w / 2 + 8, Math.min(cw - z.w / 2 - 8, ux)), y = Math.max(24, uy - ur - 30 - 8 * H.ease(f));
    g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(p, p); g.translate(-x, -y);
    const bx = x - z.w / 2, by = y - z.h / 2;
    g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 10; g.shadowOffsetY = 3;
    g.fillStyle = '#171B2E'; H.rr(g, bx, by, z.w, z.h, z.h / 2); g.fill(); g.shadowColor = 'transparent';
    g.lineWidth = 2; g.strokeStyle = H.SIDE_C[sd]; H.rr(g, bx + 1, by + 1, z.w - 2, z.h - 2, z.h / 2 - 1); g.stroke();
    H.tile(g, K.q.k, bx + 22, y, 15, K.q.rank || 0);
    H.gtext(g, z.nm, bx + 42, y + 1, 15, '#F2E8D2', 'left');
    if (z.cnt) H.gtext(g, z.cnt, bx + 42 + z.a + 8, y + 1, 15, '#FFD77A', 'left', 900);
    g.restore();
  }
  return 0;
}
