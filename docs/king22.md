# Round 22, lane king22: the Bone King overhaul (plan)

The designer: "I think the skeleton boss needs an overhaul overall. It's look, design, how it snaps before it charges,
how it barely animates and it's lamp doesnt do much. I don't know if I like the spike attacks they do. At least the
look. Why when they charge they leave a spike trail?"

He stays the Crypt's Bone King: a big skeleton king seen from above, skull, tall gold crown with soul-blue gems, iron
pauldrons, an ermine collar, a ragged purple cape, a greatsword and a soul lantern. Same room (throne, pillars, four
graves), same four phases, about as hard as now. The old King stays behind `?king=old`.

## What was wrong (found by filming him first)
- He is one SVG picture whose two arm layers swing a little: he slides about the room stiff as a board.
- "Snaps before it charges": the Grave Lance sets his facing straight onto the target the frame it starts, then he
  glides 0.24 s down the line with no step. The cleave and twin cleave snap him round too (0.4 rad / all of it at once).
- "Spike trail": two things. Every Grave Lance's strike draws bone spikes bursting up along its whole line (the shared
  strike picture for a bone line, round 9); and in phase 4 the lance also leaves a wall of bone along its line for 6 s
  (round 8's "Last Court": "his lance leaves a wall of bone behind it", to carve the hall into lanes). Nothing in the
  picture says why a sword thrust makes spikes, so it reads as a trail.
- "Spike attacks": the Bone Rows (phase 2+): three lines of white spike knots out of the floor; the graves and his leap
  landing burst into the same spikes.
- The lamp: a picture in his left claw. It does nothing: no light, no part in any move.

## The look
Drawn in code as one figure with one outline (boss-draw.js `figure`, like Cinder and the Sand Wurm), from the SVG's own
shapes and colours, so he is the same king, now jointed:
- skull with a jaw that opens (casting, roaring, clacking while idle), eye sockets with a cold blue point of light that
  looks where he is about to strike; the crown (blue soul-fire on it from phase 3);
- bony arms (upper arm, forearm, claw) from under the pauldrons, solved to where each hand is (two-bone IK);
- the greatsword held in the claw: carried, drawn back, swung, levelled, driven into the floor;
- the lantern on a short chain from the other claw, swinging as he walks and turns (a spring), with a real light pool
  on the floor round it;
- the cape trailing behind, swinging out on turns and streaming in the lunge.

## How he moves
- Idle: breathing (shoulders rise and fall), the skull turns to look at whoever he wants, the lantern sways, the jaw
  clacks now and then, the cape ripples.
- Walk: a heavy stride: the body rocks side to side and bobs, shoulders roll, the sword arm swings, the lantern swings.
- He turns at a walking pace before every move (no snapping); his body turns into the move while the floor mark fills.
- Hit: the skull and shoulders jolt back along the blow.

## The attacks (kept / changed / cut)
Each one is told by his body first (pose and wind-up), and the floor mark (the shared `addDanger`) fills under it.
| move | phase | his body | the floor | change |
|---|---|---|---|---|
| Cleave | 1+ | turns, sword drawn back over the shoulder, body twisted, then a full sweep | the same cone | kept, no snap |
| Grave Lance | 1+ | turns into it, crouches, sword levelled back at the hip, lantern swung back for balance; then a real lunge (lean, stride, cape streaming); the sword sticks in the floor and he heaves at it (the window) | the same line | kept; wind-up added; no spikes along it: a dust furrow and the sword's streak |
| Twin Lances | 4 | the same, twice | | kept |
| Twin Cleave | 3+ | forehand then backhand, the body winding each way | two cones | kept, no snap |
| Grasping Dead (was Bone Rows) | 2+ | lifts the sword point-down in both claws and drives it into the floor; cracks of soul light run from it | the same three rows of circles | **changed**: skeletal arms claw up out of the floor and clutch, then sink (no spikes) |
| Soul Nova | 3+ | lifts the lantern high over his head, it blazes, the jaw drops | the same circle | kept; now told by the lantern |
| Soul Ring | 3+ | swings the lantern round himself on its chain, faster and wider | the same ring | kept; now told by the lantern (Nova and Ring finally look different on his body) |
| Bone wall behind the lance | 4 | | | **cut** (see below) |

Why cut the wall: the designer asked why. It was round 8's idea (walls to carve the hall into lanes in the last
phase). In play it reads as a trail of spikes left by a charge, with no cause you can see; making it read as "a wall
rising" would need a move of its own, a new rule. Phase 4 keeps the whole court, the twin lances and the curse.

