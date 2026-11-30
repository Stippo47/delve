# Round 20, lane solo20: solo forms of the friend-only abilities

The designer asked, word for word: "Many abilities that work only in allies should get a variant where they can use solo."

## What was done

Every ability (and the two traits) that did nothing, or next to nothing, with no friend to use it on now has a **solo
form**: the same idea turned on the hero itself or on its foe. It goes only when no real friend (not a summon, not the
wagon) stands within 520 of the hero; with a friend in reach the ability is exactly what it was. So a party still gets
the friend form, and the 1v1, a solo run and survivors mode get the solo one.

- Code: `js/solo.js` (new; kits.js calls `applySolo` once). It wraps each ability's `score()`/`use()`; nothing in the
  friend forms changed. **Every number a solo form turns is in one table, `SOLO`, one labelled entry per ability**, for
  lane herobal20 to tune.
- Words: `js/solo-text.js` (new; heroes.js puts each line on the ability or trait as `.solo`). The Book's move page shows
  it under the ability's own text (italic, "Alone: ..."), and so does the inspect panel in a fight. Still:
  `docs/clips/solo20/stills/book-valkyrie-valkyrieCall.png`.
- Looks: `js/fx-solo.js` (new; render.js imports it): a **shaft of light** coming down on the hero (the light that would go
  to a friend: Mending Ray green, Encore and Valkyrie's Call gold) and **Valhalla's small glow**. Everything else a solo
  form shows is its friend form's own look put on the hero (Guard's gold border and shield over his own head, the
  Spirit Link thread, the wings, the bursts), so each reads as the same ability.
- Switches: `?solo=0` (or `SOLO=0 node tools/...`) turns every solo form off: the game as it was. `?soloOff=guard,valhalla`
  (or `SOLO_OFF=...`) turns off just those.
- **Files the game loads that are new: js/solo.js, js/solo-text.js, js/fx-solo.js** (for the service worker list).
  Shared files touched, each line marked `(round 20, lane solo20 ...)`: kits.js (2 lines), heroes.js (2), render.js (1),
  unit.js (2), inspect.js (2), css/unit.css and css/hud.css (one rule each).

## 1. The abilities that did nothing alone (all 60 heroes, all tiers)

From the code and the round 20 tournament (casts a fight in 1v1 at tier III, 0.49.0): Guard 0.03, Mending Ray 0.05, Encore 0.03,
Challenge 0.05, Swoop 0.04, Shield Wall 0.09, Spirit Link 0.03, Blood Pact 0.01, Sweetheart 0.24, Valkyrie's Call 0.01,
Spear of the Sky 0.02, Sky Dive 0.07.

| Hero | Ability | Alone before | Solo form (now) |
|---|---|---|---|
| Paladin | Guard | never used | **Guard Stance**: 25% less from every side for 3 s (35% at II, 4 s at III); his gold guard border and the shield over his own head |
| Cleric | Mending Ray ("never herself") | never used | the ray falls back on her as a shaft of green light: half the heal over 4 s, and she can still fight |
| Bard | War Song | only with two foes near (then full strength on himself) | sung for himself against one foe too, a little weaker (+35% / +40% attack speed, 6 s) |
| Bard | Encore | never used | an encore of his own: one of his own waiting abilities comes round (II heals him 5%) |
| Dame | Challenge | never used | she shoves her own foe clear, patches herself up half as much and calls it (III: all near) onto her |
| Griffon | Swoop | never used | swoops on his own foe (one far off, or the one on him when he is hurt); blows x0.85 |
| Bulwark | Shield Wall | only with two on him | planted for himself against one fighter too, for 3 s (4 s at II) |
| Shaman | Spirit Link | never used | a thread to his foe: 30% of every blow on him goes down it into the foe, 4 s (5 s at III) |
| Cultist | Blood Pact | never used (needed a friend) | a pact with himself: he alone bleeds and is bound, +20% (+30% at II) |
| Enchantress | Sweetheart | only with two foes on her | the kiss to herself: a foe that keeps hitting her falls for her, 4 s (6 s at II) |
| Valkyrie | Valkyrie's Call | never (needs a fallen friend) | **her own last stand**: once a room, when she would go down with no friend left, she rises at 20% (30% at II) in the same burst of light; III flies clear |
| Valkyrie | Spear of the Sky | never used | flown through her own foe and on past it, landing cleansed with a smaller shield (16 / 26) |
| Valkyrie | Sky Dive | only with two foes on her | dives on her own foe when it keeps off her; burst x0.85 |
| Valkyrie | Light of Valhalla (trait) | nothing alone | a smaller glow that heals only her, 0.4% a second |
| Old Guard | Last Stand (trait) | never alone | the first time he drops under 40%, the lighter Last Stand (6 s, hasted, abilities half recharged) |

