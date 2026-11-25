// Round 19 (icons-abil): phone-size stills of a hero's page (the ability list) and skill web with the new ability tiles.
//   node tools/icons-abil/game-shots.mjs <outDir> [--port 8951] [--q icons=r19] [--heroes paladin,necromancer,storm]
import { openEdge } from '../edge.mjs';
import fs from 'node:fs'; import path from 'node:path';
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const out = path.resolve(args[0] || 'game-shots'); fs.mkdirSync(out, { recursive: true });
const site = +opt('port', 8951), q = opt('q', 'icons=r19'), heroes = opt('heroes', 'paladin,necromancer,storm').split(',');
const edge = await openEdge({ flags: ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio'] });
const errors = [];
try {
  const page = await (await edge.browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true })).newPage();
  page.on('pageerror', (e) => errors.push('pageerror: ' + e));
  const wait = (ms) => page.waitForTimeout(ms);
  const shot = async (name, ms = 600) => { await wait(ms); await page.screenshot({ path: path.join(out, name + '.png') }); console.log('shot', name); };
  await page.goto(`http://localhost:${site}/?seed=4${q ? '&' + q : ''}`);
  await page.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 120000 });
  await page.evaluate((heroes) => {
    const s = GAME.save; s.gold = 1240; s.unlocks = { slotMini1: true, slotBoss1: true, slotBoss2: false };
    for (const id of heroes) s.heroes[id].owned = true;
    Object.assign(s.heroes.paladin, { level: 7, xp: 96, points: 2, nodes: { shieldBash1: 1, shieldBashCd: 2, shieldBash2: 1, guard1: 1, offence0: 2 } });
    s.party = heroes.slice(0, 2); GAME.cheat({});
  }, heroes);
  for (const id of heroes) {
    await page.evaluate((id) => { if (id !== 'paladin') GAME.save.heroes[id].nodes = {}; }, id);
    if (id !== 'paladin') await page.evaluate(async (id) => { const { tierBuild } = await import('./js/heroes.js'); GAME.save.heroes[id].nodes = tierBuild(id, 1); GAME.save.heroes[id].level = 6; GAME.cheat({}); }, id);
    await page.evaluate(() => CAMP.setMode('ground')); await wait(200);
    await page.evaluate((id) => CAMP.setMode('hero', { id, page: 'main' }), id); await wait(500);
    await shot(`${id}-main`, 900);
    await page.evaluate(() => UNIT.pager.go(1, false));
    await shot(`${id}-web`, 900);
    const at = await page.evaluate(() => { const g = document.querySelector('.wn.ability, .wn.tier'); if (!g) return null; const r = g.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    if (at) { await page.mouse.click(at[0], at[1]); await shot(`${id}-web-node`, 700); }
  }
} finally {
  await edge.close();
  console.log(errors.length ? 'errors:\n' + errors.join('\n') : 'no page errors');
}
