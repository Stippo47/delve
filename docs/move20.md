# Heroes retarget and strafe away from crowds (round 20b, lane move20)

The designer, round 20b, word for word:

> "Hero's should be able to retarget and strafe away from large parties."

Branch `move20` (from main 0.49.0). Behaviour only: no damage, health or cooldown number changed. One new file the game
loads: **`js/move20.js`** (sw.js needs tools/build-sw.py; not run, as told). `js/sim.js` has six marked lines that call
it (chooseTarget and movement). Tools in `tools/move20/`, clips in `docs/clips/move20/`, numbers in `tools/move20/out/`.

## Switches

`?move20=0` turns all of it off (the game as 0.49.0, the same fights on the same seeds). One part at a time:
`?move20Target=0` (retargeting), `?move20Crowd=0` (moving out of crowds). Tools: `MOVE20=0` in the environment, or
`MOVE20Q=move20Crowd=0`, or `MOVE20MV='{"onMe":0}'` (any MV field). Every number is in `MV` at the top of `js/move20.js` (herobal20 can tune them there).

## What was asked, what I did, where to see it

**"retarget"**. A hero still weighs every foe twice a second (sim.js chooseTarget), but now with what the fight
looks like right then (`retargetBonus`, by role):
- a foe two of its blows would finish, in reach (shooters, skirmishers, fighters most; tanks least);
- a hurt foe making off (shooters, casters, skirmishers);
- a foe shooter or caster with none of its friends within 110 (skirmishers most: they dive the back line);
- a foe hitting a hurt friend (tanks, shooters, supports and fighters: "protect");
- a foe hitting the hero itself (shooters and casters most: the nearest threat to themselves);
- shooters: the foe nearest to the party; fighters: less for a target with a crowd stood between, and a little less
  for one in the middle of its pack (they would rather take one on the edge).
Hysteresis (`holdTarget`): a hero keeps its target for a while (tank 2.2 s, fighter 1.4, support 1.1, skirmisher
1.0, shooter and caster 0.9) and then changes only for one 0.3 better on top of the old stickiness. A pick 1.0 better
(1.3 for a tank), or the old target out of its reach, breaks the hold at once. A taunt still wins.
Clip: `retarget-caster-after.mp4` **0:01.5 to 0:04** (the Twinfang, red cape, runs past the orcs to the Cultist and
Orc Shaman at the back right and stays on them); `retarget-caster-before.mp4`, same seed: she goes for the casters
and turns back to the orcs at 0:02.5.

