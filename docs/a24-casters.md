# Casting gear (round 24, lane a24-casters)

The designer: "Get agents to make BUNCH OF ASSETS. Trying as hard to stay with the stuff we have now." This lane's pool is
what a caster holds: the designer's base weapon, the **amber wand (simple weak sparks)**, and its material levels; wands,
rods, sceptres, staffs, orbs, tomes, fetishes, censers, holy symbols and flasks. Nothing is wired into the game.

- Generator: `js/gear-casters.js` (new file). `casterSvg(spec)` = the item alone (220 box, no outline, laid at the angle it
  is held). `dressFolk(folkSpec, spec)` = a plain person from `js/folk.js` holding it, laid out like a hero file.
- Boards: `docs/clips/a24-casters/<set>-<id>.png` (169 pictures, one item each: alone and large, held by the base person,
  game size in four facings on two floors). Made by `node tools/a24-casters/boards.mjs [set...]`; sets in
  `tools/a24-casters/sets.mjs`.
- Draft deck (not sent): `tools/riffle/decks/r24-a24-casters.json` (`node tools/a24-casters/deck.mjs`).
- Checks: `node tools/a24-casters/import-check.mjs 9057` (with `node tools/serve.mjs 9057` running): the module imports in
  headless Edge, all 72 forms build alone and held, the SVG parses, parts come out as `arm-r-weapon, body, arm-l, arm-r`.

## The spec

```js
{ family, form, material, grade, condition, decor: [], school, hand }
// e.g. { family: 'staff', form: 'skull', material: 'blackthorn', grade: 3, condition: 'cracked', decor: ['feathers'], school: 'dark' }
```

