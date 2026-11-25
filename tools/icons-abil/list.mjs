import { HEROES } from '../../js/heroes.js';
const all = { ...HEROES };
let n = 0; const ids = new Set();
for (const [hid, h] of Object.entries(all)) {
  console.log(`## ${hid} ${h.name} (${h.role}) — ${h.blurb}`);
  for (const a of h.abilities) { n++; if (ids.has(a.id)) console.log('DUP', a.id); ids.add(a.id); console.log(`  ${a.id} | ${a.name} | ${a.glyph || ''} | ${a.desc} | ${(a.tiers||[]).join(' / ')}`); }
}
console.log(n, ids.size);