**"strafe away from large parties"** (sim.js movement, after the usual move is worked out; the answer is blended in
over 0.35 s and goes through the same steering, momentum and soft separation as every move, so nothing jumps):
- **Shooters, casters and ranged supports kite** once 3 foes are after them within 240 (or 2 within 80). Every 0.3 s
  each of 16 ways is scored by the spot 130 along it and the spot 290 along it: how far each is from the nearest foe
  (the most), how much open floor is round it (walls and corners count against it), a pull back towards friends (the
  tank counts double; stronger when the foes are quicker than the hero and can't be outrun), a cost if the mark would
  be out of shot, and a bonus for the way it is already going (so the choice holds). They keep their face to their
  target, so they shoot as they go (every shooter's shot needs only that; none has to stand).
  Clip: `kite-swarm-after.mp4` (the Archer alone against 14 skeletons): **0:08 to 0:14** she backs along the bottom wall
  shooting, then circles up the left side and across the top; she wins at 28 s with most of her health.
  `kite-swarm-before.mp4` (same seed): the old kite, which already backed off; it works here too.
- **Fighters and skirmishers take the pack's edge** once 3 foes can reach them: every 0.4 s they look at 12 spots round
  their target and walk to the one the fewest of its friends can reach (only if at least one fewer reaches them there),
  then fight from it. Clip: `edge-pack-after.mp4` (the Gladiator in 12 goblins and 2 orcs, starting surrounded):
  **0:00 to 0:02.5** he steps out of the middle to the pack's left edge and fights from there with the goblins on one
  side. `edge-pack-before.mp4` same seed and start.
- **Tanks stand.** They are what the others shelter behind; their retargeting goes after whoever is on a hurt friend.
- A busy fight: `busy-after.mp4` / `busy-before.mp4` (Paladin, Berserker, Archer, Cleric against 10 goblins and
  4 orcs, same seed): after, the Archer and Cleric keep clear of the orcs and the fight ends at 15.8 s; before it is
  still going at 18 s.
- In a stand-off gone on too long (w.stale) nobody kites, as before.

## Measured (same seeds, lane off and on)

`node tools/move20/measure.mjs --n 2` (battle mode: groups = the 15 party-against-foes sets, 6 seeds each x2; swarms =
a random 3-hero party against 12 to 18 small foes; mixed = random parties against the groups' foes). "Surrounded":
seconds with 3 or more foes (not shooters) in reach of a hero. Useful switch: it then hurt the new target within
3.5 s and did not flick back within 2 s.

| | before | after |
|---|---|---|
| groups: party won | 107 of 180 | 111 |
| swarms / mixed: party won | 100 of 120 / 67 of 120 | 96 / 66 |
| time surrounded, all heroes (groups / swarms / mixed) | 11.2 / 11.6 / 9.7% | 10.5 / 11.3 / 9.8% |
| fighters surrounded (groups / swarms) | 17.2 / 15.1% | 14.8 / 11.9% |
| skirmishers surrounded (groups / swarms) | 12.0 / 22.4% | 10.0 / 16.6% |
| tanks surrounded (groups / swarms) | 38.2 / 33.8% | 38.0 / 31.6% |
| damage taken a minute, all (groups / swarms / mixed) | 624 / 600 / 555 | 601 / 573 / 589 |
| target switches a minute (groups / swarms) | 8.9 / 11.7 | 7.3 / 10.3 |
| of them useful | 46% / 56% | 51% / 61% |
| of them flickers (back within 2 s) | 8% / 10% | 5% / 5% |
| overkill (groups / swarms) | 3.6 / 9.4% | 3.6 / 9.4% |
| shots that hit nobody (groups / swarms) | 10 / 29% | 11 / 25% |

Heroes switched target before too (9 to 12 a minute: the old score moved with distance); what changed is which
switches: fewer, fewer flicks back and forth, more that land. Skirmishers changed most (14 to 8 switches a minute in
groups, flickers 17 to 13%). Overkill did not move.

Win rate by role, `tools/tourney20/run.mjs --quick` both ways (labels move20-off-quick, move20-on-quick in
docs/tourney20/): duels and 2v2s within 1 point for every role (one foe: little to retarget, no crowd), except melee in
the 2v2s 52 to 55, ranged 65 to 63. Alone against three majors: ranged 68 to 71, caster 57 to 55, skirmish 49 to 45,
support 33 to 30. Bosses within 2 points. (`node tools/move20/roles.mjs move20-off-quick move20-on-quick`.)

Dungeons (`tools/balance.mjs --tier 2 --rank 2 --reps 2`, 18 leads, 324 runs a seed, four seeds, the same seeds each
way): rooms a run **before 1.98 / 1.78 / 1.73 / 1.91 (mean 1.85), after 1.87 / 1.79 / 1.81 / 1.93 (mean 1.85)**. By role
(mean of the four) before / after: caster 2.03 / 1.95, support 1.99 / 1.93, ranged 2.16 / 2.15, melee 1.56 / 1.59,
skirmish 1.56 / 1.58, tank 1.65 / 1.71. The seeds alone differ by up to 0.25, so per-role moves under 0.1 are noise.

**The dungeon drop (fixed).** My first build lost about 8% of rooms (1.73 / 1.73 on seeds 1 and 2). Each pull turned
off in turn, seed 1 (before 1.98, first build 1.73; `tools/move20/out/abl/`): onMe off 1.97, hold off 1.89, near off
1.87, wall/pack off 1.85, kill off 1.84, guard off 1.81, exposed off 1.78, run-off off 1.67 (that one is noise: the
seeds swing this much). The fault was "a foe hitting this hero" and "a foe hitting a hurt friend" scoring for foes the
hero couldn't reach: a fighter shot at by a foe archer at the back of a room ran past the foe in front of it to get at
the archer, and into the next pack. Fixed in the rules, not the numbers:
- those two count only for a foe in the hero's own reach (a shooter: in range; a fighter: within its reach + 90);
- in a dungeon room with a fight on, a foe that hasn't woken yet loses 0.9 (never a pick worth leaving the fight for);
- in a dungeon, the pulls count only for foes near the hero (380 to 520 by role), not across the room.
Battle mode keeps its gains with the fix (measure, final build): groups won 110 of 180 (107 before), swarms 97 (100),
mixed 68 (67); fighters surrounded 14.8 / 11.2% (17.2 / 15.1 before), skirmishers 10.0 / 17.6% (12.0 / 22.4); switches a
minute 7.5 / 10.3 (8.9 / 11.7), flickers 5 / 6% (8 / 10%). Tourney (--quick, label move20-on2-quick) against 0.49.0:
every duel and 2v2 role within 1 point except melee in 2v2s 52 to 55 and tank 33 to 31; alone against three majors
melee 35 to 32, ranged 68 to 70; bosses within 2.

## Calls I made

- Retargeting is weighed in the old score, not a new brain: the hero still sees the foes the same way (pick lanes on the
  wagon, taunts, healer hunting, out-of-reach), so every other system's pull still works.
- Shooters keep firing while kiting (they already could: a shot needs the face to the target, not standing still). No
  hero in the game has a kit that must stand to shoot, so "stop to shoot when safe" never comes up.
- Tanks don't move out of crowds (they shield). Skirmishers use the fighters' edge move; their own in-and-out moves stay.
- Only heroes (and heroes on the other side in hero battles). Foes are as they were.

## What is still off, honestly

- The gains are modest in the numbers: fighters and skirmishers are surrounded a fifth less, shooters were rarely
  surrounded before and still aren't, and win rates are within noise of before. Tanks take a little more of the crowd.
- In swarms, a shooter or support that kites is surrounded slightly more often (ranged 3.3 to 4.8%) because small quick
  foes can't be outrun; the pull back to friends helps but doesn't remove it.
- The edge clip now starts with the Gladiator already surrounded (1.8 s into the fight); he is out at the left edge
  of the pack by about 0:02.5 and fights from there. Clips have no target marker, so retargeting shows only as who runs at
  whom.
- Fights with a kiting shooter run a little longer (the archer alone took 24 to 31 s instead of 20 to 29).
- tools/battles.mjs: 538 battles, 0 problems; out of time 9 to 13 (it varies run to run; 9 with the lane off).

## Checks

`node --check` every js: clean. `node tools/preview-check.mjs`: 0 / 0 / 0. `node tools/battles.mjs`: 538 battles,
0 problems, 9 to 13 out of time (10 on the final build; 9 with the lane off).

## Tools

`tools/move20/measure.mjs` (the table above; `--mv '{"crowd":false}'` one part off), `film.mjs <scenario> --seed N
[--off]` (video-mode clips of `tools/move20/scn/*.json`), `trace.mjs` (one hero's path and mode, headless),
`scnrun.mjs` (a scenario on several seeds), `roles.mjs` (tourney role table).
