// Round 20 (lane show20): writes scenarios/*.json, the staged fights for videos (js/show.js reads them).
//   node tools/show20/make-scenarios.mjs
// One place for all of them, each with the question a viewer wants answered. Counts marked "tuned" were set with
//   node tools/show20/scan.mjs <id> --tune red.rat 80,100,120
// so each side has a real chance. Hero stacks without a tier fight at tier 2 (show.js).
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..');
const H = (k, tier = 2, n = 1) => ({ k, n, tier });
const F = (k, n = 1, rank = 0) => ({ k, n, rank });
const L = [1280, 960], XL = [1760, 1440], S = [960, 480], TALL = [1500, 700];

export const SCENARIOS = [
  // ---- one against many
  { id: 'rats-paladin', q: 'Can one Paladin outlast a ring of 73 rats closing in from every side?', arena: 'sewers', size: L,
    blue: [H('paladin', 3)], red: [F('rat', 100)], form: { blue: 'centre', red: 'ring' }, tune: 'red' },
  { id: 'berserker-ring', q: 'A Berserker gets stronger as he bleeds: does he break the hobgoblin ring?', arena: 'warren', size: L,
    blue: [H('berserker', 1)], red: [F('hobgoblin', 8)], form: { blue: 'centre', red: 'ring' }, tune: 'red' },
  { id: 'haymaker-bandits', q: 'The farmer on his hay bale against a whole bandit camp.', arena: 'wildwood', size: L,
    blue: [H('haymaker', 1)], red: [F('bandit', 4), F('banditDagger', 4), F('banditSpear', 2)], form: { blue: 'centre', red: 'ring' }, tune: 'red' },
  { id: 'werewolf-pack', q: 'Is the Werewolf the pack leader, or the pack\'s dinner?', arena: 'wildwood', size: L,
    blue: [H('werewolf', 1)], red: [F('direWolf', 4)], form: { blue: 'centre', red: 'ring' }, tune: 'red' },
  { id: 'mob-goblins', q: 'The Mob (four peasants, one fighter) against a goblin mob.', arena: 'warren', size: L,
    blue: [H('mob', 1)], red: [F('goblinSpear', 14)], tune: 'red' },
  { id: 'dragonborn-imps', q: 'A Major Dragonborn against a cloud of imps.', arena: 'ember', size: L,
    blue: [F('dragonborn', 1, 2)], red: [F('imp', 24)], form: { blue: 'centre', red: 'ring' }, tune: 'red' },
  { id: 'peasant-revolt', q: 'Six villagers with pitchforks against a Major Bandit Brute.', arena: 'wildwood', size: L,
    blue: [F('villager', 20)], red: [F('banditBrute', 1, 2)], tune: 'blue' },
  { id: 'wurm-villagers', q: 'The Sand Wurm against a village of 80: can numbers bring it down?', arena: 'dunes', size: XL,
    blue: [F('villager', 40)], red: [F('sandWurm', 1)], tune: 'blue' },

  // ---- David and Goliath
  { id: 'monk-ogre', q: 'One Monk, bare fists, against elite ogres.', arena: 'warren', size: S,
    blue: [H('monk', 3)], red: [F('ogre', 1, 1)], tune: 'red' },
  { id: 'archers-troll', q: 'Can three archers kite a troll before it reaches them?', arena: 'warren', size: TALL,
    blue: [H('archer', 2, 3)], red: [F('troll', 1, 2)], form: { blue: 'far', red: 'far' } },
  { id: 'titans', q: 'Major Yeti against Major Troll: who\'s the bigger beast?', arena: 'frost', size: S,
    blue: [F('yeti', 1, 1)], red: [F('troll', 1, 2)] },
  { id: 'villager-army-bard', q: 'Does a Bard\'s song turn ten villagers into an army?', arena: 'warren', size: L,
    blue: [H('bard', 1), F('villager', 10)], red: [F('hobgoblin', 6)], tune: 'red' },

  // ---- mirrors and like for like
  { id: 'mirror-party', q: 'The same four heroes on both sides: pure chaos decides it.', arena: 'crypt', size: L,
    blue: [H('paladin'), H('archer'), H('cleric'), H('pyromancer')], red: [H('paladin'), H('archer'), H('cleric'), H('pyromancer')] },
  { id: 'mirror-samurai', q: 'Samurai against Samurai, one blade each.', arena: 'spire', size: S,
    blue: [H('samurai', 3)], red: [H('samurai', 3)] },
  { id: 'speed-vs-armour', q: 'Three quick Twinfangs against two Bulwarks: speed or steel?', arena: 'warren', size: S,
    blue: [H('twinfang', 2, 3)], red: [H('bulwark', 2, 3)] },
  { id: 'glass-cannons', q: 'Two Marksmen against three walls of shield: do they shoot through before the shields arrive?', arena: 'spire', size: TALL,
    blue: [H('marksman', 1, 6)], red: [H('bulwark', 1, 3)], form: { blue: 'far', red: 'far' }, tune: 'blue' },
  { id: 'sniper-duel', q: 'Marksman against Crossbowman across a room full of cover.', arena: 'crypt', size: L, obstacles: 8,
    blue: [H('marksman', 3)], red: [H('crossbowman', 3)], form: { blue: 'far', red: 'far' } },
  { id: 'assassins', q: 'Three Shades hunt seven Archers: do the archers see them coming?', arena: 'ember', size: L,
    blue: [H('shade', 2, 3)], red: [H('archer', 2, 3)], tune: 'red' },
  { id: 'tanks-vs-casters', q: 'A wall of tanks walks into a storm of spells.', arena: 'frost', size: L,
    blue: [H('paladin'), H('oldguard'), H('dame')], red: [H('pyromancer'), H('frost'), H('storm')], form: { blue: 'far', red: 'far' } },

  // ---- odd one-on-ones viewers would bet on (tools/show20/pairs.mjs: random hero pairs that come out even)
  { id: 'farmer-bandit', q: 'The farmer finally catches the Bandit who robs him.', arena: 'wildwood', size: S,
    blue: [H('haymaker')], red: [H('rogueBandit')] },
  { id: 'falcon-potions', q: 'A Falconer\'s bird against an Alchemist\'s bottles.', arena: 'warren', size: S,
    blue: [H('falconer')], red: [H('alchemist')] },
  { id: 'farmer-witch', q: 'The farmer against the Witch: pitchfork or curse?', arena: 'wildwood', size: S,
    blue: [H('haymaker')], red: [H('witch')] },
  { id: 'bear-digger', q: 'Bearskin against the Digger, who fights from under the ground.', arena: 'dunes', size: S,
    blue: [H('bearskin')], red: [H('digger')] },

  // ---- chain reactions
  { id: 'slime-split', q: 'Every sludge slime the Pyromancer pops splits apart: can she burn faster than they multiply?', arena: 'sewers', size: L,
    blue: [H('pyromancer', 1)], red: [F('slimeSludge', 4)], tune: 'red' },
  { id: 'bomb-rush', q: 'A goblin bomb squad charges four heroes.', arena: 'warren', size: L,
    blue: [H('paladin', 1), H('archer', 1), H('cleric', 1), H('frost', 1)], red: [F('goblinSuicide', 10), F('goblinBomber', 4)], tune: 'red' },
  { id: 'necro-snowball', q: 'Every bandit the Necromancer kills gets back up on his side.', arena: 'crypt', size: L,
    blue: [H('necromancer', 1), H('paladin', 1)], red: [F('bandit', 6), F('banditAxe', 2)], tune: 'red' },
  { id: 'frost-shatter', q: 'Three Frost Mages freeze the skeletons: shatter them before they arrive?', arena: 'frost', size: TALL,
    blue: [H('frost', 1, 3)], red: [F('banditSpear', 8)], form: { blue: 'far', red: 'far' }, tune: 'red' },

  // ---- bosses
  { id: 'bone-king', q: 'Four heroes against the Bone King.', arena: 'crypt', size: L,
    blue: [H('paladin', 1), H('archer', 1), H('cleric', 1), H('pyromancer', 1)], red: [F('boneKing', 1), F('rattlerBow', 4)], tune: 'red' },
  { id: 'momma-spider', q: 'Momma Spider and her brood against a small party.', arena: 'frost', size: L,
    blue: [H('dame'), H('huntress'), H('druid')], red: [F('spiderMomma', 1, 2), F('spiderHunter', 6)], tune: 'red' },

  // ---- endurance (waves come when the last is down: the hero wins by clearing them all)
  { id: 'samurai-waves', q: 'How many waves can one Samurai clear?', arena: 'spire', size: L,
    blue: [H('samurai', 1)], red: [F('goblin', 3)],
    waves: [{ side: 'red', k: 'goblin', n: 5, when: 'cleared' }, { side: 'red', k: 'bandit', n: 4, when: 'cleared' }, { side: 'red', k: 'banditGreat', n: 2, when: 'cleared' }, { side: 'red', k: 'banditBrute', n: 1, rank: 1, when: 'cleared' }], tune: 'red' },
  { id: 'gladiator-gauntlet', q: 'The Gladiator\'s gauntlet: each round one rank meaner.', arena: 'ember', size: L,
    blue: [H('gladiator', 1)], red: [F('hellhound', 3)],
    waves: [{ side: 'red', k: 'hellhound', n: 2, rank: 1, when: 'cleared' }, { side: 'red', k: 'devil', n: 1, rank: 1, when: 'cleared' }, { side: 'red', k: 'demon', n: 1, rank: 2, when: 'cleared' }], tune: 'red' },
  { id: 'cleric-holdout', q: 'A Cleric keeps one Old Guard standing as the horde keeps coming.', arena: 'warren', size: L,
    blue: [H('oldguard', 2), H('cleric', 3)], red: [F('goblinSpear', 4)],
    waves: [{ side: 'red', k: 'goblinSpear', n: 6, at: 12 }, { side: 'red', k: 'hobgoblin', n: 4, at: 25 }, { side: 'red', k: 'orc', n: 2, at: 40 }, { side: 'red', k: 'ogre', n: 1, rank: 1, at: 55 }], tune: 'red' },

  // ---- which one does it best (a series: the same set-up, one hero swapped each round)
  ...['cleric', 'druid', 'shaman', 'waterMage', 'valkyrie', 'chef', 'grandpa', 'enchantress', 'seer', 'bard'].map((hl) => ({
    id: 'heal-' + hl, series: 'heal-off', q: 'Which healer keeps the same Old Guard alive longest against a Major Ogre?', arena: 'warren', size: S,
    blue: [H('oldguard', 1), H(hl, 2)], red: [F('ogre', 1, 2)], limit: 240 })),
];

if (import.meta.url === url.pathToFileURL(process.argv[1]).href) {
  const dir = path.join(ROOT, 'scenarios'); fs.mkdirSync(dir, { recursive: true });
  // tools/show20/tuned.json (scan.mjs --autotune): a factor on every count of the scenario's "tune" side
  const tf = path.join(ROOT, 'tools/show20/tuned.json'), tuned = fs.existsSync(tf) && !process.argv.includes('--raw') ? JSON.parse(fs.readFileSync(tf, 'utf8')) : {};
  for (const s of SCENARIOS) {
    const m = tuned[s.id];
    if (m && s.tune) { for (const st of [...(s[s.tune] || []), ...(s.waves || []).filter((w) => w.side === s.tune)]) st.n = Math.max(1, Math.round(st.n * m)); s.tuned = m; }
    fs.writeFileSync(path.join(dir, s.id + '.json'), JSON.stringify(s, null, 1) + '\n');
  }
  console.log(SCENARIOS.length, 'scenarios ->', dir);
}
