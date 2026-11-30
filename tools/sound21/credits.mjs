// (round 21, lane sound21) Write docs/SOUNDS-CREDITS.md: every recording tools/sound21/build.mjs uses, its pack or page
// and its licence. node tools/sound21/credits.mjs <source folder> (reads fs/sources.tsv for the Freesound pages)
import fs from 'node:fs';
const src = fs.readFileSync('tools/sound21/build.mjs', 'utf8');
const used = new Set([...src.matchAll(/'((?:k|kr|ki|f|or|oc|o1|o2|ob|sw|rp):[^']+)'/g)].map((m) => m[1]));
for (const m of src.matchAll(/K\('([A-Za-z_]+)'(?:, (\d), (\d))?\)/g)) for (let i = +(m[2] || 0); i <= +(m[3] ?? 4); i++) used.add(`k:${m[1]}_00${i}`);
for (const m of src.matchAll(/`k:(impactSoft_(?:heavy|medium))_00\$\{i\}`/g)) for (let i = 0; i <= 4; i++) used.add(`k:${m[1]}_00${i}`);
for (const m of src.matchAll(/footstep_\$\{\[([^\]]+)\]/g)) for (const s of m[1].split(',')) for (let i = 0; i <= 4; i++) used.add(`k:footstep_${s.trim().replace(/'/g, '')}_00${i}`);
const PACK = {
  k: ['Impact Sounds by Kenney', 'https://kenney.nl/assets/impact-sounds'], kr: ['RPG Audio by Kenney', 'https://kenney.nl/assets/rpg-audio'],
  ki: ['Interface Sounds by Kenney', 'https://kenney.nl/assets/interface-sounds'], or: ['80 CC0 RPG SFX by rubberduck', 'https://opengameart.org/content/80-cc0-rpg-sfx'],
  oc: ['80 CC0 creature SFX by rubberduck', 'https://opengameart.org/content/80-cc0-creature-sfx'], o1: ['100 CC0 SFX by rubberduck', 'https://opengameart.org/content/100-cc0-sfx'],
  o2: ['100 CC0 SFX #2 by rubberduck', 'https://opengameart.org/content/100-cc0-sfx-2'], ob: ['25 CC0 bang / firework SFX by rubberduck', 'https://opengameart.org/content/25-cc0-bang-firework-sfx'],
  sw: ['Swishes Sound Pack by artisticdude', 'https://opengameart.org/content/swishes-sound-pack'], rp: ['RPG Sound Pack by artisticdude', 'https://opengameart.org/content/rpg-sound-pack'],
};
const fsRows = Object.fromEntries(fs.readFileSync(process.argv[2] + '/fs/sources.tsv', 'utf8').trim().split('\n').map((l) => l.split('\t')).map((p) => [p[0], p]));
const by = {};
for (const u of [...used].sort()) { const [k, n] = u.split(/:(.*)/); (by[k] || (by[k] = [])).push(n); }
let md = `# Sound credits (round 21, lane sound21)

Every recorded sound in \`sfx/\` is cut, layered and levelled from the recordings below by \`tools/sound21/build.mjs\`
(edited: trimmed, filtered, faded, pitched, mixed, re-encoded). **All are CC0 1.0** (public domain dedication): no
credit is required, and none of them asks for more than CC0. Each licence was checked on the pack's or the sound's
own page on 2026-11-29. Kenney packs also state CC0 in their License.txt. Nothing downloaded was run; only the audio
was read by ffmpeg. Not used: the Sonniss GDC bundles (https://sonniss.com/gameaudiogdc: sharing the files "as sound
effects" is not allowed, "the original files and any edited or re-designed versions, on their own"; this public repo
would hold them one by one, so it's unclear at best), and every CC-BY / CC-BY-SA pack seen (Fantasy Sound Effects Library, Magic SFX, Spell sounds starter
pack, Battle sound effects).

## Packs
`;
for (const k of Object.keys(PACK)) if (by[k]) md += `- **${PACK[k][0]}**, ${PACK[k][1]} (CC0): ${by[k].join(', ')}\n`;
md += `\n## Freesound (CC0 only; the 128 kbps previews, which the site serves openly)\n| id | sound and author | page |\n|---|---|---|\n`;
for (const id of by.f || []) { const r = fsRows[id]; md += `| ${id} | ${r ? r[3].replace('Freesound - ', '').replace(/\|/g, '/') : '?'} | ${r ? r[1] : '?'} |\n`; }
fs.writeFileSync('docs/SOUNDS-CREDITS.md', md);
console.log(`${used.size} source files; freesound ${(by.f || []).length}`);
