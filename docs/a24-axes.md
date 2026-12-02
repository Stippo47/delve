# Axes (round 24, lane a24-axes)

The designer: "Get agents to make BUNCH OF ASSETS. Trying as hard to stay with the stuff we have now. A bunch of
different swords in different materials and qualities. Fire sword. Broken sword. Chipped. More interesting engraved
swords, and so on." This lane: axes. Nothing is wired into the game (no unit creator yet).

## What there is

- **`js/gear-axes.js`**: one generator. `axeSvg(spec)` draws one axe alone (a 220 box, the heroes' layout, no outline
  in the file); `wieldAxe(figureSvg, spec)` puts it in the right fist of any figure laid out like a hero's file
  (`folkSvg` people, or a hero file with `#body` / `#arm-l` / `#arm-r`). Any mix of the spec works.
- **18 families x 5 grades x 12 materials x 5 conditions x 7 decorations x 8 school touches (with none)**; conditions
  and decorations mix freely. 71 named items in the pool below, each drawn from its spec; the boards also show every
  axis of variation on one axe.
- Pictures: `docs/clips/a24-axes/<id>.png` (107, one item each: the axe alone and large; the plain person holding
  it; the same at game size four ways round, on grass and on dark). Made by `node tools/a24-axes/boards.mjs`.
- Draft deck (not sent): `tools/riffle/decks/r24-a24-axes.json` (topic art, stack r24-assets): a report card, one
  board per family (15) and one per axis (grade, material, condition, decoration, school). Made by
  `node tools/a24-axes/deck.mjs` from `tools/a24-axes/pool.mjs`.

## The spec

