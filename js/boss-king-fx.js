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
import { figure, washOf, deadWash, flashing, lin, gloss, glow, ell, circ, rrect, poly, capsule, ik2, up, BFX, easeOut, sm, k01, hash, streak, slashBand, rgbaOf, shade, OL } from './boss-draw.js';
import { param } from './boss-kit.js';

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
const PAUL_L = 'M40 64 C58 62 74 74 76 92 C78 108 66 122 48 122 C28 122 14 108 14 90 C14 74 24 65 40 64 Z';
const PAUL_R = 'M160 64 C142 62 126 74 124 92 C122 108 134 122 152 122 C172 122 186 108 186 90 C186 74 176 65 160 64 Z';
const COLLAR = 'M40 78 C52 50 148 50 160 78 C150 86 50 86 40 78 Z';
const CROWN = 'M60 58 L60 30 L70 42 L78 18 L88 38 L100 10 L112 38 L122 18 L130 42 L140 30 L140 58 C124 66 76 66 60 58 Z';
const BAND = 'M60 50 C76 58 124 58 140 50 L140 60 C124 68 76 68 60 60 Z';
// (round 23, lane king23; the designer: "Head could look cooler. Doesnt completely match the style of the smaller
// skeletons.") The head redone from the small skeletons' own skull (art/enemies/rattler.svg, its paths and colours, moved
// up 18 to sit under the crown): cheekbones that flare, low rounded sockets, the heart-shaped nose, the upper teeth
// standing out under the skull's rim, the jaw its own bone below a dark gap, a shade down the far side. Three heads
// (?kinghead=a|b|c); b is the pick:
//   a 'rattler': the small skeletons' skull as it is, crowned;
//   b 'grim': a heavy brow over slanted sockets, long fangs, a crack down the cheek;
//   c 'hollow': deep round sockets ringed dark, sharp cheekbones, the jaw hanging crooked with a tooth gone.
const R_SKULL = 'M100 48 C126 48 145 64 145 90 C145 102 144 109 147 116 C149 121 146 127 138 130 C135 135 130 138 124 139 L76 139 C70 138 65 135 62 130 C54 127 51 121 53 116 C56 109 55 102 55 90 C55 64 74 48 100 48 Z';
const C_SKULL = 'M100 46 C127 46 146 63 146 90 C146 101 146 108 152 116 C150 124 143 128 137 131 C133 136 128 140 122 141 L78 141 C72 140 67 136 63 131 C57 128 50 124 48 116 C54 108 54 101 54 90 C54 63 73 46 100 46 Z';
const R_SOCK = ['M69 108 C71 102.5 89 101.5 92 106.5 C94.5 112.5 89.5 121 81 121 C72.5 121 66.5 114 69 108 Z', 'M131 108 C129 102.5 111 101.5 108 106.5 C105.5 112.5 110.5 121 119 121 C127.5 121 133.5 114 131 108 Z'];
const B_SOCK = ['M66 103 C70 99 89 104 93 108.5 C95.5 114 90 122.5 81 122.5 C71.5 122.5 64 112 66 103 Z', 'M134 103 C130 99 111 104 107 108.5 C104.5 114 110 122.5 119 122.5 C128.5 122.5 136 112 134 103 Z'];
const R_NOSE = 'M100 119 C102.5 122.5 105.5 126 106 129 C106.5 132 104 133 102.2 131.6 L100 130 L97.8 131.6 C96 133 93.5 132 94 129 C94.5 126 97.5 122.5 100 119 Z';
const R_JAW = 'M71 153 C71 150 74 148.5 77 149.5 C90 152 110 152 123 149.5 C126 148.5 129 150 129 153 C128 164 116 171 100 171 C84 171 72 164 71 153 Z';
const HEADS = {
  a: { skull: R_SKULL, sock: R_SOCK, eyes: [[80.5, 112], [119.5, 112]], teeth: [[77.4, 6.6, 12.5], [87.05, 6.6, 13.5], [96.7, 6.6, 13.5], [106.35, 6.6, 13.5], [116, 6.6, 12.5]], low: [81, 91, 103, 113] },
  b: { skull: R_SKULL, sock: B_SOCK, eyes: [[80, 113], [120, 113]], brow: true, crack: true, teeth: [[77.4, 6.6, 12.5], [86.4, 7.8, 23, 1], [96.7, 6.6, 13.5], [105.8, 7.8, 23, 1], [116, 6.6, 12.5]], low: [81, 103] },
  c: { skull: C_SKULL, round: true, eyes: [[81, 116], [119, 116]], teeth: [[77.4, 6.6, 12.5], [87.05, 6.6, 13.5], [106.35, 6.6, 13.5], [116, 6.6, 12.5]], low: [81, 103, 113], loose: true },
};
const HEAD_Y = -18, HEAD_S = 0.92; // the small skeletons' skull moved up to sit under the crown, a little smaller (his head as big as it was)
export const KING_HEAD = HEADS[param('kinghead')] ? param('kinghead') : 'b';
const HEAD = HEADS[KING_HEAD];
export const KING_EYES = HEAD.eyes.map(([x, y]) => [100 + (x - 100) * HEAD_S, 40 + (y + HEAD_Y - 40) * HEAD_S]); // where the lights in his sockets are (the art's frame)
const SHX = (ctx) => { const g = ctx.createLinearGradient(70, 0, 160, 0); g.addColorStop(0, 'rgba(74,50,32,0)'); g.addColorStop(1, 'rgba(74,50,32,0.34)'); return g; };
const BONE_G = ['#F7EDD3', '#E0CFA4'];
// the head in the art's frame (under the crown); jaw: how far it hangs open (0..1); glw: the lights in the sockets; look: the skull's turn
function skullHead(F, ctx, jaw, glw, look, H = HEAD, out = false) {
  F.at(100, 40, 0, () => F.at(-100, -40 + HEAD_Y, 0, () => {
    // the jaw, its own bone below a dark gap (c: hanging crooked)
    const jy = 9 * jaw + (H.loose ? 5 : 0), jr = H.loose ? 0.1 : 0;
    F.at(100, 150 + jy, jr, () => F.at(-100, -150, 0, () => {
      F.shape(() => run(ctx, R_JAW), () => lin(ctx, 0, 149, 25, 171, BONE_G[0], BONE_G[1]));
      F.detail(() => { ctx.save(); run(ctx, R_JAW); ctx.clip(); ctx.fillStyle = SHX(ctx); ctx.fillRect(60, 140, 80, 40); ctx.restore(); });
      for (const x of H.low) F.shape(() => rrect(ctx, x, 146.5, 6.2, 7.5, 3), '#FFF8E6', { seam: false });
    }));
    // the upper teeth, standing out under the skull's rim (over the jaw, under the skull, which covers their roots)
    for (const [x, wd, ht, fang] of H.teeth) F.shape(() => { if (fang) { ctx.beginPath(); ctx.moveTo(x, 131); ctx.lineTo(x + wd, 131); ctx.lineTo(x + wd - 1, 131 + ht - 5); ctx.quadraticCurveTo(x + wd / 2, 131 + ht + 1, x + 1, 131 + ht - 5); ctx.closePath(); } else rrect(ctx, x, 132, wd, ht, 3); }, '#FFF8E6');
    // the skull
    F.shape(() => run(ctx, H.skull), () => lin(ctx, 52, 40, 150, 70, BONE[0], BONE[1], '#D6C096'));
    F.detail(() => {
      ctx.save(); run(ctx, H.skull); ctx.clip();
      const g = ctx.createRadialGradient(84, 74, 0, 84, 74, 44); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(40, 30, 120, 140);
      const sock = lin(ctx, 0, 100, 0, 122, SOCK[0], '#4A3A3C');
      if (H.round) { // c: deep round sockets in a dark ring
        for (const [x, y] of H.eyes) { ctx.fillStyle = 'rgba(74,50,32,0.22)'; ell(ctx, x, y - 6, 14.5, 13); ctx.fill(); ctx.fillStyle = sock; ell(ctx, x, y - 2, 12.5, 13.5); ctx.fill(); } }
      else { ctx.fillStyle = sock; for (const d of H.sock) { run(ctx, d); ctx.fill(); } }
      if (H.brow) { // b: the brow, a heavy ridge of bone over the sockets, and its shadow on them
        ctx.fillStyle = 'rgba(43,34,48,0.5)'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(100 + sd * 4, 109); ctx.quadraticCurveTo(100 + sd * 18, 101, 100 + sd * 37, 99); ctx.lineTo(100 + sd * 36, 104); ctx.quadraticCurveTo(100 + sd * 18, 106, 100 + sd * 5, 113); ctx.fill(); }
        ctx.fillStyle = 'rgba(255,250,235,0.7)'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(100 + sd * 3, 104); ctx.quadraticCurveTo(100 + sd * 18, 96, 100 + sd * 38, 95); ctx.lineTo(100 + sd * 37, 98.5); ctx.quadraticCurveTo(100 + sd * 18, 100, 100 + sd * 4, 108); ctx.fill(); } }
      ctx.fillStyle = sock; run(ctx, R_NOSE); ctx.fill();
      if (H.crack) { ctx.strokeStyle = 'rgba(43,34,48,0.75)'; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(70, 84); ctx.lineTo(75, 91); ctx.lineTo(71, 96); ctx.lineTo(76, 101); ctx.moveTo(75, 91); ctx.lineTo(81, 93); ctx.stroke(); }
      if (H.round) { ctx.strokeStyle = 'rgba(74,50,32,0.45)'; ctx.lineWidth = 1.8; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(100 + sd * 47, 116); ctx.lineTo(100 + sd * 36, 124); ctx.stroke(); } }
      // the lights in his sockets: a cold point that looks where he means to strike (out: gone dark)
      const gl = out ? 0 : clamp(glw, 0, 1);
      if (gl > 0.02) { const lx = (look || 0) * 5; for (const [x, y] of H.eyes) { ctx.fillStyle = rgbaOf(SOUL[1], 0.35 * gl); ell(ctx, x + lx, y, 6.5 + 2 * gl, 6 + 2 * gl); ctx.fill(); ctx.fillStyle = rgbaOf(SOUL[2], 0.6 + 0.4 * gl); ell(ctx, x + lx, y, 2.4 + 1.5 * gl, 2.4 + 1.5 * gl); ctx.fill(); } }
      if (H.round) for (const [x, y] of H.eyes) { // c, hooded: the top of each socket in deep shadow, over the light, slanting in
        ctx.save(); ell(ctx, x, y - 2, 12.5, 13.5); ctx.clip(); ctx.fillStyle = '#2B2230'; ctx.beginPath(); const i = x < 100 ? 1 : -1;
        ctx.moveTo(x - 14, y - 17); ctx.lineTo(x + 14, y - 17); ctx.lineTo(x + 14, y - 4 + 4 * i); ctx.quadraticCurveTo(x, y - 6, x - 14, y - 4 - 4 * i); ctx.fill(); ctx.restore(); }
      ctx.fillStyle = SHX(ctx); ctx.fillRect(40, 30, 120, 140); // the shade down the far side, as on the small skeletons
      ctx.restore();
    });
  }), HEAD_S);
}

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
    F.detail(() => { if (o.flash) return; /* (round 23, lane king23; the designer: "In the clip the damage flash effect his cape different": its shading went on over the white of the blow; struck, the cape goes white like the rest) */ ctx.save(); capePath(ctx, p, T); ctx.clip(); ctx.fillStyle = 'rgba(46,18,48,0.4)'; ctx.fillRect(0, -40, 200, 70);
      ctx.fillStyle = 'rgba(46,18,48,0.25)'; for (const x of [64, 136]) { ctx.beginPath(); ctx.moveTo(x, 92); ctx.quadraticCurveTo(x + (x < 100 ? -6 : 6) + (p.capeX || 0) * 0.5, 50, x + (x < 100 ? 2 : -2) + (p.capeX || 0), 8 - (p.capeY || 0)); ctx.lineTo(x + (x < 100 ? 8 : -8) + (p.capeX || 0), 10 - (p.capeY || 0)); ctx.quadraticCurveTo(x + (x < 100 ? 2 : -2), 50, x + (x < 100 ? 6 : -6), 92); ctx.fill(); }
      ctx.restore(); });
    // the shoulders and all they carry: turned, leant, crouched
    F.at(100, 96, tw, () => F.at(0, lean, 0, () => F.at(-100, -96, 0, () => {
      const over = !!p.swOver, ang = p.swA, sl = clamp(p.swL ?? 1, 0.15, 1);
      const drawSword = () => F.at(swx, swy, ang, () => sword(F, ctx, sl, !!o.crown, T), 1 + 0.3 * (p.swUp || 0)); // (round 23, lane king23: swUp, raised high over his head: nearer the eye)
      if (o.lamp && !o.lamp.high) lampIn(F, ctx, o.lamp, tw, lean, lhx, lhy); // (round 23, lane king23; the designer: "Layering is weird with hand": the lantern hangs under the claw that holds it, and under his head)
      if (!over && !o.noSword) drawSword();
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
      // the head: turned to look, thrown back (or bowed), the jaw dropping away from it (round 23, lane king23: skullHead)
      F.at(100, 80, (p.look || 0) * 0.8, () => F.at(0, -9 * head, 0, () => F.at(-100, -80, 0, () => {
        skullHead(F, ctx, jaw, o.glow ?? p.glow ?? 0.5, p.look || 0, HEAD, o.out);
        if (o.crownOn !== false) { F.shape(() => run(ctx, CROWN), () => lin(ctx, 60, 10, 140, 58, GOLD[0], GOLD[1]));
        F.shape(() => run(ctx, BAND), () => lin(ctx, 60, 50, 140, 68, GOLD_D[0], GOLD_D[1]), { seam: false });
        F.detail(() => { for (const [x, y, r] of [[78, 57, 4.2], [100, 60, 5.2], [122, 57, 4.2]]) { const g = ctx.createRadialGradient(x - 1, y - 1, 0.5, x, y, r * 1.2); g.addColorStop(0, SOUL[2]); g.addColorStop(0.45, SOUL[1]); g.addColorStop(1, SOUL[0]); ctx.fillStyle = g; circ(ctx, x, y, r); ctx.fill(); }
          gloss(ctx, 84, 30, 10, 4, -0.3, 0.3); }); }
      })));
      if (o.lamp && o.lamp.high) { lampIn(F, ctx, o.lamp, tw, lean, lhx, lhy); if (!twoHand) F.at(lhx, lhy, Math.atan2(lhy - lj.ey, lhx - lj.ex), () => claw(F, ctx, 0.3)); } // raised over his head: over him, and the claw holding it over its ring
      if (over) { if (!o.noSword) drawSword(); F.at(swx, swy - 4, ang, () => claw(F, ctx)); F.at(twoHand ? swx - 8 : lhx, twoHand ? swy + 8 : lhy, twoHand ? ang : Math.atan2(lhy - lj.ey, lhx - lj.ex), () => claw(F, ctx, 0.3)); }
    })));
  });
}

