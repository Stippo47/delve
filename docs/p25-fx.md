# School touches, polished (round 25 polish, lane p25-fx)

The r25-casters lane's animated school effects (js/fx-touch.js) brought up to one bar. The designer's words on round 24's
baked touches: "a particle effect on top of sprite", "Most of these effects should be animated. Simply adding particles
onto them isnt enough". The casters lane had flagged four as "could be better": hexes, demonic, eldritch, nature.

- Code: `js/fx-touch.js` only (still unwired; no other game file changed).
- Tools: `tools/p25-fx/films.mjs` (the films, through tools/r25-casters/shots.mjs + page.html, the game's renderer),
  `tools/p25-fx/strip.py` (frame strips: close-up, game size 1:1, the loop seam), `tools/p25-fx/loopcheck.mjs` +
  `loopcheck.py` (each film's first frame against the same frame drawn at T = 6 s).
- Films: `docs/clips/p25-fx/fx/school-<school>.mp4` (+ a still each), `idle-amber.mp4`, `on-axe-wand.mp4`; strips in
  `docs/clips/p25-fx/strips/<school>-close.png`, `-game.png`, `-seam.png` (git-ignored).
- Deck: `tools/riffle/decks/r25-r25-casters.json`, card `schools` (and the report's fx part) now point at these films,
  notes say "Polished" (made by `node tools/r25-casters/deck.mjs`; passes `riffle.py check`). Not sent.

## Seamless loops
`LOOP = 6` s. Every rate is snapped to whole turns per loop (`tw`), every particle's life to a whole number of lives per
loop with its cycle count wrapping (`life`), every flicker's frames wrap (`steps`). The films are now 6 s (180 frames at
30 fps) instead of a 3 s cut. loopcheck: all 18 films' frame at T = 6 matches frame 0 (max channel difference 2/255,
antialiasing), so the last frame runs straight into the first.

## Per school

| school | before | now | strips |
|---|---|---|---|
| Hexes | three thin runes circling, fading in and out (see-through, soft and thick small) | bold solid curse marks (pierced triangle, witch's mark, death rune) WRITTEN on stroke by stroke beside it, throb twice like a heartbeat, then CRACK in two along a jagged line, halves sliding apart, sinking, shrinking; purple motes sinking in a curl | strips/hex-* |
| Demonic | dark-red flames with black hearts (red blots small), ash flakes | HORNED flames (two tongues curling out like horns), deep crimson with a hot heart, spaced along the item, moving in snaps 14 a second and lashing a new way each snap; brimstone cinders raining DOWN (fire's rise) | strips/occult-* |
| Eldritch | thick feelers at any angle, clumping on a short blade; a small eye | thinner, longer feelers growing out of the item's two sides, coiled as they come, uncurling as they reach, a wave down them, coiling back; a bigger eye opening beside it, slit pupil darting to five places, a blink, shutting | strips/eldritch-* |
| Nature | a rising spiral of leaves (too close to Plants) | a thin vine grows out along the item, winding once, a leaf, a flower opens at its tip, then the wind takes the petals one by one and the vine withers from its root while a second vine (half a life behind, other side) blooms | strips/nature-* |
| Mind | broken rings pulsing out (rings round the item at game size) | two thoughts chase each other in a figure eight, a bright mote leading a tapering trail; sparks wink near the crossing | strips/mind-* |
| Water | drips plus a crescent stream circling (a ring) | drips plus droplets hopping out in arcs and falling past; falling drips shrink, not fade | strips/water-* |
| Air | three streaks whirling round (60% of a ring) | gusts streaming past one way across the screen, snaking, the head hooking into a curl; the feather rides the gust | strips/air-* |
| Earth | grey-beige pebbles lost on the light floor | bigger, warmer brown pebbles further out; grit shrinks | strips/earth-* |
| Lightning | arcs a speck at game size | longer arcs, a thicker core; still no outline | strips/storm-* |
| Plants | leaves small, faded as they fell | a little bigger, shrink as they fall | strips/plant-* |
| Necromancy | wisps at 85% alpha (outline showing through) | solid, born and gone by size | strips/dark-* |
| Fire, Frost, Radiant, Alchemy, Blood | kept | motion kept; their see-through fades (embers, spikes, flakes, motes, pop droplets, drops) are now size fades | strips/<school>-* |
| Idle smoke | see-through grey puffs (grey mud) | solid pale puffs that swell and shrink away | strips/idle-amber-* |

Why no fades: `inked` draws the soft outline as a fill under the colour; at partial alpha the outline shows through the
colour, a muddy double tone. Everything is born and dies by size now (the only alpha left is lightning's additive glow
and the bubbles' small highlight).

## Game size check (all 16, both floors, 4 facings)
Every school read at game size on both floors after the changes (2x crops in the stills' lower panel). Still smallest:
Plants' leaves, Alchemy's bubbles and Air's pale streaks on the light floor (they read, but quietly). The demonic flames
sit over a crimson focus on a staff; the hot heart keeps them apart, but on the sword they read best.

## Cost (iPhone 11)
Same budget as before: no gradients, no shadowBlur, no filters. Per item per frame: Hexes 2 marks (a cracking one clips
twice) + 2 dots; Demonic 3 flames + 3 sparks; Eldritch 2 ribbons + an eye (one clip); Nature 2 strokes, a leaf, a flower
(5 petal ellipses + a dot); Mind 2 ribbons + 2-4 stars. 6 to 16 fills, as the other schools.

## Checks
`node --check` on js/*.js clean; `node tools/preview-check.mjs` 0 problems; `node tools/battles.mjs` 538 battles, 0
problems (8 ran out of time, as on main).
