// Round 20 (lane show20): one full-size still of a staged fight in video mode, at a given second of the fight.
//   node tools/show20/still.mjs <id> --seed N --at 8 [--names <path>] [--out x.png] [--port 8981]
import { openEdge } from '../edge.mjs';
import fs from 'node:fs'; import path from 'node:path'; import url from 'node:url';
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const id = args[0], scn = JSON.parse(fs.readFileSync(path.join(ROOT, 'scenarios', id + '.json'), 'utf8'));
const names = opt('names') ? JSON.parse(fs.readFileSync(opt('names'), 'utf8')) : null;
const out = path.resolve(opt('out', path.join(ROOT, 'docs/clips/show20', id + '.png')));
const edge = await openEdge();
const page = await (await edge.browser.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3 })).newPage();
await page.goto(`http://localhost:${+opt('port', 8981)}/?video=1`); await page.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 60000 });
await page.evaluate(([scn, seed, names]) => { GAME.record(true); GAME.startShow(scn, seed, names); }, [scn, +opt('seed', 1000), names]);
await page.waitForTimeout(800);
const n = Math.round((3.4 + +opt('at', 8)) * 30);
for (let i = 0; i < n; i++) await page.evaluate(() => GAME.recFrame(1 / 30));
await page.screenshot({ path: out });
await edge.close();
console.log('->', out);