// where a point of the art lands in the room (the same sum as boss-king.js toRoom, with the drawing's own extras)
function roomPt(u, x, y, p, ox = 0, oy = 0) {
  const tw = (p.twist || 0) + Math.sin(p.walk || 0) * 0.07 * Math.min(1, p.mov || 0), c0 = Math.cos(tw), s0 = Math.sin(tw);
  const rx = 100 + (x - 100) * c0 - (y - 96) * s0, ry = 96 + (x - 100) * s0 + (y - 96) * c0;
  const lx = (rx - 100) * S, ly = (ry - 100 + (p.lean || 0)) * S, a = u.facing - Math.PI / 2 + (p.yaw || 0), c = Math.cos(a), s = Math.sin(a); // (round 23, lane king23: + yaw)
  return { x: u.x + ox + lx * c - ly * s, y: u.y + oy + lx * s + ly * c };
}

// (round 23, lane king23) The lantern is drawn inside his figure now (one outline with him): hanging, under his arms,
// claws and head, over the cape; raised over his head, over all of him. Its place swings on its spring in the room
// (boss-king.js pose); here it is carried into the drawing's frame. hip: its middle in the frame before the shoulders
// turn; rot: the turn that keeps it hanging straight on the screen; ls: its size in the art's units.
function lampPlace(u, k, p, w, ox, oy, sc) {
  const L = k.lamp, H = k.lampHand; if (!L || !H) return null;
  const [ux, uy] = up(), upk = clamp(p.up || 0, 0, 1), hgt = upk * 46, size = LAMP * (1 + 0.3 * upk);
  const x = L.x + ox + ux * hgt, y = L.y + oy + uy * hgt, A = u.facing - Math.PI / 2 + (p.yaw || 0), c = Math.cos(-A), s = Math.sin(-A);
  const dx = (x - u.x - ox) / sc, dy = (y - u.y - oy) / sc;
  const sw = Math.atan2(L.vy || 0, L.vx || 0), swing = clamp(Math.hypot(L.vx || 0, L.vy || 0) / 400, 0, 0.5);
  return { x, y, hip: { x: 100 + dx * c - dy * s, y: 100 + dx * s + dy * c }, rot: -A + (view.rot ? Math.PI / 2 : 0) - swing * Math.cos(sw) * 0.8, ls: size / sc, lit: 0.5 + 0.1 * (p.souls || 0) + 0.4 * upk, high: upk > 0.35, size };
}
function lampIn(F, ctx, m, tw, lean, hx, hy) {
  // from the hips' frame into the shoulders' (turned by tw about (100, 96), leant by lean)
  const c = Math.cos(-tw), s = Math.sin(-tw), rx = m.hip.x - 100, ry = m.hip.y - 96;
  const x = 100 + rx * c - ry * s, y = 96 + rx * s + ry * c - lean, rot = m.rot - tw;
  const tx = x + Math.sin(rot) * 19 * m.ls, ty = y - Math.cos(rot) * 19 * m.ls; // the ring on its top
  const chain = () => { ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo((hx + tx) / 2, (hy + ty) / 2 + 4, tx, ty); };
  F.line(chain, IRON[1], 3.2);
  F.detail(() => { ctx.save(); ctx.strokeStyle = '#ABA7B6'; ctx.lineWidth = 1.8; ctx.setLineDash([4, 3]); chain(); ctx.stroke(); ctx.restore(); });
  const o0 = F.ol; F.ol = o0 / m.ls; // (its outline as thick as his)
  F.at(x, y, rot, () => lantern(F, ctx, m.lit), m.ls);
  F.ol = o0;
}
function drawLampLight(ctx, u, k, p, w, m) { // its glow, and the sweep of light when it is swung round him
  if ((p.spin || 0) > 0.2) { const L = k.lamp, R = Math.hypot(L.x - u.x, L.y - u.y), a1 = Math.atan2(L.y - u.y, L.x - u.x);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) { ctx.strokeStyle = rgbaOf(SOUL[1], 0.22 * (1 - i / 6) * p.spin); ctx.lineWidth = 22 - i * 2; ctx.beginPath(); ctx.arc(u.x, u.y, R, a1 - (i + 1) * 0.22, a1 - i * 0.22); ctx.stroke(); }
    ctx.restore(); }
  glow(ctx, m.x, m.y, (40 + 10 * (p.souls || 0)) * (0.9 + 0.1 * Math.sin(w.time * 7)) * m.size, SOUL[1], 0.55 * m.lit);
}

