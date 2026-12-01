# Round 23, lane king23: the Bone King, the designer's notes on the remade King

Branch king23 (from main 0.63.0). Clips and stills: docs/clips/king23/ (seconds below are video seconds, 30 fps). Tools:
tools/king23/ (clips.sh films every clip; watch.mjs records a fight frame by frame, with `--zoomx` for a closer look than
the game's zoom allows and `--after` to run code once the fight is under way; still.html + still.mjs draw him alone at
full size beside a small skeleton; measurements *.txt). The server ran on **9022**, not 9012: port 9012 (and 9013) on this
PC is held by another program (ArmourySocketServer.exe), so `node tools/serve.mjs 9012` fails with EACCES. Calm23's port
9013 is taken the same way.

Kept as the designer said: his look, idle, court, size, the cut wall, the lantern's abilities. No numbers changed except
what the large hand needs (below).

## The designer's notes, one by one

1. "Don't like the sword stuck mechanic. Could slam sword in ground to trigger the hands attack though."
   - The stuck sword is gone: after the charge he skids to a stop in a puff of grit, rises out of the lunge and brings the
     sword back up; no heaving, no open back (the 35% extra damage from behind while stuck is gone with it). lance.mp4
     1.77 s (lunge) to 3.6 s (back at rest). Before: ../king22/windup-lance.mp4.
   - The Grasping Dead is now called by a slam: he raises the sword high at his side (drawn larger, nearer the eye; a
     glint runs to its point), brings it over and slams it point-first into the floor in front of him (a jolt, a white
     shock ring, cracks, soul light). From the slam point cracks of soul light run to each row and along it, and the hands
     come up behind them one after another. slam-close.mp4: raise 1.4-1.75 s, slam 1.87 s, hands from 2.0 s.
     slam-hands.mp4 (whole room): slam 2.25 s, hands 2.4-3.0 s. Full fight: the raise from 33.6 s, 47.7 s and 60.4 s,
     each slam about 0.7 s later.
     The last-phase turn's sword-in-the-floor uses the same slam (turn-last-court.mp4 2.2 s, full fight 67.7 s).
2. "Don't love the hands. Should have large hands at the end" (and the lead: from far away the small ones read as posts)
   - Each row ends in one large hand (in place of its last two small ones): it bursts up open as the crack reaches it,
     snaps shut on whoever stands there and holds them 0.8 s, then sinks. slam-hands.mp4 3.0 s (up, open), 3.3 s (grab),
     4.1-4.5 s (sinks).
   - The small hands are mostly hand now, drawn like the small skeletons' claws (one outline, bone shading): a wide palm,
     four long jointed fingers spread open, a thumb, a short wrist, up through a dark crack; they clutch into claws (not
     fists: fists read as posts) and sink. slam-hands.mp4 2.4-3.0 s is at whole-room distance; full-fight.mp4 34.3-35.3 s
     at the full fight's zoom, where they read as small white hands.
3. "The slash area should match the animation."
   - The cleave and twin cleave are posed from the red area itself: the sword's point sweeps that cone, from the side the
     sword starts on, across its whole width, at its edge (175), passing its middle as the blow lands. To reach the edge
     his whole body turns into the blow, the shoulders further, the arm out at full length. The white smear is his own
     now, following his sword exactly (the shared crescent always swept the same way, and came before his swing).
     cleave.mp4 3.5-3.7 s (and the next one at 5.8 s); twin-cleave.mp4: forehand over the first area 3.3 s, wind back,
     backhand over the second 3.9-4.0 s. Before: ../king22/windup-cleave.mp4 (the blow lands while the sword is still back).
   - Found while checking frame by frame: when a stun or knock-out caught him mid-tell, his red area kept filling and
     struck while he stood frozen (a hit with no swing; the swing came after). Now his telegraphs wait while he is held
     (stunned, frozen, asleep, terrified), so the blow always lands with the swing: cleave.mp4 is such a case (stunned at
     the end of the tell; the area waits; the sweep and the blow at 3.5 s). This is a new rule, so it is in the deck as a
     question (shared-file edit: js/sim.js dangerTick, `z.hold`, marked).
