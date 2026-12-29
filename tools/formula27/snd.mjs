// Round 27 (lane formula27): the films' own big sounds ("try for better sound effects"), each laid together from several
// recordings with a low drop under it and a little room after it.   node tools/formula27/snd.mjs [folder of recordings]
// Recordings: all CC0 (docs/SOUNDS-CREDITS.md). Out: tools/formula27/snd/*.m4a, read by tools/sound20/film-audio.js.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import url from 'node:url';
const SRC = process.argv[2] || path.join(os.homedir(), 'Dev/delve-sound-src/dl'), OUT = path.join(path.dirname(url.fileURLToPath(import.meta.url)), 'snd'), SR = 44100;
const D = { i: 'k-impact-sounds/Audio/', r: 'k-rpg-audio/Audio/', h: 'o-100-CC0-SFX_0/', b: 'o-25-CC0-bang-sfx/', g: 'o-80-CC0-RPG-SFX_0/', c: 'o-80-CC0-creature-SFX_0/', v: 'o-sfx_100_v2/sfx100v2_', s: 'o-swishes/swishes/', p: 'o-rpg_sound_pack/RPG Sound Pack/' };
// A recording at a rate, cut and filtered, its loudest moment at 1.
function rec(name, { rate = 1, lp = 0, hp = 0, cut = 0, fade = 0.05 } = {}) {
  const f = path.join(SRC, D[name[0]] + name.slice(2)), af = [`aresample=${SR}`, `asetrate=${Math.round(SR * rate)}`, `aresample=${SR}`, 'silenceremove=start_periods=1:start_threshold=-45dB']; if (lp) af.push(`lowpass=f=${lp}`); if (hp) af.push(`highpass=f=${hp}`);
  const b = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', f, '-ac', '1', '-af', af.join(','), '-f', 'f32le', '-'], { maxBuffer: 1 << 28 }); let x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3)));
  if (cut) x = x.slice(0, Math.round(cut * SR)); const n = Math.min(x.length, Math.round(fade * SR)); for (let i = 0; i < n; i++) x[x.length - 1 - i] *= i / n; return norm(x);
}
const norm = (x, k = 1) => { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); return m ? x.map((v) => v * k / m) : x; };
// A low drop: a tone falling from f0 to f1 (Hz) over d seconds. Its first overtones are kept, so a phone still says it.
const drop = (f0, f1, d) => { const x = new Float32Array(Math.round(d * SR)); let a = 0; for (let i = 0; i < x.length; i++) { const u = i / x.length; a += 2 * Math.PI * (f1 + (f0 - f1) * Math.exp(-u * 6)) / SR; x[i] = Math.tanh(Math.sin(a) * 2.2) * Math.min(1, i / 60) * (1 - u) ** 2; } return x; };
// Air: noise through a band that slides from f0 to f1, up and away.
const air = (f0, f1, d, top = 0.6) => { const x = new Float32Array(Math.round(d * SR)); let lo = 0, bd = 0, seed = 7; for (let i = 0; i < x.length; i++) { const u = i / x.length, f = 2 * Math.sin(Math.PI * Math.min(0.2, f0 * (f1 / f0) ** u / SR)); seed = (seed * 16807) % 2147483647; const n = seed / 1073741823 - 1; lo += f * bd; const hi = n - lo - 0.5 * bd; bd += f * hi; x[i] = bd * (u < top ? (u / top) ** 2 : ((1 - u) / (1 - top)) ** 1.5); } return norm(x); };
function make(name, layers, { room = 0, tail = 0.4, drive = 1.3, peak = 0.9 } = {}) {
  const len = Math.max(...layers.map(([x, at]) => at * SR + x.length)) + tail * SR, y = new Float32Array(Math.ceil(len)); for (const [x, at, v] of layers) { const o = Math.round(at * SR); for (let i = 0; i < x.length; i++) y[o + i] += x[i] * v; }
  if (room) { const wet = new Float32Array(y.length); for (const [ms, k] of [[29.7, 0.72], [37.1, 0.7], [41.1, 0.68], [53.3, 0.66]]) { const n = Math.round(ms * SR / 1000), c = new Float32Array(y.length); let lp = 0; for (let i = 0; i < y.length; i++) { const b = i >= n ? c[i - n] : 0; lp += 0.45 * (b - lp); c[i] = y[i] + lp * k; if (i >= n) wet[i] += b * 0.25; } } for (let i = 0; i < y.length; i++) y[i] += wet[i] * room; }
  let z = norm(y).map((v) => Math.tanh(v * drive)); let e = z.length; while (e > 1 && Math.abs(z[e - 1]) < 0.002) e--; z = norm(z.slice(0, e), peak); const n = Math.min(e, 0.03 * SR); for (let i = 0; i < n; i++) z[e - 1 - i] *= i / n;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'f32le', '-ar', SR, '-ac', '1', '-i', '-', '-c:a', 'aac', '-b:a', '128k', path.join(OUT, name + '.m4a')], { input: Buffer.from(z.buffer) }); console.log(name, (e / SR).toFixed(2) + 's');
}
fs.mkdirSync(OUT, { recursive: true });
for (const k of [0, 1, 2]) {
  // a fighter goes down: the cut, the blow, the weight
  make('fall' + k, [[rec(`g:blade_0${k + 1}.ogg`), 0, 0.55], [rec(`i:impactPunch_heavy_00${k}.ogg`, { rate: 0.85 }), 0.015, 1], [rec(`h:slam_0${k + 1}.ogg`, { rate: 1.1, cut: 0.4, fade: 0.2 }), 0.02, 0.5], [drop(210, 52, 0.38), 0.01, 0.8]], { room: 0.25 });
  // ... and lands
  make('land' + k, [[rec(`i:impactSoft_heavy_00${k}.ogg`, { rate: 0.95 }), 0, 1], [rec(`i:impactPlank_medium_00${k}.ogg`, { rate: 0.7 }), 0.01, 0.4], [rec(`i:footstep_concrete_00${k}.ogg`, { rate: 0.7 }), 0.05, 0.4], [drop(150, 48, 0.2), 0, 0.6]], { room: 0.15 });
  // a blade that bites, a blow with weight: under the game's own
  make('cut' + k, [[rec(['r:knifeSlice.ogg', 'r:knifeSlice2.ogg', 'r:chop.ogg'][k]), 0, 0.8], [rec(`i:impactPunch_medium_00${k}.ogg`), 0.02, 0.8], [drop(240, 80, 0.13), 0.015, 0.5]], { tail: 0.05 });
  make('stamp' + k, [[rec(`i:impactWood_heavy_00${k}.ogg`, { rate: 0.9, cut: 0.18 }), 0, 0.7], [rec(`i:impactPunch_medium_00${k}.ogg`), 0, 0.9], [drop(260, 90, 0.1), 0, 0.5]], { tail: 0.03 });
}
// the last blow: a crack, a cannon, the drop, the thunder going away
make('last', [[rec('g:blade_02.ogg', { rate: 0.8 }), 0, 0.6], [rec('i:impactPlate_heavy_001.ogg', { rate: 0.75 }), 0, 0.6], [rec('b:cannon_01.ogg', { rate: 0.9 }), 0.01, 1], [rec('h:slam_02.ogg', { rate: 0.8 }), 0.02, 0.7], [drop(190, 34, 1), 0.01, 0.9], [rec('v:thunder_01.ogg', { rate: 0.9, lp: 1800, cut: 2.2, fade: 1.6 }), 0.08, 0.5]], { room: 0.5, drive: 1.6 });
// a panel swings: the halves meeting, the bar folding up, the screen opening, a tile moving on
make('sweep', [[air(260, 2600, 0.5, 0.75), 0, 1], [rec('s:swish-7.wav', { rate: 0.55 }), 0.12, 0.8]], { tail: 0.1 });
make('fold', [[air(2200, 420, 0.42, 0.35), 0, 0.8], [rec('s:swish-3.wav', { rate: 0.7 }), 0, 0.8], [rec('i:impactPlate_medium_000.ogg', { rate: 1.1 }), 0.4, 0.6], [drop(180, 70, 0.15), 0.4, 0.5]], { room: 0.2 });
// VS: two plates and a gong
make('vs', [[rec('i:impactPlate_heavy_003.ogg', { rate: 0.8 }), 0, 0.9], [rec('i:impactMetal_heavy_001.ogg', { rate: 0.85 }), 0.01, 0.55], [rec('i:impactPunch_heavy_003.ogg', { rate: 0.8 }), 0, 0.9], [drop(200, 44, 0.6), 0, 0.8], [rec('h:gong_01.ogg', { cut: 1.4, fade: 1 }), 0.02, 0.35]], { room: 0.4 });
make('tile', [[rec('i:impactWood_medium_001.ogg', { cut: 0.15 }), 0, 0.8], [rec('i:impactPlate_light_001.ogg'), 0, 0.4], [drop(230, 110, 0.08), 0, 0.4]], { tail: 0.04 });
make('crown', [[rec('p:inventory/metal-ringing.wav', { rate: 1.15, cut: 1.2, fade: 0.8 }), 0, 0.6], [rec('i:impactBell_heavy_001.ogg', { rate: 1.5 }), 0, 0.8], [rec('i:impactGlass_light_001.ogg', { rate: 1.2 }), 0.06, 0.4], [rec('i:impactPlate_light_002.ogg'), 0, 0.5]], { room: 0.5 });
