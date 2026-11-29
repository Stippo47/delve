// A look inside a Horde run (round 20, lane survive20): node tools/survive20/probe.mjs [--party a,b] [--skip 200] [--js "expr"]
import { openEdge } from '../edge.mjs';
const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const edge = await openEdge({ flags: ['--headless=new', '--disable-gpu', '--mute-audio'] });
const page = await (await edge.browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
await page.goto('http://localhost:8984/?seed=' + opt('seed', 4)); await page.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 30000 });
const r = await page.evaluate(async ([party, skip, js]) => { GAME.save.cheat = true; GAME.record(true); GAME.startHorde(party); GAME.fastForward(skip); (await import('./js/render.js')).snapCamera(); GAME.recFrame(0);
  const R = await import('./js/render.js'); const w = GAME.run.world;
  return { cam: [R.view.camX, R.view.camY], mid: GAME.run.mid && [Math.round(GAME.run.mid.x), Math.round(GAME.run.mid.y)], heroTeam: w.units.filter((u) => u.team === 'hero').map((u) => [u.kind, Math.round(u.x), Math.round(u.y), !!u.downed, !!u.summon]), extra: js ? (0, eval)(js) : null }; }, [opt('party', 'warhelm,huntress,grandpa,pyromancer').split(','), +opt('skip', 200), opt('js', '')]);
console.log(JSON.stringify(r, null, 1)); await edge.close();
