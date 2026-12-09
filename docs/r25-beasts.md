# r25-beasts: the beasts redone (round 25, art only)

Lane r25-beasts redoes round 24's e24-beasts with every designer note (`~/Dev/delve-wt/r25-notes/r24-e24-beasts.txt`)
and the round 25 lessons (`COMMON-r25-art.md`). Nothing is wired into the game; no game file is changed.

- Art: `art/r25/r25-beasts/<name>.svg` (220 box, facing +y, no outline inside: the game adds it).
- Builders: `tools/r25-beasts/` — `kit.py` (shared: profile bodies, fitted bands, toed paws, segmented chains),
  `bears.py`, `hunters.py`, `vermin.py`, `shells.py`, `croc.py`, `extra.py` (the unreviewed four, edited from their
  round 24 source line by line).
- Pictures: `tools/r25-beasts/page.html` + `shots.mjs` (copied from e24-arcane): every picture is drawn by the game's
  own part renderer (`js/parts.js` loadArt / getRig / paintRig), its ink outline, in headless Edge. No SVG filter
  outline anywhere. `jobs.py` writes the job list; `j-films.json` the films.
- `docs/clips/r25-beasts/` (git-ignored): `<name>.png` (large, then game size in four facings on a light and a dark
  floor), `arena-<group>.png` (game size in a themed room beside the Knight, Rogue, Archer and the liked wolves),
  `<name>-parts.mp4` (the separate parts moved by a test pose sequence), `study/` (references and round 24 rendered
  by the game renderer), `work/` (the tries).
- Draft deck: `tools/riffle/decks/r25-r25-beasts.json` (passes `riffle check`; not sent).

## 1. Why round 24 fell short (study/refs.png, study/r24-*.png beside the wolves)

- **Lines down the middle of heads** on every animal (bear snout, boars, stag, rats, toad back, bat, monitor,
  scorpion head): the wolves' snout stripe is theirs; copied onto everything it read as a seam ("Idk about this line
  down the middle of the head for all of the animals").
- **Pieces that sit on top instead of growing out of the form** (lesson 4): the bear's pale snout pill, its claws as a
  separate row that didn't meet the toes, the war bear's back-plate and snout strip floating over the fur, the stag's
  antlers rooted on the neck behind the head, the thornback's thin tusks stuck to the head's sides.
- **Stacked layers** (lesson 3/7): the toad's mottling + shaded warts + shaded glands + a stripe, piled; the owlbear's
  three stacked feather clouds; fingers drawn one by one on the toad.
- **Shine** (lesson 2): eye highlights on the toad, a white dot on the vulture's head and the rat's nose, sheen ovals on
  the scarab.
- **Animated parts baked in** (lesson 9): curled S tails on rats, panther, monitor; a curled one-piece scorpion tail; no
  tongue; pincers on arms.
- **Detail centred** on the boars' backs (a single strip of thorns or crest down the spine).

## 2. Every designer comment, and what changed

