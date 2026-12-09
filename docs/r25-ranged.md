# Round 25, lane r25-ranged: the ranged pool done again

The designer, on round 24's art: "go back through everything and do it right ... Compare to already approved work."
This lane redid `js/gear-ranged.js` (bows, crossbows, rocks and slings, thrown and blown, arrows, bolts, stones,
materials, condition, decoration, mixes). Nothing is wired into the game.

Every picture is drawn by the game's own renderer (`js/parts.js` loadArt / getRig / paintRig and its ink outline) in
headless Edge: `node tools/r25-ranged/shots.mjs tools/r25-ranged/jobs-boards.mjs [filter]` (page:
`tools/r25-ranged/page.html`, sets: `tools/r25-ranged/sets.mjs`). Pictures are in `docs/clips/r25-ranged/` (git-ignored):
one item per board (alone, zoomed with its outline zoomed the same; on the plain person; game size in four facings on a
light and a dark floor, the approved hero it copies beside it). `_check/` and `study/` are my own checking sheets.

## Step 1: why round 24 fell short (`study/study-*.png`: approved heroes next to the round 24 pieces)

- **Outline** (lesson 1): the boards used the bases19 SVG filter, blocky round sharp points ("Why outline pixelated").
  Even through the game renderer, a big view showed teeth round sharp points: `grow()` stamped 24 copies whatever the
  radius. Fixed in the renderer (below).
- **Bows** (lessons 4, 7): the self bow's curve was a power curve, straight-limbed (a V; "too flat"), as thick as the
  Archer's; the grip was a straight box laid on a curved limb ("doesn't align"); caps, scrolls and bands were placed
  by point and angle, not grown from the limb ("misalignments").
- **Crossbows** (lessons 4, 5, 11): the string was pulled back to the nut in a deep V ("bending inwards"); the bolt was
  the Crossbowman's size and lost in the shared outline ("tiny bolt"); the hand crossbow's fist sat on top of it; the
  arbalest's windlass and the repeater's box were piles of small parts ("confusing").
- **Ammo** (lessons 10, 11): arrows were thin sticks with a small head and fletch narrower than the outline, not the
  game's own arrow; ammo shared the figure's outline so it vanished into the weapon; stones were small.
- **Stars** (lessons 5, 1): three small stars fanned beside the fist, half the Ninja's size.
- **School touches** (lesson 6): flames, drips, sparkles baked into the art. All removed.
- **Feathers** (lesson 4): tied at the very tips pointing back over the shoulders, turned at odd angles.
- **Shine** (lesson 2): white streaks on steel prods and flint, highlight dots on stones. All removed.

## Step 2: the first three (`first/first3-side.png`), critique and redo

Self bow, masterwork self bow, light crossbow and the star beside the Archer, Crossbowman and Ninja. What I found and
changed before doing the rest:
1. The arrow's own outline (a new opt-in in the renderer) poked out round the drawing fist where the nock and fletch
   were hidden under it: black spikes on the chin. Fixed by putting the arrow under the drawing fist with only the
   narrow shaft hidden; the fletch comes out of the fist's front, as it does drawn to the chin.
2. The arrow drawn over the fist with its own outline hid the fist entirely (the outline is 6 units each side). Hence 1.
3. The scroll finials curled in over the string; turned outward.
4. A 62-unit arrow ran past the raster box; now 52 fletch-to-point, with the head 1.4x and the fletch 1.25x the game
   arrow's proportions so they read at game size.
5. The star's points were needles (a soft, fuzzy outline); fatter points, rounded tips, the Ninja's pale steel.

## Every designer comment, and what I did

