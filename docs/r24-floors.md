# r24-floors: room art (floors and walls for new places)

Art only. Nothing here is wired into the game. The places live in `tools/r24-floors/places.js`, and
`tools/r24-floors/shoot.mjs` paints one into a real room of the game through render.js's `w.paintGround` hook. That
hook is installed on Object.prototype by the preview only, so no game file changes.
Pictures go in `docs/clips/r24-floors/<id>/`:
- `arena.png`: a real room at phone size (390 x 844, dpr 2) with the party and that dungeon's foes, and a wall in view.
- `big.png`: the place on its own, large: an L-shaped room with a free-standing wall, so the inner and outer corners,
  the room's walls and a block all show.

Drawing kit: `tools/r24-floors/kit.js` (walls: a face sloping up from the floor, then a top; rock beyond) and
`tools/r24-floors/f19.js` (the round 19 floor helpers, copied from js/floors19.js).

## 1. Study: what today's rooms do right

The bar is today's rooms: the live Carved look (js/env.js), and the round 19 floor options (js/floors19.js; the
designer has not ruled on them yet, so the Riffle sweep still shows them open). Floor decor was toned down after
"Make anything that is on the ground that is just decor not stand out as much, they look collidable or important"
(round 7). Pictures of today's rooms: `docs/clips/r24-floors/study/base-<dungeon>/before.png`.

- **Value range.** Every floor stays within about 10-15% lightness of its middle tone. The fighters (ink outlines,
  saturated cloaks) are the only strong contrast on screen. The grout is darker than the stones, but only a little.
- **Big shapes.** Flagstones are 45-60 units, about one fighter across, and patches are 60-150. Nothing small repeats
  at a pitch finer than a fighter, so there is no speckle.
- **Light.** Everything is lit from the screen's top left: a pale rim towards the light, a dark rim away from it,
  2-3 units wide. Nothing on the floor has an outline. Dressing lies flat with a soft shadow of 2 units.
- **Walls.** Short: a face 14 deep sloping up from the floor, then a top 16 wide. The face is darker at its foot, a
  lit lip runs along its top edge, and it has one course line. One ink line runs at the foot and one along the top's
  far edge. A soft even shadow of 22 units lies at the foot, the same all round. Beyond is dark rock in big, faint
  lumps.
- **What the edges do.** Most of a floor's character sits against the walls (moss, dust, drifts, roots). The middle,
  where the fight is, stays the quietest.

## 2. The three first pieces, and the critique

### Mossy ruins (Wildwood)
Old flagstones, with grass where the floor has gone, moss banked at the walls and draped over the wall lips, and
broken cap stones.
- First pass: the grass that crept over the flags was drawn as pale, flat blobs. At game size they read as puddles of
  light or stains, things that look "important", which the round 7 note warns against. The flags kept in rectangular
  islands looked arbitrary.
- Change: the pale blobs became small lobed tufts the same tone as the lawn, with a soft bevel. They read as grass
  growing over the stone edges and add no new value to the floor.
- Now: calm in the middle, and the fighters read on both the grey flags and the green grass. The free-standing walls
  with moss on the lip look right next to the Carved walls.

### Flooded cellar (Sewers)
Big bricks, with still water lying in the low parts. The walls have a dark wet line and green streaks.
- First pass: every lobe of the water had its own outline, so the pools were full of overlapping rings. It was the
  worst kind of busy, and plainly wrong.
- Second pass: the water was laid down as one union on its own layer. It was calm, but too faint: a pale haze rather
  than water.
- Change: deeper teal at 70%, sunk with a bevel (dark rim on the lit side), a darker wet margin round it, and soft
  glints only. The bricks were made bigger (66 x 33), in two tones instead of three, and with less spread, so the
  floor is quieter under the fighters.
- Now: the lizard and the slime standing in the water both read, and the bricks show through. Still off: the wet line
  on the walls hardly shows at game size.

### Mine with rails (Warren)
Packed earth, one rail line from the way in to the door (gravel bed, sleepers, two lit rails), rough rock walls with
timber props.
- It worked first time, mostly. The rail is the strongest line on the floor, but it is thin, grey and low in
  contrast, and fighters stand on it without losing their shapes.
- Off: the worn pale patches of earth are large and flat. The props on the side walls read as pegs, because a post
  seen from straight above is short. The rail runs under free-standing walls (clipped), which reads as "it goes
  under", acceptable.

## 3. The pool: 18 places

The three first pieces were held to the bar, then the pool was widened. Each new place was checked the same way:
large, and in a real arena with a fight, looked at, then fixed. All pictures are in `docs/clips/r24-floors/<id>/`.

