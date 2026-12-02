# Round 24, lane video24: openings, camera, wide layout, films without bars, the full refilm

Films: `docs/clips/video24/` (git-ignored). Deck draft: `tools/riffle/decks/r24-video24.json` (not sent).
Code: `js/video.js` (camera, bars, end counts, short names), `js/video-intros.js` (**new file the game loads**, imported
by video.js), `js/render.js` (one marked line: video mode's camera is taken exactly, no second ease or fit).
Tools: `tools/video24/` (film-pair.sh, list.txt, stills.mjs, jitter.mjs, campath.py, probe.mjs, names.mjs, deck.py, peek.sh).

## What the designer asked, and what was done

### "I also want a few variants of the intro. The camera position can stay but the overlay/ui stuff can change."
Three new openings, each riding an existing opening's camera move and clock unchanged (`&intro=`):
- `versus` (the line-up cards' camera): the room dims, the two sides' navy panels slide in from their own edges and
  meet on a gold crest with crossed blades (a small shake and a ring of light as they meet); then each face travels into
  its place in its side bar while the panel shrinks to the bar. Without bars the panels slide back out.
- `callout` (same camera): over the whole room, a floor ring under each fighter of a kind and a tag (face, name, gold
  count) pointing at one of them, popping in kind by kind; then each tag's face flies into its bar. Without bars the
  tags shrink away.
- `rollcall` (the drop-in's camera): the bars build themselves as the fighters land: a bar unrolls when its side's
  first fighter lands, each kind's face flies up from where its first one landed, the dots fill, a gold shine runs
  along both bars as the fight starts. Without bars, each face pops up over its first fighter with its name.
- Today's `drop`, `board`, `card`, `hook` are unchanged and still selectable (the board's cards no longer blink out a
  few frames before the bars arrive).
- Same fight (Haymaker vs 18 bandits, seed 18890) with each: `intros/drop.mp4`, `board.mp4`, `versus.mp4`,
  `callout.mp4`, `rollcall.mp4` (first 2.5 s of each); side by side: `intros/openings-side-by-side.mp4`; wide:
  `intros/versus-wide.mp4`.
- My pick: **versus**. It gives the matchup the most weight in 2 s and reads at phone size; callout is the most
  informative but busier when kinds are mixed in a ring; roll call is the quietest (good for long or crowded fights).

### "I don't care if the camera pulls back that far. I would even add more of a min buffer ... Also move a lot smoother. Should not have small jitter from fine movements."
- Pull-back kept. More room round the fight: bigger padding round the framed fighters (70/60 room units, were 60/50)
  plus a 16 px screen margin; big bodies counted 1.5x their size (their drawing reaches past it). On a busy fight this
  is about 16% more room on average.
- Smoothness: the aim is smoothed (0.35 s), then a dead zone (the camera's goal only moves when the aim leaves a box a
  tenth of the view wide; the zoom only when the fit is 4% too tight or 6% too loose), then a critically damped spring
  (0.85 s position, 0.95 s zoom) instead of two chained eases. A smoothed lead stops it trailing a fight that drifts
  one way. render.js's second ease and wall fit are skipped for it.
- The camera may now look a third of a half-view past a wall, so a fight in a corner sits nearer the middle.
- Openings, the freeze, and the close replay take the old path (same eases), only the handover is smoothed.
- Measured on the goblin mob (same seed, `camera/jitter.txt`): peak frame-to-frame acceleration 3.62 -> 0.26 px/frame²,
  mean 0.116 -> 0.054, small back-and-forth reversals 27 -> 10, zoom reversals 12 -> 2. The chart
  `camera/camera-path.png` shows the frame-by-frame path, before vs after. Film: `camera/goblins-before-after.mp4`.
- `&vcam=old` gives the old camera.

### "When horizontal. Both of the side bars should go onto the top of the screen. Split left and right."
- Wide frames: Blue's bar top-left, Red's top-right, Red's mirrored (faces at its outer edge, its strength line drains
  toward its own edge, crown on its inner end). The camera frames the fight in everything under the bars.
- The openings and the winner card work in wide (the card no longer covers a bar: there's none at the bottom). After
  the last blow the winners are framed above the winner's card (it used to shift by a fixed amount and could cut a
  crown off at the top).
- Films: `films/21-wide-titans.mp4`, `22-wide-troll.mp4` (callout), `23-wide-tanks.mp4` (roll call), and their -nobars.

### "Also show me clips without the name bars ui."
`&labels=0` now leaves out the side bars only; the openings still play (each has its own no-bar ending), the crown
and winner card still show, and the camera frames into the whole frame. Every film has a `-nobars` twin.

### Bugs from the film check
- Momma Spider: the bars' counts and strength are frozen when the fight ends (the eggs kept hatching under the winner
  card, x6 to x10). Gladiator: the red bar no longer refills on the winner screen (same fix).
- New, found while checking: a bar whose names don't all fit showed no words at all; it now shows the first and a count
  ("Storm Mage +2"). Fixed bars in Haymaker, Bomb rush, Bone King, Samurai, wide tanks.

### "90 seconds is not too short. Don't leave them out."
All 26 fights refilmed, each with and without bars (52 films, `docs/clips/video24/films/`), on the same seeds as the
promo24 set, plus Bone King (118 s fight, 130 s film) and Dragonborn (109 s fight, 121 s film), found with a 12-130 s
search over 24 seeds (fights that run out of time are never picked). Every film "replays exactly", no page errors.
Sound in every film except the hook-opening ones (01, 06-speed-armour, 10, 15), as film.mjs can't mix sound there.
Openings used: versus (berserker, dragonborn, necro, wide titans), callout (haymaker, monk, Bone King, wide troll),
roll call (goblins, assassins, samurai, wide tanks), the rest as before. Contact sheets: `films/sheets/`.

## Not done / still off
- Long fights look small for long stretches when fighters scatter (goblins, assassins, spider, bard); the camera now
  holds steady instead of chasing, so the scattered stretches stay wide. That's the pull-back the designer accepted.
- The camera trails a fast chase a little (spring + dead zone); the lead helps but doesn't remove it.
- Callout with kinds mixed in one ring: rings of one colour for several kinds; the tags say which, but it's busier.
- Films with the old title-card opening (werewolves, bomb rush, farmer-witch) keep round 20's own bars, which still
  drop a name that doesn't fit (bomb rush's goblins show faces and a count only). Left as it was, as that opening's look.
- Headless Edge died twice mid-film this round (rollcall test, Bone King); both were filmed again. film-pair.sh retries.
- Films are large (12-70 MB): Riffle's squeeze will shrink them until the Riffle lane lands.

## Switches
`&intro=versus|callout|rollcall|drop|board|card|hook`, `&labels=0`, `&vcam=old`, wide by frame shape (`--w 640 --h 360`).
Refilm: `sh tools/video24/film-pair.sh <port> <line of tools/video24/list.txt>`.
