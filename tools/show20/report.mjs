// Round 20 (lane show20): the ranked scenario table for docs/show20.md, from a scan (scan.mjs --out x.json) and the
// scenario files.   node tools/show20/report.mjs docs/clips/show20/scan-final.json
import fs from 'node:fs'; import path from 'node:path'; import url from 'node:url';
globalThis.location = { search: '?x' }; globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..');
const { DEFS } = await import(url.pathToFileURL(path.join(ROOT, 'js/units.js')));
const scan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const rk = ['', 'elite ', 'major '];
// what holds a viewer without words, per scenario
const HOOK = { 'rats-paladin': 'one against a horde; the ring closing', 'berserker-ring': 'underdog; he hits harder as he bleeds, so a late comeback is built in',
  'haymaker-bandits': 'one against a camp; the hay bale bowling them over', 'werewolf-pack': 'one against a pack', 'mob-goblins': 'crowd against crowd (four bodies as one fighter)',
  'dragonborn-imps': 'one big against a swarm', 'peasant-revolt': 'underdogs in numbers; who breaks first', 'wurm-villagers': 'a boss against a crowd: spectacle, the count falling',
  'monk-ogre': 'small against huge', 'archers-troll': 'can they kite it: distance as the clock', 'titans': 'two giants, slow heavy blows', 'villager-army-bard': 'a song turning the weak into an army',
  'mirror-party': 'mirror: pure chance, lead changes', 'mirror-samurai': 'mirror duel, one decisive blow', 'speed-vs-armour': 'speed or steel', 'glass-cannons': 'a race: shots against the walk in',
  'sniper-duel': 'hide and peek across cover', 'assassins': 'hunters and hunted', 'tanks-vs-casters': 'a slow wall walking into fire',
  'farmer-bandit': 'odd matchup to bet on', 'falcon-potions': 'odd matchup to bet on', 'farmer-witch': 'odd matchup to bet on', 'bear-digger': 'odd matchup; one fights from under the ground',
  'slime-split': 'chain reaction: kills make more foes', 'bomb-rush': 'chain reaction: bombs setting off bombs', 'necro-snowball': 'snowball: the fallen rise for the other side',
  'frost-shatter': 'freeze and shatter before they arrive', 'bone-king': 'a boss fight', 'momma-spider': 'a boss and her brood',
  'samurai-waves': 'escalation: each wave meaner, one hero', 'gladiator-gauntlet': 'escalation: rank by rank', 'cleric-holdout': 'a clutch heal holding the line as waves come' };
const hookOf = (id) => HOOK[id] || (id.startsWith('heal-') ? 'series: which healer lasts longest (one round of the heal-off)' : '');
const side = (list) => (list || []).map((s) => `${s.n > 1 ? s.n + ' ' : ''}${rk[s.rank || 0]}${(DEFS[s.k] && DEFS[s.k].name) || s.k}${s.tier != null ? ' (tier ' + s.tier + ')' : ''}`).join(' + ');
const rows = [];
scan.forEach((r, i) => {
  const s = JSON.parse(fs.readFileSync(path.join(ROOT, 'scenarios', r.id + '.json'), 'utf8'));
  const waves = (s.waves || []).map((w) => `${w.n} ${rk[w.rank || 0]}${DEFS[w.k] ? DEFS[w.k].name : w.k}${w.at != null ? ' at ' + w.at + 's' : ' when cleared'}`).join(', ');
  const form = s.form ? ` Start: ${Object.entries(s.form).map(([k, v]) => k + ' ' + v).join(', ')}.` : '';
  rows.push(`| ${i + 1} | **${r.id}** | ${s.q} *(${hookOf(r.id)})* | Blue: ${side(s.blue)}. Red: ${side(s.red)}.${waves ? ' Waves (red): ' + waves + '.' : ''} Arena ${s.arena}, room ${Array.isArray(s.size) ? s.size.join('x') : s.size}${s.obstacles ? ', ' + s.obstacles + ' props' : ''}.${form} | ${r.median}s (${r.min}-${r.max}) | ${r.blueWins}/${r.n} | ${Math.round(r.close * 100)}% | ${r.drama.toFixed(2)} | ${r.score.toFixed(2)} |`);
});
console.log('| # | Scenario | The question *(the hook)* | Set-up (exact) | Length, median (range) | Blue wins | Close runs | Mean drama | Score |');
console.log('|---|---|---|---|---|---|---|---|---|');
console.log(rows.join('\n'));
