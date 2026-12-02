// lane a24-facehair: proof that every spec folk.js drew before this lane still draws exactly the same. Writes a hash of
// folkSvg's text (and of randomFolk's rolls) for every old spec: the bases19 sets, every build x hair x beard, every
// skin x hair colour x hair, and 3000 random villagers.
//   node tools/a24-facehair/snapshot.mjs out.json        then compare two files with  --diff a.json b.json
import fs from 'node:fs';
import crypto from 'node:crypto';
const [, , a, b, c] = process.argv;
if (a === '--diff') {
  const A = JSON.parse(fs.readFileSync(b, 'utf8')), B = JSON.parse(fs.readFileSync(c, 'utf8'));
  let bad = 0; for (const k in A) if (A[k] !== B[k]) { bad++; if (bad < 20) console.log('CHANGED', k); }
  console.log(Object.keys(A).length, 'specs,', bad, 'changed'); process.exit(bad ? 1 : 0);
}
const F = await import('../../js/folk.js');
const { SETS } = await import('../bases19/sets.mjs');
const OLD_HAIRS = ['bald', 'shaved', 'crop', 'bowl', 'swept', 'slick', 'messy', 'curly', 'afro', 'bun', 'topknot', 'ponytail', 'long', 'bob', 'braids', 'backbraid', 'pigtails', 'locs', 'mohawk', 'balding'];
const OLD_BEARDS = ['none', 'stubble', 'moustache', 'vandyke', 'goatee', 'chops', 'scruff', 'full', 'long', 'braided', 'forked'];
const OLD_COLS = ['black', 'umber', 'brown', 'chestnut', 'ginger', 'sandy', 'blonde', 'grey', 'white'];
const BODIES = ['average', 'skinny', 'fat', 'brute', 'feminine', 'old', 'young'], SK = ['pale', 'fair', 'olive', 'tan', 'brown', 'dark', 'deep', 'moss', 'slate', 'ash', 'ember'];
const h = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 16);
const out = {};
for (const [set, list] of Object.entries(SETS)) for (const it of list) out[`set:${set}:${it.id}`] = h(F.folkSvg(it.spec));
out.base = h(F.folkSvg(F.BASE));
for (const body of BODIES) for (const hair of OLD_HAIRS) for (const beard of OLD_BEARDS) out[`bhb:${body}.${hair}.${beard}`] = h(F.folkSvg({ ...F.BASE, body, hair, beard }));
for (const skin of SK) for (const hairCol of OLD_COLS) for (const hair of OLD_HAIRS) out[`shc:${skin}.${hairCol}.${hair}`] = h(F.folkSvg({ ...F.BASE, skin, hairCol, hair, beard: 'full' }));
for (let i = 0; i < 3000; i++) { const s = F.randomFolk(F.dice(i * 7919 + 3), { fantasy: i % 3 === 0 }); const k = F.folkKey(s); out[`rnd:${i}`] = k + ':' + h(F.folkSvg(s)) + ':' + h(F.folkSvg(F.parseFolkKey(k))); }
// a villager as the game rolls one (folk-kind.js)
for (let id = 0; id < 400; id++) out[`vil:${id}`] = F.folkKey(F.randomFolk(F.dice(Math.imul(id + 1, 2654435761) ^ 0x5F0C), {}));
fs.writeFileSync(a, JSON.stringify(out));
console.log(Object.keys(out).length, 'specs ->', a);
