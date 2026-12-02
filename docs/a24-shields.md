# Round 24, lane a24-shields: shields and off-hand guards

The designer's ask: "Get agents to make BUNCH OF ASSETS. Trying as hard to stay with the stuff we have now." This lane's
pool is shields and off-hand guards for the unit creator's off-hand slot (docs/creator22.md, docs/creator22b.md).

Everything is new files. Nothing is wired into the game.

- `js/gear-shields.js`: the generator (no DOM; it imports cleanly in headless Edge).
- `tools/a24-shields/`: `pool.mjs` (the items on the boards), `boards.mjs` (one picture per item), `sheet.mjs` and
  `held.mjs` (contact sheets for my own checking only), `deck.mjs`, `import-check.mjs`, `look-heroes.mjs`.
- Pictures go in `docs/clips/a24-shields/<id>.png`: 127 of them, one item each. Each shows the item big on a neutral
  floor, then held by the plain base person close up and at game size (4 facings, grass and dark floors), with the
  game's outline. My own check sheets are in `_check/`; they are not boards.
- Draft deck: `tools/riffle/decks/r24-a24-shields.json` (11 cards, stack r24-assets, not sent).

## The spec

```js
{ family, grade, material, trim, paint, paint2, emblem, decor: [...], extra: [...], condition, school, seed }
```

- `family` + `grade`: the shape. Each grade has a default look (material, trim, decor, emblem), and any field you pass
  overrides it.
- `paint` / `paint2`: the player's two colours, for the field and the emblem. Hex, a name from `PAINTS`, or `null`
  for bare material.
- `decor` replaces the grade's decorations. `extra` adds to them.
- `shieldParts(spec, prefix)` gives `{ defs, body, sil }` in the shield's own frame (centre 0,0, front +y). All ids
  carry the prefix, so several pieces can share one figure.
- `shieldSvg(spec)` gives a whole 220-box SVG.
- `holdShield(folkSvg(...), spec, build)` puts the shield in the figure's `#arm-l`, after the fist. That hides the hand,
  the way the Paladin's and Bulwark's shields do. The shield's contact shadow falls on the body, and a long shield
  is lifted so it stays inside the box. A guard is drawn on the fist instead.
- Any mix works: 448 combinations (every family × grade × condition with frost) draw without errors.

## The pool (56 base items, plus the axes)

