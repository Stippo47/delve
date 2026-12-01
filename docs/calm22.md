# Lane calm22: a calmer fight (round 22)

The designer, newest last:
1. "I want to see what all the special effects would look like if they were transparent at different levels (50%, 80%, 30%...)"
2. "Effects as in explosions, particle effects from statuses, snow trails from the ice spike etc. not everything. Projectiles and slashes should probably stay visible as well as rays and lightning."
3. "It looks busy but the transparency doesn't fix it. Actually looks quite bad at low transparency."

See-through is ruled out. This lane makes the fight read less busy by drawing **less** of the clutter, not fainter clutter.

## Step 1: what makes it busy (measured before any change)

Same fight as the fxa22 films: tanks-vs-casters, seed 7005, filmed with `tools/show21/film.mjs` (82.2 s, "replays exactly").
Film: `docs/clips/calm22/before.mp4`. Counter: `tools/calm22/count.mjs` steps the fight exactly as the film does and, after
every frame, counts what is in the world: the sim's particles (by look), its effects, the renderer's blasts and hit marks,
shots, and the statuses showing on bodies. `tools/calm22/sum.mjs` sums it per film second.

**The whole fight:** 27 particles on screen on average, peaks of 244 (31.9 s) and 305 (39.1 s). The busiest stretch is film 31 s to 40 s,
the same stretch as the fxa22 close clip (32 s to 38 s: 54 particles on average, 168 at most).

**What the particles are (share of all particle-frames in the fight):**
- **Flame licks: 62%.** Orange licks of fire, size 5 to 9, living about half a second.
- White hit sparks 9%, gold shield-clang sparks 8%, yellow shock sparks 2%: all very short (0.16 s).
- Dust, puffs and frost motes: the remaining 19%, each look small.

**Where the flame licks come from:**
- **A burning body's burn bursting ("SCORCH"): the biggest single cause.** When burn fills on a body it bursts: about 24
  flame licks thrown out at once, plus the renderer's blast (a glow, a fat ring and a ring of 8 more licks). The three tanks stand
  in the Pyromancer's fire wall and fire puddles, so their burn fills again every ~0.75 s. Over the fight there are **65 of these
  small bursts against 18 real fireball blasts.** One fireball landing on three already-burning tanks set off a chain of 134 licks
  in a single frame (31.9 s), and 138 at 39.1 s.
- **Burning bodies, all the time:** 2.3 bodies burn on average from 3 s to 62 s. Each shows 2 to 6 drawn licks on the body **and**
  the sim dribbles another 4 to 14 licks a second off it, so a burning tank carries two layers of fire.
- The fireballs' own blasts (18): 24 licks each plus the blast ring. These are the Pyromancer's real attack.

**What else stacks up in the busy stretch (31 s to 40 s), from the films and the counts:**
- **Haste after-images:** the Rally's haste is on 3 to 4 bodies for 8 s at a time (29% of all effect-frames); every hasted body
  that moves trails about five pale copies of itself and three speed lines.
- **Snow trails:** each ice shard drops a snowflake every 9 to 12 room units, each living 0.6 to 1.2 s; the Frost Mage throws
  them all fight long (181 icicles land).
- **Cast flashes** (1.4 s each, about one on screen at any time) and the fire puddles under the tanks (4 s). These are
  readable and tell you what is coming or where the danger is, so they are not the clutter.

**What it looks like** (stills in `docs/clips/calm22/look/`): at 32 s and 35.7 s the Paladin and the Old Guard are buried
under licks: the bursts sit on top of the bodies, so you cannot see who is being hit or by what. The solid things (the fire
wall, the chain, the bolts, the shards) are clear; it is the bursts on bodies that drown them.

So: the clutter is **counts and stacking**, not size. A few kinds of small, repeated bursts (a burn bursting, hit sparks)
pile onto the same three bodies many times a second, on top of two layers of flame on each burning body.

## Step 2: the switch, `?calm=1|2|3`

Off by default. **New file js/calm.js** (the game loads it: add it to the service-worker list). Everything is in the
drawing; the sim, its dice, balance and timing are untouched (every film reports "replays exactly", and the counts of
particles the sim makes are the same at every level). Only the fading group of js/fxa.js is touched. Shots, slashes,
rays, lightning, walls, units, danger marks, status icons and marks over heads draw exactly as before.

