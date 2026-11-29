// What is on the Horde's field after 3 minutes, by kind (round 20, lane survive20): node tools/survive20/probe.mjs
import { openEdge } from '../edge.mjs';
const edge = await openEdge({ flags: ['--headless=new', '--disable-gpu', '--mute-audio'] });
const page = await (await edge.browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
await page.goto('http://localhost:8984/?seed=3'); await page.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 30000 });
const r = await page.evaluate(() => { GAME.save.cheat = true; GAME.record(true); GAME.startHorde(['warhelm']); GAME.fastForward(180); const w = GAME.run.world; const c = {}; for (const u of w.units) { const k = u.kind + (u.ethereal ? ':eth' : '') + (u.hidden ? ':hid' : '') + (u.team); c[k] = (c[k] || 0) + 1; } return c; });
console.log(r); await edge.close();
