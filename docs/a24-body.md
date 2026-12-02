# Round 24, lane a24-body: body gear

The body slot of the planned unit creator (docs/creator22.md, creator22b.md): tunics, shirts, vests, aprons, coats,
robes, dresses, padded coats, leather, hide and fur, mail, scale, lamellar, brigandine, plate, samurai armour, the
gladiator's harness, with pauldrons, collars, belts and sashes, and cuffs as parts any of them can take. Nothing is wired
into the game.

- Generator: `js/gear-body.js` (new file; folk.js untouched).
- Boards: `docs/clips/a24-body/<family>/<id>.png`, 117 pictures, one item each: the piece alone on a neutral floor,
  worn by the plain base person large, and worn at game size in four facings on two floors (game outline on).
- Tools: `tools/a24-body/` (items.mjs: the pool as specs; boards.mjs; deck.mjs; check.mjs: imports the module in
  headless Edge and builds 1072 figures, no errors; peek/review/study: my own look sheets).
- Draft deck (not sent): `tools/riffle/decks/r24-a24-body.json`, stack r24-assets: a report card and 11 board cards.

## How it is built

Seen from above the head hides the chest, so a coat is two shoulder lobes beside the head, plus what stands out past
the head. So every grade step changes something that shows: bulk, edge, a collar, a hem, plates on the shoulders,
cuffs on the wrists. Colour is the player's (col, col2, metal), never a grade.

A garment is layers, drawn into folk.js's figure in place of its tunic, all before the head:

