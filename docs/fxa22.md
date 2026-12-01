# Lane fxa22: see-through effects, narrowed (round 22)

The designer: "Effects as in explosions, particle effects from statuses, snow trails from the ice spike etc. not everything. Projectiles and slashes should probably stay visible as well as rays and lightning. That orange thing was a a fire puddle from fire mage..."

## What I did

`?fxa=X` (0 to 1) now fades only bursts, particles, trails and spell patches on the floor. Everything else draws solid.
The new file **js/fxa.js** is loaded by the game (add it to the service-worker list). It replaces the lead's `fxLayer`/`fxOn` in render.js.

How it works: each drawing group (hazards, ground effects, the body-ground layer, each unit's status and buff looks, the effects in the air, the renderer's own bursts) runs twice when `?fxa` is on.
- **First pass:** draws only the fading pieces, onto one layer, which is then laid down at FXA.
- **Second pass:** draws the solid pieces straight onto the canvas, over that layer.

Each draw point asks `fxDraw(fade)`:
- per fx type/ability in `drawGroundFx`/`drawAirFx`, using `fadeFx`;
- per mark in `drawMarks`, using `fadeMark`;
- per section in `drawStatusFx`, `drawBodyFx` and `drawBodyGround`;
- once for all particles, and once for everything in `drawLocal` after the marks.

A shot's trail is split from its body:
- In the fading pass the shot draws through a stand-in context whose fills and strokes do nothing, except inside `trail()`/`fxTrail()`.
- In the solid pass those trails are skipped.

The bespoke trails are wrapped the same way: the ice shard's frost streak and snow, the fireball's smoke wake, flame tongues and embers, the spark's embers, the frostbolt's motes, the bone spear's wake, the spirit's motes, the hex bolt's runes, the kiss's hearts and the love arrow's wake.

A unit's status looks use a square layer round the unit (about 3 body sizes), not the whole screen, so the extra cost per unit stays small. When `?fxa` is off there is one pass and nothing extra runs.

**The fire puddle:** the Pyromancer's burning ground is a zone of kind `fire`. It is drawn as a puddle body, which is only queued during `drawGroundFx` and actually drawn at the later `flushPuddles` call. That call sat outside the lead's layer, so the puddle stayed solid. Now the fading pass flushes its queued puddles inside the layer. Oil that has been set alight (a timed hazard) fades too.

**Dash after-images:** my call was to fade them as a trail. Twinfang's copies and the dash ghosts are multiplied by FXA.

## Groups

