# Round 24, lane a24-polearms: polearms and spears

A pool of polearms for the unit creator (docs/creator22.md, docs/creator22b.md), built in code from a spec so any mix
works. Nothing is wired into the game. New files only:

- `js/gear-polearms.js`: the generator (36 families, 5 grades, 8 head materials, 6 shafts, 7 conditions, 10
  decorations, 8 school touches, a cloth colour).
- `tools/a24-polearms/`: `sets.mjs` (what the boards show), `boards.mjs` (the pictures), `deck.mjs` (the draft deck),
  `quick.mjs` / `heldbig.mjs` / `ref.mjs` (contact sheets for my own checking, never boards).
- `tools/riffle/decks/r24-a24-polearms.json`: the draft deck, 29 cards (a report, 6 weapon-map boards, 16 grade
  boards, then condition, decoration, school, material, shaft and finished-piece boards). Not sent.
- Pictures: `docs/clips/a24-polearms/<set>-<id>.png` (157, one item each: the polearm alone and large on a neutral
  floor, then the plain base person holding it close up and at game size in four facings on grass and a dark floor),
  and `thumbs/`. Rebuild: `node tools/a24-polearms/boards.mjs [set ...]`, then `node tools/a24-polearms/deck.mjs`.

## The pool

36 families, each with its own head outline, each with 1 to 5 grades. With materials, shafts, conditions,
decorations and schools on top, the combinations run very high; the boards show 157 of them.

| line on the weapon map | family (`id`) | grades | what makes it different |
|---|---|---|---|
| From the stick | Sharpened stick (`stick`) | Rough to Crude | The shaft whittled to a point (crude: the point fire-charred). Every spear starts here. |
| From the stick | Javelin (`javelin`) | Rough to Master | The Huntress's slim leaf on a short thin shaft, held near the middle. |
| From the stick | Pilum (`pilum`) | Plain to Fine | A long thin iron neck and a tiny point (fine: a lead weight on the shaft). |
| The spear line | Spear (`spear`) | Rough to Master | The Bulwark's kite head on a plain socket. |
| The spear line | Winged spear (`winged`) | Crude to Master | The Bulwark's own: the kite head over a bar of wings. |
| The spear line | Boar spear (`boar`) | Crude to Fine | A broad leaf and a lashed wooden peg across (then iron lugs). |
| The spear line | Pike (`pike`) | Crude to Master | Very long, a small narrow head, iron strips down the shaft. |
| The spear line | Partisan (`partisan`) | Plain to Master | A broad blade with two lobes at its foot. |
| The spear line | Ox-tongue spear (`oxtongue`) | Plain to Fine | One very wide, long, straight-sided blade. |
| The spear line | Ranseur (`ranseur`) | Plain to Fine | A spike with two side blades reaching forward. |
| The spear line | Corseque (`corseque`) | Plain to Fine | A blade with two bat wings swept back. |
| The spear line | Lance (`lance`) | Crude to Master | Thick at the hand, a cone guard over it, tapering to a small point (crude: a blunt tourney crown). |
| Forks, tridents, harpoons | Fishing spear (`gig`) | Rough to Fine | Thin barbed prongs bound round the shaft (2, 3, then 5 prongs). |
| Forks, tridents, harpoons | Hayfork (`hayfork`) | Rough to Crude | A forked branch, two wooden tines (crude: a third pegged in). |
| Forks, tridents, harpoons | Pitchfork (`pitchfork`) | Crude to Fine | The Haymaker's fork: a bar, three tines (two at crude, four at fine). |
| Forks, tridents, harpoons | Military fork (`milfork`) | Plain to Fine | Two long straight prongs and a side hook. |
| Forks, tridents, harpoons | Trident (`trident`) | Rough to Master | Three prongs off a bar: lashed sticks, plain, barbed, curved out, crowned. |
| Forks, tridents, harpoons | Harpoon (`harpoon`) | Rough to Master | The Harpooner's barbed head, the rope tied on (bone one-sided, then 1 or 2 barb pairs). |
| Forks, tridents, harpoons | Boat hook (`boathook`) | Crude to Plain | A spike and a hook curling back. |
| From the billhook | Billhook (`billhook`) | Crude to Plain | The hedger's hooked blade on a short staff. |
| From the billhook | War bill (`bill`) | Plain to Master | The billhook grown up: hook, top spike, back spike. |
| From the billhook | Guisarme (`guisarme`) | Plain to Fine | A long curved blade, a thorn hooking back. |
| From the billhook | Voulge (`voulge`) | Crude to Plain | A cleaver blade tied to the pole at two rings. |
| Spear to halberd to axe | Bearded spear (`bearded`) | Plain to Fine | Halfway: a spear head with an axe's beard. |
| Spear to halberd to axe | Halberd (`halberd`) | Crude to Master | Spike on top, axe blade one side, fluke the other (cleaver, two horns, concave, crescent). |
| Spear to halberd to axe | Poleaxe (`poleaxe`) | Fine to Master | A short axe, a toothed hammer, a spike (master: a rondel disc). |
| Spear to halberd to axe | Bardiche (`bardiche`) | Plain to Fine | A long crescent blade fixed low and high. |
| Spear to halberd to axe | Lochaber axe (`lochaber`) | Plain | A tall cleaver with a hook at its top. |
| Spear to halberd to axe | Long axe (`longaxe`) | Plain to Fine | The axe end of the line: a broad head, no spike. |
| From the scythe | Farm scythe (`scythe`) | Crude to Plain | The Granny's: a long crescent out to the side, nibs on the snath. |
| From the scythe | War scythe (`warscythe`) | Crude to Fine | The scythe blade turned to point forward. |
| From the scythe | Fauchard (`fauchard`) | Plain to Fine | A sickle's curve on a pole, a thorn behind. |
| From the scythe | Glaive (`glaive`) | Crude to Master | A single-edged blade, a spur on its back. |
| From the scythe | Naginata (`naginata`) | Plain to Master | A slender curved blade over a round guard, black shaft. |
| From the scythe | Crescent blade (`guandao`) | Fine | A broad curved blade, a notched back, a curl, a dragon-mouth collar. |
| Toward the hammers | Lucerne hammer (`lucerne`) | Plain to Fine | Spike, three-toothed hammer, curved fluke. |