| layer | what it is | kinds |
|---|---|---|
| shell | the coat on the torso: the body's own shoulder outline grown by `bulk`, its edge cut, its surface marked by material | edges: smooth, lumpy, scallop (quilt puffs, scales), teeth (mail), ragged, tufts (fur). Surfaces: weave, linen, quilt, leather, hide, fur, mail, scale, lamellar, rivets, plate. `vest`/`inset` leave the shoulder tips to the layer under it |
| under | what shows under a vest or a breastplate | any shell |
| hem | a skirt seen past the body front and back | robe, gown, skirt, hauberk (mail), bib (apron) |
| collar | a ring round the neck, its rim showing round the head | band, stand, gorget, mail, fur, ruff, cowl (hood down), wizard (fan), samurai (neck guard) |
| tabard | a cloth over armour, front and back | |
| pauldrons | on the shoulder tips (the Paladin's 54 x 60 plates as the base) | cap, round, square, lames, flared, spiked, mismatch, sode, manica, fur, bone, scale, dragon, paws, epaulette, mantle, puff |
| straps | over the shoulders, or what hangs off a belt | sash, baldric, bandolier, xstraps, apron, stole, harness, laces, thong, buckles, belt, rope, pouch |
| cuffs | the sleeve ends: a band on the back of the fist (like the Monk's wraps), a bell sleeve behind it | band, rolled, turned, padded, wrap, bracer, mail, vambrace, lace, bell |

Conditions (any piece): new, worn (rubbed shoulders), torn (bites out of the edge, slashes), patched (folk.js's
patches), dented (dents, a pushed-in plate edge), rusted (soft rust at the edges, no speckle), burnt (charred ragged
edge, scorches, embers). Decoration: trim, rivets, studs, emblem (a badge on each shoulder plate), embroidery.

The coat follows the build: it is grown from that body's shoulder outline (average, skinny, fat, brutish, feminine,
old, young), plates are sized to it and kept inside the picture. On the fat build a belt shows across the belly.
The garment's silhouette takes the old tunic's place in the figure, so the head's, hair's and fists' contact shadows
fall on it.

### Spec

```js
import { dressedSvg, bodyAloneSvg, BODY_ITEMS, KINDS } from './js/gear-body.js';
dressedSvg({ body: 'brute', skin: 'tan', hair: 'crop' },          // the person: any folk.js spec
           { kind: 'plate', grade: 2,                               // a kind and its grade (KINDS[kind].grades)
             cond: 'rusted', deco: ['emblem', 'trim'],              // condition, decoration
             col: '#7188A6', col2: '#C63B45', metal: 'black',       // colours: cloth/leather, second, metal
             pauldrons: { type: 'spiked', n: 2 },                   // any layer overridden or added...
             straps: [{ type: 'bandolier' }], cuffs: { type: 'bell' } });
```
Any layer can be given outright (`shell`, `under`, `hem`, `collar`, `pauldrons`, `cuffs`; `null` removes it; `straps`
adds; `noStraps` clears). `BODY_ITEMS` lists every kind's grades as specs. `bodyAloneSvg(spec, build)` draws the piece
without the person.

## The pool

27 kinds in 67 grades, 16 pauldron types (plus the crude square plate), 9 collars, 13 straps and belts, 10 cuffs, 7 conditions, 5 decorations.
The boards show 117 of the combinations.

| family | item | what makes it different from above |
|---|---|---|
| Tunics | Sack tunic | the peasant's start, lifted from folk.js: rough weave, lumpy edge |
| | Patched / torn sack | sewn-on patches; bites out of both shoulder edges |
| | Linen tunic, neat collar | smooth, a shoulder seam; then a collar ring round the neck |
| | Belted tunic, pouch | a flared skirt below the belt front and back; a pouch hangs out past the side |
| | Shirt, rolled sleeves | plain cuffs; thick rolled cuffs |
| | Cloth / leather / fur-lined vest | the shirt's sleeves show at the shoulder tips; leather; a fur collar |
| | Long coat, officer's coat | standing collar, long skirt, turned-back cuffs; gold fringed epaulettes and trim |
| | Work apron, smith's apron | straps over the shoulders, the bib and pocket under the chin; heavy leather |
| Robes | Plain robe, with cowl | long round hem, bell sleeves, rope belt; the hood worn down round the head |
| | Monk robe, with sash | one shoulder bare, hand wraps (the Monk's); the maroon sash |
| | Priest, stole, high priest | cream, collar; a stole with ends hanging in front; a short trimmed mantle, gold collar |
| | Wizard, high collar, archmage | starred cloth; a stiff fan collar behind the head; taller, huge trimmed sleeves |
| | Cultist, hooded | ragged edges, hem and sleeves; a lined cowl |
| | Dress, with apron, gown | puffed shoulders, long skirt; apron straps; wide folded skirt, ruff, lace cuffs |
| Padded | Quilted vest, padded coat, gambeson | each bulkier, the edge puffing more between stitches; padded cuffs; a standing collar |
| Leather | Jerkin, leather armour, boiled leather | stitched edge, laces; hard shoulder caps, bracers; two-plate shoulders, leather gorget |
| | Studded jerkin, studded armour | rows of studs; big studded caps |
| Hide | Hide wrap, hide armour, hide and bone | pieced, ragged; a fur collar; bone plates and tusks |
| | Fur vest, fur mantle, great pelt | fur over a shirt; thicker and wider; the bear's paws over the shoulders |
| Metal | Mail shirt, with collar, hauberk | toothed edge over padding; mail collar; a mail skirt and cuffs |
| | Scale shirt, scale armour, dragon scale | scalloped bronze; scaled round plates; big green scales, horn spikes, gold gorget |
| | Lamellar vest, lamellar armour | rows of small plates, laced; two-row plate stacks |
| | Brigandine, with pauldrons | riveted cloth, standing collar; small iron plates |
| Plate | Breastplate, with gorget | steel over a padded coat, buckled straps; a steel neck ring |
| | Crude, knight, fine, legendary | the plan's knight line: one round plate and one crooked square one; the Paladin's matched plates and vambraces; three-plate shoulders and gorget; flared ridged gold-edged plates, high gorget, flared cuffs |
| | Tabard over mail / plate | a cloth over the armour, a stripe down the front |
| East | Foot soldier's, samurai, general | the Samurai's laced plate stacks, 2 / 3 / 4 rows, the last flaring and gold edged; a neck guard |
| | Harness, with manica, champion | bare shoulders, chest strap and ring; plated arm on one side; bronze, a raised shoulder plate |

## Lifted from today's art

- The plain person and the sack tunic (folk.js: weave ticks, patches, the rope), its body outlines and the renderer
  (soft top-left fill, darker right side, contact shadows; no outline in the file).
- The Paladin's round shoulder plates (size and place: 54 x 60, standing ~10 past the shoulder tip) as the base of all
  pauldrons; the Old Guard's bigger plates for the lames.
- The Samurai's laced plate stacks (sode) and orange lacing; the Valkyrie's rows of scales; the Monk's sash over the
  left shoulder and white hand wraps; the Bearskin's spiky fur edge; folk.js's bangles for where a cuff sits.

## Open calls and my picks

1. Cuffs on the fists (bands like the Monk's wraps, bell sleeves behind the fist). Pick: yes, they are the only place a
   sleeve shows, and the robes and plate need them to read. Nothing is drawn as an arm.
2. Robes show a long round hem past the body. It makes a robed figure rounder and bigger at game size. Pick: keep (the
   plan's "robe (long round hem)"); the cultist and necromancer heroes are already that size.
3. Collars are rings centred under the head; on the narrow builds a big gorget shows a thin rim above the head. Pick:
   keep, it is the only sign of a collar from above.
4. Belts: only the fat build shows one across the belly; on others a belt shows by its knot or a pouch at the hip.

## What still looks off

- Sack tunic, linen tunic and shirt look alike at game size apart from the cuffs (texture only). The real early steps
  are the collar, the skirt and pouch, the vest, the cuffs.
- Fur edges are spiky like the Bearskin's; the fur mantle and great pelt are close at game size apart from the paws.
- Samurai general's four rows read as a stack of bars; scale shirt and scale armour are close.
- Wizard fan collar and lamellar lacing are drawn as straight-segment outlines; a smoother pass would help.
- Drawn alone, a few pieces show parts the head always hides (the wizard collar's lining, the monk's bare shoulder).
