// (round 21, lane sound21) Level the recordings against the round-20 mix: each recorded sound's loudness (rms of its
// first take on the board) is brought to the made-up sound's, 1 dB under, within -6..+7 dB. Writes js/sfx21-trim.js.
// node tools/sound-render.mjs docs/clips/sound21/board/synth.wav --board --q sfx=synth > .../synth.txt (and rec.txt without
// the switch; the rec board must be rendered with js/sfx21-trim.js emptied first), then node tools/sound21/trim.mjs synth.txt rec.txt
import fs from 'node:fs';
const read = (f) => Object.fromEntries(fs.readFileSync(f, 'utf8').split('\n').map((l) => l.trim().split(/\s+/)).filter((p) => p[2] === 'rms' || p[3] === 'rms').map((p) => [p[1], +p[p.indexOf('rms') + 1]]));
const [a, b] = process.argv.slice(2).map(read);
const { SFX21 } = await import('../../js/sfx21-list.js');
const T = {};
for (const n of Object.keys(SFX21)) if (a[n] != null && b[n] != null) { const db = Math.max(-6, Math.min(7, a[n] - 1 - b[n])); T[n] = +Math.pow(10, db / 20).toFixed(2); }
fs.writeFileSync('js/sfx21-trim.js', `// Round 21 (lane sound21): made by tools/sound21/trim.mjs. A level for each recorded sound, so it sits in the mix where
// the made-up one did (round 20's caps and ducking were tuned on those): its loudness matched, 1 dB under.
export const TRIM21 = ${JSON.stringify(T).replace(/,"/g, ', "')};\n`);
console.log(Object.entries(T).map(([k, v]) => `${k} ${v}`).join(', '));
