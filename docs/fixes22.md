# Round 22, lane fixes22: report

Clips and stills: docs/clips/fixes22/ (1080x1920, 30 fps, silent). Deck draft: tools/riffle/decks/r22-fixes22.json (not sent).
New tools (not loaded by the game): tools/fixes22/stills.mjs (full-res stills of art units), tools/fixes22/forehead.mjs (the face-gradient edit, already run).
No new files loaded by the game. Checks: node --check all pass; preview-check 0/0/0; battles.mjs 538 battles, 0 problems, 8 ran out of time.

**"The clips zoom a bit too close."**
js/video.js: every framing is drawn at 0.8 of the zoom it was (ZOOM_K), including the last-blow close-up and the replays; the opening's whole-room view is left alone. `&vzoom=1` gives the old camera back.
Clips: rats-paladin-before.mp4 / rats-paladin-after.mp4, seed 2040. At 9 s the room's walls are in view after, not before; the 19.5 s freeze close-up is less tight.
Note: the two films part ways after the first holy ring (item 3), so the same seed ends differently: the Paladin wins before, loses after. Over 30 seeds he wins 29 (was 30); 2040 happens to be the one loss.

**"No health bars on bosses."**
js/clarity.js barShown: no bar over a boss (`?bossbar=1` puts it back). Bosses drawn as art already darkened; the code-drawn ones (Sand Wurm, Cinder, Engine, Ooze, Old Longlegs, Canopy Idol) did not, so js/boss-draw.js washOf now mixes them towards black by the same health darkness as everyone.
Top-of-screen bar: in the dungeon (and Horde, convoy) the HUD's boss bar with the boss's name is the fight's top UI, so I kept it. In battles and filmed fights it was already hidden; there the side banner shows team health.
Clips: wurm-before.mp4 / wurm-after.mp4 (wurm-villagers, seed 1000, replays exactly): 15-35 s, bar gone and the Wurm darkening.

**"The paladins protect range is way too far."**
js/kits.js consecrate: ring 70 at tier I, 90 at II/III (was 105 / 140). His body is 34, a rat 18: 70 covers him and the foes touching him, 90 a second row. Its "use it now" check went from 110 to 75 so he casts it when foes are on him. js/herotune.js does not scale the ring.
Clips: ring-tier1-before/after.mp4, ring-tier3-before/after.mp4 (the bench, 2 s); in the rats film the ring is under the pile at 6 s and lies where he cast it at 9 s.
Guard, in one line: it has no reach at all; he never walks, he takes 40/60% of the damage of the most-hurt friend being hit anywhere in the room, a beam between them. Not changed.

**"When a unit dies it should stay dark instead of going back to lit."**
js/render.js: a body (sprite or art parts, every kind) keeps the darkest health step (65%) from the killing blow on, solid, then goes over its last seconds as before; no full-colour flight and no grey fade to faint. The one-frame white death flash stays. Downed heroes (the Paladin at the end of the rats film) also lie at the darkest step instead of grey and faint. Boss remains: Cinder's husk, Old Longlegs' and the Idol's fallen bodies, the Wurm's sinking rings, the Engine's dome, cog and plates.
Clips: rats-paladin-after.mp4 9-12 s (dead rats dark), 24 s (downed Paladin); wurm-after.mp4 42-43.5 s (its rings dark as they sink) against wurm-before.mp4.
Switches: `?deadfaint=1` dark but faint once lying (the old 42%); `?hpdark=0` everything as before.
Honest note: solid dark dead rats are a lot of dark on the floor in a 73-rat fight (they used to be faint grey). It is what was asked; if it reads busy, ?deadfaint=1 is the softer version.

**"Make the shadow on heroes for heads less dark. (For the ones with the dark foreheads)"**
The dark band is the start of the face gradient (gFace) every hero's art shares: dark at the hood/helmet rim. Its top two stops each moved one step lighter, to colours the same gradient already has (so skin tints still work). 66 hero art files, only that gradient changed. Not removed: still a band, clearly lighter.
Which heroes show it (measured: pixels that changed): most clearly Twinfang, Dame, Engineer, Clockwork, Chef, Shaman, Digger, Mob, Warlock, Archer, Werewolf, Druid, Storm, Earth Mage, Pyromancer, Air Mage, Bandit, Pirate, Valkyrie, Trapper, Samurai, Shade, Necromancer, Jester, Griffon, Paladin, Cleric, Ninja, Gladiator; slightly Quartermaster, Grenadier, Water Mage, Frost, Falconer, Bard; the rest have the band hidden under their hats.
Stills: heads-before/<hero>-before.png and heads-after/<hero>-after.png, every hero, 900x900.
Not changed: the hood's own cast shadow on the face (a thin dark edge right under the rim, the same shadow every part casts). On the Paladin that edge is most of what is left; say if it should go lighter too.

**"Take away the bottom jaw from the bow skeleton."**
art/enemies/rattler-jawless-bow.svg (Bone Archer): the lower jaw, its shadow and its four teeth are no longer drawn. Nothing else changed; the drawing hand it used to cover now shows.
Stills: rattlerBow-jaw-before.png / rattlerBow-jaw-after.png.

Open calls I made: ring 70/90 (question card in the deck); dead bodies solid rather than faint; downed heroes count as "dead" for darkness; the dungeon's top boss bar kept; camera 0.8.
