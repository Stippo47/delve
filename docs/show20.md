# Round 20, lane show20: fights worth filming (no words)

The designer, word for word: "My main goal for you is to go through witg plan to make this an autobattler we can make
entertaining video of (no dialogue), think up interesting scenarios to watch".

Three parts: a list of staged fights, ranked by how long they stay in doubt; a video mode that films one as a
phone-shaped clip; six finished clips.

## What was asked, and what was done

**"think up interesting scenarios to watch"**: 42 staged fights in `scenarios/` (written by
`tools/show20/make-scenarios.mjs`), each with the question a viewer wants answered and an exact set-up. Every one was run
headless on many seeds and the counts tuned so each side has a real chance; the ranked table is below.

**"make this an autobattler we can make entertaining video of (no dialogue)"**: a video mode (`?video=1`), a seed
search that finds a scenario's most dramatic run, and a film tool. The six clips are in `docs/clips/show20/`
(berserker-ring.mp4 shows all of it: card 0 to 3.4 s, framed fight, the half-speed last blow at about 34 s, the replay,
the crown).

The lead's brief, part by part:
- Scenarios with a question, an exact set-up, a length and how often it's close, run many times headless and ranked:
  the table below (42 scenarios, 24 seeds each, on 0.48.0).
- Features that don't exist yet are marked for later (below the table). Name tags were built here (the comment tool's
  file plugs in); misses arrived with 0.48.0 and the ranking was re-measured on it; survivors mode is left to survive20.
- Video mode: 9:16, no HUD; a camera that frames the fight; side labels (faces, names, dots or a count, a strength bar)
  and a title card in pictures and digits only; an optional name tag over any unit, from the scenario or a names file.
  Seeds replay exactly (checked on every clip); `film.mjs --find` searches seeds headless for the most dramatic run and
  films it.
- Six clips, 33 to 60 s, watched frame by frame (start, middle, last blow, replay, crown); three others filmed and not
  kept, with the reason.

New files the game loads: `js/show.js`, `js/video.js` (only imported by main.js; video mode is off unless `?video=1`).
Shared files touched, each line marked `(round 20, lane show20: ...)`: js/battle.js (no stack cap, room size, props and
time limit for a staged fight; `run.hold` keeps a fight going while a wave is still to come), js/main.js (video mode
hooks in drawRun, `GAME.startShow`), js/render.js (`view.camSlack`, only set in video mode). `scenarios/*.json` are
fetched only in video mode.

## The drama measure

Each fight is sampled four times a second: each side's **strength**, the share of its health still standing (its
fighters up, plus any waves still to come). From that track, for one run:

- **late**: the last moment the result was still in doubt (the two sides within 0.2 of each other, or the eventual loser
  ahead), as a share of the fight. 1 = in doubt to the very end.
- **close**: how little the winner had left (1 - its strength at the end).
- **leads**: lead changes (the gap crossing 0.1 the other way), counted up to 3.
- **back**: the comeback, how far the eventual winner was behind at its worst.

drama = 0.35 late + 0.3 close + 0.15 leads/3 + 0.2 back (0 to 1). A fight that runs out of time scores half.

A scenario's **score** = fairness x mean drama, fairness = 4p(1-p) with p Blue's share of wins: 1 when it's 50/50,
0 when one side always wins. "Close runs" is the share of runs with drama 0.45 or more.

## The scenarios, ranked (measured on 0.48.0, with misses and sidesteps)

42 scenarios, 24 seeds each (seeds 20000-20023), in Node: `node tools/show20/scan.mjs --n 24 --seed0 20000`.
Counts on the side marked `tune` were scaled by `--autotune` on 0.48.0 (12 seeds a step) until Blue won about half;
the numbers below are a fresh 24 seeds, so a tuned 50/50 can land anywhere from 8 to 16. Tiers are hero builds
(tier 1 = the first shell with every ability, tier 3 = the whole web). "Length" is the fight alone; a clip adds 3.4 s of
title card, the replay and 3 s of crown.

The ten heal-* rows are one series (the heal-off): the same Old Guard and Major Ogre, one healer swapped in. Each is fair
on its own; the series' question is how long each lasts, which wants the montage tool (below).

