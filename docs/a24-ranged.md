# Round 24, lane a24-ranged: ranged weapons and their ammunition

The designer: "Get agents to make BUNCH OF ASSETS. Trying as hard to stay with the stuff we have now." This lane's
pool: bows, crossbows, slings, thrown weapons, blowpipes, and arrows, bolts and stones as their own small items. For
the planned unit creator (docs/creator22.md, docs/creator22b.md). Nothing is wired into the game.

- Generator: `js/gear-ranged.js` (new, no DOM, imports only `js/folk.js`). Checked: `node --check` on every js file,
  and imported in headless Edge from the served worktree, building all 70 family/grade pairs with and without a touch
  (no errors, every SVG parses).
- Boards: `docs/clips/a24-ranged/<group>-<id>.png`, 138 pictures, one item each: the item alone large on a floor
  tone, the plain person holding it large, then at game size (the 44 px hero box) in four facings on floor green and
  on dark, all with the game's outline put back (the bases19 outline). Made by `node tools/a24-ranged/boards.mjs
  [group ...]`.
- Draft deck (checked with `riffle check` and `riffle fit`, not sent): `tools/riffle/decks/r24-a24-ranged.json`,
  topic art, stack r24-assets: a report card and 12 board cards (`node tools/a24-ranged/deck.mjs`).

## What I lifted from today's art

| From | What | Where it went |
|---|---|---|
| Archer (`art/heroes/archer.svg`) | the flatbow's size and curve (tips at 28/172, y 146; grip y 186), the bow fist on the grip at (100,186), the drawing fist on the string at (100,157), the string pulled to the hand, the arrow running from the string to a bold steel head | the self bow (plain) is the Archer's bow; every bow uses the same hold |
| Bow skeleton (`art/enemies/rattler-jawless-bow.svg`, the round 23 grip fix) | the arrow starts on the string and the drawing hand pinches the string at the nock | all bows |
| Crossbowman (`crossbowman.svg`) | stock along the aim just right of centre, both fists on it under the chin, the prod across the front with its tips swept back, the string straight across behind it, the bolt in the groove; the crossbow drawn **before** the body so the head covers the butt | every two-hand crossbow |
| Slinger (`slinger.svg`) | two cords from the right fist to a leather pouch with a grey stone | the sling (plain) |
| Folk (`js/folk.js`) | the fist (24x21 on the average build, sizes and rest places for all seven builds), its hand paint (`gHand`), the painting (top-left-lit fill, darker right side, contact shadows that fall only on what is under) | every piece; `rangedOnFolk` takes any folk spec |
| Pyromancer, Frost Mage, Storm Mage | the effect motifs: teardrop flames rising, bold ice shapes, zigzag bolts | the school touches |

## The pool (91 distinct pieces, plus the parts that mix onto them)

| Family | Items (grades) | What makes each different (seen from above) |
|---|---|---|
| Crude bow | 1 | a bent green stick: wobbly, bark streaks, two twig stubs, the string lashed on in lumps of twine |
| Self bow | plain, good, fine, master (+ crude) | the Archer's flatbow; **good** a leather grip wider than the fist; **fine** pale horn caps longer than the stave is wide, a thicker handle; **master** scroll finials curling past the tips and gold bands each side of the grip |
| Short bow | plain, fine (all five work) | narrower (104 across) and deep, a thick C |
| Longbow | plain, good, master (all four work) | wider than the shoulders (196), thin, nearly flat; yew by default, pale back and dark belly |
| Recurve | good, fine, master | the tips flick forward at the ends (the plan's "good bow: recurve tips, wrapped grip") |
| Horn bow | good, fine, master | the grip set back, the limbs swell forward then sweep back, stiff ears at the ends (an M from above) |
| Great bow | fine, master | as wide as the box allows (212), twice as thick, half-curled tips |
| Hand crossbow | plain, fine, master | one fist, a short stock and small prod right of the body; the left hand stays free |
| Light crossbow | crude, plain, good, fine | **crude** a plank stock and a stick prod lashed with rope; **good** a stirrup out in front; **fine** prod caps and iron bands |
| Heavy crossbow | good, fine, master | the Crossbowman's: steel prod, thick stock, stirrup; master adds gold scrolls on the prod |
| Arbalest | fine, master | the widest, thickest steel prod and a windlass: a bar with two cranks across the front of the fists, cords to the string |
| Repeating crossbow | plain, fine | a bolt box on the stock with fletches sticking up, a lever along the side, the fists either side of the box |
| Rock | crude, plain, good | the designer's base weapon, in the right fist: a lump with broken faces, a smooth river stone, a knapped flint point |
| Slingshot | crude, plain, good, fine, master | the designer's other base weapon: the fork tipped forward so its Y shows, bands back to the pouch at the chin; **crude** a barked forked stick and hide strip; **good** wrapped handle; **fine** wider prongs with capped ends; **master** gold hooks off the prongs |
| Sling | crude, plain, fine | **crude** a strip of rag with the stone wrapped in it; **plain** the Slinger's; **fine** braided cords, a woven diamond pouch, a red release tassel, a lead bullet |
| Staff sling | plain, fine | the sling hung off the end of a staff held forward in both hands; fine adds an iron cap and grip |
| Throwing stars | crude, plain, good, fine | three in the fist: bent nails crossed and bound; four points; six points; a round eight-bladed star with a hole |
| Bolas | crude, plain, good, fine | two rag-wrapped stones; three leather balls; three iron balls; spiked balls on chains |
| Boomerang | crude, plain, good, fine, master | a bent branch; a smooth bend; wider arms with cut marks; a hooked "7" with capped ends; a four-armed cross with a gold hub |
| Chakram | plain, good, fine | a flat steel ring; a toothed edge; teeth plus a cross inside and a gold hub |
| Blowpipe | crude, plain, good, fine | a knobbly cane; bamboo; a horn mouthpiece; longer with iron bands and a front sight. Held in both fists from the mouth, drawn before the body |
| Arrows | 11 heads + 3 fletchings | crude (knapped flint), field point, broadhead, bodkin, barbed, swallowtail, bird blunt, whistler, fire (a lit rag wad), frost (an ice head), rope (a grapnel and line); fletchings shield cut, long flight, round cut, barred hawk, torn |
| Bolts | 5 | quarrel, broad, barbed, blunt, fire |
| Stones and shot | 7 | river pebble, flint chip, cobble, lead bullet (acorn-shaped), clay ball, spiked shot, fire pot |

**Parts that go on any of them** (each shown on one weapon so only that part changes):

- **Materials** (16 defined; 7 on the board): ash, elm (the Archer's), yew (two-tone limb), hickory, blackwood, bamboo
  (node bumps), bone (knuckle bumps on the outline), horn (ridged edge, pale back), bronze, iron, steel (thinner
  limbs, a bright edge), stone, flint, lead, clay, green stick (bark). A crude grade defaults to green stick.
- **Condition**: sound, cracked limb (a splinter peeling up beside a split), frayed string (thinned to strands that
  splay out), splinted (a stick and three twine bands), warped (one limb bent out of true), snapped (a limb gone,
  the piece lying by it, the string hanging; no arrow). Crossbows take the same five on their prods.
- **Decoration** (any together): cloth wraps, carvings (notched outline and chevrons), feathers from the tips, a bead
  string, gilt (gold caps and grip), a fur grip, ribbons from the grip.
- **School touch** (14): fire, frost, water, storm, earth, wind, plants (the designer: plants are elemental),
  radiant, dark (green soul fire), occult (red-violet flame and a sigil), spirit (teal wisps), illusion (a faint
  second weapon, offset), mind (stones floating in rings), poison (the designer's alchemy school: green drips and
  bubbles). Each is an effect on the weapon's tips, along it, and on the arrow/bolt/stone; never a recolour. Ammo
  can carry its own touch (a fire arrow in a frost bow works).

## The spec

```js
import { rangedOnFolk, rangedSvg, ammoSvg, rangedParts, rangedKey, parseRangedKey } from './js/gear-ranged.js';
const spec = {
  family: 'longbow',            // FAMILIES: crudebow selfbow shortbow longbow recurve composite greatbow handxbow lightxbow
                                //   heavyxbow arbalest repeater rock slingshot sling staffsling stars bolas boomerang chakram blowpipe
  grade: 'fine',                // crude plain good fine master (each family lists the ones it has; any of the five draws)
  material: 'yew',              // MATERIALS (default: the family's; crude: green stick for wooden families)
  condition: 'sound',           // sound cracked frayed splinted warped snapped
  deco: ['feathers'],           // wrap carved feathers beads gilt fur ribbons
  school: 'frost',              // fire frost water storm earth wind nature radiant dark occult spirit illusion mind alchemy
  ammo: { family: 'arrow', head: 'frost', fletch: 'long', school: null },   // arrow | bolt | shot, with ARROWS / BOLTS / SHOT heads
};
rangedOnFolk(spec, folkSpec)   // a whole figure: folkSvg with its fists replaced by the gear's (any build, any skin)
rangedSvg(spec)                // the item alone, where it would be held, in a hero box
rangedParts(spec, folkSpec)    // { defs, armL, armR, both, under } to drop into another figure
ammoSvg(ammo, { flat })        // an arrow, bolt or stone alone
rangedKey(spec)                // 'longbow.fine.yew.sound.feathers.frost.arrow~frost~long~~' and parseRangedKey back
```

The output keeps the heroes' layout: parts `#arm-l` (the hand on the weapon's body: the bow, the slingshot fork) and
`#arm-r` (the arrow or stone and the drawing hand; the whole crossbow, sling or thrown weapon) inside `#sprite`, with
the folk pivots, so the game can pull the drawing hand back as it does the Archer's. Crossbows and the blowpipe go
before `#body` (as the Crossbowman's crossbow does). Ids carry a prefix (`pre`), so several pieces can sit in one SVG.

## Open calls I made, and my pick

1. **Grades are shared steps, not one-off pictures.** Across the bows: good = a wrapped grip, fine = horn caps and a
   thicker handle, master = finials. Across crossbows: good = a stirrup, fine = caps and bands, master = scrolls. So
   the player learns "caps mean fine" once. Pick: keep. (Smaller families have their own steps: stars gain points,
   bolas gain balls.)
2. **The slingshot is drawn tipped forward** so its Y shows; seen straight from above a slingshot is a line. The bow
   has the same cheat (today's Archer's bow lies flat). Pick: keep.
3. **The sling has three steps, not four.** A "good" sling between plain and fine did not read differently at game
   size, so it was folded into fine.
4. **Guns are out** (the Marksman's musket, the Grenadier's bombs): they are firearms and kit, not this pool. Javelins
   and throwing knives are left to the polearm and dagger lanes.
5. **Quivers, bolt cases and stone bags are not drawn here**: they are the back slot (the cloaks lane's), and the
   Archer's quiver is already one. If no lane picks them up, they belong next to this module (the ammo is here).
6. **Effects get the ink outline** like everything inside `#sprite` (the touch is part of the weapon picture).
   The round 23 rule puts soft or no outline on effects in a fight; if touches should match that, they need their
   own part so parts.js can skip them. Pick: leave them in the weapon until the creator is built.

## What still looks off (honest list)

- **Plain to good is subtle at game size** on the bows: the grip wrap shows either side of the fist up close, but at
  44 px it is a dark band of two pixels. Fine (caps) and master (finials) read; families read clearly.
- **Stones and slings are small at game size**, as the Slinger's is today; the seven shot types differ only up close
  (the fire pot and spiked shot read best). Arrow heads read better (drawn bolder than life), but field point,
  bodkin and barbed are close at 44 px.
- **The blowpipe is mostly hidden** by the two fists and the chin; about a third of it shows in front.
- **Materials are mostly colour**, by nature: bone, bamboo and horn get bumps or ridges on the outline, steel is
  thinner, but elm, ash, hickory and blackwood are the same bow in another wood. Shown as one card, not as designs.
- The board outline (the bases19 filter) is blocky round small sharp shapes (ice shards, star points) at the large
  size; the game's own outline is smoother.
- On other builds the gear fits (checked brute and young): the bow hold is centred whatever the build, so on the fat
  and brute builds the bow sits inside their wide shoulders rather than past them.

## Files

- `js/gear-ranged.js` (new)
- `tools/a24-ranged/`: `boards.mjs` (the pictures), `sets.mjs` (what they show), `deck.mjs` (the draft deck),
  `lib.mjs`, `dev.mjs` / `contact.mjs` (my checking sheets), `look-heroes.mjs` (today's ranged heroes, for reference),
  `import-check.mjs` (the Edge import check), `rep.py` (an editing helper)
- `tools/riffle/decks/r24-a24-ranged.json` (draft, not sent)
- `docs/clips/a24-ranged/` (git-ignored): the 138 boards; `ref/` today's ranged heroes; `_dev*.png` / `_c-*.png` my
  checking sheets (not for the designer)
