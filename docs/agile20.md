# Misses you can see, quicker feet, shorter time to kill (round 20, lane agile20)

The designer, round 20, word for word:

> "Maybe balance it more to be a shorter ttk for hits that land but maybe make them more agile? I want abilities and
> attacks to miss."

Branch `agile20` (from 0.45.0). One new file the game loads: **`js/agile.js`** (sw.js needs tools/build-sw.py; not
run, as told). Tools in `tools/agile20/`, clips in `docs/clips/agile20/`, raw numbers in `tools/agile20/out/`.

## Switches

`?agile=0` turns all of it off (the game exactly as 0.45.0: same seeds, same fights). One part off at a time:
`?agileSwing=0` (wind-ups), `?agileAim=0` (shots), `?agileLob=0` (lobs and the aimed Smite), `?agileStep=0`
(sidesteps), `?agileStrafe=0` (drifting round a foe), `?agileDmg=0` (the harder blows). The tools take `AGILE=0` in
the environment (`AGILE=0 node tools/balance.mjs ...`). Every number is in `AG` at the top of `js/agile.js`.

## What was asked, what I did, and where to see it

**"I want abilities and attacks to miss."** Misses now come from what happens on screen:

- **Melee blows wind up and are committed.** A plain blow (every unit without its own brain) now has a wind-up of a
  quarter of its attack time (0.16 to 0.3 s; a skirmisher's jab 0.7 of that). The arm draws back in that time (the
  pose already had a wind-up for the few kinds with one). While it winds, the swinger turns at only 0.22 of its
  turn, and the blow lands on whoever is in its own reach and arc when it comes round (the 6 extra reach and 0.2 rad
  of extra arc it had are gone for these). Nobody there: the swing arc is drawn through empty air, a puff of air at its
  end, and the round 19 "miss" swish beside the one it was meant for.
  `docs/clips/agile20/melee-whiff.mp4` **0:03.9** (the orc winds up, the two heroes step back, the swing goes through
  the air) and 0:04.6 (the other orc).
- **Shots fly as real things and can be stepped out of or outrun.** They already flew; what changes: a shot hits
  what it touches on the drawn body (`u.vr`, +the shot's size), not the much wider spacing body (it was 1.1 x 1.3 the
  sprite, so an arrow a body's width wide still hit). A plain shot is led only sometimes (heroes 70% of shots, foes
  45%; it was always), a little looser for foes. Homing shots turn at 0.55 of what they did. A shot that goes close
  by and hits nobody leaves the "miss" swish on the one it passed.
  `docs/clips/agile20/archer-duel.mp4` **0:01.6 to 0:02.4** (the red archer's fan of arrows: the blue archer steps to
  his right and most of them go past), 0:02.2 (one arrow just past his shoulder). Before: `archer-duel-before.mp4`.
- **Area abilities land where they were aimed.** A thing lobbed at a foe no longer steers after them in the air
  (round 19 made every lob follow its target; lobs to friends still do): it lands where it was thrown, half the time
  where the foe was going. A lob whose work is on that one foe (the Quartermaster's pot, the Slinger's stone) misses
  if the foe has left the spot. Smite, the most used ability that always landed (97%), is now a circle of light on the
  floor where the foe stood and the pillar comes down there 0.42 s later, on whoever is in it.
  `docs/clips/agile20/area-aimed.mp4` **0:02.3 to 0:02.8** (the gold circle at the Twinfang's feet; she moves off; the
  pillar falls on the empty spot).
- **A hidden dodge roll is shown.** When a unit's dodge chance comes up it now takes a visible step out of the
  blow's way, with the swish (it was only the word).

**"maybe make them more agile?"** Units see what is coming (a wind-up aimed at them, a shot on course, a charge; the
code that already does this is threat.js) and sometimes sidestep it: a quick push off and an eased stop over 0.3 s,
about 35 to 45 across, dust from the feet, then 0.6 to 1.1 s before another. How likely by role: skirmishers 75%,
shooters 60%, casters and supports 50%, melee 45%, tanks 30%; plain foes 27% (heavier ones less, quick and ranged
ones more), elites 40%. A unit winding up its own blow may give it up to step out of one that will land first (80% of
its chance). Bosses, slimes, chains, wagons and things stood in place do not step. Waiting in reach for its next blow
or shot, a unit drifts slowly round its foe (a third of its walk, a slow to and fro) instead of standing; with its
blow nearly ready it stands and swings. Separation is untouched: steps go through the same physics (no new jumps).
Clips: `busy-before.mp4` and `busy-after.mp4` (same fight, same seed, the whole 12 s; no single second to point at).

**"a shorter ttk for hits that land"**: every blow that lands does 1.6 times what it did (a boss's own blows 1.2
times); heals do 1.3 times.

## The numbers (tools/agile20/measure.mjs, 160 duels, 160 two-on-twos, 180 party-against-foes fights, same seeds)

|                                   | before (agile=0) | after |
|---|---|---|
| melee blows landed, duels / pairs | 99% / 100% | 75% / 75% |
| melee blows landed, crowds        | 92% | 71% |
| plain shots landed, duels / pairs | 88% / 88% | 60% / 62% |
| plain shots landed, crowds        | 95% | 83% |
| hero abilities that landed (of those that hurt anyone) | 80% | 69% |
| time to kill, first landed blow to the fall (mean / median) | 20.8 / 13.9 s | 14.5 / 9.6 s |
| landed blows to kill              | 25.1 | 15.6 |
| fight length: duel / pair / party against foes | 21.4 / 31.7 / 61.4 s | 17.1 / 25.7 / 46.1 s |
| win rate by role (duels and pairs): ranged, skirmish, caster, melee, tank, support | 69, 67, 47, 53, 43, 28 | 68, 63, 55, 50, 40, 29 |
| party sets won                    | 111 of 180 | 107 of 180 |

