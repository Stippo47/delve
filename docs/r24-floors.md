# r24-floors: room art (floors and walls for new places)

Art only. Nothing here is wired into the game. The places live in `tools/r24-floors/places.js`, and
`tools/r24-floors/shoot.mjs` paints one into a real room of the game through render.js's `w.paintGround` hook. That
hook is installed on Object.prototype by the preview only, so no game file changes.
Pictures go in `docs/clips/r24-floors/<id>/`:
- `arena.png`: a real room at phone size (390 x 844, dpr 2) with the party and that dungeon's foes, and a wall in view.
- `big.png`: the place on its own, large: an L-shaped room with a free-standing wall, so the inner and outer corners,
  the room's walls and a block all show.

Drawing kit: `tools/r24-floors/kit.js` (walls: a face sloping up from the floor, then a top; rock beyond) and
`tools/r24-floors/f19.js` (the round 19 floor helpers, copied from js/floors19.js).

## 1. Study: what today's rooms do right

The bar is today's rooms: the live Carved look (js/env.js), and the round 19 floor options (js/floors19.js; the
designer has not ruled on them yet, so the Riffle sweep still shows them open). Floor decor was toned down after
"Make anything that is on the ground that is just decor not stand out as much, they look collidable or important"
(round 7). Pictures of today's rooms: `docs/clips/r24-floors/study/base-<dungeon>/before.png`.

- **Value range.** Every floor stays within about 10-15% lightness of its middle tone. The fighters (ink outlines,
  saturated cloaks) are the only strong contrast on screen. The grout is darker than the stones, but only a little.
- **Big shapes.** Flagstones are 45-60 units, about one fighter across, and patches are 60-150. Nothing small repeats
  at a pitch finer than a fighter, so there is no speckle.
- **Light.** Everything is lit from the screen's top left: a pale rim towards the light, a dark rim away from it,
  2-3 units wide. Nothing on the floor has an outline. Dressing lies flat with a soft shadow of 2 units.
- **Walls.** Short: a face 14 deep sloping up from the floor, then a top 16 wide. The face is darker at its foot, a
  lit lip runs along its top edge, and it has one course line. One ink line runs at the foot and one along the top's
  far edge. A soft even shadow of 22 units lies at the foot, the same all round. Beyond is dark rock in big, faint
  lumps.
- **What the edges do.** Most of a floor's character sits against the walls (moss, dust, drifts, roots). The middle,
  where the fight is, stays the quietest.

## 2. The three first pieces, and the critique

### Mossy ruins (Wildwood)
Old flagstones, with grass where the floor has gone, moss banked at the walls and draped over the wall lips, and
broken cap stones.
- First pass: the grass that crept over the flags was drawn as pale, flat blobs. At game size they read as puddles of
  light or stains, things that look "important", which the round 7 note warns against. The flags kept in rectangular
  islands looked arbitrary.
- Change: the pale blobs became small lobed tufts the same tone as the lawn, with a soft bevel. They read as grass
  growing over the stone edges and add no new value to the floor.
- Now: calm in the middle, and the fighters read on both the grey flags and the green grass. The free-standing walls
  with moss on the lip look right next to the Carved walls.

### Flooded cellar (Sewers)
Big bricks, with still water lying in the low parts. The walls have a dark wet line and green streaks.
- First pass: every lobe of the water had its own outline, so the pools were full of overlapping rings. It was the
  worst kind of busy, and plainly wrong.
- Second pass: the water was laid down as one union on its own layer. It was calm, but too faint: a pale haze rather
  than water.
- Change: deeper teal at 70%, sunk with a bevel (dark rim on the lit side), a darker wet margin round it, and soft
  glints only. The bricks were made bigger (66 x 33), in two tones instead of three, and with less spread, so the
  floor is quieter under the fighters.
- Now: the lizard and the slime standing in the water both read, and the bricks show through. Still off: the wet line
  on the walls hardly shows at game size.

### Mine with rails (Warren)
Packed earth, one rail line from the way in to the door (gravel bed, sleepers, two lit rails), rough rock walls with
timber props.
- It worked first time, mostly. The rail is the strongest line on the floor, but it is thin, grey and low in
  contrast, and fighters stand on it without losing their shapes.
- Off: the worn pale patches of earth are large and flat. The props on the side walls read as pegs, because a post
  seen from straight above is short. The rail runs under free-standing walls (clipped), which reads as "it goes
  under", acceptable.
