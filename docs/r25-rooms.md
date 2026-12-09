# Round 25, lane r25-rooms: rooms, dungeon props and natural props, redone

Art only: no room logic, no game file changed. Everything the designer sees is drawn by the game's own renderer in a real
room at phone size (390 x 844, dpr 3): the places through render.js's `w.paintGround` hook (installed on Object.prototype
by the preview only), the props through sprites.js getProp and its own ink (the page patches sprites.js so a name with a
slash loads from art/). No feMorphology outlines anywhere.

## Files
- Rooms: `tools/r25-rooms/places.js` (the 18 places), `kit.js` (walls, joins), `f19.js`, `shoot.mjs`
  (`node tools/serve.mjs 9110`, then `node tools/r25-rooms/shoot.mjs [--only id,id] [--views room,fight,door]`),
  `make-deck.py`. Pictures: `docs/clips/r25-rooms/<place>/room.png` (one fixed test room: two doors, a wall run joined
  to the side wall, a free one, an inner and an outer corner, a fight) and `fight.png` (a random room of that dungeon).
  Round 24's places in the same views: `docs/clips/r25-rooms/r24-<place>/`; today's rooms: `before-<dungeon>/`.
- Dungeon props: `art/r25/r25-props-dungeon/*.svg`, made by `tools/r25-props-dungeon/pieces-r25{a,b,c}.mjs` +
  `build.mjs`; pictures by `run.sh [names]` into `docs/clips/r25-rooms/props-dungeon/<name>.png` (large) and
  `<name>-arena.png` (game size, beside the party, a foe, the kept crate and barrel). The study (round 24's pieces and
  the kept props through the renderer): `docs/clips/r25-rooms/props-study/`.
- Natural props: `art/r25/r25-props-wild/*.svg`, made by `python tools/r25-props-wild/gen.py`; pictures in
  `docs/clips/r25-rooms/props-wild/` (same two kinds).
- Draft deck (not sent): `tools/riffle/decks/r25-r25-rooms.json` (passes `riffle check`).

## Study: why round 24 fell short (checked against today's rooms and the kept props)
- **Walls vs doors.** Shot at the doors (`r24-*/door.png`), every round 24 wall was 30 units deep (face 14-16, top 16)
  while the door art's opening peaks 43 units past the floor's edge and its frame 56: the doors stood up out of the walls
  like stone stickers, and the walls looked flat next to the door's tall face. Wall pieces (caps, crystals, banners,
  columns, outfalls) were also spaced with no idea where the doors were.
- **Joined wall runs.** A wall run touching the room's wall was drawn as its own slab, ink round it, over the room wall's
  face: the room wall ran on underneath (worst in the library, where the run is a bookcase).
- **Props.** Line highlights (white sheen strokes) on matte stone and wood, crescent shading (an offset ring) on columns,
  baked glows and flames (forge, candles, lava vent, basalt), cracks stamped on that ignore the form, 1x1 sizes where
  2x2 was wanted, a statue invented rather than taken from the game's own units, a weapon rack drawn as a side view,
  fussy coin texture, stacked crystal shards.

## The walls (every place)
- **"Walls for all of these overall don't work with the doors. Not tall enough / same angle":** every wall's face is
  now 40 deep and its top 8 (48 in all, the most the floor picture holds: render.js caches the floor 48 past the room).
  The opening of the door now sits inside the face and only the frame's crown rises 8 above the wall's top, like an
  arch set in a wall. The face is foreshortened like the door's, so the two read as one wall. Pictures: any
  `<place>/room.png`. If the crown should be flush, the floor cache's pad would go from 48 to 56 (one number in
  render.js, for whoever wires this in).
- **Joined runs mesh (library: "The protruding walls have to mesh with perimeter walls"):** a run that touches rock or
  the room's edge has no face on that side; its side faces turn the corner into the room wall's face with a 45 degree
  mitre, and its top runs on through the wall band into the wall's top (the tops join, as walls do in a plan); the ink
  goes only round its foot. Free runs keep a face on all four sides (30 deep, so an 80-wide run still has a top).
  Pictures: `library/room.png`, `ossuary/room.png`, `throne-hall/room.png`.
- Wall pieces now keep out of the doors (`K.nearDoor`): banners, columns, crystals, timber, caps, shop fronts.