export function drawKing(ctx, u, w) {
  const k = u.k; if (!k || !k.p) return;
  const p = k.p, T = w.time, [ux, uy] = up();
  const lift = p.lift || 0, hk = u.hitT > 0 ? u.hitT / 0.16 : 0;
  const ox = ux * lift * 0.9 + Math.cos(u.hitA || 0) * 5 * hk, oy = uy * lift * 0.9 + Math.sin(u.hitA || 0) * 5 * hk;
  u.shadowK = 1 - Math.min(0.4, lift / 200);
  const sc = S * (1 + lift / 320), lamp = lampPlace(u, k, p, w, ox, oy, sc);
  ctx.save(); ctx.translate(u.x + ox, u.y + oy); ctx.rotate(u.facing - Math.PI / 2 + (p.yaw || 0)); // (round 23, lane king23: + yaw, his body turned into a blow)
  ctx.scale(sc, sc); ctx.translate(-100, -100);
  body(ctx, { p, T, flash: flashing(u), wash: washOf(u, w), alpha: u.invulnT > 0.3 ? 0.88 : 1, crown: !!u.crown, awake: k.st !== 'asleep', glow: p.glow, lamp });
  ctx.restore();
  if (lamp) drawLampLight(ctx, u, k, p, w, lamp);
  // the blade's point: a glint as the lance's tell runs out (round 23, lane king23: no stuck sword, no slit)
  if (k.mv === 'lance' && k.st === 'tell') {
    const sl = clamp(p.swL ?? 1, 0.15, 1), tip = roomPt(u, p.swx + Math.cos(p.swA) * 100 * sl, p.swy + Math.sin(p.swA) * 100 * sl, p, ox, oy);
    const q = 1 - k.t / k.T; if (q > 0.7) { const g = Math.sin(k01((q - 0.7) / 0.3) * Math.PI); inked(ctx, () => star(ctx, tip.x, tip.y, 6 + 12 * g, 4, 0.25, T * 3), '#FFFFFF'); }
  }
  // (round 23, lane king23) the slam's sword, raised high: a glint runs to its point just before it comes down
  if ((k.mv === 'rows' || k.mv === 'lastCourt') && k.slamAt != null) { const tm = k.el - k.mvAt, g = (tm - (k.slamAt - 0.13 - 0.28)) / 0.28;
    if (g > 0 && g < 1) { const L = 100 * clamp(p.swL ?? 1, 0.15, 1) * (1 + 0.3 * (p.swUp || 0)), tip = roomPt(u, p.swx + Math.cos(p.swA) * L, p.swy + Math.sin(p.swA) * L, p, ox, oy), gg = Math.sin(g * Math.PI);
      inked(ctx, () => star(ctx, tip.x, tip.y, 6 + 13 * gg, 4, 0.25, T * 3), '#FFFFFF'); } }
  // the eyes' glow, the crown's soul-fire
  const gl = clamp(p.glow || 0, 0, 1);
  if (gl > 0.05) for (const [x, y] of KING_EYES) { const e = roomPt(u, x + (p.look || 0) * 5, y - 9 * (p.head || 0), p, ox, oy); glow(ctx, e.x, e.y, 10 + 10 * gl, SOUL[1], 0.35 * gl); }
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
// (round 23, lane king23; the designer: "The slash area should match the animation.") The cleave's smear: the path of
// his sword's point, drawn over exactly the cone that strikes, from the side the sword starts on, growing with the
// blade (the same timing as his pose: boss-king.js cuts) and trailing away behind it.
BFX.kingCut = {
  air(ctx, f, k) {
    const age = k * f.max, s = (age - 0) / f.len, h = f.arc / 2, from = f.a - f.dir * h, to = f.a + f.dir * h;
    const e = s >= 1 ? 1 : s <= 0 ? 0 : s * s * (3 - 2 * s), b = from - f.dir * f.back * (1 - Math.min(1, Math.max(0, s) * 3)) + (to + f.dir * f.over - from) * e;
    const P = clamp((b - from) / (to - from), 0, 1), T = Math.min(P, sm(k01((s - 0.3) / 1.4)));
    if (P - T < 0.01) return;
    const fade = 1 - sm(k01((s - 1.2) / 1.2));
    slashBand(ctx, f.x, f.y, f.r * 0.96, from + (to - from) * T, from + (to - from) * P, 40 * (0.6 + 0.4 * fade), '#EDE4CD', '#FFFFFF', true);
    if (s > 0.9) dustPuffs(ctx, f.x + Math.cos(to) * f.r * 0.8, f.y + Math.sin(to) * f.r * 0.8, 30, k01((s - 0.9) / 1.6), 7, 5);
  },
};
// The slam: the point of the sword hits the floor; a burst of cracks and grit and soul light where it went in.
BFX.kingSlam = {
  ground(ctx, f, k) { quake(ctx, f.x, f.y, 60, k, Math.round(f.x));
    ctx.save(); ctx.globalAlpha *= 1 - sm(k01((k - 0.5) / 0.5)); ctx.strokeStyle = 'rgba(43,34,48,0.75)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < 7; i++) { const a = f.a + (i / 7) * TAU + hash(i, 3), L = (22 + 18 * hash(i, 8)) * easeOut(k01(k / 0.15)); ctx.beginPath(); ctx.moveTo(f.x, f.y);
      ctx.lineTo(f.x + Math.cos(a + 0.2) * L * 0.5, f.y + Math.sin(a + 0.2) * L * 0.5); ctx.lineTo(f.x + Math.cos(a) * L, f.y + Math.sin(a) * L); ctx.stroke(); }
    ctx.restore(); },
  air(ctx, f, k) { if (k < 0.35) glow(ctx, f.x, f.y, 70, SOUL[1], 0.7 * (1 - k / 0.35));
    const e = easeOut(k01(k / 0.4)); if (k < 0.4) { ctx.save(); ctx.globalAlpha *= 1 - k / 0.4; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 7 * (1 - e) + 1.5; ctx.beginPath(); ctx.ellipse(f.x, f.y, 18 + 58 * e, (18 + 58 * e) * 0.8, 0, 0, TAU); ctx.stroke(); ctx.restore(); } // the shock of it, a ring going out
    dustPuffs(ctx, f.x, f.y, 34, k, 11, 5, '#C9BBA2'); },
};
// A crack of soul light splitting the floor: from the sword's point to the row's start (while the first hand waits),
// then along the row, reaching each spot as its hand comes up, and on to the large hand at the end.
BFX.kingRun = {
  ground(ctx, f, k) {
    const age = k * f.max; if (age < f.t1) return;
    const ca = Math.cos(f.a), sa = Math.sin(f.a), x1 = f.x + ca * f.d0, y1 = f.y + sa * f.d0, x2 = f.x + ca * f.d1, y2 = f.y + sa * f.d1;
    const L0 = Math.hypot(x1 - f.sx, y1 - f.sy), L1 = f.d1 - f.d0;
    const head = age < f.t2 ? L0 * (age - f.t1) / (f.t2 - f.t1) : L0 + Math.min(L1, (age - f.t2) / f.step);
    const fade = 1 - sm(k01((age - (f.max - 0.45)) / 0.45));
    const at = (d) => d <= L0 ? [f.sx + (x1 - f.sx) * d / Math.max(1, L0), f.sy + (y1 - f.sy) * d / Math.max(1, L0)] : [x1 + (x2 - x1) * (d - L0) / Math.max(1, L1), y1 + (y2 - y1) * (d - L0) / Math.max(1, L1)];
    // the crack: a jagged dark line, a little to each side of the way
    ctx.save(); ctx.globalAlpha *= fade; ctx.strokeStyle = 'rgba(43,34,48,0.7)'; ctx.lineWidth = 3.2; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath();
    for (let d = 0, i = 0; d <= head; d += 12, i++) { const [x, y] = at(Math.min(d, head)), j = (hash(i, f.seed || 3) - 0.5) * 9; ctx.lineTo(x - sa * j, y + ca * j); }
    ctx.stroke(); ctx.restore();
    // the soul light in it, brightest at the head
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let d = 0; d < head; d += 18) { const q = 1 - clamp((head - d) / 160, 0, 1); if (q <= 0) continue;
      const [x, y] = at(d), r = 14 + 6 * q, g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(159,228,255,${0.45 * q * fade})`); g.addColorStop(1, 'rgba(159,228,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
    ctx.restore();
  },
};
// (round 23, lane king23; the designer: "Don't love the hands. Should have large hands at the end"; the lead: from far
// away the small ones read as posts.) A skeletal hand coming up out of the floor, drawn like the small skeletons' claws
// (one outline, bone shading): mostly hand, little arm: a wide palm and four long jointed fingers spread open, a thumb;
// open: 0..1 how wide; curl: 0..1 the fingers clutching shut. In its own frame: the wrist at the floor (0, 0), up -y.
function boneHand(F, ctx, open, curl, seed) {
  const bone = () => lin(ctx, -10, -30, 10, 0, BONE[0], BONE[2]);
  F.shape(() => capsule(ctx, -3.4, 2, 3.1, -2.6, -9, 2.7), () => lin(ctx, -4, 0, 0, -9, BONE[1], BONE[2]));
  F.shape(() => capsule(ctx, 3.2, 2, 2.8, 2.6, -9, 2.5), () => lin(ctx, 0, 0, 4, -9, BONE[1], BONE[2]));
  F.shape(() => rrect(ctx, -8.5, -22, 17, 14, 5.5), bone); // the palm
  for (let i = 0; i < 4; i++) {
    const bx = -6.3 + i * 4.2, th = (i - 1.5) * (0.16 + 0.24 * open) + (hash(seed, i) - 0.5) * 0.12, l1 = i === 0 || i === 3 ? 7.5 : 9, l2 = i === 0 || i === 3 ? 6 : 7;
    const side = i < 2 ? -1 : 1, c1 = th + side * -0.5 * curl, c2 = c1 + side * -1.9 * curl; // clutching: each finger bends in over the palm
    const jx = bx + Math.sin(c1) * l1, jy = -21 - Math.cos(c1) * l1, tx = jx + Math.sin(c2) * l2, ty = jy - Math.cos(c2) * l2;
    F.shape(() => capsule(ctx, bx, -21, 2.2, jx, jy, 2), bone);
    F.shape(() => capsule(ctx, jx, jy, 2, tx, ty, 1.3), bone);
    F.detail(() => { ctx.fillStyle = 'rgba(185,164,122,0.9)'; ctx.beginPath(); ctx.arc(jx, jy, 1.2, 0, TAU); ctx.fill(); });
  }
  const ta = -1.0 - 0.3 * open + 1.3 * curl; // the thumb
  F.shape(() => capsule(ctx, -7.5, -13, 2.4, -7.5 + Math.sin(ta) * 7, -13 - Math.cos(ta) * 7, 1.6), bone);
  F.detail(() => { ctx.fillStyle = 'rgba(74,50,32,0.18)'; ctx.fillRect(2, -22, 6.5, 14); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ell(ctx, -3.5, -17, 3, 3.5); ctx.fill(); });
}
// a hand in the room: at (x, y), size sc, risen rise (0: under the floor, 1: up), clipped at the floor
function handAt(ctx, x, y, sc, rise, open, curl, seed, lean, alpha = 1) {
  if (rise <= 0.01) return;
  ctx.save(); ctx.globalAlpha *= alpha;
  upright(ctx, x, y + 3, () => {
    ctx.beginPath(); ctx.rect(-60 * sc, -80 * sc, 120 * sc, 80 * sc + 1); ctx.clip(); // only what is above the floor
    ctx.rotate(lean); ctx.translate(0, (1 - rise) * 36 * sc);
    figure(ctx, { ol: OL / sc }, (F) => F.at(0, 0, 0, () => boneHand(F, ctx, open, curl, seed), sc));
  });
  ctx.restore();
}
// The small hands: up through a crack in the floor, fingers spread, they clutch at whoever stood there and sink.
BFX.kingHand = {
  ground(ctx, f, k) { const a = 1 - sm(k01((k - 0.6) / 0.4)); shade(ctx, f.x, f.y + 2, 20, 11, 0.55 * a); if (k < 0.4) glow(ctx, f.x, f.y, 32, SOUL[1], 0.35 * (1 - k / 0.4)); },
  low(ctx, f, k) {
    const age = k * f.max, rise = age < 0.12 ? easeOut(age / 0.12) : 1 - sm(k01((age - 0.42) / 0.3)), curl = sm(k01((age - 0.14) / 0.12)) * 0.5, h = hash(f.seed, 3);
    handAt(ctx, f.x, f.y, 1.35, rise, 1 - 0.3 * curl, curl, f.seed, (h - 0.5) * 0.4);
    if (age < 0.3) dustPuffs(ctx, f.x, f.y + 3, 16, age / 0.3, f.seed, 3, '#C9BBA2');
  },
};
// The large hand at a row's end: it bursts up open as the crack reaches it, then snaps shut on whoever stands there and
// holds them (drawn over them while it holds), then sinks back into the floor.
BFX.kingBigHand = {
  ground(ctx, f, k) {
    const age = k * f.max, t = age - f.at; if (t < -0.05) return;
    const end = f.grab + f.hold - f.at, a = 1 - sm(k01((t - end - 0.2) / 0.4));
    shade(ctx, f.x, f.y + 4, 46, 24, 0.6 * a);
    if (t > 0 && t < 0.5) quake(ctx, f.x, f.y, 62, t / 0.5, f.seed);
    if (t < 0.35) glow(ctx, f.x, f.y, 70, SOUL[1], 0.5 * (1 - k01(t / 0.35)));
  },
  low(ctx, f, k) { const P = bigHand(f, k); if (P && !P.shut) handAt(ctx, f.x, f.y, 3.1, P.rise, P.open, P.curl, f.seed, P.lean); },
  air(ctx, f, k) { const P = bigHand(f, k); if (P && P.shut) handAt(ctx, f.x, f.y, 3.1, P.rise, P.open, P.curl, f.seed, P.lean);
    if (P && P.t < 0.3) dustPuffs(ctx, f.x, f.y + 4, 40, P.t / 0.3, f.seed, 6, '#C9BBA2'); },
};
function bigHand(f, k) {
  const age = k * f.max, t = age - f.at, g = f.grab - f.at, end = g + f.hold; if (t < 0) return null;
  const rise = t < g ? easeOut(k01(t / (g * 0.8))) : 1 - sm(k01((t - end) / 0.4));
  const curl = sm(k01((t - g + 0.02) / 0.08)), tremble = t > g && t < end ? Math.sin(age * 40) * 0.03 : Math.sin(age * 22) * 0.02 * (1 - curl);
  return { t, rise, open: 1 - 0.25 * curl, curl: curl * 0.62, lean: tremble + (hash(f.seed, 1) - 0.5) * 0.2, shut: t >= g - 0.02 };
}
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
// (round 23, lane king23; the designer on his fall: "Doesnt look great".) He falls in one short piece, like the other
// bosses (drawn as himself, darkening as he goes, then faded out): struck, he rears back and the lights in his skull
// gutter out; his soul leaves the skull as a wisp of blue fire; the lantern drops and goes out, the sword slips from his
// claw and clatters flat; he sinks to his knees, head bowed, and comes apart into a heap of bones under his cape, the
// crown rolling off; the heap darkens and fades.
const FALL = { rear: 0.22, kneel: 0.75, apart: 1.05, fade0: 2.1, fade1: 2.9 };
function fallPose(f, age) {
  const p = { ...(f.p || {}), mov: 0, walk: 0, capeX: 0, capeY: 0, yaw: 0, spin: 0, up: 0, swOver: 0 };
  const r = sm(k01(age / FALL.rear)) * (1 - sm(k01((age - FALL.rear) / 0.25))), kn = sm(k01((age - FALL.rear) / (FALL.kneel - FALL.rear)));
  const mix = (key, v, q) => { p[key] = (p[key] ?? 0) + (v - (p[key] ?? 0)) * q; };
  mix('lean', -12, r); mix('head', 0.5, r); mix('jaw', 0.9, r);
  mix('crouch', 1.15, kn); mix('lean', 14, kn); mix('head', -0.75, kn); mix('jaw', 0.35, kn); mix('twist', 0, kn);
  mix('swx', 160, kn); mix('swy', 142, kn); mix('lhx', 38, kn); mix('lhy', 140, kn); mix('look', 0, kn);
  p.glow = age < 0.35 ? (0.9 - age * 2.4) * (0.6 + 0.4 * Math.sin(age * 70)) : 0; // the lights gutter out
  return p;
}
const heapAt = (f, x, y) => { const ca = f.a - Math.PI / 2, c = Math.cos(ca), s = Math.sin(ca); return [f.x + x * c - y * s, f.y + x * s + y * c]; };
BFX.kingFall = {
  low(ctx, f, k, w) {
    const age = k * f.max, apart = sm(k01((age - FALL.kneel) / (FALL.apart - FALL.kneel))), gone = sm(k01((age - FALL.fade0) / (FALL.fade1 - FALL.fade0)));
    const dk = sm(k01((age - 0.55) / 0.7)), dark = deadWash([['#3A3441', 0.35 * dk]]).map(([c, v]) => [c, v * dk]), ca = f.a - Math.PI / 2, A = 1 - gone; // (darkening as he goes down, not at once)
    if (A <= 0.01) return;
    // the heap: the cape fallen flat, bones in a pile under the skull, the pauldrons, the crown rolled off
    if (apart > 0) {
      ctx.save(); ctx.globalAlpha *= A * apart;
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(ca); ctx.scale(S, S); ctx.translate(-100, -100);
      figure(ctx, { wash: dark, ol: OL / S }, (F) => {
        F.shape(() => capePath(ctx, { capeX: 0, capeY: -14, crouch: 1.4 }, 0, 0), () => lin(ctx, 20, 0, 180, 40, CAPE[0], CAPE[1]));
        for (let i = 0; i < 7; i++) { const b = hash(i, 4) * TAU, d = (8 + 26 * hash(i, 2)) * (0.5 + 0.5 * apart), x = 100 + Math.cos(b) * d * 1.3, y = 104 + Math.sin(b) * d * 0.8, r = hash(i, 9) * Math.PI;
          F.at(x, y, r, () => { F.shape(() => capsule(ctx, -16, 0, 5, 16, 0, 5), () => lin(ctx, -16, -5, 16, 5, BONE[0], BONE[2])); for (const e of [-1, 1]) F.shape(() => circ(ctx, e * 16, 0, 6.5), BONE[1]); }); }
        for (const sd of [-1, 1]) F.at(100 + sd * (40 + 12 * apart), 96 + 8 * apart, sd * 0.6 * apart, () => F.at(sd < 0 ? -45 : -155, -93, 0, () => F.shape(() => run(ctx, sd < 0 ? PAUL_L : PAUL_R), () => lin(ctx, 14, 64, 186, 122, IRON[0], IRON[1]))));
        F.at(100, 108 + 6 * apart, 0.35 * apart, () => F.at(-100, -92, 0, () => skullHead(F, ctx, 0.5, 0, 0, HEAD, true)), 0.9);
      });
      ctx.restore();
      // the crown, rolled off the skull
      const roll = easeOut(k01((age - FALL.kneel - 0.05) / 0.6)), [cx, cy] = heapAt(f, -10 - 44 * roll, 30 + 26 * roll);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(ca + 0.3 + roll * 4.2); ctx.scale(S * 0.8, S * 0.8); ctx.translate(-100, -40);
      figure(ctx, { wash: dark, ol: OL / (S * 0.8) }, (F) => { F.shape(() => run(ctx, CROWN), () => lin(ctx, 60, 10, 140, 58, GOLD[0], GOLD[1])); F.shape(() => run(ctx, BAND), () => lin(ctx, 60, 50, 140, 68, GOLD_D[0], GOLD_D[1]), { seam: false }); });
      ctx.restore();
      ctx.restore();
    }
    // himself: rearing back, then down on his knees; coming apart into the heap
    if (apart < 1 && f.p) {
      const p = fallPose(f, age), sc = S * (1 - 0.18 * apart);
      ctx.save(); ctx.globalAlpha *= 1 - apart; ctx.translate(f.x, f.y); ctx.rotate(ca); ctx.scale(sc, sc); ctx.translate(-100, -100);
      body(ctx, { p, T: 0, wash: dark, alpha: 1, crown: false, awake: false, glow: p.glow, out: age > 0.35, noSword: age > 0.28, crownOn: age < FALL.kneel + 0.05, flash: age < 0.07 }); // (struck: the killing blow's white flash, then the sword leaves his claw)
      ctx.restore();
    }
    // the sword: slips from his claw and falls flat with a clang
    if (f.sw && age > 0.28) { const q = easeOut(k01((age - 0.28) / 0.22)), x = f.sw.x + (f.sw2.x - f.sw.x) * q, y = f.sw.y + (f.sw2.y - f.sw.y) * q, a = f.sw.a + (f.sw2.a - f.sw.a) * q;
      ctx.save(); ctx.globalAlpha *= A; ctx.translate(x, y); ctx.rotate(a); ctx.scale(S, S); figure(ctx, { wash: dark, ol: OL / S }, (F) => sword(F, ctx, 1, false, 0)); ctx.restore();
      if (age > 0.5 && age < 1.1) dustPuffs(ctx, f.sw2.mx, f.sw2.my, 26, (age - 0.5) / 0.6, 9, 5, '#C9BBA2'); }
    // the lantern, dropped on its side, its light going out
    if (f.lamp) { const fall = easeOut(k01((age - 0.2) / 0.3)), lit = 1 - sm(k01((age - 0.2) / 1.0));
      ctx.save(); ctx.globalAlpha *= A; ctx.translate(f.lamp.x, f.lamp.y); ctx.rotate(Math.PI / 2 * fall); ctx.scale(S, S); figure(ctx, { wash: lit < 0.5 ? dark : [], ol: OL / S }, (F) => lantern(F, ctx, lit)); ctx.restore();
      if (lit > 0.01) glow(ctx, f.lamp.x, f.lamp.y, 60 * lit + 10, SOUL[1], 0.5 * lit); }
  },
  air(ctx, f, k) {
    const age = k * f.max;
    // his soul leaving the skull: a wisp of blue fire rising and thinning
    if (age > 0.25 && age < 1.35) { const q = (age - 0.25) / 1.1, [ux, uy] = up(), [hx, hy] = heapAt(f, 0, 14), x = hx + ux * 70 * easeOut(q) + Math.sin(q * 9) * 5, y = hy + uy * 70 * easeOut(q);
      ctx.save(); ctx.globalAlpha *= 1 - sm(k01((q - 0.5) / 0.5)); glow(ctx, x, y, 34, SOUL[1], 0.55);
      for (let i = 0; i < 3; i++) { const qq = k01(q - i * 0.08), xx = hx + ux * 70 * easeOut(qq) + Math.sin(qq * 9 + i) * 5, yy = hy + uy * 70 * easeOut(qq); upright(ctx, xx, yy, () => flame(ctx, 0, 0, (9 - 2.5 * i) * (1 - 0.4 * q), SOUL[1], SOUL[2])); } // a soul-fire like his crown's, in a little trail
      ctx.restore(); }
    if (age > FALL.kneel && age < FALL.kneel + 0.5) dustPuffs(ctx, f.x, f.y, 46, (age - FALL.kneel) / 0.5, 3, 5, '#C9BBA2');
  },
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
