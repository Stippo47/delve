// The game's own fighters caught mid-attack, as big pictures for the boards and thumbnails.
import { drawActor } from '../../js/render.js';
export function shoot(run, u, face, anim, t, S = 1800, r = 270) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), w = Object.create(run.world); c.width = c.height = 2 * S; w.battle = run.world.battle; w._dt = 1 / 60;
  const o = Object.assign(Object.create(Object.getPrototypeOf(u)), u, { x: 0, y: 0, id: 1, anim: anim ? { ...anim, t: 0 } : null, act: null, target: null, st: {}, hop: 0, squish: 0, spd: 0, _pose: null, _lastAnim: null, facing: face, hitT: 0, flashT: 0 }), k = r / (u.vr || u.r);
  for (let i = 0, n = anim ? Math.round(t * 60) : 1; i <= n; i++) { Object.defineProperty(w, 'time', { value: 5 + i / 60, configurable: true }); if (anim) o.anim.t = Math.min(i / 60, anim.dur - 0.001); g.clearRect(0, 0, 2 * S, 2 * S); g.imageSmoothingQuality = 'high'; drawActor(g, o, w, S, S, 2 * k, 2 * k); }
  const [d, h] = [document.createElement('canvas')].map((x) => { x.width = x.height = S; return [x, x.getContext('2d')]; })[0]; h.imageSmoothingQuality = 'high'; h.drawImage(c, 0, 0, S, S); return d; // (drawn double, then halved: clean edges)
}
