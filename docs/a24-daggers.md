# Round 24, lane a24-daggers: daggers and knives

The designer: "Get agents to make BUNCH OF ASSETS. Trying as hard to stay with the stuff we have now." This lane's pool
is daggers and knives, for the planned unit creator (docs/creator22.md, creator22b.md). Nothing is wired into the game.

**What there is:** 22 kinds of knife, 60 shapes across their grades, 11 materials, 5 conditions, 6 trims, 9 school
touches, and pairs for twin-blade fighters. Any mix draws: a rusty bronze kris, a gemmed stiletto of frost, two
karambits of poison. 110 pictures in docs/clips/a24-daggers/ (one item each: large alone on a floor, then held by the
plain base person close and at game size in four facings on two floors), square thumbs in thumbs/.

**How it is made:** js/gear-daggers.js, in code, no finished pictures. A blade is a centre line (straight, or bent for
fangs, claws, sickles, kris waves) and two edges given as offsets along it, with a ridge between them: the light face
left of the ridge, the dark face right, exactly the heroes' gSteel (light left, darker right, hard line down the
middle). Single-edged knives put the ridge near the edge, so the dark strip reads as the bevel. Edge modifiers then
cut the shape: knapped scallops (stone, glass), unevenness (bone, crude), saw teeth, a swordbreaker's comb, chips,
a snapped point. Guards, grips and pommels are their own shapes with the brass-and-shade treatment of the heroes'
guards, and the guard throws a contact shadow on the blade.

## The pool

