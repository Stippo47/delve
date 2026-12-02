# Round 24, lane a24-charms: charms and worn trinkets

The charm slot for the planned unit creator (docs/creator22.md, docs/creator22b.md): 64 worn pieces drawn by code, each
in 5 grades, 12 materials, 8 gems, 4 wear states and 14 school touches. Nothing is wired into the game.

- Module: `js/gear-charms.js` (new). Uses folk.js's colour helpers and `folkSvg`; folk.js itself is unchanged.
- Boards: `node tools/a24-charms/boards.mjs [set ...] [--sheet]` -> `docs/clips/a24-charms/<set>-<id>.png` (150
  pictures, one piece each: alone and large, worn and large, worn at game size in 4 facings on a light and a dark floor).
  `--sheet` also writes contact sheets to `docs/clips/a24-charms/check/` (for checking only, not for the deck).
- Deck draft: `node tools/a24-charms/deck.mjs` -> `tools/riffle/decks/r24-a24-charms.json` (topic art, stack r24-assets,
  14 board cards and 1 report card). Not sent.

## Where a charm can show from above
The head covers most of the chest. Charms only show in a few places, so each piece has a slot:
- **neck**: hangs under the chin and past the body's edge, where the game outline picks it up. This is the strongest spot.
- **strap**: lies over the shoulders (collar, chain of office, bandolier, sash), so it shows around the head.
- **ear**, **nose**: drawn a quarter bigger than folk.js's, hanging over the shoulder.
- **wrist**, **finger**: drawn in the hand's own frame, so they swing with the fist.
- **hip**: hung from the belt just outside the hand, scaled 1.4x, poking past the body's edge.

Rules I set:
- On bearded folk (full, long, braided, forked), a pendant sits over the beard, clipped below the chin. Otherwise the beard hid it.
- Ear pieces are skipped when the hair hides the ears (afro, long, bob, locs), the same as folk.js.

## Spec
`{ item, mat, gem, grade, cond, touch, side }`. Anything left out takes the item's own default.
- `item`: a key of `ITEMS`. `mat`: wood, bone, clay, leather, cloth, bronze, iron, silver, gold, jade, crystal, obsidian.
- `gem`: each colour has its own cut, so the shape tells it too: ruby round, sapphire oval, emerald step, amethyst
  point, aquamarine drop, amber cabochon, pearl sphere, jet lozenge.
- `grade` 0 to 4 (crude, plain, fine, ornate, legendary). Every step changes the outline:
  - set pieces get no frame, then a rim, then a scalloped rim with a drop, then a rayed star with three drops;
  - cords go from twine to leather to a chain, then a heavier chain with spacers, then gem spacers;
  - strings go 3 to 5 to 7 pieces, then add a big capped centre piece, then 9 pieces with a set centrepiece;
  - hip pieces add a buckle, then tassels, then gilded corners and a gem.
- `cond`: new, worn (scratches), chipped (bites out of the edge), broken (a wedge missing and a crack). All of them are shape changes.
- `touch`: radiant, dark, occult, spirit, fire, water, frost, shock, earth, air, illusion, mind, alchemy, song. Each is a soft glow behind the piece plus the school's own marks (sparkles, green soul flames, drips, embers, crackles, orbiting stones, bubbles, notes). The piece is never recoloured.
- `side`: l or r for ear, wrist, finger and hip pieces. Ears and wrists default to both, fingers to the right hand, the hip to the left.

API: `charmSvg(spec)` gives the piece alone; `wearCharms(folkSpec, [specs])` gives a full figure laid out like a hero's file; `charmPieces(folkSvgText, folkSpec, specs)` adds charms to an existing folk SVG; `charmKey` / `parseCharmKey`, `describeCharm`, `randomCharm(rnd, {slot})`.

