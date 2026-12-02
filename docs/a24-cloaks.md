# Round 24, lane a24-cloaks: the back slot

The designer: "Get agents to make BUNCH OF ASSETS. Trying as hard to stay with the stuff we have now." This lane's pool
is the back slot of the planned unit creator (docs/creator22.md, docs/creator22b.md): cloaks, capes, mantles, shawls,
pelts, feathered cloaks, scarves, quivers, back scabbards, packs, banners, wings.

Nothing is wired into the game. New files only: `js/gear-cloaks.js`, `tools/a24-cloaks/`, this doc, the draft deck
`tools/riffle/decks/r24-a24-cloaks.json` (not sent). Boards (git-ignored): `docs/clips/a24-cloaks/<set>/<item>.png`,
one item per picture: the piece alone, large, on a neutral floor (a faint ghost of the person behind it for
placement); the plain base person wearing it, large; and at game size in four facings on a floor tone and a dark tone,
with the outline put back on (tools/bases19/lib.mjs). 215 pictures.

## The pool: 73 items in 11 families

| family | items | what makes each different from above |
|---|---|---|
| Capes (8) | rag cape, short cape, half-cape, cape, pointed cape, long cape, pinned war cape, royal cape | length, width and flare, hem cut (square, round, point), a one-shoulder drape, flaps pinned over the shoulder tops, an ermine shoulder cape with gold edge |
| Feathered (3) | feather-fringed cape, feather cloak, raven cloak | a fringe of long feathers past the hem; rows of feathers and a feathered edge; a feather collar over the shoulders and a pointed hem |
| Cloaks (7, hood down or up) | poncho, travel cloak, hooded cloak, deep cowl, ranger cloak, pilgrim cloak, high-collared cloak | cloth over the shoulders as well as behind; a hood lying on the back (round or pointed) or up over the head; a cowl that shades the face; leaf-cut (dagged) mantle; a second shoulder cape; a standing collar behind the head; a blanket with corners and tassels |
| Mantles (7) | capelet, dagged mantle, shawl, fur collar, mail mantle, scale mantle, stole | shoulders only: scalloped, leaf-cut, a triangle with fringe, a ring of fur lobes, ring-mail edge, scale edge, a band over both shoulders |
| Pelts (11, head up or down) | scrap pelt, sheepskin, plain hide, wolf, bear, lion, stag, boar, ram, dire wolf, fox stole | patchwork; curly fleece; stitched hide; beast heads worn as helms (ears, muzzle, fangs, mane, antlers, tusks, curled horns), forepaws or hooves hanging at the sides; a dire wolf with a spiky mane and bone clasps; a whole fox round the neck |
| Scarves (4) | knitted, long silk, tattered, face scarf | a wrap beside the head and tails trailing back (striped with fringe; two long pointed tails; ragged); pulled up over the mouth |
| Quivers (6) | arrow bundle, sack quiver, quiver, fine quiver, bolt case, javelin quiver | no tube, a tied cloth tube, the Archer's leather tube, a wider tooled one with metal caps and six arrows, a box of bolts, javelin heads out of the mouth |
| On the back (7) | short sword, longsword, greatsword, curved blade, twin swords, axe, round shield | sheath length and width, the hilt over the shoulder (crossguard, round guard with a wrapped grip), two hilts crossed, an axe head, a big disc |
| Packs (8) | bindle, sack, satchel, rucksack, pack with bedroll, adventurer's pack, firewood frame, back basket | a stick and bundle; a lumpy sack gripped over one shoulder; small flap bag; rucksack; a roll across the top; bigger with pan and lantern; a frame of logs; a wicker basket with herbs |
| Banners (5) | pennant, swallowtail, square banner, twin pennants, standard | flag shape, two poles, a crossbar banner with fringe; emblems on the cloth |
| Wings (7) | small, feathered, great, bat, bone, brass, fairy | span and how swept, feathers vs a skin between finger bones vs bare bones vs brass ribs with canvas vs two rounded pairs |

Plus the spec's axes, on any cloth piece (boards `condition`, `material`, `decor`, `touch`):
- **Condition** (5): clean, frayed (fine teeth), torn (tatters and deep cuts), patched (two stitched patches), burnt (a
  charred ragged edge with embers). Conditions bite into the hem, so they change the outline.
- **Material** (10): sackcloth, wool, linen, leather, fur, silk, velvet, mail, scale, feathers. Each is a hem (straight,
  folds, waves, fur tufts, ring edge, scale points, feather points), a surface (weave ticks, folds, stitching, fur
  strokes, rings, scales, feather rows) and a default colour.
- **Trim** (6): none, cloth band, gold edge, fur edge, tassels, feather fringe. **Band** (8): plain, dots, zigzag,
  chevrons, diamonds, crosses, stars, leaves. **Emblem** (12): sun, moon, star, cross, skull, tree, eye, crown,
  shell, wolf, flame (shows above the head on longer capes). **Clasp** (7): none, cord knot, toggle, ring brooch,
  jewelled brooch, skull, twin brooches. **Metal** (5): gold, silver, copper, iron, bone.