| family | grades (each a shape step) | what makes it different |
|---|---|---|
| Dagger | 1 Crude (no guard, cord binding, uneven) · 2 Dagger (the Bandit's: bar guard, knob) · 3 Fine (curled guard, fuller) · 4 Knight's (swept guard, ring pommel, longer) · 5 Heirloom (scrolled guard with a point down the blade, pear pommel, longest) | the base line: guard and length grow each step |
| Fang | 2 Hooked knife · 3 Fang (the Twinfang's) · 4 Great fang (deeper hook, saw back, spike pommel) | curves in to a hook |
| Kitchen knife | 1 Old (short, edge worn hollow, no bolster) · 2 Kitchen knife (bolster, rivets) · 3 Chef's knife (deep, long belly) | straight back, edge bellies up to the point |
| Carving knife | 2 Carving knife · 3 Carver (finger guard, longer) | long, narrow, the point turned up |
| Cleaver | 1 Chopper (small, round front) · 2 Cleaver (square, hole) · 3 Butcher's (biggest, thick spine) | a slab |
| Stiletto | 2 · 3 Fine (curled guard) · 4 Duellist's (cross guard with a ring, longest) | a needle: reads as a line |
| Dirk | 2 · 3 Long (studs, disc) · 4 Highland (thistle pommel, saw back) | long, no crossguard, swelling grip |
| Kris | 2 three waves · 3 five waves · 4 seven waves (bigger guard) | wavy; the wave count is the grade |
| Parrying dagger | 2 Long-guard · 3 Ringed (side ring) · 4 Main-gauche (shell guard, knuckle bow) | big guards for catching swords |
| Swordbreaker | 3 · 4 Great (more teeth, ring pommel) | teeth along the back |
| Push dagger | 1 Punch knife · 2 Push dagger (plate) · 3 Katar (side bars past the fist) | held across the fist, the blade out from the knuckles |
| Throwing knives | 2 two · 3 three · 4 a fan of five | no grip, held as a fan; the count is the grade |
| Kunai | 2 · 3 Great kunai (tassel) | leaf blade, cord grip, a ring |
| Tanto | 2 · 3 Fine (bigger guard, tassel) | straight, a chisel point, a small oval guard |
| Hunting knife | 2 · 3 Big (saw back, knobbed guard) | clip point |
| Seax | 2 · 3 Long | the broken back |
| Sickle | 1 Hand sickle · 2 Sickle · 3 Kama | a crescent; the kama is the right-angled fighting one |
| Karambit | 2 · 3 Tiger claw | a claw with a finger ring |
| Bone knife | 1 Splinter · 2 Bone knife (knuckle-end pommel) · 3 Jawbone (teeth along the edge) | bone, bound with hide |
| Flint knife | 1 Flake (on a stick) · 2 Flint knife · 3 Long flint blade | knapped stone bound to wood |
| Ritual dagger | 3 Ritual dagger (moon guard) · 4 Sacrificial knife (a half-moon blade) · 5 Serpent blade (horned guard, eye pommel) | for the cults |
| Wrist blade | 3 Wrist blade · 4 Assassin's blade (plated bracer) | strapped under the wrist, out past the fist |

Other axes (any family): **material** wood, flint, obsidian, bone, bronze, iron, steel, silver, gold, dark steel,
crystal (stone and glass are knapped with flake scars; obsidian has a glass streak; crystal has facets; bone has
pores; wood has grain; guards follow the metal). **Condition** sound, chipped (bites out of the edges), rusty (rust on
iron and steel, green on bronze, tarnish on silver, grime on gold, weathering on stone), broken tip (snapped
zigzag), cracked. **Trim** plain, engraved (fuller and etched curls, dots on the guard), gemmed (gem pommel and guard
stone, colour picked), wrapped (cloth grip and two tails that show behind the fist, colour picked), gold inlay, saw
back. **Touch** poison (drips, a bead line on the edge), fire, soul fire (green), frost (ice crust and shards),
storms (sparks), shadow (smoke), blood (a run and drops), light (glow, a star at the point).

## Spec

```js
import { heldFolk, daggerItem, daggerAlone } from './js/gear-daggers.js';
const spec = { family: 'kris', grade: 3, material: 'bronze', condition: 'rusty', decor: 'engraved', touch: 'fire', gem: 'ruby', wrap: 'red' };
heldFolk(folkSpec, spec, 'same');            // a folk figure with a pair (or a second spec, or null)
heldFolk(folkSpec, spec, null, { fxApart: true }); // touch drawn outside #sprite (for boards: its own soft outline)
daggerItem(spec);  // { defs, body, under, over, sil, hand, spread, name } in the item frame: fist at 0,0, blade along +y
```

Fields left out take the family's defaults. `daggerName(spec)` gives the everyday name ("Green with age bronze engraved
five-wave kris of fire").

## Lifted from today's art

- The Bandit's knife and the Shade's daggers: the straight ridged blade, the brass bar guard (E8A030 with a shaded
  right half), the dark leather grip. That is Dagger grade 2.
- The Twinfang's hooked dagger: the curve in and the hook, and the round 5 rule that the left hand is the exact mirror
  of the right, shading too. That is Fang grade 3 and every pair.
- The round 3 weapon rule (armed hands drawn before the body, so only the fist shows at the shoulder's front edge),
  and the round 4 hand rule (the fist long along the handle, four knuckles on the outer side).
- The folk figure (js/folk.js) is untouched: heldFolk takes its file, moves the armed hand groups in front of #body,
  and swaps the bare fist for the gripping fist, using the folk's own hand gradient. Gradient ids name blade, metal
  and grip, so parts.js's bareArm can tell weapon from hand later.

## Open calls and my picks

- **Held size.** In the hand the item is drawn 1.18x its own frame, close to the Bandit's knife (weapons not too
  small); the longest ones lean outward up to 16 degrees so the tip stays in the 220 box. Pick: keep.
- **Touch outline.** Touches carry a thin darker shade of their own colour (round 23's soft effect outline) and are
  drawn apart from the figure's ink outline on the boards. In game they would need the same: their own layer, not
  inked by parts.js. Pick: a `touch` layer beside the arm when the creator wires weapons.
- **Grades per kind.** Not every kind has five; the plain dagger is the full ladder, others 2 or 3 steps, as the
  creator plan's web allows. Pick: keep, add steps only where a shape is clearly missing.
- **The wrist blade** reads like a stiletto from above at game size, because the bracer sits under the shoulder.
  Pick: keep it, it is the assassin's look close up; a bracer showing would need a sleeve.

## Still looks off (my own check)

- At game size most grade steps within a kind read as length and guard width, not detail; the crude dagger, kitchen
  knife grades and throwing-knife counts are the faintest steps.
- Touches are small at game size (a few pixels); fire, frost and light read, shadow and storms barely do. In game they
  would move, which helps.
- The kama pair crosses under the chin; fine close up, busy at game size.

## Tools

`node tools/a24-daggers/boards.mjs [set|id ...]` the pictures; `review.mjs <out.png> [set ...]` a working contact sheet
(not a board); `import-check.mjs [port]` the module in headless Edge; `deck.mjs` the draft deck
tools/riffle/decks/r24-a24-daggers.json (not sent).
