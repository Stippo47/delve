# zoo25: the Zoo (round 25)

A page of its own, `zoo.html` (+ `js/zoo.js`), like `lab.html`: every new enemy and prop made in round 25, drawn the way
the game draws it, at game size on the phone. Live: https://stippo47.github.io/delve/zoo.html (once merged). Linked from
`lab.html` (top right, "zoo"). No game file changed except that link.

## What it shows
- **A grid by family**: Beasts (18), Undead (20), Folk (13), Magical (23), Props (49: 29 dungeon incl. the fallen pillar
  laid as a row, 20 natural). Each tile at **game size** (render.js's scale on this screen: width / 494 x 0.8 CSS px a
  room unit), its shadow, a yellow note if it moves or has versions. Tiles draw only while on screen.
- **Tap one** (or open `zoo.html#<id>`): a large view (moving), then the **game size** strip on the floor's 80-unit cells
  beside the Paladin, then the **four facings** at game size (figures; props stand as drawn, as in the game). Back
  goes back to the grid. Bar: Motion, Effects and Light floor toggles.
- **Iron golem builder**: head (helm, dome, horned) and each hand (fist, claw, drill, flamer, cannon, laser, current):
  all 147. Put together in the page from the generator's exported files (`art/r25/r25-arcane/iron-golem/iron-head-*.svg`
  for body and head, `iron-hands-*.svg` for each hand; the hand files' ids prefixed so their defs can't clash), one SVG
  as a blob url, so it is drawn by the same renderer with the same shadows handed to the hands.
- **Elemental heads**: A (the core), B (made of the element), C (core with a crest) for all nine.
- **Other versions**: zombie mouths (crooked, slack, gaping), ghoul (hands only, forearms).

## How it is drawn (the game's own code)
- Figures: `js/parts.js` loadArt / getRig / paintRig, the ink grown by `lineFor(sizeU)` (the game's outline at any
  zoom), raster sizes bucketed as the game does. Shadows: render.js's one shadow layer (discs merged, laid at 0.36),
  `shadowfit.js`'s rule on the size.
- Props: a copy of `js/sprites.js`'s prop path (its prop names are a fixed list, so the page can't ask it for new files):
  loadProps' layer split, getProp's 16 px size steps and OUTLINE-in-pixels, inkProp's thresholded silhouette grown by
  parts.js growInk. Size 86.4 x sc a box, as render.js prop(). Shadow discs from the rooms lane's `pieces.json`
  (`sh` lines for long things, `flat` for none).
- Effects: `js/fx-touch.js` drawTouch at each piece's `data-fx` anchor: elementals' core shows their school (fire,
  frost...), storm's fists sparks, the golem's chimney smoke, flamer fire, current sparks (storm), cannon smoke, laser
  weak sparks; haunted blade necromancy; folk: dwarf's helm lamp and gravedigger's lantern a candle, plague bearer's
  censer smoke, lich's claw and skeleton mage's staff and claw necromancy; altar and candelabrum candles.

## The moving parts (one small loop per creature on screen)
- **Tails in parts** (`back-tail-1..n`: giant rat, plague rat 4, panther, monitor 5): a spring chain with render.js
  drawTail's springs, each link turned to its joint and its pivot moved onto the end of the one before, trailing a
  body that turns to and fro. One-part tails (`#back`: kobold, lizardfolk, bone hound, bone rat, demon brute, stag) the
  same with one link.
- **Toad**: closed, then `toad-open.svg` with `#front-tongue` shot out (pose dy 95) and back; then closed again.
- **Scorpion**: the beasts lane's own strike (`tools/r25-beasts/page.html` ANIM.strike): the tail rears over the back
  and stabs past the head, inked on its own while raised (lesson 11); the pincers snip.
- **Centipede**: a wave runs from `#head` down `#seg-1..6` to `#tail`, each turned on its front joint.
- **Wings**: bat and vulture wings fold in and out (squeezed across from the shoulder, swept back a little); the
  pixie's wing pair flutters.
- **Sway**: capes, hair, tentacles, streamers (`#back`) of the wraith, banshee, crawler, watcher, grimoire ribbon,
  haunted blade chain, elementals; a lighter sway on the owlbear's tail fan, croc, gnoll mane, mummy strips, snapjaw,
  pirate.

## Checks
- `node --check js/zoo.js`, `tools/zoo25/shots.mjs`.
- `node tools/zoo25/shots.mjs check`: headless Edge at 390 x 844, dpr 3, mobile: scrolls the whole grid, opens all 123
  pieces, every golem head and hand on both sides, every version picker, waits each time until every view is drawn at
  its own size: **no console errors, no failed requests**.
- Pictures (git-ignored, `docs/clips/zoo25/`): `grid-top.png`, `grid-<family>.png`, `piece-<id>.png` (as the phone opens
  it) and `piece-<id>-all.png` (the whole page of it). Films: `<id>.mp4` (the large view, 4 s at 30 fps, made frame by
  frame on a manual clock: `zoo.html?clock=manual`, `ZOO.step(dt)`), `grid-beasts.mp4`, `grid-magical.mp4` (tiles moving
  at game size).
- `node tools/zoo25/shots.mjs perf`: the page's own drawing time a frame (headless Edge, software drawing, a desktop):
  grid 1.7 to 3.2 ms with 12 to 18 tiles moving at once (magical, all effects, is the dearest), props grid 0.3 ms, an
  open piece 2 to 4 ms (six views). Only tiles on screen draw; still ones draw once; the grid stops while a piece is open.

## What still looks off / limits
- The tails' swing comes from the page's own made-up wander; in a fight the unit's real turning would drive it. With
  slow turns the rat's tail only bends gently.
- The scorpion's strike is the beasts lane's test pose: from straight above a tail rearing over the back is mostly
  foreshortened, so it reads as the tail folding forward over the body.
- One-part tails (kobold, demon brute) can only swing as a stiff piece.
- The pixie is 64 units: at game size its flutter is a few pixels.
- Props are drawn by a copy of sprites.js's prop path, not sprites.js itself (it only loads a fixed list of names);
  if that code changes, the copy must follow.
- The golem's laser hand's effect (weak sparks at the blade's tip) is a stand-in: fx-touch has no hum or blade glow.
- Effects at game size (the chimney smoke above all) are as fx-touch draws them; the smoke is big next to a figure.