Looked at and left alone (they already work on the hero itself): Druid's Rejuvenate, Plague Doctor's Cure, Grandpa's
Bread Toss and Harvest (it already sweeps where he stands), Alchemist's Elixir, Shaman's Healing Totem, Chef's Hot Meal,
Beekeeper's Honey Glaze, Quartermaster's Supply Crate and kit, Clockmaker's Rewind, Water Mage's Bubble, Jester's Swap
(swaps with a foe), Cleric's Sanctuary, Old Guard's Rally Cry, Paladin's Consecrate, and the auras that include the
hero (Rhythm, Well Fed, Watchful, Seen It All).

Not given a solo form, on purpose (open for the designer): the Cleric's **Raiser** and the Shaman's **Ancestral**
(revive and fall triggers: nothing to turn on oneself), the Cultist's **Blood Rite** (takes a dying friend's life; alone
it would be a second Grim), the Necromancer's **Raise Dead** (needs bodies, not friends: in a 1v1 there are none until it
is over; 0.01 casts a fight; worth its own look later), the Mob's Scatter and Surround (the Mob is its own party).

## 2. Measured (tools/tourney20 --quick: 1v1 every hero against every other at tiers I-III, alone against three-major groups)

Before = 0.49.0 main, after = this branch; same seeds. Draws count half. `node tools/solo20/compare.mjs solo20-base solo20-v2`.

| Hero | 1v1 I | 1v1 II | 1v1 III | Alone v groups | 1v1 III secs |
|---|---|---|---|---|---|
| Valkyrie | 2% -> 19% | 0% -> 19% | 0% -> 34% | 0% -> 13% | 25 -> 82 |
| Enchantress | 34% -> 34% | 14% -> 50% | 28% -> 49% | 69% -> 75% | 61 -> 84 |
| Griffon | 30% -> 50% | 14% -> 28% | 7% -> 19% | 0% -> 6% | 37 -> 39 |
| Dame | 18% -> 20% | 28% -> 44% | 24% -> 31% | 0% -> 19% | 50 -> 74 |
| Cleric | 18% -> 27% | 31% -> 45% | 33% -> 37% | 19% -> 25% | 97 -> 118 |
| Old Guard | 33% -> 42% | 56% -> 57% | 65% -> 68% | 31% -> 44% | 35 -> 39 |
| Shaman | 10% -> 16% | 14% -> 19% | 10% -> 13% | 19% -> 13% | 60 -> 73 |
| Bard | 15% -> 14% | 6% -> 7% | 7% -> 8% | 6% -> 19% | 44 -> 40 |
| Paladin | 25% -> 29% | 23% -> 25% | 14% -> 12% | 0% -> 0% | 46 -> 57 |
| Bulwark | 44% -> 49% | 23% -> 23% | 43% -> 39% | 0% -> 0% | 32 -> 37 |
| Cultist | 67% -> 63% | 67% -> 62% | 58% -> 60% | 69% -> 69% | 17 -> 12 |
| the other 49 (mean) | 55% -> 54% | 56% -> 53% | 55% -> 54% | 48% -> 48% | |

Big gains for the Valkyrie (from dead to a third of her 1v1s at III), Enchantress, Griffon, Dame and Cleric. **Bard and
Paladin barely move** and the Bulwark dips a little at III: their solo forms go (War Song 6 a fight, Guard 6) but the heroes
are weak alone for other reasons (the Bard's own blows, the Paladin's damage); that is for herobal20's numbers, not a
bigger solo form. Fights got longer for the Valkyrie (25 -> 82 s at III: she spears and dives in and out, untouchable for
a moment each time), the Enchantress and the Dame. Full tables: `docs/tourney20/results-solo20-v2.md` (and -base, -v1).

Tuning done on the way (from v1 to v2): Guard Stance lost its tier III heal (with it the Paladin turned a 1v1 into a
4-minute stand-off: 41 s -> 106 s a fight); Sky Dive alone only dives on a foe that keeps 100-300 off her, and is
untouchable 0.5 s, not 0.9 (every 9 s she was untouchable for a second: 109 s fights); Shield Wall alone needs a
fighter on him, not a shooter (planted, he was only kited: 43% -> 33%, now 39%).

## Clips (docs/clips/solo20/; filmed in the game, headless Edge, phone size; "before" is the same fight with ?solo=0)

All 1v1 at tier III. "Before" and "after" are the same set-up and seed; the fights part ways after the first solo
form, so the endings differ. Full clips are game size (the whole fight, camera on the middle); "close" clips are zoomed
1.6x and follow the hero. Seconds below are film seconds. Each filmed fight was checked against the headless one (same
winner, same second, same solo-form times).

