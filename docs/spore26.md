# spore26: sporeling directions to pick from (round 26, art only)

The sporeling is the one round 25 foe that resisted polishing. The designer on it: "No arms. Overall a little strange".
Round 25's answer (a plain violet cap, a lip of gills, two mitts) read as plain; p25-foes tried four more ways and each
read as something else (wavy cap: a hole and frog eyes; a clump: Mickey ears; a veil: a gear; small caps: bubbles).
So instead of a sixth guess, this lane made four genuinely different directions for the designer to pick from, with
the current one kept as option 0.

Nothing is wired into the game; no game file changed. `art/r25/r25-arcane/sporeling.svg` is untouched.

- SVGs: `art/r25/r25-arcane/sporeling-a.svg`, `-b`, `-c`, `-d` (game size 74 units; option 0 is 82).
- Builder: `tools/spore26/spore26.py` (on the r25-arcane lane's own kit, `tools/r25-arcane/src`: one soft top-left-lit
  fill a shape, a darker right side, contact shadows, the game grows the ink outline). `python tools/spore26/spore26.py
  shots` rebuilds the SVGs and the pictures.
- Pictures (git-ignored, through the game renderer js/parts.js in headless Edge, dpr 3; `tools/spore26/page.html` +
  `shots.mjs`, copies of the r25-arcane ones on port 9142, refs may carry their own size):
  `docs/clips/spore26/sporeling-{0,a,b,c,d}.png` (large, then game size in four facings beside the toadstool brute,
  the liked Ent and Wisp, on a light and a dark floor), `docs/clips/spore26/lineup.png` (all five beside the same three),
  every try in `docs/clips/spore26/work/v1-` to `v6-`.
- Draft deck (not sent): `tools/riffle/decks/r26-spore26.json`.

All four keep to the lane's rules: one fused form a part, matte, no arms (mitts or feet only), no glows, no eyes.

## The options, critiqued honestly

| Option | What it is | What works | What is off |
|---|---|---|---|
| 0 (kept) | Round 25's plain violet cap, a lip of gills, two mitts | Plainly a mushroom once the gills show; quiet | Plain: at game size a violet disc with two dots. The designer's "a little strange" was never answered. |
| **A: a face under the cap** (my pick) | A little mushroom person, built the heroes' and the pixie's way: the heroes' head in pale mushroom flesh with their mouth (no eyes), a broad violet cap over the back of it overhanging the sides like a brim, three big soft pale spots on the cap, two mitts | Reads at once at game size as a small mushroom creature, on both floors; it has a front and a back (the face shows which way it walks), which 0, C and D lack; it speaks the heroes' language (face, fists) like the pixie, so it sits with the approved art; clearly kin to the brute (cap, mitts, flesh) without being a small copy (violet, a face, its own size) | The best-known version of this idea is a famous plumber game's mushroom helper: it will read as that family. Spots echo the brute's (pale violet, fewer and bigger, so a family mark rather than a copy; dropping them leaves a violet helmet). The cap's contact shadow on the face reads as a band under the brim at large size (softened from v1). |
| B: a puffball | A different mushroom: a round puffball whose pale skin has cracked into big irregular plates over the tan flesh beneath (painted flat, squeezed toward the rim so they follow the ball), two mitts | Its own silhouette and colour, clearly not the brute; the crackle carries at game size | Reads as a turtle shell or a football at a glance, even with the cracks irregular (v2's even tiles were a plain turtle shell). Few people know cracked puffballs, so "mushroom" does not come through by itself. No front. A couple of thin plate slivers remain along the rim on one side. |
| C: all cap, tiny feet | Mostly cap: a broad violet bell cap ribbed with grooves round its margin, only two tiny feet showing under its front edge, no hands | Simplest; the grooves say "mushroom cap" at large size; the feet give it a waddle (they are the arm parts, so the attack is a little stomp) | Closest to 0 and nearly as plain: at game size the grooves blur into a dark violet bun and the two feet read as a beetle's. Tried first as a shaggy inkcap (white with brown scales): an egg with flecks (v3), then a cookie or cauliflower in a bowl (v4); a pale margin band (v5) made the cap read as a hollow dish. |
| D: an earthstar (my own idea) | A real mushroom: a soft violet spore ball sitting in a star of six thick blunt rays (its outer skin, split and peeled back), which it walks on; no hands | The strangest of the four in a good way: unmistakably a creature of its own, nothing else in the game is shaped like it; a big clear silhouette at game size | Reads first as a flower or a sheriff's star, not a mushroom (the earthstar is little known). Same from every side: no front, so its facing never shows. The rays as legs would want procedural animation to sell the walk. |

## My pick: A
It is the only option that reads both as a mushroom and as a creature with a front at game size, and it fits the
approved art's language (the heroes' face and fists, as the pixie got). D is the most original if the designer wants
the sporeling to be odd on purpose; it would need a front (a pore or a lean) and an animated walk on its rays.

## Not done
No game wiring, no animation. Spot layout, cap colour and the face's flesh colour on A are first choices, easy to change.
