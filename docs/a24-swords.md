# Swords (round 24, lane a24-swords)

A sword maker for the planned unit creator: `js/gear-swords.js`. Every sword is a recipe (a spec), drawn in code in the
heroes' style, so any mix works. Nothing is wired into the game. 123 pictures, one sword each, are in
`docs/clips/a24-swords/<board>-<id>.png` (git-ignored). Each picture has the sword alone and large on a floor (the same
scale for every sword, so sizes compare), then the plain person (`js/folk.js`) holding it close up, at game size in
four facings on two floors, and at 2x. All with the game's outline. Draft deck: `tools/riffle/decks/r24-a24-swords.json`
(not sent).

## The spec

```js
{ family, material, grade, condition, decor: [...], engrave, touch, hilt, grip, gem }
swordParts(spec, { fists, hand, down })  // defs + markup in the weapon frame (fist at 0,0, blade along +y)
swordSvg(spec)                            // the sword alone, point left, fixed 240x104 frame
heldSvg(folkSvg(folk), folk, spec)        // the folk figure holding it (one hand or two)
randomSword(rnd), normalSword(spec), swordKey(spec), describeSword(spec)
```

| field | values |
|---|---|
| family (21) | practice, short, arming, long, broad, leaf, great, claymore, zwei, flamberge, exec, rapier, estoc, sabre, scimitar, falchion, cutlass, katana, khopesh, forked, saw |
| material (10) | wood, bronze, iron, steel, silver, gold, bone, obsidian, crystal, dark |
| grade (5) | crude, plain, fine, master, legend |
| condition (7) | new, chipped, notched, rusted, cracked, broken, hilt |
| decor (8, any mix) | fuller, engraved, inlay, runed, gem, wrapped, tassel, hamon |
| engrave (10) | vine, knot, waves, stars, scales, chevron, script, sun, flames, eye |
| touch (13) | none, fire, frost, storm, water, earth, wind, nature, holy, shadow, poison, blood, spirit |
| hilt / grip / gem | optional colour overrides (otherwise from grade and material; the player's colour picker can own these later) |

## What's in the pool

| family | what makes it different (from above) | lifted from |
|---|---|---|
| Wooden practice sword | thick, round-ended, lashed crossbar, rag grip | (plan: the peasant's wooden sword) |
| Short sword | short, waisted leaf, big ball pommel | the Gladiator's gladius |
| Arming sword | wide, straight, the base of the grade ladder | the Paladin's sword (pBlade, pGuard, fistR) |
| Longsword | longer and narrower, hand-and-a-half grip | |
| Broadsword | the widest one-hander | the Wildmane's blade |
| Leaf blade | swells near the point, knuckle bow | the Dame's sword |
| Greatsword | two hands, held across the front | the Old Guard's (two-hand grip, pivot between the fists) |
| Claymore | two hands, quillons angled forward, quatrefoil ends | |
| Zweihander | longest, narrow ricasso with lugs | |
| Flamberge | wavy edges, lugs | |
| Executioner's sword | square end with a hole | |
| Rapier | thin, side rings, cup and swept bars as grade rises | |
| Estoc | thin stiff blade with a ridge, long grip | |
| Sabre | curved, knuckle bow, beak pommel | |
| Scimitar | strong curve widening to the point, down-turned guard | |
| Falchion | one edge bellies out, clipped point | |
| Cutlass | short, curved, shell guard | the Pirate's cutlass |
| Katana | thin, slight curve, tsuba, cord grip, collar | the Samurai's katana |
| Khopesh | straight neck into a hook | |
| Forked blade | split point | |
| Saw blade | teeth along one edge | |

Grades (a shape change each step, seen from above): crude = lashed bar, rag grip, lump pommel, wobbly blunt blade;
plain = the family's guard; fine = ball ends / rings / rim; masterwork = forward-curving quillons, langet, faceted
pommel, narrow ricasso, fuller; legendary = swept wings, crest on the blade, spurs at the blade base, crown pommel with a
gem. Style-specific ladders for the tsuba (bar, oval, rimmed, lobed, flower), rapier (cross, ring, two rings, cup and
bow, basket) and sabre/cutlass (bar, bow, langet, shell, three bars).

Boards: shape (21), grade (5 ladders, 25), material (10), condition (9), engraved (16), school touch (12), named mixes
(24, including the Knight's and Old Guard's swords from the generator, the plan's wooden sword, crude iron sword, rune
blade and dragonbone blade), other builds (6).

## Calls I made
- School touches are solid shapes attached to the blade (flame tongues, ice crystals, bolts, a stream, stone crust,
  wind curls, a vine with leaves, rays, smoke, ooze, blood runs, wisps with orbs). Loose floating bits (embers, sparkles,
  pebbles) were cut: the game's ink outline turned each one into a dark blob.
- Engraving sits in a sunk panel down the blade: reads as a stripe at game size; the pattern itself only close up.
- Two-handers are held across the front (the Old Guard's rule, drawn after #body, no #arm-l); one-handers as the
  Paladin (before #body). A fist further in than the average build's is moved out to it, and with a long beard the
  one-hand sword is drawn after #body so the beard doesn't hide it.
- Default hilts: crude iron, plain/fine brass (the heroes' gold look), masterwork/legendary gold; wood and bone swords
  get matching hilts. Colours are meant to be owned by the colour picker later.

## Still off / open
- At game size the plain long blades (arming, longsword, greatsword) differ mainly in length and hold; rapier, estoc and
  katana are all thin lines. Close up they are distinct.
- Chips, rust, cracks and engraving detail only read close up; broken and hilt-only read at game size.
- Effects are part of the sprite, so they take the full ink outline, not round 23's soft effect outline. If the game
  wants them soft, they could move to their own layer later.
- The katana's temper line reads as a bright streak rather than a wavy line; tassels are small.
- The flamberge's lugs and wave are a little lumpy close up.
- Pommels sit under the shoulder in the one-hand hold (as the Paladin's does), so pommel gems mostly show only close up.

Tools: `tools/a24-swords/boards.mjs [board] [--only ids]` (pictures), `pool.mjs` (the pool), `deck.mjs` (the deck),
`import-check.mjs <port>` (loads the module in headless Edge and builds 323 swords), `review.py` (my own contact sheets),
`heroes-look.mjs` (study renders of today's sword heroes).