- **School touch** (9): none, embers, icicles, drips, sparks, leaves, shadow wisps, holy rays, poison drips: an effect
  along the hem, never a recolour (creator22b: "the element on the focus head and hems").
- **Colours**: c1, c2 are the player's (any piece); defaults per item. Colour never counts as a grade.

## Spec format

```js
import { dressSvg, backAloneSvg, backPieces, normalBack, backKey, parseBackKey, ITEMS } from './js/gear-cloaks.js';
dressSvg(folkSpec, { item: 'hooded-cloak', hood: 'up', material: 'wool', condition: 'torn', trim: 'band',
  pattern: 'zigzag', emblem: 'none', clasp: 'ring', touch: 'frost', metal: 'silver', c1: '#6B7A4E', c2: '#D8C9A2' });
// pelts: head: 'up' | 'down'. backKey(spec) -> 'item.material.condition.trim.pattern.emblem.clasp.touch.hood.head.metal.c1.c2'
```

`dressSvg` takes a js/folk.js person and splices the piece in, without changing folk.js:
- `#back` (data-pivot at the shoulders): cloth that lags behind turns like the heroes' capes (js/parts.js pose.back).
  A person's own hair tail stays in the same group, drawn over the cloth.
- `#back-gear` (no pivot): rigid things (quivers, sheaths, packs, banners) behind the body.
- `over`: shapes right after the tunic, under the head: what lies on the shoulders (cloak cloth, mantles, pelts, paws,
  straps, hilts, clasps). The head's shadow is cast on them.
- `top`: at the end of the body, over the head: hoods up, beast heads worn as helms, a face scarf.
Pieces fit all seven builds (a table of each build's shoulder width and depth; capes keep their hem inside the box).

## Lifted from today's art
- Capes: the Paladin's, Dame's and Old Guard's: a fan behind the shoulders (base y 96, flaring past the shoulders,
  scalloped hem with fold lines toward the neck), in #back with its pivot so it sways like theirs.
- Pelts: the Bearskin's tufted hide over the shoulders, his forepaws with three claws hanging at the sides, his bear
  head worn as a helm with the muzzle on the brow and fangs over the forehead.
- Quiver: the Archer's: slung across the back, mouth by the right shoulder, fletchings fanned out.
- Rendering: js/folk.js's (from tools/art-heroart/A2/lib.py): top-left-lit fill, darker right side, contact shadows,
  no outline in the file. Cloth pieces share one figure-wide paint so a drape, its shoulder cloth and its hood read as
  one moulded cloth.

## Open calls and my picks
- **Emblems face the viewer** (upright in the picture), not the wearer. Pick: viewer.
- **Hoods up and beast heads up are drawn by the back piece** (they belong to the cloak or pelt). The hats lane also
  has hoods; if a unit wears both a hat and a hood-up cloak, my pick: the hood wins and the hat is hidden.
- **Flags and quivers are drawn flat** (as if lying back), the way the Archer's quiver is, though from straight above
  a pole would be a dot. Pick: keep, it reads.
- **Wings sway with the cloth part**; quivers, packs, sheaths, banners are rigid.
- **Wool, linen, velvet and silk are close** in the same colour (folds, waves, a sheen); they mostly differ by default
  colour. Pick: leave as is; colour is the player's anyway, and the hem shapes are where materials really show
  (fur, mail, scale, feather, sack).

## Still looks off (said plainly)
- An afro pokes out of a hood up; a bun shows over a beast head (hair wider or taller than the hood/cap).
- Feather cloaks are busy up close (rows of feathers); fine at game size.
- The fur collar in its cream default sits close to the undyed sack tunic colour.
- Patched cloth: one patch is a darker shade of the cloth and reads weakly.
- Burnt and torn edges on a hooded cloak's shoulders only show at the back and sides (on purpose: the front was
  turning into a ring round the face).
- Scarf tails trail diagonally back; at game size they can read as a tail of hair.
- The ranger cloak (leaf-cut mantle over a leaf-cut drape) is the busiest outline in the pool.

## Tools
- `node tools/a24-cloaks/boards.mjs [set ...] [--only id,id]`: the pictures (batches of 24 per Edge page).
- `tools/a24-cloaks/sets.mjs`: what each board shows. `deck.mjs`: the draft deck. `sheet.mjs`: my own check sheets.
  `ref.mjs`: pictures of today's heroes with back gear, for reference.

## Checks
- `for f in js/*.js; do node --check $f || echo BAD $f; done`: nothing bad.
- js/gear-cloaks.js imports in headless Edge from the served worktree and builds a dressed figure that parses
  (parts back, body, arm-l, arm-r).
- Every one of the 73 items dresses and renders alone without errors.
