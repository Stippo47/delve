# Lane calm23: effect outlines and layering (round 23)

The designer, on the calmer-effects films (calm22), word for word:
- "Could also be because a lot of things render over the entities. When an entity has an effect it's particles can render over them, but i don't think explosions should"
- on snow trails and haste copies: "This is not a problem at all"
- "It might be how the effects are drawn. Having an outline usually signifies a lot of importance. That might be it, along with layering."

Both ideas are built as switches, off by default, drawing only (no counts, balance, timing, colours or shapes changed).

## Short answer

**Layering is the fix; outlines are a small extra.** With explosions under the fighters, the worst moment of the fight
(a fireball landing on three burning tanks, film 32.0 s) goes from three gold rings full of licks with no one visible to the
Paladin, the Dame and the Old Guard all readable inside the blast. The soft outline makes the fire a little lighter and
still on-style. No outline at all does not help: the bursts melt into one orange glow and still bury the tanks, and the
fire stops looking like the game's fire. In the rat crowd neither changes much: there the clutter is the rats themselves
and their bite marks.

My pick: **under + soft outline** (`?fxo=soft&fxlayer=under`).

## The switches

Two switches, as asked (one each reads simpler than combined levels: they are independent and combine freely).

- `?fxo=none` / `?fxo=soft`: an effect's outline. none: no outline. soft: half as thick, in a darker shade of the effect's own
  colour (taken 30% toward the ink, a pale colour taken further so it is no lighter than 50% grey) instead of the dark ink.
- `?fxlayer=under`: explosions and bursts draw under the fighters.
- Off (no switch): byte-identical drawing (below).

**What counts as an effect** (loses or softens its outline): the fading group the designer already defined for the
see-through study (js/fxa.js): bursts and blasts, flame licks, novas and rings, sparks, dust and puffs, a shot's trail
(snow, smoke, embers), spell patches on the floor and their puddle edges, cast flashes, what a status gives off on a body
(burning licks, shock crackle, frost motes, glints, curse wisps, drips), and the renderer's hit stars, death puffs and
coin sparkles. Plus one I added: **the Pyromancer's fire wall** (fxa kept it solid as a wall; for its outline it is a row of
flames, and its ink was the loudest thing left in the soft film).

**Keeps the ink outline:** units, shots, slashes and swings, rays and chains, lightning, walls (ice, stone), spikes, danger
marks, the room's own traps and puddles, status marks over heads (stagger stars, sleep Zs, the hex eye, the taunt V), the
guard chain, status icons, boss arena things, the Rage cursing signs.

**What goes under the fighters** (`?fxlayer=under`), drawn after the floor, its patches, shadows and side rings, just
before the units: the renderer's blasts (a burn bursting, a fireball), shot impacts, danger-zone strikes, Old Bones' burst,
hit stars, death puffs and coin sparkles; the sim's shot bursts (pop), novas and their rings (Inferno, Frost Nova), shock
waves, the Cure flask's splash, and about 50 ability bursts by name (fxo.js K2_BURST: smoke blasts, splashes, rock bursts,
puffs...); and the particles a burst throws (any kind born more than three at once: a burst's licks, hit sparks, a blast's
dust). **Stays over:** a status's own looks on a body (drawn with that body, as today), the one-to-three licks rising off a
burning body, heal crosses, charm hearts, blood drops, shots and their trails, snow flakes, slashes, rays, lightning, cast
flashes, status bursts (a charm or fear landing), spinning cuts (Cleave, Reap, Harvest) and Thunderclap.

## Where effects get their stroke (the list asked for)

Almost every effect outline goes through four shared paths, all reading `OUTLINES` (on/off), `OUTLINE` (width) and
`inkFor(fill)` (colour) from js/util.js:
- **fx.js `inked(ctx, path, fill)`**: fill an outlined shape (stroke OUTLINE x2 in inkFor(fill), then the fill). Used by
  `flame()`, stars, discs, drops, notes, leaves. Calls: fx.js 70, fxkit.js 57, fx2.js 212, fx3.js 20, fx-status.js 10,
  fx-melee.js 10, fx-rogue19.js 18, fx-dash.js 11, fx-water.js 4, render.js 25, puddles.js 1, the boss *-fx.js files ~70.
- **fx.js `inkLine(ctx, path, colour, width)`**: an outlined stroke (rings, arcs, chains, sleep Zs, bolt()). Calls: fx.js 20,
  fxkit.js 7, fx2.js 61, fx3.js 18, fx-status.js 8, fx-melee.js 8, fx-rogue19.js 13, fx-water.js 2.
