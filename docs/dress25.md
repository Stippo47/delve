# The Dresser (round 25, lane dress25)

A page for the phone, beside the lab: dress the plain person in any mix of the round 25 gear and see it as the game
draws it. Live link (once merged): https://stippo47.github.io/delve/dresser.html. In the game folder: `dresser.html`,
reached from the lab's top corner (lab.html, "Dresser"). The game itself is not changed and does not load it.

## What it does

- **The person** (js/folk.js): build, skin, hair and hair colour, greying, beard, moustache, beard colour, and the
  tunic and its cloth (hidden while a garment is worn, which takes the tunic's place).
- **Each gear slot**, each with the options its module allows:
  - Head (js/gear-hats.js): kind, grade, material, colour (cloth only), second colour, trim.
  - Back (js/gear-cloaks.js): cape, hooded cloak, capelet, fur mantle, quiver, sword or shield on the back, pack;
    grade, two colours, metal.
  - Body (js/gear-body.js): robe, padded coat, leather, mail, plate; grade, colour, trim colour, metal.
  - Main hand: sword, dagger (one or a pair), axe, club or hammer, polearm, bow / sling / thrown, casting item. Each
    with its kind, grade, material, condition, decoration (several), and its own extras: engraving, hilt, grip, gem
    (blades); haft or shaft, pennant cloth (heavy weapons); ammunition and fletching (bows, crossbows, slings); form
    (casting items).
  - Off hand: shield or hand guard (kind, grade, material, trim, paint, emblem, emblem colour, added fittings,
    condition), a second dagger, a one-handed sword, or a casting item (tome, orb, symbol, flask...).
  - Charms (js/gear-charms.js): three, each any of the 59 pieces (neck, ear, nose, wrist, finger, hip, strap), grade,
    material, gem, condition, side.
  - A two-handed main weapon (great swords, a pair of daggers, great axe, maul, halberd, glaive, scythe, bows, most
    crossbows, the blowpipe) empties the off hand; the off-hand tab says why.
- **Magic**: a school (the 16 of js/fx-touch.js) played as its animated effect on the main hand, the off hand, both,
  the charms or all of them, at each item's own anchor (every module's fxAnchor / charmFxAnchor). It turns with the
  figure and swings with the arm. Items with their own idle effect (amber wand sparks, a censer's smoke) always show it.
- **The figure**, drawn by the game's own renderer (js/parts.js loadArt / getRig / paintRig, its ink outline), large
  on the left, and at game size (an iPhone 11's, 1:1) in the four facings on the light and the dark floor on the
  right. It turns through the four facings (Turning; Turn steps a quarter; a tap on the figure too), on a light or
  dark floor. Idle: the game's breathing pose. Attack: the game's own poseFor plays the blow for what is held (swing,
  thrust, draw, shoot, throw, cast; the game's free-hand rule puts an empty left fist behind the body, a shield
  pushes forward).
- **Random** rolls a whole character. "Keep when rolling" on any tab keeps that slot (person, head, back, body, main,
  off, charms, school) while the rest is rolled; "Roll this" rolls just that slot.
- **Share**: the page's address always carries the outfit (`dresser.html#p=...&h=...&m=...`); Share sends or copies it.
  The person is js/folk.js's folkKey; each gear slot is its kind and its fields in order (`m=sword.long.fine.steel...`).

## How to use it on the phone

Open the link, tap Random a few times, then use the tabs (Person, Head, Back, Body, Main, Off, Charms, Magic). Each
row of choices scrolls sideways; the picked one is light. The figure stays at the top while the choices scroll.
A dot on a tab means that slot holds something; "kept" means it is kept when rolling.

## How it is built

- `dresser.html`, `css/dresser.css`, `js/dresser.js`: the page (layout, panel, the drawing loop).
- `js/dresser-outfit.js`: the outfit, with no DOM (node runs it): every slot's kinds and fields with their option lists
  (read from each module's own tables), normalising, the share code, random rolls with kept slots, and `dress()`, which
  puts the pieces on in the one order every module's splice survives: folk, back, body (takes the tunic's line, which
  must still follow `#body`), charms (read the bare fists), head (needs `#arm-l` after `#body`), off hand (holdShield
  needs `#arm-r` after `#arm-l`), main hand.
- Speed: a figure is built once per outfit (a blob URL per SVG), its big and game-size raster sets made once and
  kept for the last ten outfits; older outfits' canvases are let go (parts.js keeps every art it loads, so without
  this a phone's canvas memory would fill after a few dozen rolls). Picking a chip redraws only the panel's tab.
  Writing an outfit's SVG takes about 3 ms (6 at most); tap to drawn (both sizes rastered) 141 ms median, 222
  at most, on this PC's headless Edge (see Checks), so expect a few hundred ms on an iPhone 11. The old figure stays up while the new one is made.

## Module changes (minimal, noted in the code)

- `js/gear-casters.js` `dressFolk(folkSpec, spec, fig)`: a third, optional argument, a figure already wearing other
  gear (it always built a fresh folk figure, so a casting item could not join anything else). Old calls unchanged.
- `js/gear-body.js` `wearBody`: a garment over a bare-armed tunic (sleeveless, torn) or a yoke left that tunic's
  second cloth (a group clipped to the shoulders, three lines) drawn over the garment, and on the fat build the knot's
  three-line drop cut that group in two, so the figure's SVG did not parse and nothing was drawn (found by the random
  rolls: fat person, yoke or torn tunic, any garment). Those three lines now go with the tunic; the fat build's knot
  after them as before.
- No other gear module changed. The bow/sling/thrown splice is done in js/dresser-outfit.js from the module's own
  `rangedParts` (`rangedOnFolk` builds a fresh folk figure and slices from `#arm-l` to the end, which breaks once a
  dagger in the off hand has moved `#arm-l` before `#body`).
- js/dresser-outfit.js renames the second blade hold's body-shadow ids (`wpnShadow`, `wpnOut`, fixed names in
  gear-swords.js composeHeld), so a sword with an off-hand dagger keeps both shadows right.