**The in-between shapes** (`MAP_PATHS`, one board each): spear, bearded spear, halberd, bardiche, long axe (the
designer's "spear to halberd to axe"); billhook, war bill, guisarme, halberd, poleaxe, Lucerne hammer; hayfork,
pitchfork, military fork, trident, harpoon, boat hook; stick, javelin, spear, winged spear, pike, lance; spear, boar
spear, partisan, ox-tongue, ranseur, corseque; farm scythe, war scythe, fauchard, glaive, naginata, crescent blade.

**Grades** (a shape each step, never a colour): Rough = head lashed on with cord, a knobbly stick for a shaft with a
twig stub; Crude = a thick plain socket and a blunt, plain head; Plain = the true head, a clean socket and a collar
ring; Fine = langets (iron strips down the shaft), a butt cap, a longer head; Master = a new head outline (flukes,
curls, a crescent, more barbs), a flared collar with a stone, a butt spike. Families also change their own head per
grade (see the table).

**Condition** (all shapes): chipped (bites out of the edges and the point, a mask so the outline follows), bent (the
head turned 24 degrees about its base), cracked (a crack and a splinter standing out), mended (the crack bound with
cord), snapped (the head cut on a jagged line), broken (the shaft ends in splinters just behind the fist).

**Decoration**: pennant, banner (on its own crossbar, swallow-tailed), tassel (horsehair round the socket), ribbons,
feathers, metal bands, leather grip, engraved (gold-filled scrolls inside the edges, clipped to the head: close up
only), pierced (holes in the blade: reads small), charms. Cloth trails back along the shaft as it would when running
forward; its colour is `cloth` (the player's pick).

**School touches** (effects off the head's points and edges; the head keeps its metal): water (drips, a run of water
down the shaft), fire (flames licking back, embers), frost (ice shards on edges and points, flakes), storm (sparks
jumping between prongs and along the head), radiant (a ring of light round the socket, sparkles), shadow (dark wisps,
motes), poison (green drips, bubbles), nature (a vine wound up the shaft, leaves, a flower).

**Materials**: fire-hardened wood, flint (knapped marks), bone (ridges), obsidian (glassy facets), bronze, iron,
steel, gilded. **Shafts**: ash, dark oak, birch (bark marks), bamboo (raised nodes), black lacquer, iron.

## The spec

```js
import { polearmParts, polearmSvg, heldSvg, normalSpec, polearmKey, describe } from './js/gear-polearms.js';
const spec = { family: 'trident', grade: 3, material: 'steel', shaft: 'ash', condition: 'whole',
               deco: ['bands'], school: 'water', cloth: 'blue' };   // every field optional; normalSpec fills it in
polearmSvg(spec);                 // the weapon alone, laid corner to corner in a 220 box (no outline)
heldSvg(folkSvg(folkSpec), spec); // a plain person holding it: #arm-r (weapon + right fist) before #body
polearmParts(spec, T, { fist });  // { defs, svg } in any frame T: shaft along +y, the head's base at y = 0,
                                  // the grip at y = -FAMILIES[family].grip (for the dresser later)
polearmKey(spec);                 // 'trident.3.steel.ash.whole.bands.water.blue'
```

Unknown values fall back (a grade is clamped to the family's range; the material defaults by grade: flint or bone at
Rough, iron, steel from Fine). Ids inside the weapon are prefixed (`pw`, `pa`) so it drops into any figure's file.
Every folk body works (the fist is sized from the figure's own fist, the body's scale kept on #arm-r).

## Lifted from today's art

- The Bulwark: the kite head (its `bHead` points), the bar of wings under it (the winged spear), the fist wrapped
  round the shaft with its knuckle bumps (`fistR`, used for every held polearm), and the hold: the shaft behind the
  shoulder, held low, bare shaft between fist and head, the fist at the body's edge.
- The Harpooner: the barbed arrowhead (17 wide, barbs back at 8, tip at 40) and the cream rope tie on the shaft.
- The Huntress: the slim javelin leaf and the thin shaft held near its middle.
- The Haymaker: the fork's bar and three tines, outer ones curved; held aimed forward and in toward the middle (the
  round 19 note "aimed more forwards and centred": every polearm is turned 9 degrees inward).
- The Granny: the scythe's long sideways crescent and the nibs on the snath.
- The look: js/folk.js's paints (a top-left-lit fill, a darker right side, a contact shadow on what is under), the
  light streak down a metal blade from the heroes' spear heads, no outline in the file.

## Open calls (my pick)

1. **One hand or two.** Every polearm is held in the right fist alone, as all of today's spear heroes do (the left
   fist stays free for a shield or a torch). The Granny holds her scythe with both hands. Pick: one hand for now; a
   two-handed pose for the heavy ones (halberd, bardiche, pike, scythe) is a dresser job, since #arm-l would have to
   follow the shaft when it swings.
2. **Length in the 220 box.** Heads stay inside the box when held (the tip reaches about y 210), so the long ones
   (pike, lance) show their length behind the shoulder, not in front. Pick: keep it; a pike reaching far out in front
   would need that unit's box grown.
3. **Engraving is a close-up thing.** Gold scrolls do not read at game size; pierced holes do. Pick: keep both,
   engraving for the shop and close views.
4. **Materials and shafts are mostly colour.** They are their own pick beside the grade, never a grade step. Flint,
   bone and obsidian carry surface marks so they differ close up.

## What still looks off

- At game size a school touch reads as a coloured fleck round the head more than as drips or flames; it is clear
  close up. A bigger touch would hide the head.
- The lance is short and funnel-like from above (the cone guard is its tell); it reads, but it is the weakest.
- The board outline (tools/bases19/lib.mjs, an SVG morphology filter) is jaggy on thin points at the large size; the
  game's own outline (js/parts.js) is smooth.
- A chipped point loses its tip (the bite takes it), so it reads as blunted as well as chipped.
- At game size several heads of one line (spear, winged spear, boar spear; glaive and fauchard) are close; they part
  clearly at the close view and side by side in a fight they read as "a spear" and "a blade on a pole".
