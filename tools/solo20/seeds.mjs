// which seeds of a 1v1 show the solo forms: node tools/solo20/seeds.mjs valkyrie:3 archer:3 [n]
import { fight } from '../tourney20/lib.mjs';
const { SOLO_LOG } = await import('../../js/solo.js');
const [a, b, n = 8] = process.argv.slice(2), side = (x) => { const [k, t] = x.split(':'); return [{ k, n: 1, tier: +t }]; };
for (let s = 1; s <= +n; s++) { SOLO_LOG.length = 0; const r = fight({ a: side(a), b: side(b), seed: s, arena: 'crypt' });
  console.log('seed', s, r.w, r.t + 's', SOLO_LOG.map((x) => `${x.id}@${x.t.toFixed(1)}`).join(' ')); }
