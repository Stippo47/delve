// Round 25, lane dress25: the Dresser's outfit code, checked in node (no browser): every option of every field of every
// slot on a few people, a few hundred random outfits (each with a slot kept and the rest rolled), and every share code
// read back to the same outfit.   node tools/dress25/check.mjs [rolls=400]
import * as O from '../../js/dresser-outfit.js';
const N = +(process.argv[2] || 400);
let bad = 0, n = 0, codeBad = 0, dupIds = 0;
const canon = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((q) => [q, x[q]])) : x));
const fail = (what, o, e) => { bad++; if (bad <= 25) console.log('FAIL', what, '|', O.outfitCode(o), '|', String(e && e.stack || e).split('\n').slice(0, 3).join(' / ')); };
// is the SVG well formed (every tag closed, in order)? A browser will not load a figure that is not.
function xmlBad(svg) {
  const t = svg.replace(/<!--[\s\S]*?-->/g, ''), st = [], re = /<(\/?)([A-Za-z][\w:-]*)[^>]*?(\/?)>/g; let m;
  while ((m = re.exec(t))) { if (m[3]) continue; if (!m[1]) st.push(m[2]); else { const top = st.pop(); if (top !== m[2]) return `</${m[2]}> closes <${top}> at ${m.index}`; } }
  return st.length ? 'unclosed ' + st.join(',') : null;
}
const tryDress = (what, o) => {
  n++;
  let svg;
  try { svg = O.dress(o); } catch (e) { fail(what, o, e); return; }
  if (!/<g id="sprite">/.test(svg) || !/<g id="body"/.test(svg)) fail(what + ' (no sprite/body)', o, 'shape');
  const xb = xmlBad(svg); if (xb) fail(what + ' (not well formed: ' + xb + ')', o, 'xml');
  const ids = [...svg.matchAll(/<g id="([^"]+)"/g)].map((m) => m[1]).filter((id) => /^(arm-|back|body|ammo)/.test(id));
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i); if (dup.length) fail(what + ' (two parts named ' + dup.join(',') + ')', o, 'dup');
  const defIds = [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  const dd = [...new Set(defIds.filter((id, i) => defIds.indexOf(id) !== i))]; if (dd.length) { dupIds++; if (dupIds <= 5) console.log('dup ids', what, dd.slice(0, 6).join(',')); }
  try { O.anchors(o); } catch (e) { fail(what + ' (anchors)', o, e); }
  const c = O.outfitCode(o), back = O.parseOutfitCode(c);
  if (canon(back) !== canon(O.normalOutfit(o))) { codeBad++; if (codeBad <= 5) console.log('CODE', c, '\n  ', JSON.stringify(O.normalOutfit(o)), '\n  ', JSON.stringify(back)); }
};
const people = [{}, { body: 'brute', hair: 'afro', beard: 'full' }, { body: 'old', hair: 'balding', hairCol: 'white' }, { body: 'young', hair: 'pigtails' }, { body: 'fat', hair: 'long', beard: 'long' }, { body: 'feminine', hair: 'ponytail' }, { body: 'skinny', hair: 'mohawk' }];
// every option of every field of every kind, in its slot, on each person
for (const [slot, kinds] of Object.entries(O.SLOT_KINDS)) for (const kind of kinds) {
  if (kind === 'none') continue;
  const K = O.KINDS[kind];
  for (const f of K.fields) {
    let st = O.normalSlot({ kind }, slot);
    for (const [v] of f.opts(st)) {
      const s2 = O.normalSlot({ ...st, [f.k]: f.multi ? [v] : v }, slot);
      // for kind-picking fields, every later field's options too, on the first person
      const sub = f === K.fields[0] ? K.fields.slice(1).flatMap((g) => g.opts(s2).map(([w]) => O.normalSlot({ ...s2, [g.k]: g.multi ? [w] : w }, slot))) : [s2];
      for (const [pi, p] of people.entries()) {
        const list = pi === 0 ? sub : [s2];
        for (const s3 of list) {
          const o = { person: p, charms: [] };
          if (slot === 'charm') o.charms = [s3]; else o[slot] = s3;
          if (slot === 'off') o.main = { kind: 'sword' }; // a one-handed weapon in the main hand, so the off hand is kept
          tryDress(`${slot}/${kind}/${f.k}=${v}`, o);
        }
      }
    }
  }
}
// every build in every tunic under every garment, with and without things on the back and in the hands
import { BODIES, TUNICS } from '../../js/folk.js';
import { KINDS as GARMENTS } from '../../js/gear-body.js';
for (const body of Object.keys(BODIES)) for (const tunic of Object.keys(TUNICS)) for (const gkind of Object.keys(GARMENTS)) for (let grade = 0; grade < GARMENTS[gkind].grades.length; grade++)
  for (const [back, main, off] of [[null, null, null], ['cape', 'axe', null], ['fur-mantle', 'sword', 'shield'], ['quiver', 'ranged', null], ['pack', 'caster', 'dagger']])
    tryDress(`cross ${body}/${tunic}/${gkind}${grade}/${back}`, { person: { body, tunic, beard: 'long' }, body: { kind: 'garment', gkind, grade }, back: back ? { kind: 'back', item: back } : null, main: main ? { kind: main } : null, off: off ? { kind: off } : null, head: { kind: 'hat', item: 'hood' }, charms: [{ kind: 'charm', item: 'bangles' }, { kind: 'charm', item: 'pendant' }, { kind: 'charm', item: 'gemring', side: 'l' }] });
// person fields
for (const f of O.PERSON_FIELDS) for (const [v] of f.opts({})) tryDress(`person/${f.k}=${v}`, { person: { [f.k]: v }, main: { kind: 'axe' }, head: { kind: 'hat' } });
console.log('options:', n, 'outfits,', bad, 'failed');
// random rolls, with locks
const rnd = O.dice(2025);
let prev = O.randomOutfit(rnd);
const lockSets = [{}, { person: true }, { main: true }, { off: true }, { head: true, body: true }, { charms: true, school: true }, { main: true, off: true }];
for (let i = 0; i < N; i++) {
  const keep = lockSets[i % lockSets.length], o = O.randomOutfit(rnd, prev, keep);
  for (const k of Object.keys(keep)) if (canon(o[k]) !== canon(O.normalOutfit(prev)[k]) && !(k === 'off' && O.isTwo(o.main))) fail('lock ' + k + ' not kept', o, 'lock');
  tryDress('roll ' + i, o); prev = o;
}
console.log('total:', n, 'outfits,', bad, 'failed,', codeBad, 'codes that did not read back,', dupIds, 'with an id used twice');
process.exit(bad || codeBad ? 1 : 0);
