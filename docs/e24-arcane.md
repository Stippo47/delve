# Round 24 art lane e24-arcane: magical and made foes

Art only. SVGs in `art/r24/e24-arcane/`, built by `tools/e24-arcane/src/arcane.py` (on the A2 library the liked foes
were made with: `lib.py`, `common.py`, plus `kit.py`). Pictures by `tools/e24-arcane/jobs.py` + `shots.mjs` (a
throwaway preview page, `tools/e24-arcane/page.html`, that draws each file with the game's own part renderer and
outline, and stands pieces in a copy of a real arena). Nothing is wired into the game.

    python tools/e24-arcane/src/arcane.py            # every SVG
    python tools/e24-arcane/jobs.py [name ...]        # write jobs.json
    node tools/e24-arcane/shots.mjs tools/e24-arcane/jobs.json

## 1. Study: what makes the liked ones good
Pictures: `docs/clips/e24-arcane/study/` (liked-a, liked-b, ent-big, wolf-big, arena, others).

- **Two or three big masses, nothing else.** The Ent is a leaf crown (scalloped cloud) behind, one bark shoulder
  mass, one bark head in front, two arms with knotty hands. The Troll: a hump, a mane patch, a small head, two fists.
  The Wisp: one orb, one flame tail, two flame wisps. Every silhouette is readable as a blob at 40 px.
- **The head sits forward, low and big.** The body reads as shoulders/back seen from above; the head overlaps it at
  the front. If the head is small, the back reads as a face (I hit this on the iron golem).
