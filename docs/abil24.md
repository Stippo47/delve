# Round 24, lane abil24: the ability films, enemies that attack for real

The designer, word for word: "Better preview videos for every ability showcase to show off the abilities better and
make the dummies actually attack with attacks. Not just omnipotent damage from nowhere. Projectiles are projectiles."
And earlier: refilm the 20 newer heroes from the 0.19 deck and ask fresh (they never looked at them; their films are
stale).

## What was wrong

The films the designer saw for the 0.19 heroes (`clips/showcase5/*.mp4`, made by `tools/showcase.mjs` on
`lab.html?m=show`) were played on straw targets: round red-and-white targets that never move and never strike. A
dodge, a block or Substitution's log was shown against a blow no one swung (the target "hit" the hero without moving).
That is the "omnipotent damage from nowhere".

The Book's own previews (`js/preview-sim.js heroStage`, round 18) already play every ability in a small real fight:
real enemy kinds with their own brains. So the new films are filmed off the Book's preview player, and the work here
was checking those previews hard and fixing what they still did wrong.

## The check (`node tools/abil24/check.mjs [--id hero] [--v]`)

Every hero ability (60 heroes, 180 abilities) at tiers I, II and III, two loops each (540 previews). Stricter than
round 18's ruler, which counted a blow as seen whenever a real fighter dealt it. Flags, per preview:

| Flag | What it means |
|---|---|
| far | a blow (not a shot, a zone or a status ticking) from a foe too far away to reach with its weapon |
| noSwing | a blow from a foe that was not swinging, winding up or doing a move of its own |
| noShot | a blow counted as a shot with no shot of that foe in the air beside the one hit, or one that appeared on them |
| rangedMelee | a shooter's or caster's blow that was not its shot, a zone or a status |
| setLow | health lost with no blow behind it |
| preSt | the hero or a friend starts with a status no foe in view could have put on |
| stands / walksOnly | a foe on the stage 2 s or more (not held by the ability) that never once attacked: stood, or only walked |
| heroUnseen | the hero's side hitting a foe far off with nothing drawn at the one hit (no shot, mark, zone or body) |
| never / offScreen / noReach | the ability never went off; went off out of the yard; touched no one |
| tierSame | round 18's measure: two tiers played the same loop, or differ only in where things went |

Before is the main branch at 3604be4 (`tools/abil24/flags-before.txt`), after is this branch
(`tools/abil24/flags-after.txt`). Abilities flagged (any tier):

| Flag | Before | After |
|---|---:|---:|
| far / noShot / rangedMelee / setLow (damage from nowhere, shots that aren't shots) | 0 | 0 |
| preSt (a status on a friend put on by no one) | 3 | 0 |
| walksOnly (a foe that walked the whole loop and never attacked) | 73 | 52 |
| stands (a foe that stood and never attacked) | 1 | 1 |
| noSwing / heroUnseen | 0 / 0 | 1 / 1 |
| offScreen / noReach | 1 / 1 | 1 / 1 |
| tierSame | 16 | 20 |
| abilities with any flag | 86 | 69 |

The honest finding: the Book's previews had no damage from nowhere and no fake shots by the stricter measure (every
foe blow came from a foe in reach that was swinging, every shot was a projectile that flew from the shooter, and those
can miss and be blocked: `sim.js` projectiles). The straw targets were only in the old films. What the previews did
wrong was enemies that spent the whole loop walking: the "pack", "line", "spread" and "corpse" scenes started them
200 to 340 px off and the slow orc (50 px/s) never reached the hero in a 3.6 s loop.

## What changed (js/preview-sim.js, js/preview-scenes.js; marked `round 24, lane abil24`)

- Enemies come for their target from the first moment (their target set and `approach` on spawn), instead of
  wandering a beat first.
- The pack, line, spread and corpse scenes are closer in, and the far one in pack, line and corpse is now a skeleton
  archer: it shoots real arrows at the hero from the first second (they fly, they can miss).
- Rally Cry: the friends no longer start stunned and staggered with no one having done it; the orcs on them strike the
  stun and the staggers on in view (new foe options `carry` and `stunHit`), and the cry comes after (1.4 s).
- Dirt Fling and Nullify: the friend's poison and burn now have their givers there (a spider and a hellhound on it).
- Broadside: a friend holds the pack where it stands, so the balls (1 to 2 s in the air) land on it; alone, the pack ran
  under them to the Pirate.

## Films (docs/clips/abil24/, git-ignored)

`node tools/abil24/film.mjs --port 9042 --jobs tools/abil24/jobs20.json` films the Book's own preview player on a
1080 x 804 canvas laid over the game page, one loop each, at least 4.8 s (the Book's loop is 3.6 s at least; the films
run a little longer so the fight after the ability shows). The previews make no sound (the Book plays them inside
`quietly()`), so the films are silent.

- 180 films: the 20 heroes of the 0.19 deck nobody looked at (Seer, Chef, Beekeeper, Quartermaster, Crossbowman,
  Falconer, Grenadier, Harpooner, Javelin Huntress, Marksman, Ninja, Pirate, Slinger, Trapper, Gladiator, Jester,
  Samurai, Valkyrie, Engineer, Werewolf), each ability at I, II and III: `<hero>-<ability>-<tier>.mp4`.
- `fix/`: before and after for the deck's fix card.

## Deck

`tools/riffle/decks/r24-abil24.json` (topic art, stack r24, not sent; `node tools/abil24/deck.mjs` writes it): a
report on the fix with before / after films, then one report card per hero, a part per ability with its tier films,
asking fresh whether each reads well.

## Not done, and why

- walksOnly is still 52: most are a melee foe chasing a ranged hero who kites (the hero moves once the ability has gone,
  as in a run), or a foe slowed, frozen or knocked about by the ability itself. Holding the hero still would make
  previews lie about how the hero fights.
- Tiers alike (20): mostly numbers or times the loop can't show (Turn 10 / 14 s, Tinker 9 / 12 s, a shield of 28 / 45),
  and the measure moves with the dice (the list changed members between runs with no change to those abilities).
- `node tools/preview-check.mjs` does not give 0 / 0 / 0: "a loop where the move never fired" is 9 on main already
  (Warhelm's and Seer's traits, brute, sun blade, Silenced, Volatile), the same before and after this lane. Not touched.
- Shockwave III (heroUnseen) is the check not finding the travelling wave's front at the one hit (fx.js draws it); the
  noSwing one is a hobgoblin knocked out of its swing pose mid wind-up whose blow still lands.
- Sound: the previews have none, so neither do the films.
