# Swords and daggers, redone (round 25, lane r25-blades)

A redo of round 24's a24-swords and a24-daggers. The designer stopped reviewing before reaching those decks, so there
were no notes on them; every fault named on the other round 24 decks (shields, ranged, casters, charms, foes, props,
rooms) was treated as a note on this pool. The original ask: "A bunch of different swords in different materials and
qualities. Fire sword. Broken sword. Chipped. More interesting engraved swords, and so on. Great sword. Rapier, the list
goes on."

Code: `js/gear-swords.js` (the swords and the shared blade engine, `BLADES`) and `js/gear-daggers.js` (rewritten; both
still unwired, as in round 24). Pictures: `docs/clips/r25-blades/` (git-ignored), every one drawn by the game's own
renderer (js/parts.js loadArt / getRig / paintRig, its own grown ink outline) in headless Edge at dpr 3. Draft deck:
`tools/riffle/decks/r25-blades.json` (not sent).

## Why round 24 fell short (rendered through the game, study/ pictures)

`study/r24-swords-a.png` and `study/r24-daggers-a.png` show round 24's pieces drawn by the game renderer beside the
heroes (`study/ref-swords.png`, `study/ref-daggers.png`).

| lesson | round 24 swords and daggers |
|---|---|
| 1 outlines | boards used an SVG feMorphology outline; never the game's |
| 2 no line highlights | a bright streak down the lit half of every blade (on top of the heroes' thin middle line), a white dot on every gem, shine on gold and silver |
| 3 paint is paint | engraving drawn as light lines with a dark offset copy (a raised, stamped look) over a sunk panel; runes glowed |
| 4 pieces line up | legendary guards were wings plus a separate crest plus a separate gem, each with its own shadow; masterwork langets were separate triangles; flamberge lugs lumpy |
| 5 held right | swords always in the Paladin's spot whatever the kind (the katana, cutlass and short sword ignored the Samurai, Pirate and Gladiator); dagger fists stood upright beside the body; long blades ran out of the box (stiletto, dirk tips cut) |
| 6 no baked effects | twelve school touches per pool baked in (flames, ice, bolts, smoke, drips, floating embers) |
| 7 readable detail | chips, rust specks, scale engraving and kris waves too fine to read at game size; jagged kris and flamberge edges |
| 9 parts that animate | tassels drawn into the weapon |
| 10 use what exists | the folk fist swapped for a new gripping fist that was thinner than the heroes' |

## What was done

**One construction, the heroes'.** Each sword and dagger is built the way the Paladin, Old Guard, Samurai, Dame,
Gladiator, Pirate, Bandit, Twinfang and Shade build theirs: the weapon frame with the fist at 0,0; the blade one shape
with the soft light-to-dark fill, the far (+x) facet laid over darker, the thin pale middle line only on polished metal
(steel, silver, gold, bronze, blackened steel: the Paladin's 2.4 wide at 0.55, nothing else); guard and pommel one shape
each with the heroes' fill and side shade; the guard's contact shadow on the blade; the Paladin's fistR (scaled to the
build's hand) wrapped round the grip, its shadow on guard and blade. A one-hand arm group is drawn before #body (the
blade passes under the shoulder), and the shoulders and head lay their shadow on the weapon where it comes out (the
Paladin's pcWpn, masked so the hidden hilt never shows through). Two hands: the Old Guard's, both fists on the grip,
after #body, no #arm-l, the pivot between the fists.

**Holds copied from the heroes (HOLDS in gear-swords.js).** Arming, long, broad, rapier, khopesh, practice: the Paladin
(154,142, 37 degrees). Short sword: the Gladiator (152,136, 12). Leaf blade: the Dame. Cutlass, sabre, scimitar,
falchion: the Pirate. Katana: the Samurai (dark tsuba with his gold line, gold collar, pale grip with dark cord bands).
Greatsword, claymore, flamberge: the Old Guard. Dagger, and most knives: the Bandit (166,134, 18). Fangs: the Twinfang.
Long daggers in pairs: the Shade, crossed. The Dame, Pirate, Twinfang and Shade hold theirs in the left hand; in the
right it is the exact mirror, shading too (the round 5 rule). The fist moves with the build's shoulders; a blade that
would leave the 220 box turns further in (as the long-bladed heroes do). A belly or a long beard puts a one-hand
weapon over the body. Two small departures, both so the art reads on the plain person: the katana sits 10 lower than
the Samurai's (no shoulder plates to sit under, and the tsuba, where its grades show, must clear the shoulder), and the
Shade's crossed pair is drawn after #body (the plain head is bigger than the Shade's and hid the fists).

**Sizes from the heroes.** Arming sword = the Paladin's blade (60 long, 29 wide); greatsword 66 long, 28 wide, the Old
Guard's 66-wide guard and 57-long grip; katana the Samurai's 9-wide blade; dagger the Bandit's 62 by 22.

**No effects in the art.** All school touches are gone. `fxAnchor(spec, build)` (both modules) returns, in the 220-box
figure frame of the held picture: `line` = guard to tip along the blade, `point` = the gem if there is one, else the
tip, plus `tip`, `guard`, `gem`, `width` (the blade's half-width at its root), `arm` (the arm group it turns with) and
`pivot`. A dagger pair also returns `.pair` (both hands). "Fire sword" is the casters lane's fire running along `line`;
the deck's fire sword has gold-inlaid flames painted on and its anchor drawn over it (`fx-anchor-fx-long.png`).

**Paint is paint.** Engraving, inlay, rust and the temper line are flat shapes laid on before the dark facet, so they
darken on the far side like paint; nothing has its own highlight or shadow. Fewer, bolder marks (strokes 2.2-3.4 wide):
vine, waves, chevrons, moon and stars, flames, knotwork, runes (made-up angular marks, not letters). The crack is one
dark line, bending where it crosses the ridge (it follows the two facets), with no lighter twin and no offshoots (the
shield note). Rust eats in from the edges.

**Pieces are one form.** Every guard is one path: ball ends, langets, wings and crests are part of the same outline and
the same fill (the "gold triangles part of the rim" and "metal arms separate" notes). The legendary guard is one
moulded winged piece with a round housing for its gem. Symmetric guards are built from one half mirrored. Sharp points
get a tiny round so the game's ink (stamped round a ring) doesn't scallop at the tip when drawn large.

**Grades are shapes from above.** Crude: lumpy iron blade, a lashed lumpy bar, rag grip, lump pommel. Plain: the
hero's guard. Fine: ball ends, a groove (fuller), a disc pommel. Masterwork: quillons curving toward the point and a
langet in one piece, a narrow root (ricasso), a faceted pommel. Legendary: the winged guard with a gem, a crown pommel,
a slightly longer blade. Family ladders: the rapier grows rings, then a cup, then swept bars; the sabre and cutlass a
knuckle bow, then a shell; the katana's tsuba grows and lobes, and fine katanas show a temper line.

## Every designer note, as a note on this pool (pictures in docs/clips/r25-blades/)

| note (deck) | what it means here | done | picture |
|---|---|---|---|
| "Why outline pixelated", "Why are the outlines so weird" (ranged) | the feMorphology board outline | every picture through js/parts.js; sharp points softened so the game's stamped ink doesn't scallop at the tip | any; study/tip.png |
| "I don't know if I like the line highlight you've been putting on stuff" (wild props), "Too shiny" (pillar), "Remove highlight" (stump) | round 24's bright streak down each blade | gone; only the heroes' thin middle line, only on polished metal; none on iron, bone, wood, obsidian, crystal | sw-material-* |
| "I don't understand the crescent shading", "small highlight of metal rim on top left should go", "weird bits of shading", "Highlights are off" (shields) | shading on guards, pommels, gems | the heroes' fill plus side shade and contact shadows only; the gem keeps the Dame's one small dot | sw-grade-*, dg-decor-dec-gem |
| "the shading makes them seem like floating/tall extrusions. Less like paint" (emblems), "stamped on" (boulder) | etching and inlay | flat, laid on under the facet shade, no offset shadow or highlight copy | sw-engraved-* |
| "Remove the lighter crack and the smaller offshoot crack" (shield) | the cracked blade | one dark line, bending at the ridge | sw-condition-cond-cracked, dg-material-cond-cracked |
| "Gold triangles should be a part of the rim", "metal arms are all separate looks bad", "Same problem of merged arms", "What's even going on" (legendary wand) | guards built of pieces | every guard one path and one fill; the legendary guard one moulded winged piece | sw-grade-grade-*-legend |
| "Bolts on perimeter should be symmetrical", "Off center", "Misalignments", "Doesnt align" | symmetry | guards built symmetric about the blade; the blade's root centred on the grip | sw-grade-* |
| "Many of the held items aren't being held in the right spot", "Too small", "Render above hand?" (casters, ranged) | grip, size, layer | each kind held as its hero holds it, at the hero's size, arm before #body (two-hand after); the fist over the grip, the guard under the fist | study/first3-a.png, study/dfam-ref.png, arena-*-room.png |
| "Arm render below body" (hand guard) | layer order | arm groups placed exactly as the heroes' | arena-swords-room.png |
| every "School touches" REDO, "Any sparkle like that should be a particle effect", "Most of these effects should be animated", "Weird glow effect" | baked touches | all removed; fxAnchor gives the line and point for the casters lane's moving effects | fx-anchor-* |
| "Too much detail", "Detail might also be getting too fine", "Hard to see", "Word details" | fussy engraving, rust specks, saw teeth, kris waves | bolder fewer marks; rust a band in from the edges; kris and flamberge waves gentler; saw and fork blades cut | sw-engraved-*, sw-condition-cond-rusted, dg-shape-fam-kris |
| "the tail needs special consideration / be separate" (scorpion) | parts that would move | tassels cut (would need their own layer) | - |
| "don't think they used the base of the arrows in the game", "We already had base mummy art" | use what exists | blades, guards, grips, fists and holds copied from the approved heroes' files | study/first3-a.png |
| "I consistently don't like how you do crystals ... stacking different shards" (rooms) | the crystal blade | one clean form; its facets are the two halves | sw-material-mat-crystal, dg-material-mat-crystal |
| "arrows/ammo should be separate/ rendered with own outline" | (nothing held loose) | the blade, guard and grip are one weapon under one outline, as the heroes' | - |

## The pool

Swords (16): arming, long, broad, short (gladius), leaf, falchion, cutlass, sabre, scimitar, katana, rapier, khopesh,
greatsword, claymore, flamberge, wooden practice sword. Daggers (17): dagger, fang, long dagger, stiletto, parrying
dagger, dirk, kris, hunting knife, kitchen knife, cleaver, seax, tanto, kunai, karambit, sickle, bone knife, flint
knife, any of them in pairs. Grades: crude, plain, fine, masterwork, legendary. Materials: steel, iron, bronze, silver,
gold, blackened steel, bone, obsidian, crystal, wood, flint. Conditions: new, chipped, battle-notched, rusted, cracked,
broken, hilt only. Decoration: fuller, etched, gold inlay (seven patterns), gem in the guard, wrapped grip, temper line.
Hilt metal, grip colour and gem are colour choices left open for the creator's picker.

```js
import { heldSvg, swordParts, swordAloneSvg, fxAnchor } from './js/gear-swords.js';
heldSvg(folkSvg(folk), folk, { family: 'long', grade: 'master', material: 'steel', condition: 'chipped', decor: ['inlay'], engrave: 'flames' });
fxAnchor({ family: 'long' }, 'average'); // { line: [[x0,y0],[x1,y1]], point: [x,y], tip, guard, gem, width, arm, pivot }
import { heldDaggerSvg, fxAnchor as daggerAnchor } from './js/gear-daggers.js';
heldDaggerSvg(folkSvg(folk), folk, { family: 'fang', pair: true });
```

## Cut (could not be made good, or doubled another)

Swords: zweihander and estoc (read the same as the longsword and greatsword from above), executioner's sword, forked and
saw blades (the fork and teeth only read close up). Daggers: carving knife (the kitchen knife again), swordbreaker (its
comb is too fine), push dagger, katar and wrist blade (no hero holds anything that way, so there is no approved grip to
copy), throwing-knife fans, the ritual dagger as a kind (it is now a mix: a legendary blackened dagger with runes).
Decoration: tassels (a part that would swing: it would need its own layer), glowing runes (now etched). Every school
touch (now effects on the anchor).

## Still off

- Katana grades read mostly close up: the Samurai's hold keeps the hilt by the shoulder, so the tsuba shows only as a
  dark sliver at game size; the temper line helps a little.
- At game size the one-hand straight swords (arming, long, broad) differ mainly in length and width, and the rapier,
  sabre and katana are all thin lines; close up they are distinct.
- Engraving reads as a band of pattern at game size, the pattern itself only close up.
- On the plain person (no shoulder plates) the pommel of a Paladin-held sword shows just past the shoulder, as the
  Paladin's does past his pauldron.
- Round 24's tools (tools/a24-swords, tools/a24-daggers) call the old API and no longer run.

## Tools

`tools/r25-blades/page.html` + `shots.mjs <jobs.mjs> [filter]`: pictures through the game renderer (big, side, arena,
layers). `pool.mjs`: the boards and items; `jobs-deck.mjs`: every deck picture; `jobs-arena.mjs`: the rooms;
`thumbs.py`: square thumbs; `deck.mjs`: the draft deck. Study jobs: jobs-ref, jobs-first, jobs-fam, jobs-axes,
jobs-dfam, jobs-lad.
