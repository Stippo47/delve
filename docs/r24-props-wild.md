# Round 24, lane r24-props-wild: natural obstacles and props (art only)

Twenty natural props, seen from straight above, in art/r24/r24-props-wild/*.svg. Nothing is wired into the game: no
obstacle logic, no theme lists, no colliders. Pictures in docs/clips/r24-props-wild/ (per piece: `<name>.png` large on its
own floor, `<name>-arena.png` at game size beside the party, a foe of that dungeon and one of the kept rocks). Draft
Riffle deck (not sent): tools/riffle/decks/r24-r24-props-wild.json.

Tools (tools/r24-props-wild/):
- `gen.py` draws every piece by hand (points) in `lib.py`'s grammar and writes the SVGs + `pieces.json` (floor, scale,
  shadow r). `python tools/r24-props-wild/gen.py [name ...]`
- `make_spec.py` + `shots.mjs`: stills in the real game renderer (its floors, light, round shadow layer and outline),
  preview only: js/sprites.js and js/render.js are patched in the page, no game file changes.
  `python tools/r24-props-wild/make_spec.py [name ...] && node tools/r24-props-wild/shots.mjs tools/r24-props-wild/spec-all.json`
- `shadow-probe.mjs`: the one shadow rule for these props (below). `make_deck.py`: the draft deck. `insert.py`: a drafting
  helper that pastes pieces into gen.py.

## Study: what makes the kept rocks and props good

The bar was rock-1..4, obstacle-rock, barrel, brazier, crate (art/props), with the designer's notes: "Try 4 styles" for
rocks (rock-1..4 are those four), grid obstacles one cell each, about a unit's size ("1 unit can almost fit in the space
the objects occupy"), "Props drawn in code: GOOD", the ice wall note ("ice chunks, ragged, not spikes, like boulders"),
and the troll/yeti boulders kept round and readable. Seen in a Wildwood arena with the party, a wolf, a dire wolf and an
Ent (docs/clips/r24-props-wild/study-arena-wildwood.png, study-big-rocks.png):

- **One big simple silhouette** per piece, filling most of its cell; a small satellite (rock-1's pebble) breaks the circle.
- **Three values only**: a body gradient running top-left light to bottom-right dark, a lit top face (a paler copy of the
  form, smaller, pushed up-left, with its own small drop shade), and the body's own shape laid over itself shifted down-
  right in see-through dark for the shaded side. One soft white streak on the lit edge. No texture noise.
- **The outline is the game's**, one weight round the whole silhouette; inner lines are soft, low-contrast, never ink.
  rock-3 outlines each stone on its own (`data-ink="own"`) so a heap reads as separate stones.
- **Muted, slightly warm greys and browns**; colour saturation is left to the fighters, so props sit back.
- **Detail kept to what reads at ~75 px**: rock-4's facets and the barrel's staves are three or four big shapes, not many.
- **The ground shadow is the renderer's** round disc, not in the file.

## The three first pieces and what changed after critique

The lane's first agent made a mossy boulder, a stump and a toadstool (try-big.png, its arena shot came out blank: the
`clip` crop was wrong; shots now take a `crop` in screen pixels). Critique and redo:

1. **Mossy boulder.** Before: moss as drips with triangle highlights that read as arrows, the stone's lit top peeking out
   between drips as grey teeth. After: the moss is a cushion with lobed edges (the Ent's crown language), clipped to the
   rock so the rock keeps the one outline; its lighter lobes and a streak on top; the stone's lit face moved to the
   uncovered right side; pebble smaller. Reads as a mossy rock at game size.
2. **Stump.** Before: five narrow gaussian roots = a starfish; the crack from the centre read as a clock hand. A second
   try with four broad roots read as a square cushion. After: each root a broad base narrowing to a round tip, five of
   different lengths and angles; the crack enters from the rim only. Still the weakest of the three on shape.
3. **Toadstool.** Kept nearly as it was (it read first time). Fewer, bigger spots (small ones turned to noise at game
   size), the two young caps moved apart so they no longer read as ears.

Rules taken from this for the rest: no pair of similar marks side by side (two lit tops on a split boulder, two holes,
two blobs in a lava pool all read as **eyes**; each was redone), no regular spikes (sawblade/starfish), every piece
one fused form or clearly separate own-outlined parts.

## The pieces

| Name | Floor | What it is | What makes it different |
|---|---|---|---|
| boulder-moss | Wildwood | round boulder under a lobed moss cushion | the moss is a second material over the stone, not a recolour |
| boulder-cracked | Warren | big boulder, forked crack, chip scar, a loose chip | the crack with a lit lower lip is the read |
| boulder-geode | Warren | boulder split along its dark side, violet crystals in the split, faint glow | a coloured seam on the shaded side; floor glow layer (#glow) |
| boulder-snow | Frost | boulder under an overhanging snow drift, three icicles | white top half, the rock only shows on the shaded side |
| stump | Wildwood | ringed face, one crack, five roots | roots make the silhouette, not a circle |
| log | Wildwood | two cells long: sawn end, splintered end, branch stub, moss | long obstacle; shadow as a row of discs (`sh`) |
| tree | Wildwood | an oak crown only, lobed, three tiers of light | see "trees" below |
| bramble | Wildwood | dark mound with thorns round the edge, two canes, red berries | spiky silhouette, unlike the round crown |
| mushroom-big | Wildwood | great red toadstool and two young ones | the brightest prop; spots kept few and big |
| crystals | Frost | ice-blue prism shards bursting out of a rock seat | six-sided prisms with a lit face and a ridge line each |
| ice-chunks | Frost | three ragged ice chunks heaped like boulders | the designer's own ice-wall note: chunks, ragged, not spikes |
| lava-vent | Ember | black cone, lumpy rim, glowing crater, hot cracks | glow layer; nothing in the pool that could read as a face |
| basalt | Ember | six basalt column tops at three heights | hexagons, the only hard-edged geometry in the set |
| cactus | Dunes | three barrel cacti, ribs and spine dots, one pink flower | scalloped rib silhouettes |
| beast-skull | Dunes | huge horned skull from above | horns make a wide T silhouette |
| ribcage | Dunes | two cells: spine and five pairs of ribs | long obstacle, open silhouette |
| ant-mound | Dunes | lumpy clay mound, four chimney mouths | lumpy cluster on a lobed base |
| reeds | Sewers | blades fanning over a mud tussock, cattail heads | thin blades, light ones over dark ones |
| lily-pads | Sewers | five notched leaves and a water lily | flat: no shadow (`flat`), walked over, a floor decal |
| web | Frost (web caves) | spokes, spiral, frost beads, a silk-wrapped catch | flat: no shadow, unoutlined threads |

Floors: each is shown on the dungeon it belongs to (Wildwood, Warren, Frost, Ember, Dunes, Sewers).

**Trees from above, without hiding fighters.** A crown seen from above covers whatever is under it. The way taken here:
the crown is the obstacle. It is drawn to one cell, the size the designer set for grid obstacles, and nothing walks
under it, so nothing is ever covered. A wide crown that fighters walk under would need game logic (fade the crown when a
unit is beneath it), which this lane must not add; noted for later.

**The one shadow rule.** js/shadowfit.js keeps a body's round shadow to at most 1.3 times the body's own size (its area
as a circle). Props get the game's round disc of r x 1.45 (render.js). `shadow-probe.mjs` measures each art's body at
its drawn scale and gives the r whose disc meets the rule; each piece's `r` in pieces.json is set to that (18 to 27 room
units). The two long ones (log, ribcage) use a row of smaller discs along their length (`sh`), each within the rule. The
flat ones (lily pads, web) cast none. If a future obstacle collider is bigger than that r, the shadow must still use the
fitted size.

## Dropped (made, looked at, not good enough)

- **roots** (two tries): arches of root read as bananas or a starfish however the taper was set.
- **stalagmites** (two tries): from straight above a spire is a disc; rings read as snail shells, ridges as beach balls.
  It needs a view the game doesn't use.
- **mesa / dune rock** (two tries): terraced sandstone read as a hazelnut, then a jelly mould.
- **brown cave mushrooms**: read as bread rolls with navels, and too close to the toadstool's shape anyway.
- **split boulder**: the two lit halves read as a face; replaced by the cracked boulder.

## What still looks off

- **web** is thin and pale; on the Frost floor at game size it nearly vanishes (it would read better on the Crypt's dark
  floor). The wrapped catch is small.
- **reeds**: the cattail heads read as beans at full size; fine at game size, but the weakest plant.
- **ant-mound**: reads more like a cratered cookie than a termite tower when large.
- **stump**: better than the first try, but the roots are still a bit regular.
- **boulder-geode**: the crystals in the seam are rectangles at full size (their points are clipped by the seam).
- **ribcage**: reads as a fish skeleton as much as a giant's ribs.
- The boulders share one construction (on purpose, to match rock-1); their difference is the second material.

## Favourites

lava-vent, log, mushroom-big, boulder-snow, cactus, crystals, basalt, beast-skull.