| | 1 lighter | 2 calm | 3 quiet |
|---|---|---|---|
| Flame licks from a burst (a burn bursting, a fireball) | 1 in 2 | 1 in 3 | 1 in 5 |
| Licks dribbling off a burning body (the sim's) | 1 in 2 | none (the body's own flames show it) | none |
| Hit sparks, clang sparks | 1 in 2 | 1 in 2 | 1 in 3 |
| Dust, puffs, motes | all | 1 in 2 | 1 in 3 |
| A particle's life (the end of it not drawn) | 80% | 65% | 50% |
| Particle size | same | 90% | 85% |
| Most particles at once (oldest go first) | 90 | 45 | 25 |
| Flame licks drawn on a burning body (2 to 6 today) | 2 to 5 | 2 to 4 | 2 to 3 |
| Glints on a radiant body, wisps off a cursed one | 3/4 | 1/2 | 1/4 of the extra |
| A burn bursting: its blast ring | 60% of the licks, 80% as long | 40% of the licks, 70% as long, 85% the size | not drawn |
| ...more than this many at one spot are left out | 2 | 1 | 0 |
| A fireball's blast | 80% of the licks | 60% of the licks, 90% as long | half the licks, 85% as long |
| A fireball's own burst of licks under its blast | 6 of 9 | 4 of 9 | 3 of 9 |
| Haste: after-images | all | the nearer 60% | the nearer 45% |
| Haste: speed lines | 3 | 1 | 1 |
| Snow from ice shards and frost (flakes) | 1 in 2, 80% as long | 1 in 3, 65% | 1 in 5, 50% |

**Kept full at every level:** deaths, danger zones striking, novas and rings (Inferno, Frost Nova), slams and quakes, a
boss's own looks, blasts 120 across or more, the hit stars, the fire puddle and every other spell patch (they show where
it is dangerous), cast flashes, the status icons and marks.

**Shared files** (each line marked `(round 22, lane calm22: ...)`):
- js/render.js: the particle loop calls `calmParticles` when the switch is on; the after-image loop skips the older copies.
- js/fx.js: the burn, radiance and curse lick counts are multiplied by `CB` (1 when off); `flake()` asks `calmFlake()`.
- js/fxkit.js: a blast's and a fireball burst's lick counts are multiplied by `m.cn` (unset when off).
- js/fx-melee.js: haste's speed lines ask `hasteLine(i)`.