| place | dungeon (foes in the shot) | floor | walls | what makes it different |
|---|---|---|---|---|
| mossy-ruins | Wildwood | old flags half gone to grass, moss at the walls | masonry, broken caps, moss over the lip | ruin: stone giving way to grass |
| forest-clearing | Wildwood | short grass, clover, faint sun dapples, flowers only near the walls | a hedge of round leafy clumps, one ink line | soft organic wall, no stone at all |
| swamp | Wildwood | olive mud, murky green pools, reeds at the walls | muddy bank with grass tufts | wet ground, reeds lean in from the edge |
| bandit-camp | Wildwood | trodden earth, grass at the edges, straw, logs along the walls | stake palisade (log ends on top) | timber wall, lived-in floor |
| mine-rails | Warren | packed earth, one rail line on a gravel bed | rough rock with timber props and a cap beam | the rail is the room's one strong line |
| ice-cave | Frost | big ice plates with a frosted skin, snow banked at the walls | faceted ice, snow on top | straight-cut facets instead of lumps |
| lava-cave | Ember | cooled basalt plates; a few glowing cracks, only near the walls | dark rock lit warm from its foot | heat kept to the edges, calm middle |
| crystal-cave | Frost | smooth violet stone in soft hollows, cold light near the walls | faceted rock with crystal clusters over the lip | the walls carry all the colour |
| mushroom-grotto | Warren | plum loam, faint moss, a soft glow at the walls | rough rock with giant spotted caps on the lip | round soft caps vs the crystals' points |
| library | Spire | long oak boards, a rug in each stretch | bookcases: spines on the face, a board top | first wall built of furniture |
| throne-hall | Crypt | big flags, a wine runner straight from the way in | masonry with hanging banners | the runner gives the room a direction |
| temple | Spire | pale marble on the diagonal, a warm border at the walls | marble with round columns standing out of it | columns break the wall line |
| ossuary | Crypt | dusty flags, bones and skulls only against the walls | walls built of skull rows over bone ends | the wall itself is the theme |
| courtyard | Spire | square setts, grass in the seams, a flagged way | battlements: merlons on the wall walk | outdoors-in-a-castle |
| flooded-cellar | Sewers | big bricks, still water lying in the low parts | brick with a dark wet line, green streaks | standing water you can see the floor through |
| sewer-works | Sewers | big setts, a shallow gutter with a trickle | brick with arched outfalls | a sewer redo: drier, cleaner, a gutter not a channel |
| ship-deck | Sewers | long deck planks with caulked seams, a hatch | the ship's rail (planks, pegs, a rail top) | the sea is beyond the walls instead of rock |
| market-street | Wildwood | setts, flagged gutters along the walls | shopfronts with striped awnings | colour on the walls, plain street |

### What changed after critique, by place
- **Library:** the rug first ran as one curving runner along the route. A rug doesn't curve, and the big blue S
  dominated the room. It is now one square rug per stretch of floor, the same muted blue.
- **Throne hall:** the runner curved the same way, so it now runs straight from the way in. The polish sheen read as
  smudges and is gone. The piers drew short black ink ticks on the wall, so they were dropped and the banners made
  wider.
- **Temple:** a gold ring inlaid under the middle looked exactly like a spell's area mark on the floor, a real danger
  for a game whose telegraphs are rings. It was replaced by a warm border along the walls. The columns were first
  drawn as boxes on the face, which read as brackets. They are now round column tops standing out of the wall.
- **Ice cave:** pale frost patches read as ghost shapes. They are now at half strength.
- **Lava cave:** the glowing seams were thin orange lines that read as twigs. They are now fewer and thicker, with a
  dark crust, a hot core and a soft glow.
- **Crystal cave:** the crystals were chips too small to read. They are now bigger fanned clusters, fewer of them,
  reaching out over the floor's edge.
- **Forest clearing:** every bush clump had its own ink ring, so the wall read as a cobbled chain. The ink now goes
  round the row's silhouette only.
- **Courtyard and market street:** the setts were small, with strong grout, so a fine grid repeated under the
  fighters. The setts are bigger and the grout closer in tone.
- **Mushroom grotto:** the pale moss patches read as flat stains. They are now mixed towards the loam and fainter.
- **Sewer works:** I checked a crop of the outfalls to make sure the arches stand up the face rather than out over
  the floor.

## 4. What still looks off
- **Wall pieces ignore the doors.** Mushroom caps, crystals, banners, columns, outfalls and props are spaced along the
  wall without knowing where the doors are, so one can peek out from under a door's frame (visible in the grotto
  shot). Wiring these in would need the strip to skip the door spans. That's room logic, so I left it.
- **The flooded cellar's wet line** hardly shows at game size.
- **The mine's props** read as pegs on the side walls (a post seen from above is short). The rail passes under
  free-standing walls (clipped), which reads as "it goes under".
- **The ossuary's skull wall** is a very regular pattern. Up close it is a chain of rings rather than a pile.
- **The temple columns** are plain discs. At game size they could pass for round buttons.
- **Frost:** the frost foes (white wolf, snowman) are pale on the ice cave's pale floor. Today's Frost floor has the
  same problem. A slightly darker ice would help.
- **The arena camera** sometimes sits so a quarter of the screen is the dark beyond (mossy ruins). The art is
  unaffected.

## 5. Favourites
Ship deck (the sea beyond the rail changes the whole room for very little ink), crystal cave, throne hall, mossy
ruins, and the mine with rails.

## Files
- `tools/r24-floors/places.js`: the 18 places, the room painter, and the preview hook.
- `tools/r24-floors/kit.js`: walls, the rock beyond, and shared shapes.
- `tools/r24-floors/f19.js`: the round 19 floor helpers, copied.
- `tools/r24-floors/shoot.mjs`: the pictures (`node tools/serve.mjs 9075`, then
  `node tools/r24-floors/shoot.mjs [--only id,id]`).
- `tools/r24-floors/make-deck.py`: writes the draft deck `tools/riffle/decks/r24-r24-floors.json` (not sent).
