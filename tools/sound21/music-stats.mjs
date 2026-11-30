// (round 21, lane sound21) Rough numbers for a music track, since I can't listen: length, tempo guess (autocorrelation
// of the onset envelope), onsets per second (how busy/driving), how much is low end (<200 Hz share of energy, a proxy
// for drums and bass), and the loudest 20 s window (where the excerpt goes). node tools/sound21/music-stats.mjs files...
import { execFileSync } from 'node:child_process';
const SR = 8000, H = 80; // 10 ms hops
for (const f of process.argv.slice(2)) {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
  const x = new Float32Array(raw.buffer, raw.byteOffset, raw.length >> 2);
  const lowRaw = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', String(SR), '-af', 'lowpass=f=200,lowpass=f=200', '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
  const lo = new Float32Array(lowRaw.buffer, lowRaw.byteOffset, lowRaw.length >> 2);
  const N = Math.floor(x.length / H), e = new Float32Array(N); let tot = 0, totLo = 0;
  for (let i = 0; i < N; i++) { let s = 0; for (let j = 0; j < H; j++) { const v = x[i * H + j]; s += v * v; totLo += lo[i * H + j] ** 2; } e[i] = Math.log10(s + 1e-9); tot += s; }
  const od = new Float32Array(N); for (let i = 1; i < N; i++) od[i] = Math.max(0, e[i] - e[i - 1]);
  let best = 0, lag = 0; for (let L = 33; L <= 86; L++) { let s = 0; for (let i = 0; i + L < N; i++) s += od[i] * od[i + L]; if (s > best) { best = s; lag = L; } }
  const mean = od.reduce((a, b) => a + b, 0) / N; let on = 0; for (let i = 1; i < N - 1; i++) if (od[i] > mean * 4 && od[i] >= od[i - 1] && od[i] >= od[i + 1]) on++;
  let bw = 0, bi = 0, w = 2000; for (let i = 0; i + w <= N; i += 50) { let s = 0; for (let j = i; j < i + w; j += 5) s += e[j]; if (s > bw) { bw = s; bi = i; } }
  console.log(`${f.split(/[\/]/).pop().padEnd(40)} ${(x.length / SR).toFixed(0)}s  ~${(6000 / lag).toFixed(0)} bpm  ${(on / (N / 100)).toFixed(1)} onsets/s  low ${(100 * totLo / tot).toFixed(0)}%  loudest 20s from ${(bi / 100).toFixed(0)}s`);
}
