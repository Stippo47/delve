# Round 24, lane a24-facehair: hair and facial hair

The pool: hair styles, beards, moustaches, hair colours and greying for the plain person (js/folk.js, round 19's folk
builder). Extended in place in js/folk.js, in one marked section ("round 24, lane a24-facehair"), plus a few marked
lines in the old code. Nothing is wired into the game: no new piece is rolled for villagers, and the game's hair colour
picker (js/tint.js reads HAIR_COLOURS) is unchanged.

Boards: docs/clips/a24-facehair/<family>-<id>.png, one item per picture (73): the look large on the base person, then
at game size in four facings on a floor tone and on dark, then the same piece on six other people (every build: skinny,
fat, brutish, feminine, old, young; olive to deep skins) at 2x and at game size, with the game's outline.
Draft deck (not sent): tools/riffle/decks/r24-a24-facehair.json.

## Old specs draw exactly as before

- tools/a24-facehair/snapshot.mjs: hashes folkSvg's text for 7025 old specs (every bases19 set, every build x hair x
  beard, every skin x hair colour x hair, 3000 random villagers and their keys, 400 villagers as the game rolls them).
  Before vs after: 0 changed. Identical SVG text means identical pixels.
- tools/a24-facehair/pixeldiff.mjs: every bases19 board picture rendered alone, folk.js at HEAD vs now, screenshots
  compared byte for byte: 105 pictures, 0 differ (log: docs/clips/a24-facehair/pixeldiff.log).
  (Re-running tools/bases19/boards.mjs and diffing against an older run does NOT work as a check: it renders all 105
  figures on one long page, and a figure further down rasterises a little differently when the page above it grows.
  Body, skin and base, first on the page, came out identical; later ones moved by a pixel of anti-aliasing.)
- randomFolk's tables are untouched, so every villager rolls the same look. folkKey is unchanged for every old spec;
  the new fields add one more segment only when set: `average.fair.wild.brown.none.sack.oat.gold..tache=walrus,grey=salt`.

## The spec

Old fields as before (body, skin, hair, hairCol, beard, tunic, cloth, metal, jewels). New, all optional:

