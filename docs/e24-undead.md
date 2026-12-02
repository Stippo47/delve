# Round 24 art lane e24-undead: undead enemies (art only)

Files: `art/r24/e24-undead/*.svg` (20 pieces). Tools: `tools/e24-undead/` (`kit.py` the Rattler's parts and the
shared flesh pieces, `build.py` + `bones.py` + `flesh.py` + `spirits.py` the pieces, `shots.mjs` + `page.html` large
pictures through the game's own part renderer and outline, `arena.mjs` in-arena stills: a throwaway kind per piece in a
headless crypt battle, nothing in game code changes). Pictures in `docs/clips/e24-undead/` (one large picture per piece,
five in-arena shots at game size). Draft deck: `tools/riffle/decks/r24-e24-undead.json` (not sent).

Rebuild: `python tools/e24-undead/build.py [name]`, then `node tools/serve.mjs 9073` and
`node tools/e24-undead/shots.mjs tools/e24-undead/jobs/big.json`, `node tools/e24-undead/arena.mjs tools/e24-undead/jobs/arena.json`.

## Study: what makes the liked pieces good

Rendered wolf, ent, wisp, troll, dire wolf, elder ent, pit lord, and today's undead (rattlers, ghost, icicle wraith,
brute, gaper) large and in a crypt arena with heroes (`docs/clips/e24-undead/study/`).

- One big read first: a head or body mass that fills most of the box (troll's hump, the Rattler's skull, the wolf's
  capsule), then two or three secondary shapes (fists, a weapon, a tail) that break the outline. At game size only
  that read and the colour survive.
- Fills are a soft top-left-lit gradient plus a darker right side and a contact shadow; detail is a few painted marks
  inside a form (a moss patch, a scar, a stripe), never extra small parts.
- The game draws one thick ink line round the whole figure, so thin spikes and loose transparent glows get outlined
  too and look frayed or like solid discs: keep tips blunt, keep glows inside a shape.
- Palette: muted, few colours a piece, one accent. Skeletons are warm bone (#EFE2BE) with dark plum sockets; the court's
  accent is soul blue (#7FD8F4) with purple and tarnished gold.
- Faces: heroes, troll, ent have no eyes, the mouth (or a nose) carries the face; ghosts have eyes ("Ghosts can also have
  eyes"); skeletons have sockets.

## The three first pieces, critique and changes

1. **Skeleton knight.** v1: sword ran off the box, the claw hidden under the pauldron, an orange crest that read as a
   mohawk. v2: shorter straight sword with the claw on the grip below the pauldron, a red horsehair plume. Still a little
   off: the pauldrons sit where the Rattler's shoulder balls are and read a bit like ear muffs (kept for family match).
2. **Zombie.** v1: a plain green ball, hair as scratch strokes, mouth tiny, arms tucked in: generic. v2: hair as dark
   clumps (rotted patches), a bigger lopsided mouth with a tongue, arms reaching forward so the classic reach reads past
   the head, head shifted and tilted. Reads as a zombie at game size.
3. **Mummy (redo of the "No").** Rebuilt as a buried king rather than a bandage ball: striped blue-and-gold headcloth with
   flaps on the shoulders, gold-turquoise collar, bound face with one dark gap and one amber light (no button). v1 and v2
   had a loose bandage trailing behind; at game size it read as a horn or ears, so it is gone.

Then the pool, each checked the same way (big, then in the crypt arena):
shield (v1 a small crate-like plank shield over the mouth → a kite shield with a bone cross), crossbow (claws lay across
the jaw → both claws on the stock below the jaw), bone giant (a vertebra tail read as a stick → a ribcage behind the yoke),
ghoul (ears like antennae, spine like a snowman → broad bat ears, two knobs, a brow ridge), gravedigger (a halo circle got
outlined into a dark disc, hat one brown blob → no halo, lighter brim, darker crown with a pale band), possessed armour
(round helm with a blue ring read as a robot → a bucket helm with a brass brow band and a glowing T slit), death knight
(thin pauldron spikes frayed under the outline → blunt spikes), banshee (hair tail narrowed and waved).

## The pieces

| name | what it is | what makes it different |
|---|---|---|
| skeleton-knight | Rattler in kettle helm, red plume, pauldrons, longsword, purple cape | the plume and helm; straight clean sword |
| skeleton-shield | Rattler behind a kite shield, notched sword | big shield face over its left side |
| skeleton-mage | Rattler in a court-purple hood, soul-blue eyes, staff with a lit skull | hood silhouette, glow |
| skeleton-crossbow | Rattler with jaw, crossbow held level in both claws, quiver | wide crossbow bar in front, quiver behind |
| bone-giant | small skull on a huge collarbone yoke and ribcage, long arms, thighbone club | proportions reversed from the Rattlers |
| bone-hound | wolf skeleton in the wolves' capsule build | long skull, rib barrel, vertebra tail |
| bone-rat | one skeletal rat for a swarm | tiny, buck teeth, long curling tail |
| bone-golem | a hump of fused bone with skulls in it and soul light in the cracks | one moulded mass, big fists |
| zombie | shambler, arms reaching, torn shirt | the reach, rot patches, slack mouth |
| zombie-bloated | huge round swollen body, small head, boils, burst shirt | round mass fills the box |
| zombie-crawler | legless, dragging on bent arms | wide push-up silhouette, torn end |
| ghoul | grey-violet, swept bat ears, grin of teeth, long claws | ears and grin, lean |
| gravedigger | wide torn hat, lantern held out, spade over shoulder | hat and warm lantern |
| plague-bearer | sack hood, bandage band, censer pouring green fumes | fume trail behind, censer |
| mummy | buried king: striped headcloth, gold collar, one amber light | redo of the rejected one |
| wraith | blue-black hood and cloak, two soul lights, bony hands, ragged train | dark ghost, faceless hood |
| banshee | ghost with long hair, grieving eyes, wailing mouth | hair streaming back |
| lich | Rattler with circlet and soul gem, high purple collar, phylactery | the fanned collar |
| death-knight | horned black closed helm with soul-lit sockets, black greatsword | the King's champion, dark and heavy |
| possessed-armour | empty steel plate, glowing T slit, halberd | nothing organic, bright steel |

Archer: today's Bone Archer (rattler-jawless-bow) already covers it, so the ranged variant here is a crossbowman with a
different silhouette rather than a near duplicate.

## What still looks off

- Bone golem: the long bones pressed into its surface read a bit like pills; the soul cracks are zig-zags.
- Skeleton knight and lich: the shoulder shapes still sit where the Rattler's shoulder balls are and can read as ears.
- Death knight's black sword is dark against the ink outline; it reads, but less than a steel one would.
- Bloated zombie: the head sinks into the body (top-down that is right, but it is small at game size).
- Gravedigger's coat is mostly hidden by the hat brim.

## Favourites

Death knight, skeleton mage, ghoul, wraith, bone hound, lich.
