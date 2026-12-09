# Round 25, lane r25-wear: worn gear redone (headwear, back, body, hair and facial hair)

The designer stopped reviewing round 24 before reaching the hats, cloaks, body and facial hair decks, so there are no
notes on these pools; every fault named on the other decks (~/Dev/delve-wt/r25-notes/*.txt, all read) was in these too, so each
lesson below was applied as a note on this pool. Nothing is wired into the game. Every picture is drawn by the game's
own renderer (js/parts.js loadArt / getRig / paintRig, its ink outline) in headless Edge: tools/r25-wear/page.html.

## Why round 24 fell short (seen through the game renderer beside the heroes: docs/clips/r25-wear/study/)

| pool | what was wrong | lesson |
|---|---|---|
| helms | Narrower than the head, perched on the hair (the Warhelm's helm is 108 wide on a 96 head, its top 12 above it); a white light strip down every helm; horns as loose pieces at the sides | 1, 2, 4 |
| hats | Crowns as rings of thin gold lines with loose spikes; a tricorn whose hair cut left a V notch; a pelt hood with eyes; a mail coif of squiggles; ear flaps that read as hair | 3, 4, 7 |
| everything | Pictures had the SVG feMorphology outline, not the game's; 176 headwear outlines, 73 back items, 27 body kinds x grades x materials x conditions x extras: far more than could be made good | 1, 7 |
| back | Wolf and bear pelts with a spiky fur edge and fur-stroke texture all over; feather wings of scale scribbles; ermine dots; a puffy hood-up; "school touches" (embers, icicles, drips, sparks, holy rays) baked into hems; emblems with raised shading | 2, 3, 6, 7, 12 |
| body | Texture noise for quilting, mail, scale and lamellar (unreadable at game size); cuff bands on the fists that floated as separate pieces; plate with light rims | 2, 4, 7, 8 |
| hair, face | Lines laid on hair (comb-over), chains of beads (cloud beard, big sideburns, crown braid, cornrows, puffy moustache), buns drawn as a dark disc inside the hair, pieces too small to see (soul patch, pencil moustache, beads, thin waxed ends) | 7, 13 (too small) |

## What I did (the lessons, as notes on this pool)

1. **The game's outline.** Every picture through the game renderer (page.html, shots.mjs), large and at game size.
2. **Matte, no line highlights.** One soft top-left-lit fill, a darker right side, contact shadows. Metal and the hood
   are split light / dark on the centre line (the Warhelm's helm, the Archer's hood). No light strips, no rim
   highlights, no glints on gems (a stone is a diamond split light / dark, like the Dame's). Open call: the approved
   heroes' helms (Warhelm, Valkyrie, Paladin, Crossbowman) do have a light strip; I left it off, as your note asked.
3. **Paint is paint.** Bands, trims, the great helm's cross, the eye slit, a cape's seams, a crown's stones are painted
   inside the piece, flat, following its form (a band round a crown is the crown's own rings, masked by what is above
   it, so it wraps round the front).
4. **Pieces line up and merge.** Helms at the Warhelm's size and place; horns grow from under the helm's rim (drawn
   first, the rim covers their roots), mirrored; the nasal guard is one outline with the helm; crown points are one
   outline with the band; a hood's trim is painted on its edge; a sword's guard is square to the blade's line;
   symmetric pieces are built from one half mirrored (and a point on the centre line is used once: round 24's mirror
   put it in twice, which left a tiny loop at a hood's tip).
5. **Held items:** none in this pool (a sword and shield on the back are worn, not held).
6. **No baked effects.** No school touches, no glows, no eye glows, no embers.
7. **Readable, fewer pieces.** 24 headwear steps (11 items), 14 back steps (8 items), 8 body steps (5 kinds), 11 hair
   styles, 8 beards, 4 moustaches. Conditions (torn, dented, patched, burnt...) and extras (feathers, plumes, studs,
   wings...) are cut: each needed its own small marks.
8. **Hands, no arms.** Sleeves and cuffs are cut: a sleeve behind the fist read as a box or an arm, and the heroes draw
   none.
9. **Parts that move:** capes sway in #back (its pivot at the shoulders), rigid gear is in #back-gear, as before.
10. **Use what exists.** Brims on the Haymaker's frame, the kettle hat the Crossbowman's, the hood the Archer's, the
    horned helm the Warhelm's, capes the Old Guard's and Paladin's, the quiver the Archer's, plates the Paladin's.

Garment rulings kept: garments hug the torso and sit on the body (mantles and coats replace or lie on the shoulder
band; the fists are drawn over them); hoods are snug (within 8 of the head) and open past the chin; folk.js's rules
(a beard and its sideburns one shape, braids out from under the hair, no sheen on hair, no eyes, brows or blush).

## The pool

| slot | item: steps | built from |
|---|---|---|
| head | Straw hat: frayed, plain (red band) | the Haymaker's |
| | Felt hat: floppy, banded | the Haymaker's brim, a pinched crown |
| | Pointed hat: pointed hat, wizard hat (taller, tip leaning back, band) | |
| | Hood: sack hood, hood (pointed), trimmed hood | the Archer's |
| | Bandana | knot and two tails behind |
| | Leather cap: skull cap, ear-flap cap | two panels split on the seam, a rolled rim |
| | Kettle hat: kettle hat, wide kettle hat | the Crossbowman's |
| | Nasal helm: iron cap, nasal helm, banded nasal helm | the Warhelm's frame |
| | Horned helm: nub horns, horns | the Warhelm's |
| | Great helm: bucket helm, great helm (painted cross) | |
| | Crown: iron crown, crown, jewelled crown | a ring the hair shows through |
| back | Cape: short, cape, trimmed | the Old Guard's / Paladin's |
| | Hooded cloak (hood lying on the back) | |
| | Capelet: plain, scalloped with a trim | |
| | Fur mantle (round tufts, not spikes) | the Bearskin's, rounder |
| | Quiver: quiver, fine quiver | the Archer's |
| | Sword on the back: sword, greatsword | |
| | Round shield on the back | |
| | Pack: rucksack, pack and bedroll | |
| body | Robe: robe (puffed shoulders), trimmed robe | the Cleric's shoulders |
| | Padded coat (small puffs) | the Bulwark's |
| | Leather jerkin (darker hem) | |
| | Mail shirt (round teeth at the sleeve ends) | |
| | Plate: crude (one round plate, one hammered), knight, fine (a lower plate, gold rim) | the Paladin's |
| hair | Spiky, wild mane, receding, tonsure, mullet, long with fringe, long curls, two buns, side braid, shaved with braid, bound tail | round 24, kept |
| face | Chin strap, goat beard, pointed, spade (corners softened), bushy, jagged, two beard braids, wizard; moustaches plain, handlebar, walrus, horseshoe | round 24, kept |

## Cut, and why

- Headwear: 34 of round 24's 44 items, among them beret, cavalier, tricorn, bicorne, witch hat (the Witch's own),
  top hat, turban, kerchief, leather hood, mail coif (squiggles), pelt hood (eyes), fur hat (read as hair), pot helm,
  barbute, sallet, winged helm, kabuto, gladiator, morion, skull helm, circlet and headband (folk.js has them),
  tiara, wreaths, antlers, masks, jester, mitre, cap, and the fur hat I tried this round (its fur rim read as curly
  hair). All conditions and extras.
- Back: rag/half/pointed/long/war/royal capes, ponchos, cowls, ranger and pilgrim cloaks, dagged mantle, shawl, mail
  and scale mantles, stole, all eleven pelts (spiky, fussy, beast heads with eyes), feather capes, scarves, banners,
  wings, the other quivers, packs and scabbards. Conditions, emblems, clasps, patterns, school touches.
- Body: tunic, shirt, vest, apron, coat (from above only the colour differs from folk.js's tunics), monk, priest,
  wizard, cultist robes, dresses, leather armour (its caps read as buns, its bands as rings), studded, hide, fur,
  scale, lamellar, brigandine, breastplate, tabard, samurai, gladiator; all sleeves and cuffs; conditions and decor.
- Hair and face: listed in folk.js's round 24 section and in the deck.

## folk.js: old specs draw exactly as before

- `node tools/r25-wear/folkcheck.mjs`: every round 19 spec (bases19 sets, every build x hair x beard, skin x colour x
  hair, tunic x cloth, metal x jewel, 3000 random villagers and their keys, 400 villagers as the game rolls them)
  hashed with folk.js before round 24 (6e398b7) and now: 7037 checked, 0 changed. Round 24's kept pieces against round
  24: only the spade beard differs (on purpose).
- `node tools/a24-facehair/pixeldiff.mjs 6e398b7`: 105 bases19 pictures rendered both ways, 0 differ.
- Round 24's snapshot tool (tools/a24-facehair/snapshot.mjs) now reports the cut round 24 items as changed (they fall
  back to the base look); that is expected.

## Still looks off (plainly)

- The base person's brown bowl cut sits close to brown leather and felt: a brown pack or leather jerkin reads weakly
  on it. Colours are the player's, so I left the defaults lighter where I could (tan leather, grey felt, canvas pack).
- Gold crowns on blonde hair blend; the split shading is all that separates them.
- The mail shirt is a grey shoulder with a toothed edge; nothing more reads at game size.
- The hooded cloak's hood is a lighter lobe above the head; at game size it reads as "a cloak", not clearly "a hood".
- A hat's hair cut is a straight line: an afro shows its sides under a brim, a ponytail comes out behind a helm.

## Files

- `js/gear-kit.js` (new): the shared drawing kit (geometry, the shaded-shape builder) for the three gear pools.
- `js/gear-hats.js`, `js/gear-cloaks.js`, `js/gear-body.js`: rewritten (round 25 headers say what changed). Same entry
  points: `wearHat(svg, spec)`, `dressSvg(folkSpec, spec)` / `wearBack(svg, spec, build)`, `dressedSvg(folkSpec, spec)`
  / `wearBody(svg, spec, build)`, `*AloneSvg`, keys. The `wear*` forms take a figure already wearing other gear.
- `js/folk.js`: only the round 24 section (cuts marked "round 25, lane r25-wear"; the spade beard).
- `tools/r25-wear/`: page.html + shots.mjs (the game renderer in Edge), boards.mjs (the pictures), work.mjs and
  study.mjs and refs.mjs (my check sheets), folkcheck.mjs, deck.mjs.
- Pictures (git-ignored): `docs/clips/r25-wear/{hats,back,body,hair}/<item>.png` one item each (the base person large,
  a second person large, four facings at game size on light and dark, a line-up beside approved heroes);
  `compare/` round 24 beside round 25; `rooms/` the new pieces with heroes in a room; `study/`, `ref/`, `work/`.
- Draft deck (not sent): `tools/riffle/decks/r25-r25-wear.json` (passes `riffle.py check`).

## Checks

`node --check` on every js file: clean. `node tools/preview-check.mjs`: clean. `node tools/battles.mjs`: 538 battles,
0 problems (8 ran out of time; no game code is changed by this lane).