**Fade**
- **Floor patches:** every ability zone except the Archer's caltrops, i.e. fire, poison, smoke, frost/snow, ice, holy, sanctuary, heal motes, storm rain and cloud, vines/entangle, the summon ring, Rejuvenate and Cure swirls. Also timed hazards and the bleed blood on the floor.
- **Bursts:** pop (a shot's burst), aura (Radiance), hex marks, wave and shockwave, the nova rings (Inferno, Frost Nova and Frost Arrow ice spikes, Ground Pound, Leap, Old Bones), status bursts (bleed, charm, uncharm, confuse, fear, sleepy, heartbreak and its cast), and Cure's splash (its flask stays solid while it flies).
- **Cast signatures:** all cast flashes, charge-ups, dust kicks, the roar, Backstab smoke and the fan glint, except the four listed under Solid.
- **Renderer marks:** impact bursts, blasts, danger-zone strikes, slam craters and dust, quakes, Old Bones, hit stars, death bursts, coin sparkles and snowflakes.
- **Particles:** all of `w.particles`.
- **Status particles:** wet drips, burning flames, radiance glints, curse wisps, shock crackle, rage signs, Unstoppable glints, War Song and Lullaby notes off the body, Rejuvenate leaves, cold flakes, the elite twinkle and the archer's slide dust.
- **Trails:** every shot trail (see above), dash speed lines and dash after-images.
- **k2 looks:** the list is `K2_FADE` in js/fxa.js (about 110 names): puffs, sprays, splashes, smoke, dust, embers, bubbles, patches (acid, honey, grease fire, brew pool, dark, rain, ritual circle, totem reach), dash ribbons, dust and scuffs, Rally Cry, wind bursts and so on.

**Solid**
- **Projectile bodies:** every shot.
- **Cuts and blows:** slashes and slam swings, spinning cuts (Cleave, Reap, Harvest).
- **Rays and lightning:** all beams (rays, Life Drain, the hook chain, heal ray), Thunderclap, pillars (lightning and holy strikes), Zap and Chain Lightning (they are beams).
- **Walls and objects:** walls (fire wall, ice wall), the wave rift, spikes standing out of the floor (the Bone King's, bone and ice strikes), soul orbs, caltrops.
- **Cast signatures kept solid:** Shield Bash, Guard's shield, Barrage's arrows on the bow, War Song notes flying to allies.
- **Status pieces kept solid:** the threads and kisses (heartstring, kissBack, kissTo), the guard chain, the War Song ring, the whirl flail heads, the root vines, the hex eye, stagger stars, sleep Zs, the taunt V, leeches, the Zeus mark.
- **k2 looks:** all the rest, i.e. weapons, cuts, rays, marks over heads, shields, domes, objects, creatures, traps, aim lines and danger rings.
- **Everything else:** units, danger marks, room traps (untimed hazards), status icons and bars, boss arena things in the air (falling fire, snow), the forest canopy, and foe snow tracks and burrow mounds (these belong to the creature, not to a spell).

## Clips (docs/clips/fxa22/)

Fight: tanks-vs-casters, seed 7005. The film reported "replays exactly" at every level.

**Films**
- **Full films:** `fx-1.mp4`, `fx-0.8.mp4`, `fx-0.5.mp4`, `fx-0.3.mp4`.
- **Cuts (film 26 s to 48 s):** `fx-1-cut.mp4`, `fx-0.8-cut.mp4`, `fx-0.5-cut.mp4`, `fx-0.3-cut.mp4`.
- **Close clips (film 32 s to 38 s, half speed, cropped):** `fx-1-close.mp4`, `fx-0.8-close.mp4`, `fx-0.5-close.mp4`, `fx-0.3-close.mp4`.

**What I watched, comparing 1, 0.5 and 0.3**
- **Cut 4 s:** the fire puddle on the left fades and the burning flames on the tanks fade. The guard chain, the ice wall and the thrown knives are unchanged.
- **Cut 9 s:** the fire puddle fades under a solid fire wall. The lightning bolt and the fire spark shots are unchanged.
- **Cuts 14 s and 19 s:** the puddles, hit stars and burns fade. The chain and the shots stay.
- **Close clip, 3 s:** the shots, bolt, chain and fire wall look the same at 100 and 30. The flames and Rally Cry's gold arcs fade, and the tanks show through.

**Off is unchanged.** I took 42 stills of the same fight from the base commit (served from a copy) and from this branch with no `?fxa`. 30 of the 42 frames repeat exactly between two runs of the base itself; the other 12 vary from run to run even on the base. All 30 repeatable frames are byte-identical on this branch. `?fxa=1` takes the same path as no switch. The tool is `tools/fxa22/frames.mjs`.

## Checks
- `node --check` passes on every file.
- preview-check: 0 / 0 / 0.
- battles: 538, 0 problems, 8 ran out of time.

## Open calls
- **Fire wall stays solid** because it is a wall. The designer may count it as a fire effect; it is a one-line change in `fadeFx`.
- **Shock crackle on a body fades.** It is a status particle, not a lightning attack.
- **War Song notes flying to allies stay solid**, read as shots. Notes drifting off a body fade.
- **Rogue Wave, Palm Strike and the dash cuts stay solid**, read as the attack itself. Waves of dust or force rolling out, and novas, fade.
- **My level pick is 0.5.**

## Try it
`?fxa=0.5` (any value from 0 to 1).
