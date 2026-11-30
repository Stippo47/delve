// Round 20 (lane sound20): which things in staged fights make no sound, headless in Node.
//   node tools/sound20/coverage.mjs [ids...] [--seed 1] [--secs 90]
// Runs each scenario (scenarios/<id>.json, all by default), feeds the sound watcher once a frame (1/30 s) and lists
// every cue that turned into nothing (an fx, a telegraph, a word, a shot kind) and how each hit, death and shot
// sounded, so the gaps can be filled. Also: plays per second through the game's own caps, and the most voices at once.
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
globalThis.location = { search: '?x' };
globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..');
const imp = (f) => import(url.pathToFileURL(path.join(ROOT, f)));
const S = await imp('js/show.js');
const { setSeed } = await imp('js/util.js');
const { freshSave } = await imp('js/save.js');
const { listen, drain, watchRun, resetWatch } = await imp('js/sfx.js');
const { soundsFor, Gate, SOUNDS, MAX_VOICES } = await imp('js/audio.js');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const ids = args.filter((a, i) => !a.startsWith('--') && !(i && args[i - 1].startsWith('--')));
const list = ids.length ? ids : fs.readdirSync(path.join(ROOT, 'scenarios')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));
const seed = +opt('seed', 1), secs = +opt('secs', 90);
const save = freshSave(); save.cheat = true;
listen(true);
const silent = {}, heard = {}, totals = {};
const add = (m, k, n = 1) => { m[k] = (m[k] || 0) + n; };
const key = (ev) => {
  const a = ev.a || {};
  if (ev.name === 'fx') return `fx ${a.type}${a.kind ? '/' + a.kind : ''}${a.draw ? ' draw=' + a.draw : ''}`;
  if (ev.name === 'tele') return `tele ${a.type}${a.thud ? ' thud' : ''}`;
  if (ev.name === 'word') return `word "${a.s}"`;
  if (ev.name === 'shot') return `shot ${a.kind}${a.owner ? ' by ' + a.owner.kind : ''}`;
  if (ev.name === 'status') return `status ${ev.b}`;
  return ev.name;
};
let worst = { v: 0 }, busiest = { n: 0 };
for (const id of list) {
  const scn = JSON.parse(fs.readFileSync(path.join(ROOT, 'scenarios', id + '.json'), 'utf8')); scn.id = scn.id || id;
  setSeed(seed); resetWatch();
  const run = S.newShow(save, scn), gate = new Gate();
  let t = 0; const perSec = [];
  while (!run.summary && t < secs) {
    for (let k = 0; k < 2 && !run.summary; k++) S.updateShow(run, S.STEP);
    t += 1 / 30;
    watchRun({ ...run, phase: run.phase, world: run.world });
    const n = {};
    for (const ev of drain()) {
      const out = soundsFor(ev);
      if (!out.length) { add(silent, key(ev)); continue; }
      for (const [name, o] of out) {
        if (!SOUNDS[name]) { add(silent, 'UNKNOWN ' + name); continue; }
        add(heard, `${key(ev).split(' ').slice(0, 2).join(' ')} -> ${name}`);
        n[name] = (n[name] || 0) + 1; if (n[name] > 2) continue;
        const at = t + ((o && o.delay) || 0);
        if (!gate.allow(name, at)) continue;
        gate.voice({ prio: SOUNDS[name][2].prio || 1, start: at, end: at + SOUNDS[name][0] });
        add(totals, name); perSec[Math.floor(at)] = (perSec[Math.floor(at)] || 0) + 1;
      }
    }
    const v = gate.voices.filter((x) => x.end > t).length; if (v > worst.v) worst = { v, id, t: +t.toFixed(1) };
  }
  for (let s = 0; s < perSec.length; s++) if ((perSec[s] || 0) > busiest.n) busiest = { n: perSec[s], id, s };
}
const show = (m, n = 80) => Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `  ${String(v).padStart(6)}  ${k}`).join('\n');
console.log(`${list.length} scenarios, seed ${seed}, up to ${secs}s each`);
console.log('\nmade no sound:\n' + show(silent, 120));
console.log('\nwhat sounded as what:\n' + show(heard, 140));
console.log('\nplayed (after caps):\n' + show(totals, 100));
console.log(`\nmost voices at once ${worst.v}/${MAX_VOICES} (${worst.id} at ${worst.t}s); busiest second ${busiest.n} sounds (${busiest.id} at ${busiest.s}s)`);
