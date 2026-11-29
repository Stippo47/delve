# The Magma Troll: the boulder rider as a normal troll with lava details (round 20, lane lava20)

Clips and stills are in docs/clips/lava20/ (not in git). Clip seconds are clip time (the game clock in the corner runs
about a second ahead). Filmed on the Ember Deep's floor with tools/lava20/films.sh; stills with tools/lava20/stills.sh;
the three option pictures are made by tools/lava20/make-art.mjs from art/enemies/troll.svg.

## What was asked, and where to see it

**"The troll rider should just be a normal looking troll with different details.... at no point have we made a variant
that drastic. Maybe lava/hell themed"**

- **The body**: every option is art/enemies/troll.svg itself: the same body, back, arms, fists, head, ears, nose and
  mop, the same shapes to the point. Only colours change and lava details are laid on top. Two feet are added under
  everything (the ball needs them; the troll has none showing). Compare `svg-troll.png` with `svg-a.png`.
- **Three detail options** (full-size stills `svg-a.png`, `svg-b.png`, `svg-c.png`; each riding in the game:
  `ride-a.png`, `ride-b.png`, `ride-c.png`):
  - **A, cracked crust (my pick, wired in)**: dark ash skin; the moss on its back and the mop on its head are a cooled
    black crust with glowing cracks running through it and hot points; cracks glow on its knuckles and sides. The
    Ember Deep's own crack style (pit lord, fire spider, cinder bat).
  - **B, hell-horned**: deep red skin, the moss a black mane flecked with embers, two short horns out of the mop at the
    brow, two ember eyes under it. On the red-hot ball its red skin is lost (`ride-b.png`).
  - **C, smouldering moss**: ash-grey skin, the moss burnt black and still burning along every point, a flame tuft on its
    head (its own part, it would swing on turns), hot spots on the shoulders. Its grey is close to the rock troll's.
  - Why A: the troll's shape reads first, it stands out on its glowing ball, and it matches the dungeon it now lives in.
- **Its boulder** (art/props/magma-boulder.svg, new): the troll boulder's own outline and light, hot red-brown rock with
  two glowing veins where the chips were and a black cooled crust where the moss was; it rolls with the boulder19
  rolling texture as the troll's does (`svg-ball.png`; rolling in `across-close.mp4` 0:00-0:03). Its trail is
  scorched: soot puffs for dust, glowing embers for clods, scorch marks that glow a moment then go black
  (`across.mp4` 0:00-0:03, `across-close.mp4`). When it breaks, hot embers fly out with the rock burst
  (`break-close.mp4` ~0:03).
- **On the ball**: it stands on top with its feet stepping on the top (the feet show beside its head, coming forward
  and back; `across-close.mp4` 0:01-0:03), arms held out to its sides for balance (new: the troll's arms hang forward,
  so up on the ball they're turned out 1.1 rad, `RIDE.armsOut`). **"The rider covers most of the ball"**: it is drawn
  at three quarters of its size while riding (`RIDE.riderScale`, drawing only) and lifted as before, so the ball shows
  in front and below it; the glowing ball against the dark troll reads at game size (`across.mp4`, `line.mp4`). On
  foot it is its full size.
- **Riding across a room and hitting heroes**: game size `across.mp4` (rolls over, runs the paladin down ~0:03.5) and
  `line.mp4` (four heroes in a row: paladin ~0:01, tower ~0:01.5, rolls on); close up `across-close.mp4` (paladin
  ~0:03.8) and `line-close.mp4`. Also `wall-close.mp4`, `break-close.mp4` (ball bursts ~0:03, on foot after) and
  `fight.mp4` (30 s, nothing staged, three heroes; the cleric falls ~0:22).
- **Name**: **Magma Troll** (the kind's id stays `tumbleTroll` so saves and other lanes' code keep working). Cinder is
  taken (the drake boss, the Cinder Bat, Cinder Boots). Book line: "A troll that went too deep. Its moss burned off,
  its boulder came out glowing, and it has not stepped off it since." Habit text as before plus "Set it alight and it
  only rolls harder." Elite move text unchanged ("Rolls faster and turns sharper.").
- **Where it appears**: moved out of The Pit into the Ember Deep: The Ash Wastes (weight 0.8) and The Forges (0.9).
  Why: a lava troll belongs with the imps, hellhounds and fire spiders; the Deep had no big charging brute; the Ash
  Wastes are open ground, so it gets its run-ups. The Pit keeps the troll and the rock troll.

## Calls I made (all open to the designer)

- Pick A. Kind id unchanged. Name Magma Troll.
- **Fire creature**: added to the `fire` tag like every other Ember Deep creature (tags.js KINDLED: burning boosts it
  instead of hurting it, water hurts it). Its own res: burn 1.4 -> 1 (the tag sets it aside anyway), chill 1.3. This is
  the only change that isn't drawing; the riding, steering, balance, health and blows are exactly rider19's.
  Not measured with tools/rider19/winrate.mjs; the fire tag matters only against fire and water heroes.
- Sizes: def headR 66 -> 84 (on foot it is a bit smaller than before, closer to its collider r 30) and x0.75 riding.

## Shared code touched (marked `round 20, lane lava20`)

- js/tumble.js (rider19's file): name, art, headR, res; the ball's prop `magma-boulder`; embers on its burst;
  `RIDE.armsOut`, `RIDE.riderScale` (drawing only); pose part `top-braid` -> `top-tuft`.
- js/boulder-roll.js: `magma-boulder` in KIND; its outline colour; the soot/ember/scorch trail (a `lava` flag).
- js/sprites.js: `magma-boulder` added to PROPS.
- js/tags.js (fire), js/themes.js (Pit out, Ash Wastes and Forges in), js/bestiary.js (text).

**Files the game loads: new art/enemies/magma-troll.svg and art/props/magma-boulder.svg; art/enemies/tumble-troll.svg
is deleted** (sw.js still lists it: build-sw.py needs a run).

## Checks

node --check on every js file: clean. preview-check: 0 / 0 / 0. battles: 538, 0 problems, 9 out of time.

## Still looks off / honest notes

- At game size the troll on the ball is small (about 50 px on the clip's 1400 px frame): you read "dark troll with
  glowing cracks on a red-hot ball", not its face. The nose and ears show only up close.
- The two health bars (troll and ball) still stack over the rider's back (rider19's note); they hide the top of it when
  it rolls down the screen.
- `wall-close.mp4`: in this staging it runs the paladin down by the wall and turns off; the wall crash itself isn't
  clearly in shot.
- The rider picture is drawn a little soft when scaled down on the ball.
