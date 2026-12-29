// Round 20 (lane sound20): sound for the video films, made offline in the same headless Edge that films them.
// tools/show20/film.mjs --sound loads this in the page. Edge records no sound and the film is drawn a frame at a time,
// so the game's own sound engine (js/audio.js) is pointed at an OfflineAudioContext instead of the speakers: after
// every filmed frame, frame() hands it that frame (at the clip's own time, i / fps), exactly as the game does live.
// Then finish() lays a music bed under it, shaped by the film's beats, and renders the whole clip to a WAV:
//   - the title card: the bed muffled and low; a tock on each of 3, 2, 1 and a clash of blades as the fight starts
//   - the fight: the bed full
//   - the slow last second: the bed muffled and lower, a riser that peaks on the killing blow; effects play lower
//   - the killing blow: the bed cut, a deep impact
//   - the replay: a rewind, then the bed back two semitones higher (the lift), the blow again (a lighter impact)
//   - the crown: the bed cut, a victory sting (film.mjs --sting: another, e.g. the defeat one for a fallen hero), a sparkle
// Every sound played is logged with its time (plays) beside the beats (marks), for the film's .sound.json.
import { Engine, settings } from '../../js/audio.js';
import { drain } from '../../js/sfx.js';
import { view } from '../../js/render.js';
import { VIDEO } from '../../js/video.js';
import { CLR, FLY } from '../../js/video-clear.js'; // (round 27, lane formula27)
import { WIN_AT } from '../../js/video-duel.js';
const OWN = ['fall0', 'fall1', 'fall2', 'land0', 'land1', 'land2', 'cut0', 'cut1', 'cut2', 'stamp0', 'stamp1', 'stamp2', 'last', 'sweep', 'fold', 'vs', 'tile', 'crown']; // the formula's own (tools/formula27/snd.mjs)

const CARD_T = 3.4; // js/video.js: the title card; 3, 2, 1 at 1.4 s and every two thirds of a second after
let S = null;

