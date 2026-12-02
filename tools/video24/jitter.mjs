// Round 24 (lane video24): how much the video camera shakes, from tools/video24/stills.mjs --trace files.
//   node tools/video24/jitter.mjs a.json [b.json ...] [--from 3]   (seconds; skips the opening)
// Per frame: where a fixed point of the room lands on screen (px) and the scale. Reports the camera's speed, its
// acceleration (the second difference: smooth moves have little, a twitchy follow a lot), how often it turns back on
// itself (a reversal of direction while moving under 1.5 px a frame: the small jitter), and the same for the zoom.
import fs from 'node:fs';
const args = process.argv.slice(2), from = args.includes('--from') ? +args[args.indexOf('--from') + 1] : 3;
for (const f of args.filter((a, i) => a.endsWith('.json'))) {
  const r = JSON.parse(fs.readFileSync(f, 'utf8')).filter((_, i) => i >= from * 30).filter((q) => q.ph === 'fight');
  const pos = r.map((q) => [q.m[4], q.m[5]]), lz = r.map((q) => Math.log(Math.hypot(q.m[0], q.m[1])));
  let acc = 0, accMax = 0, rev = 0, speed = 0, zacc = 0, zrev = 0;
  for (let i = 2; i < r.length; i++) {
    for (const k of [0, 1]) {
      const v1 = pos[i - 1][k] - pos[i - 2][k], v2 = pos[i][k] - pos[i - 1][k], a = Math.abs(v2 - v1);
      acc += a; accMax = Math.max(accMax, a); speed += Math.abs(v2) / 2;
      if (Math.sign(v1) * Math.sign(v2) < 0 && Math.abs(v1) > 0.02 && Math.abs(v2) > 0.02 && Math.abs(v1) < 1.5 && Math.abs(v2) < 1.5) rev++;
    }
    const z1 = lz[i - 1] - lz[i - 2], z2 = lz[i] - lz[i - 1]; zacc += Math.abs(z2 - z1) * 1000;
    if (Math.sign(z1) * Math.sign(z2) < 0 && Math.abs(z1) > 1e-4 && Math.abs(z2) > 1e-4) zrev++;
  }
  const n = Math.max(1, r.length - 2), secs = r.length / 30;
  console.log(`${f.split(/[\/]/).pop()}: ${secs.toFixed(1)} s of fight; speed ${(speed / n).toFixed(2)} px/frame; accel mean ${(acc / n / 2).toFixed(3)} max ${accMax.toFixed(2)} px/frame²; small reversals ${rev} (${(rev / secs).toFixed(2)}/s); zoom accel ${(zacc / n).toFixed(3)}‰, zoom reversals ${zrev} (${(zrev / secs).toFixed(2)}/s)`);
}
