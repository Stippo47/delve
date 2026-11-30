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
