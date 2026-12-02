# Round 24, lane a24-blunt: blunt weapons

The designer: "Get agents to make BUNCH OF ASSETS. Trying as hard to stay with the stuff we have now." The base
weapons note (round 23 log): "stick, wooden club ... with material levels and variations".

Nothing is wired into the game (no unit creator yet). New files only:

- `js/gear-blunt.js`: the generator. No DOM; the same code runs in node (boards) and in the browser.
- `tools/a24-blunt/`: `items.mjs` (the 119 boards), `boards.mjs` (one picture per item), `review.mjs` (contact sheets
  for checking, not a deliverable), `deck.mjs` (the draft Riffle deck), `edgecheck.mjs` (imports the module in
  headless Edge), `ref.mjs` (renders today's heroes for reference).
- Pictures: `docs/clips/a24-blunt/<id>.png` (git-ignored). Draft deck: `tools/riffle/decks/r24-a24-blunt.json` (not sent).

## The spec

```js
import { bluntSvg, bluntHeld, bluntParts } from './js/gear-blunt.js';
import { folkSvg } from './js/folk.js';
const spec = { family: 'club', grade: 3, material: 'iron', haft: 'oak', condition: 'cracked', decor: ['studs', 'wrap'], touch: 'fire' };
bluntSvg(spec);                  // the weapon alone, large, as a 220-box SVG (no outline: the game adds it)
bluntHeld(folkSvg(person), spec); // a plain person holding it: same layout as a hero file (#body, #arm-l, #arm-r with data-pivot)
bluntParts(spec, angle);         // the pieces in the weapon's own frame (fist at 0,0, head along +y), for other holders
```

| field | values | what it does |
|---|---|---|
| family | stick, cudgel, club, spiked, bone, mace, star, flail, hammer, pick, maul, staff, greatclub, pin, pan, tenderizer | how it is held and its ladder |
| grade | 0 .. n-1 | the step on the family's ladder; every step is a new outline seen from above |
| material | crude (rough wood), wood, oak, bone, stone, bronze, iron, steel, black (black iron), gold | the head. On wooden families (stick, cudgel, club, staff, pin) the wood kinds colour the piece and the others are fittings: a metal sheath with rivets, a lashed knapped stone, bone teeth set in and lashed. A stone ball head is a chipped lump, a bone one a knuckle of lobes, a stone hammer a rough slab, and both get lashed on |
| haft | any wood | the handle |
| condition | sound, cracked, chipped, dented, splintered, bent | cut out of the outline (bites, dents, a split end) or a kinked haft, so it reads at game size; a metal head can't splinter, so its haft splits below it |
| decor | studs, bands, engraving, wrap, gem (any mix) | studs and bands as on Bearskin's club; a leather wrap with a loose end; a set stone |
| touch | none, fire, holy, storm, earth, frost | an effect on the head, never a recolour: flames and embers, a lit rim and sparkles, crackling bolts, a crust of rock and grit, ice shards and rime. In a `<g class="fx" data-fx="...">` so the game can give it the soft effect outline (round 23 ruling) and animate it; its glow sits in `.glow` and takes no outline |

Unknown names fall back to the family's own (`bluntNormal`). `bluntKey(spec)` is a short string; `bluntName(spec)` the
plain name ("Cracked iron war club with studs, fire touch"); `bluntCatalogue()` lists every family step.

How it draws (lifted from today's art): the heroes' rendering as in `js/folk.js` (a soft fill lit from the top left,
a darker side, contact shadows, no outline in the file). The light and the shadows are worked out for the angle the
weapon is drawn at, so the lit side is always the screen's top left. One-handers sit in the right fist drawn before
`#body`, so the haft runs under the shoulder and only the fist and the head show (the round 3 weapon rule), with the
body's shadow on the weapon; the fist is the heroes' fist round a grip (Tower, Bearskin). Two-handers sit in both fists
in front, over the chin, like the Old Guard's greatsword, the weapon's shadow on the body, `#arm-l` left empty.

## The pool: 16 families, 54 shapes

| family | steps (each a new shape) | lifted from |
|---|---|---|
| Stick | twig (crooked, a shoot with a leaf) · stick (knots, trimmed stub) · knotted stick (lumpy all along) · knobstick (round burl end) · shillelagh (heavy lumpy root knob) | the designer's base weapon |
| Cudgel | log stub (sawn, flat end) · cudgel (tapers to a heavy end) · bulb cudgel (carved neck, bulb) · leaded cudgel (riveted metal cap) | |
| Club | tree branch (stubs, forked end) · hewn club (flat chopped facets) · club · war club (big bulb, carved collar, grip knob) · great knotted club (round knurls) | Bearskin's club is step 3 |
| Spiked club | nail club (a few bent nails) · spiked club (rows of spikes and a tip spike) · war spiked club (long spikes, iron band) | Bearskin's round 4 spiked club |
| Bone club | thighbone (knobbed both ends) · ogre bone (lashed fangs) | |
| Mace | knobkerrie (one wooden piece) · ball mace · knobbed mace (seven round knobs) · flanged mace · winged mace (six swept flanges, crown knob, langets) | Tower's mace is step 4 |
| Morning star | spiked bat (nailed wooden ball) · morning star (eight cones) · great morning star (ten cones, four-sided top spike, langets) | Berserker's spike style |
| Flail | grain flail (handle and swingle, leather hinge) · flail (smooth ball) · spiked flail · twin flail · triple flail (a disc, three chains) | Berserker's flail is step 3 |
| Hammer | mallet (wooden barrel) · smith's hammer (face and wedge peen) · war hammer (long block) · bearded war hammer (flared face, beak) · lucerne hammer (three prongs, long beak, top spike) | Griffon's (3) and Warhelm's (4) |
| War pick | miner's pick (curved double point) · war pick (straight beak, small face) · crow's beak (hooked beak, toothed face, top spike) | |
| Maul (two hands) | sledgehammer · maul (barrel, two bands) · great hammer (flared double faces, top spike) | |
| Staff (two hands) | pole · quarterstaff (ferrules) · war staff (iron-capped knobbed ends) | |
| Great club (two hands) | tree trunk (root knobs) · ogre club (bands, big spikes) | |
| Rolling pin | rolling pin · handled rolling pin | Chef |
| Frying pan | skillet · frying pan · cast pan (spouts, helper loop, thick rim) | the Chef's pan is step 2 |
| Meat mallet | meat mallet (toothed faces) | Chef |

Every family takes every material, condition, decoration and touch: 54 shapes x 10 materials x 6 conditions x 32 trims
x 6 touches. The boards show 119 of them: every step (54), material levels (28: stick and club as you asked, plus
mace, hammer, pan, pin), wear (10), trim (10), touches (10), five stacked mixes, and one club and one maul on all seven
builds. Every board shows the weapon alone, large, then held by the plain person close, at the phone's 3x game size
and at 1x.

Checks: `node --check` on every `js/*.js`; `tools/a24-blunt/edgecheck.mjs` builds 324 combinations in headless Edge
(every step x fire/none x sound/bent/dented, with studs and wrap): all parse, `#arm-r` and `#body` present, no console errors.

## Open calls, and my pick

1. **Material on a wooden weapon: a fitting or a recolour?** My first pass recoloured the whole stick grey for "stone",
   which is a recolour. Picked: wooden families stay wood and the material is what is fitted to them (a stone lashed
   on, bone teeth, a metal sheath with a rim and rivets). Maces and hammers change their head, and stone and bone
   heads change shape (a knapped lump, a knuckle of lobes, a chipped slab), lashed instead of collared.
2. **Metal levels (bronze, iron, steel, gold) are mostly colour.** On a sheath, cap or head, the four metals differ in
   colour and shine only. You asked for material levels ("crude wood, wood, stone, copper, iron"), so I kept them as
   the material axis; the grade ladder is where shape changes. Say if a metal step should also change a shape.
3. **Holy touch.** A ring round the head read as a magnifying glass; picked a lit gold rim along the head's own edge,
   with sparkles and a soft glow.
4. **Embers and motes stay round the head**, not drifting up the screen: from above, rising doesn't move up the
   screen, and drifting embers landed on the face like freckles.
5. **Long one-handers turn further across the body.** The hold is 44 degrees as Tower's and Bearskin's; a weapon whose
   head would leave the 220 box (long sticks, the branch, the knotted club, flails) turns just enough to stay inside,
   up to 54 degrees. The twig and the tree branch default to rough wood.
6. **Two-handers are held across the body** (pointing down and left, both fists over the chin) so big heads stay
   inside the 220 box; the rear of the haft is cut short in the hand, as one-handers' butts are, so no pommel sits on
   the cheek. The alone view shows the full length.

## What still looks off

- At 1x (44 pt) the thin family (twig, stick, the pole) reads as a line with a knob; the stick's metal ferrule barely
  shows at game size. The heads read; the small fittings only at 3x and close.
- Dents on round, dark heads (morning star, pan) are faint: the bites are there, the dimples get lost on the dark floor.
- The bent condition on short maces is a modest kink; on sticks and clubs it is clear.
- The fx are drawn on top of the figure in the boards; in the game the one-hander's arm group is drawn under the body,
  so whatever part of an effect is behind the face would be hidden unless the game draws `.fx` in its effects layer.
- The bone-teeth fitting on a thin stick is odd (teeth on a twig); on clubs it reads well.
- A metal head's splintered haft shows its slivers as a pale burst that can read as a hit flash; the splintered
  wooden war club can read a little like a broom head.
- Bone teeth on a club read close to the spiked club (pale spikes instead of iron); it is a fitting, not a new step.
