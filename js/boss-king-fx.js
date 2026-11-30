// Round 22 (lane king22): the Bone King drawn in code (the fight and his pose: js/boss-king.js). The same king as the
// SVG (art/bosses/bone-king.svg: its shapes and colours are used here, in its own frame: a 220 box, his middle at
// (100, 100), facing +y), now one jointed figure with one outline (boss-draw.js figure): a ragged cape that trails and
// swings, bony arms solved to each hand (two-bone IK), a greatsword that is carried, drawn back, swung, levelled and
// driven into the floor, a skull that turns to look, a jaw that opens, cold lights in the sockets, and a soul lantern
// on a chain that swings and lights the floor round it.
import { TAU, clamp } from './util.js';
import { flame, upright, inked, star } from './fx.js';
import { dustPuffs, quake } from './fxkit.js';
import { view } from './render.js';
import { figure, washOf, flashing, lin, gloss, glow, ell, circ, rrect, poly, capsule, ik2, up, BFX, easeOut, sm, k01, hash, streak, rgbaOf, shade, OL } from './boss-draw.js';

const S = 0.76; // the art's units to the room's (his def: vr 38 drawn as a 220 box of 167)
const LAMP = 1.05; // the lantern drawn a good deal bigger than the SVG's (0.76): it was there but couldn't be seen
const BONE = ['#FCF6E4', '#F0E2BE', '#D3BD92'], BONE_D = '#B9A47A', SOCK = ['#2B2230', '#4A3A44'];
const GOLD = ['#F2CF6A', '#B07E2C'], GOLD_D = ['#D8AE4A', '#8E621E'], IRON = ['#8E8A9A', '#55516A'], IRON_L = ['#ABA7B6', '#6E6A80'];
const CAPE = ['#8A3E78', '#4E1E48'], STEEL = ['#EEF1F5', '#B9C0CA', '#848C99'], GRIP = ['#6A4636', '#3E2620'];
const SOUL = ['#3C9CD0', '#9FE4FF', '#F2FCFF'];

// ---------------------------------------------------------------- paths from the SVG (M, L, C, Z only), run on ctx
const PATHS = {};
function svgPath(d) {
  if (PATHS[d]) return PATHS[d];
  const t = d.match(/[MLCZ]|-?\d*\.?\d+/g), ops = []; let i = 0, op = null;
  while (i < t.length) { if (/[MLCZ]/.test(t[i])) op = t[i++]; const n = op === 'C' ? 6 : op === 'Z' ? 0 : 2; ops.push([op, t.slice(i, i + n).map(Number)]); i += n; if (op === 'Z') op = null; }
  return (PATHS[d] = ops);
}
function run(ctx, d) { ctx.beginPath(); for (const [op, a] of svgPath(d)) { if (op === 'M') ctx.moveTo(a[0], a[1]); else if (op === 'L') ctx.lineTo(a[0], a[1]); else if (op === 'C') ctx.bezierCurveTo(a[0], a[1], a[2], a[3], a[4], a[5]); else ctx.closePath(); } }
const SKULL = 'M100 30 C127 30 145 46 145 70 C145 88 141 101 132 108 C123 114 77 114 68 108 C59 101 55 88 55 70 C55 46 73 30 100 30 Z';
const JAW = 'M72 118 C86 115 114 115 128 118 C131 127 125 138 113 140 L87 140 C75 138 69 127 72 118 Z';
const PAUL_L = 'M40 64 C58 62 74 74 76 92 C78 108 66 122 48 122 C28 122 14 108 14 90 C14 74 24 65 40 64 Z';
const PAUL_R = 'M160 64 C142 62 126 74 124 92 C122 108 134 122 152 122 C172 122 186 108 186 90 C186 74 176 65 160 64 Z';
const COLLAR = 'M40 78 C52 50 148 50 160 78 C150 86 50 86 40 78 Z';
const CROWN = 'M60 58 L60 30 L70 42 L78 18 L88 38 L100 10 L112 38 L122 18 L130 42 L140 30 L140 58 C124 66 76 66 60 58 Z';
const BAND = 'M60 50 C76 58 124 58 140 50 L140 60 C124 68 76 68 60 60 Z';
const NOSE = 'M100 92 C102.5 96 106 100 106 103.5 C106 106 103.5 107 101.8 105.8 L100 104.5 L98.2 105.8 C96.5 107 94 106 94 103.5 C94 100 97.5 96 100 92 Z';
// the cape's hem, ragged, from the lantern's side round the back to the sword's (the SVG's points)
const HEM = [[16, 40], [22, 26], [34, 28], [40, 14], [54, 20], [64, 6], [76, 14], [88, 2], [100, 10], [112, 2], [124, 14], [136, 6], [146, 20], [160, 14], [166, 28], [178, 26], [184, 40]];