4. "Layering is weird with hand" (and the lead: it shouldn't swing across his face)
   - The lantern is drawn inside his figure now, one outline with him: hanging, it is under the claw that holds it (the claw
     over its ring), under his arms and head, over the cape; held high over his head (the blue circle), it is over him and
     the claw is still on its ring. It hangs out at his side, not ahead toward his face, and swung round him (the blue
     ring) it stays 84+ out, clear of his body. idle-walk-lamp.mp4 4-5 s, lantern-ring.mp4 0.5-2.2 s, lantern-nova.mp4
     1.0-2.5 s.
5. "In the clip the damage flash effect his cape different"
   - The cape's shading was painted on after the white of the blow, so the cape flashed dull. Struck, it now goes white like
     the rest of him (the lantern flashes too). Stills: flash-before.png, flash-after.png. (One frame of a hit; in films it
     is too quick to find reliably, so the stills show it.)
6. His fall: "Doesnt look great"
   - A short fall drawn as himself, in the game's style (like the other bosses: he darkens and fades): struck, he flashes,
     rears back and the lights in his skull gutter out; his soul leaves the skull as a little trail of blue soul-fire; the
     lantern drops and goes out; the sword slips from his claw and clatters flat; he sinks to his knees, head bowed, and
     comes apart into a heap of bones under his cape, the crown rolling off; the heap darkens and fades by 3 s. The shared
     white death burst no longer covers it (def.ownFall, shared-file edit in js/fx.js, marked), nor my old spray of chips.
     death.mp4 1.2 s (struck) to 4.1 s (gone); full fight 83.0 s. Before: ../king22/death.mp4.
7. "Head could look cooler. Doesnt completely match the style of the smaller skeletons."
   - Three heads, all built from the small skeletons' own skull (art/enemies/rattler.svg: its paths and colours: cheekbones
     that flare, low rounded sockets with the same dark fill, the heart-shaped nose, the upper teeth standing out under the
     skull's rim, the jaw its own bone below a dark gap, the shade down the far side), under his crown, as big as his old
     head. Stills one each at full size, a small skeleton beside each at game scale (head-a.png, head-b.png, head-c.png;
     today's head: head-before.png):
     - a: their skull as it is, crowned;
     - **b (my pick, the default)**: a heavy brow over slanted sockets, two long fangs, a crack down the cheek: cooler,
       still plainly their skull;
     - c: deep round sockets with their tops in shadow, sharp cheekbones, the jaw hanging crooked with a tooth gone.
     Switch: `?kinghead=a|b|c` (b without it). The eye glow follows each head's sockets.

## Balance
`tools/runs.mjs --boss --theme crypt --level 32 --party paladin,archer,cleric,twinfang --n 120`, before = main 0.63.0
(today's main, not the 59% build: main has changed since), after = this branch:

| seed | before | after |
|---|---|---|
| 300 | 53/120 (44%) | 49/120 (41%) |
| 5000 | 61/120 (51%) | 63/120 (53%) |
| both | 114/240 (47.5%) | 112/240 (46.7%) |

The same within noise (one 120-fight batch swings about 4.5 points). The 59% the last lane measured was on an older main
(seed 300: 71/120); today's main gives 44% on the same seed before any of my changes.
Number changes: the large hand (r 50, 18 damage vs a small hand's 13, holds 0.8 s, no knock); the lance's stuck-sword
open back (35% from behind) gone with the stuck sword; his telegraphs wait while he is held.

## Checks
- `node --check` on every js file: clean. preview-check: 0 / 0 / 0. battles: 538 battles, 0 problems, 8 ran out of time.
- The full fight (full-fight.mp4, seed 3, party paladin, archer, cleric, twinfang L32): the party wins at 83 s.
- Show scenario bone-king (seed 1000): see the end of this file.

## Files
Edited: js/boss-king.js, js/boss-king-fx.js (the King's own), js/sim.js (one line: `z.hold`), js/fx.js (one condition:
`def.ownFall`), both marked `(round 23, lane king23: ...)`. No new files the game loads. Tools: tools/king23/. Deck draft:
tools/riffle/decks/r23-king23.json (report with a part per note, a board for the head with my pick b, and two questions:
the telegraph waiting while he is stunned, and the large hand's hold).

## Honest notes, still off
- In the close films he often looks washed pale: that is the frost arrows' chill tint on him (the archer's) plus his own
  lantern's glow, as before; and on the throne dais the throne's overlay pales him. Not changed.
- Coins from his death spray over the fall in every fight (the game's loot), hiding the first half second of the kneel.
- The raised sword before the slam reads as "raised" mostly by its size and glint: from straight above a sword held high
  is hard to show; at full-fight zoom the slam itself (ring, cracks, hands) is what reads.
- The large hands sometimes come up under the bottom HUD or the boss name at the top, when a row runs to the hall's edge.
- His big turn into a cleave (the whole body turning up to about 70 degrees) is a change of feel from the round 22 swing;
  it was needed for the sword to reach the area's edge on both sides.

## Show scenario
bone-king, seed 1000, with `--max 130`: "filmed: a at 120s, step 7203: replays exactly" (docs/clips/king23/show-bone-king.mp4).
With the default `--max 75`, film.mjs stops at 83 s, before this 120 s fight ends, and prints "DIFFERENT from the search".
Today's main does exactly the same at the default (checked), so the word comes from that limit, not from a drift.
