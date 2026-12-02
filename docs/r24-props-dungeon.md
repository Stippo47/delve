# Round 24, lane r24-props-dungeon: built obstacles and props (art only)

24 man-made obstacles for the dungeon rooms, drawn to sit beside the kept props (art/props crate, barrel, brazier,
fountain, chest, rocks). Nothing is wired into the game.

- Art: `art/r24/r24-props-dungeon/*.svg` (220 box, `#sprite` outlined by the game, `#light` under it un-inked, as the kept brazier).
- Tools: `tools/r24-props-dungeon/` — `lib.mjs` (drawing kit), `pieces-a..d.mjs` (the pieces), `build.mjs` (writes the SVGs),
  `board.mjs` (one full-res picture per piece: large, then game size beside the archer, crate, barrel, rock),
  `shots.mjs` + `spec-arena.json` (each piece in a real room at game size with the party and a skeleton; preview only,
  the game files are patched in the page, never on disk).
- Pictures: `docs/clips/r24-props-dungeon/pieces/<name>.png` (large) and `arena/<name>.png` (in a room); the study in `study/`.
- Draft deck: `tools/riffle/decks/r24-r24-props-dungeon.json` (not sent).

## What makes the kept props good (study)

- Seen from straight above, nothing tilted (the designer on the old pedestal: "Wrong view angle completely").
- One simple shape that reads at ~35-70 px: a square, a circle, a chamfered square. Detail is two or three big marks
  (the crate's brace, the barrel's hoop and bung, the brazier's fire), never texture.
- Soft top-left-lit gradients, the right/bottom side darker; sides slope out from the top face (the crate) so it reads solid.
- Strong value steps inside the piece (dark iron ring against light wood) — that is what carries at game size.
- No floor shadow in the file: the game lays one round shadow under every obstacle (the one shadow rule,
  js/render.js drawShadows, js/shadowfit.js). A part's own shadow only falls on the part under it.

## The three-piece study, and what changed after critique

| Piece | First try (from the earlier agent) | Critique | Change |
|---|---|---|---|
| Pillar | fluted top + base ring + cap ring on a pale plinth | at game size a beige plate on a beige square; the inner cap ring read as a dinner plate / daisy | darker plinth, one round shaft top with fine flutes only at the rim, a long crisp shadow down-right on the plinth so it reads tall |
| Statue (king) | stone figure, beige on beige | unreadable mush at game size; the crown read as a flower | old bronze gone green with gold-polished crown, guard and pommel; crown as a thick band with five knobs (how a crown looks from above); smooth cloak (the lobed one read as a clam shell); stronger head shadow; sword guard moved below the fists so it shows |
| Well | windlass, crank sticking far out | stone ring low contrast; crank broke the round silhouette | darker ring side, lighter top; crank pulled in |

## The pieces

| Name | What it is | What makes it different |
|---|---|---|
| pillar | whole fluted column on a cut-cornered plinth | the long shadow on the plinth gives height |
| pillar-cracked | same column, a bite out of its rim, a crack across | changed outline (the bite), chips on the plinth |
| pillar-broken | stump snapped off low, a fallen drum section | low (short shadow), jagged fresh break, piece off the plinth |
| pillar-toppled | whole column lying, two cells long | drums parted at the joints, capital block at one end |
| statue-king | bronze king, crown, cloak, sword point down | colour (verdigris + gold) keeps it apart from grey floors |
| statue-headless | same king, head broken off | snapped neck, the head and crown lying on the plinth |
| well | round stone well, windlass, rope, bucket | dark shaft with water far down |
| crates-stacked | big crate, smaller crate on top, turned | top crate's shadow across the lower one |
| barrels | three barrels, one open with water | cluster shape, each shading its neighbour |
| table | long plank table laid for a meal (2 cells) | plate of bread, tankard, knife, candle with its light |
| bookcase-fallen | tall bookcase on its back, shelves up (2 cells) | four bays of coloured books; two slid out |
| weapon-rack | rack with two swords, spear, axe, mace (2 cells) | the weapons are the silhouette |
| coffin | six-sided wooden coffin (2 cells) | iron bands, burnt cross |
| mine-cart | ore cart on a short run of rail | one moulded heap of ore with three gold nuggets |
| altar | stone altar, red cloth, gold chalice, candles | candle light in `#light` |
| sarcophagus | stone tomb with the king as an effigy (2 cells) | the statue king reused in stone, low relief |
| grave | grave slab with cross, headstone at its head | flat slab + raised headstone |
| bones | heap of bones, three skulls, long bones | skull faces as on the game's skeleton |
| hoard | heap of gold coin, crown, goblet, gem | coin rims as the mound's texture |
| candelabra | iron stand, five arms, five candles | light pooled round it in `#light` |
| anvil | anvil on a sawn stump, hammer on it | the anvil's horn silhouette over the round stump |
| forge | stone forge, glowing coal bed, bellows, tongs | hot bed with dark coals; glow in `#light` |
| rubble | heap of fallen cut stone blocks | squared blocks, not round rocks |
| wall-broken | waist-high run of broken wall (2 cells) | two courses of stone, a stone missing, blocks at its foot |

Cut: a round iron cage (bars from above read as a wheel at game size; redo it as its own piece if wanted).
Not done from the pool: portcullis, gates, ladders, banners and tapestries (wall pieces, not floor obstacles), fountain redo.

## Still looks off

- sarcophagus: the effigy is the standing statue seen from above laid sideways, so it reads as "a carved figure" more
  than "a king lying on his back".
- wall-broken: from above it reads a little like a stone bench; the broken ends could be rougher.
- pillar-broken: the break face is close to a regular star.
- weapon-rack: the end trestles could be read as seen from the side; the weapons carry it.
- Pieces with loose chips/books/coins beside them get a separate ink outline per chip (the game outlines the whole
  sprite's silhouette): fine on rubble, busier elsewhere.
- Long pieces were shot upright; in the game they would lie as the room grid puts them.

## Favourites

statue-king, barrels, table, bookcase-fallen, forge, anvil, altar, bones.