// ---------------------------------------------------------------- pieces (each in the art's frame)
function capePath(ctx, p, T, die = 0) {
  const sx = p.capeX || 0, sy = p.capeY || 0, spread = 1 + 0.12 * (p.crouch || 0);
  const pt = (x, y, i) => { const back = clamp((96 - y) / 90, 0, 1), rip = Math.sin(T * 3.1 + i * 1.7) * 2.2 * back;
    return [100 + (x - 100) * (spread + 0.1 * back * Math.min(1, sy / 20)) + sx * back * back, y - sy * back * 1.4 + rip + die * 20 * back]; };
  ctx.beginPath(); ctx.moveTo(30, 96);
  const a = pt(18, 70, 0), b = pt(14, 52, 1); ctx.quadraticCurveTo(a[0], a[1], b[0], b[1]);
  HEM.forEach(([x, y], i) => { const q = pt(x, y, i); ctx.lineTo(q[0], q[1]); });
  const c = pt(186, 52, 20), e = pt(182, 70, 21); ctx.lineTo(c[0], c[1]); ctx.quadraticCurveTo(e[0], e[1], 170, 96); ctx.closePath();
}
// the greatsword in its own frame: the grip at the origin, the blade along +x (len: how much shows from above)
function sword(F, ctx, len, soul, T) {
  const L = len, bl = 18 * L, bt = 102 * L, tip = 80 * L;
  F.shape(() => poly(ctx, [[bl, -13], [tip, -13], [bt, 0], [tip, 13], [bl, 13]]), () => lin(ctx, 0, -13, 0, 13, STEEL[0], STEEL[1], STEEL[2]));
  F.detail(() => {
    ctx.fillStyle = 'rgba(94,102,114,0.45)'; ctx.fillRect(bl + 4, -2.2, (tip - bl) * 0.92, 4.4); // the fuller
    if (soul) { ctx.fillStyle = rgbaOf(SOUL[1], 0.55 + 0.25 * Math.sin(T * 6)); for (let i = 0; i < 4; i++) { const x = bl + 10 + i * (tip - bl - 14) / 4; ctx.fillRect(x, -6, 3.5 * L + 1, 3); } } // phase 3: runes of soul light
    gloss(ctx, bl + (tip - bl) * 0.45, -6, (tip - bl) * 0.35, 2.5, 0, 0.35);
  });
  F.shape(() => rrect(ctx, 6, -6, 9, 12, 3), () => lin(ctx, 0, -6, 0, 6, GRIP[0], GRIP[1])); // a stub of grip past the guard
  F.shape(() => rrect(ctx, 13, -24, 10, 48, 5), () => lin(ctx, 13, -24, 23, 24, GOLD_D[0], GOLD_D[1])); // the guard
  for (const s of [-1, 1]) F.shape(() => circ(ctx, 18, s * 24, 6), () => lin(ctx, 12, s * 24 - 6, 24, s * 24 + 6, GOLD[0], GOLD[1]));
  F.shape(() => rrect(ctx, -16, -6, 24, 12, 4), () => lin(ctx, 0, -6, 0, 6, GRIP[0], GRIP[1]));
  F.shape(() => circ(ctx, -18, 0, 6.5), () => lin(ctx, -24, -6, -12, 6, GOLD[0], GOLD[1])); // the pommel
}
// a bony claw: a palm and three knuckles, along +x (the way it grips)
function claw(F, ctx, open = 0) {
  F.shape(() => rrect(ctx, -9, -10, 18, 20, 7), () => lin(ctx, -9, -10, 9, 10, BONE[0], BONE[2]));
  for (let i = -1; i <= 1; i++) F.shape(() => rrect(ctx, 4 + open * 4, i * 6.2 - 2.7 + i * open * 3, 11 + open * 3, 5.4, 2.7), () => lin(ctx, 4, 0, 16, 0, BONE[1], BONE[2]));
}
function arm(F, ctx, sx, sy, hx, hy, bend) {
  const j = ik2(sx, sy, hx, hy, 40, 40, bend);
  F.shape(() => capsule(ctx, sx, sy, 7.5, j.ex, j.ey, 6), () => lin(ctx, sx, sy, j.ex, j.ey, BONE[1], BONE[2]));
  F.shape(() => capsule(ctx, j.ex, j.ey, 6, hx, hy, 5), () => lin(ctx, j.ex, j.ey, hx, hy, BONE[0], BONE[2]));
  F.shape(() => circ(ctx, j.ex, j.ey, 8), () => lin(ctx, j.ex - 8, j.ey - 8, j.ex + 8, j.ey + 8, BONE[0], BONE[2])); // the elbow
  return j;
}
function lantern(F, ctx, lit) { // centred on its middle, hanging (its ring at -16)
  F.shape(() => circ(ctx, 0, -19, 4.5), () => lin(ctx, 0, -24, 0, -15, IRON_L[0], IRON_L[1]));
  F.shape(() => poly(ctx, [[-13, -14], [13, -14], [17, -6], [13, 14], [-13, 14], [-17, -6]]), () => lin(ctx, -17, -14, 17, 14, IRON[0], IRON[1]));
  F.shape(() => poly(ctx, [[-9, -10], [9, -10], [12, -4], [9, 10], [-9, 10], [-12, -4]]), () => { const g = ctx.createRadialGradient(-3, -3, 1, 0, 0, 14); g.addColorStop(0, '#F2FCFF'); g.addColorStop(0.45, lit > 0.05 ? '#9FE4FF' : '#6E7C88'); g.addColorStop(1, lit > 0.05 ? '#3C9CD0' : '#3A4652'); return g; }, { seam: false });
  F.detail(() => { if (lit > 0.05) { ctx.fillStyle = `rgba(255,255,255,${0.5 + 0.3 * lit})`; ell(ctx, -2, -1, 4 + 2 * lit, 5 + 2 * lit); ctx.fill(); } ctx.fillStyle = 'rgba(43,34,48,0.55)'; ctx.fillRect(-1.2, -10, 2.4, 20); });
  F.shape(() => rrect(ctx, -11, -17, 22, 6, 3), () => lin(ctx, -11, -17, 11, -11, IRON_L[0], IRON_L[1]));
  F.shape(() => rrect(ctx, -11, 12, 22, 5, 2.5), () => lin(ctx, -11, 12, 11, 17, IRON[0], IRON[1]));
}