Fights are 20% (duels, pairs) to 25% (parties against foes) shorter. The roles stay in the same order; the gap from
the strongest to the weakest is the same (duel win spread, sd 34.1 before, 34.7 after: the tourney lane's brackets are
the real measure). Party sets that moved most: cherubs and angels 10 of 12 to 4 of 12, sand serpents 12 to 7, Mob with
rattlers and brutes 3 to 0, wisps and wolves 4 to 8, golems 6 to 10 (`tools/agile20/out/compare.txt`).

**Dungeons** (tools/balance.mjs, 18 leads, every dungeon, tier 2, rank 2, 324 runs each way): rooms a run 1.79 before,
1.95 after. By role: tank 1.85 to 1.98, ranged 1.87 to 2.18, skirmish 1.78 to 1.91, melee 1.54 to 1.51, caster 1.74 to
1.83, support 1.94 to 2.25. The Sewers (rats) got harder (1.2 to 0.8 rooms); the Crypt and Spire easier.

**Bosses** (tools/physics19/bosses.sh: each boss in its own room, paladin, archer, cleric, twinfang, 20 fights each):
party wins 158 of 220 before, 167 after; boss fights 30 to 40% shorter. Spider 15 to 19, idol 17 to 18, ooze 12 to 13,
Cinder 9 to 7, Sand Wurm 12 to 11, Great Engine 11 to 16, Bone King 4 to 9, Winter Queen 15 to 19, Seraph 17 to 20,
Chieftain 15 to 14, Elder Ent 20 to 20. With the same 1.6 on a boss's own blows the party won only 123 of 220 (Cinder 2
of 20): a boss's blows are telegraphed and already stepped out of, so they gained nothing from the misses but the
party's heals rose only 1.3. A boss's own blows (its body, its parts, its danger zones) go up 1.2 instead.

**Campaign** (tools/play16/campaign.mjs, archer-fill, until four bosses are beaten): the run each boss fell in.
Seed 1 before: Wildwood 9, Warren 17, Sewers 39, the Crypt never (120 runs, stuck at its second mini-boss); after: 11,
25, 91, 96. Seed 2 before: 11, 23, 33, 40; after: 9, 21, 25, 45. Winnable both ways; the Sewers (rats: small, quick,
and now hard to hit) is where seed 1 got stuck longest after.

## Numbers I changed (all in `js/agile.js` AG, nothing in units.js or the kits' own numbers)

wind-up 0.26 x attack time within 0.16 to 0.3 s (skirmish x0.7); turn while winding 0.22; reach slack 6 to 0, arc
slack 0.2 to 0.05 rad (plain blows); shots led 70% heroes / 45% foes (was always); aim spread +-0.035 heroes, +-0.06 foes
(was +-0.04); shot hit radius the drawn body (was the spacing body); homing turn x0.55; lobs at foes led 50%; Smite
0.42 s delayed, radius 34; sidestep chances as above, 0.3 s, peak 190 to 300 (2.8 x walk), 0.6 to 1.1 s between,
seen from 0.06 s into a wind-up; drift 0.32 of walk; damage x1.6 (a boss's own x1.2); heals x1.3.

One fix found by the measuring, not part of the request: the Warlock's demon burst and the Shaman's totem fed each
other for ever (a stack overflow in a two-on-two; on main too). The totem now passes the hit's "proc" mark on
(kits2.js).

## Calls I made

- Multiplied damage in one place (sim.js hurt) instead of re-pricing every unit: same for heroes, foes and bosses, so
  the room strengths and prices still line up. Heals up less than damage (1.3 against 1.6), so fights do end sooner.
- Only Smite turned into an aimed strike. The other abilities that always land are on yourself or round yourself
  (Consecrate, Whirl), dashes that already go where they were pointed (Shield Bash), or a teleport (Backstab). Turning
  every target-locked ability into an aimed one is a per-ability job; Smite was the one used most.
- Bosses do not sidestep and their moves are as they were (their own brains already telegraph with danger zones); their
  blows go up 1.2, not 1.6 (see Bosses above).
- The miss is the round 19 swish (wordless), not a word, for video.

## What is still off, honestly

- Crowds: a blow into a crowd still lands on somebody 71% of the time. That is right (there is somebody there), but
  the misses read best in duels and small fights.
- The Smite circle is small and gold on the floor; in a busy fight it is easy to miss. A brighter tell is an art call.
- The Sewers got harder (rooms a run 1.2 to 0.8; a campaign seed spent 50 more runs there). Rats are small and quick:
  blows and shots now miss them. Their numbers are untouched; that is a call for the designer or the tourney lane.
- Some sets moved a lot (cherubs and angels, sand serpents). Flying foes are small: shots that clip their sprite now
  miss them more. Worth a look by the tourney lane.
- Sidesteps reach units in groups too; in `busy-after.mp4` they read as footwork, but nobody has watched a whole run.

## Checks

`node --check` all js: clean. `node tools/preview-check.mjs`: 0 / 0 / 0. `node tools/battles.mjs`: 538 battles, 0
problems, 9 out of time.