async function track(c, name) {
  if (!name || name === 'none' || name === 'game') return null;
  const r = await fetch(`music/${name}.m4a`); if (!r.ok) throw new Error('no music/' + name + '.m4a');
  return c.decodeAudioData(await r.arrayBuffer());
}
// o = { secs (longest the clip can be), fps, music (a music/ name, 'game' for the game's own, 'none'), sting, card, musicVol }
export async function begin(o) {
  const sr = 44100, c = new OfflineAudioContext(2, Math.ceil(o.secs * sr), sr);
  Object.assign(settings, { master: 0.8, sfx: 0.8, music: o.music === 'game' ? 0.5 : 0, mute: false });
  const eng = new Engine(c); await eng.ready;
  const plays = [], real = eng.play.bind(eng), skip = o.music === 'game' ? new Set() : new Set(['won', 'lost', 'clear', 'floor', 'retreated', 'room']);
  eng.play = (name, op, when, project) => { if (skip.has(name)) return false; const ok = real(name, op, when, project); if (ok) { const at = when + ((op && op.delay) || 0); plays.push([+at.toFixed(3), name]); if (o.duel && /^(hit_|strike|stab|slash|crit)/.test(name) && at - (S.cutT ?? -9) > 0.1) { S.cutT = at; S.cues.push([at, 'cut' + S.cutN++ % 3, name === 'crit' ? 0.42 : 0.24, S.eng.rateMul]); } } return ok; }; // (duel: a blade with weight under each hit)
  S = { c, eng, o, fps: o.fps, i: 0, pass: 1, marks: {}, plays, bed: await track(c, o.music), sting: await track(c, o.sting), cutN: 0 };
  if (o.duel) for (const n of OWN) eng.buffers[n] = [await c.decodeAudioData(await (await fetch(`tools/formula27/snd/${n}.m4a`)).arrayBuffer())];
  drain();
  window.FILMSND = { frame, restart, finish, cue, idle, stingNow }; S.fights = []; S.cues = []; // (round 27, lane formula27: cue, idle, fights)
  return { ok: true, bed: !!S.bed, sting: !!S.sting };
}
// where a sound is on screen: left/right, and quieter off screen (as main.js hearAt)
function project(x, y) {
  const m = view.m; if (!view.cw) return null;
  const sx = m[0] * x + m[2] * y + m[4], sy = m[1] * x + m[3] * y + m[5];
  const off = Math.max(0, Math.abs(sx - view.cw / 2) - view.cw / 2, Math.abs(sy - view.ch / 2) - view.ch / 2);
  return { pan: Math.max(-1, Math.min(1, (sx / view.cw) * 2 - 1)) * 0.5, gain: Math.max(0.3, 1 - off / 400) };
}
// Round 27 (lane formula27): films in the formula (js/video-duel.js, begin({ duel: true })): one or several battles, with
// bracket screens between. idle() is a frame with no fight in it; cue() a sound of the screen's own, now (or in `at` s).
function idle() { drain(); S.i++; }
function cue(name, vol = 1, rate = 1, at = 0) { S.cues.push([S.i / S.fps + at, name, vol, rate]); }
function duelFrame(t, run) {
  const s = run.show; let F = S.fights.at(-1);
  if (!F || F.s !== s) S.fights.push(F = { s, t0: t });
  const slow = !!VIDEO.slow && run.phase === 'fight' && s.steps >= VIDEO.slow - 50;
  if (slow && F.slow == null) F.slow = t;
  if (run.phase !== 'fight' && F.blow == null) F.blow = t;
  for (const f of CLR.falls || []) { // each death as it is drawn: the blow, then the body landing
    if (!f.heard) { f.heard = 1; if (!f.solo) S.cues.push([t, 'fall' + f.n % 3, 0.75, 0.94 + (f.n % 4) * 0.05]); }
    if (f.heard === 1 && !f.up && CLR.t - f.t >= FLY) { f.heard = 2; S.cues.push([t, 'land' + f.n % 3, f.solo ? 0.85 : 0.5, f.solo ? 0.8 : 1]); }
  }
  S.eng.rateMul = slow || (F.blow != null && t - F.blow < 0.8) ? 0.72 : 1;
  S.eng.frame({ state: 'run', run, speed: 1, quiet: false, project }, t, 1 / S.fps);
  S.i++;
}
function duelSounds(end) {
  for (const [t, n, v, r] of S.cues) voice(n, t, v, r);
  S.fights.forEach((F, i) => {
    const t = F.t0, last = i === S.fights.length - 1, blow = F.blow ?? end, slow = F.slow ?? blow, out = last ? end : S.fights[i + 1].t0;
    voice('sweep', t, 0.6); voice('vs', t + 0.5, 0.95); // the halves, the VS
    voice('fold', t + 2.12, 0.6); // into the bar
    if (blow - slow > 0.8) voice('riser', blow - 2, 0.4);
    voice('last', blow, 1.25);
    const W = blow + WIN_AT; voice('sweep', W - 0.12, 0.6); // the winner's screen: it opens, the letters land, the crown
    for (let k = 0; k < 5; k++) voice('stamp' + k % 3, W + 0.68 + k * 0.045, 0.3, 1 + k * 0.04); for (let k = 0; k < 4; k++) voice('stamp' + (k + 1) % 3, W + 0.98 + k * 0.06, 0.55, 0.85 + k * 0.05);
    voice('crown', W + 1.2, 0.5); voice('sparkle', W + 1.3, 0.5);
    if (S.bed) bedPart(t, blow, { offset: (i * 31) % Math.max(1, S.bed.duration - 40), muffle: slow < blow ? [[slow, blow, 600, 0.55]] : null });
    if (S.bed && !last) bedPart(blow + WIN_AT, out, { offset: (i * 31 + 20) % Math.max(1, S.bed.duration - 40), vol: 0.6, lift: true });
  });
}
// after each filmed frame
function frame() {
  if (S.o.duel) return duelFrame(S.i / S.fps, window.GAME.run); // (round 27, lane formula27)
  const t = S.i / S.fps, run = window.GAME.run, s = run.show;
  const slow = VIDEO.replay ? run.phase === 'fight' : !!VIDEO.slow && s.steps >= VIDEO.slow - 70 && s.steps < VIDEO.slow + 20;
  if (slow && S.marks['slow' + S.pass] == null) S.marks['slow' + S.pass] = t;
  if (run.phase !== 'fight' && S.marks['blow' + S.pass] == null) S.marks['blow' + S.pass] = t;
  S.eng.rateMul = slow && run.phase === 'fight' ? 0.82 : 1; // (half speed: the effects a little lower and slower, as if slowed)
  S.eng.frame({ state: 'run', run, speed: 1, quiet: false, project }, t, 1 / S.fps);
  S.i++;
}
function stingNow() { S.stingAt = S.i / S.fps; }
// the replay: the fight built again and stepped (unheard) to just before the blow
function restart() { drain(); S.pass = 2; S.marks.replay = S.i / S.fps; }

