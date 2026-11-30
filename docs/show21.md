# Round 21, lane show21: a new opening and a new ending for the fight videos

The designer, word for word: "I don't like the replay. I don't like the introduction/ set up to the fight. Doesnt look good."

All clips: rats-paladin (73 rats in a ring around a tier-3 Paladin), seed 2040, 1080x1920, 30 fps, silent (sound21 is
redoing the sound). Every one "replays exactly" (the filmed fight ended on step 848, the same step as the searched run;
the close replay too). Clips are in `docs/clips/show21/`. Each was checked frame by frame (start, landing, fight start,
the last blow, replay, crown).

## Why the round 20 versions looked bad

Looked at frame by frame in `docs/clips/show20/rats-paladin.mp4`:

**The opening (0 to 3.4 s)**
- **It hides the arena.** For 3.4 s the room sits under a 78% dark veil. A Short's first second is what keeps a viewer,
  and here it is a dim screen with stickers on it.
- **It's a stock video template**, not Delve: thick neon rings round the faces, Trebuchet type, crossed swords, and a
  3-2-1 in a see-through gold disc. None of that is in the game. The game's own look is navy panels with a coloured top
  edge, faces on dark tiles (heroes in rounded squares), rounded bold type and gold counts (the battle setup page, the
  strip under a battle, the result card).
- **Nothing moves.** 1.4 s of faces sliding in from the sides, then 2 s of counting down. The units, the actual set-up
  (a ring of 73 closing on one man), are frozen and barely visible.
- **Two designs for one thing in four seconds.** Big ringed faces on the card, then a hard cut from dark to bright and
  small strip labels in a different style.

**The replay**
- **It looks like a glitch, not a replay.** It's only 1.3x closer than the live shot (capped at 1.5x), so it reads as
  the same footage stuttering.
- **The labels run backwards**: the rat count goes from x0 back to x2, the crown leaves the label and comes back.
- **The only sign of a replay** is thin black bars (they look like a letterbox mistake) and small rewind arrows.
- **It drags.** The last blow is slowed live, then shown again slowed: about 10 s after the moment that decided it.
- **The end card** (a big ringed face with a crown) sat on top of the room next to the winner, the same round 20 style.

## What I made

How these videos actually open and end (looked at: Earclacks' "Weapon Ball Battle Royale", a WeaponBall Fight X short,
Jelle's Marble Runs' "Animal Marble Race"; reference only, not kept in the repo):
- The weapon-ball shorts have **no intro at all**: frame one is the arena with the fighters in it, their names pinned in
  its corners. Or they open on the **end goal** for a second, then go.
- Marble races line the contestants up **in the real arena at the start gate**: the line-up is the set-up.
- Replays, when there are any, are **a different, closer angle** with only a small tag, no dimming. The ball shorts have
  **no replay**, just the win card in the game's own UI.