## The lamp, in play and in look
- Its light: a pool of cold blue light round the lantern on the floor, swinging with it; in phase 3 (the hall goes
  dark) it and the crown are the only light.
- It calls the court: he raises the lantern, souls fly out of it to a grave, and the grave breaks open when its soul
  lands (the grave's mark fills while the soul flies), so you see the court come from the lantern.
- Souls come home: when one of his court falls, its soul flies back into the lantern, which burns brighter with
  each one it holds (up to five), and spends them when he calls the court again.
- The soul moves (Nova, Ring) are cast with it, as above.
Numbers and timers of the court stay as they were (balance).

## The phases (turns)
- 1 the Duel, 2 the Court (at 66%): he crouches and leaps back to his throne (a real jump, a shadow under him, the
  landing mark), lands, lifts the lantern and sends souls into the graves.
- 3 Unbound (40%): head thrown back, jaw wide, arms out; the crown catches soul-fire; the hall goes dark.
- 4 the Last Court (16%): sword driven into the floor, lantern raised high, a soul to every grave at once.
- Death: he stops, the crown's fire and the lantern go out, he folds into a heap of bones, the lantern falls and the
  crown rolls free.

## Checks
Win rates before/after with `tools/runs.mjs --boss --theme crypt` (tools/king22/measure.sh), battles.mjs,
preview-check. Clips: a full fight before and after on the same seed, and each wind-up, the lamp, idle.

---

# Report (lane king22)

New files the game loads: **js/boss-king.js** and **js/boss-king-fx.js** (for sw.js). Edited: js/boss.js (the switch,
marked), tools/runs.mjs (`--q`, marked), docs/BOSS-bone-king.md (a pointer). Switch: `?king=old` (game, lab, films,
`tools/runs.mjs --q king=old`). Test one move: `?bossroom&theme=crypt&bossmove=cleave|twin|lance|rows|nova|ring`,
`&bossphase=2..4`. Clips: docs/clips/king22/ (watch tool tools/king22/watch.mjs, scripts tools/king22/clips.sh,
tools/king22/measure.sh). Clip seconds below are video seconds (30 fps).

## The designer's words, one by one
- "It's look": drawn in code as one jointed figure from the SVG's own shapes and colours (same skull, crown, gems,
  pauldrons, ermine, cape, sword, lantern), plus bony arms, a jaw that opens, cold lights in the sockets that look
  where he means to strike. idle-walk-lamp.mp4 (whole clip; he wakes at 0:06), windup-cleave.mp4.
- "design": every move told by his body first (below); the lantern given jobs; spikes replaced; trail cut.
- "how it snaps before it charges": the old lance set his facing onto the target in one frame, then slid 0.24 s.
  Now he turns into it at a visible pace while the line fills, crouches, draws the sword back level beside him, leans
  back, the lantern swings back, a glint runs to the point, then a 0.3 s lunge with the cape streaming; the sword sticks
  in the floor and he heaves at it (a slit and grit at the point) until it comes free. windup-lance.mp4 0:02-0:05;
  old snap: before-full-fight.mp4 0:13.9. The cleave's 0.4 rad snap and the twin cleave's full snap are gone too.
- "how it barely animates": breathing, skull turning to look, jaw clacks, a rocking stride with the sword arm and
  lantern swinging, the cape a spring that swings out on turns; struck, he jolts along the blow. after-full-fight.mp4
  0:07-0:14, idle-walk-lamp.mp4.
