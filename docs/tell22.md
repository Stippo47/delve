# Round 22, lane tell22: the telegraph study

The designer, word for word: "I might have you make more subtle telegraph areas. Or have the telegraph more in their
animation than the area."

Lead's call: a study to pick from, not a switch-over. The current look stays the default. Everything is behind
`?tell=old|soft|anim|both` (or localStorage `delve.tell`); with no switch the game is exactly as before.

## What there was
Floor marks are `w.danger` zones (sim.js `addDanger`), drawn in scenery.js `drawDanger`: a 3-unit dashed, marching
outline, a 0.16 wash of the whole shape, and a fill growing from the middle up to 0.52 alpha in full colour, then a
flash. sim.js's `slam` also pushes a dashed red ring (`w.telegraphs`, type ring). A foe winding up a plain blow gets a
red "!" over its head (render.js drawOverlay). Past notes: round 14 (Sleepy stretches tells), round 18 (dash lanes:
"anything not a hero shows its path on the floor"), round 19 (Elder Ent: "every tell is the game's red circle"; spikes
under bodies; the troll's warning lines), round 21 (clarity21 hides swarm units' quiet pounce circles and "!" in a crowd).

## What I built (js/tells.js, the only new file the game loads)
- **soft ("Quiet")**: the edge a thin plain line in the zone's own colour (2 units, no marching dashes); the whole
  shape washed at 0.05; a faint fill (0.06 to 0.20) growing to the edge as the hit nears, its front a pale bright line
  closing on the edge (the countdown); a pale 0.3 flash on the strike. Same for the slam ring.
- **anim ("Body")**: the attacker's wind-up carries the warning, through the shared systems, for any unit whose tell is
  a danger zone it is the source of, a sim wind-up (`windup`, `slam`, `chargeTell`), a dash's wind phase, or a hero's
  drawn bow:
  - it coils: pulls back along its facing and crouches (wider, shorter), trembling in the last 30% (render.js unitFrame);
  - it holds the wound-back pose until the zone really strikes, drawing further back (x1.3) the longer it holds
    (parts.js poseFor). Before, an elite's slam or throw swung its arm at a third of the tell and then stood waiting;
  - a red rim builds round the figure (the outline border system), only for big moves (a zone, or a wind-up of 0.45 s
    or more) and never on heroes, so a bandit's quick 0.3 s swing doesn't flash red;
  - a glint (four-pointed star with a soft halo) flares on the weapon's point (the arm part's pixel furthest from its
    shoulder, found once per picture), or at the front of a beast; heroes get the coil and glint too;
  - no "!" mark.
  Floor marks in anim (where I drew the line, `zoneVis`): **bosses keep the quiet mark** (their bodies are drawn by
  their own code and their moves are big); **landing spots** (bombs, lobs: the body can't say where it lands) show
  late (from 35% of the tell) and faint; **big moves round the body** (a circle of 110+, a cone of ~150+, a line of ~370+:
  an ogre's slam and charge, a brute's 160 slam, a great-axe's 151, a troll's charge) show only a late faint edge from
  50%; **small ones** (rat pounce 44, bandit cut 91, a dagger's or spear's dash lane 150-300, orc lunge) show nothing.
- **both**: the anim body with the quiet marks on everything.

## Clips (docs/clips/tell22/, same seed in each look; close-ups at half speed)
- `camp-{old,soft,anim,both}.mp4`, foe-camp seed 1002 (three heroes vs bandit camp, tools/tell22/scn/foe-camp.json),
  camera on a great-axe: 0.8 s two brutes and two great-axes wind up at once, slams land 2.4-2.8 s; 3.7-4.1 s the
  great-axes' charge lines. Old: the floor drenched red. Body: arms flung wide, red rims, glints, faint late edges.
- `party-ogre-*.mp4`, party-mix seed 1003 (Paladin, Frost Mage, Cleric, Archer vs major ogre, bombers, bandits): 1.0 s
  the ogre's 175 slam begins (lands 2.8 s), a fire bomb's landing spot 3.3 s, ogre wind-up 4.0 s, its 120 slam from 5.6 s.
- `wurm-*.mp4`, wurm-villagers seed 1000 (the mid boss): 0.8 s a 250 circle, lands 2.8 s; another from 6.9 s.
  Body and Both look like Quiet here on purpose (a boss keeps its mark); villagers' swings show coil and glint.
- `bandits-*.mp4`, haymaker-bandits seed 1000 (a crowd of small blows): dash lanes and cuts carry only the body.
- Whole fights, normal speed: `full-camp-*`, `full-party-*`, `full-wurm-*` (all "replays exactly").

## Checks
node --check all js: clean. preview-check 0 / 0 / 0. battles.mjs: 538 battles, 0 problems, 8 out of time, output
identical to the round's base commit run the same way. Every film: "replays exactly". Nothing in tells.js is read by
the sim (a._tAt on the anim object is read only by parts.js drawing).

## Tools
tools/tell22/survey.mjs (which fights show which zones), when.mjs (when each zone starts, whose: kind#id),
close.mjs (a half-speed close-up on one unit, any look), films.sh (the whole fights), scn/ (the two study fights).
js/video.js got one line: `VIDEO.shotFn`, a film tool's own camera (never set in the game).

## Open calls (my picks)
- Pick: **Body** (anim). It answers "more in their animation": the old marks were the loudest thing on screen in a
  crowd; with Body the floor stays readable and the attacker you should watch lights up. Both is the safe middle.
- The line between "mark" and "no mark" (BIG = 110 reach); bosses keep a mark.
- Rim colour: red for foes (the old "!" red); heroes no rim.

## Honest notes
- At the film camera's normal distance (the whole fight framed) the rim and glint are small; they read in the
  close-ups and on a phone held normally, but less than a red floor area does. Late faint edges are easy to miss.
- Bosses drawn by their own code (the Wurm, the Bone King) get no body tell from this; their own designed tells stand.
- In Quiet, colours stay the zone's own hue (thin), so a fire zone is still orange; the fill is what got quiet.
- The full fights were filmed with the final code; the camp's Today film was refilmed once (its first encode failed
  when I stopped a batch).
