// (round 21, lane sound21) List the hits in a recording: onset time, peak dB, how far it rises over the 60 ms before
// (dB, "clean": over ~20 = an isolated hit), and how long until it falls 30 dB. node tools/sound21/onsets.mjs file...
import { execFileSync } from 'node:child_process';
const SR = 16000;
for (const f of process.argv.slice(2)) {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
  const x = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4), W = SR / 100; // 10 ms windows
  const rms = []; for (let i = 0; i + W <= x.length; i += W) { let s = 0; for (let j = 0; j < W; j++) s += x[i + j] ** 2; rms.push(10 * Math.log10(s / W + 1e-12)); }
  const top = Math.max(...rms), out = []; let last = -99;
  for (let i = 6; i < rms.length; i++) {
    const before = Math.max(...rms.slice(i - 6, i)), rise = rms[i] - before;
    if (rms[i] > top - 30 && rise > 9 && i - last > 8) {
      let pk = i; for (let k = i; k < Math.min(rms.length, i + 8); k++) if (rms[k] > rms[pk]) pk = k;
      let e = pk; while (e < rms.length - 1 && rms[e] > rms[pk] - 30) e++;
      out.push(`${(i / 100).toFixed(2)}s pk${(rms[pk] - top).toFixed(0)} rise${rise.toFixed(0)} len${((e - i) / 100).toFixed(2)}`); last = i;
    }
  }
  console.log(`${f.split(/[\/]/).pop()} ${(x.length / SR).toFixed(2)}s: ${out.join(' | ') || 'none'}`);
}
