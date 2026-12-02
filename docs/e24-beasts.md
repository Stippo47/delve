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