// ---------------------------------------------------------------- the whole king, from his pose
// o: p (the pose), T (time), flash, wash, alpha, crown (soul-fire on it), lit (the lantern's light 0..1), noLamp
function body(ctx, o) {
  const p = o.p, T = o.T, breath = Math.sin(T * 1.9) * 0.018, mov = clamp(p.mov || 0, 0, 1.4), wk = p.walk || 0;
  const roll = Math.sin(wk) * 0.07 * Math.min(1, mov), bob = Math.abs(Math.sin(wk)) * 0.03 * Math.min(1, mov);
  const tw = (p.twist || 0) + roll, sc = (1 - 0.07 * (p.crouch || 0) + breath + bob), lean = p.lean || 0;
  const head = p.head || 0, jaw = clamp(p.jaw || 0, 0, 1) + (Math.max(0, Math.sin(T * 0.9 + 1.3) - 0.97) * 12) * (o.awake ? 1 : 0); // a clack of the jaw now and then
  const swingS = Math.sin(wk) * 7 * Math.min(1, mov), swx = p.swx, swy = p.swy + swingS, lhx = p.lhx, lhy = p.lhy - swingS * 0.6;
  figure(ctx, { flash: o.flash, wash: o.wash, alpha: o.alpha, ol: OL / S }, (F) => {
    // the cape, at the hips (not turned with the shoulders)
    F.shape(() => capePath(ctx, p, T), () => lin(ctx, 20, 0, 180, 40, CAPE[0], CAPE[1]));
    F.detail(() => { ctx.save(); capePath(ctx, p, T); ctx.clip(); ctx.fillStyle = 'rgba(46,18,48,0.4)'; ctx.fillRect(0, -40, 200, 70);
      ctx.fillStyle = 'rgba(46,18,48,0.25)'; for (const x of [64, 136]) { ctx.beginPath(); ctx.moveTo(x, 92); ctx.quadraticCurveTo(x + (x < 100 ? -6 : 6) + (p.capeX || 0) * 0.5, 50, x + (x < 100 ? 2 : -2) + (p.capeX || 0), 8 - (p.capeY || 0)); ctx.lineTo(x + (x < 100 ? 8 : -8) + (p.capeX || 0), 10 - (p.capeY || 0)); ctx.quadraticCurveTo(x + (x < 100 ? 2 : -2), 50, x + (x < 100 ? 6 : -6), 92); ctx.fill(); }
      ctx.restore(); });
    // the shoulders and all they carry: turned, leant, crouched
    F.at(100, 96, tw, () => F.at(0, lean, 0, () => F.at(-100, -96, 0, () => {
      const over = !!p.swOver, ang = p.swA, sl = clamp(p.swL ?? 1, 0.15, 1);
      const drawSword = () => F.at(swx, swy, ang, () => sword(F, ctx, sl, !!o.crown, T));
      if (!over) drawSword();
      // the arms, from under the pauldrons; the claws
      const twoHand = over && Math.hypot(lhx - swx, lhy - swy) < 40; // both claws on the hilt (driving it down)
      arm(F, ctx, 150, 94, swx, swy, -1);
      const lj = arm(F, ctx, 50, 94, twoHand ? swx - 8 : lhx, twoHand ? swy - 6 : lhy, 1);
      if (!over) { F.at(swx, swy, ang, () => claw(F, ctx)); F.at(lhx, lhy, Math.atan2(lhy - lj.ey, lhx - lj.ex), () => claw(F, ctx, 0.3)); }
      // the collar, the pauldrons
      F.shape(() => run(ctx, COLLAR), () => lin(ctx, 40, 50, 160, 86, '#FFFFFF', '#DCD5CC'));
      F.detail(() => { ctx.fillStyle = 'rgba(43,34,48,0.8)'; for (const [x, y] of [[62, 64], [100, 54], [138, 64]]) { ell(ctx, x, y, 2.6, 4); ctx.fill(); } });
      for (const P of [PAUL_L, PAUL_R]) F.shape(() => run(ctx, P), () => lin(ctx, 14, 64, 186, 122, IRON[0], IRON[1]));
      F.detail(() => { gloss(ctx, 34, 82, 14, 12, -0.4, 0.16); gloss(ctx, 154, 82, 12, 10, -0.4, 0.1);
        ctx.fillStyle = 'rgba(43,34,48,0.18)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(100 + s * 86, 98); ctx.quadraticCurveTo(100 + s * 55, 108, 100 + s * 22, 96); ctx.lineTo(100 + s * 22, 118); ctx.quadraticCurveTo(100 + s * 55, 124, 100 + s * 86, 104); ctx.fill(); } });
      for (const x of [40, 160]) F.shape(() => circ(ctx, x, 91, 7), () => lin(ctx, x - 7, 84, x + 7, 98, IRON_L[0], IRON_L[1]));
      // the head: turned to look, thrown back (or bowed), the jaw dropping away from it
      F.at(100, 80, (p.look || 0) * 0.8, () => F.at(0, -9 * head, 0, () => F.at(-100, -80, 0, () => {
        F.at(0, 9 * jaw, 0, () => { F.shape(() => run(ctx, JAW), () => lin(ctx, 72, 115, 128, 140, BONE[0], BONE[2]));
          F.detail(() => { ctx.fillStyle = '#FFF8E6'; for (let i = 0; i < 4; i++) { rrect(ctx, 86 + i * 8.5, 117, 6, 7, 2); ctx.fill(); } }); });
        F.shape(() => run(ctx, SKULL), () => lin(ctx, 56, 40, 144, 70, BONE[0], BONE[1], BONE[2]));
        F.detail(() => {
          ctx.save(); run(ctx, SKULL); ctx.clip();
          const g = ctx.createRadialGradient(86, 64, 0, 86, 64, 46); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(40, 20, 120, 100);
          ctx.fillStyle = lin(ctx, 0, 70, 0, 94, SOCK[0], SOCK[1]); for (const x of [82, 118]) { ell(ctx, x, 82, 12.5, 11); ctx.fill(); }
          run(ctx, NOSE); ctx.fill();
          ctx.fillStyle = '#FFF8E6'; for (let i = 0; i < 4; i++) { rrect(ctx, 85 + i * 8.5, 106, 7, 8, 2); ctx.fill(); }
          ctx.fillStyle = 'rgba(106,78,42,0.25)'; ctx.beginPath(); ctx.moveTo(56, 62); ctx.bezierCurveTo(76, 70, 124, 70, 144, 62); ctx.lineTo(144, 72); ctx.bezierCurveTo(124, 80, 76, 80, 56, 72); ctx.fill();
          // the lights in his sockets: a cold point that looks where he means to strike
          const gl = clamp(o.glow ?? p.glow ?? 0.5, 0, 1);
          if (gl > 0.02) { const lx = (p.look || 0) * 6; for (const x of [82, 118]) { ctx.fillStyle = rgbaOf(SOUL[1], 0.35 * gl); ell(ctx, x + lx, 84, 7 + 2 * gl, 6.5 + 2 * gl); ctx.fill(); ctx.fillStyle = rgbaOf(SOUL[2], 0.6 + 0.4 * gl); ell(ctx, x + lx, 84, 2.6 + 1.6 * gl, 2.6 + 1.6 * gl); ctx.fill(); } }
          ctx.restore();
        });
        F.shape(() => run(ctx, CROWN), () => lin(ctx, 60, 10, 140, 58, GOLD[0], GOLD[1]));
        F.shape(() => run(ctx, BAND), () => lin(ctx, 60, 50, 140, 68, GOLD_D[0], GOLD_D[1]), { seam: false });
        F.detail(() => { for (const [x, y, r] of [[78, 57, 4.2], [100, 60, 5.2], [122, 57, 4.2]]) { const g = ctx.createRadialGradient(x - 1, y - 1, 0.5, x, y, r * 1.2); g.addColorStop(0, SOUL[2]); g.addColorStop(0.45, SOUL[1]); g.addColorStop(1, SOUL[0]); ctx.fillStyle = g; circ(ctx, x, y, r); ctx.fill(); }
          gloss(ctx, 84, 30, 10, 4, -0.3, 0.3); });
      })));
      if (over) { drawSword(); F.at(swx, swy - 4, ang, () => claw(F, ctx)); F.at(twoHand ? swx - 8 : lhx, twoHand ? swy + 8 : lhy, twoHand ? ang : Math.atan2(lhy - lj.ey, lhx - lj.ex), () => claw(F, ctx, 0.3)); }
    })));
  });
}

// where a point of the art lands in the room (the same sum as boss-king.js toRoom, with the drawing's own extras)
function roomPt(u, x, y, p, ox = 0, oy = 0) {
  const tw = (p.twist || 0) + Math.sin(p.walk || 0) * 0.07 * Math.min(1, p.mov || 0), c0 = Math.cos(tw), s0 = Math.sin(tw);
  const rx = 100 + (x - 100) * c0 - (y - 96) * s0, ry = 96 + (x - 100) * s0 + (y - 96) * c0;
  const lx = (rx - 100) * S, ly = (ry - 100 + (p.lean || 0)) * S, a = u.facing - Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
  return { x: u.x + ox + lx * c - ly * s, y: u.y + oy + lx * s + ly * c };
}

function drawLantern(ctx, u, k, p, w, ox, oy) {
  const L = k.lamp, H = k.lampHand; if (!L || !H) return;
  const [ux, uy] = up(), upk = clamp(p.up || 0, 0, 1), hgt = upk * 46, sc = LAMP * (1 + 0.3 * upk);
  const hand = roomPt(u, p.lhx, p.lhy - Math.sin(p.walk || 0) * 7 * Math.min(1, p.mov || 0) * 0.6, p, ox, oy);
  const lx = L.x + ox + ux * hgt, ly = L.y + oy + uy * hgt;
  const lit = 0.5 + 0.1 * (p.souls || 0) + 0.4 * upk;
  // swung round him: a sweep of its light along the way it has come
  if ((p.spin || 0) > 0.2) { const R = Math.hypot(L.x - u.x, L.y - u.y), a1 = Math.atan2(L.y - u.y, L.x - u.x), dir = 1;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) { ctx.strokeStyle = rgbaOf(SOUL[1], 0.22 * (1 - i / 6) * p.spin); ctx.lineWidth = 22 - i * 2; ctx.beginPath(); ctx.arc(u.x + ox, u.y + oy, R, a1 - dir * (i + 1) * 0.22, a1 - dir * i * 0.22); ctx.stroke(); }
    ctx.restore(); }
  // the chain: from the claw to the lantern's ring, a sag to it
  const tx = lx, ty = ly - 19 * sc;
  ctx.save(); ctx.lineCap = 'round';
  const chain = () => { ctx.beginPath(); ctx.moveTo(hand.x, hand.y); ctx.quadraticCurveTo((hand.x + tx) / 2 - ux * 4, (hand.y + ty) / 2 - uy * 4 + 3, tx, ty); };
  ctx.strokeStyle = '#2B2230'; ctx.lineWidth = 5.4; chain(); ctx.stroke();
  ctx.strokeStyle = '#8E8A9A'; ctx.lineWidth = 2.4; ctx.setLineDash([3.5, 2.5]); chain(); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
  const sw = Math.atan2(L.vy || 0, L.vx || 0), swing = clamp(Math.hypot(L.vx || 0, L.vy || 0) / 400, 0, 0.5);
  ctx.save(); ctx.translate(lx, ly); if (view.rot) ctx.rotate(Math.PI / 2); ctx.rotate(-swing * Math.cos(sw) * 0.8);
  figure(ctx, { alpha: 1, ol: OL / sc }, (F) => F.at(0, 0, 0, () => lantern(F, ctx, lit), sc));
  ctx.restore();
  glow(ctx, lx, ly, (40 + 10 * (p.souls || 0)) * (0.9 + 0.1 * Math.sin(w.time * 7)) * sc, SOUL[1], 0.55 * lit);
}

export function drawKing(ctx, u, w) {
  const k = u.k; if (!k || !k.p) return;
  const p = k.p, T = w.time, [ux, uy] = up();
  const lift = p.lift || 0, hk = u.hitT > 0 ? u.hitT / 0.16 : 0;
  const ox = ux * lift * 0.9 + Math.cos(u.hitA || 0) * 5 * hk, oy = uy * lift * 0.9 + Math.sin(u.hitA || 0) * 5 * hk;
  u.shadowK = 1 - Math.min(0.4, lift / 200);
  ctx.save(); ctx.translate(u.x + ox, u.y + oy); ctx.rotate(u.facing - Math.PI / 2);
  const sc = S * (1 + lift / 320); ctx.scale(sc, sc); ctx.translate(-100, -100);
  body(ctx, { p, T, flash: flashing(u), wash: washOf(u, w), alpha: u.invulnT > 0.3 ? 0.88 : 1, crown: !!u.crown, awake: k.st !== 'asleep', glow: p.glow });
  ctx.restore();
  drawLantern(ctx, u, k, p, w, ox, oy); // over him: it hangs from his claw at his side
  // the blade's point: a glint as the lance's tell runs out; where it is stuck, a slit in the floor and grit
  if (k.mv === 'lance' && (k.st === 'tell' || k.stuck)) {
    const sl = clamp(p.swL ?? 1, 0.15, 1), tip = roomPt(u, p.swx + Math.cos(p.swA) * 100 * sl, p.swy + Math.sin(p.swA) * 100 * sl, p, ox, oy);
    if (k.st === 'tell') { const q = 1 - k.t / k.T; if (q > 0.7) { const g = Math.sin(k01((q - 0.7) / 0.3) * Math.PI); inked(ctx, () => star(ctx, tip.x, tip.y, 6 + 12 * g, 4, 0.25, T * 3), '#FFFFFF'); } }
    else if (k.st === 'recover') { ctx.save(); ctx.translate(tip.x, tip.y); ctx.rotate(u.facing); ctx.fillStyle = 'rgba(43,34,48,0.7)'; ell(ctx, 0, 0, 13, 4); ctx.fill(); ctx.restore(); dustPuffs(ctx, tip.x, tip.y, 20, k01((k.T - k.t) / 0.6), 5, 4, '#C9BBA2'); }
  }
  // the eyes' glow, the crown's soul-fire
  const gl = clamp(p.glow || 0, 0, 1);
  if (gl > 0.05) for (const x of [82, 118]) { const e = roomPt(u, x + (p.look || 0) * 6, 84 - 9 * (p.head || 0), p, ox, oy); glow(ctx, e.x, e.y, 10 + 10 * gl, SOUL[1], 0.35 * gl); }
  if (u.crown) {
    const since = T - (k.crownT ?? -9), big = since < 0.6 ? 1 + 1.2 * (1 - since / 0.6) : 1;
    for (const [x, y, i] of [[60, 30, 0], [78, 18, 1], [100, 10, 2], [122, 18, 3], [140, 30, 4]]) {
      const e = roomPt(u, x, y - 9 * (p.head || 0), p, ox, oy), f = 0.85 + 0.15 * Math.sin(T * 11 + i * 2.1);
      upright(ctx, e.x, e.y, () => flame(ctx, 0, 2, (i === 2 ? 11 : 8) * f * big, SOUL[1], SOUL[2]));
    }
    const c = roomPt(u, 100, 40, p, ox, oy); glow(ctx, c.x, c.y, 60 * big, SOUL[1], 0.3);
  }
}

// The lantern's light on the floor (the room's ground layer: under every body), and in the dark of phase 3 a little
// more. One pool per living king.
export function drawKingGround(ctx, w) {
  for (const u of w.units) {
    if (u.kind !== 'boneKing' || u.dead || !u.k || !u.k.lamp || !u.k.p) continue;
    const L = u.k.lamp, p = u.k.p, dark = w.mood === 'unbound' ? 1.5 : 1, s = p.souls || 0, R = (130 + 14 * s) * (1 + 0.35 * (p.up || 0)) * (0.96 + 0.04 * Math.sin(w.time * 5.3));
    const g = ctx.createRadialGradient(L.x, L.y, 10, L.x, L.y, R);
    g.addColorStop(0, `rgba(159,228,255,${(0.22 + 0.03 * s) * dark})`); g.addColorStop(0.5, `rgba(111,200,255,${(0.09 + 0.015 * s) * dark})`); g.addColorStop(1, 'rgba(111,200,255,0)');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(L.x, L.y, R, 0, TAU); ctx.fill(); ctx.restore();
  }
}

// ---------------------------------------------------------------- what his moves leave for a moment (boss-kit bfx)
// The lunge: his sword's streak down the line and a scuff of dust where his feet drove (no spikes).
BFX.kingLunge = {
  ground(ctx, f, k) { const L = Math.hypot(f.x2 - f.x1, f.y2 - f.y1), d = L * easeOut(k01(k / 0.35));
    ctx.globalAlpha = 0.28 * (1 - sm(k01((k - 0.4) / 0.6))); ctx.strokeStyle = 'rgba(70,56,44,1)'; ctx.lineCap = 'round'; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(f.x1, f.y1); ctx.lineTo(f.x1 + Math.cos(f.a) * d, f.y1 + Math.sin(f.a) * d); ctx.stroke(); },
  air(ctx, f, k) { const L = Math.hypot(f.x2 - f.x1, f.y2 - f.y1), tip = L * easeOut(k01(k / 0.3)), base = L * sm(k01((k - 0.12) / 0.45));
    if (tip - base > 2) { ctx.save(); ctx.globalAlpha *= 0.55; streak(ctx, f.x1, f.y1, f.a, base, tip, 22 * (1 - 0.5 * k), '#EDE4CD', '#FFFFFF'); ctx.restore(); }
    for (let i = 1; i <= 4; i++) { const q = i / 5, kk = k01((k - q * 0.3) / 0.55); if (kk > 0 && kk < 1) dustPuffs(ctx, f.x1 + Math.cos(f.a) * L * q * 0.9, f.y1 + Math.sin(f.a) * L * q * 0.9, 26, kk, i * 13, 4); } },
};
// The Grasping Dead: a skeletal arm claws up out of the floor, its fingers clutch shut, it sinks back.
BFX.kingHand = {
  ground(ctx, f, k) { shade(ctx, f.x, f.y, 24, 16, 0.5 * (1 - sm(k01((k - 0.55) / 0.45)))); if (k < 0.4) glow(ctx, f.x, f.y, 30, SOUL[1], 0.3 * (1 - k / 0.4)); },
  low(ctx, f, k) {
    const rise = k < 0.14 ? easeOut(k / 0.14) : 1 - sm(k01((k - 0.42) / 0.45)), shut = 0.65 * sm(k01((k - 0.16) / 0.14)), h = hash(f.seed, 3); // the fingers curl like claws, never a fist (a fist read as a post)
    if (rise <= 0.02) return;
    const lean = (h - 0.5) * 0.6, H = 26 * rise, side = h < 0.5 ? 1 : -1;
    ctx.save(); ctx.globalAlpha *= Math.min(1, rise * 1.6);
    upright(ctx, f.x + (h - 0.5) * 10, f.y + 4, () => {
      ctx.rotate(lean); ctx.scale(side * 1.25, 1.25);
      // the forearm: two bones side by side out of the hole
      inked(ctx, () => capsule(ctx, -3.5, 2, 3.6, -2.5, -H * 0.85, 3.2), BONE[2]);
      inked(ctx, () => capsule(ctx, 3, 2, 3.2, 2.5, -H * 0.85, 2.9), BONE[1]);
      ctx.translate(0, -H);
      // the hand: a palm and four long fingers spread wide, then curled shut on what stood there; a thumb
      const fingers = () => { ctx.beginPath(); for (let i = 0; i < 4; i++) { const b = -Math.PI / 2 + (i - 1.5) * (0.36 - 0.22 * shut), len = 14 - 2 * shut, bx = Math.cos(b) * 5.5, by = Math.sin(b) * 5.5, mx = bx + Math.cos(b) * len * 0.6, my = by + Math.sin(b) * len * 0.6, cb = b + Math.PI * 0.75 * shut;
        ctx.moveTo(bx, by); ctx.lineTo(mx, my); ctx.lineTo(mx + Math.cos(cb) * len * 0.5, my + Math.sin(cb) * len * 0.5); }
        ctx.moveTo(-6, 1); ctx.lineTo(-12 + 5 * shut, -5); };
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = '#2B2230'; ctx.lineWidth = 4.2 + OL * 2 / 1.25; fingers(); ctx.stroke();
      inked(ctx, () => ell(ctx, 0, 0, 7.5, 6.5), BONE[1]);
      ctx.strokeStyle = BONE[0]; ctx.lineWidth = 4.2; fingers(); ctx.stroke();
    });
    ctx.restore();
    if (k < 0.5) dustPuffs(ctx, f.x, f.y + 4, 18, k / 0.5, f.seed, 3, '#C9BBA2');
  },
};
// The soul light running under the floor from his sword's point along a row, reaching each spot as an arm comes up.
BFX.kingRun = {
  ground(ctx, f, k, w) {
    const age = k * f.max; if (age < f.t1) return;
    const dFirst = f.d0 + 14, head = age < f.t2 ? f.d0 + (dFirst - f.d0) * (age - f.t1) / (f.t2 - f.t1) : Math.min(f.d1, dFirst + (age - f.t2) / f.step);
    const fade = 1 - sm(k01((age - (f.max - 0.35)) / 0.35));
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let d = f.d0; d < head; d += 18) { const q = 1 - clamp((head - d) / 160, 0, 1); if (q <= 0) continue;
      const x = f.x + Math.cos(f.a) * d, y = f.y + Math.sin(f.a) * d, r = 14 + 6 * q;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(159,228,255,${0.45 * q * fade})`); g.addColorStop(1, 'rgba(159,228,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
    ctx.restore();
  },
};
// A soul: out of the lantern to a grave (f.out), or from a fallen one of his court home into the lantern (f.u).
BFX.kingSoul = {
  air(ctx, f, k) {
    let x1 = f.x1, y1 = f.y1;
    if (f.u) { const L = f.u.k && f.u.k.lamp; if (!L || f.u.dead) return; x1 = L.x; y1 = L.y; }
    const [ux, uy] = up(), arc = Math.min(120, Math.hypot(x1 - f.x0, y1 - f.y0) * 0.35);
    const at = (q) => { const e = sm(q); return [f.x0 + (x1 - f.x0) * e + ux * arc * Math.sin(q * Math.PI), f.y0 + (y1 - f.y0) * e + uy * arc * Math.sin(q * Math.PI)]; };
    for (let i = 6; i >= 0; i--) { const q = k01(k - i * 0.035); if (q <= 0 || q >= 1) continue; const [x, y] = at(q), s = (1 - i / 7);
      if (!i) { glow(ctx, x, y, 26, SOUL[1], 0.6); upright(ctx, x, y + 4, () => flame(ctx, 0, 0, 9, SOUL[1], SOUL[2])); }
      else { ctx.globalAlpha = 0.6 * s; ctx.fillStyle = i % 2 ? SOUL[1] : SOUL[2]; ctx.beginPath(); ctx.arc(x, y, 5 * s + 1, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; } }
  },
};
// A grave breaking open: soul light out of it, the slab's chips flying.
BFX.kingGrave = {
  air(ctx, f, k) {
    if (k < 0.4) glow(ctx, f.x, f.y, 80, SOUL[1], 0.55 * (1 - k / 0.4));
    for (let i = 0; i < 6; i++) { const b = hash(f.seed, i) * TAU, d = 10 + 60 * easeOut(k), hgt = Math.sin(k * Math.PI) * 30 * hash(i, f.seed), [ux, uy] = up();
      ctx.save(); ctx.globalAlpha = 1 - k * k; ctx.translate(f.x + Math.cos(b) * d + ux * hgt, f.y + Math.sin(b) * d + uy * hgt); ctx.rotate(b + k * 5);
      inked(ctx, () => poly(ctx, [[-6, -4], [6, -5], [5, 4], [-5, 5]]), '#A29D97'); ctx.restore(); }
  },
};
// His landing on the dais.
BFX.kingLand = { ground(ctx, f, k) { quake(ctx, f.x, f.y, f.r, k, Math.round(f.x)); }, air(ctx, f, k) { dustPuffs(ctx, f.x, f.y, f.r * 0.9, k, 7, 9); } };
// He falls: the bones come apart into a heap where he stood, the sword drops, the lantern falls and goes out, the
// crown rolls free. Stays (a heap) for the rest of the room.
BFX.kingFall = {
  ground(ctx, f, k, w) {
    const age = k * f.max, q = sm(k01(age / 0.7)), out = k01(age / 1.6), ca = f.a - Math.PI / 2, c = Math.cos(ca), s = Math.sin(ca);
    const P = (x, y) => [f.x + (x * c - y * s), f.y + (x * s + y * c)];
    // the cape left lying flat
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(ca); ctx.scale(S, S); ctx.translate(-100, -100);
    ctx.globalAlpha = 1; inked(ctx, () => capePath(ctx, { capeX: 0, capeY: -10 * q, crouch: 1.2 }, 0, 0), lin(ctx, 20, 0, 180, 40, CAPE[1], '#3A1636'));
    ctx.restore();
    // the bones: arms and ribs spread out from where he stood
    for (let i = 0; i < 9; i++) { const b = i / 9 * TAU + hash(i, 5), d = (34 + 30 * hash(i, 2)) * q, [x, y] = P(Math.cos(b) * d * 1.2, Math.sin(b) * d * 0.9 - 8), r = b + q * (hash(i, 9) - 0.5) * 3;
      ctx.save(); ctx.translate(x, y); ctx.rotate(r); inked(ctx, () => capsule(ctx, -13, 0, 4.5, 13, 0, 4.5), lin(ctx, -13, -4, 13, 4, BONE[0], BONE[2])); ctx.restore(); }
    // the sword, dropped flat beside him
    { const [x, y] = P(36 + 6 * q, 20 + 10 * q); ctx.save(); ctx.translate(x, y); ctx.rotate(ca + Math.PI / 2 - 0.3 + 0.5 * q); ctx.scale(S, S);
      figure(ctx, { ol: OL / S }, (F) => sword(F, ctx, 1, false, 0)); ctx.restore(); }
    // the pauldrons
    for (const sd of [-1, 1]) { const [x, y] = P(sd * (30 + 10 * q), -4 + 6 * q); ctx.save(); ctx.translate(x, y); ctx.rotate(ca + sd * q * 0.8); ctx.scale(S, S); ctx.translate(sd < 0 ? -45 : -155, -93);
      inked(ctx, () => run(ctx, sd < 0 ? PAUL_L : PAUL_R), lin(ctx, 14, 64, 186, 122, IRON[0], IRON[1])); ctx.restore(); }
    // the skull, sunk to the floor, its lights out
    { const [x, y] = P(0, -6 * q); ctx.save(); ctx.translate(x, y); ctx.rotate(ca + 0.4 * q); ctx.scale(S * (1 - 0.12 * q), S * (1 - 0.12 * q)); ctx.translate(-100, -72);
      figure(ctx, { ol: OL / S }, (F) => { F.shape(() => run(ctx, JAW), () => lin(ctx, 72, 115, 128, 140, BONE[0], BONE[2])); F.shape(() => run(ctx, SKULL), () => lin(ctx, 56, 40, 144, 70, BONE[0], BONE[1], BONE[2]));
        F.detail(() => { ctx.fillStyle = SOCK[0]; for (const x2 of [82, 118]) { ell(ctx, x2, 82, 12.5, 11); ctx.fill(); } run(ctx, NOSE); ctx.fill(); if (age < 0.5) { ctx.fillStyle = rgbaOf(SOUL[2], 1 - age / 0.5); for (const x2 of [82, 118]) { ell(ctx, x2, 84, 3, 3); ctx.fill(); } } }); });
      ctx.restore(); }
    // the crown, rolled free
    { const roll = easeOut(out), [x, y] = P(-34 - 40 * roll, 34 + 30 * roll); ctx.save(); ctx.translate(x, y); ctx.rotate(ca + roll * 5 + (f.crown ? 0 : 0)); ctx.scale(S * 0.8, S * 0.8); ctx.translate(-100, -40);
      figure(ctx, { ol: OL / (S * 0.8) }, (F) => { F.shape(() => run(ctx, CROWN), () => lin(ctx, 60, 10, 140, 58, GOLD[0], GOLD[1])); F.shape(() => run(ctx, BAND), () => lin(ctx, 60, 50, 140, 68, GOLD_D[0], GOLD_D[1]), { seam: false }); });
      ctx.restore(); }
    // the lantern, fallen on its side, its light going out
    if (f.lamp) { const fall = easeOut(k01(age / 0.5)), x = f.lamp.x, y = f.lamp.y, lit = 1 - sm(k01(age / 1.4));
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 2 * fall); ctx.scale(S, S); figure(ctx, { ol: OL / S }, (F) => lantern(F, ctx, lit)); ctx.restore();
      if (lit > 0.01) glow(ctx, x, y, 60 * lit + 10, SOUL[1], 0.5 * lit); }
  },
  air(ctx, f, k) { const age = k * f.max; if (age < 0.9) dustPuffs(ctx, f.x, f.y, 70, age / 0.9, 3, 10, '#E6DCC4'); },
};

// His face for the Book and the battle lists: the king at rest, from above. A picture's address, made once.
let PIC = null;
export function kingPicture() {
  if (PIC != null) return PIC;
  if (typeof document === 'undefined') return '';
  try {
    const c = document.createElement('canvas'); c.width = c.height = 192; const g = c.getContext('2d');
    g.translate(96, 100); g.scale(0.95, 0.95); g.translate(-100, -100);
    body(g, { p: { swx: 176, swy: 130, swA: Math.PI / 2 - 0.12, swL: 0.9, lhx: 26, lhy: 128, glow: 0.8, capeX: 0, capeY: 0 }, T: 0, awake: false });
    g.save(); g.translate(24, 160); figure(g, { ol: 3 }, (F) => lantern(F, g, 0.8)); g.restore();
    PIC = c.toDataURL('image/png');
  } catch { PIC = ''; }
  return PIC;
}
