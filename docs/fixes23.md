# Round 23, lane fixes23: the designer's fixes

Branch fixes23 from main 0.63.0. Clips and stills in docs/clips/fixes23/ (git-ignored). "Before" = the round's base
commit d1e5ece served from an export, "after" = this branch, same seed and same moment. Deck draft:
tools/riffle/decks/r23-fixes23.json (not sent).

## 1. Hurt darkness
"overall I don't like how dark things get. Reduce low hp darkness by like half for everyone" / "I want the darkness to
follow a gradual decay curve. Barely dims from 100-25% go then rapidly dims from 25-0% but as a function."
- js/clarity.js: the most darkness is 33% (was 65%), and one smooth function of health h replaces the straight line:
  `dark(h) = 33% * (e^(-h/0.1) - e^(-10)) / (1 - e^(-10))`, an exponential decay. 0 at full health, 0.2% at 50%,
  2.7% at 25%, 12% at 10%, 20% at 5%, 33% at 0. Still drawn from 10 cached steps, now steps of darkness, not of health,
  so all ten sit in the steep end (the first shows at about 30% health). Code-drawn bosses use the same function
  (boss-draw.js washOf calls darkOf). `?hpdarkmax=` still works for testing.
- Plot: darkness-curve.png (old grey, new red, the cached steps and the smooth curve). tools/fixes23/curve.py.
- Film: hurt-frost-before/after.mp4 (frost-shatter seed 1000, 8-14 s at half speed, on the third Frost Mage): at 4-11 s
  of the clip she is at 23% health, near black before, barely darker now.

## 2. Effect tint overrides damage tint
"Any tint from effects should override damage tint completely."
- render.js washesOf gained an "effects only" mode (statuses, buffs, a dash's wash, being mended; not an elite's tint or
  a summon's own colour); clarity.js darkOf returns 0 while any of them tints the body. One test serves sprites, art
  bodies, the rat's tail and code-drawn bosses. Cached once per unit per frame.
- Same films: the chilled spearmen were blue and dark before, plain blue now (0-6 s).

## 3. The dead
"They should be dark and faded out."
- The dead: 50% dark (DEAD_DARK) and see-through to 42% (the round 7 faintness, DEAD_A) once they land; before they lay
  solid at the darkest step. Boss remains drawn in code follow (Wurm rings, Spider, Stilt Idol, Cinder drake, Engine
  wreck); the Angel's wheels and the Bone King's fall were never darkened and are left to king23. `?deadfaint=0` puts
  round 22's solid look back.
- The downed (revivable): kept as they were in round 22, solid, at the new 0-health darkness (33%, was 65%). Solid
  reads as "can still get up" next to the faded dead.
- Same films: the bodies behind the line (top of frame) are dark ghosts now.

## 4. Paladin ring and Guard
"??? Why do this?" / "Guard. I want it to have a reach limit not the ring ability"
- Consecrate back to 105 / 140 and its cast check back to 110 (round 22's change reverted).
- Guard reach (js/kits.js): only a friend within 150 edge to edge (about three of his bodies) is Guarded; the link
  drops if they get more than 200 apart. Measured with tools/fixes23/guard-reach.mjs over 80 tier-II party fights:
  friends sit 119 away at the 25th centile, 221 at the median; Guard used to be cast at a median gap of 240 and up to
  704. With the reach every cast is within 143. It fires about a third as often (24 casts against 73 in that set).
- Films: guard-before.mp4 / guard-after.mp4, a staged bench (tools/fixes23/guard-stage.js): the Paladin between a Cleric
  70 away at 70% health and an Archer 330 away at 45%, two bandits on each. Before: at 1.2 s the chain goes to the far
  Archer. After: the Archer is refused, the chain goes to the Cleric beside him.

## 5. Boss death camera
"Zooms in too close on its death"
- js/video.js: the last-blow shot is sized to the bodies in it. A big body (vr over 26: bosses, 34-70) gets its whole
  size plus room in frame and the push-in is held back in proportion (down to 0.55 of it). Hero-sized deaths frame as
  before.
- Films: wurm-death-before/after.mp4, 42-44 s: before the head filled the screen, now the whole head and the villagers
  round it show.

## 6. Glint
"Without the glint"
- js/tells.js: a small blow (no floor mark, wind-up under 0.45 s) draws no glint in any look; big moves keep it.
  tools/fixes23/glint-count.mjs counts, in haymaker-bandits, 833 small-blow unit-frames that drew a glint before and 0
  now (497 big-move ones kept).
- glint-still-before/after.png (frame at 3.3 s of the fight): two flares on bandit blades before, none after.
  glint-before/after.mp4: haymaker-bandits 3-8 s at half speed, ?tell=anim.

## 7. Ogre shadow
"Ogre shadow too big"
- js/shadowfit.js (new file the game loads): one rule for every body drawn from art: its shadow is at most 1.3 times the
  body's own size (its rest-pose area as a circle), measured once per art. Heroes measure 1.0 to 1.36 (a few at the top
  shrink by up to 4%, invisible); the ogre was 1.5 and drops 13%. Others that come down with it: skeletons 17%, slimes
  17%, bees 18%, ghosts 21%, totems/turrets/cauldrons about 30% (those with a foot shadow, like the totem, unchanged).
  `?shadowfit=0` turns it off. Table: tools/fixes23/shadow-probe.mjs (before: tools/fixes23/shadow-before.txt).
- shadow-ogre-before/after.png (same bench moment), shadow-others-before/after.png (skeletons, slime, ogre, bandit).
- Honest note: this changes more than the ogre. It is the one-system answer; if only the ogre should change, say so.

## 8. Bow skeleton
"Holds bow weird"
- art/enemies/rattler-jawless-bow.svg: the arrow was floating 9 units in front of the string and the drawing claw sat
  half way down the shaft. Now the shaft starts on the string and the claw pinches the string at the nock, as the
  Archer's hand does; the bow hand is unchanged.
- rattlerBow-grip-before/after.png (rest pose, 900 px).

## 9. Winner screen
"Don't like winner screen. Crown bad"
- js/wincard.js (new file the game loads), `&win=crown|laurel|banner|old` (or localStorage delve.win):
  - crown (my pick, the default): a real crown in the art's style (ink outline, gold lit from the upper left, a ruby and
    two sapphires on the band, pearls on three points, a gloss), on the winner's card in a slow burst of light; small
    ones pop once over each winner standing (no bobbing); the side label's crown is the same one.
  - laurel: no crowns anywhere; a gold laurel closes round each winner face on the card (a small one on the side
    label); a gold ring widens in under each winner.
  - banner: the side's swallow-tailed banner drops from the top on cords (its colours, gold trim, crown and face); the
    room dims except a pool of light round each winner.
