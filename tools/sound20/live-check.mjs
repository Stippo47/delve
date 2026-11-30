// Round 20 (lane sound20): the sound in the real game page (headless Edge), live: a tap unlocks it, a run makes the new
// sounds (and the crowd), the "Music tracks in fights" switch turns on and a fight then streams a music/ track.
//   node tools/sound20/live-check.mjs [--port 8989] [--secs 20]
// (tools/sound-smoke.mjs looks for a settings button the camp no longer has; this one puts the sound settings in a box.)
import { openEdge } from '../edge.mjs';
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const port = +opt('port', 8989), secs = +opt('secs', 20);
const edge = await openEdge({ flags: ['--headless=new', '--disable-gpu', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const page = await (await edge.browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })).newPage();
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(`http://localhost:${port}/`);
await page.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 60000 });
await page.mouse.click(200, 400);
await page.waitForFunction(async () => { const m = await import('./js/audio.js'); const e = m.audioEngine(); return e && e.loaded; }, null, { timeout: 30000, polling: 250 });
const info = await page.evaluate(async () => {
  const m = await import('./js/audio.js'); const e = m.audioEngine();
  const played = {}; const real = e.play.bind(e);
  e.play = (n, o, w, p) => { const ok = real(n, o, w, p); if (ok) played[n] = (played[n] || 0) + 1; return ok; };
  window.__played = played;
  // the settings: the switch, clicked
  const box = document.createElement('div'); box.id = 'sndtest'; box.innerHTML = m.soundSettingsHtml(); document.body.appendChild(box);
  const was = m.settings.tracks; box.querySelector('[data-snd="tracks"]').click();
  const bufs = Object.values(e.buffers);
  return { state: e.c.state, mem: bufs.reduce((a, l) => a + l.reduce((x, b) => x + b.length * 4, 0), 0), was, now: m.settings.tracks, credits: box.textContent.includes('Zhelanov') };
});
console.log(`unlocked: ${info.state}; ${(info.mem / 1e6).toFixed(1)} MB of effect buffers; tracks switch ${info.was} -> ${info.now}; credits shown ${info.credits}`);
await page.evaluate(() => { document.getElementById('sndtest').remove(); GAME.startRun({ theme: 'warren', party: ['paladin', 'archer', 'twinfang'] }); });
let bed = null;
for (let s = 0; s < secs; s++) {
  await page.waitForTimeout(1000);
  const b = await page.evaluate(async () => { const m = await import('./js/audio.js'); const e = m.audioEngine(); const c = e.bed && e.bed.cur; return c ? { name: c.name, t: +c.el.currentTime.toFixed(1), paused: c.el.paused } : null; });
  if (b) bed = b;
}
const after = await page.evaluate(async () => { const m = await import('./js/audio.js'); const e = m.audioEngine(); m.settings.tracks = false; return { played: window.__played, crowd: e.crowd ? +e.crowd.gain.value.toFixed(3) : null, crowdN: e.crowdN }; });
console.log('fight track:', bed ? `${bed.name} at ${bed.t}s${bed.paused ? ' (paused)' : ''}` : 'none seen');
console.log('crowd voice:', after.crowd != null ? `gain ${after.crowd}, ${after.crowdN} fighting` : 'none');
console.log('played:', Object.entries(after.played).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', '));
console.log(errors.length ? 'page errors:\n' + errors.join('\n') : 'no page errors');
await edge.close();
process.exit(errors.length ? 1 : 0);
