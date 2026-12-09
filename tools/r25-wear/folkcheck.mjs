// Round 25, lane r25-wear: proof that js/folk.js still draws every old spec exactly as before.
//   node tools/r25-wear/folkcheck.mjs
// 1. Round 19's specs (the game's villagers): folkSvg's text hashed for folk.js as it was before round 24 (6e398b7)
//    and as it is now: the bases19 sets, every build x hair x beard, every skin x hair colour x hair, 3000 random
//    villagers and their keys, 400 villagers as the game rolls them. Identical text means identical pixels.
// 2. Round 24's pieces kept this round: hashed against folk.js as round 24 left it (a24-facehair, aa588d8). Any
//    change there is listed (the spade beard's corners were softened on purpose).
// For pixels, tools/a24-facehair/pixeldiff.mjs 6e398b7 renders every bases19 picture both ways.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '../..');
const TMP = path.join(ROOT, 'docs/clips/r25-wear/folkcheck'); fs.mkdirSync(TMP, { recursive: true });
const load = async (commit) => { const f = path.join(TMP, `folk-${commit}.mjs`); fs.writeFileSync(f, execFileSync('git', ['show', `${commit}:js/folk.js`], { cwd: ROOT })); return import(pathToFileURL(f).href); };
const R19 = await load('6e398b7'), R24 = await load('aa588d8'), NOW = await import(pathToFileURL(path.join(ROOT, 'js/folk.js')).href);
const h = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 16);
const K = Object.keys;
function specs19(M) { // every round 19 spec, built from round 19's own lists
  const on = (s) => ({ ...M.BASE, ...s }), out = {};
  out.base = M.BASE;
  for (const k of K(M.BODIES)) out['body:' + k] = on({ body: k });
  for (const k of K(M.SKINS)) out['skin:' + k] = on({ skin: k, hair: 'crop', hairCol: 'black' });
  for (const k of K(M.JEWELS)) out['jewel:' + k] = on({ jewels: [k], hair: 'slick', tunic: k === 'armbands' ? 'sleeveless' : 'sack' });
  for (const k of K(M.TUNICS)) for (const c of K(M.CLOTHS)) out[`tunic:${k}.${c}`] = on({ tunic: k, cloth: c });
  for (const body of K(M.BODIES)) for (const hair of K(M.HAIRS)) for (const beard of K(M.BEARDS)) out[`bhb:${body}.${hair}.${beard}`] = on({ body, hair, beard });
  for (const skin of K(M.SKINS)) for (const hairCol of K(M.HAIR_COLOURS)) for (const hair of K(M.HAIRS)) out[`shc:${skin}.${hairCol}.${hair}`] = on({ skin, hairCol, hair, beard: 'full' });
  for (const metal of K(M.METALS)) for (const j of K(M.JEWELS)) out[`metal:${metal}.${j}`] = on({ metal, jewels: [j] });
  return out;
}
let bad = 0, n = 0;
const S = specs19(R19);
for (const [k, spec] of Object.entries(S)) { n++; if (h(R19.folkSvg(spec)) !== h(NOW.folkSvg(spec))) { bad++; if (bad < 20) console.log('CHANGED', k); } }
for (let i = 0; i < 3000; i++) { n++; const s = R19.randomFolk(R19.dice(i * 7919 + 3), { fantasy: i % 3 === 0 }), t = NOW.randomFolk(NOW.dice(i * 7919 + 3), { fantasy: i % 3 === 0 });
  const k = R19.folkKey(s); if (k !== NOW.folkKey(t) || h(R19.folkSvg(s)) !== h(NOW.folkSvg(t)) || h(R19.folkSvg(R19.parseFolkKey(k))) !== h(NOW.folkSvg(NOW.parseFolkKey(k)))) { bad++; if (bad < 20) console.log('CHANGED rnd', i); } }
for (let id = 0; id < 400; id++) { n++; const seed = Math.imul(id + 1, 2654435761) ^ 0x5F0C; if (R19.folkKey(R19.randomFolk(R19.dice(seed), {})) !== NOW.folkKey(NOW.randomFolk(NOW.dice(seed), {}))) { bad++; console.log('CHANGED villager', id); } }
console.log(`round 19 specs: ${n} checked, ${bad} changed`);
// round 24's pieces that stay
let kept = 0; const moved = [];
const r24 = (T) => K(T).filter((k) => T[k].r24);
for (const k of r24(NOW.HAIRS)) for (const body of K(R19.BODIES)) { kept++; const s = { ...NOW.BASE, body, hair: k }; if (h(R24.folkSvg(s)) !== h(NOW.folkSvg(s))) moved.push('hair ' + k + ' ' + body); }
for (const k of r24(NOW.BEARDS)) for (const body of K(R19.BODIES)) { kept++; const s = { ...NOW.BASE, body, beard: k }; if (h(R24.folkSvg(s)) !== h(NOW.folkSvg(s))) moved.push('beard ' + k + ' ' + body); }
for (const k of K(NOW.TACHES_LIST)) for (const beard of ['none', 'full', 'long']) { kept++; const s = { ...NOW.BASE, beard, tache: k }; if (h(R24.folkSvg(s)) !== h(NOW.folkSvg(s))) moved.push('tache ' + k + ' ' + beard); }
const by = {}; for (const m of moved) { const key = m.split(' ').slice(0, 2).join(' '); by[key] = (by[key] || 0) + 1; }
console.log(`round 24 pieces kept: ${kept} checked against round 24, ${moved.length} differ`, JSON.stringify(by));
process.exit(bad ? 1 : 0);
