// Round 23 (lane fixes23): in a staged fight under ?tell=anim, how many unit-frames would draw a glint, small blows vs
// big moves (tells.js), with the round 23 rule (small: no glint). node tools/fixes23/glint-count.mjs <scenario> [seed]
globalThis.location = { search: '?tell=anim' };
globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import fs from 'node:fs';
const S = await import('../../js/show.js'), { setSeed } = await import('../../js/util.js'), { freshSave } = await import('../../js/save.js');
const T = await import('../../js/tells.js');
const id = process.argv[2] || 'haymaker-bandits', scn = JSON.parse(fs.readFileSync(`scenarios/${id}.json`, 'utf8'));
setSeed(+(process.argv[3] || 1000)); const run = S.newShow({ ...freshSave(), cheat: true }, scn);
let small = 0, big = 0, n = 0;
while (!run.summary && n < 60 * 200) { S.updateShow(run, 1 / 60); n++; T.noteTells(run.world);
  for (const u of run.world.units) { const t = T.tellOf(u); if (!t || t.k < 0.45) continue; if (!t.z && !(u.act && u.act.max >= 0.45)) small++; else big++; } }
console.log(`${id}: unit-frames with a tell past 45%: small blows ${small} (glint before, none now), big moves ${big} (glint kept)`);
// and the drawing itself: glintFront on a stub canvas, counting the stars it draws for small blows (must be 0)
{ setSeed(+(process.argv[3] || 1000)); const r2 = S.newShow({ ...freshSave(), cheat: true }, scn); let m = 0, drawn = 0, drawnBig = 0;
  const stub = new Proxy({}, { get: (o, k) => (k in o ? o[k] : k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
  let fills = 0; stub.fill = () => { fills++; };
  while (!r2.summary && m < 60 * 200) { S.updateShow(r2, 1 / 60); m++; T.noteTells(r2.world);
    for (const u of r2.world.units) { const t = T.tellOf(u); if (!t || t.k < 0.45) continue; const f0 = fills; T.glintFront(stub, u, r2.world); if (fills > f0) { if (!t.z && !(u.act && u.act.max >= 0.45)) drawn++; else drawnBig++; } } }
  console.log(`  drawn: small blows ${drawn}, big moves ${drawnBig}`); }
