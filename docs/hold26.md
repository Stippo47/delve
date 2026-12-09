# Holding and attacking, other ways (round 26, lane hold26)

The designer, after trying the Dresser: "Oh I don't like how the weapons animate when they attack or if I like where
the hands are held, play around with that. Aswell as alternative draw rules like hands and weapon above body always
and with its own outline separately, but maybe held further from body".

A spectrum, all behind switches. **The game is unchanged unless a switch is set.** The same switches work in the
game (`index.html?hold=c&atk=c`) and in the Dresser, which now has a **Hold** row and an **Attack** row under its
buttons (the picks are kept in the page's address, so a shared link keeps them).

## Hold styles (`?hold=`)

| key | name | what it does |
|---|---|---|
| a | Today | as the game draws it now: a one-hander's arm (and so its weapon) is often under the body; all parts share one outline |
| b | On top | both hands and what they hold are drawn **over the body**, each hand with **its own outline** (the round 25 nocked-arrow rule, `data-ink="own"`): an outline ring round hand and weapon, over the body |
| c | On top, out | b, held **7 units out** from the body (a one-hander and a shield out to their own sides and a bit forward; a weapon in both hands, a bow, straight forward so both hands stay on it) |
| d | On top, far | b, held **14 units out** (a hero is about 50 across the shoulders) |
| e | Hands on top | only the **hands** go over the body with their own outline; the weapon stays where it is today (under the body for a sword, a staff; a weapon in a part of its own, a casting item or a nocked arrow, stays too) |

`&out=N` (with b to e) sets the distance by hand, e.g. `?hold=b&out=10`.

Rules kept: a free hand (an empty fist) still rests behind the body ("free hands don't get to float", round 19); the
striking hand is drawn over the other one while it swings (so a sword passing the shield goes over it). A bow keeps
the shared outline on the bow itself (its string is drawn just under it) and is never split in style e.

## Attack styles (`?atk=`)

| key | name | what it does |
|---|---|---|
| a | Today | as the game plays it now |
| b | Weighty | **anticipation and overshoot**: the wind-up goes further (swing x1.25, thrust x1.5, cast x1.8) with a slow start, is there by about three quarters of the wind-up and creeps a little further (held tension); the blow is quicker than today and **carries past its mark** (swing x1.4, thrust x1.3), then **springs back** (a damped bounce) and goes home before the anim ends |
| c | Arc | b's timing, and the **hand itself travels round the body on an arc** (not only the weapon turning): wound back round behind its shoulder, swept out and round to the front, bulging outward in the middle of the blow. Thrusts become a **lunge**: drawn back and out, then driven far out toward the middle of the front and back. A staff's cast sweeps on the same arc. A backhand runs the arc the other way; the Shade's daggers barely come in (never cross) |

Per kind (b and c): swing, slam (hammer raised as it winds back, a small bounce on landing), thrust (straight out
along the shaft and back), punch, throw (bigger follow-through), cast, draw (the string hand comes back further and
slower, then snaps on past the string at the release; in c the elbow goes out), shoot (a bigger kick back). The
blow still lands at the very moment the game strikes (the sim's timing is untouched: drawing only).

## Films (docs/clips/hold26/, git-ignored)

Every Dresser film: the game's own renderer (js/parts.js), three variants stacked top to bottom, each with its name
written in its box, the close-up on the left and the four facings at game size (iPhone 11, 1:1) on the light and dark
floor on the right; 1.8 s at full speed (two blows) then one blow **slowed to a third** (marked). Frames stepped by the
tool, so every panel plays the same frames.

- `hold-<w>.mp4`: Today / On top / Hands on top (attack today).
- `out-<w>.mp4`: On top / On top, out / On top, far (how far out).
- `atk-<w>.mp4`: Today / Weighty / Arc, all with the On top hold so the weapon can be seen (under today's hold a sword's
  blow mostly passes under the body and the shield).
- `<w>`: `swsh` (arming sword and heater), `axe2` (great axe), `spear`, `staff` (crystal staff), `bow` (longbow).
- `fight-today.mp4`, `fight-holdc-atkb.mp4`, `fight-holdb-atkc.mp4`: the same real fight (tools/hold26/party.json:
  Paladin, Berserker, Bulwark, Necromancer and Archer against a bandit camp, seed 4019, 19.8 s), filmed with
  tools/show21/film.mjs and `--q`; every one "replays exactly" (the switches are drawing only).

## My pick

**Hold c (On top, out) with Attack c (Arc).** On top is the one change that reads at game size: the sword, the great
axe and the staff stop disappearing under the body and the beard, and the own outline keeps hand and weapon apart from
the clothes. Out 7 makes the hands read as held, not stuck on; 14 starts to look like floating fists. The Arc's
travelling hand is what makes a swing read as a swing in 2-3 frames at 30 fps; Weighty alone mostly changes timing,
which is hard to see at game size except on the wind-up.

## What still looks off (honest)

- The slash effect drawn along a blow (js/fxkit.js, round 19) still follows today's path between today's wound-back
  and struck poses, so with Arc the trail and the blade part ways a little. Wiring it to js/hold.js is a small follow-up
  if the designer picks Arc.
- The switches apply to every figure with arms, foes too (their weapons go on top as well). If only heroes should
  change, that is one condition in js/hold.js.
- Bows change least: Weighty and Arc differ only in a draw that goes further and an elbow out.
- A two-handed weapon (great axe) held "out" moves straight forward, which at game size is hard to tell from On top.
- Style e splits a hand from its weapon with the same reading the Disarmed rule uses (the hand's fills); for the gear
  modules it worked on every test outfit, but an odd mix may leave a fist's shadow with the weapon.
- The Dresser still plays the casting item through its own `data-follow`; lane fix26 is making poseFor pose it in
  the game. js/hold.js treats any part that follows an arm as part of that hand, so the two should merge cleanly.

## Deck

`tools/riffle/decks/r26-hold26.json` (topic art, stack r26): three options cards (where the hands are drawn, how far
out, how a blow moves; each with its five weapon films and my pick) and a report with the three fight films. Passes
`riffle check`. Not sent.

## Code (all marked `(round 26, lane hold26: ...)`)

- New `js/hold.js` (loaded by the game through js/parts.js; no effect unless `?hold=` / `?atk=` is set): the styles,
  `holdPose` (how far out), `holdOrder` (the drawing order and own outlines, wrappers made once per part), `atkPose`
  (the blow's pose on a timeline from the anim's own timing).
- `js/parts.js`: 1 import, 1 line in paintRig (`holdOrder(...)`), 1 line keeping the anim's timing, 7 lines calling
  `atkPose` after today's touches, 1 line calling `holdPose`. With the switches off every one of them is a no-op.
- `js/dresser.js`, `dresser.html`, `css/dresser.css`: the Hold and Attack rows, the variant's name drawn in the big box,
  `?big=` (film only: the figure smaller in its box so a spear's lunge stays in it).
- Tools: `tools/hold26/film.mjs` (Dresser films), `films.sh` (all of them), `sheet.sh` (a strip of stills of one blow,
  for checking by eye), `fits.mjs` (the five test outfits), `party.json` (the fight).

## Checks

- `node --check` on every js file: clean.
- `node tools/preview-check.mjs`: 0 / 0 / 0.
- `node tools/battles.mjs`: 538 battles, 0 problems (8 ran out of time, as on main).
- Fight films: "replays exactly", no page errors, with and without the switches.
- Dresser films: no page errors.
