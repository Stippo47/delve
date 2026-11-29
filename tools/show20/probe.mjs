// Round 20 (lane show20): does a fight replay the same in the browser as in Node? (debugging the replay)
//   node tools/show20/probe.mjs <id> --seed N [--port 8981]
import { openEdge } from '../edge.mjs';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
globalThis.location = { search: '?x' };
globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const scn = JSON.parse(fs.readFileSync(path.join(ROOT, 'scenarios', args[0] + '.json'), 'utf8'));
const seed = +opt('seed', 1000), port = +opt('port', 8981);
const S = await import(url.pathToFileURL(path.join(ROOT, 'js/show.js')));
const U = await import(url.pathToFileURL(path.join(ROOT, 'js/util.js')));
const { freshSave } = await import(url.pathToFileURL(path.join(ROOT, 'js/save.js')));
const save = freshSave(); save.cheat = true;
// a trace: every 30 steps, the dice and everyone's place
function trace(S, U, save, scn, seed) {
  U.setSeed(seed); const run = S.newShow(save, scn); const out = [];
  for (let i = 0; i < 3000 && !run.summary; i++) { S.updateShow(run, S.STEP); out.push(i + ":" + U.getSeed() + ":" + run.world.units.filter((u) => !u.dead).map((u) => u.kind + "@" + u.x + "," + u.y + "," + u.hp + "," + (u.vx||0)).join(";")); }
  return out;
}
const a = trace(S, U, save, scn, seed);
const edge = await openEdge();
const page = await (await edge.browser.newContext({ viewport: { width: 360, height: 640 } })).newPage();
await page.goto(`http://localhost:${port}/?video=1`); await page.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 30000 });
const b = await page.evaluate(async ([scn, seed, src]) => {
  const S = await import('./js/show.js'), U = await import('./js/util.js'); const save = { ...GAME.save, cheat: true };
  return (0, eval)('(' + src + ')')(S, U, save, scn, seed);
}, [scn, seed, trace.toString()]);
await edge.close();
let k = 0; while (k < a.length && a[k] === b[k]) k++;
if (k === a.length && a.length === b.length) console.log('same without drawing');
else { const x = String(a[k]).split(';'), y = String(b[k]).split(';'); const d = x.map((v, i) => (v !== y[i] ? i + ' node ' + v + ' edge ' + y[i] : null)).filter(Boolean); console.log(`differ from sample ${k} (${x.length} vs ${y.length} units):`, d.slice(0, 8).join(' | ')); }
