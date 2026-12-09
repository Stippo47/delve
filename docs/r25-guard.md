# Round 25, lane r25-guard: shields, hand guards and charms, done again

A redo of round 24's lanes a24-shields and a24-charms after the designer's review ("go back through everything and do it
right ... Compare to already approved work"). Nothing is wired into the game; only `js/gear-shields.js` and
`js/gear-charms.js` changed (no game file imports either).

- Pictures: `docs/clips/r25-guard/` (git-ignored). `shields/<id>.png` (109) and `charms/<set>-<id>.png` (130), one item
  each: the piece alone and large, worn by the plain person large, and worn at game size (iPhone 11) in four facings on
  grass and on a dark floor. Every picture is drawn by the game's own renderer (js/parts.js loadArt/getRig/paintRig, the
  game's ink outline) in headless Edge: `tools/r25-guard/page.html` + `shots.mjs`. No SVG filter outlines anywhere.
  Also `arena/shields.png`, `arena/charms.png` (redone pieces beside approved heroes in a game room), `anchors/*.png`
  (the effect anchors), `first3/` (the first three beside the references), `study/` (references beside round 24).
  `_check/` holds contact sheets for my own checking only.
- Draft deck: `tools/riffle/decks/r25-guard.json` (24 cards, topic art, stack r25-art; `riffle check` passes, every
  card fits). Not sent. Built by `python tools/r25-guard/deck.py` (also cuts each item's square thumb).
- Re-render: `node tools/r25-guard/shots.mjs tools/r25-guard/shields-jobs.mjs [filter]`, `charms-jobs.mjs`,
  `extra-jobs.mjs` (anchors, arenas).

## Why round 24 fell short (from the study pictures, study/heroes-a.png beside study/r24-a.png)

The approved bearers (Paladin, Dame, Bulwark, Tower) draw a shield as: the body in the rim's metal with a soft fill;
the field painted flat inside it; ONE hard dark step over the whole right half, rim included; then a boss that is a
plain disc. Round 24 broke this in six ways, all of which the designer named somewhere:

1. A light stroke offset inside the rim made the "crescent shading" and the "rim highlight on the blue".
2. A glint ellipse on every metal (the "small highlight of metal rim on top left"), dome gradients with hot spots on
   bosses and studs ("The part in the middle feels a bit odd ... all of them"), hammer dents ("weird grey detail").
3. Contact shadows of bands, cleats and hinges fell past the shield's edge onto the floor: the "small weird bits of
   shading" (their drawing over the crude kite circles exactly these), the barrel's "brown blobs", the door's
   "floating" metal.
4. Emblems carried a drop shadow, so they read as extrusions, not paint.
5. Studs were spaced along the outline from an arbitrary start, so they were not mirrored; extras (ridge over the
   emblem, corner caps as separate triangles, wings under a bar) were not lined up with each other.
6. Effects (glows, flames, sparkles, drips) were baked into the art. Charms: the same glints and glows, plus pieces
   hung far from the body, ear pieces at 1.25x hanging into the hands, hip pieces floating beside the fist.

The redo fixes these in the generators, so every family, grade, material, emblem and condition gets it, including
the ones the designer never reached.

## Shields: every comment, what I did, and the picture

| Comment (word for word) | What changed | Picture |
|---|---|---|
| Found shields GO, picked Plank, Barrel lid, Cellar door | Kept their design; notes below applied | shields/plank-0, barrel-0, door-0 |
| Pot lid: "Lid handle off. Overall shading meh." | Handle is one moulded bar on two feet; the light ring and dome knob are gone | shields/potlid-0 |
| Plank: "Brace only on top." | A second cross brace at the bottom, where the nails already were; braces end at the planks' edges | shields/plank-0 |
| Barrel lid: "Weird brown blobs at bottom sides." | The cleats and their shadows are clipped to the lid | shields/barrel-0 |
| Cellar door: "Metal looks like it's floating a bit with the shadow" | Hinge shadow 0.8 and kept on the door; hinges end at the door's edge | shields/door-0 |
| Buckler crude: "Middle weird." | The boss is a plain disc (no dome, no ring, no glint) | shields/buckler-0 |
| Buckler fine: "I don't understand the crescent shading ... Highlights feel off." | Crescent stroke and glints removed everywhere | shields/buckler-2 |
| Buckler grand: "Cool shape once again shading off" | Same shading fix; shape kept | shields/buckler-3 |
| Round crude: "Stitches?" | The rawhide lashing that read as stitches is now a plain rawhide edge | shields/round-0 |
| Round plain: "Almost good. Crescent shading ... small highlight of metal rim on top left should go." | Both gone | shields/round-1, first3/compare |
| Round fine: "Meh" | Cross emblem now flat paint split by the step; boss plain; studs mirrored | shields/round-2 |
| Round grand: "The part in the middle feels a bit odd ... all of them." | Every boss is a plain disc like the Bulwark's | shields/round-3 |
| Targe fine: "Overall whole line doesnt look like a targe" | Redesigned as a Highland targe: dark leather, brass nails in rings and spokes, a big brass boss, a spike on grand | shields/targe-0..3 |
| Targe grand: "Close to being good" | Same targe look, long spike kept | shields/targe-3 |
| Great round plain: "Rim too big and plain" | Rim 8 to 5; a painted band inside the rim | shields/aspis-0 |
| Great round fine: "Could be more interesting" | A bold eight-part painted field and a boss | shields/aspis-1 |
| Great round grand: "Small issues good shape" | The four rim straps (read as blobs) removed; bolts mirrored | shields/aspis-2 |
| Heater and kite GO (seven picked) | Kept; notes applied | shields/heater-*, kite-* |
| "What are those small weird bits of shading" + their drawing | Shadows never pass the shield's edge; bands end at the edge | shields/kite-0 |
| Heater plain: "rim highlight on the blue" | Gone | shields/heater-1 |
| Heater grand: "Gold triangles should be a part of the rim ... Crown is a bit odd" | Corner caps drawn into the rim (one piece, same paint); crown redrawn as one shape, smaller; the ridge that ran through it removed | shields/heater-3 |
| Kite plain: "Bump could maybe be a bit higher up" | Boss at the kite's widest point, high up; emblems sit below it | shields/kite-1, kite-2 |
| Kite fine: "Bolts on perimeter should be symmetrical." | Bolts placed down one side and mirrored, evenly spaced with one at the top | shields/kite-2 |
| Kite grand: "A few things off" | Ridge through the cross removed; studs mirrored; flat brow kept | shields/kite-3 |
| Tall: "highlight. Added accessories not lining up ... Colour and shading, alignment" | No highlights; bands, spines, bosses end at the rim; bolts mirrored; legion wings above the boss; pavise channel painted, emblem on it | shields/tower-*, pavise-*, scutum-*, oval-* |
| Tower plain: "Rim kinda big ... highlight on the top left perimeter" | Rim 6 to 4.5; no highlight | shields/tower-1 |
| Tower grand: "I see the vision but not executed great" | The field and rim now follow the battlement exactly (rim drawn as a band along the outline); studs mirrored | shields/tower-3 |
| Spiked fine: "Weird grey detail ... more small spikes in between big ones" | Hammer dents gone (oak face); a small spike between each pair of big ones | shields/spiked-0, spiked-1 |
| Guard wraps: "Mummy" | Three dark bands with skin between, not a bandaged hand | shields/guard-0 |
| Guard bracer: "Arm render below body. Top shading of bracer doesn't go all the way" | The guard's whole arm group now goes before #body, so the forearm runs under the shoulders; the bracer is one plain tapered cuff (no partial bands) | shields/guard-1 |
| Guard gauntlet: "Highlights are off" | No light lines on the plates, no glint | shields/guard-2, guard-3 |
| Wear: "Remove the lighter crack and the smaller offshoot crack" | One dark crack; it lies in the painted surface, under boss and bands | shields/cond-heater-cracked, cond-round-cracked |
| Wear: "Should not have in general" (arrows) | The arrows condition is removed | shields/cond-* |
| Emblem crescent: "Also sideways crescent" | Added a sideways moon beside the crescent; both are clean smooth shapes now | shields/emb-crescent, emb-moon |
| Emblems tree, flame: "Meh" | Redrawn: a lobed crown on a trunk with roots; a three-tongued flame | shields/emb-tree, emb-flame |
| Emblem eye: "shading makes them seem like ... extrusions. Less like paint" | No shadow under any emblem; flat paint split by the dark step | shields/emb-* |
| Magic touches: REDO, none | All baked touches removed. `fxAnchor(spec, build)` returns `{ line, point }` in the 220-box figure frame (line across the face inside the rim through the boss, point = the boss; a guard: across the fist, point = fist; build `null` = shieldSvg's frame) | anchors/shields.png |

## Charms: every comment, what I did, and the picture

| Comment | What changed | Picture |
|---|---|---|
| Pendant: "too far way from head ... weird how it's cheated up" | Pieces hang from y 148 (was 158), cord dips to 151: the cord is hidden under the head and the piece sits just past the chin, like folk.js's pendant | charms/items-pendant, first3/charms-compare |
| Crystal shard: "Weird shine on crystal" | No shine or light line on crystal; one clean prism (no side shards) | charms/items-shard |
| Holy symbols: "hard to see and all the previously mentioned problems"; crescent "Hard to see" | No glints/grain; closer under the chin. At game size they are still a small gold shape (see "still off") | charms/items-sun..hand |
| Lucky GO (rabbit's foot, dice, key); key "Better key hoop" | Key: one bold round bow with a collar at every grade (round 24's fine bow was three small rings), hung 7 lower so the bow shows below the chin | charms/items-key, grades-key-* |
| Strings: "Too far from body. Some too detailed or blobby"; teeth "Definitely too far out" | Strings dip to 157 (was 168), teeth shorter | charms/items-teeth, grades-teeth-* |
| Claw necklace: "Just don't like" | Cut | |
| Coin string: "Detail might also be getting too fine" | Plain coins, fewer and bigger | charms/items-coins |
| Rosary: "Don't like execution" | Redone: bigger beads, fewer, a plain cross under the chin, no tail | charms/items-rosary |
| Feather fetish: "Remove top bead ... doesn't cast a shadow on the feathers" | Bead (and side beads) removed; a flat binding with no shadow ties the quills | charms/items-feathers |
| Skull: "No red eye" | No eye colour at any grade | charms/items-skull |
| Honours: REDO | Medal (short ribbon, disc/star/star on a plate), torc (heavier, no twist marks), jewelled collar (a broad band round the neck, showing round the head), chain of office (a heavy line with plates and a badge) | charms/items-medal, torc, collar, office, grades-medal-*, grades-collar-* |
| Ears and nose: REDO, "Quality was just not the best for all of them" | At the ear lobe at folk.js's size (scale 1, was 1.25), nothing reaches the hands; every piece redrawn simpler; nose pieces at folk.js's spot; ear cuff cut (too small to read) | charms/items-hoops..bullring, grades-hoops-* |
| Bangles: "No layered shadow..." | Stacked bangles are one shape with a seam, so one never shades the next | charms/items-bangles |
| Wide cuff: "Too far up the hands." | Sits on the wrist edge (2 past it, 4 to 6 over the hand) | charms/items-armcuff, grades-armcuff-* |
| Bead bracelet: "Beads slightly closer together/ little overlap. Also maybe a bit bigger" | Beads r 3.6 to 4.4, spaced 1.55 r so they overlap; drawn as one cluster (no bead shades the next) | charms/items-beadwrist |
| At the hip: REDO | Hung at the body's side, drawn first in #body: the top tucks under the shoulder, the rest shows past the body's edge behind the hand. Fewer, bigger shapes. Girdle book, bell, scroll case, belt skull cut | charms/items-pouch..fetish, grades-pouch-* |
| Tooth necklace crude/plain/ornate: "Mostly because of position and maybe necklace shape" | Position fixed (closer); necklace shallower | charms/grades-teeth-0..3 |
| Tooth legendary: "small beads. Should just be a golden line" | Every metal chain is a plain line of metal now; no spacer beads on legendary strings | charms/grades-teeth-4 |
| Pendant plain, sun plain, hoops crude/plain, ruby "Decent" | Kept; general fixes only | charms/grades-*, gems-ruby |
| Touch (unreviewed) | Baked touches removed, same as shields. `charmFxAnchor(spec, folkSpec)` gives `{ point, r }` | anchors/charms.png |

## API changes

- `js/gear-shields.js`: `fxAnchor(spec, build)` (new), `shieldAloneScale(spec)` (new, for boards), `SCHOOLS` kept as
  names only (no drawing). `CONDITIONS` has no `arrows`. New emblems `moon`, `gyron`; new decor `nailring`, `targe`,
  `paintband`, `rawhide`. `holdShield` moves a guard's arm group before `#body`.
- `js/gear-charms.js`: `charmFxAnchor(spec, folkSpec)`, `charmAloneScale(spec)` (new). Items cut: `claws`, `cuff`,
  `book`, `bell`, `scrollcase`, `hipskull`. `collar` is now a neck piece (drawn in the neck zone).

## Cut, and why

- Arrows stuck in (the designer). Claw necklace (the designer). Ear cuff (rings up a 5 px ear never read). Girdle
  book, bell, scroll case, belt skull (quality over count: the hip set is nine pieces that read).

## What still looks off

- Holy symbols and small pendants are a few pixels at game size; they read as a gold shape, not as their design.
- Hand guards are still small at game size; only the parrying gauntlet's hook reads. Wraps now read as dark bands.
- Hip pieces show only their lower half past the body; dark leather pieces (pouch, satchel) are low-contrast on dark
  floors.
- Rings on fingers are tiny (the fist is about 5 px).
- The heater's effect point is the face's middle, a little below where the eye lands; the casters lane may prefer the
  emblem's centre.
