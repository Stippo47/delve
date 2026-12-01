// Round 23 (lane fixes23; the designer: "Ogre shadow too big"). One rule for every body drawn from art: its round
// shadow (render.js shadowSize, vr x 1.75) is never more than FIT times the body's own size, the body's area in its rest
// pose taken as a circle. The ogre's shadow was 1.5 times its body; the heroes' run 1.0 to 1.36 (median 1.2), so the
// big-headed foes whose drawn body is smaller than their vr (the ogre, skeletons, slimes, bandit brutes, totems...) come
// down to the heroes' size of shadow, and a body already under FIT keeps its shadow exactly.
// tools/fixes23/shadow-probe.mjs prints the table. ?shadowfit=0 (or localStorage delve.shadowfit = '0'): as before.
// Measured once per art (one small offscreen drawing and a pixel count), then a number per art.
import { readFlag } from './util.js';
import { getRig, drawRig } from './parts.js';

export const SHADOW_FIT = readFlag('shadowfit', 'delve.shadowfit');
const FIT = 1.3, PX = 160;
const fits = new Map(); // art url + headR -> factor (0..1] on the shadow's radius
// The factor for this unit's shadow (1 = as before; 1 until its art has been measured).
export function shadowFit(u, hr) {
  if (!SHADOW_FIT || !u.def.art) return 1;
  const d = u.def; if (d._shFit !== undefined && d._shHr === hr) return d._shFit; // (kept on the def: no lookup a frame)
  const key = d.art + '|' + hr; let f = fits.get(key);
  if (f === undefined) { const r = bodyR(d.art); if (r == null) return 1; f = Math.min(1, FIT * r / (1.75 * hr)); fits.set(key, f); }
  d._shFit = f; d._shHr = hr; return f;
}
// The body's area as an equal circle's radius, in the art's own units (its head's radius is headR in them).
function bodyR(url) {
  const set = getRig(url, PX, 220); if (!set) return null; // (a small raster of its own: PX across the 220-unit box)
  const n = PX * 1.5, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); if (!g) return null;
  const s = PX / 220; g.translate(n / 2, n / 2); g.scale(s, s); g.translate(-100, -100); drawRig(g, set, {}, {});
  let a = 0; try { const d = g.getImageData(0, 0, n, n).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) a++; } catch { return null; }
  return Math.sqrt(a / Math.PI) / s;
}
