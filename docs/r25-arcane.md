# Round 25 art lane r25-arcane: magical and made foes, done again

Art only, nothing wired into the game. A redo of round 24's e24-arcane (art/r24/e24-arcane/, docs/e24-arcane.md) after
the designer's notes (~/Dev/delve-wt/r25-notes/r24-e24-arcane.txt) and the round 25 lessons
(~/Dev/delve-wt/COMMON-r25-art.md).

- SVGs: `art/r25/r25-arcane/<name>.svg` (the default of each piece), `art/r25/r25-arcane/elementals/<element>-<head>.svg`
  (every element with every head), `art/r25/r25-arcane/iron-golem/` (the iron golem generator's heads, hands and mixes).
- Source: `tools/r25-arcane/src/` (round 24's library, copied: `lib.py`, `common.py`, `kit.py`, plus round 24's
  modules; round 25's pieces are in `elem25.py`, `iron.py`, `made25.py`, `wild25.py`, which replace round 24's pieces
  of the same name).
- Pictures: drawn by the game's own renderer (`js/parts.js` loadArt / getRig / paintRig, the game's ink outline) on a
  canvas in headless Edge at dpr 3: `tools/r25-arcane/page.html` + `shots.mjs` (round 24's tool, moved to dpr 3, with
  a game-size row beside the liked Ent, Wisp and Troll). No SVG filter anywhere.

      python tools/r25-arcane/src/build.py [name ...|elementals]   # SVGs (no name: everything, variants included)
      python tools/r25-arcane/jobs.py big <name> ...                # one large picture each + game size beside Ent, Wisp, Troll
      python tools/r25-arcane/jobs.py bigs <out>:<svg>:<size>:<title> ...
      python tools/r25-arcane/jobs.py board|arena ...               # side-by-side critique boards, rooms
      python tools/r25-arcane/deck.py                               # the draft deck
      node tools/r25-arcane/shots.mjs tools/r25-arcane/study.json   # round 24's pieces beside the bar (study2.json: heroes)
      python tools/r25-arcane/sheet.py thumbs|sheet ...              # board thumbnails, my contact sheets

Pictures (git-ignored): `docs/clips/r25-arcane/<name>.png` (each piece: large, then at game size in four facings on a
light and a dark floor, after the liked Ent, Wisp and Troll at the same scale), `docs/clips/r25-arcane/elementals/`,
`docs/clips/r25-arcane/iron-golem/`, `docs/clips/r25-arcane/arena-*.png` (standing in real rooms at game size beside
the Paladin, Archer, Ent, Troll and Wisp), `docs/clips/r25-arcane/study/` (round 24's pieces beside the bar, at dpr 3),
`docs/clips/r25-arcane/work/` (my critique boards, kept to show the passes).


## 1. Why round 24 fell short (rendered beside the bar at dpr 3: `docs/clips/r25-arcane/study/`)
Bar: the approved heroes (Paladin, Archer, Tower), the liked Ent, Wisp, Troll, stone golem and imp.

- **Shine where the bar has none (lesson 2).** Round 24 put a pale catch-light ellipse on nearly every form, white
  glint dots on rivets, bubbles and cores, and painted light lines along streamers (air), splashes and blades (water).
  The liked foes carry one faint catch-light at most (the Ent's 0.14, the Wisp's core 0.35).
- **Baked effects and glows (lesson 6).** The iron golem's furnace grate glowed, its chimney glowed, the living
  armour's neck was a violet glow with ghost-light streaming out, the haunted blade had a violet ghost-flame on its
  pommel, the grimoire a glowing sigil halo, the demon a white-hot ember maw.
- **Arms (lesson 8).** Every creature had a tapered arm drawn from body to fist: toadstool, sporeling, demon, tar ooze
  (pseudopods), pixie, living armour, golems, snapjaw. The bar draws fists only.
- **Things that read as something else.** The demon's teeth-maw sat where this body type's eye goes (the designer
  named it); the pixie read as nothing ("I don't know what I'm looking at"); the sporeling's frilled funnel was
  "strange"; the bramble's head read as a turtle's.
- **Crystals stacked in piles (lesson 12).** Crystal golem shoulders, earth elemental shoulders, frost shards: three
  to five overlapping shards each.
- **Fussy detail (lesson 7).** Snapjaw's twelve small spines a lobe, the tar ooze's rib cage and small bubbles,
  bramble thorns that pointed every way.
- **Pieces that don't line up (lesson 4).** Bramble vines crossing at random angles with thorns pointing every way
  ("alignment / vine shapes"); the grimoire's covers bent while its pages stayed flat ("perspective is off").
- **The same base reused.** The clay golem was the stone golem's three masses and two fists in terracotta ("doesn't
  work with the same base as the stone golem").
- **Lessons 1, 5, 9:** the round 24 pictures were already drawn by the game renderer (dpr 2); now dpr 3. The haunted
  blade and the living armour's sword now use the approved heroes' sword and grip. Parts that move are their own
  layers: the demon's tail alone in #back (straight, for procedural animation), the blade's chain in #back, every
  iron golem hand its own arm part.

## 2. The first three (iron golem, tar ooze, demon brute), with the passes
Boards: `work/iron-heads.png`, `work/iron-hands.png` (v1 then v2), `work/first3.png`, `work/first3b.png`, then each
piece's own picture.

- **Iron golem.** v1 heads were the body's grey and vanished into the chest; the dome's two side rivets plus the
  visor slot made a face. Hands v1 were thin sticks under a wrist cuff, so the cannon, flamer and current hands read as
  legs and feet. v2: every hand built on one heavy gauntlet, each turned in a little toward its target; heads dark
  against the light body. The horned head's bosses read as eyes (gone); a rust patch beside the head read as a
  cheek (moved to the back). Claws v2 were straight forks; v3 hooks.
- **Tar ooze.** v2 put the helm slot, the sword's T and the bone side by side over each other: a face (two eyes over a
  smile). Moved off any face pattern (helm front left, sword back right, coin beside it). Lapping tar shapes made the
  very "blobs of shading" the designer disliked; the drowned things are now drawn as only the part above the tar, with
  the usual contact shadow.
