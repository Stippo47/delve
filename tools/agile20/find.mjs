// Lane agile20: play a battle in headless Edge exactly as tools/clip.mjs would (same address, same steps), without
// filming, and print when its plain blows whiffed, shots went by and sidesteps began: the seconds to film.
//   node tools/agile20/find.mjs --battle "orc|twinfang" [--arena warren] [--seed 6] [--secs 12] [--port 8982] [--q agile=0]
import { openEdge } from '../edge.mjs';
const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const edge = await openEdge({ flags: ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio'] });
try {
  const page = await (await edge.browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const q = opt('q', '');
  await page.goto(`http://localhost:${opt('port', 8982)}/?seed=${opt('seed', 3)}${q ? '&' + q : ''}`);
  await page.waitForFunction(() => window.GAME && GAME.state === 'camp' && GAME.ready, null, { timeout: 60000, polling: 200 });
  const SPEND = `async (s, ids) => { const P = await import('./js/progress.js'); for (const id of ids) { const h = s.heroes[id]; if (!h) continue; h.points = Math.max(0, P.START_POINTS + h.level - 1 - P.spentPoints(s, id)); P.autoSpend(s, id); } }`;
  const log = await page.evaluate(async ([b, arena, secs, SPEND, nodes]) => {
    const parse = (s) => s.split(',').filter(Boolean).map((x) => { const [kn, rank] = x.split('@'), [k, n] = kn.split('*'); return { k, n: +n || 1, rank: +rank || 0 }; });
    const [red, blue] = b.split('|'); GAME.save.cheat = true;
    const named = new Set(); for (const part of (nodes || '').split(',').filter(Boolean)) { const [h, list] = part.split(':'); if (GAME.save.heroes[h]) { GAME.save.heroes[h].nodes = Object.fromEntries(list.split('+').map((n) => [n, 1])); named.add(h); } } // (--nodes, as clip.mjs)
    const ids = [...new Set([...parse(red), ...parse(blue)].map((s) => s.k))].filter((k) => GAME.save.heroes[k] && !named.has(k)); for (const k of named) GAME.save.heroes[k].owned = true; for (const k of ids) GAME.save.heroes[k].owned = true; await (0, eval)(SPEND)(GAME.save, ids);
    GAME.record(true); GAME.startBattle({ arena, a: parse(blue), b: parse(red) });
    const { AUDIT } = await import('./js/stats.js'); const out = []; let t0 = null;
    AUDIT.on = (ev, w, u, src, amt, o) => { if (t0 == null) t0 = w.time; const t = (w.time).toFixed(2);
      if (ev === 'swing') { const g = src ? Math.hypot(src.x - u.x, src.y - u.y) - u.r - src.r - (u.def.range || 0) : 0; out.push(`${t} ${u.kind} swing ${o.n ? 'hit' : 'WHIFF by ' + g.toFixed(0)}`); }
      if (ev === 'cast') out.push(`${t} ${u.kind} casts ${o.ab}`);
      if (ev === 'hurt' && o.stagger >= 50) out.push(`${t}   ${u.kind} struck (stagger 50: smite)`);
      if (ev === 'shotEnd' && o.plain) out.push(`${t} ${src && src.kind} shot ${o.hit ? 'hit' : o.near ? 'WENT BY ' + (u && u.kind) : 'missed'}`); };
    const steps = new Set();
    for (let i = 0; i < secs * 30; i++) { GAME.recFrame(1 / 30); const w = GAME.run && GAME.run.world; if (!w) continue;
      for (const u of w.units) if (u.act && u.act.type === 'step' && !steps.has(u.act)) { steps.add(u.act); out.push(`${(i / 30).toFixed(2)}c ${u.kind} sidestep`); } }
    out.push('clip-seconds of the first log line: the battle clock and the clip clock are the same from the start');
    return out;
  }, [opt('battle'), opt('arena', 'crypt'), +opt('secs', 12), SPEND, opt('nodes', '')]);
  console.log(log.join('\n'));
} finally { await edge.close(); }