| # | Scenario | The question *(the hook)* | Set-up (exact) | Length, median (range) | Blue wins | Close runs | Mean drama | Score |
|---|---|---|---|---|---|---|---|---|
| 1 | **samurai-waves** | How many waves can one Samurai clear? *(escalation: each wave meaner, one hero)* | Blue: Samurai (tier 1). Red: 2 Goblin. Waves (red): 3 Goblin when cleared, 2 Bandit when cleared, 1 Greatsword Bandit when cleared, 1 elite Bandit Brute when cleared. Arena spire, room 1280x960. | 39.8s (34-43.9) | 12/24 | 100% | 0.69 | 0.69 |
| 2 | **berserker-ring** | A Berserker gets stronger as he bleeds: does he break the hobgoblin ring? *(underdog; he hits harder as he bleeds, so a late comeback is built in)* | Blue: Berserker (tier 1). Red: 6 Hobgoblin. Arena warren, room 1280x960. Start: blue centre, red ring. | 27.9s (21.4-31) | 11/24 | 92% | 0.69 | 0.69 |
| 3 | **heal-enchantress** | Which healer keeps the same Old Guard alive longest against a Major Ogre? *(series: which healer lasts longest (one round of the heal-off))* | Blue: Old Guard (tier 1) + Enchantress (tier 2). Red: major Ogre. Arena warren, room 960x480. | 102.6s (39.4-129.3) | 13/24 | 96% | 0.69 | 0.68 |
| 4 | **heal-cleric** | Which healer keeps the same Old Guard alive longest against a Major Ogre? *(series: which healer lasts longest (one round of the heal-off))* | Blue: Old Guard (tier 1) + Cleric (tier 2). Red: major Ogre. Arena warren, room 960x480. | 106.6s (55.6-162.5) | 12/24 | 96% | 0.68 | 0.68 |
| 5 | **wurm-villagers** | The Sand Wurm against a village of 80: can numbers bring it down? *(a boss against a crowd: spectacle, the count falling)* | Blue: 80 Villager. Red: The Sand Wurm. Arena dunes, room 1760x1440. | 46.5s (35.1-57.1) | 10/24 | 100% | 0.69 | 0.68 |
| 6 | **bomb-rush** | A goblin bomb squad charges four heroes. *(chain reaction: bombs setting off bombs)* | Blue: Paladin (tier 1) + Archer (tier 1) + Cleric (tier 1) + Frost Mage (tier 1). Red: 38 Suicide Bomber + 15 Goblin Bomber. Arena warren, room 1280x960. | 86.7s (11.9-120) | 13/24 | 83% | 0.63 | 0.63 |
| 7 | **heal-chef** | Which healer keeps the same Old Guard alive longest against a Major Ogre? *(series: which healer lasts longest (one round of the heal-off))* | Blue: Old Guard (tier 1) + Chef (tier 2). Red: major Ogre. Arena warren, room 960x480. | 87.1s (43.6-112.7) | 13/24 | 100% | 0.63 | 0.63 |
| 8 | **mob-goblins** | The Mob (four peasants, one fighter) against a goblin mob. *(crowd against crowd (four bodies as one fighter))* | Blue: The Mob (tier 1). Red: 11 Spear Goblin. Arena warren, room 1280x960. | 34.3s (22.2-41.3) | 12/24 | 79% | 0.63 | 0.63 |
| 9 | **frost-shatter** | Three Frost Mages freeze the skeletons: shatter them before they arrive? *(freeze and shatter before they arrive)* | Blue: 3 Frost Mage (tier 1). Red: 31 Spear Bandit. Arena frost, room 1500x700. Start: blue far, red far. | 34.4s (17.8-55.1) | 15/24 | 83% | 0.64 | 0.60 |
| 10 | **peasant-revolt** | Six villagers with pitchforks against a Major Bandit Brute. *(underdogs in numbers; who breaks first)* | Blue: 6 Villager. Red: major Bandit Brute. Arena wildwood, room 1280x960. | 30.2s (20.6-41.2) | 11/24 | 83% | 0.60 | 0.60 |
| 11 | **haymaker-bandits** | The farmer on his hay bale against a whole bandit camp. *(one against a camp; the hay bale bowling them over)* | Blue: Haymaker (tier 1). Red: 7 Bandit + 7 Knife Bandit + 4 Spear Bandit. Arena wildwood, room 1280x960. Start: blue centre, red ring. | 29s (12.7-40.3) | 14/24 | 79% | 0.61 | 0.59 |
| 12 | **rats-paladin** | Can one Paladin outlast a ring of 73 rats closing in from every side? *(one against a horde; the ring closing)* | Blue: Paladin (tier 3). Red: 73 Rat. Arena sewers, room 1280x960. Start: blue centre, red ring. | 12.1s (5.5-18.6) | 15/24 | 83% | 0.62 | 0.58 |
| 13 | **necro-snowball** | Every bandit the Necromancer kills gets back up on his side. *(snowball: the fallen rise for the other side)* | Blue: Necromancer (tier 1) + Paladin (tier 1). Red: 14 Bandit + 5 Axe Bandit. Arena crypt, room 1280x960. | 29s (16.3-52.5) | 8/24 | 92% | 0.65 | 0.58 |
| 14 | **heal-druid** | Which healer keeps the same Old Guard alive longest against a Major Ogre? *(series: which healer lasts longest (one round of the heal-off))* | Blue: Old Guard (tier 1) + Druid (tier 2). Red: major Ogre. Arena warren, room 960x480. | 116.5s (40.3-147.1) | 16/24 | 92% | 0.64 | 0.56 |
| 15 | **bear-digger** | Bearskin against the Digger, who fights from under the ground. *(odd matchup; one fights from under the ground)* | Blue: Bearskin (tier 2). Red: Digger (tier 2). Arena dunes, room 960x480. | 53.2s (21.7-94.6) | 13/24 | 71% | 0.57 | 0.56 |
| 16 | **heal-bard** | Which healer keeps the same Old Guard alive longest against a Major Ogre? *(series: which healer lasts longest (one round of the heal-off))* | Blue: Old Guard (tier 1) + Bard (tier 2). Red: major Ogre. Arena warren, room 960x480. | 88.5s (25.7-109.2) | 10/24 | 75% | 0.57 | 0.56 |
| 17 | **villager-army-bard** | Does a Bard's song turn ten villagers into an army? *(a song turning the weak into an army)* | Blue: Bard (tier 1) + 10 Villager. Red: 14 Hobgoblin. Arena warren, room 1280x960. | 66.1s (34.9-103.9) | 9/24 | 54% | 0.54 | 0.51 |
| 18 | **assassins** | Three Shades hunt seven Archers: do the archers see them coming? *(hunters and hunted)* | Blue: 3 Shade (tier 2). Red: 7 Archer (tier 2). Arena ember, room 1280x960. | 64.2s (46.2-76.6) | 17/24 | 79% | 0.59 | 0.49 |
| 19 | **dragonborn-imps** | A Major Dragonborn against a cloud of imps. *(one big against a swarm)* | Blue: major Dragonborn. Red: 8 Imp. Arena ember, room 1280x960. Start: blue centre, red ring. | 113.8s (87.6-120) | 12/24 | 46% | 0.49 | 0.49 |
| 20 | **slime-split** | Every sludge slime the Pyromancer pops splits apart: can she burn faster than they multiply? *(chain reaction: kills make more foes)* | Blue: Pyromancer (tier 1). Red: 9 Sludge Slime. Arena sewers, room 1280x960. | 9.6s (6.1-17.000000000000316) | 10/24 | 50% | 0.49 | 0.48 |
| 21 | **heal-grandpa** | Which healer keeps the same Old Guard alive longest against a Major Ogre? *(series: which healer lasts longest (one round of the heal-off))* | Blue: Old Guard (tier 1) + Grandpa Sickle (tier 2). Red: major Ogre. Arena warren, room 960x480. | 48.7s (11.2-80.1) | 6/24 | 71% | 0.58 | 0.43 |
| 22 | **bone-king** | Four heroes against the Bone King. *(a boss fight)* | Blue: Paladin (tier 1) + Archer (tier 1) + Cleric (tier 1) + Pyromancer (tier 1). Red: 2 The Bone King + 8 Bone Archer. Arena crypt, room 1280x960. | 114.1s (94-120.01666666666114) | 6/24 | 63% | 0.58 | 0.43 |
| 23 | **mirror-party** | The same four heroes on both sides: pure chaos decides it. *(mirror: pure chance, lead changes)* | Blue: Paladin (tier 2) + Archer (tier 2) + Cleric (tier 2) + Pyromancer (tier 2). Red: Paladin (tier 2) + Archer (tier 2) + Cleric (tier 2) + Pyromancer (tier 2). Arena crypt, room 1280x960. | 46.3s (27.7-110.2) | 15/24 | 46% | 0.46 | 0.43 |
| 24 | **werewolf-pack** | Is the Werewolf the pack leader, or the pack's dinner? *(one against a pack)* | Blue: Werewolf (tier 1). Red: 13 Dire Wolf. Arena wildwood, room 1280x960. Start: blue centre, red ring. | 17.6s (9.8-36.3) | 7/24 | 50% | 0.46 | 0.38 |
| 25 | **falcon-potions** | A Falconer's bird against an Alchemist's bottles. *(odd matchup to bet on)* | Blue: Falconer (tier 2). Red: Alchemist (tier 2). Arena warren, room 960x480. | 39.7s (25.7-68.5) | 19/24 | 54% | 0.47 | 0.31 |
| 26 | **mirror-samurai** | Samurai against Samurai, one blade each. *(mirror duel, one decisive blow)* | Blue: Samurai (tier 3). Red: Samurai (tier 3). Arena spire, room 960x480. | 6.8s (4.9-9.3) | 11/24 | 13% | 0.30 | 0.30 |
| 27 | **titans** | Major Yeti against Major Troll: who's the bigger beast? *(two giants, slow heavy blows)* | Blue: elite Yeti. Red: major Troll. Arena frost, room 960x480. | 80s (33.9-115.3) | 20/24 | 58% | 0.53 | 0.29 |
| 28 | **momma-spider** | Momma Spider and her brood against a small party. *(a boss and her brood)* | Blue: Dame (tier 2) + Javelin Huntress (tier 2) + Druid (tier 2). Red: 2 major Momma Spider + 14 Hunter Spider. Arena frost, room 1280x960. | 57.1s (40.5-68.3) | 21/24 | 79% | 0.63 | 0.28 |
| 29 | **sniper-duel** | Marksman against Crossbowman across a room full of cover. *(hide and peek across cover)* | Blue: Marksman (tier 3). Red: Crossbowman (tier 3). Arena crypt, room 1280x960, 8 props. Start: blue far, red far. | 8.6s (4.5-23) | 18/24 | 33% | 0.37 | 0.28 |
| 30 | **glass-cannons** | Two Marksmen against three walls of shield: do they shoot through before the shields arrive? *(a race: shots against the walk in)* | Blue: 2 Marksman (tier 1). Red: 3 Bulwark (tier 1). Arena spire, room 1500x700. Start: blue far, red far. | 27.3s (16.3-36.4) | 20/24 | 54% | 0.48 | 0.27 |
| 31 | **monk-ogre** | One Monk, bare fists, against elite ogres. *(small against huge)* | Blue: Monk (tier 3). Red: 3 elite Ogre. Arena warren, room 960x480. | 31.3s (12.1-107.4) | 4/24 | 50% | 0.46 | 0.25 |
| 32 | **cleric-holdout** | A Cleric keeps one Old Guard standing as the horde keeps coming. *(a clutch heal holding the line as waves come)* | Blue: Old Guard (tier 2) + Cleric (tier 3). Red: 7 Spear Goblin. Waves (red): 10 Spear Goblin at 12s, 7 Hobgoblin at 25s, 3 Orc at 40s, 2 elite Ogre at 55s. Arena warren, room 1280x960. | 120s (87.2-120.01666666666114) | 12/24 | 8% | 0.21 | 0.21 |
| 33 | **heal-waterMage** | Which healer keeps the same Old Guard alive longest against a Major Ogre? *(series: which healer lasts longest (one round of the heal-off))* | Blue: Old Guard (tier 1) + Water Mage (tier 2). Red: major Ogre. Arena warren, room 960x480. | 65.3s (59-91) | 20/24 | 29% | 0.38 | 0.21 |
| 34 | **farmer-witch** | The farmer against the Witch: pitchfork or curse? *(odd matchup to bet on)* | Blue: Haymaker (tier 2). Red: Witch (tier 2). Arena wildwood, room 960x480. | 16s (11.4-26.4) | 3/24 | 17% | 0.24 | 0.10 |
| 35 | **heal-shaman** | Which healer keeps the same Old Guard alive longest against a Major Ogre? *(series: which healer lasts longest (one round of the heal-off))* | Blue: Old Guard (tier 1) + Shaman (tier 2). Red: major Ogre. Arena warren, room 960x480. | 92.9s (26.3-147.5) | 1/24 | 67% | 0.53 | 0.09 |
| 36 | **farmer-bandit** | The farmer finally catches the Bandit who robs him. *(odd matchup to bet on)* | Blue: Haymaker (tier 2). Red: Bandit (tier 2). Arena wildwood, room 960x480. | 12.6s (9.4-25.2) | 1/24 | 42% | 0.40 | 0.06 |
| 37 | **tanks-vs-casters** | A wall of tanks walks into a storm of spells. *(a slow wall walking into fire)* | Blue: Paladin (tier 2) + Old Guard (tier 2) + Dame (tier 2). Red: Pyromancer (tier 2) + Frost Mage (tier 2) + Storm Mage (tier 2). Arena frost, room 1280x960. Start: blue far, red far. | 52.7s (31.2-74.9) | 1/24 | 13% | 0.27 | 0.04 |
| 38 | **archers-troll** | Can three archers kite a troll before it reaches them? *(can they kite it: distance as the clock)* | Blue: 3 Archer (tier 2). Red: major Troll. Arena warren, room 1500x700. Start: blue far, red far. | 15.2s (11.6-18.9) | 24/24 | 0% | 0.19 | 0.00 |
| 39 | **gladiator-gauntlet** | The Gladiator's gauntlet: each round one rank meaner. *(escalation: rank by rank)* | Blue: Gladiator (tier 1). Red: Hellhound. Waves (red): 1 elite Hellhound when cleared, 1 elite Devil when cleared, 1 major Demon when cleared. Arena ember, room 1280x960. | 18.7s (12.3-28.8) | 0/24 | 0% | 0.17 | 0.00 |
| 40 | **speed-vs-armour** | Three quick Twinfangs against two Bulwarks: speed or steel? *(speed or steel)* | Blue: 3 Twinfang (tier 2). Red: 3 Bulwark (tier 2). Arena warren, room 960x480. | 35.4s (23.6-42.2) | 24/24 | 21% | 0.38 | 0.00 |
| 41 | **heal-seer** | Which healer keeps the same Old Guard alive longest against a Major Ogre? *(series: which healer lasts longest (one round of the heal-off))* | Blue: Old Guard (tier 1) + Seer (tier 2). Red: major Ogre. Arena warren, room 960x480. | 58.3s (42.2-80.1) | 24/24 | 42% | 0.45 | 0.00 |
| 42 | **heal-valkyrie** | Which healer keeps the same Old Guard alive longest against a Major Ogre? *(series: which healer lasts longest (one round of the heal-off))* | Blue: Old Guard (tier 1) + Valkyrie (tier 2). Red: major Ogre. Arena warren, room 960x480. | 40s (24.5-50.7) | 0/24 | 58% | 0.44 | 0.00 |

