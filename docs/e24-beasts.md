# e24-beasts: new beast and monster art (round 24, art only)

Lane: new animal / natural-monster foes in the family of the liked Wolf, Dire wolf and Alpha, plus redos of today's
weak beasts. Nothing is wired into the game. Files: `art/r24/e24-beasts/*.svg`, tools in `tools/e24-beasts/`
(`beasts.py` builds every piece on the foe-art library the wolves were made with; `view.mjs` draws pieces large with
the game's outline; `arena2.mjs` sets them down in a real arena at game size, in the browser only).

## 1. Study: what makes the liked pieces good

Rendered large (docs/clips/e24-beasts/study/liked.png) and at game size in the Wildwood arena
(study/arena-liked.png, study/arena-first3-v2.png).

- **Shape language.** The wolves are a handful of big soft forms: a capsule body, a teardrop tail, a scalloped ruff
  (or a tufted mane for the Dire wolf and Alpha), a round skull, two laid-back ears, a long snout. Each form is a single
  smooth closed curve; joins are hidden under the next form (the ruff covers the neck, the skull covers the ruff). No
  legs except, at most, paws under the body. The designer's own words that made them: "capsule shaped", "too complex".
- **Silhouette first.** At game size (a wolf is ~50 css px across) what reads is the outline: tail + body + ruff edge
  + snout tip. The Alpha reads from its spiky white mane; the Dire wolf from its dark spiky collar. Variants differ in
  silhouette (mane size, tuft count), not only colour.
- **Shading.** Every form gets the library's soft top-left-lit gradient, a darker right side, and a contact shadow on
  what's beneath. Colour is painted *inside* a form (the darker spine ellipse on the back, the pale muzzle cut by a
  curve, the snout's light stripe), never stacked on as extra parts. One ink outline (added by the game) round all.
- **Detail kept to what reads.** Inner ears, a light stripe, a nose with one highlight dot, three small claws. No eyes.
  Scars are three soft strokes. Nothing smaller than ~4 units survives at game size, so nothing smaller is drawn.
- **Palette.** Muted, natural, mid-value fur (grey 7C7470, black 45414A, silver C9C6C0) with a pale muzzle and a dark
  plum-black nose (2E2836). The value step between parts is small; contrast comes from the outline and the ruff.
- **Proportions.** The head is big (a third of the length), sits at the front (+y) and overlaps the body. The body is
  wider than the head only for heavy beasts (the troll).

What the rejected beasts get wrong, side by side (study/weak.png): the Cobra is a stack of coins (coil rings) with a
hood on top; the Jackal is a figure with weapon, shield and collar piled round a small head; the Croc's axes are grey
smudges; the Boar is close (the bar) but its tusks and spine spike fight; the Scarab is fine at a distance but its legs
are thick dark tubes; the Rat King is many little rats piled up.

## 2. Three first pieces, and the critique that changed them

Pieces: **Bear**, **Giant toad**, **Scorpion** (started by the stopped agent: `tools/e24-beasts/first3.py`, kept for
history). All built on the wolves' own helpers (paw, ruff `cloud`, nose).

**Bear.** v1 (stopped agent): a pear body, a cloud ruff, round ears, short snout, four big white claws per paw.
Critique: the claws were the brightest thing on it and read as teeth; the snout too short and square. v2 (mine): I
tried a spiky tufted hump instead of the ruff; at full size its tufts poked out of the sides as thin spikes, a messy
silhouette, and the head shrank. Reverted to the wolves' scalloped ruff (more, smaller lobes, a lighter inner layer),
kept the big round head, made the claws short and cream, lengthened the snout so the pale muzzle and nose show. At game
size it reads as "bear" at once and sits beside the wolves as the same family. Kept.

**Giant toad.** v1: blotches as flat dark ovals, eye domes inside the body above small hands so they read as knuckles,
hind feet like flaps. v2: I splayed the hind feet out behind; wrong, they read as raised hands. v3: hind feet tucked
forward along the sides (how a sitting toad holds them), thighs bulging out at the hips, eye domes moved back onto
the top of the head and out to the edge so they bulge out of the silhouette, a lid crease and a soft highlight (no
pupil, like the liked foes have no eyes), a wide pale lip round the front, glands behind the eyes, softer mottling.
In the arena the olive-green version melted into the Wildwood floor, so it went to a warmer toad brown. Kept.

**Scorpion.** v1: good silhouette, but the tail was five separate balls, the "pile of primitives" the designer
rejects, and the head shield had a dark spot that read as a nose. v2: the tail is one tapering curl with its segment
joints painted on inside it (at first drawn on top, which put bumps in the outline; moved inside the form's clip), the
spot became a faint groove. Kept.

## 3. The pieces (19)

All in `art/r24/e24-beasts/`, built by `tools/e24-beasts/beasts.py` (bears, toad, scorpion), `beasts2.py` (boars,
rats, panther, stag), `beasts3.py` (bat, vulture, lizards, centipede, owlbear), `beasts4.py` (redos). Top-down,
facing +y, 220 box, no outline inside (the game adds it), part groups named like today's foes (#back, #arm-l/#arm-r,
#legs, #wing-l/#wing-r, #body). Suggested drawn size (game units for the 220 box) is in `tools/e24-beasts/shots.sh`.

| Piece | What it is | What makes it different |
|---|---|---|
| bear | Brown bear | The wolves' ruff and snout made heavy: big round skull, round ears, four short cream claws |
| cave-bear | Grey cave bear | Shape change, not a recolour: a spiky dire-wolf mane, pale spine ridge, longer domed skull, three scars |
| war-bear | Armoured war bear | Riveted three-lame iron back-plate with two spikes each side, an iron chamfron down the snout |
| owlbear | Owl-headed bear | Bear body, three rows of scalloped feathers for a mantle, swept ear tufts, a big pale hooked beak |
| toad | Giant toad | Squat round body, eye domes bulging out at the front corners, folded thighs, tucked webbed feet, pale lip |
| scorpion | Desert scorpion | One tapering curled tail with segments painted in, dark sting, heavy pincers, thin dark legs |
| thornback | Redo of today's boar | Two rows of pale thorns down a bristle ridge, a bristly ruff, a long wedge head, bigger tusks |
| tusker | Old tusker boar | No thorns: grey coat, big pale mane, a bristle crest, one torn ear, huge curling tusks |
| giant-rat | Real-art rat | One animal (not the stacked rat): heavy rump, bare pink S tail, pink-lined ears, ruff, pink paws |
| plague-rat | Sick rat | Ragged coat outline, a bald sore, a cluster of green boils, kinked tail, chewed ear |
| panther | Black big cat | Long and low, ghost rosettes, shoulder blades, round cat head, big round forepaws, long S tail |
| stag | Red deer stag | Slim waisted body, shaggy neck mane, long head, a wide crown of antlers (each one fused shape) |
| giant-bat | Giant cave bat | Wings spread with finger bones painted on, thumb claws, shaggy body, tall forward ears, pug snout |
| vulture | Griffon vulture | Long spread wings with five fingered dark primaries, pale ruff, bald pink head, pale hooked beak |
| monitor | Monitor lizard | Sprawled bent legs with three-toed feet, S tail, staggered pale spots, forked tongue |
| basilisk | Monster lizard | The monitor grown: six legs, a serrated gold spine ridge, a crown of horn spikes behind the skull |
| centipede | Giant centipede | One tapering S body with plates and joints painted in, yellow legs, red head, fangs, antennae |
| croc | Redo of today's croc ("Fix axe") | Same croc-man, real bearded axes (wooden haft, iron head, bright edge, blade out), longer snout |
| scarab | Redo of today's scarab | Thin jointed legs (today's were thick tubes), toothed digging forelegs, a toothed head rake, grooved wing cases with a soft blue cast |

Dropped: a **cobra** redo (three tries: the spectacle mark read as a face, then the coil turned into a lump or
showed a hole; never clearly better than today's) and a **jackal** redo (it came out as today's jackal with beads;
not clearly better). Today's art should stay for both until someone has a real idea for them.

## 4. Critique as the pool widened

- Boars: the first thornback was narrow and its head ran into the body; today's boar beside it had more mass. Widened
  the body, gave it a bristly ruff so the head sits apart, bigger tusks. The tusker's first crest was a black smudge
  that read as a hole; made it a lighter bristle ridge.
- Plague rat: polka-dot sores and boils looked cheap, and a tufted coat put hair-thin spikes in the outline. Wrote a
  `ragged()` coat (soft clumps, no thin spikes), one big sore, one cluster of boils.
- Panther: first try was a black slug (no paws, tiny lumps for ears). Added broad shoulders over two big forepaws, a
  bigger round head with real ears, ghost rosettes, lighter slate so it reads on dark floors.
- Stag: read as a log (pale rump disc looked like a cut end). Waisted body, small rump patch round the tail, neck
  mane, bigger head.
- Vulture: wings folded up behind read as raised hands, and the neck plus beak read as a carrot. Wings spread with
  fingered primaries; a short neck, a round bald head, a hooked beak.
- Basilisk: cone spikes read as party hats and a gold star blob. A serrated gold ridge (one form) and a horn crown.
- Owlbear: dark beak vanished, ear tufts read as cat ears; pale big beak, paler barred head, tufts swept out.
- Croc: first redo shrank the head and gave the eye bumps lid creases (a sleepy face); restored the big long snout
  and plain bumps.
- Cave bear: first version was a grey recolour with a barely visible ridge, exactly the "slight recolour" the
  designer rejects; gave it the mane and a pale ridge.
- War bear: first armour (a band plate and a brow cap) read as goggles and a moustache; replaced with a back-plate
  with side spikes and a snout plate.

## 5. What still looks off

- Owlbear: the ear tufts are plain triangles; they still lean "cat" at full size (fine at game size).
- Vulture: wings are a little board-straight; the bat beside it is the stronger flyer.
- Basilisk: green on the Wildwood floor is low-contrast; the outline carries it. A desert or cave floor suits it.
- Thornback vs today's boar is a modest gain, not a night-and-day one.
- Toad: reads, but is the plainest of the set in colour.

## 6. Favourites

Bear, panther, centipede, giant rat, scorpion, croc redo (the axes finally read).

## Pictures

`docs/clips/e24-beasts/`: `<name>.png` (large, with the game's outline), `<name>-arena.png` (game size in the
Wildwood arena beside the Paladin, the Archer and a liked wolf; redos beside today's version),
`<name>-vs-today.png` for the redos, `study/` for the study and critique steps. Draft deck:
`tools/riffle/decks/r24-e24-beasts.json` (not sent).