## The places, comment by comment
| Comment | What changed | Picture |
|---|---|---|
| library: "Carpets too regular" | rugs of different sizes (long or near square), four muted colours never twice in a row, some turned, off-centre, some stretches bare; bookcases are two shelves now | `library/room.png`, `fight.png` |
| throne hall: "Don't like walls" | a hall's wall: dark plinth course, big dressed courses, a moulded cornice under the lip, long narrow swallowtail banners hanging from a rod, gold border and sun painted on | `throne-hall/room.png` |
| temple: "Don't like walls. Floor good" | the discs (buttons) are gone; columns stand up the face: base block, round shaft lit across with faint flutes, capital under the lip, shadow on the wall. Floor untouched | `temple/room.png` |
| ossuary: wall detail too short | the taller face carries a real ossuary wall: a course of long-bone ends at the foot, a band of skulls facing the room, a course of bone ends, a stone coping | `ossuary/room.png` |
| ship deck: more "outside" | a low planked bulwark, then an open rail on turned stanchions with the sea showing between them all along, a cap rail on top | `ship-deck/room.png` |
| lava cave: cracks separate from the ground's | the glow now runs in the floor plates' own seams (a short run from the wall into the room, along the plate joints), and where a hot seam meets the wall it goes on up the face as a crack; plates are bigger and calmer | `lava-cave/room.png` |
| crystal cave: crystals | one clean crystal (three faces, no ridge line) now and then, sometimes a small one beside it with space between; never a heap | `crystal-cave/room.png` |
| mossy ruins: "Moss looks a bit off in walls" | moss as long cushions along the lip with a soft scalloped lower edge, reaching back over the caps, and a damp band at the foot; no drips | `mossy-ruins/room.png` |
| mine: "Walls meh" | timber sets: posts up the face, a cap beam along the lip broken at the doors; block tops are rock, not cut stone | `mine-rails/room.png` |
| flooded cellar: stacked puddles | each puddle is one still shape (big and small), kept apart, lying long; no heaps of lobes | `flooded-cellar/room.png` |
| forest clearing: PROBLEM | redone: the wall is the forest's edge (trunks up the face, ferns at their feet, canopy lobes hanging over the top), floor plain grass and clover with leaf litter and a few flowers by the edge; no sun-dapple stains | `forest-clearing/room.png` |
| market street: PROBLEM | redone: house fronts (plaster per house, timber posts, sill and eaves beams, shuttered windows, shops under plain canvas awnings) and tiled eaves for the top; no fairground stripes | `market-street/room.png` |
| mushroom grotto (DECENT) | caps kept out of the doorways; rock block tops | `mushroom-grotto/room.png` |
| courtyard, swamp, bandit camp, ice cave, sewer works (GOOD) | kept; taller walls; courtyard's wall walk widened so the merlons read | `<place>/room.png` |

## Dungeon props, comment by comment
| Comment | What changed | Picture (`props-dungeon/`) |
|---|---|---|
| pillar: "Too shiny" | no sheen arcs, no white ring, no crescent: one matte fill, the darker right side the heroes carry, its shadow on the plinth | `pillar.png` |
| statue: copy an existing unit turned to metal; 2x2 | the Paladin's own art (art/heroes/paladin.svg) cast in bronze by a colour ramp, on a plinth two cells square | `statue.png`, `statue-arena.png` |
| headless statue: 2x2 too | the same, the head, helmet and comb taken off, a snapped bronze neck, the helmet lying on the plinth | `statue-headless.png` |
| cracked pillar: crack not lined up | one crack from the bite's deepest point straight across the top to the far rim, and on down onto the plinth in the same line; the bite kept | `pillar-cracked.png` |
| fallen pillar: modular, less rounded joins, better ends | three one-cell pieces (start: the capital block and its ring; middle: a drum; end: a rough break and chips), the shaft as wide as the standing column, flutes in the same place on all so they run on, plain straight joints | `pillar-fallen-row.png`, `pillar-fallen-row-arena.png` |
| crates: 2x2; brace placement | four crates over two cells by two, one small one stacked; lids of three boards with two battens across and one brace between them (no frame-and-diagonal) | `crates.png` |
| barrels: only the open water barrel | the cluster is dropped; the open water barrel alone, matte water | `barrel-water.png` |
| table: more variants, no sheen line | long table laid for a meal, round tavern table with stools, small writing table; no sheen line anywhere | `table-*.png` |
| fallen bookcase: "No" | dropped | |
| weapon rack: perspective | seen from straight above: a rail on two trestles, weapons leaning on it with their feet on the floor and their heads over the rail, so each shows nearly its whole length; the sword stands point down | `weapon-rack.png` |
| mine cart: on a track, less square, empty one, better ore | the cart stands on a run of track; the tub widens to a rim with cut corners; wheels show under the rim; ore is angular rock lumps with gold-bearing ones; an empty cart shows its inside walls and board floor | `mine-cart.png`, `mine-cart-empty.png` |
| graves and shrines (unanswered board) | grave (ledger slab with a cut cross, headstone), coffin, sarcophagus (sword in low relief instead of the unreadable effigy), altar, bone pile, treasure heap (fewer, bigger coins): all matte, no sheen | `grave.png` ... `hoard.png` |
| stone and iron (unanswered board) | well (matte water), candelabrum, anvil, forge (coals painted, no glow), rubble, broken wall (two blocks thick in a bond, broken to different heights, so it no longer reads as a bench) | `well.png` ... `wall-broken.png` |