- **fxkit.js `inkDisc()`** (via inked): dust puffs, blast dust: fxkit.js 23, fx2.js 52, fx-rogue19.js 5, fx-melee.js 1.
- **Hand-written `if (OUTLINES) { ... inkFor(...) ... }`**: render.js drawParticle (flame licks via flameShape, heal
  crosses, hearts, drips, sparks: lines 1054-1070), render.js drawHazard (timed hazards) and the side/aim drawings;
  fx.js bolt-ish lines (410, 442), the storm cloud's lumps (634), vines (815); fxkit.js the frost flake arms (886);
  fx2.js 620, 985; fx-melee.js 120; fx-rogue19.js 275; fx-dash.js 116; puddles.js the puddle edge passes (166, 188, 194)
  and the snowflake (251).
- Direct `INK` in effect files is only eyes and small dark details (fills, not outlines): fx3.js 68/73/395, fx-hit-r19.js
  (only with ?hitfx), fxkit.js 904 (Rage's cursing text, kept), boss eyes. Left as they are.
- kits*.js draw nothing; tells.js (danger marks) has no effect strokes.

So the switch doesn't edit 600-odd call sites. **How it works:** `fxDraw(fade)` in js/fxa.js is already asked once per
piece of drawing with "is this an effect" (the see-through study put it there). With `?fxo` it also sets that piece's
outline: util.js `setFxInk('none'|'soft'|null)` flips `OUTLINES`/`OUTLINE` (live bindings every drawing file reads) and
makes `inkFor` give the soft shade. render.js puts the outline back after every group of drawing, so it can't leak onto a
unit. A shot's trail sets it inside `fxTrail` and restores the shot's. Puddle bodies remember at queue time whether an
effect queued them; bodies that join take the room's outline if any of them is the room's.

Two fixed widths don't follow OUTLINE (fx2.js 620 at 3.2, fx-rogue19.js 275 at 5): soft gives them the shade but not
the thinner line. Small; one number each if wanted.

## The films (docs/clips/calm23/)

tanks-vs-casters, seed 7005 (the calm22/fxa22 fight; blue wins at 74.5 s, 82.2 s film). Every film reports "replays
exactly" and no page errors.
- Whole fight: `today.mp4`, `none.mp4`, `soft.mp4`, `under.mp4`, `best.mp4` (under + soft).
- The busy cut, film 26 s to 48 s: `<name>-cut.mp4`.
- The close, film 32 s to 38 s at half speed (12 s), a 720 x 720 crop on the tanks: `<name>-close.mp4`.
- Another busy fight: rats-paladin, seed 2040 (73 rats on one Paladin, 26.9 s): `rats-today.mp4`, `rats-best.mp4`, cuts
  film 4 s to 18 s `rats-today-cut.mp4`, `rats-best-cut.mp4`.
- Stills (full resolution, one each): `look/<name>-close-<second>.png` (seconds of the close clip), `look/rats-<name>-<s>.png`.

**What I watched, frame by frame** (close clips; close second = film 32 s + half of it):
- **Close 0.0 s (film 32.0), the fireball lands on three burning tanks.** Today: three gold rings stuffed with licks; I
  cannot tell who is who or who was hit. No outline: the same pile as a soft orange glow; still no one visible. Soft: the
  same pile, lighter edges; still no one visible. Under and under + soft: the Paladin (top), the Dame and the Old Guard are
  all visible with their shields, health bars, stagger stars and the burning licks on their bodies; the rings and the
  burst licks sit round and under their feet. The lightning line to the Paladin reads in all five.
- **Close 0.8 s (film 32.4).** Today the Dame and Old Guard are hidden behind licks and hit stars; under + soft shows both,
  the ice spikes hitting the Old Guard, the lightning bolt in flight and the chain. Who hits whom: readable in under and
  best, not in today, none or soft.
- **Close 2.0 s (film 33.0), lightning on the Paladin, the Old Guard and Dame burning and shocked.** All five similar: this
  moment was already readable. In soft and best the shock crackle on the bodies is a pale yellow line instead of an
  inked one: it still reads, a little less crisp. The lightning bolt itself keeps its ink.
- **Close 4.6 s and 7.4 s (quieter moments).** Bodies are clear in all. Soft/best: the fire wall, fire puddle and snow trail
  are lighter-edged; burning licks on bodies still read as fire. No outline makes the fire wall look flat and washed out
  (the clearest "doesn't match style" risk of the five).
- **Statuses on bodies:** burning (licks on the body) shows in every version, drawn over the body as today; shocked
  crackle, frost and the stagger stars too. Under never moves a status's own looks.
- **What under costs:** a hit star drawn under the body it hits is partly hidden by that body (the flash of the hit on the
  body still shows). Fireball blasts still read as blasts round the feet.
- **Rats (rats-today vs rats-best, film 9 s and 12 s):** the busy look here is 73 dark rats piled on the Paladin and their
  white bite marks (slashes: kept, over). Best hides the rats' death puffs (grey dotted rings) under the crowd, so the pile
  is a little calmer, but it barely changes how busy it looks. Honest: this study does not fix that fight.

## Off is unchanged

39 stills of the same fight (every 60 frames, tools/fxa22/frames.mjs), from the base commit (d1e5ece, served from a
copy) twice and this branch with no switch once: 33 of the 39 repeat exactly between the two base runs (the other 6 vary
run to run even on the base: screen shake is random); all 33 are byte-identical on this branch. With no switch,
`fxDraw` is the old one-argument function, the gates run only where they did, and the reset calls are empty.

## Cost

tools/calm22/cost.mjs (the busy stretch, 300 frames drawn 4 times, 360 x 640 x3, headless Edge), measured while the other
two lanes were using the PC, so noisy: off 33.9 / 34.7 ms, soft 31.1, under 36.4, under + soft 35.6 / 39.0. Under adds a
second walk over the air effects and marks each frame (a few percent); soft costs nothing. Nothing is cached anew per frame.

## Checks
- `node --check` on every js file: all pass.
- `node tools/preview-check.mjs`: 0 / 0 / 0.
- `node tools/battles.mjs`: 538 battles, 0 problems, 8 ran out of time.
- Every film "replays exactly", no page errors; off byte-identical (above).

## For each thing the designer asked
- "Could also be because a lot of things render over the entities. When an entity has an effect it's particles can render
  over them, but i don't think explosions should": `?fxlayer=under`. Explosions, bursts and the particles they throw draw
  under the fighters; a status's own particles on a body stay over it. `under-close.mp4` / `best-close.mp4` at 0 s and 0.8 s
  against `today-close.mp4`.
- on snow trails and haste copies, "This is not a problem at all": left alone (they stay over and keep their counts; with
  soft, a trail's outline is soft like any effect's).
- "It might be how the effects are drawn. Having an outline usually signifies a lot of importance. That might be it, along
  with layering.": `?fxo=none` and `?fxo=soft`. Units, shots, slashes, beams, lightning, danger marks and icons keep the
  ink. `none-close.mp4` and `soft-close.mp4` at 0 s: the outline alone does not unbury the tanks; layering does.

## Open calls I made
- **Fire wall counts as flames for its outline** (it stayed solid for the see-through study). One line in fxo.js (`fireWallInk`).
- **Status bursts (a charm, fear or bleed landing), cast flashes and hex marks stay over**: they belong to a body or a caster.
- **Hit stars and death puffs go under**: they are bursts. A hit star is now partly behind the body it hits.
- **Particles: "a burst's" = more than three of one kind born on the same frame** (as calm22 sorted them); fewer are a body's dribble and stay over.
- **Danger-zone strikes go under and get the effect outline** (the strike is the explosion; the danger mark before it keeps its ink).
- **Soft shade**: 30% toward the ink, pale colours down to 50% grey, half width (`SOFT` in util.js). I first tried 38%/42%; it read almost like today.
- **Rats fight as the second fight**: the round 21 "too busy" film. It shows the limit of this study.

## Try it
`?fxo=soft&fxlayer=under` (my pick), or `?fxo=none`, `?fxo=soft`, `?fxlayer=under` alone. Films:
`node tools/show21/film.mjs <scenario> --seed N --q "fxo=soft&fxlayer=under"`, or `sh tools/calm23/films.sh <port> today best ...`.

## Files
- New, loaded by the game: **js/fxo.js** (add to the service-worker list).
- Changed (marked `(round 23, lane calm23: ...)`): js/util.js (setFxInk, the soft shade in inkFor), js/fxa.js (fxDraw sets the
  outline; FXG, FXU, fxFirst/fxLast, fxTrail), js/fx.js (gates use FXG; drawAirFx's burst; drawLocal split into flakes and
  bursts), js/fxkit.js (gates use FXG; drawMarks' burst), js/puddles.js (a body remembers it is an effect), js/render.js (the
  under pass, resets after each group).
- Tools: tools/calm23/films.sh (the films), tools/calm23/err.mjs (page errors on load).
- Deck draft: tools/riffle/decks/r23-calm23.json (not sent).
- Note: port 9013 is taken on this PC by an ASUS service (ArmourySocketServer), so I served on 9023 (and the base copy on 9024).
