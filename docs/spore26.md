# spore26: sporeling directions to pick from (round 26, art only)

The sporeling is the one round 25 foe that resisted polishing. The designer on it: "No arms. Overall a little strange".
Round 25's answer (a plain violet cap, a lip of gills, two mitts) read as plain; p25-foes tried four more ways and each
read as something else (wavy cap: a hole and frog eyes; a clump: Mickey ears; a veil: a gear; small caps: bubbles).
So instead of a sixth guess, this lane made genuinely different directions (A1, A2, B, C, D) for the designer to pick from, with
the current one kept as option 0.

Nothing is wired into the game; no game file changed. `art/r25/r25-arcane/sporeling.svg` is untouched.

- SVGs: `art/r25/r25-arcane/sporeling-a1.svg`, `-a2`, `-b`, `-c`, `-d` (game size 74 units; option 0 is 82).
- Builder: `tools/spore26/spore26.py` (on the r25-arcane lane's own kit, `tools/r25-arcane/src`: one soft top-left-lit
  fill a shape, a darker right side, contact shadows, the game grows the ink outline). `python tools/spore26/spore26.py
  shots` rebuilds the SVGs and the pictures.
- Pictures (git-ignored, through the game renderer js/parts.js in headless Edge, dpr 3; `tools/spore26/page.html` +
  `shots.mjs`, copies of the r25-arcane ones on port 9142, refs may carry their own size):
  `docs/clips/spore26/sporeling-{0,a1,a2,b,c,d}.png` (large, then game size in four facings beside the toadstool brute,
  the liked Ent and Wisp, on a light and a dark floor), `docs/clips/spore26/lineup.png` (all five beside the same three),
  every try in `docs/clips/spore26/work/v1-` to `v6-` and `r2-`; the dropped spotted A in `work/sporeling-a-spotted.{svg,png}`.
- Draft deck (not sent): `tools/riffle/decks/r26-spore26.json`.

All four keep to the lane's rules: one fused form a part, matte, no arms (mitts or feet only), no glows, no eyes.

## The options, critiqued honestly

| Option | What it is | What works | What is off |
|---|---|---|---|
| 0 (kept) | Round 25's plain violet cap, a lip of gills, two mitts | Plainly a mushroom once the gills show; quiet | Plain: at game size a violet disc with two dots. The designer's "a little strange" was never answered. |
| A (dropped after lead review) | The heroes' face under a round violet cap with big pale spots | Read best of the first four | Too close to a well-known game's mushroom helper (round spotted cap over a small face): the game must not look like a copy. Removed from the deck; kept in `work/`. |
| A1: face under a wide gilled cap | The same face (heroes' head in pale mushroom flesh, their mouth, no eyes) under a broad, low umbrella cap of muted ochre, much wider than the head; the cream gills show as a fringe round the face (the brute's gill lip, the family mark); faint short streaks on the cap; two mitts. No spots. | Reads as a mushroom with a front; the gill fringe says "mushroom" at once at large size; a shiitake look, its own and not the helper's | At game size the wide brown cap can read as a bread roll or a bean; the gill fringe shrinks to a pale line. Ochre loses the violet family colour. v1's streaks all left one point and read as whiskers: now short and faint. |
| **A2: face under a peaked cap** (my pick) | The same face under a tall peaked cap of muted violet (a liberty cap) leaning back, so its point trails out behind; a darker ring painted round the brim; faint streaks up toward the point; two mitts. No spots. | The clearest outline and facing of all six at game size: the point shows which way it walks from any side; nothing else in the game has this shape; no copy reading | Can read as a garlic bulb or a gnome's hat at a glance. The brim ring is faint at game size. |
| B: a puffball | A different mushroom: a round puffball whose pale skin has cracked into big irregular plates over the tan flesh beneath (painted flat, squeezed toward the rim so they follow the ball), two mitts | Its own silhouette and colour, clearly not the brute; the crackle carries at game size | Reads as a turtle shell or a football at a glance, even with the cracks irregular (v2's even tiles were a plain turtle shell). Few people know cracked puffballs, so "mushroom" does not come through by itself. No front. A couple of thin plate slivers remain along the rim on one side. |
| C: all cap, tiny feet | Mostly cap: a broad violet bell cap ribbed with grooves round its margin, only two tiny feet showing under its front edge, no hands | Simplest; the grooves say "mushroom cap" at large size; the feet give it a waddle (they are the arm parts, so the attack is a little stomp) | Closest to 0 and nearly as plain: at game size the grooves blur into a dark violet bun and the two feet read as a beetle's. Tried first as a shaggy inkcap (white with brown scales): an egg with flecks (v3), then a cookie or cauliflower in a bowl (v4); a pale margin band (v5) made the cap read as a hollow dish. |
| D: an earthstar (my own idea) | A real mushroom: a soft violet spore ball sitting in a star of six thick blunt rays (its outer skin, split and peeled back), which it walks on; no hands | The strangest of the four in a good way: unmistakably a creature of its own, nothing else in the game is shaped like it; a big clear silhouette at game size | Reads first as a flower or a sheriff's star, not a mushroom (the earthstar is little known). Same from every side: no front, so its facing never shows. The rays as legs would want procedural animation to sell the walk. |

## My pick: A2
After the lead's review dropped the spotted A (too close to another game's character), A2 is the option that reads as
both a mushroom and a creature with a front at game size, in the heroes' language (face, fists, as the pixie got), with
an outline nothing else in the game has. A1 is the softer, more ordinary mushroom person. D is the most original if
the designer wants the sporeling odd on purpose.

## Deck
An options card holds at most four, so it carries A1, A2, B and D; C (nearly as plain as 0) and 0 are in the spread
with all six side by side.

## Not done
No game wiring, no animation. Cap colours, the ring and streak strength on A1/A2 are first choices, easy to change.
