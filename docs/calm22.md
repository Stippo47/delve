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
