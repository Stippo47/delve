// Round 24 (lane video24): which films' side bars need the short name ("Storm Mage +2"): steps each line of
// tools/video24/list.txt 4 s into its fight at its frame size and reports the sides that took it.
import { openEdge } from '../edge.mjs';
import fs from 'node:fs';
const edge = await openEdge();
try {
  for (const line of fs.readFileSync('tools/video24/list.txt', 'utf8').split('\n').filter(Boolean)) {
    const [name, scn, intro, w, h] = line.split(/\s+/);
    const page = await (await edge.browser.newContext({ viewport: { width: +w, height: +h } })).newPage();
    await page.goto('http://localhost:9041/?video=1');
    await page.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 30000, polling: 200 });
    const sc = JSON.parse(fs.readFileSync(`scenarios/${scn}.json`, 'utf8'));
    const r = await page.evaluate(async ([sc, intro]) => { const V = await import('./js/video.js'); Object.assign(V.VIDEO, { intro: 'drop' }); GAME.record(true); GAME.startShow(sc, 5); for (let i = 0; i < 120; i++) GAME.recFrame(1 / 30); return Object.keys(GAME.run.show.shortName || {}).join(''); }, [sc, intro]);
    if (r) console.log(name, r);
    await page.close();
  }
} finally { await edge.close(); }
