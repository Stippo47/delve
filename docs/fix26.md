# Round 26, lane fix26: door crowns, a place's own void colour, casting items swing

Three small game changes. The game is unchanged unless you add a switch to the address. Clips are in
`docs/clips/fix26/` (git-ignored). The before/after films are side by side, before on the left. Tool:
`tools/fix26/film.mjs` (see its header). Pixel check: `tools/fix26/rigcheck.mjs`.

## 1. Door frame crowns flush with the walls: `?floorpad=56`
- **What the lead asked:** "js/render.js floor() `const pad = 48;` -> 56 when `?floorpad=56`".
- **Done:** render.js exports `FLOOR_PAD` (48, or 56 with `?floorpad=56`; any whole number from 48 to 96 is taken).
  floor() caches the floor that far past the room and passes it to a room painter as `w.paintGround(g, w, pad)`. The
  round 25 places (`tools/r25-rooms/places.js`) follow it: each wall's top grows by `pad - 48`, so face 40 + top 16 =
  56 meets the door frame's crown. Their sea or rock past the walls is painted to the new edge too, because
  `paintPlace` now gets the real pad. Before this it kept 48 while `PREVIEW.pad` said 56, which left a 4-unit gap.
- **What else uses the pad:** I checked them all.
  - The cache size grows a little (area cap `cacheMax`, 12e6, still applies; a big room's floor is cached a touch
    softer, as before).
  - The camera's own `pad = 26` (layout) and video.js's `clampC` pad are separate numbers. They don't read this one.
  - The pixel look draws the cache at `-floorCache.pad`, so it follows on its own. The floor cache key needs no
    change: the pad is fixed for a page load.
  - Today's rooms (no place painted) paint their rock out to the pad (`paintRoom` fills `-pad..W+pad`). With 56 they
    show 8 more units of rock before the screen's dark.
- **Films:** `crowns-throne-hall.mp4` and `crowns-mine.mp4`, side by side, 48 on the left and 56 on the right, the far
  wall with both doors in view for the whole clip. At 48 the crown's keystone stands about 8 units proud of the wall
  top. At 56 the wall top runs level with it. Single films: `crowns-*-pad48.mp4`, `-pad56.mp4`.
- `tools/r25-rooms/shoot.mjs --pad 56` no longer patches render.js in the page. It now loads the game with
  `&floorpad=56`.

## 2. A place's own void colour: `?seavoid=1`
- **What the lead asked:** "drawScene `ctx.fillStyle = voidColor(w);` -> `w.voidCol || voidColor(w)`; with `?seavoid=1`
  set w.voidCol to the sea colour for the Sewers/ship-deck look ... Today's rooms keep their colour."
- **Done:**
  - drawScene, and the pixel look's fill (drawPixel, the same line), fill with `w.voidCol` when `?seavoid=1` is on and
    the room has one. Otherwise they fill with `voidColor(w)` as before. render.js exports `SEAVOID`.
  - The ship deck place sets `w.voidCol` to its sea (`SH.sea`, #24484E) when the switch is on, and its sea gradient
    then runs on into that sea instead of into the dungeon's dark. `places.js` `PREVIEW.wiredVoid` now starts from
    `SEAVOID`, and `shoot.mjs --wire-void` loads `&seavoid=1` instead of patching the page.
  - No room of today's game sets `voidCol`, so today's rooms keep their colour even with the switch on.
- **Open call (my pick):** the colour belongs to the place (the ship deck), not to the whole Sewers dungeon. In today's
  Sewers rooms the walls and dark green rock run to the cache edge. A teal screen past that rock would read as a teal
  frame round a cave, not as sea. So `?seavoid=1` only shows on the ship deck, which is still preview art: it goes live
  when round 25's places are wired into the game.
- **Films:** `sea-ship-deck.mp4`, side by side, off on the left and on on the right. The ship deck at zoom 0.6, so the
  screen past the floor picture is in view along both long sides. Off: the sea fades into the Sewers' dark green-black
  about 48 units out. On: the sea runs to the screen's edge.
- **Still looks off:** with the switch on, a thin dark line shows where the floor picture ends (48 out from the deck)
  round the whole deck. It is the ship deck art's own edge (preview art, `tools/r25-rooms`), not render.js: the switch
  makes it visible because the sea now continues past it. Off, it is lost in the dark. It should be fixed when the
  place is wired (zoom in on `sea-ship-deck-seavoid1.mp4` at the right edge).

## 3. Casting items swing with the arm (no switch)
- **What the lead asked:** "Fix it generally in parts.js so a part named `arm-r-weapon`/`arm-l-weapon` (or one with
  data-follow ...) takes its arm's pose; make sure no existing hero art changes".
- **Done:**
  - parts.js splitSvg: a part named `arm-r-weapon` or `arm-l-weapon` with no `data-follow` of its own now follows its
    arm, exactly as `data-follow` does (round 25's ammo): its arm's pivot and pose, and hidden with its arm. One line.
    So when the arm is disarmed (bare), the held item goes too, as a sword does.
  - The Dresser's workaround (dresser-outfit.js added `data-follow` to the item's part) is taken out. The Dresser now
    relies on the general rule, so it shows what the game will do.
- **No existing art changes:** no art file in `art/` or `js/` has an `arm-*-weapon` part. The only makers of one are
  gear-casters.js (not wired into fights yet) and the Dresser. `tools/fix26/rigcheck.mjs` paints every unit kind's art
  (225 arts: every hero, every foe) in three poses (rest, a struck blow, limp) with today's parts.js and with the
  new line taken out, and compares the pixels: 0 of 225 differ. The arts with extra arm parts are the six known ones (griffon, warhelm: arm-l-hammer; bearskin: arm-r-club; alchemist: arm-r-tube; witch: arm-l-broom; falconer: arm-l-bird), none a -weapon. It also screenshots lab.html's grid both ways
  (`lab-grid-before.png`, `lab-grid-after.png`): pixel for pixel the same. So no switch.
- **Films:** `staff-dresser.mp4`, side by side, before on the left and after on the right. The Dresser with a plain
  staff, Attack on, turned side-on. Before: the fist swings and the staff stays put, floating. After: the staff swings
  with the fist through the blow.

## Checks
- `node --check` on every js file: clean.
- `node tools/preview-check.mjs`: 0 / 0 / 0.
- `node tools/battles.mjs`: 538 battles, 0 problems, 8 ran out of time.

## Files
- Game: `js/render.js` (FLOOR_PAD, SEAVOID, the pad passed to w.paintGround, the two void fills), `js/parts.js` (one
  line), `js/dresser-outfit.js` (the Dresser's workaround out). No new file the game loads.
- Preview art: `tools/r25-rooms/places.js` (follows the two switches and the real pad), `tools/r25-rooms/shoot.mjs`
  (uses the switches instead of patching render.js).
- New: `tools/fix26/film.mjs`, `tools/fix26/rigcheck.mjs`, `docs/fix26.md`, deck `tools/riffle/decks/r26-fix26.json`
  (draft, not sent).
- `node_modules/playwright-core` in the worktree is a junction to ~/Dev/spellmaze's copy, for tools/edge.mjs
  (git-ignored).
