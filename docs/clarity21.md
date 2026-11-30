# Round 21, lane clarity21: less busy fights, health shown by darkening

The designer, word for word: "The rat vs the paladin was too busy. Maybe have hp show by making hurt entities turn
darker up to 60-70% at 0 hp."

Clips and stills are in `docs/clips/clarity21/` (times are clip seconds; the title card takes the first 3.4 s).

## What was on screen (measured, not guessed)

`node tools/clarity21/measure.mjs rats-paladin --seed 2012 [--q hpdark=0]` reads the page's own state once a second
of fight (seed 2012 on 0.54.0: the Paladin wins at 11.9 s, step 715, the same with and without this lane, so the
sim is untouched). Means over the fight, before -> after:

| thing on screen | before | after |
|---|---|---|
| health bars over units | 48.3 (74 at the start, every unit, hurt or not) | 1 (the Paladin's thin bar) |
| full side rings under units | 48.3 | 1.5 (the swarm's are faint and thin) |
| danger circles on the floor (rat pounces) | 7 | 0.3 |
| "!" warning marks | 0.9 (4 at peaks) | 0 while 16+ are fighting |
| bites/claws drawn at once | 2.9 (11 at peaks) | 1.3 (2 per spot at most) |
| particles drawn | 94 (265 at peaks; most are dash dust) | 48 |
| bodies on the floor | 19 | 19 (kept: they tell the story) |

Other things seen and kept: the side labels and counts (they tell the story), the Paladin's holy ring and
sparkles (his ability), the dead rats (faint already), shadows.
The biggest single problem beyond the bars: the Paladin was buried under the rats, often not visible at all.

## What was asked, and what was done

**"Maybe have hp show by making hurt entities turn darker up to 60-70% at 0 hp."**
A hurt unit is drawn darker: 0% at full health, 65% at none, in 10 steps (each 6.5%). It is mixed towards black, so
the hue stays (blue stays blue, not grey). The outline is not darkened. Cost on the phone: none per frame beyond
what was drawn before: each sprite or art part keeps a cached darkened copy per step (made once, like the existing
grey and flash copies), and the frame draws that copy instead of the plain one. A rat's code-drawn tail darkens
with its body.
- Stills: `steps-light-crypt.png`, `steps-dark-ember.png` (rats and Paladins at 100/75/50/25/~0%, then a dead rat
  and a downed Paladin). The dead/downed look (grey, faint) reads clearly apart from the darkest hurt step (full
  colour, solid). Ember has the darkest floor in the game (#76554A); the darkest rat still reads against it. Video
  mode's floors are all mid to light; in the dungeon the corner fog is darker, a darkest-step unit right in the
  corner of a dark-mood room may read less (not seen in my checks).
- Health bars: off for ordinary units when darkening is on. Heroes keep a thin bar (80% as wide, 3.2 thick instead
  of 4.5) where they had one (battle mode and staged fights): a hero's exact health is who is about to fall, and
  there are few of them. Bosses keep their bar (over the head in battles, the top bar in the dungeon). The Book's
  previews keep theirs. `?herobar=0` takes the heroes' off too.
- Clip: `rats-paladin-after.mp4` against `rats-paladin-before.mp4`, same seed: at 6.5 s and 9 s.

**"The rat vs the paladin was too busy."** Cut, in order of how much it helps, each with its own switch:
1. `bars`: the bars (above). 74 bars down to 1.
2. `front`: in a crowd, a small side (3 or fewer standing: the lone Paladin) is drawn over the swarm on the floor
   (units in the air still go over him). He was buried before; now he can be seen fighting (9 s).
3. `rings`: a swarm's side rings (a side of 10+ standing in a crowd of 16+) faint and thin; small sides keep theirs.
4. `dust`: in a crowd, one swarm dash in three shows its kick, landing ring and dust (picked by where it happened,
   not the sim's dice).
5. `bites`: in a crowd, at most two bites/claws drawn at once on one spot, each 25% shorter.
6. `warn`: in a crowd, no "!" over a swarm unit winding up and no danger circle for a swarm's pounce.
Once fewer than 16 are standing everything returns (in the rats clip the "!" and circles come back at about 14 s,
with 12 rats left): the end of a fight is readable as it was.

**Normal game too.** All of it applies in the dungeon and battle mode as well, not only videos: the bars were
the same clutter there and the darkening reads the same. `normal-crypt.mp4` (a crypt room: enemies darken, no bars
over them; the hero cards at the bottom keep their bars). The style-4 "Wash" health look is skipped while the
darkening is on (they would stack).

**Other fights after:** `mirror-party-after.mp4` (four heroes a side; thin bars, heroes darkening, downed heroes
grey; around 20 s) and `bone-king-after.mp4` (the Bone King keeps his full bar; around 50 s). The Bone King fight on
these seeds runs to the time limit, so the clip stops at 54.6 s mid-fight; it shows the look, not an ending.

## Switches

- `?hpdark=0` (or localStorage `delve.hpdark` = '0'): everything from this lane off, as before.
- `?clr_dark=0`, `?clr_bars=0`, `?clr_front=0`, `?clr_rings=0`, `?clr_dust=0`, `?clr_bites=0`, `?clr_warn=0`: one part off.
- `?herobar=0`: no thin bar on heroes either.
- `?hpdarkmax=50|65|80`: how dark at no health (testing; stills `dark-50.png`, `dark-65.png`, `dark-80.png`).
No settings-page toggle was added (one switch was asked for; the old Health bars setting still turns bars off).

## Open calls and picks

- How dark at none: 65% (the deck asks; 80% turns a dying hero nearly black and loses his face, 50% hides the
  nearly dead).
- Heroes' thin bar kept, bosses' bar kept (reasons above).
- "A crowd" = 16+ standing, "a swarm" = a side of 10+ (never a boss or a hero).
- Lifting a small side over the swarm is a draw-order change: a rat on the floor beside the Paladin now draws under
  him, not over. Leaping rats still draw over him.

## Files

New: `js/clarity.js` (loaded by the game, through render.js, hpstyle.js, scenery.js). Tools: `tools/clarity21/`
(measure.mjs, steps.mjs, errs.mjs).
Shared files, each line marked `(round 21, lane clarity21: ...)`: js/render.js (dark sprite, rig dark, tail, rings,
order, particles, "!"), js/parts.js (paintRig/composeRig/drawRig take a darkness; cached darkened part copies),
js/hpstyle.js (bars), js/scenery.js (danger circles), js/fxkit.js (a gate on effect marks, and a getter to measure).
Not touched: sim, intro/replay, sound. Films were made with `--noreplay` (the replay is lane show21's).

Checks: node --check all clean; preview-check 0/0/0; battles 538, 0 problems, 8 out of time.

Still looks off / honest notes: when the whole swarm is hurt by the Paladin's holy ring, the pile becomes a dark
mass (that is the health showing, but it is a lot of dark at once); the side's strength bar at the top already says
the same. Mid-crowd, leaping rats still cover the Paladin for moments.
