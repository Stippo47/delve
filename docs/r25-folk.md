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

## 3. The rest, each checked the same way (large, then at game size beside heroes and bandits)

Batches, each rendered large and as a row beside the paladin, the Rattler and a bandit, then fixed:

- Undead 1 (shield, mage, crossbow, lich, death knight). Critique: the mage's horned staff skull read as an anchor; the
  crossbow's stock ran up across the skull's face and the quiver was a stick again; the death knight's cape poked out as
  purple bumps between the horns and its dark steel vanished on a dark floor; the lich's reliquary read as a padlock.
  Fixed: a plain skull on a longer staff; the crossbow below the jaw; the quiver along the back with its mouth and
  three outlined fletchings past the right shoulder; the cape cut and the steel lightened; a round gold locket.
- Undead 2 (bloated, crawler, ghoul, mummy, gravedigger, plague-bearer). Critique: the bloated zombie read as one giant
  head (shirt scraps as eyebrows, bruises as cheeks, then a dark vest as hair); the ghoul's claws were thin spikes that
  frayed the outline and its painted brow read as lips; the forearm version reached the shoulder (an arm again); a small
  censer read as an acorn. Fixed: the shirt now covers the whole swollen body and is split in three rips with the skin
  bulging through; claws are dark paint on blunt fingertips; the brow is gone; the forearm is short and stops before
  the shoulder; a bigger censer with a lid.
- Undead 3 (bone giant, hound, rat, golem, possessed armour, wraith, banshee). Critique: the hound's round sockets read as
  cartoon eyes; the rat's teeth hit the edge of the picture box; the golem's skull bulges with two dots read as a frog's
  eyes; the wraith smiled. Fixed: slanted sockets, the rat moved up, bone-end knobs instead of skulls round the golem's
  edge, a flat mouth on the wraith.
- Humanoids (12). Critique: the raider's and dwarf's two beard braids read as a pair of legs under the beard; the
  hierophant's mask had closed "happy" eyes; pick heads frayed at their points; the kobold's horns stood up like a
  bull's. Fixed: one beard each, ending in a point with a ring / band; dark mask slits; blunt pick ends; a longer,
  narrower kobold snout with small horns. A check of every large picture for ink touching the raster box's edge found five weapons running out of it (possessed
  armour's halberd, the hierophant's sun staff, the death knight's and deserter's swords, the lizardfolk's club, the
  goblin's and jackal's spears): each moved up or shortened so nothing is cut off.

## 4. Every designer note, and what was done (pictures: docs/clips/r25-folk/work/cmp-<name>.png, last round beside this one)