function voice(name, t, vol = 1, rate = 1) {
  const b = S.eng.buffers[name]; if (!b) return;
  const src = S.c.createBufferSource(); src.buffer = b[0]; src.playbackRate.value = rate;
  const g = S.c.createGain(); g.gain.value = vol; src.connect(g).connect(S.eng.sfxBus); src.start(Math.max(0, t));
  S.plays.push([+t.toFixed(3), name]);
}
// The bed: one source per stretch (the fight, the replay), each with its own gain and filters; cut where the beats say.
function bedPart(from, to, { offset = 0, rate = 1, vol = 1, muffle = null, lift = false } = {}) {
  const c = S.c, src = c.createBufferSource(); src.buffer = S.bed; src.loop = true; src.playbackRate.value = rate;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 18000;
  const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 20;
  const g = c.createGain(); g.gain.setValueAtTime(0, 0);
  src.connect(hp).connect(lp).connect(g).connect(S.eng.duck); // (the game's stingers dip it, as they dip the game's music)
  const V = (S.o.musicVol ?? 0.13 /* (round 23, lane fixes23: 6 dB down) */) * vol;
  g.gain.setValueAtTime(0.0001, from); g.gain.linearRampToValueAtTime(V, from + (lift ? 0.35 : 0.05));
  if (lift) { hp.frequency.setValueAtTime(900, from); hp.frequency.exponentialRampToValueAtTime(20, from + 1.2); }
  if (muffle) for (const [a, b, f, v] of muffle) { // [from, to, lowpass Hz, volume share]: eased in and out
    lp.frequency.setValueAtTime(18000, a); lp.frequency.exponentialRampToValueAtTime(f, a + 0.35);
    g.gain.setValueAtTime(V, a); g.gain.linearRampToValueAtTime(V * v, a + 0.35);
    if (b < to) { lp.frequency.setValueAtTime(f, b); lp.frequency.exponentialRampToValueAtTime(18000, b + 0.3); g.gain.setValueAtTime(V * v, b); g.gain.linearRampToValueAtTime(V, b + 0.3); }
  }
  g.gain.cancelAndHoldAtTime(to); // (the cut starts where the ramps left it)
  g.gain.linearRampToValueAtTime(0, to + 0.07);
  src.start(from, offset); src.stop(to + 0.2);
}
export async function finish() {
  const M = S.o.duel ? { fights: S.fights.map(({ t0, slow, blow }) => ({ t0, slow, blow })) } : S.marks, end = S.i / S.fps, card = !!S.o.card;
  const fightStart = card ? CARD_T : 0, blow1 = M.blow1 ?? end, slow1 = M.slow1 ?? blow1;
  const duel = !!S.o.duel; if (duel) duelSounds(end); else { // (round 27, lane formula27)
  if (card) { [1.4, 1.4 + 2 / 3, 1.4 + 4 / 3].forEach((t, k) => voice('count', t, 0.8, k === 2 ? 1.12 : 1)); voice('go', CARD_T - 0.05, 0.9); }
  // the riser into the killing blow (it ends on it), then the impact
  if (blow1 - slow1 > 0.8) voice('riser', blow1 - 2.0, 0.45);
  voice('impact', blow1, 1);
  const crownAt = M.replay != null ? (M.blow2 ?? end) : blow1;
  if (M.replay != null) { voice('rewind', M.replay, 0.9); voice('impact', crownAt, 0.6); }
  voice('sparkle', crownAt + 0.9, 0.8);
  if (S.bed) {
    bedPart(0, blow1, { muffle: [...(card ? [[0, fightStart, 900, 0.45]] : []), [slow1, blow1, 700, 0.6]] });
    if (M.replay != null) bedPart(M.replay + 0.15, crownAt, { offset: Math.max(0, blow1 - 6), rate: Math.pow(2, 2 / 12), vol: 1.05, lift: true });
  }
  }
  if (S.sting) {
    const c = S.c, src = c.createBufferSource(), g = c.createGain(); src.buffer = S.sting;
    const V = (S.o.musicVol ?? 0.13 /* (round 23, lane fixes23: 6 dB down) */) * (S.o.stingVol ?? 1.5), at = duel ? S.stingAt ?? (S.fights.at(-1).blow ?? end) + WIN_AT + 0.1 : crownAt + 0.35;
    g.gain.setValueAtTime(V, at); g.gain.setValueAtTime(V, Math.max(at, end - 0.6)); g.gain.linearRampToValueAtTime(0, end);
    src.connect(g).connect(S.eng.sfxBus); src.start(at); S.plays.push([+at.toFixed(3), 'sting:' + S.o.sting]);
  }
  const buf = await S.c.startRendering();
  const n = Math.min(buf.length, Math.ceil(end * buf.sampleRate)), out = new DataView(new ArrayBuffer(44 + n * 4)), ch = [buf.getChannelData(0), buf.getChannelData(1)];
  const str = (p, s) => { for (let i = 0; i < s.length; i++) out.setUint8(p + i, s.charCodeAt(i)); };
  str(0, 'RIFF'); out.setUint32(4, 36 + n * 4, true); str(8, 'WAVE'); str(12, 'fmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true);
  out.setUint16(22, 2, true); out.setUint32(24, buf.sampleRate, true); out.setUint32(28, buf.sampleRate * 4, true); out.setUint16(32, 4, true); out.setUint16(34, 16, true);
  str(36, 'data'); out.setUint32(40, n * 4, true);
  let peak = 0;
  for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) { const v = Math.max(-1, Math.min(1, ch[k][i])); peak = Math.max(peak, Math.abs(v)); out.setInt16(44 + i * 4 + k * 2, v * 32767, true); }
  const bytes = new Uint8Array(out.buffer); let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  const played = {}; for (const [, nm] of S.plays) played[nm] = (played[nm] || 0) + 1;
  return { wav: btoa(bin), peak, marks: M, end, plays: S.plays, played };
}