Candles stand unlit everywhere (altar, tables, candelabrum): a flame is an effect. Each carries an invisible anchor in
its SVG (`<circle class="fx-anchor" data-fx="candle-flame">`) for the effects system.

## Natural props, comment by comment
| Comment | What changed | Picture (`props-wild/`) |
|---|---|---|
| tree: "a bush... no tree", top puff, smaller puffs | six clusters round the middle with dark hollows between them and branches under, clusters on the crown's lit side lighter; the pale top puff is gone | `tree.png` |
| stump: remove highlight | gone | `stump.png` |
| lava vent: "Meh" | a low mound of ropey black lava, its folds painted round a crater of molten lava; one hot crack; no baked glow | `lava-vent.png` |
| basalt: "Meh" | columns packed like a honeycomb at different heights, the taller lighter and shading the lower; no white rims, no glow | `basalt.png` |
| cacti: bigger, take up the tile, flower soft outline | one big barrel cactus filling its cell (a small pup at its foot), the flower painted on with its own soft darker-pink rim | `cactus.png` |
| beast skull: can do better | one moulded skull: horns grow out of the cranium with growth rings painted on, deep sockets cut into its sides, a tapering snout, sand drifted at the jaw | `beast-skull.png` |
| ribcage: shadow under bad; better | no row of round shadows (flat); each rib's own shadow painted on the sand under its arch, fewer broader ribs, ends sunk in sand | `ribcage.png` |
| lily pads: "Weird just in the ground" | on their own pool of still water | `lily-pads.png` |
| web: too hard to see, soft outline | thicker strands, each over a soft grey-blue edge; no black ink at all | `web.png` |
| cracked boulder: crack follows the form; line highlights | the crack runs thin across the lit top and turns wider and darker down the shaded side; no line highlight | `boulder-cracked.png` |
| "no line highlights on matte things" | the kit's glint draws nothing now: removed from every wild prop (mossy boulder, log, ant mound, reeds, stump...) | all |
| crystals (the crystal lesson) | three clean crystals fanned apart, no ridge line | `crystals.png` |

## Cut
- Fallen bookcase and the barrel cluster (asked). The round 24 cage stays cut.

## What still looks off
- **Mine walls**: the timber posts on the side walls still read a little like pegs (a post is short seen from above,
  even on the taller face); the cap beam carries it on the far wall.
- **Market street** is calm now but reads more as a walled square than a busy street; the shops only show where a front
  falls clear of the doors.
- **Mitres between joined runs** and the room wall are exact for straight runs; a run touching two walls at once (not
  made by today's layout) was not tried.
- **Ship deck**: past the 48-unit floor picture the screen shows the Sewers' dark void, not more sea.
- **The fallen column's pieces** each get the game's round shadow disc, so a long column has a row of soft blobs under it.
- **Statue colour** comes from a colour ramp over the Paladin's art; a hand-tuned bronze could pick out the sword and
  shield better.
- **Ribcage** can still pass for a big fish skeleton at a glance.
