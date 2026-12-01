// Round 22 (lane calm22): what is on screen, frame by frame, in a staged fight filmed by tools/show21/film.mjs.
// Steps the fight exactly as film.mjs does (same video settings, 1/30 s a frame, drawn), and after each frame counts
// the sim's particles (by look), its effects (w.fx, by kind), the renderer's marks and its own bursts, shots, and the
// statuses showing on bodies. Writes one JSON line a frame; tools/calm22/sum.mjs reads it.
//   node tools/calm22/count.mjs tanks-vs-casters --seed 7005 --port 9006 [--q calm=2] --out docs/clips/calm22/count-x.jsonl
import { openEdge, sweepProfile } from '../edge.mjs';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const id = args[0];
const scn = JSON.parse(fs.readFileSync(path.join(ROOT, 'scenarios', id + '.json'), 'utf8')); scn.id = scn.id || id;
const port = +opt('port', 9006), seed = +opt('seed', 7005), out = path.resolve(opt('out', 'docs/clips/calm22/count.jsonl'));
fs.mkdirSync(path.dirname(out), { recursive: true });
const edge = await openEdge();
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: +opt('dpr', 1) });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`http://localhost:${port}/?video=1${opt('q') ? '&' + opt('q') : ''}`);
  await page.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 30000, polling: 200 });
  const ref = await page.evaluate(async ([scn, sd]) => { const S = await import('./js/show.js'), U = await import('./js/util.js'); const r = S.runShow({ ...GAME.save, cheat: true }, scn, sd, U.setSeed); return { blow: r.run.show.blow || null, endStep: r.endStep }; }, [scn, seed]);
  await page.evaluate((o) => import('./js/video.js').then((V) => Object.assign(V.VIDEO, { slow: o.endStep, speed: 1, intro: V.INTRO_DEFAULT, rp: V.REPLAY_DEFAULT, focus: o.blow, replay: false, card: true })), ref);
  await page.evaluate(([scn, sd]) => { GAME.record(true); GAME.startShow(scn, sd); }, [scn, seed]);
  await page.waitForTimeout(500);
  const lines = [];
  const N = +opt('frames', 2467); // the film's length in frames (82.2 s)
  for (let f = 0; f < N; f++) {
    const r = await page.evaluate(async () => {
      GAME.recFrame(1 / 30);
      const K = await import('./js/fxkit.js'), C = await import('./js/calm.js'), w = GAME.run.world;
      const P = {}; let area = 0;
      const NEW = {}; for (const p of w.particles) { if (!p._c9) { p._c9 = 1; const nk = (p.shape || 'dot') + ' ' + String(p.color).replace(/\s/g, ''); NEW[nk] = (NEW[nk] || 0) + 1; } } for (const p of w.particles) { const key = (p.shape || 'dot') + ' ' + String(p.color).replace(/\s/g, ''); const e = P[key] || (P[key] = [0, 0, 0]); e[0]++; e[1] += p.size; e[2] = Math.max(e[2], p.max); area += Math.PI * p.size * p.size; }
      const F = {}; for (const x of w.fx) { const key = x.type + ':' + (x.draw || x.ab || x.kind || ''); const e = F[key] || (F[key] = [0, 0]); e[0]++; e[1] = Math.max(e[1], x.max); }
      const M = {}; for (const m of K.fxMarks()) { const key = m.type + ':' + (m.kind || m.ab || m.shape || '') + (m.type === 'blast' ? '@' + Math.round(m.r) : ''); M[key] = (M[key] || 0) + 1; }
      const S = {}; for (const u of w.units) { if (u.dead || u.downed) continue; const st = u.st || {}; for (const k in st) if (st[k] > 4) S[k] = (S[k] || 0) + 1; if (u.rootT > 0) S.rooted = (S.rooted || 0) + 1; if (u.frozenT > 0 || u.freezeT > 0) S.frozen = (S.frozen || 0) + 1; }
      const H = w.hazards.filter((h) => h.t != null).length;
      return { dn: C.CALM ? C.calmStat.n : null, da: C.CALM ? Math.round(C.calmStat.area) : null, NEW, t: +w.time.toFixed(2), phase: GAME.run.phase, np: w.particles.length, area: Math.round(area), P, F, M, S, H, shots: w.projectiles.length, alive: w.units.filter((u) => !u.dead && !u.downed).length };
    });
    r.f = f; lines.push(JSON.stringify(r));
  }
  fs.writeFileSync(out, lines.join('\n') + '\n');
  if (errors.length) console.log('page errors:', errors.slice(0, 5));
  console.log('ok', lines.length, 'frames ->', out);
} finally { await edge.close().catch(() => {}); sweepProfile(edge.prof); }