| note | done | picture |
|---|---|---|
| skeleton knight: "Good from afar. Bad when u look close. Armour style looks different" | The armour is now the people's: the bandit's helm path and rivetted rim over the Rattler's skull, one soft light, the ridge split light/dark, round plain steel pauldrons, the paladin-style lobed plume in red, the heroes' blade with a gold guard. No scratch or rust strokes. | cmp-skeleton-knight, skeleton-knight |
| shieldbearer: "Decent" | Kept as it was; took off the shield's light oval, crack and rust blotches; the cross painted flat on a red field in an iron rim. | cmp-skeleton-shield |
| mage: "Don't like wand. Weird glow effect for hand and wand. Eyes cool" | No glow: the claw is open and empty, the wand is a long bone staff with a plain small skull; both carry an effect point (data-fx) for the casters' effects. The eyes keep their blue, painted flat (no halo, no core): asked on a card. | cmp-skeleton-mage |
| crossbowman: "I like the quiver if it was done well. Placement of it is also off. Cross bow bad." | The Crossbowman hero's crossbow (stock, steel prod, dark tips, string) held the same way, the bolt with its own outline; a leather quiver lying along the back with its mouth past the right shoulder, three fletched bolts each with its own outline. | cmp-skeleton-crossbow |
| zombie: "Don't like hands. No arms. Try different mouths." | No sleeves; each hand one moulded form (palm, four long fingers, thumb) at the front of the shoulders like the heroes' fists; three mouths (crooked, slack, gape) on a card. Cheek spots and skin patches gone. | cmp-zombie, zombie-mouth-* |
| bloated: "Same as prev. Can't tell what's going on with blue strap" | Hands as the zombie's, crooked mouth, no strap: the shirt covers the swollen body and is split in three rips. Still the weakest zombie (see below). | cmp-zombie-bloated |
| crawler: "Could be done better" | No arms; hands planted wide ahead; the back and torn waist drag behind as one form, its own part (#back). | cmp-zombie-crawler |
| ghoul: "A bunch of small problems. Let me see without arms but maybe a forearm leading out from hand itself" | Two versions (hands only; a short forearm grown from the hand); bigger fangs, plain ears, no scalp light, no brow, claws as dark tips. | cmp-ghoul, ghoul-forearm |
| mummy: "We already had base mummy art... like how the opening is closed on the sides... Don't like eye glow but royal clothing isn't bad" | Rebuilt on art/enemies/mummy.svg path for path (strips, shoulders, collar, wrapped head), plus the closed eye slot and the striped royal headcloth with its flaps. Nothing lit. | cmp-mummy |
| spirits: REDO | Both redone in the game ghost's language: the wraith a slate hood with a pale bony face (dark eye holes), torn train, bony hands; the banshee the ghost with dark streaming hair and a wailing mouth, hands at her cheeks. Tails/hair are their own part. | cmp-wraith, cmp-banshee |
| lich: "Could be better. As a first pass not bad" | Kept the idea; dark sockets, no flame (effect point on the claw), a flat gem, the collar's gold edge part of the collar, a gold locket reliquary. | cmp-lich |
| death knight: "Gauntlet. Horns don't line up. Idk if I like the eye glow. Don't like sword" | Plate gauntlets (cuff, knuckle plate) on both hands; the horns grown out of the helm as one mirrored form; a dark T opening with nothing in it; a broad steel greatsword in the heroes' blade style. Lighter dark steel so it shows on dark floors. | cmp-death-knight |

The never-reviewed pieces (bone giant/hound/rat/golem, gravedigger, plague-bearer, possessed armour, and all the
humanoids) had the same lessons applied: no arms, no glows (effect points instead), no light ovals on matte things, no
stroke highlights, tails as straight separate parts, attached things fused into what they grow from.

## 5. Cut

- goblin-cutter, hobgoblin, orc-warrior, orc-shaman: each was the game's own goblin, hobgoblin, orc or orc shaman again
  with small changes (lesson 10: use what exists). They are not redrawn; a deck card asks to leave them cut.
- The bandits (approved) were not touched.

## 6. What still looks off

- Bloated zombie: reads as a fat body in a split shirt now, but the rips are plain lens shapes; it is the weakest undead.
- Kobold: a horned bull at first; now a long narrow lizard snout with small horns and a few painted scales. Still the
  plainest of the beast-folk.
- Bone golem: the bone-end knobs and seams read as fused bone up close, but at game size it is a beige lump with a skull.
- Wraith: a hood with a mask-like face; reads as a spirit but cute rather than frightening.
- Hierophant: the hood's gold edge thins to slivers at the sides.
- Goblin pot-helm: the pot reads a little like a bowler hat.

## 7. Notes for the effect system (casters lane)

Parts carry `data-fx="x y"` (sprite units) where an effect belongs, nothing drawn: skeleton-mage (staff skull; open
claw), lich (open claw), gravedigger (lantern), plague-bearer (censer), dwarf-delver (helm lamp, on #body).

## 8. Pictures and deck

docs/clips/r25-folk/: <name>.png (one large piece, its four facings at game size on light and dark floors), arena-*.png
(the real game at phone size, the paladin, crossbowman and two bandits in the room), work/cmp-<name>.png (last round
beside this one beside the bar), moving-parts.mp4 (the separate parts posed by the game's own pose), study/ (the
references). Draft deck: tools/riffle/decks/r25-r25-folk.json (built by tools/r25-folk/deck.py; not sent; its picture
paths point at docs/clips/r25-folk, which is git-ignored, so copy that folder to the main checkout before sending).

## Polished afterwards (lane p25-foes)

Redone in place by lane p25-foes (docs/p25-foes.md): bloated zombie (real torn holes, skin bulging through), bone golem
(rib cage over a dark hollow), wraith (gaunt skull in a peaked hood, long fingers), goblin pot-helm (an upturned
saucepan, not a bowler), kobold (swept-back horns, tail, loot sack).
