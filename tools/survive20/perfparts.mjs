// What a Horde frame's drawing costs, part by part (round 20, lane survive20): a crowd, then draws timed with parts left out.
//   node tools/survive20/perfparts.mjs [--party a,b] [--skip 120] [--dpr 2]
import { openEdge } from '../edge.mjs';
const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const edge = await openEdge({ flags: ['--headless=new', '--mute-audio', ...(args.includes('--gpu') ? [] : ['--disable-gpu'])] });
const page = await (await edge.browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: +opt('dpr', 2) })).newPage();
await page.goto('http://localhost:' + opt('port', 8984) + '/?seed=3'); await page.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 30000 });
const r = await page.evaluate(async ([party, skip]) => {
  GAME.save.cheat = true; GAME.record(true); GAME.startHorde(party); GAME.fastForward(skip); GAME.recFrame(0);
  const R = await import('./js/render.js'); const c = document.getElementById('game'), g = c.getContext('2d'), w = GAME.run.world;
  const time = (n = 40) => { g.getImageData(0, 0, 1, 1); const a = performance.now(); for (let i = 0; i < n; i++) R.draw(g, w); g.getImageData(0, 0, 1, 1); return +((performance.now() - a) / n).toFixed(2); };
  const out = { foes: w.units.length, coins: w.pickups.length, particles: w.particles.length, corpses: w.corpses.length };
  out.all = time();
  const gd = w.drawGround; w.drawGround = (ctx) => { ctx.fillStyle = '#8FA35A'; ctx.fillRect(-1e5, -1e5, 2e5, 2e5); }; out.noGround = time(); w.drawGround = gd;
  const pk = w.pickups; w.pickups = []; out.noCoins = time(); w.pickups = pk;
  const pa = w.particles; w.particles = []; out.noParticles = time(); w.particles = pa;
  const co = w.corpses; w.corpses = []; out.noCorpses = time(); w.corpses = co;
  const un = w.units; w.units = un.filter((u) => u.team === 'hero'); out.noFoes = time(); w.units = un;
  return out;
}, [opt('party', 'paladin,archer,cleric,pyromancer').split(','), +opt('skip', 120)]);
console.log(JSON.stringify(r)); await edge.close();
