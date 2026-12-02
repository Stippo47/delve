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