## The pool (64 items; `hipskull` reuses the skull at the hip)
| family | item | what makes it different from above |
|---|---|---|
| Pendants | Pendant | folk.js's teal drop, now in any gem cut; crude is a rough stone tied with twine |
| | Medallion | a stamped disc with a star |
| | Locket | an oval with a hinge knob and a seam |
| | Crystal shard | a long hanging prism; higher grades add side shards to make a fan |
| | Vial pendant | a round bottle with coloured liquid, caged at higher grades |
| | Eldritch eye | an almond eye with a slit pupil, ringed by feelers that grow with the grade |
| Holy symbols | Sun disc | spiky rays (from the Cleric's sun); crude is a carved lump |
| | Star wheel | a spoked ring |
| | Crescent moon | a crescent, with a star from fine up |
| | Six-point star | a six-point star |
| | Open hand | a raised palm |
| Lucky charms | Rabbit's foot | a fuzzy lump with toes and a metal cap |
| | Horseshoe | open end up, with nail holes |
| | Four-leaf clover | four leaves and a stem |
| | Lucky dice | two or three tilted cubes |
| | Key | a long key; the bow goes from a ring to a trefoil to a star with wings |
| Strings | Tooth necklace | fangs fanning off a cord |
| | Claw necklace | hooked claws that alternate sides |
| | Shell string | cowries |
| | Coin string | overlapping coins |
| | Bead string | folk.js's beads with one big bead; a tassel from ornate up |
| | Prayer beads | the Monk's r 8 beads and r 11 red bead |
| | Rosary | small beads, a tail, and a star token hanging low |
| Spirit and dark | Feather fetish | 2 to 5 feathers fanning down |
| | Spirit mask | a carved face tablet, with feathers either side from ornate up |
| | Skull charm | a small skull; horns from ornate up, a crown at legendary |
| | Fetish bundle (hip) | bone sticks and feathers tied together |
| | Charm sash | a red sash over the shoulder with charms hanging at the hip |
| Honours | Medal | a ribbon down to a disc, then a star, then a star with laurels |
| | Torc | folk.js's torc, thicker, with knob size and twisting by grade |
| | Jewelled collar | a ring of plates all round the head, the shape changes by grade |
| | Chain of office | a heavy chain across both shoulders and a badge |
| Ears and nose | Hoops, Ear studs | folk.js's pieces, a quarter bigger; studs get a star frame |
| | Gem drops, Feather earring, Fang earring, Ear cuff, Ear plug | drops, a long feather, one fang, rings up the ear's rim, a big disc |
| | Nose ring, Septum ring | a small ring, and a heavy ring with ball ends |
| Wrists | Bangles, Wide cuff, Bead bracelet, Charm bracelet, Leather wrap, Spiked band | 1 to 3 bands; a wide plate with a gem; beads; charms hanging past the hand; a knot with tails; side spikes |
| Fingers | Plain band, Signet, Gem ring, Knuckle rings, Claw ring | a band; a flat crest; a big stone; a row of rings; a claw past the fingertip |
| At the hip | Coin pouch, Belt satchel, Scroll case | a drawstring sack, a flap box, a tube |
| | Potion flask, Hip flask, Gourd, Vial bandolier | a round flask with liquid, a flat flask, a two-lobed gourd, a strap of vials over the shoulder |
| | Belt lantern, Horn, Bell, Girdle book, Key ring | a glowing lantern, a curved horn, a bell, a book on a chain, fanned keys |

## What I lifted from today's art
- folk.js's jewellery: the teal drop and its brown cord, the wooden beads with one big bead, the torc, hoops, studs,
  bangles, rings and the nose ring. Most are redrawn bigger so they read.
- The Monk's prayer beads (their sizes), the Cleric's sun emblem, the Grenadier's bandolier over the shoulder.
- The rendering is folk.js's Sprite: a top-left-lit fill, a darker right side, a contact shadow on what's beneath. The
  outline is left out of the file (parts.js adds it). The body numbers come from folk.js `bodyOf`.

## Open calls, and my picks
- **Pendant over a big beard, or hidden under it?** My pick: over it, so it can be seen.
- **Hip side**: the left (screen) hand by default. A second hip piece can take `side: 'r'`.
- **Charm count**: the creator plan says 1 or 2 charms. These pieces stack fine (see the kits board), so the limit is a rules call, not an art one.
- **Material is colour; grade is shape.** Material and gem colour are the only colour axes, and gems also have a cut.

## What still looks off
- Wrist and finger pieces are small at game size, since the fist is only about 5 px. Spikes, the charm bracelet and the claw ring read; a plain band or signet barely does.
- Most of the vial bandolier is hidden under the head, so only the vials at the shoulder's edge show.
- Worn marks (scratches) only show close up. Chipped and broken change the outline and do read.
- The wood medallion's grain lines cross its stamped star, which looks busy.
