# Every hero at the same strength (round 20b, lane herobal20)

The designer, word for word: "You have permission to balance the hero's as you see fit so they all sit around the same
strength (but obviously have some situations they are better at. The overall win rate should be around the same on
average for many different situations)."

Branch `herobal20`, on main 0.53.0 (solo20, sound20 and move20 merged in; the final passes and full runs are on top of
all three). One new file the game loads: **`js/herotune.js`** (sw.js needs tools/build-sw.py; not run, as told).
Switch: **`?herotune=0`** (or `HEROTUNE=0` for the Node tools) leaves every hero as main has it, to compare.

## What I did

**One strength number per hero.** A new tool, `tools/herobal20/` (built on tools/tourney20's fight), plays the same
broad set of situations at tiers I, II and III and averages them:

> **Strength at a tier** = the mean of six format scores, each 0-100, weighted the same:
> 1. **1v1**: against every other hero (4 fights a pair, sides swapped): share of fights won, a draw half.
> 2. **2v2 with a Paladin**: the hero and a Paladin against every other hero and a Paladin (all at that tier, 2 a pair): share won.
> 3. **Groups**: alone against the eight dungeons' three-foe groups (plain at tier I, elite at II, major at III).
> 4. **Swarms**: alone against five swarms (goblins, rats, skeletons, hellhounds, scarabs: 6 plain at I, 6 elite at II, 12 elite at III).
> 5. **Bosses**: alone against the 12 bosses at their own strength.
> 6. **Role tests**: tourney20's 14 role tests (healers, tanks, damage, skirmishers, supports, melee), the tested hero at that
>    tier; each test read as a relative score: the hero's percentile among all 60, then averaged over the 14.
>
> Groups, swarms and bosses score `(1 + own health left - foes' health left) / 2` for each line-up (a win counts 50-100,
> a loss 0-50: the win rate with the health margin folded in, so a format the whole field wins or loses, like bosses at
> tier I or III, still tells heroes apart), averaged over the line-ups so each group, swarm and boss weighs the same.
> **A hero's strength** = the mean of its three tiers. The foe ranks and counts were set so the field's average sits
> near the middle at each tier (bosses can't be: they are as they are).

A full run is 59,400 fights (about 14 minutes on 5 threads); `--quick` a third of that.

**Before and after** (full runs on 0.53.0, `?herotune=0` against the tuned heroes; `docs/herobal20/strength.md`,
the page's Strength tab):

| Tier | Before: mean, spread (sd), range | heroes more than 8 from the mean | After: mean, spread, range | more than 8 from the mean |
|---|---|---|---|---|
| I | 45, 13.1, 15-68 | 38 of 60 | 45, 4.0, 36-58 | 2 (Engineer +13, Dame -9) |
| II | 48, 13.1, 24-69 | 45 | 47, 2.5, 40-54 | 0 |
| III | 54, 14.0, 23-81 | 36 | 53, 2.4, 45-58 | 0 |

Every hero's average over the three tiers is now 44-53 (it was 25-70). Before: Grenadier 70, Javelin Huntress 69, Earth
Mage 68 at the top; Quartermaster 25, Grandpa Sickle 28, Druid 29, Valkyrie 30 at the bottom. Each hero, before and
after at each tier, and its four best situations after: `docs/herobal20/strength.md` and the page
`docs/tourney20/index.html`, tab **Strength** (sortable; a select shows the six format scores at any tier; a role filter).

**Situations they are still best at** (after; z-scores against the field, in strength.md). Some, as examples:
Clockmaker: lifting a party of three, keeping a Paladin up against Golems; Bulwark: 1v1 and taking the blows for a party;
Warden and Tower: taking the blows for a party; Plague Doctor: keeping a Paladin up against poison; Necromancer: the
Bone King; Berserker and Wildmane: swarms; Pyromancer: swarms and clearing a pack; Crossbowman and Slinger: bringing
down a Golem; Bandit: 1v1 and reaching the back line; Cleric: keeping a Paladin up against the Bone King; Twinfang and
Pirate: the bosses. A hero's shape is kept because every change below moves a whole hero up or down (or one tier
against another), never one situation.

## Every change, and why

All of it is one table, **`js/herotune.js` POWER**, one line a hero, laid over each hero once in heroes.js after its
role's numbers (ROLE_TUNE). Five levers, the same for every hero:

- **p**: health, damage (its weapon and every ability, summons included) and healing, all times p. The main lever.
- **c**: every ability's cooldown times c.
- **w**: what its skill web's damage, health, attack speed and healing nodes add, times w. Every hero's web is the same and
  fills from tier I to III, so this moves tier III against tier I (a hero strong at III and weak at I gets a smaller
  web: Digger, Telekinetic, Clockmaker, Old Guard, Pirate, Alchemist at 40%; Engineer, Warlock, Necromancer, Bulwark at
  1.6-1.85 times). (kits.js initKit, marked.)
- **t**: what each ability tier past I takes off that ability's cooldown (the game's is 10%; kits.js cooldownOf, marked).
- **k**: cooldowns while an ability is at tier II, times k (a hero off only at tier II). (kits.js cooldownOf, marked.)

The reason for every line is the hero's measured strength before (above the field: weaker; below: stronger). The whole
list in words, before and after per tier: **`docs/herobal20/changes.md`**. The biggest:

- Shooters and the strongest casters lose a third or more of their health and damage: Javelin Huntress -40%, Witch -40%,
  Beekeeper -40%, Harpooner -37%, Crossbowman -36%, Pyromancer -36%, Grenadier -34%, Marksman -34%, Shade -31%, Warhelm
  -32%; Archer -24%. They led every bracket by 15-25 points (they hit first and from afar, and agile20's misses helped
  them most).
- Tanks and the weakest supports gain: Grandpa Sickle +60%, Old Guard +50%, Berserker +48%, Cleric +44%, Tower +42%,
  Haymaker +40%, Druid +39%, Paladin +32%, Seer +32%, Warden +28%, Quartermaster +28%, Dame +26%.
- Tier III runaways get a smaller web: Telekinetic (51 / 60 / 81 before), Clockmaker (44 / 65 / 81), Digger (50 / 60 / 77)
  and Earth Mage (61 / 66 / 77) now 41-45 / 44-47 / 52-56.
- Heroes that faded at the top tiers get a bigger web and quicker tier steps: Engineer, Griffon, Bulwark, Necromancer,
  Shaman, Quartermaster, Bard, Warlock.

Ability fixes: the dead and never-firing abilities (Valkyrie's Call, Spear of the Sky, Swoop, Shield Wall, Spirit Link,
Encore and the rest) were given their solo forms by lane solo20 meanwhile, so I tuned those heroes by numbers on top and
did not change their logic (the lead's word). The Valkyrie: with solo20's forms (her spear and dive work alone now; the
call is her own last stand) she went from 30 (28 / 28 / 35) to 46 (39 / 46 / 51) with p +14% and a 40% bigger web. Her support every fight
with a friend is Spear of the Sky (it flies to the friend most hurt, cleanses and shields them) and her trait's healing
glow; alone, solo20's forms. I kept the revive as her big moment, unchanged. No solo20 SOLO number needed changing: the power lever was enough.

One game fix: **Shaman's Spirit Link solo form looped for ever** (`Maximum call stack size exceeded`) against the Witch and
the Crypt group: a blow sent down the thread came back up it through another redirect. A guard (`soloLinking`) stops a
blow going round (js/solo.js, marked). Three fights in a run threw before; none after.

Book: every number the Book shows (health, damage, cooldowns) comes from the data, so it follows. No ability's or hero's
words name a number I changed (no SOLO numbers, no tier texts). docs/HEROES.md (tools/heroes-doc.mjs) is the base kit
and is unchanged.

## The campaign (tools/play16 and tools/balance.mjs)

Enemies and bosses were not touched. A fresh save played the archer-fill way (the lone Archer, filling seats as they
open), three seeds each, before (`HEROTUNE=0`) and after, until the Crypt boss or 160 runs:

| Seed | First Alpha won (run) | Wildwood boss | Warren boss | Sewers boss | Crypt boss |
|---|---|---|---|---|---|
| 1 before / after | 7 / 10 | 9 / 10 | 22 / 25 | 59 / 89 | not by 160 / not by 160 |
| 2 | 7 / 11 | 14 / 15 | 18 / 32 | 28 / 52 | 34 / 65 |
| 3 | 3 / 9 | 7 / 14 | 24 / 23 | 49 / 60 | not by 160 / 152 |

Still winnable; it plays slower at the start. **The start is the one real cost**: the lone Archer of run 1 has 24% less
health and damage, so the first Alpha falls on run 9-11, not 3-7. Later the stronger tanks and supports in the seats
make up much of it (seed 3 reached the Crypt boss only after). The dungeon batches (`tools/balance-all.sh`, every hero
leading parties of three through every dungeon, tiers I and III, before and after): `docs/herobal20/campaign/bal-on/`
and `bal-off/` (t1.txt, t3.txt), summarised below.

Parties of three led by every hero in turn, all abilities at the tier, each dungeon at one strength (rooms got through
a run, before -> after): **tier I 11.1 -> 10.5, tier III 7.4 -> 7.3**. By dungeon, the Spire got harder (tier I 10.3 ->
8.7, tier III 7.0 -> 6.0) and the Ember at tier I (9.6 -> 8.6): parties there leaned on the shooters, now softer. The
roles in parties drew together (tier III rooms: tanks 6.3 -> 6.9, ranged 8.0 -> 6.8, melee 6.7 -> 7.0, skirmishers 6.5 ->
7.2, casters 7.7 -> 7.2) with one exception: **supports still get parties furthest** (8.3 -> 8.5 at tier III, 11.5 ->
12.1 at tier I): a healer's worth is in a party, which the strength suite (mostly alone or in pairs) weighs less. That
is where heroes now over-perform against dungeon content; I left it (it is what supports are for), but it is the next
place to look if parties of supports clear too easily.

## Checks

`node --check` on every js file: clean. `node tools/preview-check.mjs`: 0 / 0 / 0. `node tools/battles.mjs`: 538 battles,
0 problems, 8 ran out of time. No drawing changed.

## Clips (docs/clips/herobal20/)

- `bulwark-v-grenadier-before.mp4` (16 s, `?herotune=0`): tier III, seed 5. The Grenadier wins every one of 16 seeds
  before, each in 15-25 s: here the Bulwark is down at 15.8 s, the Grenadier untouched.
- `bulwark-v-grenadier-after.mp4` (53 s): the same seed now. 0-30 s the Grenadier keeps bombing and burning him from
  afar (0:20 the fire round him); 0:34 he is low and still walking her down; **0:50-0:53** he corners her against the
  top wall and wins with a tenth of his health left. Over 16 seeds he now wins 12 (the headless and filmed fights match:
  Grenadier at 15.8 s before, Bulwark at 52.9 s after).
- `strength-page.png`: the page's Strength tab.

## Open calls and my picks (Riffle deck tools/riffle/decks/r20-herobal20.json, topic balance)

- Shooters lose a third of their health and damage: kept (they led every bracket by 15-25 points).
- A hero's skill web can now add less or more than another's (40% to 185%): kept (the cleanest way to bring the tier III
  runaways in without making them useless at tier I).
- The lone Archer's first runs are slower (first Alpha on run 9-11, was 3-7): my pick is to keep it, the Archer at the
  field's strength; the other choice is a stronger Archer at tier I (and a little stronger from then on).
- Engineer +13 at tier I and Dame -9 at tier I are the two left outside the band: the levers are at their ends for them
  (the Engineer's web is already 1.85 times); next would be a look at the Engineer's turret at tier I.

## Tools

    node tools/herobal20/run.mjs --label X [--quick] [--tiers 1,2,3] [--only duel,boss] [--compare Y]   # play + table
    node tools/herobal20/tune.mjs X [--gain 0.012] [--slope 0.016] [--kslope 0.012] [--write]              # next numbers
    node tools/herobal20/summary.mjs <before> <after>      # docs/herobal20/strength.md and the page's Strength tab
    node tools/herobal20/changes.mjs <before> <after>      # docs/herobal20/changes.md
    node tools/tourney20/report.mjs 0.48.0 --compare 0.45.0  # rebuilds the tourney20 page with the Strength tab
    node tools/tourney20/film.mjs out.mp4 --a x:3 --b y:3 --seed N --query herotune=0                  # film, before

The raw runs: `docs/herobal20/data/before-0.53.json`, `final-0.53.json` (the quick passes' tables:
`docs/herobal20/p*-q.txt`).