Everything new is drawn in the game's own look: the side labels are now the game's panels (navy, side-coloured rim, the
side's colour along the top edge as its strength bar, faces on the game's tiles, the game's type and gold counts), and
the end is the winner on one of the game's cards with a crown on its edge, plus a crown over each winner standing.

### Openings (`&intro=`)

| Switch | What happens | Clip, seconds |
|---|---|---|
| **drop** (my pick, default) | The room is there from frame one. The Paladin lands, then the rats land in a ripple that runs round the ring; each lands big and settles (falling in from above) with a faint dust ring. The labels are up from the start and the rat count fills 0 to 73 as they land. The fight starts the moment the last one is down. 1.6 s. | intro-drop.mp4, 0 to 1.6 s |
| **board** | The whole room from above, everyone already standing in place, with each side's line-up on a card at its own edge in the style of the battle setup page (face, name, x73). At 1.5 s the cards fold down into the side labels and the camera drops in as the fight starts. 2 s. | intro-board.mp4, 0 to 2.0 s |
| **hook** | Straight into the last moments (the Paladin swarmed, 8 rats left, half speed, the camera leaning in), stopping before the count gives the ending away; a quick rewind (the fight's own frames running backwards, greyed); then the fight from the start. 1.7 s before the fight. | intro-hook.mp4, 0 to 1.2 s hook, 1.2 to 1.7 s rewind |
| card | Round 20's title card, kept only to compare. | |

Why drop: it is the only one where the set-up itself is the show (a ring of 73 closing round one man, built in front of
you), it is all motion from the first frame, it works for any scenario (a crowd, a duel, waves), and it is the shortest.
Board reads well for big mixed line-ups but is 1.5 s of a still room; hook is the strongest grab but spoils the ending's
shape and costs a second pass in the film tool.

### Endings (`&replay=`)

| Switch | What happens | Clip, seconds |
|---|---|---|
| **freeze** (my pick, default) | The last second slows a little (0.6 s of fight at half speed), then on the killing blow everything holds still for 1.1 s: the camera snaps in close on the blow, the room around it darkens, a burst marks the hit. Then it lets go, the winner stands, crown. | replay-freeze.mp4 (the same film as intro-drop.mp4), freeze at about 16.4 s, crown from 18 s |
| **close** | No slow-down live: the blow at full speed, then a flash cut to the last 1.5 s again at 0.4 speed, tight on the Paladin and the last rat, no labels (so no counts running backwards), a small game-style tag with two gold rewind marks. Then the crown. | replay-close.mp4, live blow about 15.7 s, replay 16.2 to about 21 s, crown to 25.3 s |
| **none** | No replay: the last second at half speed with the camera leaning in on the two, then the crown. | replay-none.mp4, slow from about 15 s, last blow about 16.5 s, crown from about 18 s |
| old | Round 20's replay, kept only to compare. | |

Why freeze: it marks the decisive moment harder than either, without showing anything twice, and it is the shortest
(adds about 1 s). Close is the most "sports replay" and clearly different from the live shot now, but it adds about 6 s
after the result is known; none is the plainest.

## How to try it

- Browser: `http://localhost:8992/?video=1&scn=rats-paladin&seed=2040&intro=board&replay=none`
  (intro: drop, board, hook, card; replay: freeze, close, none, old). In the browser `hook` just starts straight in and
  `close` has no second pass: both need the film tool.
- Film: `node tools/show21/film.mjs rats-paladin --seed 2040 --intro drop --replay freeze --port 8992`
  (or `--find 30 --seed 2020 --len 12-30` to search seeds in Edge, as in round 20). Without `--intro`/`--replay` it takes
  the page's defaults.
- **The designer's pick is a one-line change**: `export const INTRO_DEFAULT = 'drop', REPLAY_DEFAULT = 'freeze';` near the
  top of `js/video.js`.

## Files

- `js/video.js` (show20's file): the switches, the drop-in, the board cards, the game-style labels and win card, the
  freeze and the close replay's framing and tag. Each changed line is marked `(round 21, lane show21: ...)`; the new
  drawing is in one marked block. With `&intro=card` the old labels and end card come back exactly.
- `js/show.js`: records the last blow's victim and the winner nearest it (`run.show.blow`, sim-side only, no dice), so
  the camera can frame the blow and the film tool can hand it to the replay. Marked.
- `tools/show21/film.mjs` (new): round 20's film tool plus the hook, the close replay and the switches. tools/show20/film.mjs
  is left as it was (sound21 may be editing it); its `--sound` path is carried over, but not mixed with `--intro hook`.
- No new files the game loads. Nothing in the sim, sound or unit drawing changed.

## Honest notes

- With rats-paladin each side is one kind, so the board's cards are one row each: it shows best on a mixed line-up.
- The drop-in draws a landing unit bigger by changing its drawn size for that frame only (put back before anything
  steps, so the seed still replays); a boss drawn in code may not scale and would just appear.
- rats-paladin on 0.54.0: Blue won 30 of 30 seeds searched (the hero balance changed it); seed 2040 is the most
  dramatic (the Paladin ends on a sliver).
- The clips are silent; the round 20 clips the designer heard were refilmed with sound by sound20.
- preview-check prints "a loop where it didn't go within 2.5 s: 2" above its 0 / 0 / 0; nothing here touches the sim.
