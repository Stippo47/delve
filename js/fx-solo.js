// Round 20 (lane solo20): the two looks the solo forms needed of their own (solo.js). Everything else a solo form shows is
// its friend form's own look, put on the hero (Guard's shield over his head, the Spirit Link thread, the wings, the
// bursts). It fills fx2.js's table, as fx-dash.js and fx-melee.js do; render.js imports it.
//   soloShaft: the light that would go to a friend comes down on the hero instead: a shaft from above onto it, in the
//              ability's colour (Mending Ray green, Encore and Valkyrie's Call gold), motes sliding down it, a soft pool
//              at its feet. Follows the hero.
//   soloGlow:  Light of Valhalla alone: a small, tighter glow under her (the friend glow is 140 across, this 62), shown
//              only while she has no friend in reach (solo.js sets u.kit.soloGlow).
import { TAU, clamp } from './util.js';
import { glowDisc, upVec, easeOut } from './fx.js';
import { DRAW2 } from './fx2.js';

const k01 = (x) => clamp(x, 0, 1);
const lit = (ctx, fn) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; fn(); ctx.restore(); };
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };

DRAW2.soloShaft = (ctx, f, w, layer) => {
  const u = f.unit; if (!u || u.dead || u.downed) { f.max = Math.min(f.max, f.t); return; }
  const fade = Math.min(k01(f.t / 0.15), k01((f.max - f.t) / 0.3)), col = f.col || '#FFE7A0', x = u.x, y = u.y - (u.hop || 0);
  if (layer === 'ground') { lit(ctx, () => glowDisc(ctx, u.x, u.y, (f.r || 22) * 1.8, col, 0.45 * fade)); return; }
  if (layer !== 'air') return;
  const [vx, vy] = upVec(), H = 150, W0 = (f.r || 22) * 0.55, W1 = (f.r || 22) * 1.15; // narrow at the top, wider where it falls on the hero
  const nx = -vy, ny = vx, tx = x + vx * H, ty = y + vy * H;
  lit(ctx, () => {
    const g = ctx.createLinearGradient(tx, ty, x, y);
    g.addColorStop(0, rgba(col, 0)); g.addColorStop(0.5, rgba(col, 0.26 * fade)); g.addColorStop(1, rgba(col, 0.55 * fade));
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(tx + nx * W0, ty + ny * W0); ctx.lineTo(x + nx * W1, y + ny * W1); ctx.lineTo(x - nx * W1, y - ny * W1); ctx.lineTo(tx - nx * W0, ty - ny * W0); ctx.closePath(); ctx.fill();
    // a brighter core down the middle
    const g2 = ctx.createLinearGradient(tx, ty, x, y); g2.addColorStop(0, rgba('#FFFFFF', 0)); g2.addColorStop(1, rgba('#FFFFFF', 0.4 * fade));
    ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(tx + nx * W0 * 0.3, ty + ny * W0 * 0.3); ctx.lineTo(x + nx * W1 * 0.35, y + ny * W1 * 0.35); ctx.lineTo(x - nx * W1 * 0.35, y - ny * W1 * 0.35); ctx.lineTo(tx - nx * W0 * 0.3, ty - ny * W0 * 0.3); ctx.closePath(); ctx.fill();
    // motes sliding down it
    for (let i = 0; i < 5; i++) { const ph = (f.t * 0.9 + i / 5) % 1, d = H * (1 - easeOut(ph)), side = Math.sin(i * 2.4 + f.t * 3) * W1 * 0.6 * (1 - d / H * 0.5);
      glowDisc(ctx, x + vx * d + nx * side, y + vy * d + ny * side, 7, col, 0.95 * fade * (1 - ph * 0.6)); }
  });
};

DRAW2.soloGlow = (ctx, f, w, layer) => {
  const u = f.unit; if (layer !== 'ground') return; if (!u || u.dead) { f.max = Math.min(f.max, f.t); return; }
  if (u.downed || !(u.kit && u.kit.soloGlow)) return;
  const p = 0.9 + 0.08 * Math.sin(f.t * 2.4);
  lit(ctx, () => { glowDisc(ctx, u.x, u.y, f.r * p, '#FFE7A0', 0.22); glowDisc(ctx, u.x, u.y, f.r * 0.5 * p, '#FFFBEA', 0.12); });
  // three small motes circling low round her feet: the light kept close
  for (let i = 0; i < 3; i++) { const a = f.t * 0.8 + i * TAU / 3; lit(ctx, () => glowDisc(ctx, u.x + Math.cos(a) * f.r * 0.7, u.y + Math.sin(a) * f.r * 0.45, 5, '#FFE7A0', 0.5)); }
};
