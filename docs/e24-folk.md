# e24-folk: humanoid foes (round 24, art only)

Lane pool: humanoid enemies in the heroes' build. First a proper bandit family to replace art/enemies/bandit*.svg
("Overall the bandits were all bad quality", Bandit Chief "Meh. Could be done better"), then cultists, raiders,
deserters, poachers, goblins, orcs, small folk, lizardfolk, gnolls, dwarves. Art only: new SVGs in art/r24/e24-folk/,
tools in tools/e24-folk/, pictures in docs/clips/e24-folk/ (git-ignored).

Tools: `tools/e24-folk/folk24.py` (shared pieces on top of the heroes' A2 library), `bandits24.py` and the other family
files (each writes its SVGs), `board.py` (working comparison sheets and the full-size pictures), `arena.mjs` (the real
game in headless Edge, the new pieces given throwaway kinds and stood beside heroes and liked foes; game code untouched;
serve the worktree with `node tools/serve.mjs 9072` first), `sheets.py` / `shoot.mjs` (the page-to-PNG helpers).

## 1. Study: what makes the liked pieces good

Looked at: the heroes (bandit, paladin, berserker, huntress, pirate, archer, slinger, trapper, crossbowman, shade), the
liked foes (Wolf, Dire wolf, The Alpha, Wisp, Ent, Elder Ent, troll), and today's bandits, goblins, orcs, lizardmen,
jackal, large and at game size (tools/e24-folk/study/*.png).

- **One big readable mass, one idea.** Every liked piece is a single fused silhouette (the wolf is two capsules, the
  ent one rounded block with a leaf crown). Heroes are a big head (96 wide in a 220 box) over a 148-wide shoulder band
  with two fists: the head is most of the picture, so the head-gear IS the character.
- **The head-gear carries the identity**: paladin = blue plume + steel helm, huntress = ponytail + zigzag band, archer =
  leaf hood, pirate = tricorn. Each is one or two big shapes with at most one accent (a gold edge, a zigzag).
- **Shading is the library's, never hand-painted**: a soft top-left-lit fill, a darker right side, a contact shadow cast
  down on what was drawn before. Highlights are one soft oval at most. No texture, no speckle, no fold lines (the
  designer: "remove the line in the bandanas").
- **Value contrast between head-gear, face and body.** The paladin's silver on blue, the bandit hero's red on brown.
  At game size (~40 css px) only three or four value blocks survive: hair/hat, face, body, weapon.
- **Weapons big and forward**, drawn under the shoulder so only the fist and the business end show; blades split light
  and dark down the middle with a hard edge.
- **Faces**: the heroes' head path, no eyes, brows or blush, one small mouth curve; beards and moustaches are single
  soft shapes.

What was wrong with today's bandits (art/enemies/bandit*.svg), judged the same way:
- Every one has the same big red triangle mask over the same face: at game size they are seven copies of one red
  shape with different hats ("samey", "slight recolours").
- The hats are busy and muddy: fur texture lines, stitching dashes, studs, brown on brown on brown (the axe bandit's
  hat, the torch bandit's stitched brim): detail that does not read and lowers the quality.
- Weak value contrast: brown hat, brown shoulders, red mask; nothing pops at game size.
- Small weapons, and some silhouettes come apart into pieces (the greatsword bandit's crossed blade, the brute's spiked
  pauldron stuck on).
- The chief is the pirate hero's tricorn with a plume: not a new idea, and not more impressive than a hero.

The plan for the family: one shared mark (an oxblood cloth: a neckerchief, a kerchief, a sash) on dirty leather and
olive, and each member a different head shape and weapon, so they read as one gang but apart from each other.

## 2. The first three, and the critique rounds

Thug, archer, chief (melee, ranged, boss), each put beside the hero bandit and paladin large and at game size, then in
the Wildwood arena beside heroes, a wolf and an ent (docs/clips/e24-folk/arena-bandits-first3.png).

**Thug.** Take 1: a close dark crop, tan skin, a thin neckerchief, a brown jerkin. Critique: the crop read as a cap or
helmet, the brown jerkin and tan face were one muddy value, the neckerchief vanished under the chin, nothing said
"bandit". Take 2: a shaggy mop with locks falling over the brow and a tufted crown edge, heavy stubble running into
sideburns, ruddier skin for contrast, a grey-green jerkin with leather straps, a fat oxblood knot under the chin with
its ends hanging forward (a silhouette bump in front), a bigger club with bright nail heads. Now it reads as a rough
person with a club at game size. Still off: plain; the jerkin hardly shows behind the head (true of every hero).

**Archer.** Take 1: olive hood with an oxblood lining and an oxblood scarf over the mouth. Critique: the red lining over
a strip of skin over the red scarf read as a huge open red mouth; the pointed hood copied the hero archer's leaf hood.
Take 2: a round grey cowl and a grey mask: no longer a mouth, but a grey blob, the old bandits' hood-and-mask problem
again (designer on a cowl: "Boring"). Take 3 (kept): a lean woman, her hair bound in the oxblood kerchief knotted at the
nape, a dark fringe at the brow, a braid, a leather jerkin, quiver over the left shoulder, a short recurve bow forward
with the arrow drawn to the cheek. Face fully shown; red crown, dark fringe, tan face, leather: four clear blocks. The
knot's ends were first two upright spikes (read as antennae): now they lie back.

**Chief.** Take 1: a grey wolf pelt hood with the wolf's legs hanging out behind and a short muzzle with a black nose
on his brow. Critique: the legs read as horns or bat wings; the round black nose on a stubby muzzle read as one eye on a
second face; the pelt read as a grey helmet; the notches on the falchion read as stickers. Take 2 (kept): the legs
gone; the mantle's edge in soft tufts so it reads as fur; the wolf head one moulded shape whose snout runs forward down
his brow (a darker saddle, a lighter muzzle, a small nose pad at the tip, two fangs either side), the ears up behind; a
big braided red beard and moustache; oxblood sash; a heavy plain falchion. Drawn bigger than a hero (112 room units
against 86). At game size: grey fur ring, ears, red beard: reads as the boss of the gang and nothing like the pirate.