- **Valkyrie v Archer** (seed 4). `valkyrie-v-archer-before.mp4`: she has nothing to do alone, falls at 11.8 s untouched
  Archer at full health. `valkyrie-v-archer-after.mp4`: 2.1 s Sky Dive onto the Archer, 3.4 s Spear of the Sky through
  it and on past, again at 9.2 / 10.5 / 13.9 s; **16.5 s she would fall and rises instead**: the gold shaft of light,
  wings, the radiant burst throws the Archer back, then (III) she flies clear; she falls for good at 32.6 s, the Archer
  on 47%. `valkyrie-v-archer-close.mp4` (19 s, zoomed): the same fight, rise at 16.4 s (filmed from 0: the --from option
  wasn't working yet for this one).
- **Paladin v Wildmane** (seed 1). `paladin-v-wildmane-before.mp4` (wins at 44.5 s, 15% left) /
  `-after.mp4` (wins at 45.9 s, 3% left): Guard Stance at 15.3, 21.6, 28.0, 38.3 s. `paladin-v-wildmane-close.mp4`:
  1.3 s, 7.6 s, 14.0 s: the guard shield grows over his own head and his gold guard outline holds for 3-4 s.
- **Cleric v Wildmane** (seed 2). `cleric-v-wildmane-before.mp4` (falls 29.4 s) / `-after.mp4` (falls 21.7 s; this one
  seed goes worse, the measured rate is 33% -> 37% at III): the ray on herself at 5.5, 9.7, 14.1, 18.3 s.
  `cleric-v-wildmane-close.mp4`: 1.0, 5.2, 9.6 s: the green shaft of light down onto her, crosses rising, while she
  keeps fighting.
- **Shaman v Wildmane** (seed 1). `shaman-v-wildmane-before.mp4` (falls 25.8 s) / `-after.mp4` (falls 22.3 s): Spirit
  Link to the Wildmane at 2.0 and 9.9 s. `shaman-v-wildmane-close.mp4`: 1.0 s and 8.9 s: the spirit thread from him to
  her, pulses running down it as he is hit.
- **Griffon v Archer** (seed 1). `griffon-v-archer-before.mp4` (falls 16.3 s, Archer untouched) / `-after.mp4` (falls
  20.7 s, Archer down to 39%): Swoop onto the Archer at 2.0, 7.6, 13.1, 18.7 s. `griffon-v-archer-close.mp4`: 1.0 s and
  6.6 s: wings up, lands on her spinning, the wind swirl throws her back.
- **Dame v Berserker** `dame-v-berserker-close.mp4` (6 s from 26 s in): 1.7 s Challenge alone: a red lunge, the
  Berserker shoved off, the taunt mark over it, the gold chevrons on her (patched up).
- Book still: `stills/book-valkyrie-valkyrieCall.png` (also `book-paladin-guard.png`, `book-valkyrie-trait.png`).

Honest notes: at game size the Paladin's gold outline is thin; the shield over his head is what reads (clearer in the
close clip). The Cleric's shaft was made brighter after the first film (the clips are the brighter one). In these single
seeds the Cleric and the Shaman fall a little sooner than without: one fight each; the measured rates went up.

## Calls I made (my pick each; the Riffle deck asks the real ones)

- "No friend in reach" = no real friend within 520 (about two-thirds of the room's width). A friend far across the room
  still counts. The alternative was "the last one standing"; that would leave a Paladin whose friend is out of reach with
  nothing.
- Valkyrie's Call alone is a cheat-death, once a room, and only with no friend standing or fallen in the room (a friend
  down is still the call's to save). It uses the call's cooldown.
- Spirit Link alone links to the foe (a share of his blows go into it) rather than only to his totem (the totem already
  takes the blows near it).
- Paladin's Guard alone is a stance (less from every side), not a second Bulwark; no heal.
- Counted as a ready ability, not a passive: each solo form needs its cooldown as the friend form does.

## Checks

`node --check` on every js file: clean. `node tools/preview-check.mjs`: 0 / 0 / 0. `node tools/battles.mjs`: 538 battles,
0 problems, 9 ran out of time. No version bump.

## Tools (tools/solo20/)

`smoke.mjs` (a few 1v1s per solo hero, how often each form went), `vs.mjs <hero>` (per foe win, seconds, time-ups),
`seeds.mjs a:3 b:3 [n]` (which seeds show which forms when), `compare.mjs <before> <after> [--md]`, `film.mjs` (the
tourney20 film tool plus `--q solo=0`, `--from`, `--follow`), `clips.sh` (these clips), `book.mjs` (Book stills).