```js
{ family: 'bearded',        // hatchet woodaxe handaxe stoneaxe throwing tomahawk cleaver bearded battle double hooked
                            // crescent warpick iceaxe pickaxe dane great executioner
  grade: 'fine',            // crude plain good fine legendary
  material: 'steel',        // wood stone flint obsidian bone copper bronze iron steel blackiron silver gold
  condition: ['chipped'],   // any of: chipped notched rusted cracked broken
  decor: ['runed'],         // any of: engraved runed inlaid wrapped studded spiked feathers
  school: 'frost',          // none fire frost lightning blood shadow poison holy
  haft: 'auto',             // or stick ash oak dark ebony bone iron
  seed: 1 }                 // varies the lumps, chips, rust and flames
```
`normalAxe(spec)` fills it in (a family's own material and decoration when none is given: the hand axe is flint, the
stone axe stone, the tomahawk has feathers); `axeName(spec)` reads it out ("Chipped fine steel bearded axe, runed,
frost touch"); `axeKey(spec)` is a short key for caching a picture.

## The rules it follows

- **Seen from above, lying in the fist**, the heroes' way: the grip at the fist, the haft forward, the blade on the
  inner side (the Werewolf's hatchet). The axe is its own part, `arm-r-axe`, drawn before `#body` so the haft runs
  under the shoulder (the r12 Warhelm and Bearskin rule; `render.js`'s `WEAPON_PART` already looks for `arm-r-axe`,
  so a thrown axe would be drawn as the one held). The fist is turned to the haft. The body's contact shadow falls on
  the axe where it comes out from under the shoulder.
- **Two-handers** (great, Dane, executioner's, pickaxe) are held across the front, the Digger's hold mirrored: the
  right fist at the shoulder's edge, the haft running down and across, the left fist moved onto the haft just behind
  the head (it overlaps the chin a little: open call 2), the blade turned out and forward. The maker tries a few angles and slides the haft through the fist so
  the axe stays inside the box with its head as far out from the body as it can be.
- **One moulded head**: blade, beard, back spike, poll, top spike and hole are one outline, not stacked pieces; the
  socket collar, straps and cord sit on it with contact shadows.
- **A grade step changes a shape**, never only a colour: crude (lumpy outline, smaller, tied with cord to a bent stick
  with a knot), plain (clean head, a socket), good (horns reach further; iron straps down the haft; a capped foot),
  fine (sweeping horns; the back grows a spike, or a two-sided head a top spike; a leather grip), legendary (long
  pointed horns; a hole through the blade; spikes on top and at the foot; bands up the haft; a set stone).
- **A material is how it was made**, not only its colour: wood (grain, a rounded edge: a practice axe), stone (ground
  smooth, a polished edge), flint and obsidian (knapped: flake scars along the edge, big facets; obsidian glints),
  bone (pores, a groove), copper and bronze (cast: a raised midrib), iron (dull), steel (a bright ground bevel: the
  heroes' steel), black iron (hammer flats), silver and gold (a sheen streak). Stone, flint, obsidian, bone and wood
  heads are always tied on with cord, and get cord where a metal head gets iron fittings.
- **Condition**: chipped (two or three bites), notched (a row of nicks), rusted (rust eats in from the edge; bronze
  and copper go green, silver dark, gold dirty, stone grows lichen, bone stains, wood rots), cracked (a split haft
  bound with twine; a stone or glass head cracks instead), broken (half the blade snapped off along a jagged line).
- **School touches are effects on the head, never a recolour**: fire (a hot edge, flame tongues leaning one way,
  embers), frost (rime and ice shards off the edge, snow flecks), lightning (sparks arcing off the edge), blood (a
  wet edge smeared onto the cheek, drops), shadow (smoke trailing off, a dark haze behind), poison (ooze sagging into
  drops, bubbles), holy (a soft glow behind, a bright edge, little stars). The effect is its own layer (`class="fx"`)
  with the game's soft effect outline (a darker shade of its own colours, as since 0.67.0); a glow sits behind the
  whole axe.

## What I lifted from today's art

| from | what |
|---|---|
| `art/heroes/werewolf.svg` | the hatchet: head size and shape (horns 12 and 10 past a 16-tall socket, edge 30 out), the haft (4.5 half-width, 13 behind the grip), held at the fist turned a little, the blade on the inner side, the steel colours |
| `art/enemies/bandit-axe.svg` | the bearded axe: the long beard horn toward the hand, the 30-tall socket collar, the haft's grain line |
| `art/enemies/brute.svg` | the battle axe: broad crescent, the triangular back spike |
| `art/enemies/orc.svg` | the cleaver: a broad flat blade on a short handle |
| `art/heroes/digger.svg` | the two-hand hold: a long haft running under the body from behind a shoulder, the blade out in front |
| `art/heroes/r12/*.svg`, `js/render.js` | the weapon as its own part (`arm-r-axe`), drawn before the body |
| `js/folk.js` | the drawing kit (soft top-left fills, the darker right side, contact shadows), the plain person, the fist |

## The pool (71 named axes)

| family | item | what makes it different | spec |
|---|---|---|---|
| Hatchets | Crude hatchet | Lumpy head tied to a bent stick. | `{family:hatchet,grade:crude,material:iron}` |
| Hatchets | Hatchet | The Werewolf's hatchet, as today. | `{family:hatchet}` |
| Hatchets | Good hatchet | Longer horns, straps down the haft, a capped foot. | `{family:hatchet,grade:good}` |
| Hatchets | Fine bronze hatchet | Cast bronze with a raised rib; a back spike. | `{family:hatchet,grade:fine,material:bronze}` |
| Hatchets | Old rusty hatchet | Rust eating in from a chipped edge. | `{family:hatchet,material:iron,condition:[rusted,chipped]}` |
| Wood axes | Crude wood axe | A rough wedge tied on. | `{family:woodaxe,grade:crude,material:iron}` |
| Wood axes | Wood axe | Narrow wedge, heavy square back. | `{family:woodaxe,material:iron}` |
| Wood axes | Worn wood axe | Years of use: a nicked edge, a wrapped haft. | `{family:woodaxe,grade:good,material:iron,condition:[notched],decor:[wrapped]}` |
| Wood axes | Fine wood axe | Sharper horns, the back drawn out to a spike. | `{family:woodaxe,grade:fine}` |
| Stone axes | Rough hand axe | A chunk of stone, no haft. | `{family:handaxe,grade:crude,material:stone}` |
| Stone axes | Flint hand axe | Knapped flint, flake scars round the point. | `{family:handaxe}` |
| Stone axes | Obsidian hand axe | Black glass, a wrapped grip. | `{family:handaxe,grade:fine,material:obsidian,decor:[wrapped]}` |
| Stone axes | Crude stone axe | A stone pushed through a bent club. | `{family:stoneaxe,grade:crude}` |
| Stone axes | Stone axe | Ground stone through a thick haft, tied twice. | `{family:stoneaxe}` |
| Stone axes | Flint axe with feathers | Knapped flint, feathers under the head. | `{family:stoneaxe,grade:good,material:flint,decor:[feathers]}` |
| Stone axes | Obsidian axe | Black glass head, a wrapped grip. | `{family:stoneaxe,grade:fine,material:obsidian}` |
| Throwing axes | Throwing axe | Head swept up, no beard. | `{family:throwing,material:iron}` |
| Throwing axes | Good throwing axe | Longer sweep, straps, a capped foot. | `{family:throwing,grade:good}` |
| Throwing axes | Engraved bronze throwing axe | Cast bronze, a cut border and scroll. | `{family:throwing,grade:fine,material:bronze,decor:[engraved]}` |
| Throwing axes | Storm throwing axe | Sparks arc off the edge. | `{family:throwing,grade:legendary,school:lightning}` |
| Tomahawks | Stone tomahawk | A stone head tied on, feathers. | `{family:tomahawk,grade:crude,material:stone}` |
| Tomahawks | Tomahawk | Narrow head, pipe bowl, feathers. | `{family:tomahawk}` |
| Tomahawks | Copper tomahawk | Cast copper, straps down the haft. | `{family:tomahawk,grade:good,material:copper}` |
| Tomahawks | Inlaid tomahawk | A gold wire wave, a wrapped grip. | `{family:tomahawk,grade:fine,decor:[feathers,inlaid]}` |
| Cleavers | Crude cleaver | A lumpy slab of iron. | `{family:cleaver,grade:crude,material:iron}` |
| Cleavers | Cleaver | The Orc's cleaver, as today. | `{family:cleaver}` |
| Cleavers | Butcher's cleaver | Nicked and bloodied. | `{family:cleaver,material:iron,condition:[notched],school:blood}` |
| Cleavers | Fine cleaver | Bigger blade, a cut border. | `{family:cleaver,grade:fine,decor:[engraved]}` |
| Bearded axes | Crude bearded axe | Lumpy, tied on, a bent haft. | `{family:bearded,grade:crude,material:iron}` |
| Bearded axes | Bearded axe | The Axe Bandit's axe, as today. | `{family:bearded}` |
| Bearded axes | Good bearded axe | Longer beard, straps, a capped foot. | `{family:bearded,grade:good,material:iron}` |
| Bearded axes | Runed bearded axe | Sweeping horns, a back spike, runes. | `{family:bearded,grade:fine,decor:[runed]}` |
| Bearded axes | Frost-touched bearded axe | Long horns, a pierced blade, ice on the edge. | `{family:bearded,grade:legendary,decor:[inlaid],school:frost}` |
| Battle axes | Crude battle axe | Lumpy crescent, tied on. | `{family:battle,grade:crude,material:iron}` |
| Battle axes | Battle axe | The Brute's axe, as today. | `{family:battle}` |
| Battle axes | Black iron battle axe | Hammered black iron, straps. | `{family:battle,grade:good,material:blackiron}` |
| Battle axes | Studded battle axe | Spikes behind, studs down the haft. | `{family:battle,grade:fine,decor:[studded,spiked]}` |
| Battle axes | Fire-touched battle axe | Flames lick off a hot edge. | `{family:battle,grade:legendary,school:fire}` |
| Double axes | Broken double axe | One blade snapped off half way. | `{family:double,material:iron,condition:[broken]}` |
| Double axes | Double axe | Two matched blades. | `{family:double}` |
| Double axes | Bronze double axe | Cast bronze, a raised rib. | `{family:double,grade:good,material:bronze}` |
| Double axes | Engraved silver double axe | A spike on top, cut borders. | `{family:double,grade:fine,material:silver,decor:[engraved]}` |
| Double axes | Holy double axe | Gold, glowing, little stars. | `{family:double,grade:legendary,material:gold,school:holy}` |
| Hooked axes | Hooked axe | A barb under the blade. | `{family:hooked,material:iron}` |
| Hooked axes | Good hooked axe | Longer barb, straps. | `{family:hooked,grade:good}` |
| Hooked axes | Poisoned hooked axe | Green ooze drips off the edge. | `{family:hooked,grade:good,material:iron,school:poison}` |
| Hooked axes | Fine black hooked axe | Black iron, a back spike. | `{family:hooked,grade:fine,material:blackiron}` |
| Crescent axes | Crescent axe | Half moon, open middle, a back spike. | `{family:crescent}` |
| Crescent axes | Bronze crescent axe | Cast bronze, longer points. | `{family:crescent,grade:good,material:bronze}` |
| Crescent axes | Silver crescent axe | Silver, a cut border. | `{family:crescent,grade:fine,material:silver,decor:[engraved]}` |
| Crescent axes | Shadow crescent axe | Black iron trailing dark smoke. | `{family:crescent,grade:legendary,material:blackiron,school:shadow}` |
| Picks | War pick | A beak one side, a hammer the other. | `{family:warpick,material:iron}` |
| Picks | Studded war pick | Black iron, studs, wrapped grip. | `{family:warpick,grade:fine,material:blackiron,decor:[studded]}` |
| Picks | Ice axe | Toothed pick, flat adze, foot spike. | `{family:iceaxe}` |
| Picks | Frost ice axe | Rime and ice on the pick. | `{family:iceaxe,grade:fine,school:frost,decor:[wrapped]}` |
| Picks | Crude pickaxe | Lumpy points, tied on. | `{family:pickaxe,grade:crude,material:iron}` |
| Picks | Pickaxe | Two long points, two hands. | `{family:pickaxe,material:iron}` |
| Picks | Old rusty pickaxe | Rust and chipped points. | `{family:pickaxe,material:iron,condition:[rusted,chipped]}` |
| Dane axes | Dane axe | Long haft, thin wide crescent. | `{family:dane}` |
| Dane axes | Good Dane axe | Wider horns, straps. | `{family:dane,grade:good,material:iron}` |
| Dane axes | Runed Dane axe | Runes, a back spike, wrapped grip. | `{family:dane,grade:fine,decor:[runed]}` |
| Dane axes | Storm Dane axe | Sparks arc off the edge. | `{family:dane,grade:legendary,school:lightning}` |
| Great axes | Crude great axe | Lumpy blades, tied, a bent haft. | `{family:great,grade:crude,material:iron}` |
| Great axes | Great axe | Two moon blades, a top spike. | `{family:great}` |
| Great axes | Good great axe | Longer horns, straps, a capped foot. | `{family:great,grade:good}` |
| Great axes | Spiked black great axe | Black iron, spikes, wrapped grip. | `{family:great,grade:fine,material:blackiron,decor:[spiked]}` |
| Great axes | Fire-touched great axe | Flames on both edges. | `{family:great,grade:legendary,school:fire}` |
| Executioner's axes | Executioner's axe | Square blade, straight edge, a hole. | `{family:executioner,material:iron}` |
| Executioner's axes | Old executioner's axe | Rusty, nicked and bloodied. | `{family:executioner,material:iron,condition:[rusted,notched],school:blood}` |
| Executioner's axes | Engraved black executioner's axe | Black iron, cut border. | `{family:executioner,grade:fine,material:blackiron,decor:[engraved]}` |
| Executioner's axes | Shadow executioner's axe | Dark smoke trails off it. | `{family:executioner,grade:legendary,school:shadow}` |

The axes of variation have their own boards on one axe each: grades (bearded axe, crude to legendary), materials
(bearded axe, all 12), conditions (iron battle axe, all 5), decorations (battle axe, all 7), school touches (bearded
axe, all 7).

## Open calls, with my pick

1. **The heavy outline on effects.** In the game, `parts.js` grows the ink round the whole part, so flames and sparks
   would get the heavy unit outline the designer turned down for effects. Pick: one small change in `parts.js`
   (skip `class="fx"` when growing a part's ink; draw a `class="fx glow"` before the inks). The boards are drawn that
   way (`tools/a24-axes/lib.mjs`). Not done here (no game wiring this round).
2. **Two-handers' left hand.** The left fist moves onto the haft (its pivot unchanged), so a swing would swing it
   from the left shoulder. Pick: keep it for the look; the creator's motion stage decides how two-handers swing.
3. **Which hand.** Every axe is in the right hand; an off-hand axe (twin hatchets) is the same part mirrored into
   `arm-l`. Pick: add it when the creator has an off-hand slot.
4. **Grades on stone, bone and wood.** They follow the same shape steps but get cord where metal gets iron. Pick:
   keep; a "legendary" obsidian axe is a rare thing worth having.
5. **The hand axe** has no haft and is small in the fist. Pick: keep as the first, weakest axe (a peasant's rock),
   below the stone axe.

## What still looks off

- On the widest bodies (brute, fat) a two-hander's head sits partly under the chin: the box is small for a great axe
  held across a wide body. It still reads; a bigger box or another hold for big bodies would fix it.
- At game size (a hero is about 45 px) the steps from plain to good to fine are small: the head grows and the horns
  sharpen, but straps, caps and grip wraps vanish. Crude, legendary and the family shapes read clearly.
- The cracked condition on a metal axe only shows on the haft (a crack and a twine binding), which is small.
- Runes, engraving and inlay are surface marks: clear close up, gone at game size (as with every hero's details).
- The crescent axe reads a little like a sickle from some angles.

## Checks

- `for f in js/*.js; do node --check $f; done`: clean.
- `node tools/a24-axes/check.mjs 9053` (with `node tools/serve.mjs 9053`): imports the module in headless Edge and draws
  1440 specs (every family x grade x school, in steel and flint, with mixed conditions and decorations), alone and
  held: 0 bad (every SVG parses, has its arm-r-axe part, no NaN). The only console line is a 404 for the page's own
  missing icon (floors.html), not the module.
- Every board picture opened and looked at; the sends-back I caught and fixed: blades drawn on the wrong side, effects
  with the heavy unit outline, rust as polka dots, flames as saw teeth, blood and ooze as pegs, metal caps on stone
  axes, a legendary hatchet held by its head, two-handers out of the box.
