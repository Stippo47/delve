# Round 25 art lane r25-folk: undead and humanoid foes, done again

Redo of round 24's lanes e24-undead (art/r24/e24-undead, 20 pieces, reviewed in deck r24-e24-undead) and e24-folk
(art/r24/e24-folk, 17 pieces, never reviewed). The bandits are approved and are not touched. Art only: new SVGs in
art/r25/r25-folk/, tools in tools/r25-folk/, pictures in docs/clips/r25-folk/ (git-ignored), every picture drawn by the
game's own renderer (js/parts.js loadArt / getRig / paintRig and its ink outline) in headless Edge at dpr 3.

Tools: `tools/r25-folk/k25.py` (the kit: the heroes' A2 library, round 24's Rattler parts and folk skins, plus moulded
forms by shapely union so attached things are one shape, the heroes' helm ridge and soft light, and `fx()`, which marks a
part with `data-fx="x y"` where an animated effect attaches instead of baking one in), `undead25.py`, `folk25.py` (the
pieces), `jobs.py` (writes picture jobs), `page.html` + `shots.mjs` (copied from tools/e24-arcane: the game renderer on
a canvas; port 9108). Rebuild: `python tools/r25-folk/undead25.py`, `python tools/r25-folk/folk25.py`, then
`python tools/r25-folk/jobs.py big <names>` and `node tools/r25-folk/shots.mjs tools/r25-folk/jobs/big.json`.

## 1. Study: round 24 beside the bar, and why each piece fell short

Rendered beside the paladin, crossbowman, huntress, today's bandits, the Rattlers, troll, wolf, wisp, ent, and the
game's own goblin, hobgoblin, orc, orc shaman, jackal, poacher and lizardmen (docs/clips/r25-folk/study/).

What the bar does: the head (or skull) is most of the picture and carries the identity; a shoulder band under it; two
fists (no arms) at the shoulder's front edge; one soft top-left fill a shape, a darker right side, contact shadows; metal
is bright steel (#C3C8D1) with one soft oval of light and a ridge split hard light/dark (the bandit's helm, the
paladin's); cloth is matte, no highlight; detail is a few big painted marks.

Round 24 undead, piece by piece (lesson numbers from COMMON-r25-art.md):
- skeleton-knight: brown-grey "iron" helm with scratch strokes and a light streak (2), a striped plume (2, 7), pauldrons
  as lumps; not the people's armour (the designer: "Armour style looks different").
- skeleton-shield: passed ("Decent"); the shield had a highlight oval and rust blotches (2, 7).
- skeleton-mage: a glowing ball in the claw and a glowing skull on the staff (6), glowing eye halos (6).
- skeleton-crossbow: a thin flat crossbow bar with a tiny bolt (5), the quiver a stick poking out at an angle (4).
- zombie / bloated / crawler: sleeves (8), hands as a block with four nubs, cheek "blush" spots, a blue shirt band
  across the bloated body that read as a strap (4), stitch marks too fine (7).
- ghoul: long arms (8), a row of tiny teeth (7), ears with inner streaks.
- mummy: drawn new instead of from the game's mummy (10); one amber glowing eye (6).
- wraith, banshee: glowing eyes in a black void hood, a banshee that read as a hooded tooth (REDO).
- lich: eye glows (6), a blue flame in the claw (6), a glowing gem.
- death-knight: a bone hand on the sword instead of a gauntlet, horns that did not line up with the helm (4), glowing
  T-slit eyes (6), a black sword with a blue glowing fuller (6).
- bone-giant: long arm bones (8). bone-hound, bone-rat: eye glows (6), a curling tail drawn into the body (9).
  bone-golem: soul-blue glowing cracks (6), skulls pressed in like stickers (3).
- gravedigger: hat hid everything; plague-bearer: a green fume trail baked in (6). possessed-armour: glowing T slit (6).

Round 24 humanoids (never reviewed; the same faults):
- every bald or hooded head had a highlight oval on matte cloth or skin (2);
- lizardfolk: a teal pear with a frill on top, "more blob than lizard"; the game's Lizardman was not used (10);
- gnoll, jackal-guard, lizardfolk: a brown shoulder band sticking out wider than the head like a saddle;
- goblin-cutter: plain, a green ball with ears; the game's goblin already does this better (10);
- kobold: cap + candle + horns + snout, busy at game size (7), and the candle is a baked flame (6);
- orc-shaman: a glowing green ball on the staff (6), a grey wig of hair; orc-warrior: a black hair cap that read as a
  helmet; orc-berserker: a plain green ball with a red band;
- cult-hierophant: antlers floating off the hood (4), a sun-ring with thin spikes (7); acolyte fine but plain;
- deserter-knight: mail rings as a dot texture (7); dwarf: the beard swallowed the face; sea-raider: busy beard knots.

## 2. The first three, and the critique rounds

(skeleton knight, zombie, lizardfolk; pictures docs/clips/r25-folk/work/first-a.png, first-b.png and the large ones)

**Skeleton knight.** Take 1: the bandit's helm path and rim over the Rattler's skull, the paladin-style plume behind,
plain steel pauldrons, the heroes' blade. Critique: the plume only peeped over the helm; the sword's fist was hidden
under the pauldron so the guard seemed to float. Take 2: the plume a full lobed fan behind the helm, the sword moved down
and out so the bone fist shows under the pauldron round the grip.

**Zombie.** Take 1: no sleeves, open hands as one moulded shape, three mouths. Critique: the hands were mittens (fingers
too short and close, the gaps filled by the outline), cheek spots read as blush, a pale bald patch read as a shine,
skin patches on the shoulders were noise. Take 2: longer spread fingers so the ink shows between them, the hands up
against the shoulder's front edge like the heroes' fists, cheeks, patches and bald spot gone, hair in uneven lank locks.

**Lizardfolk.** Take 1: the Lizardman's head, shoulders and claws path for path, a frill fanned round the back of the
head, bands across the head, a straight tail, a toothed club. Critique: bands over the whole head read as an armadillo;
the scalloped frill read as a pie crust; the club hand was a tall slab with claws sticking out of its top; the club's
sharp teeth frayed the outline. Take 2: the Lizardman's spots instead of bands, the frill's edge pushed out at each rib
(blunt points), the held hand the Lizardman's plain fist, two rounded teeth a side, the club moved out from under the
shoulder.
