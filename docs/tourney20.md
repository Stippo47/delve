# Round 20, lane tourney20: tournaments and role tests (0.45.0, re-run on 0.48.0)

The designer asked, word for word: "Also run the tournaments to see the best hero's. As well as ones that test the same
unit type (caster, tank, support, skirmishes, etc) in different situations. Example which healer keeps an ally alive the
longest."

Measurement only: nothing in `js/` was changed. 55,444 fights in battle mode (all 60 heroes), 22 minutes on 7 threads,
first on 0.45.0, then the same events and seeds on 0.48.0 (agile20 merged: misses, sidesteps, landed damage x1.6, heals
x1.3), 11 minutes. The sections below are the 0.45.0 run; **"0.45.0 against 0.48.0: what moved"** is the re-run.

- Side by side: `docs/tourney20/compare-0.45.0-0.48.0.md`; the 0.48.0 tables: `docs/tourney20/results-0.48.0.md`, page
  `docs/tourney20/0.48.0.html` (with a "Was" column against 0.45.0); the 0.45.0 page stays as `docs/tourney20/0.45.0.html`.
  `index.html` is the latest run (0.48.0).

- Full tables, every hero, every test: `docs/tourney20/results-0.45.0.md`
- The same as a page with sortable tables and a role filter: `docs/tourney20/index.html` (open it from the worktree
  server, e.g. `http://localhost:8983/docs/tourney20/index.html`; it is one self-contained file and works opened directly too)
- Every fight, compact: `docs/tourney20/data/0.45.0.json`; the tables as data: `docs/tourney20/data/summary-0.45.0.json`

## Re-running it (for agile20's version, or any later one)

    node tools/tourney20/run.mjs                          # everything: about 20 minutes on 7 threads
    node tools/tourney20/run.mjs --quick                  # a third of the seeds, about 7 minutes
    node tools/tourney20/run.mjs --label agile20 --compare 0.45.0   # adds a "Was" column against this run
    node tools/tourney20/run.mjs --only heal,duel3        # some events only (prefixes work)
    node tools/tourney20/film.mjs <out.mp4> --a mob:3 --b telekinetic:3 --seed N   # film any fight it played

The seeds come from the event and hero names, so a re-run plays the same draws and the change between versions is the
game's, not luck. The tool only uses battle.js (`newBattle`, `updateBattle`, `callBattle`, `summarizeBattle`), heroes.js
and the round 16 `AUDIT` hook, so it runs on agile20's branch as is. Files: `tools/tourney20/` (lib: one fight;
events: what is played; run: the threads and the cups; analyze/report: the tables; film: clips; `_cal*.mjs`: the
calibration scripts that picked each test's foes).

## What was played