| Comment (round 24 deck) | What changed | Picture |
|---|---|---|
| bows: REDO, picked crude bow, masterwork | crude bow kept (green stick, twig stubs growing out of the limb, twine lashings now cut along the limb); masterwork kept and realigned | `bows-crude.png`, `bows-self-master.png` |
| self bow plain: "Too flat. Maybe a bit too thick" | the Archer's own curve (his bow's midline as the spine), 9 at the grip to 5 at the tips (his is 11 to 7), lit across like his gWood | `bows-self-plain.png` |
| self bow good: "Doesnt align" | the grip is a run of the limb's own spine, 1.4 wider than the limb, wrap lines painted across its tangent | `bows-self-good.png` |
| self bow master: "Misalignments" | caps are runs of the limb carried 2.5 past the tip; the scroll continues the limb's own line and curls outward; the bands sit at equal distances each side of the grip, symmetric by construction | `bows-self-master.png` |
| crossbows (IDK) hand plain: "some shapes feel off. Slight misalignments" | rebuilt on the Crossbowman's: one moulded stock, a prod with swept tips, an iron bridle round the join | `crossbows-hand.png` |
| hand fine: "Render above hand?" | yes: the hand crossbow is drawn over the fist that holds its grip | `crossbows-hand-fine.png` |
| hand master: "Tiny bolt"; light fine: "Bolt is tiny" | bolts are their own part with their own outline, a head 17 wide (was 12), on every crossbow | `crossbows-light.png`, `bolts-*.png` |
| light good: "Why string bending inwards" | the string runs almost straight just behind the prod (a 3-unit dip, like the Crossbowman's) | `crossbows-light-good.png` |
| heavy fine: "Word details" | fewer details: caps, a stirrup, no scrolls or small bands | `crossbows-heavy.png` |
| arbalest: "Confusing"; repeater: "Slightly confusing" | **cut**: I could not make the windlass or the bolt box read at game size | none |
| slings: REDO, none picked | rock and slingshot first (your base weapons); stones bigger, own outline; slingshot fork wide and out in front so its Y and bands show past the fists; sling is the Slinger's with a bigger stone. Staff sling cut | `slings-*.png` |
| stars plain: "Why outline pixelated. A bit small" | the game renderer's outline, smoothed at big sizes (below); the Ninja's star at his size (40 across, was 21) | `thrown-stars.png` |
| stars good: "Don't like how they are held like that. Spread out. Maybe a bit small" | one star in front of the fist, the fist over its back point, as the Ninja holds his; Ninja size | `thrown-stars-good.png` |
| thrown: picked bolas, bolas good | kept; balls bigger (17 across), cords clean | `thrown-bolas.png`, `thrown-bolas-good.png` |
| arrows field: "Weird outline. Small fletch"; broadhead: "outlines so weird ... fletching pretty small" | the game renderer's outline; the game's chevron fletch at 1.25x | `arrows-field.png`, `arrows-broadhead.png` |
| long flight: "arrows seem small ... didn't use the base of the arrows in the game. Also arrows/ammo should be separate/rendered with own outline on weapon" | arrows built on js/fx.js's arrow (chevron fletch, shaft, triangle head, its colours), bigger; the arrow is its own part `#ammo` with its own outline drawn over the bow, riding with the drawing hand | `arrows-fletch-long.png`, `film-draw-master-longflight.mp4` |
| arrows: picked field, bodkin, barbed, swallowtail, blunt, whistler, long flight | all seven kept on the new arrow | `arrows-*.png` |
| bolts quarrel: "Should be Bolts no tail. Slightly shorter." | no fletch on any bolt; 42 long against the arrow's 52 | `bolts-*.png` |
| shot: "too small, and don't have their own outline" | 19 across (was 12), own outline in the pouch; spiked shot and cobble cut | `shot-*.png` |
| materials, condition: REDO | materials: no shine (steel was given a white edge), yew/horn backs painted along the limb; condition: the crack painted along the limb, following it; warped cut (it looked like a bad drawing) | `materials-*.png`, `condition-*.png` |
| deco: picked beads; feathers: "Weird placement and rotation" | beads kept; feathers hang from cords tied a little in from the tips, trailing forward, each in its cord's line | `deco-beads.png`, `deco-feathers.png` |
| school touches: REDO; wind: "Most of these effects should be animated" | all baked touches removed; `fxAnchor(spec, build)` gives where an animated effect attaches | `anchors.png` |
| mixes: "If all the pieces were good this could have potentially been cool" | four mixes on the redone parts | `mixes-*.png` |

## Game code changed (both opt-in or invisible at game size; marked `round 25, lane r25-ranged`)

- `js/parts.js` splitSvg / buildSet / paintRig: a part marked `data-ink="own"` gets its outline drawn just under itself
  (over the parts before it) instead of in the shared outline pass; `data-follow="arm-r"` makes a part ride with that
  arm's pose and hide with it (disarmed, away). No existing art uses either, so nothing in the game changes.
- `js/parts.js` grow / growOwn: the outline's stamps sit at most about 2 px apart round the ring
  (`max(24, ceil(PI * r))`). At game size r is a few pixels, so 24 stamps as before; only big draws (zoomed boards,
  a pinch zoom) get smoother points. Checks: every js file passes `node --check`; `node tools/preview-check.mjs` clean;
  `node tools/battles.mjs`: 538 battles, 0 problems.

## The spec now

```js
import { rangedOnFolk, rangedSvg, ammoSvg, rangedParts, fxAnchor } from './js/gear-ranged.js';
const spec = { family: 'selfbow', grade: 'master', material: 'elm', condition: 'sound', deco: ['beads'],
  ammo: { family: 'arrow', head: 'barbed', fletch: 'long' } };      // arrow | bolt | shot
rangedOnFolk(spec, folkSpec)  // the figure: #arm-l (bow + bow fist), #ammo (own outline, follows arm-r), #arm-r (drawing fist)
fxAnchor(spec, 'average')     // { line: [[32,144],[168,144]], point: [x, y], path: [...] } in the 220-box figure frame
```
`school` is gone from the spec and the key (effects come from the casters lane at `fxAnchor`). Families now:
crudebow selfbow shortbow longbow recurve hornbow, handxbow lightxbow heavyxbow, rock slingshot sling, stars bolas
boomerang chakram blowpipe. Round 24's tools (`tools/a24-ranged/`) used the old API and are left as they were.

## Cut

Arbalest, repeating crossbow, great bow, staff sling, spiked shot, cobble, frost and rope arrows (a crystal head and a
grapnel: fussy at game size), the warped condition, the toothed chakram (read as a cog), ribbons.

## What still looks off (honest)

- At game size the arrow's own outline over the bow fist hides most of that fist: you see a dark-edged arrow across
  the bow's middle, as the outline is 6 units each side of a 5-unit shaft. It reads, but it is heavier than the Archer.
- The slingshot drawn reads as a triangle of bands round the two fists; the fork shows, but it is busy.
- The crossbow stirrup mostly hides behind the bolt's head and outline: the good grade's step is weak at game size.
- Feathers overlap each other (the red one is half behind the cream one).
- Materials are mostly colour, by nature.
- Fletch types only show in front of the drawing fist (the back half is in the hand), so they differ little when held.

## Files

`js/gear-ranged.js` (rewritten), `js/parts.js` (two marked changes), `tools/r25-ranged/` (page, shots, sets, jobs,
deck), `tools/riffle/decks/r25-r25-ranged.json` (draft, checked, not sent), this file.