### Marked for later (need features that don't exist yet; not built here)

- **Dodge or die** (needs misses and dodges, agile20, now in 0.48.0): a Twinfang alone against six archers' volleys,
  every arrow that misses a visible near thing. Ready to stage now that 0.48 is in; not yet tuned.
- **Survive the night** (survive20's survivors mode): one hero, endless waves, gold picked up buys skills; the question
  is how long. Needs that mode's open room and gold.
- **Commenters' army** (name tags, built here; needs the comment lane's names file): twenty villagers each named after
  a commenter against a Major Bandit Brute; who lands the last blow? `--names` already puts the names on.
- **The bracket** (tourney20's tournaments): eight heroes, a running bracket of one-on-ones, one short clip per round
  with the faces moving up the tree. Needs a series/montage tool.
- **The heal-off and "who lasts longest against the boss"**: the heal-* scenarios here, filmed round by round and cut
  together with a tally of faces and times. Needs the same montage tool.
- **Free-for-all, king of the hill**: three or more sides, or a zone to hold. The battle knows two teams.

## The clips (docs/clips/show20/)

Six kept, out of nine filmed (all 1080x1920, 30 fps, silent). Each: title card 0 to 3.4 s, the fight, the last
second before the killing blow at half speed, a closer replay of the last 2.5 s at half speed (rewind sign top right,
dark bars), then the crown. Every one "replays exactly" (the filmed fight ended on the same sim step as the searched one,
and the replay on that same step again). Found with `--find 30-40` on 0.48.0.

| Clip | Length | Seed | What happens (seconds in the clip) |
|---|---|---|---|
| berserker-ring.mp4 | 45.7 s | 4026 | A Berserker (tier 1) in a ring of six hobgoblins. Both sides go down together; at 32 s he is on a sliver against two on slivers; the last blow at about 34 s; replay 35 to 41 s; crown. Blue won, drama 0.85. |
| wurm-villagers.mp4 | 59.5 s | 9020 | Eighty villagers against the Sand Wurm. The crowd melts (x20 by 25 s), the Wurm is on a sliver by 44 s with three villagers left; two left when it falls (about 48 s); replay to 55 s. Blue won, drama 0.82. |
| rats-paladin.mp4 | 32.9 s | 2036 | 73 rats in a ring close on a Paladin (tier 3). He wins with almost no health left: last rat at about 21 s, replay 22 to 28 s. Blue won, drama 0.84. |
| peasant-revolt.mp4 | 44.6 s | 5027 | Six villagers against a Major Bandit Brute, who burns. Three left at 30 s, the Brute low; he takes the last one at about 33 s; the replay (34 to 40 s) shows one villager against him alone. Red won, drama 0.80. |
| samurai-waves.mp4 | 50.1 s | 10031 | A Samurai (tier 1) against waves that come when the last is down: goblins, bandits, a greatsword bandit, an elite Bandit Brute. He falls to the Brute in the last wave (about 38 s). Red won, drama 0.78. The label's dots count the waves still to come. |
| frost-shatter.mp4 | 49.6 s | 11038 | Three Frost Mages against 31 spear bandits charging from the far end: ice walls and freezes thin them (x26 at 12 s, x13 at 30 s) but the last spear bandit, on a sliver, takes the last mage (about 38 s). Red won, drama 0.81. |

Not kept (in `not-kept/`): mirror-party (good chaos, but on 0.48 it ranks 23rd: many runs end one-sided), farmer-bandit
(on 0.48 the Bandit wins 23 of 24: no longer a fair bet), mob-goblins (the Mob and the goblins are small and sparse on
screen: reads weak), necro-snowball (before 0.48: the two heroes vanish under a pile of bandits; nothing to see).
`names-test.png` is a still of the name tags (made-up names from a test file, not from the comment tool).


## How to use it

- Look at one in a browser: `http://localhost:8981/?video=1&scn=rats-paladin&seed=2012` (the scenario file's name, or a
  path). `&slow=STEP` slows the second before that sim step to half speed (the film tool fills it in: the last blow),
  `&vspeed=1.5` plays a long fight faster, `&card=0`, `&labels=0`, `&tags=0` turn the title card, the side labels and
  the name tags off. `&scnj=<base64url JSON>` takes the scenario in the address itself.
- Rank them: `node tools/show20/scan.mjs [ids] --n 24 --out x.json` (Node). Tune one:
  `node tools/show20/scan.mjs <id> --autotune` (scales every count on its `tune` side until Blue wins about half;
  the factor lands in `tools/show20/tuned.json`, which `make-scenarios.mjs` applies).
- Film one: `node tools/show20/film.mjs <id> --find 40 --seed 4000 --len 15-50` searches 40 seeds in headless Edge,
  takes the most dramatic that ends in that many seconds (`--want blue|red` for a given winner), films it at
  1080x1920 30 fps with the killing blow at half speed, and checks the filmed fight ended on exactly the same step as
  the searched one ("replays exactly"). `--seed N` alone films that seed. `--speed 1.5` for a long fight.
- Commenters' names: `--names <path>` hands the comment tool's file (format `delve-names/1`, `{ names: [{ kind, name,
  platform }] }`) to the page. Each row's name goes over a unit of that kind with no name yet (Blue's first); a row for a
  kind still to come in a wave waits for it; a row for a kind that never shows is dropped. The file is read where it
  is and never copied into the repo. In a browser for testing: `&namesj=<base64url of the file>`. A scenario can also
  carry its own `tags` ([{ side, k, i, name }]).