| family | grades (each step a shape change) | what makes it different |
|---|---|---|
| Pot lid | found | a thin metal disc with a loop handle and a rolled ring |
| Plank shield | found | three uneven boards, a cross board, nails |
| Barrel lid | found | round dark boards on two cleats |
| Cellar door | found | an upright board door, Z brace, iron hinges, ring pull |
| Buckler | crude, plain, fine, grand | rough wood; then an iron rim; then a big boss and studs; then a lobed edge with a forward spike |
| Round shield | crude, plain, fine, grand | rough boards with rawhide lashing; then a rim and boss; then studs and an emblem; then a 12-lobe flanged edge |
| Targe | crude, plain, fine, grand | rough leather; then rings of brass studs; then tooled knots; then a long spike forward |
| Great round | plain, fine, grand | a wide rim band (the Gladiator's look, bigger); grand adds big rivets and rim straps |
| Heater | crude, plain, fine, grand | the Paladin's shape: boards with iron bands; then rim and paint; then a middle ridge; then a cusped top with corner points and caps |
| Kite | crude, plain, fine, grand | the Dame's: a round top and a long point; grand gets a flat brow with lifted corners |
| Tower | crude, plain, fine, grand | the Tower hero's slab; grand has a three-merlon battlement top |
| Pavise | crude, plain, fine, grand | a raised channel down the middle, a little narrower at the top; grand has a peaked top and a spiked foot |
| Legion shield | plain, fine, grand | a rounded slab with a long cross boss; then a spine; then rivets |
| Long oval | plain, fine, grand | a long oval with a spine and a long boss |
| Crescent shield | plain, fine, grand | a round shield with a bite out of the back; horn caps; grand bites deeper |
| Hide shield | crude, plain, fine | a round hide on a stick cross; then a tall pointed war shield with a laced ladder; then a double ladder and fur tufts |
| Spiked shield | plain, fine | spikes all round the rim; fine adds a spike forward and studs |
| Lantern shield | plain, fine | a buckler on a gauntlet with a long blade forward; fine adds side blades and a little lamp |
| Shell shield | found | a turtle shell: scalloped skirt and hex plates |
| Hand guard | wraps, bracer, gauntlet, parrying | cloth wraps; a laced leather bracer; a plate fist with a flared cuff; a bigger cuff, knuckle spikes and a blade-catching hook |

The other axes, each on its own board:

- **Material** (13): wood, dark oak, wicker, hide, leather, bronze, copper, iron, steel, gold, bone, turtle shell,
  crystal. Each brings its own marks: board seams and grain, basket weave, hide patches, tooled edge, hammer dents,
  shine, bone ribs, scutes, facets. So a material is more than a colour.
- **Trim** (rim, boss, studs): none, wood, leather, rope, bronze, copper, iron, steel, gold, bone.
- **Condition** (8): as new, chipped paint (patches of bare material plus scratches), dented (scoops plus two dents in
  the rim), cracked, splintered (bites out of the edge, with splinters left standing on wood), arrows in it (shafts
  standing out forward with fletching), patched, half broken (a third gone along a jagged break). The last three
  change the outline.
- **Emblem** (25, in the second colour, bold enough to read on a 45 px hero): cross, saltire, chevron, pale, fess,
  bend, quarterly, chief, roundel, sun, crescent, star, lozenge, skull, tree, flame, wave, eye, bolt, tower, crown,
  wings, flower, hand, boar.
- **Decoration** (about 40 flags): boss, big boss, spike boss, studs, rim rivets, stud rings, knotwork, iron bands,
  ridge, corner caps, channel, spiked foot, cross boss, spine, rim straps, horn caps, rim spikes, blade, side blades,
  lamp, lashing, lacing, and more.
- **School touch** (9, effects only, never a recolour):
  - holy: rays behind, light inside the rim, sparkles
  - frost: a rime film and ice crystals standing off the rim
  - fire: flames off the back edge, a charred edge, embers
  - storm: sparks jumping along the rim
  - water: a wet sheen, drips off the front edge
  - soul fire: green flames and glowing cracks
  - demon: pink-violet flames and a glowing sigil
  - spirit: feathers hung from the front edge
  - stone: rock crusted on the rim

## What I lifted from today's art

- The shield bearers (art/heroes paladin, dame, bulwark, gladiator, tower, griffon) show the shield's face flat, seen
  from above. It sits on the left arm in front of the body, point forward, and hides the hand.
- The look: a metal rim round a painted field, with the field's right half a hard step darker. I kept that.
- The heater and kite outlines come from the Paladin's and Dame's path numbers.
- The round and boss look comes from Bulwark and Gladiator, and the tower slab from the Tower hero.
- The chief, chevron and lozenge emblems come from the Paladin, Griffon and Dame.
- The rendering is folk.js's: a soft top-left fill, a darker right side, contact shadows, and no outline in the file.

## Open calls (my pick in bold)

1. **Shields on the left arm only.** The Dame carries hers on the right. Mirroring would flip the light, so a right-hand
   version needs its own side shade. I left it out.
2. **One shield size on every build.** Brute and fat builds get ×1.12. A size tied to the build's hand may read better.
3. **The tie between grade and material.** Each grade picks a default material and trim (crude is wood, grand often
   steel with gold trim). The shape step is what makes the grade, and the material can always be overridden.
4. **The guard pieces are small.** They sit on the fist, which is about 5 px at game size. Only the parrying
   gauntlet's hook clearly reads. My pick is to keep them as a guard family and let the hook carry it. Another option
   is to cut wraps and the bracer down to one.

## Things that still look off

- The hand guards: at game size, the wraps and the bracer read as a slightly different fist. The bracer close up
  looks a bit like a bottle.
- Soul fire and demon flames are spiky tongues on one side. They read as effects but are less clearly "fire" than the
  fire touch.
- The pot lid's loop handle is fussy up close. At game size it is just a grey disc, which is fine.
- Grand heater: the corner caps are small triangles that only read close up. The cusped top does the work at game size.
- The boss on the dark-oak spiked shield is a flat grey.