| Piece | Note (word for word) | What I did | Picture |
|---|---|---|---|
| Bear | "Don't like snoot." | The pale snout pill is gone: the head is one moulded form, a wide skull tapering into a rounded muzzle, the muzzle painted paler; no stripe. | bear.png |
| Bear | "Claws don't actually line up." | New toed paw (`kit.toe_paw`): the pad's front edge is four toes and each claw comes out from under one toe, all the same length, all pointing the paw's way. | bear.png |
| Bear | "Maybe bigger wider head" | Skull half width 34 -> 41, longer, the ears moved out to its top corners. | bear.png |
| Cave bear | "Too spikey mane. As well as previous notes" | The pointed tufted mane and spiky spine ridge are gone: a heavy mane of soft rounded clumps, lighter than the coat; the bear's new head and claws; three painted scars. | cave-bear.png |
| War bear | "Doesnt line up with body well. Just sits on top" | The barding is cut from the body itself: three lames whose side edges are the body's own edge (a hair proud), their overlap painted, rivets in symmetric pairs; the brow plate is the skull's own outline back of the brow, pointing down the nose. Side spikes and the snout strip are gone. | war-bear.png |
| Owlbear | "Mane and body a bit off." | One feather mantle (its scallops are feather tips) with two rows of tips painted inside, not three stacked shapes. | owlbear.png |
| Owlbear | "Head could be better." | A round owl head with a pale heart-shaped face at the front and a hooked beak growing from between its halves; ear tufts are three feathers fanned out and back (no cat triangles); no stripe. | owlbear.png |
| Owlbear | "Claws are just ok." | Three dark talons out of three toes (the toed paw). | owlbear.png |
| Owlbear | "Tail feathers?" | A fan of five tail feathers as #back. | owlbear.png |
| Owlbear | "Feathers on claw cuffs." | One band of feather tips over each wrist, pointing to the toes. | owlbear.png |
| Stag | "Antlers not on head." | Each antler (one shape with its tines) roots on the top of the skull and sweeps out and back; the head is bigger to carry them. | stag.png |
| Stag | "Ears also seem off and tail" | Leaf ears out to the sides below the antlers (tucked under the skull, not under the antlers); a short tail straight back (#back) with a small pale rump patch painted round it, in place of the pale blob. | stag.png |
| Thornback | "Back detail is too centered." | Nine big thorns in three staggered rows across the whole back, each leaning back and out from where it stands; no spine strip. | thornback.png |
| Thornback | "Tusks look off how they attach to head" / "Old tusks are def better" | Today's boar's tusks, copied path for path from `art/enemies/boar.svg`, drawn the way today's boar draws them: out from under the snout disc. | thornback.png |
| Old Tusker | "Same as prev." | A broad saddle of pale bristles painted over the shoulders and back (no crest down the middle); today's tusks grown 1.3x from their roots, still under the disc. | tusker.png |
| All | "Idk about this line down the middle of the head for all of the animals." | Removed from every head (bear, bears, boars, stag, rats, owlbear, scorpion, bat, monitor, panther). | all |
| Giant rat | "Tail bad. The tail should also be straight back. Procedural animation handles it like how done now" | The tail is four parts laid straight back (#back-tail-1..4, 1 at the root, each pivoting at its root joint, each tucked under the one before), the same four points today's springy rat tail (`render.js drawTail`) trails. | giant-rat.png, giant-rat-parts.mp4 |
| Giant rat | "Idk but nose feels a bit off" | Pink nose leather on the very tip of the snout, a little proud of it, a soft notch at the top; the highlight dot is gone; the head comes to more of a point. | giant-rat.png |
| Plague rat | "Same" | Same tail parts and nose; its ragged coat, sore, boils and chewed ear kept. | plague-rat.png, plague-rat-parts.mp4 |
| Toad | "Ooo. Needs work but as a base. Good." | Kept its build: squat fused body, thighs, eye bumps, pale lip. | toad.png |
| Toad | "too much detail in hands and feet ... More like a webbing ... just an indent in gaps of fingers and toes. Better hands" | `webfoot()`: one paddle per hand and foot, its front edge rounded toe ends with only a shallow indent between; no arm (lesson 8), the hands come out from under the body. | toad.png |
| Toad | "Details on body feels off especially when they are layered." | Markings are paint on the skin, flat, no shadows: soft mottles, small warts, the glands; no stripe; nothing stacked. Eye bumps have no shine. | toad.png |
| Toad | "I want an open mouth version." | `toad-open.svg`: the lower jaw hangs open in front of the head (#jaw), the dark mouth inside. | toad-open.png |
| Toad | "And a separate Tongue model that will protrude out when animating." | #front-tongue: its own part lying straight in the open mouth, under the head; it slides straight out (pose dy up to ~95) and its back end stays hidden under the head. | toad-open-parts.mp4 |
| Scorpion | "the tail needs special consideration/ be separate so it can animate striking." | Tail in six parts (#back-tail-1..5 + the sting #back-tail-6), laid straight back, pivots at the joints. The film rears it up over the back and stabs past the head; parts raised over the body get their own outline (lesson 11). | scorpion-parts.mp4 |
| Scorpion | "Claws are off. Probably no arms on claws" | The pincers grow straight from the head's front corners (#arm-l / #arm-r, pivot at the hand's base): swollen hand, a long fixed finger and a short moving one, dark tips. No arm segments. | scorpion.png |
| Centipede | "BAD" | Redone from nothing as parts that repeat: #head (shield, two dark hooked fangs, antennae in a V), #seg-1..6 (one identical middle piece: a plate with its back edge painted darker and one pair of legs), #tail (two long trailing legs). Straight; the film snakes it. Muted chestnut and amber, not round 24's red and yellow. | centipede.png, centipede-parts.mp4 |
| Croc | "Worse" | Today's croc kept byte for byte except its two axe heads: the rust blotches and the pale streak down each edge (a line highlight) removed, the blade filled plain matte steel. | croc.png |
| Scarab | "I like body more on new. Legs and head more on old. ... merge into 1" | Round 24's body (grooved wing cases, blue cast, shield) with today's six legs and today's mandibles, paths copied as they are; today's head grown into one broader head plate in today's teal. Sheen ovals removed. | scarab.png |
| Eye glows (brief) | | No piece has an eye glow or a shine dot on an eye. The toad's eye bumps are plain. | |

## 2b. Lead review fixes (before the designer)

- **Stag**: the antlers still rooted behind the head. Now the head is bigger (skull half width 23) and each antler
  starts from a round base inside the skull's outline on the crown, the beam going out to the side and then back;
  the ears sit out to the sides below them. The pale rump oval (it read as a hole) is gone.
- **Toad** (and toad-open): it read as a flat olive box. Now a darker saddle over the back, a pale throat that wraps
  round the whole front edge, five big warts painted flat (the small dots and dark blotches are gone), and eye domes
  on top of the head with a darker lid line (no shine). The webbed hands and feet are kept.
- **Bear** (and cave bear, war bear, which share it): three bigger white claws per paw, one out of each toe, the
  wolves' claw colour.

## 3. The ones the designer didn't reach

Same lessons, nothing else changed (`extra.py` edits their round 24 source line by line):
- **Panther**: tail straight back in five parts; no muzzle line; its nose had a pink dot that reads as a red eye at
  game size: now the wolves' nose. Shoulder-blade light patches made fainter (they read as shine).
- **Monitor**: tail straight back in five parts (bands painted per part); no head line.
- **Giant bat**: no head line. **Vulture**: no shine spot on the bald head.
- **Basilisk: cut.** It was the monitor with two more legs, a gold ridge down the exact centre of the back (the
  "too centred" fault) and a horn crown that read as a party hat at game size; I could not make it more than a
  recoloured monitor with clutter.

## 4. Moving parts (for the game, when wired)

Layer names follow the game's rule (`/^(arm-|back|front|top)/` + data-pivot = a moving part, shadows handed down):
- Tails in parts: `back-tail-1..n`, 1 at the root, pivot at each part's root joint, laid straight back; drawn tip
  first so each overlaps the one behind. A spring chain like `render.js drawTail` can set each part's angle and
  move its pivot to the end of the one before (the preview's `chain()` in `page.html` does exactly that).
  Rats 4, panther 5, monitor 5, scorpion 6 (6 = sting).
- Toad tongue: `front-tongue` in `toad-open.svg`, pose `{dy}` forward. The game would swap `toad.svg` for
  `toad-open.svg` while it attacks.
- Centipede: `head`, `seg-1..6`, `tail`; the middle piece is the same every time, so a longer centipede is more
  copies of it.
- A part raised over the body (the scorpion's tail in a strike) wants its own outline: the preview paints it as a
  second pass after the rest (`page.html` frame(), pose.over). The game's paintRig inks all parts together today.

## 5. What still looks off

- The straight tails are the rig's neutral pose; standing still in a picture they look stiff (the scorpion and the
  monitor most). In game they are meant to be posed by the spring chain; the films show that.
- The war bear's lames are plain and wide; at game size it reads "armoured bear", at full size a bit like an
  armadillo's bands.
- The owlbear's cuffs are a zigzag band; rounder feather tips might be better.
- The centipede's head and tail ends both carry a pair of long feelers (true to life), so at a glance it can read
  either way round; the head's colour and fangs carry it.
- The scarab's body is round 24's squarish shell; today's was rounder.

## Polished afterwards (lane p25-foes)

The weak pieces named above were redone in place by lane p25-foes (docs/p25-foes.md): war bear (red cloth caparison,
not armadillo bands), owlbear cuffs (round scallops), stag rump (haunches, pale rump patch, short tail), scarab (one
rounded egg shell), centipede (unmistakable head end, short close tail legs).