The round 16 plan ("1v1 at I-III, 2v2 with a Paladin each side, a three-foe group bracket, bosses scaled; health margin
breaks ties"), all of it:

| Event | Setup | Fights |
|---|---|---|
| 1v1, tiers I, II, III | every hero against every other hero, 6 fights a pair (3 as Blue, 3 as Red) | 10,620 a tier |
| 2v2 | every hero with a tier III Paladin against every other hero with a Paladin, 4 a pair | 7,072 |
| Groups | alone (tier III) against eight three-major groups, one per dungeon, at that dungeon's strength | 2,880 |
| Bosses | alone against 12 bosses at their own strength, at tier II and at tier III | 2,880 each |
| Cups | a knockout of each 1v1 round robin's top 16, best of 7 | 15 matches a tier |
| Role tests | 16 tests, every hero (so an outsider who does a role's job better shows up), 6-16 fights each | 9,000 |

Win rate counts a draw as half; health margin (my side's health left minus theirs) breaks ties. Each table has a 95%
range for the win rate and a "could be" column: the places a hero could really hold given that range. In the 1v1 tables
a hero has 354 fights, so the range is about ±5 points: places 1-5 and the bottom 5 are solid, the middle 30 blur into
each other. Sides are fair: Blue wins 50.1-50.5% of 1v1 fights overall.

Role tests that measure survival use dummy foes: they get 5x health and are healed back to full whenever they drop
below half, so they are never finished and the thing measured (the Paladin falling) always happens. Their damage, speed
and moves are the game's. (A first version just gave them 100x health; poison's sickness and bleed go by a share of
health, so poisoners "dealt" 75,000 damage. The refill keeps those shares true.)

## The best heroes

Averaged over the six brackets that separate heroes (the tier III boss bracket doesn't: 10 heroes win every fight):

| # | Hero | Role | Average | 1v1 I | 1v1 II | 1v1 III | 2v2 | Groups | Bosses II |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Digger | melee | **84%** | 73% | 78% | 96% | 96% | 83% | 77% |
| 2 | Javelin Huntress | ranged | **81%** | 90% | 81% | 74% | 78% | 85% | 75% |
| 3 | Crossbowman | ranged | **81%** | 82% | 89% | 88% | 87% | 85% | 52% |
| 4 | Shade | skirmish | **80%** | 97% | 91% | 86% | 22% | 92% | 94% |
| 5 | Monk | melee | **79%** | 61% | 94% | 83% | 53% | 92% | 88% |
| 6 | Pirate | skirmish | **78%** | 54% | 81% | 81% | 70% | 85% | 96% |
| 7 | Samurai | melee | **76%** | 85% | 89% | 74% | 66% | 71% | 73% |
| 8 | Warhelm | melee | **76%** | 94% | 89% | 85% | 73% | 48% | 67% |
| 9 | Archer | ranged | **75%** | 83% | 78% | 75% | 64% | 79% | 73% |
| 10 | Grenadier | ranged | **74%** | 71% | 70% | 76% | 86% | 85% | 56% |
| ... | | | | | | | | | |
| 53 | Dame | tank | 25% | 29% | 36% | 27% | 27% | 0% | 31% |
| 54 | Quartermaster | support | 25% | 33% | 29% | 21% | 25% | 0% | 39% |
| 55 | Shaman | support | 23% | 12% | 21% | 10% | 10% | 19% | 67% |
| 56 | Druid | support | 21% | 12% | 17% | 17% | 16% | 15% | 50% |
| 57 | Tower | tank | 21% | 32% | 8% | 17% | 22% | 11% | 33% |
| 58 | Bard | support | 17% | 10% | 4% | 5% | 15% | 27% | 43% |
| 59 | Griffon | tank | 14% | 32% | 16% | 7% | 1% | 0% | 25% |
| 60 | Valkyrie | support | 5% | 1% | 0% | 0% | 6% | 0% | 21% |

Bracket leaders (95% range in brackets):

- 1v1 tier I: Shade 97% (95-99), Warhelm 94%, Gladiator 90%, Javelin Huntress 90%, Samurai 85%. Cup: **Shade** (beat Gladiator 6-1 in the final).
- 1v1 tier II: Monk 94% (91-96), Shade 91%, Crossbowman 89%, Samurai 89%, Warhelm 89%. Cup: **Shade** (beat Warhelm 7-0).
- 1v1 tier III: Digger 96% (93-98), Telekinetic 95% (92-97), Crossbowman 88%, The Mob 88%, Shade 86%. Cup: **Telekinetic** (beat The Mob 4-3).
- 2v2 with Paladins: Digger 96%, Telekinetic 96%, Crossbowman 87%, Grenadier 86%, Earth Mage 85%.
- Alone against three majors: Clockmaker 98%, Alchemist 96%, Monk 92%, Shade 92%, then a pack at 85%.
- Bosses at tier II: Pirate 96%, Shade 94%, Werewolf 90%, Gladiator 88%, Monk 88%.

By role (average win rate): ranged and skirmishers lead everywhere (1v1 III: melee 69, skirmish 64, ranged 63, caster
49, support 29, tank 29); alone against groups, tanks average 11%.

## Role tests: one question each

Every hero played every test; "in role" is the table read within the role. Seconds are the mean over the fights; ± is
the standard error.

### Healers (and supports)

| Question | Best supports | Best of all heroes | Paladin alone |
|---|---|---|---|
| Which healer keeps a Paladin alive longest against the Bone King and two major Mace Skeletons? | **Clockmaker 216 s**, Enchantress 164, Cleric 119, Grandpa Sickle 114 | Clockmaker 216, Plague Doctor 191, Jester 189, Telekinetic 182 | 29 s |
| ... against a swarm of eight elite skeletons? | **Clockmaker 213 s**, Grandpa Sickle 207, Bard 155, Enchantress 147 | Plague Doctor 236, Clockmaker 213, Paladin 209 | 40 s |
| ... against two major Golems (very heavy blows)? | **Clockmaker 240 s** (never fell), Grandpa Sickle 151, Seer 146, Cleric 110 | Clockmaker 240, Digger 233, Plague Doctor 217, Slinger 213 | 21 s |
| ... against three major Cobras (poison)? | **Shaman 200 s**, Clockmaker 165, Enchantress 156, Water Mage 133 | Paladin 240, Plague Doctor 240, Shaman 200 | 32 s |
| Which fourth hero raises a Paladin, Archer and Pyromancer's win rate the most (against a Spire group)? | **Clockmaker 94%**, Bard 56%, Seer 50%, Enchantress 38% | Plague Doctor 94%, Clockmaker 94%, Twinfang 88%, Digger 88% | the three alone: 0% |

The answer to the designer's example: **the Clockmaker**, in three of the four pressures, and by a mile; it does it
with little healing (1,190 against the Cleric's 1,934 in the Bone King test): Rewind and Stop the Clock undo and freeze
the damage instead. Against poison the **Shaman** wins (its totem takes the blows). The classic healers sit in the
middle: Cleric is 3rd against the Bone King and 6th against the swarm; Druid, Chef and Beekeeper are near the bottom of
the supports in every pressure (Chef last in three of four).

### Tanks

| Question | Tanks, best first | Best of all heroes |
|---|---|---|
| Which tank stands longest alone against eight elite skeletons? | **Old Guard 189 s**, Tower 116, Warden 54, Dame 38, Paladin 33, Bulwark 26, Griffon 24 | Wildmane, Monk, Trapper, Clockmaker 240 (never fell) |
| Which tank keeps the Archer behind it untouched longest against four major frost wolves? | **Old Guard 111 s** (took 86% of the bites), Warden 87, Bulwark 62, Dame 59, Tower 57, Paladin 57, Griffon 53 | Old Guard 111, Witch 106, Plague Doctor 105 (the Archer alone: 27 s) |
| Which tank takes the most of the blows for an Archer and a Cleric? | **Griffon 94%**, Paladin 90, Warden 87, Tower 87, Bulwark 85, Dame 81, Old Guard 72 | Griffon 94, Granny Reaper 91, The Mob 90 |

### Damage (casters first; everyone measured)

| Question | Casters, best first | Best of all heroes |
|---|---|---|
| Who clears a pack of eight skeletons fastest, alone? | **Pyromancer 16 s**, Warlock 17, Earth Mage 19, Witch 20 ... Necromancer 41, Plague Doctor 49 | Berserker 10, Granny Reaper 14, Wildmane 15 |
| Who helps a Paladin bring down a major Golem fastest? | **Telekinetic 56 s**, Alchemist 74, Earth Mage 91 ... Necromancer never (240) | **Samurai 10 s**, Crossbowman 32, Marksman 37 (the Paladin alone: never) |
| Who wins alone when two major Jackal Guards rush them? | Telekinetic, Plague Doctor, Witch, Earth Mage, Air Mage 100% ... Warlock, Necromancer 0% | 100%: a dozen heroes |
| Who beats a major Golem alone, with the most health left? (melee) | Monk, Gladiator, Digger, Warhelm 100% (Monk loses 2% of its health) ... Wildmane 0% | |

### Skirmishers

| Question | Skirmishers, best first | Best of all heroes |
|---|---|---|
| Who reaches and kills two skeleton archers behind a spear skeleton fastest? | **Jester 20 s**, Bandit 20, Pirate 22, Shade 24, Twinfang 53 | Earth Mage 11, Air Mage 12, Crossbowman 12 |
| Who survives longest when four major hellhounds dive on them? | **Shade 135 s**, Pirate 75, Jester 21, Twinfang 20, Bandit 18 | Trapper 235, Clockmaker 222, Alchemist 163 |

## Surprising findings

Dead heroes:
- **Valkyrie** is dead: 0% in 1v1 at tiers II and III, 1% at tier I, 6% in 2v2, 0% against groups, last or next to last in
  every bracket. Her revive (Valkyrie's Call) goes off once in eight fights. She was moved to support in round 13 and
  plays like one with nothing to support.
- **Griffon** is the weakest tank: 7% in 1v1 III, 1% in 2v2, 0% against groups. It takes the most blows for a party
  (94%) but can't win or stand long (24 s alone, last of the tanks).
- **Bard, Druid, Shaman** win almost nothing (5-17% in 1v1 and 2v2). Expected for supports in a duel, but even with a
  Paladin beside them (2v2) they are bottom five, below the other supports (Cleric 52%, Clockmaker 77%).
- **Necromancer** is the weakest caster in every damage test: it never brings down the Golem with a Paladin in 4
  minutes, loses every fight against two Jackal Guards and wins 8% against groups.
- **Twinfang** is the weakest skirmisher: 13% in 1v1 III, 53 s to reach the back line (the others 20-24).
- **Grandpa Sickle at tier I**: 2% in 1v1 (38% at tier II): his tier I kit does almost nothing alone.

Broken (too strong for what they are):
- **Clockmaker** wins three of four healer tests and keeps a Paladin up for the full 4 minutes in 7 of 8 Bone King fights;
  it lifts a party from 0% to 94% (the next support 56%) and beats three majors alone 98% of the time. A support that
  also tops the group bracket.
- **Samurai** helps a Paladin bring a major Golem down in **10 s**; the next best hero takes 32 s and
  the next caster 56 s (Iaido and Crescent Cut, about 3,000 damage a fight).
- **Digger and Telekinetic** at tier III: 95-96% in 1v1 and in 2v2, both brackets. Telekinetic climbs the most from
  tier I (54%) to III (95%), Berserker too (11% at I, 46% at III, 100% of bosses at III).
- **Shade** is the best tier I and II duelist (97%, 91%) and best at surviving a dive, but drops to 22% in 2v2 next to a
  Paladin: something in a pair works against it (to look at).
- **Tier III heroes beat the bosses alone**: 10 heroes win every boss fight at tier III; the weakest (Bulwark) still 42%.
  At tier II the Great Engine is the wall (9% of heroes beat it), then Cinder 23%, Sand Wurm 30%, Winter Queen 33%; the
  Alpha 100%, Chieftain 98%, Elder Ent 93%.
- **Plague Doctor** keeps a Paladin alive better than most healers (191-240 s) with no healing ability: poison's
  sickness makes the foes weaker and slower.
- **Non-healers keep a tank alive**: Jester (189 s against the Bone King, no healing at all: Befuddle turns the blows),
  Telekinetic 182 s (pushes them off), Warden 169 s. The Paladin with a second Paladin never falls to poison.

Abilities that never matter (from casts over every bracket and test):
- Cast less than once in seven fights: **Valkyrie's Call** (0.13 a fight: it needs a fallen friend) and Granny Reaper's
  **Old Bones** (works through a hook). Every other cast ability went off at least once a fight somewhere.
- Ninja's Substitution, Jester's Befuddle and Werewolf's Frenzy show 0 casts because they are passive (a hook, not a
  cast); the tool marks them "passive" and doesn't count them. Their worth is in the round 16 with-or-without audit.
- 38 abilities are cast at least once a fight but make under 1% of their hero's damage and healing; most are buffs,
  dashes and controls, whose worth is not damage (see the Abilities tab; the round 16 worth audit measures those).

Two game bugs found (not fixed: measurement only; for the lead):
1. **Endless loop, Shaman's totem + Warlock's demon or Seer's omen**: 14 fights threw "Maximum call stack size exceeded"
   (Shaman v Warlock and Shaman v Seer, all tiers and 2v2). The totem's cover (kits2.js ~line 2799, `totemCover.taken`)
   sends the blow on to the totem with a new options object `{ noDodge, redirected, knock }`, dropping `proc` and
   `omenHit`; the Warlock's demon (kits2.js ~1372, `hit`) and the Seer's omen (~1607) then fire again on the totem, whose
   burst lands back on the covered friend, and so on. Fix: carry `proc: o.proc, omenHit: o.omenHit` (or all of `o`)
   into the redirected blow. Those 14 fights are left out of the tables (a few percent of three pairs).
   **On 0.48.0** agile20 already carries `proc` over (kits2.js ~2807), so Shaman v Warlock no longer loops (0 crashes
   in 120 tries); Shaman v Seer still does (4 crashes in 2v2): `omenHit` is still dropped.
2. **Negative radius in the wind-up mark** (render.js ~line 981, `drawOverlay`): when a foe's wind-up runs past its
   length (`u.act.t > u.act.max`; it threw while filming the Clockmaker against the Bone King, so most likely a wind-up under the Clockmaker's slowed time) the mark's scale goes
   negative and `roundRect`/`arc` throw. The game loop survives (requestAnimationFrame is asked first) but the rest of
   that frame isn't drawn. Fix: clamp `k` to 0..1. film.mjs clamps the radius for its own clips only.

## 0.45.0 against 0.48.0: what moved

Same events, same seeds. Fights are shorter, as agile20 meant (seconds a fight, 0.45.0 -> 0.48.0): 1v1 III 42 -> 37,
2v2 78 -> 56, alone against three majors 56 -> 38, bosses at tier II 96 -> 72. Fewer 4-minute stand-offs (2v2 8.2% ->
4.5%, bosses II 7.7% -> 2.5%). Fights that threw: 14 -> 4.

The best heroes, averaged over the same six brackets:

| # | Hero | Role | 0.48.0 | 0.45.0 |
|---|---|---|---|---|
| 1 | Javelin Huntress | ranged | 81% | 81% |
| 2 | Digger | melee | 80% | 84% |
| 3 | Telekinetic | caster | 79% | 72% |
| 4 | Grenadier | ranged | 79% | 74% |
| 5 | Crossbowman | ranged | 77% | 81% |
| 6 | Slinger | ranged | 75% | 72% |
| 7 | Harpooner | ranged | 74% | 68% |
| 8 | Clockmaker | support | 73% | 68% |
| 9 | Shade | skirmish | 73% | 80% |
| 10 | Archer | ranged | 72% | 75% |
| ... | | | | |
| 56 | Bard | support | 18% | 17% |
| 57 | Quartermaster | support | 18% | 25% |
| 58 | Dame | tank | 17% | 25% |
| 59 | Griffon | tank | 13% | 14% |
| 60 | Valkyrie | support | 2% | 5% |

By role (average over the six): ranged 65 -> 67, caster 52 -> 56, melee 63 -> 57, skirmish 66 -> 58, support 33 -> 34,
tank 31 -> 26. Misses hurt the close fighters and help the shooters and casters.

Cups: tier I Shade again (7-0 over the Javelin Huntress); tier II **Telekinetic** (7-0 over the Monk; was the Shade);
tier III **Digger** (5-2 over the Telekinetic; was the Telekinetic over the Mob). The tier III final's games now last 7-14 s
(they were 9-28 s).

What moved most:
- **Storm Mage** climbs in every bracket: +37 points in 1v1 at tier I (29% -> 66%), +24 at II, +14 at III, +19 in 2v2.
  Witch, Air Mage, Beekeeper, Pyromancer and Enchantress also rise.
- **Monk** falls hardest: alone against three majors 92% -> 40% (-52), 2v2 -15, 1v1 III -12. Twinfang, Werewolf, Jester,
  Samurai and Berserker each lose about 30 points against groups: close fighters swinging into crowds now miss.
- **Paladin and the tanks** drop: Paladin -21 in 1v1 at tier I, -17 against bosses at tier II; Dame 25% -> 17% overall.
- **Shade** keeps the tier I cup but falls in 2v2 (22% -> 10%) and survives a dive far shorter (135 s -> 48 s).
- **Crossbowman** -14 in 1v1 at tiers II and III.
- Still dead: Valkyrie (0-8% everywhere but bosses at III), Griffon, Bard; Twinfang and Quartermaster join the bottom five at tier III.

Role tests on 0.48.0 (best of the role; 0.45.0 in brackets):
- Healers: damage went up more than healing (x1.6 against x1.3), so every Paladin falls sooner: alone against the Bone
  King 29 s -> 17 s. **The Clockmaker is still the best healer** (Bone King 221 s, Golems 240 s, now also poison 157 s,
  and lifts the fixed party to **100%**). The one change at the top: against the swarm **Grandpa Sickle** leads (143 s;
  the Clockmaker drops out of the top three). Classic healers fall back: Cleric against the Bone King 119 s -> 62 s,
  Enchantress 164 s -> under 50 s, Shaman against poison 200 s -> out of the top three.
- Tanks: Old Guard still stands longest alone (123 s, was 189); guarding the Archer, the **Warden** now leads (74 s; Old
  Guard 59 s, was 111). The Archer alone lasts longer (27 s -> 39 s: the Archer now sidesteps).
- Damage: everyone is faster. Pyromancer still clears the pack first of the casters (13 s); the Telekinetic still helps
  most against the big Golem (33 s, was 56); Samurai still the outlier at 8 s.
- Skirmishers: Bandit reaches the back line first (17 s); Shade still survives the dive best (48 s), but the casters
  now reach the back line fastest of all (Telekinetic, Storm Mage, Harpooner 9 s).

Matchups worth filming on 0.48.0 are in `results-0.48.0.md` and the page's "For video" tab, the same three lists.

## Matchups worth filming (for show20, from 0.45.0)

Taken from the 1v1 III and 2v2 brackets (fights that mostly ran out of time left out: stand-offs are dull):

- **The story match: the tier III cup final, The Mob v Telekinetic, 3-4.** Each game is one-sided but which way
  flips: a crowd of four peasants against one caster who throws them around. Filmed (game 7, the decider).
- **Close** (even split, small margins, real fights): Frost Mage v Seer (38 s), Berserker v Twinfang (49 s), Air Mage v
  Javelin Huntress (27 s, quick), Air Mage v Old Guard (69 s), Bearskin v Bulwark (60 s). In 2v2: Pyromancer v Storm
  Mage (43 s), Falconer v Javelin Huntress (34 s), Archer v Samurai (31 s).
- **Swingy** (the health lead changes hands most): Berserker v Trapper (14 swaps a fight: the Trapper hides, the Berserker rages),
  Bearskin v Clockmaker (13: every Rewind turns it), Clockmaker v Harpooner, Grandpa Sickle v Pyromancer, Old Guard v
  Pirate.
- **Upsets** (a hero 20+ places lower winning two in three or more): Trapper beats Shade every time (35 places), Dame beats
  Granny Reaper, Grandpa Sickle beats Archer 92%, Griffon beats Berserker, Bulwark beats Monk (tier III). At tier I: Tower
  beats Digger every time and The Mob 83%.
- **Role-test videos**: the Bone King race (the Paladin alone falls at 29 s; with the Clockmaker he is still standing
  at 4 minutes); Samurai v a major Golem (10 s) next to the Paladin alone (can't in 4 minutes); Jester keeping a Paladin
  alive with no healing at all.

Every list is in `results-0.45.0.md` ("Matchups worth filming") and on the page's "For video" tab, a dozen each.

## Clips (docs/clips/tourney20/)

- `cup3-final-game7-mob-v-telekinetic.mp4` (24 s): the deciding game of the tier III cup final. 0-3 s the Mob closes in
  and the Telekinetic's beams pull at all four; 10-17 s the beams pin them one at a time; 20.9 s the last peasant falls. The
  Telekinetic is never hit (the Mob won the games where it started as Blue: 9-13 s each).
- `heal-court-paladin-alone.mp4` (30 s): the baseline, a Paladin alone against the Bone King and two major Mace
  Skeletons (never finished); surrounded from 4 s, he falls at 27.5 s.
- `heal-court-clockmaker-4x.mp4` (60 s, 4x speed): the winning healer's test, the same fight and seed with the
  Clockmaker. The battle clock (top) runs to 4:00; the Paladin is still up at the end (the fight ran out of time).

- `v048-cup3-final-game6-digger-v-telekinetic.mp4`: 0.48.0's tier III final, game 6 (the longest and closest of the
  seven, 14 s): 0-3 s the Telekinetic's beams catch the Digger and drag a boulder; 5-9 s he tunnels under to the Telekinetic
  (the dirt trail); 12-14 s he comes up beside the Telekinetic and wins with 16% of his health left.

Each clip was filmed in the game (headless Edge) from the tournament's own seed, and the filmed fight was checked against
the headless one (same winner, same second).

## Calls I made

- Tier for the 2v2, groups and role tests: III (all abilities); the Paladin partner at III too. The 1v1 is at I, II, III.
- Bosses alone, not with a Paladin: with a Paladin every hero beat every boss at tier III. Bosses at tier II as well,
  since tier III doesn't separate.
- Groups of majors: plain three-foe groups lose to every tier III hero (100%).
- Every hero plays every role test, so a hero outside the role that does the job better shows (Plague Doctor as a
  healer, Samurai as a damage dealer, Old Guard and Witch as guards).
- "Hold a choke": battle arenas have no chokes, so the tank test is "keep the Archer behind you untouched".

## Checks (on 0.48.0 after the merge)

`node --check` on every js file: clean. `node tools/preview-check.mjs`: 0 / 0 / 0. `node tools/battles.mjs`: 538 battles,
0 problems, 9 ran out of time. No game file changed; no file the game loads was added.
