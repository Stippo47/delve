# Round 25, lane r25-heavy: axes, blunt weapons and polearms, redone

The designer, after round 24's art: "go back through everything and do it right ... take your time and put care into
them. No rushing. Compare to already approved work." They stopped reviewing before these three pools, so there are no
notes on them; every fault they named on the other pools (docs: ~/Dev/delve-wt/r25-notes/*.txt) is treated here as a
note on these. The base weapons for the unit creator: "stick, wooden club, slingshot, amber wand (simple weak sparks),
and rock (lobbed attack)" with material levels; the stick and club lines are the ones to make excellent.

Nothing is wired into the game (no unit creator yet). No game file was changed except the three generators this lane
owns and one new shared file.

## What there is

- `js/gear-kit-heavy.js` (new): the one drawing kit the three pools share (paint, outlines, holds, fit in the box,
  wear marks).
- `js/gear-blunt.js`, `js/gear-axes.js`, `js/gear-polearms.js`: rewritten. Same entry points as round 24
  (`bluntSvg` / `bluntHeld`, `axeSvg` / `wieldAxe`, `polearmSvg` / `heldSvg`, plus `alone` / `wield` in each), new
  `fxAnchor(spec, build)` in each.
- `tools/r25-heavy/`: `page.html` + `shots.mjs` (every picture through the game renderer in headless Edge at dpr 3),
  `pool.mjs` (the deck's boards and items), `jobs-*.mjs` (what to draw), `deck.mjs` (the draft deck), `smoke-*.mjs`
  (every family x grade x material x condition, with every trim, alone and held: no NaN, no throw), `boxcheck.mjs`
  (every held weapon on every folk build stays inside the raster box).
- Pictures: `docs/clips/r25-heavy/<item>.png` (one item each: alone, held large, held at game size in four facings on a
  light and a dark floor), `cmp-*.png` (each family beside the approved hero), `arena-1.png` (a room at game size),
  `anchors.png` (the effect anchors drawn on), `study/` (the approved heroes and round 24's pieces, through the game
  renderer), `first/` and `sheets/` (my own working sheets).
- Draft deck (not sent): `tools/riffle/decks/r25-r25-heavy.json` (topic art, stack r25-art): a report, then one board per
  family and per axis (materials, wear, trim).

## Why round 24's pieces fell short (study pictures: docs/clips/r25-heavy/study/)

I rendered the 13 heroes who hold these kinds of weapon (Berserker, Bearskin, Warhelm, Werewolf, Digger, Tower for the
mace, Haymaker, Harpooner, Huntress, Bulwark, Valkyrie, Granny, Chef) and a dozen of each round 24 pool beside them, all
through the game renderer.

| lesson | round 24 axes | round 24 blunt | round 24 polearms |
|---|---|---|---|
| 1 outlines | boards drawn with the SVG morphology filter (tools/bases19/lib.mjs): jaggy points | same | same; and in the game renderer too, saw-toothed ink at every spear tip and shaft end: the outline paths' Catmull-Rom curves overshot where a long side met a short round end, and the grown ink showed each overshoot as a hair |
| 2 shine | a white bevel streak down every blade, a sheen streak on silver and gold; the paint's gradient sat on a rotated `<use>`, so the light turned with the weapon | a pale streak down every club and stick (matte wood with a line highlight) | a light streak down every blade; gradients turned with the weapon |
| 3 paint | runes, engraving, inlay as fine strokes, gone at game size | engraving as fine strokes | engraved scrolls, close-up only |
| 4 joins | straps, caps and a square socket collar stacked on the head as separate boxes | rivet caps, bone teeth and a metal sheath as separate pieces on thin sticks | collars, rings, langets stacked |
| 5 held | two-handers had the left fist moved onto the haft over the chin, the hand on the face; big heads ran out of the box on wide builds | maul and staff held across the face with both fists on the chin; one-handers turned anywhere from 44 to 54 degrees | the head almost touching the fist (no bare shaft, the Bulwark's round 4 fix undone); every polearm in one fist, the scythe too |
| 6 effects | 8 school touches baked in (flames, rime, sparks, blood, ooze, smoke, stars), with a glow | 5 baked touches (flames, a lit rim with sparkles, bolts, rock crust, ice) | 8 baked touches |
| 7 detail | 18 families, many reading the same at game size; runes and straps vanish | 16 families, 54 shapes; dents and fittings lost at game size | 36 families, many indistinguishable at game size |
| 10 use what exists | the hatchet and bearded axe followed the heroes; the rest invented | the Bearskin's club was step 3 but redrawn, not his | the Bulwark's head used, but not his hold |

## What changed (each lesson, applied to all three pools)

1. **The game's outline.** Every picture is drawn by `js/parts.js` (loadArt, getRig, paintRig: its own grown ink) on a
   canvas in headless Edge at dpr 3 (`tools/r25-heavy/page.html`). The paths themselves were fixed so the game's ink
   is clean: the curve handles are a third of each side long (no overshoot, no hairs), every corner is a tight round
   (a knife point grows a saw-toothed ink when drawn large), round ends are true half circles. Before and after:
   `docs/clips/r25-heavy/dbg/tips.png` (left: before; the hero's own tip for comparison) and `dbg/c2.png` (after).
2. **Matte, the heroes' paint only.** Every shape is mapped into the figure's frame before it is painted, so the light
   is the screen's top left at any angle (a gradient on a rotated shape turns with it). The paint is js/folk.js's: one
   soft top-left-lit fill, a darker right side, a contact shadow straight down. Metal gets the heroes' wider fill range
   (the Warhelm's hammer runs #D5DBE4 to #8C95A4) and nothing else. No streak on wood, stone, iron, bronze or gold. Steel
   alone keeps a soft lighter band along the cutting edge only, as the Werewolf's hatchet and the Tower's mace have;
   spear heads keep the Bulwark's flat two-tone (the right half a shade darker). The Berserker's four-faceted top
   spike is copied with his facet colours.
3. **Paint is paint.** Grain, knots, bark, a painted band, an inlay, rust, moss and cracks are flat shapes clipped to
   the piece they are on, no shadow under them. They are bigger and fewer (a gold inlay is one lozenge, a painted trim
   two bold rings, studs five big domes).
4. **One moulded form.** An axe head is one outline with its socket round the haft and its poll behind (no square
   collar on the haft); a fork is one mass (socket, bar and tines share one paint); a branch and its cut twigs share
   one paint; a club's metal cap is the club's own end, a little proud of it, with a rim. Lashings, rims and studs sit on
   top with a contact shadow. Symmetric heads are built from one half (`symm`).
5. **Held like the heroes.** Each kind copies the hero holding it, at the hero's fist spot, angle and size
   (`HOLDS` in the kit): club = the Bearskin (fist at 152,149 turned 47), mace and morning star = the Tower (42),
   flail = the Berserker (40), axe = the Werewolf's hatchet (16, the blade on the inner side), war hammer = the
   Warhelm's put into the right hand (14, the striking block outward), pan = the Chef (30), spear, harpoon, trident,
   javelin = the Bulwark and Harpooner (the fist at the shoulder's outer edge, the shaft nearly upright, bare shaft to
   the head, the butt showing behind the shoulder), pitchfork = the Haymaker (turned 18 in and slid toward the middle),
   two-handers (scythe, halberd, glaive, great axe, maul) = the Granny (the shaft in from behind the right shoulder,
   both fists at the right side, the head out in front; no hand on the face). Two holds named in the brief are not
   used: the Digger's (the haft from behind the left shoulder, one fist) because the Granny's keeps both fists on the
   weapon arm's side and every two-hander here then swings from one side; the Valkyrie's spear across the front
   (turned 52) because the Bulwark's and Harpooner's upright hold is what the other three spear heroes share. The
   Paladin holds a sword, so the mace is sized to the Tower's flanged mace, the game's one approved mace. The weapon and its fists are `#arm-r`,
   drawn before `#body` (the haft runs under the shoulder; the body's shadow falls on it where it comes out), the fist
   is the heroes' wrapped fist (`fistR`, knuckles outward) drawn over the grip, sized from the build's own fist. Sizes
   match the hero's piece (the Tower's mace head is 51 wide; the Berserker's ball 16.5 with tips at 27.5; the
   Bearskin's club 78 long). Where a big piece would leave the box on a wide build it slides back through the fist a
   few units, then turns a few degrees more across the body (`fitInBox`), never shrinks. Pictures: `cmp-blunt.png`,
   `cmp-axes.png`, `cmp-pole.png`.
6. **No baked effects.** All school touches are gone. Each module exports `fxAnchor(spec, build)`:
   `{ line: [[x0,y0],[x1,y1]], point: [x,y] }` in the holder's 220-box frame (build: a folk spec or a body name, default
   the plain person). The line runs along the striking edge (axe edge, hammer face, mace and spiked head across their
   middle, club along its head, scythe blade) or along the spear head; the point is its middle. Drawn on in
   `anchors.png`. Examples (plain person): hatchet `{"line":[[117.8,149.8],[108.4,182.5]],"point":[110,165.3]}`, winged
   spear `{"line":[[180,169.8],[176.9,205.4]],"point":[178.8,183.6]}`.
7. **Readable detail.** Fewer families (22, down from 70), each step a new outline seen from above that reads at game
   size: horns reach further, a back spike appears, the beard hooks, prongs flare. Fine marks were cut (runes, scrolls,
   pores, flake-scar dots).
8. **Hands, no arms.** Only fists, as the heroes.
9. **Parts that animate.** A flail's head hangs from a chain of links in the weapon's own part (as the Berserker's);
   nothing here needs a new animated part.
10. **Use what exists.** The heroes' own pieces are steps in the families: the Bearskin's root club (its outline
    points, its stub, its dark band), the Tower's flanged mace (its outline), the Berserker's flail and spikes, the
    Warhelm's hammer head, the Werewolf's hatchet, the Chef's pan, the Bulwark's kite and winged head, the Harpooner's
    barbed head and neck, the Huntress's leaf, the Haymaker's fork, the Granny's scythe.
11. **Ammo** does not apply here; the harpoon's rope is tied to the shaft as the Harpooner's.
12. **Crystals** do not apply (no crystal heads).
13. **Props** do not apply.

## The pool (22 families; any mix of the axes works)

Blunt (`bluntHeld(fig, { family, grade, material, haft, condition, decor, seed })`):
- **Stick** (base weapon): crooked branch, stick, knobstick, shillelagh, knobkerrie. Materials: green wood (bark on),
  ash, dark oak, bone (knuckled ends), copper- and iron-shod (a cap and ring; on the knobbed steps a cast metal knob).
- **Club** (base weapon): tree branch, carved club, the Bearskin's root club, war club (collar, pommel), ringed war club
  (three carved rings, a crown knob). Materials: green wood, ash, dark oak, a thighbone, stone-headed (a knapped stone in
  the split end, lashed), copper- and iron-capped.
- **Mace**: lump, ball, knobbed, the Tower's flanged, winged. Stone, bronze, iron, steel, black iron, gold.
- **Morning star**: nail bat, spiked ball, morning star, crowned star (the Berserker's top spike), great star.
- **Flail**: grain flail, ball, spiked, the Berserker's, twin. **War hammer**: mallet, smith's, the Warhelm's,
  bearded, Lucerne. **Maul** (two hands): beetle, sledgehammer, maul, great hammer, war maul. **Pan**: skillet, the
  Chef's, cast pan.
- Wear: chipped, cracked, broken, rusted (rotten on wood). Trim: leather grip, iron bands, studs, spikes, painted bands.

Axes (`wieldAxe(fig, { family, grade, material, haft, condition, decor, seed })`): hatchet (step 2 the Werewolf's),
bearded (the Axe Bandit's), battle (the Brute's), double, war pick, great axe (two hands). Materials: stone, flint,
obsidian (knapped, no socket, lashed into the haft), bone, copper, bronze, gold (cast: thicker, rounder), iron, steel,
black iron (forged, on a socket). Wear: chipped, cracked, broken (the lower blade snapped off), rusted. Trim: leather
grip, iron straps, painted band, gold inlay.

Polearms (`heldSvg(fig, { family, grade, material, shaft, condition, deco, cloth, seed })`): spear (sharpened stick to
the Bulwark's winged spear), javelin (the Huntress's), harpoon (the Harpooner's), trident, pitchfork (the Haymaker's),
halberd, glaive, scythe (the Granny's) (the last three two-handed). Head materials as the axes; shafts ash, dark oak,
blackwood, green wood, black lacquer. Wear: chipped, cracked, bent, broken. Trim: leather grip, iron bands, tassel,
pennant (in the player's colour), painted shaft.

## Cut (round 24 had them; I could not make them good enough or they repeated another)

Axes: wood axe (a hatchet), hand axe (no haft; small in the fist), stone axe and tomahawk as families (stone is now a
material on every axe), throwing axe, cleaver, hooked and crescent axes, ice axe, pickaxe, Dane and executioner's axes
(the Dane axe is the bearded great axe). Blunt: cudgel, bone club, spiked club as a family (spikes are trim), great
club, staff, rolling pin, meat mallet, war pick (it is an axe family now). Polearms: pilum, pike, lance, winged, boar
spear, partisan, ox-tongue, ranseur, corseque, fishing spear, hayfork as its own family, military fork, boat hook,
billhook, war bill, guisarme, voulge (now the halberd's crude step), bearded spear, poleaxe, bardiche, Lochaber axe,
long axe, war scythe and fauchard as families, naginata, crescent blade, Lucerne hammer as a polearm. All school
touches (now animated effects on fxAnchor, the casters lane's job).

## What still looks off

- The heroes' wrapped fist sits under the shoulder's edge on the plain person (drawn before the body, as the heroes'
  are); on the folk build it is a little more covered than on the Werewolf.
- At game size grade steps 3 and 4 differ mostly by spikes and curls; steps 1 to 3 read clearly.
- The halberd and glaive heads sit partly under the chin in the Granny's hold (as her scythe's blade does); they read,
  but are the least clear of the polearms at game size.
- On the brute build the masterwork mace, star, flail and hammer reach 3 to 4 units past the 220 box (inside the
  raster's own margin, so nothing is cut).
- Round 24's tools (`tools/a24-axes`, `a24-blunt`, `a24-polearms`) import fields that no longer exist and are left as
  they were; they only drew round 24's boards.

## Checks

- `for f in js/*.js; do node --check $f; done`: clean.
- `node tools/r25-heavy/smoke-axes.mjs`, `smoke-blunt.mjs`, `smoke-pole.mjs`: every family x grade x material x
  condition with every trim, alone and held, and fxAnchor on another build: 0 bad.
- `node tools/r25-heavy/boxcheck.mjs`: every family x grade on all seven folk builds inside the raster box (the four
  brute masterworks above by 3 to 4 units, inside its margin).
- `node tools/preview-check.mjs`, `node tools/battles.mjs`: see the report.