- A casting item's `#arm-r-weapon` part gets `data-follow="arm-r"` in the Dresser only, so it swings with its fist
  in the attack test (see Limits).
- `tools/build-sw.py`: leaves `js/dresser*.js` and `css/dresser.css` out of the game's offline cache, like lab.js.

## Limits and what still looks off

- **A casting item does not swing with its arm in the game.** gear-casters puts the item in its own part
  (`#arm-r-weapon` / `#arm-l-weapon`), which js/parts.js poseFor does not pose (it poses `arm-r`, `arm-l` and a few
  named hero parts). The Dresser marks it `data-follow` so the test swing looks right; when casting items are wired
  into fights, the casters module (or poseFor) needs the same.
- A wrist or finger charm on a hand that holds a weapon is left off (a pair of bangles keeps the free hand's one):
  every weapon module draws its own fist in place of the folk fist, so it would go with it, and its lines inside the
  hand's group also tripped the weapon modules' splice (gear-swords composeHeld finds a hand's group by its first
  `</g>` line). A hand with a shield keeps them.
- Long beards and the robe cover a staff's head and a held tome (the casters module draws the item part under the
  body, as today's casters); the effect still shows where the head is.
- A sword with a dagger in the off hand: both holds are the Paladin's, mirrored, so the two blades cross under the chin
  (the designer did not want crossed blades on the Shade). The blades modules have no separate off-hand hold.
- Very big pieces (the fur mantle, the great helm, plate) hide most of a figure's hair and face from above; that is
  the gear modules' look, not the Dresser's.
- Shield "added fittings" stack on top of the grade's own (a grade already with a boss plus an added boss draws
  both); kept because the module allows it, but some mixes look busy.
- The share code uses the field order of this round's modules; a later change to a module's option lists can turn an
  old code's value into that field's default (it never fails to open).

## Checks

- `node --check` on every js file: clean.
- `node tools/dress25/check.mjs 3000` (no browser): every option of every field of every slot on seven people, every
  later field after each kind pick, every build in every tunic under every garment grade (with back, hands, hat and
  charms), every person option, and 3000 random rolls with kept slots: 22444 outfits, 0 failures, every SVG well
  formed, every share code reads back to the same outfit, no id used twice in any figure.
- `node tools/dress25/shots.mjs exercise` (headless Edge, 390x844 dpr 3): every tab, every chip of every row tapped
  (and every row each kind opens): 1161 taps, 0 console errors, 10 outfits kept in memory at the end.
- `node tools/dress25/shots.mjs rolls 300` (headless Edge, the attack pose playing): 300 random rolls, a different set
  of slots kept on each, every one drawn before the next: 0 console errors, 10 outfits in memory at the end, JS heap
  127 MB. (The first run found 12 outfits that never drew: the gear-body bug and the wrist-charm splice above.)
- Pictures (docs/clips/dress25/, git-ignored): outfit-1..8 (eight outfits at phone size, dpr 3: `node
  tools/dress25/shots.mjs outfits`, from tools/dress25/outfits.json), using-the-dresser.mp4 (33 s, the person, a
  hat, plate, a cape, a sword, a shield and its emblem, two schools, the attack, then four rolls with the sword kept:
  `node tools/dress25/shots.mjs film`).
- `node tools/preview-check.mjs`: clean. `node tools/battles.mjs`: 538 battles, 0 problems (8 ran out of time, as on
  main). No game code changed: js/gear-casters.js and js/gear-body.js are not loaded by the game yet.

## Deck

`tools/riffle/decks/r25-dress25.json` (topic builds, stack r25): one report card with the pictures, the film and the
page link. Not sent.