Scenario file: `{ id, q, arena, size: [W, H], obstacles, limit, blue: [{ k, n, rank, tier }], red: [...],
form: { blue|red: 'line' | 'ring' | 'centre' | 'far' }, waves: [{ side, k, n, rank, at | when: 'cleared' }], tags,
card, labels, tune }`. Hero stacks with no tier fight at tier 2 (the same build everywhere, whatever the save holds).

## Calls I made

- **The seed is searched in the browser that films, not in Node.** Node and Edge compute Math.sin and the like to a
  different last digit (tools/show20/probe.mjs found them part on the first step: the ring's starting places), and a
  fight is chaotic, so a Node seed doesn't replay in a browser. Node ranks the scenarios (statistics don't need the exact
  fight); `film.mjs --find` searches seeds in headless Edge and films the one it found, and checks the ending step
  matches. Every clip here says "replays exactly". A seed found on this PC's Edge may not replay the same on the iPhone
  (Safari's maths); that doesn't matter for filming.
- **Ranking**: fairness x mean drama (above). A one-sided scenario scores 0 however exciting a single run is; the film
  tool then picks the single most dramatic run of a fair scenario.
- **Counts tuned, not hand-set**: `--autotune` scales every count on one side until Blue wins about half. Hordes against a
  tier-3 hero needed hundreds of units (a tier-3 Berserker beat 230 hobgoblins), so horde scenarios use tier-1 heroes.
- **Frame**: 1080x1920 (360x640 at 3x), 30 fps, H.264. The game's own portrait mode (the room turned a quarter) is the
  vertical frame; Blue starts at the bottom, Red at the top, as their labels.
- **No words but unit names**: the title card is the two line-ups (faces, names, "x100"), crossed blades, then 3, 2, 1
  as big digits; the end is a crown over each winner still standing and over the winning side's faces. Labels show
  faces, the name (dropped when it doesn't fit), a dot per unit (or a count for a crowd) and a bar of strength left.
- **Killing blow at half speed**: the second before the last blow and a third of a second after play at half speed. The
  fight still takes the same 1/60 s steps (each frame takes one step instead of two), so it stays exact.
- **After the last blow the room keeps moving** (the winners stand about) for 3 seconds under the crown, instead of the
  frozen last frame.
- **Team colours only for mirrors**: when the same hero is on both sides (mirror-party, mirror-samurai), Blue's wear
  blue and Red's red (tint20's colours). Elsewhere everyone looks as drawn; a scenario can set its own `tints`.
- **The camera** frames where the sides meet: each unit weighs by how near its nearest enemy is (stragglers count for
  little), each side weighs the same, a lone hero or a boss is always kept in, and it zooms so most of the fight fits
  between the labels. It may go past the room's wall by the labels' height so a unit fighting by the wall isn't under
  a label (render.js `view.camSlack`, only in video mode).
- **Heal-off and other series** (the same set-up, one hero swapped per round) are in as scenarios (heal-*), ranked one
  by one; the montage that would string them into one video isn't built (below).
- **Draws and time-outs** count as half as dramatic; scenarios that often time out rank low for that reason.

## Not done, and why

- **Series videos** (the heal-off, which hero lasts longest against a boss, a running bracket): the fights are there as
  scenario files, but a tool that films each round and strings them together with a running tally isn't built.
- **Sound**: the clips are silent (Edge runs muted, and the recording is frame by frame, so the game's own sounds would
  need to be rendered offline from the fight's events).
- **Survivors-mode scenarios** (a hero against endless waves picking up gold) wait for survive20's mode; here the
  closest are the wave scenarios (samurai-waves, gladiator-gauntlet, cleric-holdout), finite and cleared one by one.
- **A free-for-all** (three or more sides) and **king of the hill** need the battle to know more than two teams.
- Some scenarios stayed one-sided whatever the count (see the table's 0 scores): slime-split (the Pyromancer's fire
  chains through the sludge however many there are) and the ones marked so. Kept in the list as found, not filmed.

## What would make the videos better next

1. **Sound** (the biggest gap): hits, the crowd of rats squeaking, the crown's fanfare. Render it from the fight's
   events offline (the sim already says who hit whom when) and mix it under the clip with ffmpeg.
2. **A replay of the key moment**: the same fight can be stepped again from the start to any step, exactly, so the
   film tool can re-show the last 3 seconds at quarter speed, closer in, after the crown. Cheap to add now.
3. **Slow-motion at quarter speed on the killing blow** with a short zoom-in on the unit that dealt it (now half speed,
   no zoom).
4. **Series and brackets**: film each round, then one clip with a running scoreboard of faces (the heal-off, the
   tournament lane's brackets).
5. **Name tags from real comments** (the comment lane's file plugs straight in with --names) and a "your name next
   video" end beat (faces only, no words).
6. **A hook in the first second**: start on the most dramatic moment for one second, then cut to the title card ("how
   did it come to this?").
7. **Big-number moments**: a crit or a kill streak shown as a pop of the attacker's face at the side, so a viewer sees
   who is carrying the fight without words.