| field | values | what it does |
|---|---|---|
| hair | 21 new keys (below) | as before |
| beard | 13 new keys (below) | as before |
| tache | plain, handlebar, walrus, lobed, horseshoe, pencil, english, fumanchu | a moustache over any beard; on a beard with its own (moustache, vandyke, long, beaded, wizard) it takes that one's place |
| hairCol / beardCol | the 9 old + raven, auburn, copper, strawberry, ash, flaxen, pepper, silver; dyes crimson, pink, violet, blue, teal, green | beardCol: the beard its own colour (default: the hair's) |
| grey | touch, salt, silver | greys hair and beard by 28 / 50 / 74 % toward grey, any colour |

New exports: HAIR_MORE (the new colours; `dye: true` on dyes), GREYING, TACHES_LIST. HAIRS and BEARDS entries added this
round carry `r24: true`.

## The pool

| family | item | what makes it different (from above) |
|---|---|---|
| hair | Undercut | sides and back bare scalp, long top heaped over to the right and down past the temple |
| hair | Shaved sides | broad smooth strip front to back, sides bare (wider and rounder than the mohawk) |
| hair | Spiky | long sharp spikes standing off the head all round, spiked fringe (the Wildmane's) |
| hair | Wild mane | big round tufts round the whole head and down to the shoulders |
| hair | Quiff | short-cut sides, a lighter rounded roll standing over the brow |
| hair | Receding | hairline far back at the temples, widow's peak |
| hair | Tonsure | bare crown inside a ring of hair: reads as a ring from above |
| hair | Comb-over | balding tufts and three long strands laid across the bare top |
| hair | Mullet | short top, long hair behind the ears flaring to the shoulders |
| hair | Long with fringe | long, with a blunt straight fringe low across the brow |
| hair | Half up | long and loose, a knot on the crown |
| hair | Long curls | mass of curls down both sides to the shoulders |
| hair | Long dreadlocks | thick ropes all round and over the shoulders, metal cuffs on some |
| hair | Cornrows | six rows of braids, brow to crown, scalp between |
| hair | Two puffs | tight curls, two round puffs on top |
| hair | Top bun | one big bun on the crown (the old Bun sits behind) |
| hair | Two buns | parted, a bun each side of the crown |
| hair | Crown braid | a braid wound right round the head |
| hair | Side braid | one thick braid over the right shoulder, metal tie |
| hair | Shaved with braid | sides bare, the top braided down the back with two rings |
| hair | Bound tail | long straight tail with three rings down it (the Dame's) |
| beard | Heavy stubble | dark stubble shadow on jaw, sideburns and upper lip |
| beard | Chin strap | thin band along the jaw ear to ear, following each head shape |
| beard | Soul patch | small tuft under the lip |
| beard | Goat beard | long narrow beard from the chin only |
| beard | Pointed beard | trimmed, coming to a point (the Marksman's) |
| beard | Spade beard | broad, flat square bottom |
| beard | Cloud beard | round lobes all along the jaw (the Harpooner's) |
| beard | Bushy beard | wide past the cheeks, soft round tufts |
| beard | Jagged beard | full, the bottom cut in sharp points (the Warhelm's) |
| beard | Two beard braids | full beard, two ringed braids hanging below |
| beard | Beaded beard | the long beard with metal beads |
| beard | Wizard beard | very long, narrowing to a point down the chest, lighter moustache (the Grandpa's, grown on) |
| beard | Big sideburns | puffed lobed sideburns; with a moustache they join up (old general) |
| moustache | Plain | the old one, now over any beard |
| moustache | Handlebar | thick middle, ends curled up (the Chef's) |
| moustache | Walrus | big, hangs over the mouth |
| moustache | Puffy | round lobes (the Grenadier's, the Pirate's) |
| moustache | Horseshoe | down both sides of the mouth past the chin |
| moustache | Pencil | thin line under the nose curve (the Marksman's) |
| moustache | Waxed | thin, straight long points out past the cheeks |
| moustache | Long drooping | thin, ends hanging below the chin |
| colour | 8 natural, 6 dyes | dyes kept apart like the fantasy skins |
| grey | 3 steps, beard colour | greying on any colour; beard its own colour |
| mix | 12 | Viking, Old sage, Old general, Baron, Duelist, Brawler, Dwarf, Mystic, Huntress, Dancer, Village lad, Rebel |

js/folk.js imports and draws cleanly in headless Edge (tools/a24-facehair/edgecheck.mjs, served on 9061; the one
404 is the browser asking for a favicon). `node --check` passes on every js file.

Combinations: 41 hair x 24 beards x 9 moustache choices x 7 builds = 61,992 mixes, all checked to draw without
errors and to round-trip through folkKey.

## Rulings kept

A beard and its sideburns are one shape (jaw beards are one outline from sideburn to sideburn). Braids and tails come
out from under the hair (drawn behind the head, or in #back). Puffy moustaches cover the face curve; thin ones (pencil,
waxed, long drooping) sit just under it with the curve showing. No sheen patches or lines on hair, no eyes, brows or
blush. Metal bits (rings, beads, cuffs) take the figure's metal.

## Open calls and my picks

- Should the new pieces be rolled for villagers? Picked: no (it would change every villager's look); a flag on
  randomFolk later, once you've picked the keepers.
- New colours in the game's colour picker? Picked: no, kept in HAIR_MORE until you say.
- The Comb-over's strands are separate hair shapes laid on the scalp, not lines drawn on hair; if they read as the
  "lines on hair" you ruled out, they go.

## Still looks off

- Same-coloured hair and beard still run together (known since round 19); beardCol now lets them differ.
- Dark beards on the deepest skin are low contrast at game size (as before).
- Soul patch and Pencil moustache are small by nature: at game size they are a dot and a dash.
- Long drooping moustache reads a bit like a hanging loop at 2x.
- The new tools: tools/a24-facehair/ (boards, items, check, snapshot, pixeldiff, edgecheck, deck, heroes).