- **Hands forward at the sides**, big (a third of the head's width or more), simple shapes, never fussy fingers.
- **Shading is the house recipe**: a top-left-lit vertical gradient, a darker right-side overlay, an ink contact
  shadow (about 30 %) dropped down onto what lies under each part, one faint catch-light. No rim lights, no texture.
- **Detail is low-contrast and clipped inside**: bark streaks at 45 % opacity, moss as flat patches, a few cracks.
  Nothing detailed carries the outline; only the silhouette does.
- **Palette**: mid values, a little desaturated (bark #8A6A4A, moss #6E8E4A, troll teal); one accent at most
  (the golem's amber rune, the wisp's core). Darks stay above the floor's darkest so the ink line separates.
- **Faces**: heroes have none; the liked foes have no eyes (ent, troll, wolves, wisp). The designer's notes ask the
  same ("No eyes" on imp and devil, slimes "remove eyes"), with the exceptions he named (ghosts can have eyes; the
  demon's mouth that read as an eye "looked good").
- **What gets rejected**: piles of primitives, slight recolours, detail that doesn't read at game size, things that
  read as something else (round spots reading as eyes, a crown of spikes reading as hair).

## 2. First three, with honest critique
Board: `docs/clips/e24-arcane/first3/side-1.png` (beside Ent, Troll, Wisp), big pictures, `arena-first3.png`.

**Fire elemental.** v1: a starburst of thin straight spikes (read as a hedgehog or a sun) and two black shoulder
stones with Y-shaped cracks, which read as a pair of eyes. v2: fewer tongues, the stones merged into a black
headband: read as a flaming-haired head. v3: generated tongues with a curl: the curve maths made pinched triangle
flaps. v4 (kept): the flame outline drawn by hand the way the wisp's tail is (uneven tongues leaning out, the tallest
off the middle), a lighter inner flame, a broken basalt shell of three plates with jagged thin cracks (the fire kind's
mark: stone carried in flame), a white-hot core for a head, no face. Still off: the core's contact shadow is a heavy
crescent at full size.

**Iron golem.** v1: two round smokestacks at the back read as frog eyes; the grate as a mouth on a face. v2: one
squat chimney; but the small helm read as a snout on a big face (the chest), and the rivets (pale disc + dark dot)
read as googly eyes everywhere. v3: rivets as dark domes with a glint; knuckle plates instead of radiator grooves; the
helm 1.3x bigger and darker so it reads as a head; a brass crest made a nose and mouth, so it went. Kept: big dark
bucket helm, a furnace grate visor, a thin brass lip, broad riveted pauldrons, square fists. Distinct from the stone
golems (hard plate edges, rivets, furnace light, no boulders).

**Toadstool brute.** v1 read well at once (the cap is a strong silhouette) but the two sprouts on its back read as
teddy-bear ears and the gill skirt spread past the cap at the sides. v2: the sprouts moved off to one side, the gills
only as a lip at the front; spot shading made rounder so spots don't read as eyes.

## 3. Widening the pool (each piece checked the same way: beside liked ones, big, at game size, in an arena)
Boards I critiqued from: `docs/clips/e24-arcane/boards/` (elementals, made, wild). What changed after looking:
- **Elementals**: one shared build (bright core for a head, no face; two element fists), a different body and one
  "mark" per element. Air v1 streamers looped into bunny ears; v2 made them pointed crescents all turning one way
  (a vortex). Air and storm clouds of a few big puffs read as teddy-bear ears and their brow strokes as closed eyes:
  rebuilt as many small lobes, strokes gone. Water v1 crest read as a beanie, v2 a beaded tiara of drops; now splash
  lobes and three loose drops. Frost's snow cap was too close to the ice colour; now white on a deeper blue.
- **Crystal golem** v1 had two round geodes on the shoulders = two eyes; now prism clusters. **Clay golem** v1 had a
  slip drip down the middle (read badly) and the head lost inside the body; now a troll-like hump with the head pushed
  forward, flat slip daubs, no strokes on the fists (they read as frowns).
- **Living armour**: the empty neck v1 read as one big glossy eyeball; now a glowing hole with ghost-light streaming
  back out of it (the wisp's flame in violet). The sword was cut off by the frame; shortened, given a point.
- **Demon brute** v1 drew no body (a bug) and the head was the whole figure; now a hump in the imp's colours, a small
  head forward, big pale horns, tail straight back (the designer's note on demon tails), no eyes.
- **Sporeling** v1 was a brown dome whose dark peak read as a target and whose front edge stroke read as a smile; now
  a golden chanterelle (frilled funnel cap), a different mushroom from the toadstool, not a small copy.
- **Pixie**: dust specks got the ink outline and became black blobs; removed. **Watcher**: tentacles crossed into
  antlers and a curve under the eye made a face; spread out, curve gone. **Bramble brute** v1 was a green turtle with
  strokes; now thick vines wound over a dark core with shadows and thorns, one rose (never a pair: eyes).

## 4. The pieces
SVGs `art/r24/e24-arcane/<name>.svg`; pictures `docs/clips/e24-arcane/<name>.png` (large, then game size in four
facings on a light and a dark floor) and `arena-<group>.png` (in a real room beside the heroes and the liked Ent).
Size = the room units it was drawn at (the Ent is 127, the Troll 133).

| name | what it is | what makes it different | size |
|---|---|---|---|
| fire-elemental | flame spirit | hand-drawn flame tongues like the wisp's tail, a broken basalt shell, white-hot core | 124 |
| frost-elemental | ice spirit | faceted ice, a cluster of shards breaking out behind, a cap of snow | 124 |
| earth-elemental | walking hill | soil mound with turf, amber crystals, a river-stone head, boulder fists | 132 |
| air-elemental | whirlwind | cloud body, three pointed streamers all turning one way | 120 |
| water-elemental | living splash | smooth water body, splash lobes and drops thrown back, bubbles | 124 |
| storm-elemental | thundercloud | slate cloud, three yellow bolts forking out of its back, spark fists | 124 |
| iron-golem | foundry construct | riveted plate, chimney, dark bucket helm with a furnace-grate visor | 136 |
| crystal-golem | amethyst construct | gem facets, prism clusters, cut-gem head with the golem rune | 132 |
| clay-golem | terracotta construct | soft hump with finger gouges, slip daubs, rune pressed into the head | 128 |
| living-armour | empty plate | no head: ghost-light rising out of the open neck; broadsword | 120 |
| grimoire | flying spellbook | covers flap as wings, pages fan, violet sigil, ribbon tail | 84 |
| haunted-blade | flying greatsword | broad notched blade, chained grip, violet gem, ghost tail | 104 |
| demon-brute | big demon | the liked imp's colours and horns on a troll-like hump; ember maw; straight tail | 136 |
| watcher | eldritch eye | one big slit-pupil eye in a fleshy orb, horn nubs, six tentacles | 112 |
| tar-ooze | ooze | a wide flat tar puddle with a helm, ribs and a coin half-sunk in it | 120 |
| pixie | fey | dragonfly wings, a rose for hair, petal dress | 64 |
| toadstool-brute | mushroom folk | one great spotted red cap as head and body, stalk arms | 118 |
| sporeling | mushroom folk | small golden chanterelle with a frilled funnel cap | 82 |
| snapjaw | plant | a walking flytrap: leaf rosette like the Ent's crown, red-mouthed trap | 128 |
| bramble-brute | plant | thick woven vines with thorns, one rose, the Ent's knot-hole mouth | 132 |

## 5. Still off, said plainly
- **Air elemental** is the weakest: at game size it is a pale puff with two curved horns; "wind" only reads at the
  large size. On the pale spire floor it is low contrast.
- **Tar ooze** is a dark lump at game size; the sunk helm and ribs only read large.
- **Pixie** reads as a flower-headed bug more than a person; fine for a swarm foe, not as a named fey.
- **Sporeling**'s cap can read as an orange flower.
- **Earth elemental** has no glowing core, unlike the other five (its stone head is the head); a deliberate break.
- **Demon brute**'s head is a plain ball; the horns sit on the shoulders more than on the head.
- **Grimoire**'s tilted covers look a little crumpled at large size.
- The fire elemental's core casts a heavy crescent shadow at large size.
- The water elemental's three drops are separate islands of the #back part (each gets its own ink ring).
- Nothing here has a wind-up pose; each is drawn with the game's usual part groups (#back, #arm-l, #arm-r, #body).

## 6. Favourites
Snapjaw, crystal golem, fire elemental, living armour, watcher, toadstool brute.

## 7. Deck
Draft, not sent: `tools/riffle/decks/r24-e24-arcane.json` (`python tools/e24-arcane/deck.py`), a report card with the
arena shots and five boards by family.