| field | values |
|---|---|
| family | wand, rod, sceptre, staff, orb, tome, fetish, censer, symbol, flask (how it is held, how long it is) |
| form | the head shape inside a family (72 in all, below) |
| material | twig, wood, pale ash, blackthorn, bone, stone, copper, bronze, iron, silver, gold, obsidian, crystal. Each also changes a shape: a twig bends with knots and a side shoot, bone has knuckles, stone is in blocks, metal has bands and a glint, crystal is faceted and pointed. Ladder for the amber wand: twig, wood, bone, stone, copper, iron, silver, gold, crystal (the designer's "crude wood, wood, stone, copper, iron, etc.") |
| grade | 0 crude (bent, lashed on with twine, smaller head), 1 plain, 2 good (collar, a metal cup round the focus, butt cap), 3 fine (claws round the focus, bands down the shaft, pointed butt), 4 legendary (flanges from the collar, a halo arc, two floating shards). Each step is a shape seen from above, never a colour |
| condition | whole, worn (nicks, a chip off the head, a loose scrap of wrap hanging), cracked (crack lines and a bite out of the head), splintered (the back end snapped jagged, splinters off a split), mended (splints and rope round a break), shattered (half the head gone, shards hanging) |
| decor | wrap, bands, runes, studs, gilt (marks on the shaft); ribbons, feathers, beads, charms, bells (hang off below the head: they change the outline) |
| school | fire, frost, water, earth, air, storm (lightning), plant (Elemental); radiant; dark (necromancy); alchemy; hex; occult (demonic); eldritch; blood; mind; nature. Each is an effect drawn round the head, 1.7x the head's scale so it reads at game size: flame licks, ice crust and snow motes, drips and bubbles, circling pebbles, wind curls and a feather, bolts and sparks, a vine with a bloom, a ring of rays, green soul fire and a bone charm, bubbles and a tied vial, knotted thread and charms, horns and red flame, feelers and an eye, thorns and red drips, floating stones and a ring, leaves, moss and a feather. The focus (gem, crystal, orb) takes the school's colour too, but the effect's shapes are always there |
| hand | r or l (default by family: tomes, fetishes, symbols, flasks in the off hand) |

Keys: `casterKey(spec)` / `parseCasterKey(key)` give a short string (`staff.skull.blackthorn.3.cracked.dark.r.feathers`),
like `folkKey`. `describeCaster(spec)` gives the words.

## The pool (72 forms)

| family | form | what makes it different |
|---|---|---|
| Wand | Amber wand | the designer's base: a stick with a lump of amber, two weak sparks always by it |
| | Finger-bone wand | a long bone with knuckles, a claw at the tip |
| | Briar wand | thorny stem, rosebud at the tip |
| | Star wand | five-pointed star on the end |
| | Forked wand | a Y of twig with a spark between the prongs |
| | Coil wand | metal wound with wire, a glass bulb with a spark line |
| | Crystal shard wand | one long faceted shard |
| | Quill wand | a great feather, its quill the handle |
| Rod | Iron rod | a heavy round knob |
| | Lightning rod | the Storm Mage's two-pronged fork holding a spark ball |
| | Cage rod | a little cage of bars round a light |
| | Cluster rod | three crystals growing out together |
| | Serpent rod | a snake winding up it, head reared at the end |
| Sceptre | Orb sceptre | the Warlock's: big orb with a slit eye |
| | Crown sceptre | a ring of points round a gem |
| | Sun sceptre | a sun disc with long rays |
| | Flanged sceptre | upright fins round a gem, mace-like |
| | Eye sceptre | a fleshy socket with an eye, feelers round it |
| | Horned sceptre | two ridged horns curling round a gem |
| Staff | Gnarled branch | crooked, knotted end, a twig with leaves |
| | Shepherd's crook | the end hooked round |
| | Quarterstaff | plain pole, capped both ends |
| | Crystal-topped | a big pointed crystal set in the end |
| | Skull-topped | a skull seen from above (cranium back, eye holes forward) |
| | Caged orb | an orb in curved bars |
| | Ringed monk staff | pointed loop with loose rings (2 to 6 by grade) |
| | Fire-bowl staff | the Pyromancer's bowl, burning |
| | Snowflake staff | the Frost Mage's six-armed flake |
| | Driftwood staff | the Water Mage's crook cupping a water ball |
| | Storm fork staff | two long prongs, spark ball between |
| | Curled staff | the Druid's spiral end with leaves |
| | Spine staff | the Necromancer's vertebrae and horned skull |
| | Light cradle staff | the Cleric's cupped light orb |
| | Totem staff | a carved face and spread painted wings |
| | Feathered spirit stick | the Shaman's fan of feathers and painted band |
| | Antler staff | branching antlers bound on |
| | Hourglass staff | an hourglass in a frame, sand running |
| | Thorned staff | barbed thorns clutching a red stone |
| | Alembic staff | a glass bulb of brew with a bent spout |
| | Tentacle staff | the end curling into a feeler round an eye |
| Orb | Glass, claw, ringed, caged, shard, smoke | the ball is the same; the mounting is the difference: bare, in a claw stem, a planet ring, a ring cage, floating shards, smoke leaking out |
| Tome | Plain book, strapped tome, grimoire, open book, chained grimoire, herbal, scroll, bound eye book | closed vs open vs rolled; strap and buckle; metal corners and lock; chain to the wrist; leaves sticking out; an eye in grey hide |
| Fetish | Feather bundle, hex poppet, gourd rattle, mask on a stick, little idol | small off-hand charms |
| Censer | Thurible, lantern censer, skull censer | swung on a chain, smoke puffs (school-coloured) |
| Holy symbol | Sun disc, crescent, star of eight, wheel, open hand | held up on a short handle |
| Flask | Round flask, long vial (the Alchemist's), cone flask, corked bottle, skull bottle | held by the neck; liquid shows through the glass |

With 13 materials, 5 grades, 6 conditions, 10 decorations (any set) and 17 school settings, every form takes every mix.

## What I lifted from today's art

- The hold: today's casters (art/heroes/pyromancer, frost, storm, necromancer, warlock, cleric, druid, shaman, waterMage):
  a staff in the right fist at about 19 degrees, shaft running back past the shoulder, head just past the fist, in a
  weapon part drawn before `#body`; the fist turned to the handle. Weapon part named `arm-r-weapon` (matches
  `render.js WEAPON_PART`), the fist in `arm-r` after the body (as the Bearskin's club).
- The heads of ten heroes' items, redrawn in the generator: Pyromancer fire bowl, Frost snowflake, Storm lightning fork,
  Necromancer spine and horned skull, Warlock orb sceptre, Cleric light cradle, Druid curled staff, Shaman spirit stick,
  Water Mage driftwood, Alchemist vial. Seer's crystal ball = the glass orb.
- Rendering: folk.js's port of the heroes' lib.py (fill gradient lit top-left, darker right side, contact shadow), the
  shaft gradient across the pole (the heroes' `gWood`), no outline in the file.

## Calls I made (open to the designer)

1. **Items are drawn bigger in the hand than their own scale** (wands 1.5x, staff heads 1.6x): at true size a wand was a
   few pixels at game size. The heroes' held things are big too. Pick: keep.
2. **One-hand items are gripped high** so the head sits just past the fist (like the Warlock's sceptre), keeping the
   whole figure inside the 220 box.
3. **The school colours the focus as well as adding its effect.** The effect's shapes are what tell the schools apart;
   colour alone is never the only difference. Pick: keep; the colour could follow the player's colour picker instead.
4. **Plants (Elemental) vs Nature (Druid)**: plants = a vine and a bloom; nature = leaves, moss, a feather. Both kept
   because the plan has both.
5. **Tomes, fetishes, symbols, flasks default to the off hand**, so a staff plus a book works.
6. **The amber wand always throws its weak sparks** (two small sparks by the amber) when it has no school: the designer
   named the sparks as what it does.

## Still off / not done

- Mind's ring reads as a bar across the head at some angles; blood's thorns are dark on dark staffs.
- The crude and plain grades of the amber wand differ by the twine lashing and lump shape only; it reads close up, less
  at game size. Good and up read clearly (cup, claws, flanges).
- Two-handed holds (a quarterstaff across both hands) are not done: every staff is held like today's mages.
- Gem colour as its own choice (ruby, sapphire...) is not an axis: it would be a recolour.
- Not wired: no unit creator yet. The folk figures' bangles and rings on the holding hand are dropped (the fist is
  redrawn turned to the handle).