- "it's lamp doesnt do much": it lights the floor round him (a pool that swings with it; with the crown the only light
  in phase 3), it casts the soul moves (Nova: lifted high over his head, windup-nova.mp4 0:02-0:04; Ring: swung round
  him on its chain with a sweep of light, windup-ring.mp4 0:02-0:04), it calls the court (souls fly out of it to each
  grave, the grave breaks as one lands: after-full-fight.mp4 0:31-0:33, turn-last-court.mp4), and fallen court fly
  home into it, which burns brighter (up to five souls).
- "I don't know if I like the spike attacks they do. At least the look": the Bone Rows are now the Grasping Dead:
  he lifts the sword point-down and drives it into the floor, soul light runs out under the floor, and at each spot a
  skeletal arm claws up, its fingers spread then curl, and it sinks. Same rows, damage and stagger (its knock 130 -> 90:
  a hand grabs more than it throws). windup-rows.mp4 0:02-0:04. The graves and his leap landing no longer burst
  into spikes either (soul light and slab chips; a quake of dust).
- "Why when they charge they leave a spike trail?": two causes. (1) Every Grave Lance's strike was drawn with the
  shared "bone line" picture, which is bone spikes bursting up along the whole line (round 9). (2) In phase 4 his lance
  also left a wall of bone along its line for 6 s: round 8's Last Court ("his lance leaves a wall of bone behind it"),
  meant to carve the hall into lanes. Both cut: the lance is drawn as a short streak and dust, and there is no wall.
  Old: before-full-fight.mp4 from 0:82 (phase-4 lance and wall). New: after-full-fight.mp4 0:64-0:70 (phase-4 lances,
  nothing left behind). Why cut rather than make it a clear wall rising: it needs a cause you can see, i.e. a move of
  its own (him raising a wall on purpose), which is a new rule; the phase keeps the full court, double lance and curse.

## Phase turns and death
Leap to the throne as a real jump (crouch, arc, landing quake, then the lantern raised): after-full-fight.mp4 0:30-0:33
(turn-court-leap.mp4 starts him at the throne, so the jump there is short). Unbound: head back, jaw wide, arms out,
crown catches blue fire: turn-unbound.mp4 0:01-0:03. Last Court: sword driven down, lantern raised, a soul to every
grave: turn-last-court.mp4 0:01-0:04. Death: he folds into a heap of bones, sword dropped, crown rolled, lantern on its
side going out: death.mp4 0:09.5 onwards.

## Balance (tools/king22/*.txt; `tools/runs.mjs --boss --theme crypt`)
| party (level) | before | after |
|---|---|---|
| paladin, archer, cleric, twinfang L29 (40) | 19 | 14 |
| same, L32 (40) | 22 | 24 |
| same, L32 seed 5000 (40) | 21 | 30 |
| same, L35 (40) | 32 | 36 |
| same, L32, 120 fights (seed 300; before = `--q king=old`) | 68 (57%) | 71 (59%) |
| paladin, berserker, twinfang, tower L32 (30) | 28 | 27 |
| archer, pyromancer, frost, storm L32 (30) | 0 | 3 |
| paladin, archer, twinfang L32 (30) | 6 | 2 |
The 40-fight rows swing by about 8 either way; the 120-fight row says about the same (+2 points). No numbers changed
except the rows' knock. Checks: battles 538 / 0 problems / 8 out of time; preview-check 0 / 0 / 0; the bone-king show
scenario (two kings) films and "replays exactly" (seed 1000).

## Calls I made (in the deck as questions)
- Bone wall cut (above). - Hands instead of spikes. - The lantern's jobs kept to things you can see (no new rule such as
  light buffing the court). - His size unchanged (bigger would change his reach).

## Honest notes, still off
- At the whole-hall zoom of the full fight he is small, so the wind-ups read better in the close clips.
- The Grasping Dead's arms, once clutched, read a little like white posts from far out (they sink at 0.4-0.85 of 0.7 s).
- The lantern sometimes swings across his face during the Ring.
- The Book still shows his old SVG on lists that use `def.art`; `def.picture` (a new drawn face) is set, not checked in
  the Book by eye.
- The after full fight (seed 3) is a party loss at 96 s; the before one a win at 127 s (same seed, he plays differently).