- **Demon brute.** The first eye sat low and read as an open mouth; raised to the middle of the head and given a slit
  pupil, it reads as one eye. Wings folded on the back read as bunny ears with the horns; round 24's spread wings were
  not faulted, so they came back. A hard band across the top of the iris (a lid shadow) went.

## 3. Every designer comment, what changed, and the picture
| comment | what I did | picture |
|---|---|---|
| Elementals: "I like the bodies overall" | Bodies kept as they were; only lesson faults fixed: glints and painted light lines gone (air streamers, water stroke and drops, fist highlights), the cores' catch-light down to the Wisp's level, frost's five shards now three clean ones, earth's shard fans now two clean crystals a shoulder. | `fire/frost/earth/air/water-elemental.png` |
| "head alternatives ... This goes for all of them" | Three heads on every elemental, nine elements: A = round 24's core, B = a head made of the element in the liked Wisp's own shape (a tuft of three tips, a small core at its front; frost a cut gem, earth the stone with one crystal, plant a closed bud), C = the core with a crest of the element's mark (flame tongues, ice shards, wind curls, a splash, a bolt, smoke, rays, leaves; earth a turf cap). | `elementals/<element>-<head>.png` |
| "more of them for ... dark and radiant, plants, etc" | Dark (the fire's build in smoke: near-black blunt tongues, violet inside, pale violet core), radiant (pale gold, a sunburst of straight even rays, pale core), plant (five broad leaves fanned back like a hosta's, root fists, a seed core). | `dark/radiant/plant-elemental.png` |
| Storm "lacking a bit" | Reworked: a two-tone thunderhead (light billows on a dark underside), three chunky bolts forking back out of it, and in each cloud fist a short bolt held like a javelin. Bolts are solid yellow things; the crackle is an effect anchor. | `storm-elemental.png` |
| Iron golem "Good body. Idk about the head" | Body kept (arm stubs gone: hands only). Heads: helm (round 24's, its glow out), dome (dark, brass ridge, Tower-style visor slot), horned (the dome with two iron horns). | `iron-golem/iron-head-*.png` |
| "Claw or drill hand, or flamethrower or cannon, or laser sword, or current hand. Any combination can be generated" | A generator, `iron_golem(head, left, right)` in `tools/r25-arcane/src/iron.py`: 3 heads x 7 hands (fist, claw, drill, flamer, cannon, laser sword, current) x 7 = 147 combinations, each hand its own part (#arm-l / #arm-r, own pivot), built for its side so the light stays top left. Each hand carries an effect anchor in `data-fx` (flame, muzzle, blade, sparks). Four mixes rendered. | `iron-golem/iron-hands-*.png`, `iron-golem/iron-<head>-<l>-<r>.png` |
| Clay golem "doesn't work with the same base as the stone golem" | Its own base: one soft pear of wet clay (narrow behind, heavy at the shoulders), a big head sunk into its front with the rune pressed in, three thumb-dents painted flat, a seam where slabs were joined, two flat clay hands with a thumb and four fingers. | `clay-golem.png` |
| Living armour "No arms. Overall doesn't give living armour" | Now a knight's plate with nobody in it: great helm (dark eye slit), breastplate, two pauldrons and two gauntlets, every piece hanging apart from the next; the right gauntlet holds the Paladin's sword the Paladin's way. No arms, no ghost glow, no tabard (it read as hair). | `living-armour.png` |
| Grimoire "Binder looks off bent like that and paper isn't. Just perspective is off" | Lying open flat, seen straight from above, both halves flat and the same: covers with the brass corners worked into them, two page blocks with their stacked edges at the outer sides, the spine, a flat sigil, a ribbon. | `grimoire.png` |
| Haunted blade "Something feels off" | Named it: round 24's blade was short and wide for its grip, its dark guard didn't belong to its pale blade, and a violet ghost-flame was baked onto the pommel. Now the approved heroes' sword (Paladin's paint and proportions) grown long, tipped as if mid-swing, a broken chain hanging from the pommel on its own part. | `haunted-blade.png` |
| Demon brute "No teeth where the eye would go ... Larger eye, top half ... bowed up. Like a waning gibbous. Maybe eye a bit more up" | No teeth. One big eye in the middle of the head (higher than the maw was), its top edge a full round arch, its lower edge a shallow curve, a dark slit pupil; flat ember paint, no glow. Horns now grow out of the head, the tail alone in #back. | `demon-brute.png` |
| Watcher "Eye a bit more forward. Spikes on head aren't great. Maybe bigger eye" | Eye bigger (34x24 white, was 27x19) and moved 14 units forward on the orb; the ring of five small nubs replaced by two big horns sweeping back out of the crown; tentacles moved to the sides to give them room; the glint dot gone. | `watcher.png` |
| Toadstool brute "No arms. Hands are weird" | Stalk arms and three-finger hands gone: two plain rounded mitts of mushroom flesh tucked under the cap's front edge, the way the heroes' and troll's fists sit. | `toadstool-brute.png` |
| Sporeling "No arms. Overall a little strange" | Plainly a mushroom now: a smooth violet fairy cap with a paler rim (no spots: not a small brute), a lip of gills at the front, two little mitts. | `sporeling.png` |
| Bramble brute "alignment / vine shapes. Flower is meh. Also don't like head" | Four vines of even width woven over the back, two each way, each a clean curve, thorns all the same size set on the vines' outer edges pointing along them; a wild rose of five round petals and a yellow middle; a new head: a great rose hip with green sepals spreading back. No arms. | `bramble-brute.png` |
| Tar ooze "arms. And things in it aren't tinted. And weird blobs of shading" | No arms (body only, like the game's slime). Everything in it stained toward the tar's colour. Matte: the house shading only, no shine ellipse, no bubble glints, no lapping blobs. | `tar-ooze.png` |
| Pixie "I don't know what I'm looking at. Prob no arms" | A tiny person built the heroes' way: the heroes' face at the front of a round head, a mop of rose hair over the rest, a cape of two leaves, two fists (no arms), two pairs of tinted wings. | `pixie.png` |
| (not reached) crystal golem, snapjaw | Crystal: one clean prism a shoulder read as rabbit ears, then (with the hexagon fists) as crossed bones; now three clean prisms fanned out of the back, apart. Arms gone. Snapjaw: root arms gone, twelve small spines a lobe now four big ones, highlights gone. | `crystal-golem.png`, `snapjaw.png` |
| No baked glows, no glowing eyes | None anywhere. Cores and the radiant body are lit by their own paint (a radial fill), no halo outside them (a gold ring round the radiant head was tried and read as a glow halo: gone). Effects are anchors: `data-fx="name x y; ..."` on #sprite (core, smoke, flame nozzle, muzzle, blade, sparks, haunt). | all |

## 4. Cut, and still off
- **Cut:** nothing from round 24's list. Tried and dropped along the way: iron golem heads "crest" (a knight helm the
  body's colour, vanished into the chest), "boiler" (its grille read as teeth) and "pot" (its handle read as a mouth);
  the radiant's gold ring; dark's first two looks (a spiky hedgehog of smoke with a ring head that read as a mouth,
  then a "new moon" head that read as a hole).
- **Still off, said plainly:**
  - Storm is much stronger but busy: five bolts leave its silhouette; at game size it is the spikiest thing here.
  - Bramble's rose-hip head reads as a tomato at game size.
  - Sporeling is plain; it reads as a mushroom only once the gills show.
  - Drop heads (B) can read as a flame sitting on the body rather than a head on all but fire, frost and plant; storm's
    B (a small pale cloud) is the weakest head of the lot.
  - The iron golem's dome head, slot under a ridge, can still be taken for a face at a glance.
  - The living armour's great helm with its slit reads like a helmeted head (as the approved Tower's does), so
    "empty" relies on the gaps between pieces.
  - Pixie is 64 units: at game size it is a dot with wings and pink hair.

## 5. Deck
Draft, not sent: `tools/riffle/decks/r25-r25-arcane.json` (`python tools/r25-arcane/deck.py`): a report card with the
arena shots, a board of the nine elementals, a head board for each element, iron golem heads, iron golem hands (with
four mixes), golems and animated things, fiends and growing things.

## Polished afterwards (lane p25-foes)

Redone in place by lane p25-foes (docs/p25-foes.md): bramble brute (the head is now a knot of wood with two thorn
horns, not a rose hip), storm (a calmer, cloud-shaped outline: two bolts behind, a short bolt in each fist) and its
head B (a pale billow head with the core in front). The sporeling was tried four ways and kept as it was: still plain.
