# Casting gear, redone (round 25, lane r25-casters)

Round 24's casting gear (lane a24-casters, docs/a24-casters.md) came back with "Decent" at best, REDO on censers, crook
grades, wand conditions, decoration and both school boards, and the round's general notes (outlines, line highlights,
pieces that don't merge, held items in the wrong spot, baked effects). This round redoes the whole pool and replaces every
baked school touch with an animated effect system.

- Generator: `js/gear-casters.js` (rewritten; same API: `casterSvg`, `dressFolk`, `normalCaster`, `casterKey`,
  `describeCaster`, `POOL`; new: `fxAnchor(spec, build)`, `casterSvgFit`).
- Effects: `js/fx-touch.js` (new game module, not wired into fights): `drawTouch(ctx, { anchor, school, x, y, face, sizeU,
  scale, T, seed, up, map })`, `TOUCHES`, `anchorFromSvg` (the fallback anchor), `anchorFor`.
- Preview page and tools: `tools/r25-casters/page.html` (board / side / film, all through js/parts.js getRig + paintRig, the
  game's own outline; no SVG filter anywhere), `shots.mjs` (headless Edge, dpr 3; films through ffmpeg), `sets.mjs`,
  `boards.mjs`, `films.mjs`, `deck.mjs`, `strip.py` (frame strips for watching films frame by frame).
- Pictures: `docs/clips/r25-casters/` (git-ignored): `<set>-<id>.png` one item per picture (alone large, held by the plain
  person, the approved hero beside it at the same scale, game size in four facings on two floors); `fx/school-*.mp4`,
  `fx/idle-amber.mp4`, `fx/on-axe-wand.mp4`, `fx/anchors.png`; `study/` (references vs round 24), `before/` (round 24
  through the game renderer), `after/` (review sheets), `first3/` (the first three redone pieces).
- Draft deck (not sent): `tools/riffle/decks/r25-r25-casters.json` (`node tools/r25-casters/deck.mjs`).

## Why round 24 fell short (written before redoing, from the references side by side)

Rendered with the game renderer next to the Warlock, Frost Mage, Necromancer, Seer, Shaman, Alchemist (study/*.png):

1. **Baked effects.** Every amber wand carried two painted sparks; every school board painted flames, motes, drips,
   rays onto the sprite; the censers painted their smoke; the lantern painted a glowing flame. Lesson 6.
2. **White line highlights and glints everywhere.** Metal shafts had a white streak, crystals a white stroke, every gem a
   big white ellipse, collars a light line. The heroes have none of these (only the Warlock's orb has one soft highlight).
   Lessons 2 and 1 (the round 24 boards also used the feMorphology outline).
3. **Pieces that don't merge.** Fine-grade claws were three separate ribbons over the focus ("metal arms are all
   seperate"); the collar sat under the crystal ("should be over the crystal"); the orb floated on its collar; the
   amber was a ball stuck on a stick end with a flat lashing ("how they merge with the amber ain't great"). Lesson 4.
4. **Off centre.** A crude shaft's bend left its end off the axis, so the head sat beside it. Lesson 4.
5. **Crystals as piles.** Fine and legendary crystals stacked extra shards on the main one; the frost touch added more.
   Lesson 12.
6. **Held in the wrong spot, too small.** Off-hand things (sun disc, poppet, books) were turned outward and covered by
   the fist, and small. Lesson 5.
7. **Fussy detail.** Poppet stitches and pins, mended splints and ropes, decoration a few pixels wide, hidden under the
   fist and the body. Lesson 7.
8. **Legendary as clutter.** A halo arc and two floating shards round the head ("What's even going on").

## Every comment, and what changed

| board / item | the designer | what I did | picture |
|---|---|---|---|
| Amber wand | "Decent. Any sparkle like that should be a particle effect ontop of sprite." | No sparks in the sprite. The wand's form has `idle: 'sparks'`; fx-touch draws a few small sparks popping off the amber, out and gone ("simple weak sparks"). | form-wand-amber.png, fx/idle-amber.mp4 |
| Amber wand, materials | "All of the handles are decent, how they merge with the amber ain't great. The amber is too simple. Not even lumpy" | Handles kept. The amber is now six overlapping rounded lobes (one shape: real lumps and dips in its outline), and at crude and plain grades a little resin runs down over the stick end; the stick's end shows faintly through the amber, a lighter patch where light passes through, one fleck caught in it. Good and up: the amber sits in a metal cup. | wandmat-*.png |
| Crude amber wand | "Off enter" | The bend of a shaft now comes back to x = 0 where the head sits, so every head is on its shaft's axis. | wandgrade-g0.png |
| Fine amber wand | "the metal arms are all seperate looks bad. Also doesnt look the best on a warped stick" | The cup and its two prongs are one shape drawn over the amber. A twig straightens with grade (crude bent, fine nearly straight, legendary straight) and loses its side shoot at fine and up. | wandgrade-g3.png |
| Legendary amber wand | "What's even going on" | No halo, no floating shards. Legendary = the fine setting with its sides rolled into two scroll curls, one piece, a bigger head and a pointed butt. | wandgrade-g4.png |
| Crude crystal staff | "Off center" | As above (bend back to the axis). | staffgrade-g0.png |
| Good crystal staff | "That collar should be over the crystal." | Every setting is drawn after its focus, over its base; the cup's lip curves into the focus. | staffgrade-g2.png |
| Fine crystal staff | "Could be good if done right" | One clean faceted crystal (flat lit face, flat shadow face, two tip faces, like the Frost Mage's gem), clasped by two prongs out of the cup; no extra shards. | staffgrade-g3.png |
| Crook grades | REDO | Each grade changes the hook: crude a bent branch tied back with twine; plain a carved hook; good a ferrule and a capped tip; fine the hook rolls further into a scroll with its outer edge sheathed; legendary the whole curve sheathed with a leaf crest. | crookgrade-*.png |
| Good orb sceptre | "If the top of the eye was indented a bit like a gibbous..." | The cup is drawn over the orb, its lip bulging into it, so the orb's top reads as a gibbous seated in the cup. | orbgrade-g2.png |
| Fine orb sceptre | "The middle arm should be shorter ... Same problem of merged arms" | No middle arm at all; the two side prongs and the cup are one piece. | orbgrade-g3.png |
| Worn / cracked staff | "Decent" | Kept (the crack is painted flat, a bite out of the head). | cond-worn.png, cond-cracked.png |
| Mended staff | "Too detailed" | One wide strip of cloth over the break, one painted turn; no splints or ropes. On a staff it sits on the end that shows past the shoulder. | cond-mended.png |
| Amber wand conditions | REDO | Cracked: a painted crack and a bite out of the lump. Splintered: the back end snapped jagged. Mended: one cloth strip. Shattered: half the lump gone, a jagged face, nothing floating. | wandcond-*.png |
| Decoration | REDO | Decoration goes where it shows when held: on a staff, the top end past the shoulder (round 24's was under the fist and the body); on short things, the neck past the fist. Bigger; runes and gilt are flat paint; hanging things (ribbons, feathers, beads, a bone charm, bells) are tied on and stream out to the side. | decor-*.png |
| Schools on a staff / on the amber wand | REDO, both | Replaced by js/fx-touch.js: animated, over the sprite, one effect per school with its own motion. A school now only colours the focus on the sprite. | fx/school-*.mp4 |
| Cluster rod | "Decent" | Kept the idea; the three crystals now grow from one root, spread apart (no stacking), the setting over their base. | form-rod-cluster.png |
| Curled staff | "Almost good." | Kept; the grain line removed, the leaves one shape. | form-staff-curl.png |
| Spine staff | "Decent. Slight improvements to fix" | Horns as one shape behind the skull, no white streaks; the vertebrae one shape with the core. | form-staff-spine.png |
| Totem staff | "Almost good" | Kept; the block carved (painted) rather than outlined pieces, wings as one shape. | form-staff-totem.png |
| Plain book | "Bookmark bad. Also maybe spine." | The bookmark is a flat ribbon with a notched end coming out of the page block's front edge; the spine is a rounded bar down the left edge with two raised bands. | form-tome-book.png |
| Open book | "Needs work. From afar it looks good" | Open on the palm (drawn over the hand): two page blocks dipping to the gutter, the cover's edge round them, a few painted lines, no lifting page blob. | form-tome-open.png |
| Hex poppet | "Too small. Too much detail" | Bigger (held 1.6x) and plainer: round head, body, four stubby limbs, two big X eyes, one seam, two pins. | form-fetish-doll.png |
| Little idol | "Decent" | Kept. | form-fetish-idol.png |
| Censers | REDO | A pot on a short chain of chunky links from the fist, drawn bigger (1.55x). Thurible: a round pot with painted holes; lantern: a frame with dark panes; skull: hung by its crown. Their smoke and the candle are effects (`idle: 'smoke'`, `'candle'`). | form-censer-*.png, fx/idle-amber.mp4 |
| Sun disc | "Too small. Many of the held items aren't being held in the right spot" | Symbols held 1.6x, the fist closed on the handle, the disc running forward from it, turned only a little out (as the Shaman holds his stick). Books are held by the top edge; flasks by the neck; orbs and the open book sit on the palm. | form-symbol-sun.png |
| Cone flask | "Decent" | Kept; the glass's white streak replaced by the one small soft glass highlight. | form-flask-cone.png |
| Mixes | "If they were done well they would have been great" | Remade from the redone parts. | mix-*.png |

## The animated school touches (js/fx-touch.js)

Each is a few hashed particles on a clock (no state), drawn over the sprite, with the round 23 soft outline (lightning:
none). Spawned on the focus (`point`, size `r`) or along the `line`. Distinct in motion first:

| school | motion | shapes |
|---|---|---|
| fire | licks climb up the screen, sway, shrink away; embers drift up and wink out | flame licks, embers |
| frost | flakes fall slowly, turning; ice spikes grow out, hold, snap off | six-armed flakes, thin spikes |
| water | drops gather underneath, swell, let go and fall faster and faster; a stream runs round | drops, a crescent stream |
| earth | pebbles orbit slowly, bobbing and tumbling; grit drops off | angular stones, grit |
| air | three swift streaks whirl round it; a feather tumbles in the gust | tapered wind streaks |
| lightning | jagged arcs re-struck every 0.07 s, flickering; sparks jump | bolts (no outline), sparks |
| plants | leaves sprout, unfurl, sway, then come away and drift down turning | leaves with a vein |
| radiant | glints open and close, turning; motes of light rise slowly | four-pointed glints |
| necromancy | soul-fire wisps wind up in a slow helix, tails waving | green wisps |
| alchemy | bubbles well up, wobble, swell and pop into droplets | pink and green bubbles |
| hexes | three runes circle slowly, each turning, fading in and out by turns; curse motes | rune strokes |
| demonic | sharp dark-red flames with black hearts snap and flare fast; ash falls | three-tongued flames, ash |
| eldritch | feelers reach out, a wave running down each, and draw back; an eye opens and shuts | tapered feelers, an eye |
| blood | drops are drawn in from all round, spiralling in fast; a drop runs off now and then | drops |
| mind | broken rings pulse out one after another, turning; motes weave a figure eight | arcs, motes |
| nature | leaves whirl up round it in a rising spiral; pollen bobs and winks | leaves, pollen |

Idle effects (the item's own): `sparks` (the amber wand, the forked wand, the lightning rod and storm fork), `smoke` (the
thurible, the skull censer, the smoke orb), `candle` (the lantern censer), `blaze` (the fire bowl).

**The anchor convention** (every gear lane): `fxAnchor(spec, build)` returns `{ line: [[x0, y0], [x1, y1]], point: [x, y],
r, idle, school }` in the figure's 220 box. Here: `line` from a third of the way down the shaft (or the fist, for short
things) to the head; `point` the focus. For generators without it, `anchorFromSvg(svg, { kind })` rasterises the weapon
part and takes its long axis (the end away from the shoulder is the tip): `blade` gives the line from 40% out to the tip
and the point at 75%; `head` the far end's middle and its outer edge. Shown on js/gear-swords.js and js/gear-axes.js
(fx/anchors.png, the films).

Cost: two to four effects' worth of small paths per item (about 6 to 14 fills), no gradients (lightning has one thin
additive stroke), no shadowBlur, no filters, nothing allocated between frames.

**Lead review fix (round 25):** fire's embers were hollow olive rings with a dark centre and frost's flakes had a grey
outline. util.js's soft ink takes pale colours toward the ink until they are dark enough, which turns white and pale
yellow grey. fx-touch now names its own darker shade for its pale colours (`OWN`: pale blue for flakes and ice, amber for
sparks and glints, teal for wind, violet for mind's motes and rings, olive-gold for pollen). Tiny particles (embers,
sparks, grit, droplets, pollen, curse motes) get a thin outline (`dot`, `inked(..., thin)`), so they read as solid specks,
not rings. Embers are now one or two small four-point sparks, rising and fading. Flakes have thin arms and a thin
pale-blue line. Re-filmed: fire, frost, earth, air, radiant, alchemy, hexes, mind, nature, idle.

## Calls I made

1. A school still colours the focus (gem, orb, cover) on the sprite; its effect is the animated touch.
2. Effects rise up the screen (flames, smoke, souls), not along the figure's facing; orbits are circles (top-down).
3. Decoration on a staff sits on the top end past the shoulder (the only part of a held staff not under the fist and body).
4. Lightning's arcs have no outline (round 23's shock rule); every other effect the soft outline.
5. The sword and axe films use the fallback anchor (their lanes don't export fxAnchor yet).

## Checks

`for f in js/*.js; do node --check $f; done` clean; `node tools/preview-check.mjs` 0 problems; `node tools/battles.mjs` 538
battles, 0 problems (8 ran out of time, as on main). No existing game file changed: js/gear-casters.js was only round 24's
unwired generator; js/fx-touch.js is new and unwired.

## Still off / cut

- Nothing cut: every form was rebuilt under the same rules and reviewed held (after/*.png); none looked worse than round 24.
- Weaker school touches (my notes on the films card): hexes (the runes are soft and thick at game size), demonic (the
  dark flames read as red blots small), eldritch (the feelers clump on a short blade), nature (close to plants; the
  rising swirl is the difference). Necromancy was reworked once (longer, waving wisps) and now reads.
- On the sword the effects gather round the fallback point (75% up the blade); the sword lane's own fxAnchor will spread
  them along its blade.
- Some heads are still small at game size: the finger-bone wand's claw, the coil wand's bulb, the feather bundle.
- The crystal shard wand and the quill have no shaft: the fist holds them part way along, which reads, but they sit
  further back than other wands.
- Films are a 3 s cut, not a seamless loop (the particles' clocks don't line up at 3 s).
- fx-touch's `map` (to follow an arm's swing) is in the API but untested until it is wired into fights.