- Stills win-crown.png, win-laurel.png, win-banner.png, win-old.png; films wurm-death-after.mp4 (crown), win-laurel.mp4,
  win-banner.mp4 (from 42 s).

## 10. Sounds
"Music loud, not a big fan of it" / "Death sound/ yell bad."
- Music 6 dB down everywhere: js/audio.js music bus x0.65 (was x1.3) at any slider setting; the film tools' music level
  0.13 (was 0.26).
- The people's death (villagers, heroes, bandits: sfx/death_flesh.m4a) has no yell now. Built with
  tools/sound21/build.mjs from the round 21 CC0 sources already on disk (Freesound CC0 body falls 82027, 187136, 447922,
  already credited in docs/SOUNDS-CREDITS.md; Kenney RPG Audio cloth/leather, CC0; OpenGameArt swishes, CC0). Nothing
  new downloaded. Candidates in docs/clips/fixes23/yells/: death_flesh_fall (my pick, in the game), _oof (the old grunts
  cut to a 0.12 s breath, pitched down, over the fall), _poof (swish and soft thump), _old. FX_OUT=<dir> builds them.
  Loudness: fall -23.4 LUFS against the old -22.8, so the round 21 trim is kept.
- Not heard by me: I can't listen; checked by loudness and spectrograms only.

## Notes
- I used a bare `git stash` / `pop` twice early on (for before stills) before the shared-stash warning; both popped my
  own changes straight back, nothing else touched.

## Checks
- node --check on js/*.js: clean. preview-check: 0 / 0 / 0. battles.mjs: 538 battles, 0 problems, 8 ran out of time.
- Films replay exactly (film.mjs).

## Switches
`?hpdarkmax=20..95`, `?deadfaint=0`, `?shadowfit=0`, `&win=crown|laurel|banner|old`.

## Files
New files the game loads: js/shadowfit.js, js/wincard.js. Changed: js/clarity.js, render.js, boss-draw.js, boss-*-fx.js
(cinder, engine, spider, stilt, wurm), kits.js, tells.js, video.js, audio.js, sfx21-list.js, sfx/death_flesh.m4a,
art/enemies/rattler-jawless-bow.svg. Tools: tools/fixes23/, tools/sound21/build.mjs, tools/show21/film.mjs,
tools/sound20/film-audio.js.