How it decides, briefly: each particle is sorted once, the first time it is drawn (a flame lick born alone or in twos and
threes is a body's dribble, more at once is a burst; sparks; the rest), and a running count keeps 1 in N of each kind.
A drawn particle has its life and size changed for the moment it is drawn and put straight back. The renderer's blasts
pass the existing mark gate (fxkit.js MARK_GATE, which clarity.js already uses), where calm.js trims them or leaves them out.

## Step 3: the films (docs/clips/calm22/)

Same fight (tanks-vs-casters, seed 7005), all four "replays exactly", no page errors.
- **Whole fight:** `before.mp4`, `calm-1.mp4`, `calm-2.mp4`, `calm-3.mp4` (82 s).
- **Cut, film 26 s to 48 s** (the busy stretch, like fxa22's cuts): `before-cut.mp4`, `calm-1-cut.mp4`, `calm-2-cut.mp4`, `calm-3-cut.mp4`.
- **Close, film 32 s to 38 s at half speed, the same crop as fxa22's close clips:** `before-close.mp4`, `calm-1-close.mp4`, `calm-2-close.mp4`, `calm-3-close.mp4`.
- **Stills** (720 x 720 crops, full resolution): `look/<level>-c<second>.png` at 32.0, 32.4, 33.3, 34.6, 35.7, 37.0, 39.2, 39.6.

**Measured (tools/calm22/count.mjs, particles actually drawn):**

| | today | 1 lighter | 2 calm | 3 quiet |
|---|---|---|---|---|
| Particles on screen, fight average | 35.7 | 15.6 | 6.5 | 2.8 |
| Particles, busy stretch (31 s to 41 s), average / most | 59.7 / 305 | 24.2 / 90 | 9.9 / 45 | 4.1 / 25 |
| Blast rings at once in the busy stretch, most | 9 | 5 | 4 | 1 |

**What I watched, frame by frame (close clips and stills):**
- **32.0 s, a fireball lands on the three burning tanks.** Today: six gold rings and about 130 licks over three
  bodies; the Old Guard and the Dame can't be made out. Lighter: still crowded, a little thinner. Calm: one ring per tank
  plus the fireball's; the Paladin's face and the Old Guard show inside their rings. Quiet: only the fireball's ring; the
  Paladin and Old Guard are clear, the hit still reads as a fire blast.
- **32.4 s, a lightning shot flies at the Paladin while the Dame burns in the puddle.** Today the Dame is buried; at
  calm and quiet her green cloak and shield show; the lightning shot, the shards and the chain are unchanged.
- **33.3 s, Old Guard struck by lightning while burning.** The bolt, the white flash and the Rally Cry arcs are the same
  at every level; the licks on him drop from a cluster to two or three.
- **35.7 s.** The fire wall, the fireball in flight and the ice shard are identical at every level. The snow trail behind
  the shard goes from a long line of flakes (today) to a few flakes (calm) to one or two (quiet).
- **37.0 s and 39.2 s.** Quieter moments: the levels look almost the same as today, only fewer stray licks.
- **Statuses on the body at every level:** burning still shows flames on the body (2 to 3 licks at quiet), shocked still
  crackles (the arcs are unchanged), chilled/frozen keeps its pale ice look (unchanged), poisoned is a green wash on the
  body (unchanged; there is no poison in this fight). Stagger stars over the head are unchanged.
- **Who hits whom:** at calm and quiet I could follow each hit in the close clip: the fireball's flight and its blast,
  the lightning bolt to its target, the shards. Today at 32.0 s and 32.4 s I could not tell which tank was hit.

**Off is unchanged.** 39 stills of the same fight, base commit (served from a copy) against this branch with no `?calm`:
32 of the 39 repeat exactly between two runs of the base (the other 7 differ from run to run even on the base: the
screen shake is random); all 32 are byte-identical on this branch.

**Per-frame cost** (tools/calm22/cost.mjs: the busy stretch, 300 frames drawn 4 times each at 360 x 640 x3, headless
Edge on the PC): today 20.1 ms, lighter 19.5, calm 18.9, quiet 18.3. Never more than today: fewer things are drawn, and
the sorting is one pass over the particle list.

**A boss fight, to check the big moves keep their look:** bone-king, seed 4015, today and calm (`boss-before.mp4`,
`boss-calm-2.mp4`, 116 s, both "replays exactly"). The Bone King, his lantern, his danger marks, his spikes and the
skeletons look the same at both; there is little particle clutter in that fight to begin with.

## Step 4: checks
- `node --check` on every js file: all pass.
- `node tools/preview-check.mjs`: 0 / 0 / 0.
- `node tools/battles.mjs`: 538 battles, 0 problems, 8 ran out of time.
- Every film reports "replays exactly", no page errors; off is byte-identical (above).

## For each thing the designer asked
- "I want to see what all the special effects would look like if they were transparent at different levels (50%, 80%, 30%...)": done by fxa22 (`?fxa=`), left in the code, unused.
- "Effects as in explosions, particle effects from statuses, snow trails from the ice spike etc. not everything. Projectiles and slashes should probably stay visible as well as rays and lightning.": calm uses the same split. Only explosions and bursts, particles (status ones too), snow trails and after-images get fewer. Shots, slashes, rays and lightning are untouched (close clips, every second: the fire wall, chain, bolts, shards and the fireball in flight are the same at all four levels).
- "It looks busy but the transparency doesn't fix it. Actually looks quite bad at low transparency.": nothing is see-through. There is less of it, drawn solid as today. Clearest in `calm-2-close.mp4` against `before-close.mp4` at 0 s (film 32.0) and 0.8 s (32.4), and `look/before-c32.0.png` against `look/calm-2-c32.0.png`.

## Open calls I made
- **My pick: 2, calm.** Fire still reads as fire everywhere, burning bodies still burn, and the fighters show through at the worst moments.
  Lighter (1) still buries the tanks when a fireball lands on them. Quiet (3) draws no ring when a burn bursts, so the burst itself is easy to miss (the word "SCORCH" and the damage still show).
- **The fire puddle and the other spell patches are not trimmed:** they show where it is dangerous, and the designer named the puddle as an effect only for the see-through study. Their standing licks could be fewer; one line in puddles.js if wanted.
- **The burn bursting is the biggest cause, and it is a sim rule** (burn fills, bursts, fills again every ~0.75 s in the fire wall). Calm only draws it smaller and fewer; how often it happens is balance, not touched.
- **Cast flashes (1.4 s) and Rally Cry's arcs are left as they are:** they say what is coming.
- **Particles are sorted by how many are born at once** (a lick alone is a body's dribble, a crowd of them is a burst). A boss's own particle bursts are thinned like any other (its own drawn looks, its danger marks and strikes are not).

## Try it
`?calm=1`, `?calm=2`, `?calm=3` (off with no switch). Works with `?video=1` films: `node tools/show21/film.mjs <scenario> --seed N --q calm=2`.

## Files
- New, loaded by the game: **js/calm.js** (add to the service-worker list).
- Changed (marked lines): js/render.js, js/fx.js, js/fxkit.js, js/fx-melee.js.
- Tools: tools/calm22/count.mjs (what is on screen, per frame), sum.mjs (per second), cost.mjs (drawing time).
- Deck draft: tools/riffle/decks/r22-calm22.json (not sent).
