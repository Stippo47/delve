// Round 21 (lane sound21): recorded sounds in place of the made-up ones.
// The designer: "Sound have that ai sound design vibe to it". Every physical sound (blows by material, swings, shots,
// spells by element, deaths, shields, boulders, boss moves, the crowd, loot, the camp's buttons) is now a CC0 recording
// (docs/SOUNDS-CREDITS.md), cut, layered and levelled by tools/sound21/build.mjs into sfx/<name>.m4a: one small mono
// file per sound holding its takes (3-5 for the common ones). js/sfx21-list.js says where each take starts.
// Loading: once, when sound unlocks, decoded at 32 kHz, each take cut out and levelled to the sound's own lvl, so the
// round-20 mix (caps, groups, priorities, ducking) works on them unchanged. Sounds with no recording, or a file that
// fails to load, fall back to the made-up recipe. `?sfx=synth` keeps every sound made-up (the old sounds, for A/B).
import { SFX21 } from './sfx21-list.js';
import { TRIM21 } from './sfx21-trim.js'; // each recording's level against the old mix (tools/sound21/trim.mjs)

const RATE = 32000;
export function sfxMode() {
  try { const q = new URLSearchParams(location.search).get('sfx'); if (q) return q; } catch (e) { /* not in a page */ }
  return (typeof window !== 'undefined' && window.DELVE_SFX) || 'rec';
}
export const RECORDED = Object.keys(SFX21);

// eng: the Engine (js/audio.js); lvlOf(name): the peak a sound is normalised to. Fills eng.buffers[name] with the takes.
// Returns the names that loaded.
export async function loadRecorded(eng, lvlOf) {
  if (sfxMode() === 'synth' || typeof fetch === 'undefined') return [];
  const OAC = typeof OfflineAudioContext !== 'undefined' ? OfflineAudioContext : (typeof webkitOfflineAudioContext !== 'undefined' ? webkitOfflineAudioContext : null); // eslint-disable-line no-undef
  let dec = null; try { dec = OAC ? new OAC(1, 1, RATE) : null; } catch (e) { dec = null; }
  const decode = (ab) => new Promise((ok, no) => { const c = dec || eng.c; const p = c.decodeAudioData(ab, ok, no); if (p && p.then) p.then(ok, no); });
  const done = [];
  const one = async (name) => {
    try {
      const r = await fetch(new URL(`../sfx/${name}.m4a`, import.meta.url)); if (!r.ok) return; // (next to js/, wherever the page is)
      const b = await decode(await r.arrayBuffer()), x = b.getChannelData(0), sr = b.sampleRate, lvl = Math.min(Math.max(0.7, lvlOf(name)), lvlOf(name) * (TRIM21[name] || 1)); // (never past 0.7, or its own lvl if that's higher)
      const out = [];
      for (const [st, len] of SFX21[name]) {
        let a = Math.max(0, Math.floor((st - 0.02) * sr)); const e = Math.min(x.length, Math.ceil((st + len + 0.03) * sr));
        let pk = 0; for (let i = a; i < e; i++) pk = Math.max(pk, Math.abs(x[i]));
        if (pk <= 0) continue;
        while (a < e && Math.abs(x[a]) < pk * 0.02) a++;              // start on the onset (the codec's padding is silence)
        a = Math.max(0, a - Math.round(sr * 0.002));
        const n = e - a, buf = eng.c.createBuffer(1, n, sr), y = buf.getChannelData(0), g = lvl / pk;
        for (let i = 0; i < n; i++) y[i] = x[a + i] * g;
        for (let i = 0; i < Math.min(n, 96); i++) y[n - 1 - i] *= i / 96;   // no click at the end
        out.push(buf);
      }
      if (out.length) { eng.buffers[name] = out; done.push(name); }
    } catch (e) { /* keep the made-up one */ }
  };
  for (let i = 0; i < RECORDED.length; i += 8) await Promise.all(RECORDED.slice(i, i + 8).map(one));
  return done;
}

// Round-robin: a random take, but never the one that played last for that sound.
export function pickTake(eng, name, n) {
  const last = (eng.lastTake || (eng.lastTake = {}))[name];
  let k = Math.floor(Math.random() * n);
  if (n > 1 && k === last) k = (k + 1 + Math.floor(Math.random() * (n - 1))) % n;
  eng.lastTake[name] = k; return k;
}
