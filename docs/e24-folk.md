# e24-folk: humanoid foes (round 24, art only)

Lane pool: humanoid enemies in the heroes' build: cultists, raiders, deserters, poachers, goblins, orcs, small folk,
lizardfolk, gnolls, dwarves. **Correction mid-lane:** the bandits had already been redone (round 19,
tools/art-heroart/A2/bandit19.py); the "all bad quality" quote was about older ones. The bandit work below (study and
first three) is kept as a record of the process only: the six bandit SVGs were removed from art/r24, their scripts
(bandits24.py, bandits24b.py) are marked DROPPED, and today's bandits became part of the bar and the base style
(the comparison sheets put today's spear bandit beside every new piece). Art only: new SVGs in art/r24/e24-folk/,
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

What I first took to be wrong with today's bandits (written before the correction above; these are the round-19 redo, which the designer accepts):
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

## 3. The pool after the correction: 17 pieces

All in art/r24/e24-folk/, built by tools/e24-folk/greens24.py, orcs24.py, folk24b.py, outlaws24.py on folk24.py.
Pictures: docs/clips/e24-folk/<name>.png (900 px, one piece each) and arena-greenskins / arena-outlaws /
arena-beastfolk.png (the real game at phone size, heroes in front). Draft deck: tools/riffle/decks/r24-e24-folk.json
(not sent). Sizes (room units, a hero is 86): tools/e24-folk/sizes.json.

| Piece | What it is | What makes it different |
|---|---|---|
| cult-acolyte | crimson hood and robe, blank bone-white mask, sickle, prayer beads | the blank mask: a face with nothing on it; nothing like the cultist hero's black hood and gold eye |
| cult-hierophant | the cult's leader, bigger: gilded mask, bone antler crown, gold-trimmed robe, sun-ring staff | the antlers give a boss silhouette |
| pirate-deckhand | the pirate captain's crew: striped head rag, stubble, gold hoop, boarding hook, belaying pin | no hat or coat; the stripes read at game size |
| sea-raider | conical nasal helm, braided blond beard, fur collar, bearded axe, half-painted round shield | Norse, beard-led |
| deserter-knight | rusty dented bascinet, mail hood round a scarred stubbled face, torn blue tabard, notched longsword two-handed | a knight you can see the face of: fallen, not shining |
| poacher | hide hood with a fur ruff, heavy crossbow in both hands | crossbow and ruff; today's bandit poacher has a green feathered hood and a bow |
| goblin-cutter | small; bare green head, one greasy lock, nose ring, rusty knife, stolen purse | the plain base goblin in the heroes' build |
| goblin-pothelm | small; a cooking pot as a helmet, long spear | the pot |
| hobgoblin | olive-ochre, iron half-helm with nasal and red crest, short tusks, round shield, short sword | drilled soldier |
| orc-warrior | deep green, heavy jaw, side tusks, black hair in a topknot, iron pauldron, cleaver | |
| orc-shaman | grey tufted mane, black and red feathers, fur mantle, green spirit-fire staff | |
| orc-berserker | bald, red warpaint band across the face, braids over the shoulders, two hand axes | bare head and paint |
| kobold | small; rust scales, blunt snout, little horns, candle on a cap, pick | |
| lizardfolk | long snouted head, dark bands over the skull, orange frill, leather harness, bone spear | |
| gnoll | spotted hyena head with a dark muzzle, tall ears, back mane, stone flail | |
| jackal-guard | redo of the jackal ("Good overall shape and colours, bad quality"): same black head, gold ears, collar, spear, shield; one moulded head with a long snout, a nemes behind | a cleaner build, not a new idea |
| dwarf-delver | wide and low, iron mining helm with a lamp, big dark beard with gold bands, heavy pick | |

### What I changed after critique (beyond the bandits above)

- Goblin: a thin stick nose read as a line and three hair wisps read as a brush: now a short fat nose, one lock. The
  heroes' face gradient is dark at the top (where hair shades it), so bald heads looked banded: bald heads (goblin,
  orcs) now use a plain lit fill (folk24.face(bald=...)).
- Hobgoblin: a red slash across the shield read as a "no" sign: now a half-painted shield; the nasal is a short drop.
- Orcs: bald green domes read as green balls; a thin black crest read as a horn or a chimney. The warrior and shaman
  now have a hair cap with a tufted hairline like the heroes'; the shaman's white handprint read as a skull and his
  cheek chevrons as eyes, and a fang necklace under the chin read as teeth: all three gone. The berserker's braids
  stuck up like antennae: now they fall forward over the shoulders; a red cross of paint read as a target: one band.
- Cultist: a gold ring on the mask's brow read as one eye: now a single gold line.
- Kobold and lizardfolk: a lighter belly shape on the snout read as a tongue (twice): removed. The lizard's first heads
  read as a spade and then as a sleepy face (brow bumps like shut eyes): now a long head widest at the jaw, banded.
- Gnoll: round ears on a short snout read as a teddy bear: longer snout, tall ears, dark muzzle tip, mane behind.
- Deserter: a closed great helm read as a mailbox with a sword: now an open bascinet over mail, the face showing,
  the gauntlets drawn after the body so they show on the sword.
- Poacher: a brace of hares behind the head read as bunny ears; a scarf over the mouth hid the face; a green hood
  was too close to today's bandit poacher: hares and scarf gone, hood brown, crossbow drawn after the body.
- Deckhand: the rag's knot ends stood up like antennae: now they trail back to one side.

### What still looks off

- goblin-cutter is plain: a green head with ears. Fine as fodder, not a highlight.
- lizardfolk is the weakest: better than the spade, but the head is still a soft blob more than a lizard.
- jackal-guard is close to today's jackal; the new nemes is mostly hidden behind the head.
- kobold is small and busy at game size (cap, candle, horns, snout all at once).
- deserter's mail rings are a texture, kept faint; drop them if they read as noise.
- Orc warrior and shaman share one hair shape (black vs grey); the props tell them apart.

### Favourites

cult-hierophant, cult-acolyte, deserter-knight, goblin-pothelm, gnoll, orc-shaman.
