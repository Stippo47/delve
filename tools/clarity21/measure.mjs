// Round 21 (lane clarity21): what is on screen in a staged fight, counted once a second of fight time.
//   node tools/clarity21/measure.mjs <scenario id> --seed N [--port 8993] [--q "hpdark=0"] [--secs 25]
// Counts: units standing per side, the health bars and full side rings drawn over/under them, enemies showing a warning
// mark ("!"), effect marks alive by kind (fxkit), particles, bodies on the floor, and the screen share (at 1080x1920) the
// bars alone cover. Reads the page's own state, so it measures what the code draws, not a guess from pictures.
import { openEdge } from '../edge.mjs';
import fs from 'node:fs'; import path from 'node:path'; import url from 'node:url';
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const id = args[0], scn = JSON.parse(fs.readFileSync(path.join(ROOT, 'scenarios', id + '.json'), 'utf8')); scn.id = scn.id || id;
const edge = await openEdge();
try {
  const page = await (await edge.browser.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 1 })).newPage();
  await page.goto(`http://localhost:${+opt('port', 8993)}/?video=1${opt('q') ? '&' + opt('q') : ''}`);
  await page.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 60000 });
  await page.evaluate(([scn, seed]) => { GAME.record(true); GAME.startShow(scn, seed, null); }, [scn, +opt('seed', 1000)]);
  await page.waitForTimeout(600);
  for (let i = 0; i < Math.round(3.4 * 30); i++) await page.evaluate(() => GAME.recFrame(1 / 30));
  const rows = [];
  for (let s = 0; s < +opt('secs', 25); s++) {
    const r = await page.evaluate(async () => {
      for (let i = 0; i < 30; i++) GAME.recFrame(1 / 30);
      const K = await import('./js/fxkit.js'), R = await import('./js/render.js'), C = await import('./js/clarity.js'), w = GAME.run.world, sc = R.view.scale;
      const live = w.units.filter((u) => !u.dead && !u.downed && !u.ethereal && u.team !== 'neutral');
      const bars = live.filter((u) => !u.hidden && !u.def.noBar && !(u.linkTo && u.def.segment) && C.barShown(u)); // battle/video mode: every unit carries one (round 21: unless clarity.js says not)
      const barPx = bars.reduce((a, u) => a + Math.min(64, Math.max(24, u.vr * 1.6)) * 4.5 * sc * sc * 9, 0); // at 1080x1920 (x3)
      const warn = live.filter((u) => u.team !== 'hero' && u.act && (u.act.type === 'windup' || u.act.type === 'slam') && !C.hideWarn(u, w)).length;
      const fullRings = live.filter((u) => !C.ringOf(u, w)).length, zones = (w.danger || []).filter((z) => z.t > 0 && !z.unseen && !C.hideZone(z, w)).length;
      const shownParticles = w.particles.filter((p) => !C.skipParticle(p, w)).length;
      const kinds = {}; for (const m of K.fxMarks()) { const k = m.type + (m.shape ? ':' + m.shape : ''); kinds[k] = (kinds[k] || 0) + 1; }
      const sides = {}; for (const u of live) sides[u.team] = (sides[u.team] || 0) + 1;
      return { t: +GAME.run.t.toFixed(1), phase: GAME.run.phase, sides, bars: bars.length, barShare: +(barPx / (1080 * 1920) * 100).toFixed(2), rings: fullRings, zones, warn, marks: kinds, particles: shownParticles, bodies: (w.corpses || []).length + w.units.filter((u) => u.downed && !u.dead).length, fx: w.fx.length, scale: +sc.toFixed(2) };
    });
    rows.push(r); console.log(JSON.stringify(r));
    if (r.phase !== 'fight') break;
  }
  const avg = (f) => +(rows.reduce((a, r) => a + f(r), 0) / rows.length).toFixed(1);
  const mk = (k) => avg((r) => Object.entries(r.marks).filter(([n]) => n.startsWith(k)).reduce((a, [, v]) => a + v, 0));
  console.log(`MEAN over ${rows.length}s: bars ${avg((r) => r.bars)} (${avg((r) => r.barShare)}% of the screen), full rings ${avg((r) => r.rings)}, danger circles ${avg((r) => r.zones)}, warn marks ${avg((r) => r.warn)}, slash marks ${mk('slash')}, impacts ${mk('impact')}, particles ${avg((r) => r.particles)}, bodies ${avg((r) => r.bodies)}, fx ${avg((r) => r.fx)}`);
} finally { await edge.close(); }
