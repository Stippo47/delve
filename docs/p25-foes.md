# p25-foes: polishing the weakest round 25 foes (round 25, art only)

Each round 25 enemy lane listed its own weakest pieces. This lane took them one by one, studied each beside the bar
(the liked wolves, Ent, Wisp, Troll, the approved heroes, and the lane's own approved pieces), critiqued, and redid it in
place with that lane's own tools, so the style stays the lane's. Nothing is wired into the game; no game file changed.

- Same file names: `art/r25/r25-beasts/`, `art/r25/r25-folk/`, `art/r25/r25-arcane/` (+ `elementals/storm-*.svg`).
- Built with each lane's builder: `tools/r25-beasts/{bears,hunters,shells,kit}.py`, `tools/r25-folk/{undead25,folk25b}.py`,
  `tools/r25-arcane/src/{wild25,elem25}.py`; every change is commented `(p25-foes polish: ...)` in the source.
- Pictures through each lane's own `page.html` + `shots.mjs` (the game renderer, js/parts.js, its ink outline):
  `python tools/p25-foes/shoot.py <beasts|folk|arcane> big <out-prefix> <name> ...` (port 9121).
- After pictures replace the lane's own (`docs/clips/r25-<lane>/<name>.png`, git-ignored); before pictures are kept in
  `docs/clips/p25-foes/before/`; side-by-side boards `docs/clips/p25-foes/<name>-before-after.png`
  (`python tools/p25-foes/pair.py`); every try in `docs/clips/p25-foes/work/v<N>-<name>.png`.
- Re-rendered too: beasts arena-bears/hunters/shells and centipede-parts.mp4; folk arena-skeletons/flesh/beasts-spirits/
  folk-b and work/cmp-zombie-bloated, cmp-wraith; arcane arena-elements-b, arena-wild, thumbs, all three storm heads.
- Decks updated (not sent): `tools/riffle/decks/r25-r25-{beasts,folk,arcane}.json`, item text starts "Polished:";
  all three pass `riffle check` (with the lanes' other pictures copied into this worktree's git-ignored clips).

## Piece by piece

| Piece | Fault (the lane's own words) | What changed | Tries |
|---|---|---|---|
| War bear | lames read as armadillo bands | The three equal steel bands are gone. A war mount's dress instead: one red cloth caparison laid over the back, following the body, its sides hanging just past the body's edge in rounded dags, a dark hem and a gold trim painted flat; the steel brow plate kept. Reads "armoured war beast" in the arena. A steel collar strap (v1) read as a tube top; a gold ring emblem (v2) read as an eye: both dropped. | 3 |
| Owlbear | cuffs a zigzag band | The wrist cuffs are four round feather scallops (arc-cut, the mantle's own scallop), pointing to the toes. Pointed lobes (v1) still read zigzag. | 2 |
| Stag | rump | The rump was a plain round end with a dark peg tail. Now the body has haunches (narrower waist), a pale rump patch round the tail reaching the body's back edge (so it reads as coat colour, not a hole), and a short tail out of it. A full-width pale band (v1) read as a cut log end, a heart-shaped patch (v2) as a sticker. | 3 |
| Scarab | shell still squarish | Wing cases one rounded egg, broadest just behind the middle, the back a full curve; grooves follow it; the shield behind the head rounder. Legs, head, colours kept. | 2 |
| Centipede | feelers at both ends | Head end: a broad rust head shield wider than any segment, two big dark fangs, long thin amber antennae opening forward in a narrow V. Tail end: the plate tapers, its two legs short, thin, body-dark and held close. Middle pieces are now truly identical (they had shrunk toward the tail). Wide curling antennae (v1) read as pincers; v2 ran out of the 220 box. Film re-made. | 3 |
| Bloated zombie | rips plain lens shapes; weakest undead | Lumpy swollen body (heavier flanks), the shambler's shirt over it, burst in three real tears: uneven torn outlines of different sizes, the swollen skin domed up through each (lit like the hands so it bulges), a dark torn edge. Tried and dropped: bare livid back with the shirt ridden up (read as a turtle shell / a boulder), cloth flaps in the tears (read as a face), saw-tooth edges (fussy). | 7 |
| Bone golem | beige lump at game size | Now a cage of bone over a dark hollow: four pairs of thick ribs sweeping from a spine of big vertebrae, the hump's rim of fused bone and its knobs kept, the skull bigger. The light/dark of bone over shadow carries it at game size. Seams gone. | 1 |
| Wraith | cute rather than frightening | Peaked hood, torn cloak and train in long points, the face a narrow skull deep in the hood with its brow in shadow, slanted dark sockets, a nose hole, no mouth; long bony fingers in place of mitten hands. Dark nails (v2) were smudges at game size: dropped. | 2 |
| Goblin pot-helm | pot looks like a bowler hat | An upturned saucepan: round (not a wide oval dome), its rolled rim a darker ring all round, the flat base a paler disc, the long handle with its hanging hole and two rivets. The dark brim band at the front (the bowler) is gone. | 1 |
| Kobold | plainest beast-folk | Its own things, each a big shape: swept-back horns from the crown, a thin tail straight back (#back, its own part), a bulging loot sack on its back tied off with a tuft; the stripe down the crown gone (no line down a head). Bent-pipe horns (v1) redone. | 3 |
| Bramble brute | rose-hip head reads as a tomato | The head is a knot of the bramble's old wood (the same wood as its hands), a blunt wedge, with two short hooked thorns growing from its back corners like horns. Long thin thorns (v1) read as tusks; three crown thorns (v3) read as a face: dropped. Rose moved off the horn. | 3 |
| Storm elemental | spikiest thing at game size | Five long bolts became two medium bolts forking out past the back plus a short bolt gripped in each fist (only the point shows); the thunderhead trails back in heaped billows, so the outline is the cloud's, like the fire trails its tongues. Shorter still (v1) lost its punch. All three heads re-rendered on it. | 2 |
| Storm head B | weakest head (a small pale cloud) | A big round billow of pale storm cloud, clearly lighter than the body, side billows swept back, the storm's own bright core set in its front (head A's core, smaller), so it reads as a head with the lightning inside. | 1 |
| Sporeling | plain | **Not changed: I could not make it better.** Tried: a wavy cap with a dark umbo and two sprouts (the dark centre read as a hole, the sprouts as frog eyes); a clump of three caps (Mickey Mouse ears, even lopsided); a torn white veil fringe (a spiky sun/gear); two small kin caps on its flanks (bubbles). The lane's plain violet cap stays. It probably needs a design call: a small face under the cap like the pixie's (the lane chose "no face" for the mushroom folk), or a different mushroom altogether. | 5 |

## Still off, said plainly
- Bloated zombie: much better than lenses, but it is still a round purple-shirted ball at game size; the tears carry it.
- Kobold: the sack's tied tuft can read as a bone end at a glance.
- Storm head B: the small bright core at its front can read as a nose on a pale face if you look for one.
- Wraith: the face reads as a skull mask (menacing, which was the aim), not as flesh.
- War bear: a direction change (cloth instead of plate); if the designer wants steel barding back, the steel brow
  plate shows the language to extend.
