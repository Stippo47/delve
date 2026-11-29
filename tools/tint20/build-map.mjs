// Round 20 (lane tint20): step 2 of the colour map. auto.json (analyse.mjs's guesses) + overrides.json (the hand check)
// -> js/tint-map.js, the data js/tint.js reads. Nothing in the drawing code names a colour: this file is the map.
//   node tools/tint20/build-map.mjs
// overrides.json: { "<art file>": { "#RRGGBB": "hair" | "skin" | "pri" | "sec" | "fixed", "*#RRGGBB": a channel for
//   every colour guessed into the same cluster as that one, "_swap": true (pri and sec change places),
//   "_anchor": { "pri": "#RRGGBB" } (the channel's main colour, when the biggest isn't the right one), "_drop": [channels the
//   file keeps as drawn] }, "_all": { colours fixed in every file } }
import fs from 'node:fs';
import { hexLch } from '../../js/tint.js';

const auto = JSON.parse(fs.readFileSync('tools/tint20/auto.json', 'utf8'));
const over = fs.existsSync('tools/tint20/overrides.json') ? JSON.parse(fs.readFileSync('tools/tint20/overrides.json', 'utf8')) : {};
const CH = ['hair', 'skin', 'pri', 'sec'];
const map = {}, report = [];
for (const [file, A] of Object.entries(auto)) {
  const O = over[file] || {};
  const ch = {};
  for (const c of A.colours) ch[c.hex] = c.guess && c.guess !== 'hair?' ? c.guess : 'fixed';
  for (const [k, v] of Object.entries(O)) {
    if (k[0] === '*') { const ref = A.colours.find((c) => c.hex === k.slice(1).toUpperCase()); if (ref) for (const c of A.colours) if (c.cluster != null && c.cluster === ref.cluster && c.guess === ref.guess) ch[c.hex] = v; }
  }
  for (const [k, v] of Object.entries(O)) if (k[0] === '#') ch[k.toUpperCase()] = v;
  for (const [k, v] of Object.entries(over._all || {})) if (k[0] === '#' && !O[k]) ch[k.toUpperCase()] = v;
  if (O._swap) for (const h in ch) ch[h] = ch[h] === 'pri' ? 'sec' : ch[h] === 'sec' ? 'pri' : ch[h];
  const m = {};
  for (const c of CH) {
    const cs = A.colours.filter((x) => ch[x.hex] === c);
    if (!cs.length) continue;
    let a = (O._anchor && O._anchor[c]) || null;
    if (!a && c === 'skin') a = cs.find((x) => x.hex === '#F2C7A0') ? '#F2C7A0' : ((cs.filter((x) => x.grads.some((g) => /gF(ace)?$/.test(g))).sort((p, q) => q.area - p.area)[0]) || {}).hex || null; // (the heroes' face middle: the folk skins' own anchor)
    // the anchor: the biggest of the channel's colours that isn't a near-black shade under it
    if (!a) a = (cs.filter((x) => x.L > 0.22).sort((p, q) => q.area - p.area)[0] || cs[0]).hex;
    m[c] = { a: a.toUpperCase(), c: cs.map((x) => x.hex).sort() };
  }
  for (const c of O._drop || []) delete m[c]; // (a form's own look: the Alchemist's monster keeps its purple skin)
  if (m.sec && !m.pri) { m.pri = m.sec; delete m.sec; }
  map[file] = m;
  report.push(`${file.padEnd(38)} ${CH.map((c) => (m[c] ? `${c}:${m[c].c.length}(${m[c].a} L${hexLch(m[c].a)[0].toFixed(2)})` : `${c}:-`)).join('  ')}`);
}
const head = `// Round 20 (lane tint20): which colours of each hero art file belong to which channel (hair, skin, pri: the main
// equipment colour, sec: the second). Written by tools/tint20/build-map.mjs from tools/tint20/auto.json (every colour's
// area and place in the figure, a first guess) and tools/tint20/overrides.json (the hand check). Don't edit by hand:
// change overrides.json and run the tool. a: the channel's anchor (its main colour), c: every colour in it.
`;
fs.writeFileSync('js/tint-map.js', head + 'export const TINT_MAP = ' + JSON.stringify(map) .replace(/\},"/g, '},\n"') + ';\n');
console.log(report.join('\n'));
console.log('wrote js/tint-map.js', Object.keys(map).length, 'files');
