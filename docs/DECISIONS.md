# Delve: decisions

The designer's rulings, newest round first. Raw answers are in `docs/riffle-log/`. HANDOFF.md has the
decisions from before Riffle. Where they conflict, this file wins.

---

## Round 2 (Riffle, answered 2026-11-18)

### Stage 1 report: good, with more to do (call it stage 1b)
- **Portrait only** for the UI if supporting both doubles the work. (It does for camp: go portrait.)
- **Room wider**, so it fills the sides of the phone.
- **Animations: more.** Weapon swings, the bow drawing back, arms swinging while walking. **Hands and weapons are
  separate parts, and the outline is added afterwards** over the whole figure (like an outline shader).
  *This overrides HANDOFF's "one sprite rotated whole, no shifting components".* The art round brief now asks for parts.
- **Rat tail**: still one part, but it springs and drags behind.
- **Hit box a bit bigger still**: too much overlap.
- **No health bars in the arena.** Heroes' HP is shown in the UI above everything. Only the boss gets an HP bar, also separate, in the UI.
- Skeletons look **shrunk**.
- **No damage numbers and no ability text. Show, don't tell.**
- **No status meters** under units.
- **Rats get a dash** (in the direction they're moving/facing).
- Impact, outlines, arrows, rats, momentum, fire, brains: good.

### The dungeon map (my Isaac-style map was off)
- **A decision tree, always forward.** You can't go back. Rooms can have several exit doors. About **9 room layers
  to the boss room**, as before. 3 floors per dungeon.
- Rooms can be **several screens big**. The camera follows smoothly, and **the player can drag to override it**.
- Room kinds as proposed (fight, treasure, fountain, decision room, boss, rare duck/mimic).

### Progression loop: approved, with two changes
- Leaving: **you have to finish the room first.**
- **Trinkets found in a dungeon are not kept**; only bought ones are. (Found trinkets are for that run.)
- "Levels live in a run": yes, but it "feels a bit off". Still open; revisit when building stage 3.

### Status rules: approved, with additions
- **Heroes have no elements at level 1.** A hero gets its element when its ability is unlocked.
- Archer frost: a **skill-tree upgrade: a chance to load a frost arrow.**
- Burn spread doesn't feed back: it stops once the receiver has 50% of the source's burn, and a unit with less burn
  can't add to one with more.
- Wet: **soaked units take very high knockback, freeze more easily, and wet removes poison.**

### Order of work: approved
1 feel (+1b), 2 the map, 3 progression and camp, 4 statuses. Art round 2 alongside.

---

## Round 1 (Riffle, answered 2026-11-16/17)

### Game feel (from the "Delve is live" card, played on the phone)
- **Portrait.** Must be playable vertically.
- **Collider bigger** (units overlap visually now: the collider is only the head).
- **Rooms ~25% larger.**
- **Movement:** robotic, no momentum, no flow, too rigid. Units must take time to turn around, not snap.
- **No animations** yet: needs them.
- **Hit impact** is weak.
- **Outlines:** thickness is mixed between things; make it consistent.
- **Arrows** too small. **Rats** a bit too small.
- **Status effect visuals** disliked. **Fire puffs** look bad.
- **Menu/UI:** no life to it, bad. Redo.
- **Rogue dies** because it strafes towards large groups.

### Brains
- Report is right. Pathfinding marked "decent": go with **A\***.
- Targeting: weigh targets that **nobody is already on** higher; weigh targets **surrounded by more of their allies** lower (rogue fix: brain, not HP).
- Teamwork, all three: **knight draws attention** (soft taunt), **finish the kill**, **knight protects** the low hero being attacked.
- Formation only slightly enforced: if the archer is closer to an enemy than the knight, it weighs moving towards the knight more.
- Enemy habits yes, but **simple**: e.g. rats rapidly changing direction while approaching, circling in. Not my examples.
- Brains should know combos a little (Charge towards hazards, Barrage at targets in oil/gas): yes.

### Statuses
- **Statuses mostly come from trinkets or abilities, not base attacks.** (Archer's chill-on-every-arrow and rogue's poison pokes are wrong.)
- Burn: chance to **spread** to nearby units, 20-50% of the current amount.
- Chill: a **constant** slow, no ramp (for now). Each freeze makes the next harder: keep. Shatter is heavy damage, never an instant kill.
- Poison: also slightly slows action speed and movement.
- **Next statuses: Wet, Shock and Stagger.**
  - Wet: special abilities trigger slower. At 100 the unit **slips** (spins for a second) and leaves a puddle.
  - Shock: a stun that **retriggers** every few moments.
  - Stagger: a short continuous stun that **stacks**. At full: **knocked out**, unreactive and vulnerable for a few seconds.
- Also floated: entangle / vines.
- Enemies causing statuses: yes, but **make enemies for the statuses**, don't bolt statuses onto existing enemies.
- Friendly fire at 40%: keep.
- "New heroes' statuses" card sent back (heroes don't bring a status by default; see first rule).

### How a run plays
- Today's layout is **too small and too regular: it should be a journey.** Rooms: problem.
- **Binding of Isaac-like layout**: a map of rooms with doors. Sometimes there are doors to choose between, and **the units choose** (maybe at random). No player door choice.
- Room shapes: yes. More bosses: yes. Sound: yes.
- Healing: fountain yes, plus passive healing, heal abilities, **health potions** a hero carries in, used like an ability (likely when low and safe; slows, takes a second, can be interrupted).
- **Decision rooms:** 3 free things, pick 1.
- Chests give **more than trinkets**: HP potions, XP, coins. Trinkets found in a dungeon can be used during it.
- Easter eggs: **mimic** yes (normal drops + XP, not 2 trinkets), **duck** yes, **"nothing personal"** yes. Cracked wall and sleeping boss: unsure.
- Player input (speed, retreat) is fine.

### Progression (big change: see the design card sent back)
- **Keep all gold**, even on a loss. **Leave any time.**
- Hurt or dead heroes need a **recovery timer**; coins speed it up. Enter with other heroes meanwhile.
- **Mercenary party:** a weak-to-middling starter party you don't keep, which takes ~50% of the gold.
- **Party size starts at 1**; gold or gems buy more slots, cost growing fast. No free XP for heroes left at home.
- **Skill tree per hero**, split 3-4 ways (attack, survival, utility/support, maybe movement). Leaves are ability unlocks or stat buys that can be bought repeatedly (+5 damage, +15% vs undead, +attack speed and knockback below 20 HP...). Branches group sensibly. Tree nodes can open **more trinket slots**.
- **XP and levels only matter inside a run** and reset on leaving. **Gold buys tree nodes** (permanent). Some nodes need a level, or a feat like "reached level 8 in a dungeon".
- Coins also buy base-stat growth per level and trinkets; **gems unlock new heroes**.
- **Don't show a recommended level. Each dungeon is a different theme.** Offer a few dungeons to choose from.

### Art (board)
- Liked overall: archer, base, Paladin, Old Guard, Dame, Twinfang, Bandit, Shade, Granny Reaper, Wildmane, Bearskin.
- Weapons held **below the body, not over the shoulder**, and **bigger**. Hands on shields hidden.
- Per-item notes are in the round-1 log; the art round brief carries them.
- **Skeletons get eye sockets** (overrides "no eyes" for skeletons), no rib cage, no light/dark split down the middle; nose hole the right way up.

## Round 3 (2026-11-18): art round 2 picks and the stage 2 report
Raw answers: `docs/riffle-log/2026-11-18-round3.txt`.

### Art
- Picked (favourites): archer split, Paladin, Old Guard, Dame (tiara), Bastion A/B/C, Rattler + jawless + loose jaw,
  Gaper, Brute, Twinfang, Bandit (mask), Shade (cape), Granny Reaper, Haymaker (fork), Digger, Grandpa Sickle,
  Wildmane, Bearskin (club), Warhelm A and B, Berserker (strap). "Looking really good."
- **Every pick becomes its own unit**, except near-identical pairs (Warhelm A/B are one unit).
- **Weapon rule (most weapons): further forward, drawn *behind* the body/shoulder, not on top.** Shields are the
  exception. Several weapons are still too small.
- **More enemies in the art: the slimes, plus bats, ghosts, lizard men, spiders, snowmen, etc.**
- Per design:
  - Paladin: the rule above. Twinfang: the rule, and the daggers further apart.
  - Bastion A: no eye holes. Bastion B: reads as a paint brush. Bastion C: almost good, helmet boring.
  - Rattler: no rib cage, or pull it back more; good. Jawless: same, give it a bow or spear. Loose jaw: same, a mace.
  - Gaper: two long swords, look a bit angry. Brute: give a shield; can't tell what its weapon is.
  - **Hollow: doesn't work as a skeleton; keep its head for a ghoul/banshee enemy.**
  - Granny Reaper: weapon too small, the handle especially.
  - Haymaker (fork): handle short; hat too detailed, crown not wide enough; fork tines too shiny.
  - Digger: longer handle, below the body.
  - Wildmane: bigger weapon; maybe a scar over the "eye".
  - Warhelm A: is that a beard? It doesn't cover the face. Shoulder pads a bit too detailed. Slightly longer handle.
    Warhelm B: remove the shoulder spikes.
  - Berserker (strap): spikes on the top face of the mace.

### Stage 2 report (map: good overall)
- **No wobble walk** (the slight turning looks weird).
- **The rogue keeps turning around instead of backing up.** Back off facing the enemy.
- **Spikes look bad.** **Doors don't look good yet.**
- Tree: **up to 5 rooms wide** per layer. The HUD map doesn't need to show the spread.
- **Rooms: "that's how big they can get", in both directions, and many shapes: T, L, +, box, square, etc.**
  (Not just long strips.)
- **Coins must be collected** by walking over them; they vanish after a few seconds. (An economy-focused unit comes later.)
- **Potions: a hero *can* start with one**, not always.

## Round 4 (2026-11-19): art round 3 picks, the roster, the stage 2b report
Raw answers: `docs/riffle-log/2026-11-19-round4.txt`.

### Art
- Picked: Paladin, Old Guard, Dame, Tower, Bulwark, Wildmane, Bearskin, Warhelm, Berserker, Twinfang, Bandit,
  Shade (crossed), Granny Reaper, Haymaker, Digger, Grandpa Sickle, Rattler + bow + spear + mace, Gaper, Brute,
  Ghost, Lizardman (spear and blade).
- **"Go crazy": about 40 more heroes**, spread over agents, not overlapping: mages, druid, marksman, plague doctor,
  ninja, templar knight, cultist, vampire, beast tamer, etc.
- **New enemies:** orcs, goblins, trolls, ogre, hobgoblin (all different shades of green); demon, devil, imp, fiend;
  dragonborn (a dragon-flavoured lizardman); angel, cherub.
- **Rule: every hand holding a weapon is turned to match the handle.**
- Fixes per design:
  - Old Guard: a two-handed weapon is held in the middle, in front. Tower: eye slots back; a flanged mace (use the
    others as reference). Bulwark: hold the spear a bit further back. Griffon: helmet weird, opening bigger and a
    different shape (too narrow); hammer small.
  - **Wildmane is a she.** Scar: one solid darker shade, not white. Bearskin: a better club. Warhelm: really good,
    hammer ~15% bigger. Berserker: the spikes are bad, a different style.
  - Twinfang: hooked/curved daggers, curving inwards. Shade: the crossed daggers are better (the spread version could
    have been a dagger and a rapier).
  - Granny: holds further down the shaft. Haymaker: fork head one colour.
  - Rattler: hands rotated to the handle; separate the lower jaw from the skull so it reads as a skeleton.
    Gaper: 30% bigger, no eyebrows, less mad/sharp. Brute: 15% bigger, axe flipped.
  - Banshee: no, losing the style; try again. Slimes (all three) and bat: a totally different style.
    Ghost: better, tail needs work. Lizardman: decent, try variants; the blade is curved the wrong way.
    Spider: 4 variants/styles. Snowman: leaning over, hat too detailed, different style.
    Mimic: close but deviates too much; the tongue isn't attached.

### Roster (one move each: approved, with these changes)
- Digger: flings dirt that blinds, or staggers. Grandpa Sickle: throws bread to hurt allies nearby, healing them.
- Wildmane (she): rage: less damage taken, faster attacks and movement for a short time.
- Berserker: slams the ground, sending a repeating shockwave forwards.
- Gaper: a piercing charge (swords in a V ahead) ending in a rapid spin (swords out to the sides).
- Brute: raises the shield (an action, not passive): turns slowly while raised, blocks only the front 180 degrees.
- Lizardman: tail spin that throws up 3 slow water projectiles.
- Spider: bite poisons, a slowing web on the ground when it dies. **Momma spider:** a short-range web cluster that
  entangles a unit for a second if it hits, or leaves a slowing web on the ground if it misses.

### Stage 2b (good)
- **Revive: an ally is revived in a room by standing over them for a few seconds**, at 10% HP for most; support
  classes revive better.
- **Camera zoomed out more, with zoom in and out.**
- Boulders, traps and the chest need a visual overhaul. **Doors still not good: the opening glows in the colour of
  the room behind it.** (The clip never reached a door; show one.)
- **Coins last far too short.**
- **Rogue gets a dash** (to get out of range, or to engage on top of the backstab) and weighs isolated and far-away
  enemies more.
- Thought: the archer gets stuck a lot, frozen in a wall, and jitters left and right going to some spots (diagonals?).

## Round 5 (2026-11-19): make it a game
- The designer: "The art is good enough. I'll do notes later." Build: camp overhaul, the progression system,
  environments/dungeon types, a boss fight, **15 heroes with 1 attack, 3 abilities (each with tiers) and 1 trait
  (works on its own, e.g. a healer reviving better)**, and a skill tree; **animations so characters use their weapon
  (swing, draw the bow)**; any visual polish.
- **The round-4 enemy redesigns mostly didn't fit the style.** Many heroes were good, with a few visual flaws each.
- **More trinkets with fun, unique effects**, e.g. a one-time self-revive, a fireball shot out every so often that
  explodes, complete poison immunity, auto-teleport out of reach of an attack on a cooldown, on death turn ethereal
  (very weak attacks, can't be hit or targeted, the corpse stays behind).
- Plan and contracts: `docs/BUILD-v1.md`. The 15 and their kits: `js/heroes.js`.
- My calls while building (round 5): every hero's first ability (tier I) is free from the start, so a brand-new party
  of one still has a move; enemy numbers scale with party size (one hero faces ~40% of what three do); a new solo
  hero tends to fall around rooms 5-10 with 100-200 gold to spend on the tree. Fixed a freeze: a unit touching a rock
  chunk read every direction as blocked and stood still (likely the archer "stuck in a wall").

## Round 6 (2026-11-20): 0.6.0 played, art round 4, 28 thoughts
Raw answers: `docs/riffle-log/2026-11-20-round6.txt` (every art note is there word for word). Plan: `docs/BUILD-v2.md`.

### Combat and feel
- **Each room has waves**: when it's cleared, another bunch spawns in. **Longer TTK for everyone.**
- **Party too slow: base move speed ~3-4x**, ability cooldowns about the same. Rooms maybe a bit too big.
- **Longer attack and view range for everyone; slightly bigger colliders.**
- **More knockback and physical reactions ("juice")**, punchier impacts **without** excessive shake/hitstop.
  **Corpses get launched, stay on the ground and fade slowly.** Hit effects land at the unit's surface (and on a
  raised shield, not through it).
- Pathfinding: still rapid spinning back and forth sometimes. Enemies wander into corners and get stuck.
- **The party doesn't search areas with nobody in them.**
- **Chest appears near the party when a room is won; no keys.** It opens **empty, with coins spilling out around
  it.** Dropped coins **scatter wider and home in fast** when a hero comes near.
- **Spikes go down when the room is beaten.** Puddle look disliked. Aura effects round heroes (Paladin's Guard)
  disliked. **A circle shadow under every unit.**
- **Twinfang's Backstab triggers too often: longer cooldown.**
- **Cleric is ranged** (a weak light orb), not front line; **first ability is a heal-over-time ray to an ally, no
  burst heal**; can't heal itself with its base ability.
- **First ability is not free, but cheap.** Party-size scaling: unsure (kept for now).
- **Each dungeon harder than the last, and each level (floor) harder too; more enemy variety and abilities.**
- Camera pans past the room's edges by about a third of its width. A cheat for unlimited currency.

### UI
- **Camp: don't like the look overall. Skill tree: don't like the look.** Better item visuals. Dungeon doors and
  the door/room choosing don't look good.
- **Battle HUD**: better hero cards with current/max HP on the bar, **ability cooldowns**, **status effects as a
  shrinking ring with an icon**, **items as sprites, no text**; swap the heroes with the currencies/Leave button.
- **Pause in a dungeon to inspect** party, statuses, items and their descriptions.
- **Bestiary** with fun descriptions; fun descriptions for items too.
- **Rest 2-3 minutes**, not 10. **More potions** (haste, faster abilities, fire immunity, iron skin...).
  **Trinkets have levels.**

### Environment
- **The whole environment needs a visual overhaul: offer about 4 styles.** Walls textured with faces angled outward
  on all four sides; about 12 floor styles. Ground decor must not stand out (it looks collidable or important).
  Shadows must be top-down (the fountain's isn't). Doors look good on walls.
- Props: crates as single 2x2-cell crates and barrels; rocks in 4 styles; the pillar unclear; pedestal at the wrong
  view angle; oil not good; open chest's top weird; the boss door's doorway good, doors not; the used fountain meh.

### Art
- Fixes and 40 heroes all picked, with notes on most (log). **Weapons and hands are separate from the body, their
  own sprite; the outline goes on after.** Variants asked for: Druid x2, Marksman x4, Beast tamer x4 (each with 2
  beasts), Engineer x4; redo: Executioner, Gladiator, Samurai, Werewolf (+ human form), Cultist, Pyromancer, Storm,
  Necromancer, Cleric, Lantern keeper, Plague doctor, Templar; Ninja without the katana. Witch, Beekeeper,
  Crossbowman hats: use the farmers as base. Gaper: everything 30% bigger except the outline.
- Enemies: most of the round-4 redos/new families disliked ("try again"); lizards and dragonborn without eyes (and a
  version with human-style face shading); dragonborn red; devil, imp, goblin no eyes; the old mimic was better
  and mimics should look like the chest; slimes maybe with the tail things turned 180 degrees and no eyes.
- **Sound effects and ambient music.**

### Kits
- All 15 kits approved ("All sound great").

### An idea (not decided): the wagon
A different genre: escort a slow wagon upward through biomes while enemies come from all sides; the party is ~3x
faster than the wagon; camps between stretches with a hero to hire, a shop, the fire to upgrade; gold dropped by
enemies must be picked up or is left behind; meta progression stays. Pitched back in Riffle, not built.
- Round 6 build calls (lane F): enemy damage x0.75 (fights got much denser); a chest drops by the party after
  treasure and elite rooms always, other fights 30%; "the puddle" read as the heal/holy zone discs (now a faint glow);
  difficulty order Warren < Sewers < Crypt (+0.12 per rank, +0.18 per floor); first ability's tier I costs 20.
  A fresh trio with nothing bought reaches floors 2-3 and doesn't win; with tier I bought, Warren is won most runs.

## Round 7 (2026-11-20)
Plan and the designer's words: `docs/BUILD-v3.md`; raw answers: `docs/riffle-log/2026-11-20-round7.txt`.
Highlights: elites for every enemy kind; 3 harder dungeons; stronger upgrades and harder scaling; 2-3 more waves each harder; everyone 20% slower; quick door exit with heroes vanishing into the light; trinket pickup up to slots; grid obstacles one cell each; smaller merged shadows; death bursts; fainter dead; summons purple-outlined; HUD keeps HP/XP numbers; camp and tree need real layout redesigns (Night watch theme); dungeon look default Carved; art: change only what each note asks.
- Round 7 build calls (lane D): elites are hp x2.4, blows x1.8, walk x1.5, attacks x1.2, size 1.05 (the old elites
  were 1.15), gold x0.8 of a plain one, XP x3, a gold rim; any enemy can roll elite (5% on floor 1, rising with floor,
  dungeon and wave, max 30%), the elite room holds one or two. "An additional trinket": a hero picks up found trinkets
  up to its slots plus one (FOUND_EXTRA in dungeon.js; 0 makes it slots only). Waves: 3-4 after the first lot (a 5th
  sometimes deeper down), each ~16% bigger with heavier kinds and more elites. Grid cell 80 units; crates collide as
  squares, barrels and boulders as circles. Dungeon order Warren < Sewers < Crypt < Frost Hollow < Ember Deep < Gilded
  Spire; the deep three ease in over floor 1's first rooms and pay more XP and gold. A fresh trio with tier I bought
  now wins the Warren about 1 in 4 and loses the deep three on floor 1; a fully bought trio wins all six most runs.

## Round 8 (2026-11-21): the overhaul
Plan, contracts and the designer's words: `docs/BUILD-v4.md`; raw answers: `docs/riffle-log/2026-11-21-round8.txt`; roster proposal: `docs/ROSTER.md` (deck roster2, gated).
Key rulings: levels are permanent and give skill points (no levelling reset per run); the tree is a big web with stat nodes; gold buys equipment, heroes, potions; slots come from boss kills; beat a boss to open the next dungeon; 3 floors of 7 rooms, two mini-bosses then the boss, floors differ in kind; checkpoints per floor; leaving mid-floor costs 20%; a mini-boss tier any kind can be; waves never smaller, +50% enemies, much harder scaling; statuses Radiance (angels) and Cursed (ghosts); summons black-outlined with a hue shift; UI again from scratch; 4 puddle styles and 4 enemy-HP styles to pick from; a showcase of every ability.
My calls: gems are dropped (gold only); hero cards were buttons, which iPhone Safari lays out wrongly: now divs (0.8.2).

## Round 9 (2026-11-21)
Rulings and lanes: `docs/BUILD-v5.md`; the designer's words (47 cards: roster, showcase, art, 0.9 report): `docs/riffle-log/2026-11-21-round9.txt`.
- Round 9 build calls (lane E, enemies): majors (the old mini-boss form) are hp x5 (less for big kinds: / (1 + 0.12 x (cost - 2))),
  blows x2.2, size 1.55, two trinkets, no enrage, not bosses; 0.8% of any enemy on floor 1 rising to 6%, and from
  floor 2 the elite room's second big one is a major a third of the time. Elites carry one trinket always (designer:
  "Elites 1"). No gold rim: u.look gives a faint tint and a twinkle. Gems: a floor's last foe drops one, the dungeon's
  boss two, 6% of chests, 15% of majors; kept even when leaving early. The Wildwood is rank 0 (strength x0.75); the
  Warren, second now, went from x1 to x1.6; the others moved up one rank. A save keeps any dungeon it has been into
  open. Slimes are blue, hop, and leave no body. Floors whose last foe is a plain kind (the Warren's hobgoblin and
  orc, the Sewers' slime and lizard blade...) now meet a major of it until they get named mini-bosses. The golden
  skeleton keeps its homing bones on the base kind (the designer "might" move them to the elite). The rat king's
  sprite is a big recoloured rat for now (the designer asked for more than a stacked rat sprite: real art queued).

## Round 10 (2026-11-21): showcase 2 answers
The designer's words: `docs/riffle-log/2026-11-21-round10-showcase2.txt`. Settled: **puddles = Inked** (merging),
**enemy health = the straight bar** on top ("Just the straight bar": no arc, tanky kinds included). 45 of 60 clips
ticked; the notes below are lane V3's list (queued behind the art and hero lanes: weekly usage was at 96%).
- Kit changes asked for: **Zeus Bolt** reworked: a bolt that jumps between enemies N times and shocks at every jump;
  tier I one bolt, tier II 50% more jumps, tier III +2 bolts; no X hit mark on lightning. **Roll** (archer) slides
  into position and shoots caltrops out. **Light orb** (cleric attack) spreads by angle, not position, and orbs that
  pass through allies heal them slightly. **Bone dart** is no longer a bone: it starts bigger and slower. Frost Arrow
  leaves no ice puddle. Plague Doctor's Gas Form: "Great" (the unrequested swap from Leeches stays).
- Visual notes per ability are in the log (hands not head for the storm mage, weapons held out not in on Cleave and
  Reap, smoke that fades and appears at both ends of Backstab, two more Shockwave variants, three wolf-bite variants,
  the previous Entangle cast, Sanctuary as one ring through every point, simpler flail and Bone Spear, grey raised
  dead with even hands, Life Drain that grows out to its targets first).

## Round 10 (2026-11-21): battle mode
The designer: "Add a battle game mode. I can pin any unit against each other and any enemy whose dungeon I have
defeated. So I can make a team of 10 skeletons and necromancer vs a knight and tower." Built as `js/battle.js`
(rules), `js/battle-ui.js` and `css/battle.css` (screens); checks: `node tools/battles.mjs`. Calls made, all easy to change:
- **Where.** A sparring ring in the camp, between the book and the trader's cart. Two sides, Blue (bottom of the
  field) and Red (top); a side holds 20 units at most, 12 of one kind.
- **Who.** Heroes you own, any number of each, on either side, with the skills and trinkets they have at camp (no
  potions). Every enemy kind of a dungeon whose boss you have beaten, its mini-bosses and boss included; a kind is
  listed under the first dungeon it appears in and fights as strong as on that dungeon's first floor. A monster's
  tag cycles plain, elite, major (elites and majors carry their trinkets). The fighting ground is any open dungeon's look.
- **Nothing is earned or lost**: no gold, XP, drops, book counts or resting. In a battle heroes die like anyone.
- **Bosses on one side only** for now: a boss's moves are written against "the heroes", so a battle gives the boss's
  side the sim's enemy team; two bosses facing each other waits for the boss lane's rewrite. A boss with its own
  hall (the Bone King, the Elder Ent) brings it.
- **Sides.** What a unit makes mid-fight (a split slime, called wolves, raised dead, a rat king's rats) joins its
  maker's side (sim.js `w.actor`). Both sides carry a straight health bar and a floor ring in their colour (no body
  outline: that stays reserved for protection).
- **Ending.** A side with nobody standing loses. After 75 seconds everyone presses in (no fleeing, mending or calling);
  at 4 minutes, or when the flag button is tapped, the side with more of its health left takes it.
- **Result.** Per side and per kind: how many are left, damage dealt and taken, kills, healing; Again, Change sides, Camp.

## Round 11 (2026-11-21): the balance pass, armour, poison, the camp's lag
The designer: "The main menu camp is very laggy. I want you to stress test every unit with every ability at lvl 1
then at lvl 3 (only abilities no trinkets or other upgrades) with random party members multiple times in a row in
different dungeons to see if the layout is balanced. Currently it seems like the paladin is very strong. Should be
balanced so he is more of a tank than damage dealer or healer. Those are secondary. Then someone like an archer
should have more damage. Is there an armour stat? If not maybe there should be. And not a simple 20% off all
damage. Increase all ability cooldowns by like 20-25%. Also rework poison. Its burst effect is draining 15% of ur hp
instantly."
- **The camp's lag** (0.11.1): parts.js threw away any fourth size of a sprite the moment it was made and rebuilt it
  every frame (a new set arrived with `used = 0`); zooming to the fire or a hero triggered it. Also: the still ground
  is one cached picture, words and the points mark are cached sprites, nobody off screen is drawn.
  `node tools/camp-perf.mjs --gpu --slow 6` measures it.
- **The batches**: `tools/balance.mjs` / `bash tools/balance-all.sh <dir>`. Every hero leads a party of three with two
  random others; everyone has all three abilities at the tier and nothing else (run option `bare`: no trinkets picked
  up, no potions handed out); every dungeon at one strength (run option `asRank`), tier I at the Wildwood's, tier III
  at the Warren's. It reports rooms cleared against the average and each hero's share of its party's damage, healing
  and damage taken, by hero and by role.
- **Roles** (heroes.js ROLE_TUNE, laid over the stats as written): a hero's dmg stat drives its weapon and all its
  abilities' damage, so a role's damage is one number. Tanks deal much less and have a little more health and armour;
  shooters and casters deal more; melee and skirmishers got damage and health (they went down most); supports deal a
  little less and all their healing is scaled down (healers carried every party they were in).
- **Armour** (js/armour.js): points off every blow, never more than 60% of the blow; heavy and critical blows get past
  half; damage over time ignores it. Tanks 4-8, a few plated fighters 2-3; the web's Toughness nodes became Armour
  (+2 a rank; Juggernaut +3). Enemies: shells, stone and the Foundry's metal (copper none, bronze 2, steel 4), growing
  with the square root of the dungeon's strength.
- **Cooldowns**: every ability's x1.22 (heroes.js CD_MUL, applied once to the numbers as written).
- **Poison**: the burst no longer takes 15% of max health at once. SICKENED for 6 s: loses 10% of max health over that
  time (bosses 4%), deals 30% less, moves and attacks 20% slower; anything that cleans statuses ends it.
- **Crashes found by the batches and fixed**: two exploding minions killing each other without end (kill() runs once
  per unit); two units overloading each other with shock without end; the Jester's Befuddle (a flipped enemy treated
  as a party hero); the hero Bandit's id clashing with the Wildwood's bandit (now `rogueBandit`).
- **The lead's call on a lane's rule**: roster3 added "enemies wither if a room drags on" (60 s without a kill or
  200 s, 4% a second). Softened to 90 s / 240 s / 3%, and flagged to the designer.

## Round 11b (2026-11-21): the wagon (convoy mode), a try
Built by lane C as a prototype (js/convoy.js; docs/CONVOY.md has the design; `node tools/convoys.mjs` checks it):
three two-minute stretches up a Wildwood road, the wagon a unit with its own health, waves from every side, gold
left behind when it scrolls off, a Guard / Gather switch (the lane's addition), roadside camps with a pick of one
from three, the Bandit Chief's barricade at the end, real gold and XP worth about a floor. Live as 0.13.0. Open with
the designer (deck v13-convoy): the switch, one road or many, the roadside camp as a shop, downed heroes riding.

## Round 12 (2026-11-21): the campaign curve, the bosses, hero outliers (lane D)
Everything changed and why: `docs/balance/r12-notes.md`; tables: `docs/balance/r12-tier1.txt`, `r12-tier3.txt`.
- **All nine dungeons can be beaten** by `runs.mjs --campaign 150` on four seeds (before, nobody passed the Spire).
  RANK_MULT is now `[0.75, 2, 2.75, 3.2, 3.75, 4, 3.95, 4.6, 4.2]`: the numbers fold in how hard each dungeon's own
  enemies are, so they no longer rise in order. A few late enemies hit softer. The Warren is harder (x1.6 to x2).
- **Bosses**: each about even (7 to 12 hero wins in 20) at the level the campaign reaches it, 2 to 4 minutes.
- **Heroes**: the weak ones' abilities were doing nothing measurable and now do their share; the healers' numbers
  were roughly halved (ROLE_TUNE support heal 0.62) and they still lead by about 2 rooms. Asked the designer how to
  handle that (deck v14-balance): my pick is enemies that punish healing, not more cuts.
- runs.mjs calls a room stuck at 420 s now, not 300 s.

## Round 13 (2026-11-22): the designer's list and the round 12 answers
Plan, the message in full and the lanes: `docs/BUILD-v6.md`. The answers: `docs/riffle-log/2026-11-22-round12.txt`.
Done by the lead, live as 0.14.1:
- **A wipe** loses 75% of the run's gold (progress.js WIPE_LOSS) and nobody rests after it. Leaving early is as it was
  (20%, the hurt rest): asked whether resting should go altogether. The campaign curve was measured at 20%: re-measure.
- **Battle page**: a hero stack's tier (Yours, or 0-3 through heroes.js `tierBuild`: every node out to the Nth shell),
  the picker adds "at" a tier or "as" a rank so one kind can be fielded at several, ground sizes (Small / Large /
  Huge), a strength switch (by dungeon, or evened out), a dev switch that fields everything (save.battleDev), a stack
  a row on the setup page, the result as bars to one scale.
- **The trail map's harsh cuts**: the locked-dungeon veil fades in over its edge, and neighbouring biomes cross-fade.
- **Fear** was never built (only proposed in round 9): it goes in with Charm, Confused, Sleepy and Bleeding (lane S).

## Round 13, lane W (2026-11-22): the wagon from the designer's answers; no huddling
docs/CONVOY.md has the mode as built. The calls the lane made (the designer's words are in BUILD-v6 and the v13-convoy log):
- **Width and zoom** (after the lead's review): the open ground between the tree lines is 2100 (~4x the try's), the
  ground 2800 with a wood 350 deep each side. The camera shows 1500 units across a portrait phone at the default zoom
  (hero ~19 px, the wagon and ox team ~87 px long on a 390-wide screen) and leans towards the fighting, so a tree line
  comes into view when the fight is there; a wave coming from off screen shows as a red arrow at the screen's edge. The
  ox team has a body (a box from the yoke to the noses).
- **Foes from the trees**: every wave foe starts under the canopy, hidden and untouchable (ethereal) until it steps out
  past the tree line; nobody goes back under the trees after. Nothing walks in from off the top of the screen.
- **Gold**: no switch. Near gold as they fight (as in a dungeon); further gold (1000 from the wagon) when nothing threatens
  the wagon or the hero; gatherers (`gatherer: true` on a hero's data: the Quartermaster and the Pirate) first, further
  (1200), and even mid-fight unless a foe is on them. Gatherers are a wagon-road thing only for now (dungeon gold fades
  fast and is pulled in anyway); their trait text says so.
- **The shop's prices** (the trip's gold only): mend 30 (+25%), draught 12, trinket 55, sellsword 40. The try's free
  pick of one is gone: the shop replaces it.
- **Losing**: the whole party fell: 75% of the trip's gold left is lost and nobody rests (the round 13 wipe ruling);
  the wagon broken or turning back: 20% (as before).
- **The trip's legs**: the Wildwood's three floors while it's the only country open (unchanged for a new player); each
  dungeon whose boss is beaten opens its country; then two legs drawn from what's open, easiest first, the newest last,
  each at its dungeon's strength. The end block is a stockade across the open ground held by the last country's floor-2
  mini-boss and his men.
- **No huddling (sim.js, both modes)**: with nothing to fight, heroes walk to their own spots round the waypoint (a loose
  line across the way, 125 apart, every other one a step back, swaying) and keep ~90 from each other; after a room is
  won they meander apart but come back once 230 from the rest (never off alone into an unseen room). Dungeon batches
  before/after: no change in outcome beyond noise; runs ~5% longer (lane W report).

## Round 13, released as 0.15.0 (2026-11-22)
- **The Book** (lane K): rebuilt round a live preview (js/preview-sim.js, js/preview.js, js/book.js): every hero's
  attack, abilities and trait at tier 0-3, every monster at normal / elite / major, every status, trinket and potion.
  `node tools/preview-check.mjs` fails if any preview throws or its move, trait or item never fires. Where a tier only
  changes a number the stage shows the tier's words (56 abilities): the picture is the same.
- **The wagon** (lane W): see the lane's own entry and docs/CONVOY.md. Open ground 2100 across (4x the try), the same
  zoom, the camera leaning to the fight, arrows for waves from off screen, a drawn forest edge, no Guard / Gather
  switch (gatherer heroes: the Quartermaster and the Pirate), the downed revivable until they scroll off, a roadside
  shop that spends the trip's gold, a country a stretch as dungeons are beaten. Heroes no longer huddle with nothing
  to fight, in dungeons too (runs take about 8% longer; outcomes within noise).
- **Art round 10** (lane A, on the stronger model): the round 8 and 9 notes; variants wait on boards (deck
  art-round10) and the game keeps its art until picked. The sun blade "did nothing" because the Seraph's boss part
  had the same id and overwrote it: the part is `seraphBlade` now, and the blade is drawn three heroes across.
- The lead reviewed each lane before it shipped and sent the Book and the wagon back once each (previews that never
  fired; the width, the forest, the oxen).

## Round 13 (2026-11-22): lane S, the statuses
Rules and numbers: `docs/STATUSES.md` (the "Round 13" sections list every call to put to the designer).
- **Rulings**: Tangled merged into Rooted (Entangle's burst roots, 3 s, and squeezes for 12); the radiant glow drawn
  under the units; poison to 0 when the sickness ends; armour = one point and 2% off a blow per point (cap 60%, heavy
  and critical blows past half); the wither rule off.
- **New statuses**: Charm (burst: Enthralled, fights for the charmer 5 s), Confused (burst: Addled, hits friends and
  fires every ready ability), Sleepy (burst: asleep), Bleeding (burst: Haemorrhage, a third of what's left), Fear
  (burst: Terrified, runs and wastes its abilities). One side-change path (sim.js turnSide / restoreSide) for charm,
  Befuddle and the brain leech's host.
- **Who uses them**: the Enchantress (new support hero, charm), elite Cupids' love arrows, the Succubus (the Ember
  Deep's Forges and Ash Throne), the banshee's wail (fear), the bat's screech (confusion), the Lullaby and the choir
  sprite's song (sleepy), the hellhound's bite and the hunter spider's pounce (bleeding; both hunt the party's healer).
- **Helpful states shown**: every buff by name, icon and numbers; sixteen non-buff states (Regrowing, Gas Form...).
- **Damage blocked** counted apart from damage taken (stats, battle result, balance `blk`).

## Round 13, lane S, released as 0.16.0 (2026-11-22)
Rules and numbers: docs/STATUSES.md. Charm, Confused, Sleepy, Bleeding and Fear as build-ups with bursts; one path for
side changes (sim.js turnSide / restoreSide, `u.trueTeam`); the Enchantress (js/kits-charm.js); the Succubus (Ember
Deep) and the Cupid (the cherub's elite); hellhounds and hunter spiders hunt healers; every buff and helpful state
shows by name; damage blocked counted apart; Tangled merged into Rooted, the radiant glow under units, poison to 0
after the sickness, armour a point and 2% a point capped at 60%, the wither rule removed. The lane's own calls (charm
blocks from a third full; bosses and a side's last unit are stunned, not turned; Sleepy's and Confused's bursts) are
put to the designer in deck v16-statuses.

## Round 14 (2026-11-22): the Riffle answers to 0.14.1-0.16.1
The designer's words: `docs/riffle-log/2026-11-22-round14.txt`. The plan and the lanes: `docs/BUILD-v7.md`.
- **XP and catching up** (the designer picked "low heroes earn XP much faster", and described it: higher dungeons drop
  more XP, everyone in the party gets the same for a kill, three level 40s carry a level 1 who levels as they go, and
  in the first dungeon high heroes barely gain while a level 1 goes at a normal pace). Built so it falls out of the
  curve, with no rule about who is behind: each level asks 10% more than the last (`units.js xpToNext`, 100 x 1.1^L),
  and a kill's XP is scaled to the place's level (`dungeon.js FOE_LEVEL`, `xpScale`: the level a party has in each
  dungeon, from the round 12 campaign), so a party at the level a dungeon expects levels at the pace measured before.
  The downed get the XP too: a level 1 hero falls in a late dungeon's first room, and would learn nothing while carried.
  **Not taken: more XP for the killing blow.** It would put damage dealers levels ahead of the tank and the healer in
  the same party, which is the falling-behind this was meant to fix.
  Old saves: XP held towards the next level keeps its share of the way (`save.js`, `xpv`).
  Check: `node tools/carry.mjs` (three level 33s carrying a level 1 Archer in the Crypt: 8, 15, 18, 24, 27, 29, 30, 31
  after runs 1-8, while the carriers went 33 to 39).
- **Wither**: "I said no. I said to fix the source not the symptom." No rule ends a long room. Lane L finds the causes.
- **Charm**: bosses immune; a floor's last enemy fully charmed counts as beaten and follows the party on.
- **Confused**: turns at random; while burst, abilities trigger at random instead of all at once; swirls on the body
  while building, question marks when burst.
- **Sleepy**: wind-ups and anything charged take about 40% longer too. **Fear**: must visibly back away; the burst
  turns and runs, and spreads fear to those near. **Bleeding**: the look is rejected, a set to pick from.
- The ghost gives sleepiness instead of a curse. A bite's chomp starts open and is turned 90 degrees. The Succubus's
  charm-on-hit is on a cooldown. Healer hunters lean to the healer, they don't lock on. Poison drops to 20%.
- **The Book and the hero page are one unit page** (tabs: main, upgrades, preview, stats for heroes; overview, preview,
  stats for monsters with base / elite / major on top; grids to pick from, no strip of faces); every stat with an icon;
  previews show the effect, not words; locked abilities still preview; dev controls in one place.
- **Icons**: a handful in more than one style first.
- **The wagon**: 15% less wide, everyone about 50% slower, enemies trickling in from all sides with bursts, each hero
  guarding a side of the wagon, the wagon solid, a new forest edge (larger, simpler trees on a faster parallax), no
  dark tufts or puddles.
- **Art**: the picks and notes of art round 10 and its second pass (lane A).
- The Enchantress is kept as built ("YES").

## Round 13, lane H1 (2026-11-22): the first 15 heroes: the showcase 4 answers, every ability worth having
The designer's words: `docs/riffle-log/2026-11-22-round12.txt` (decks showcase4 and v12-report) and the message in
`docs/BUILD-v6.md`. The looks: `docs/FX-STYLE.md`, "Round 13". The numbers: `docs/balance/r13-abilities.md`.
- **Showcase 4.** Each note changed only what it asked. Where a card came back "none of them" the direction changed:
  Shockwave is waves that travel (their own first words: "a repeating shockwave forwards"), with no earth out of the
  floor; the wolf's bite is drawn on the one bitten, as big as it is; Old Bones puts nothing over her head and shows a
  protection border; Bone Spear has three shapes. Variants wait on picks: `?v_shockwave`, `?v_wolfBite`, `?v_boneSpear`,
  `?v_oldBones` (js/fxvar.js); the first of each is the default.
- **Whirl's "changed more than what I asked"** was a drawing fault, not a choice: the flail head's path took in the
  crescent drawn before it and inked it over. Fixed; the balls are the round 9 size again.
- **Kit changes the notes asked for**: Whirl knocks back; Zeus Bolt shoves hard the way it flies and hits a little
  harder; the Cleric's orbs leave one point 45 degrees apart and stop on a friend (the front line now eats some of her
  shots: her damage share fell from 14-15% to 13-14%); Roll is a roll and its caltrops skid out.
- **Reach follows the look** (my call): Cleave's and Reap's crescents were drawn far out past the blade ("Slash is too far
  ahead from sword"). Drawn at the blade's tip they showed less reach than the blow had, so the blows' reach came in to
  what the blade sweeps (Cleave u.r + 38 / 52, Reap u.r + 46 / 62) and their damage went up to pay for it.
- **Measuring an ability** (the designer: "turning a skill on and off to see its impact"): `tools/ability-worth.mjs`
  plays the same parties from the same seeds with all of a hero's abilities and with each one switched off in turn.
  sim.js got two hooks so Charge and Hold the Line's struck-back blows are counted as theirs (they were the mace's).
- **The Tower is the health tank, the Paladin the shield tank** (the designer: "more hp based (tanking hits) or protection/
  shield based (negating hits)"). The Tower took 40-57% of a blow against the Paladin's 26-37% on barely more health, so
  the Paladin was the better wall as well as the healer. Now: health 310 (was 180), armour 5 (was 8), mace 12.5 (was
  11); Charge is 2x his blow and grows with his nodes (it was a flat 18 that the web's Charge nodes did nothing for);
  those Hold the Line taunts hit 20% softer; its taunt is wider. Duels at tiers 0-3 and party batches in the balance doc.
- **The Archer**: bow unchanged; Barrage is loosed at a lone enemy too, the Frost Arrow hits 1.9x (was 1.2x) and its
  burst hurts. Her abilities deal about a third of her damage at tier I and about half at tier III (were a quarter and
  two fifths); she clears as many rooms as the average shooter.
- **Other calls**: Ice Wall goes up only against a brawler coming for her (raised across the party's own line of fire
  it was worth less than nothing); the Bard's Rhythm quickens attacks by 8% as well; Twinfang is untouchable mid-dash
  and as she steps out of a Backstab; the Druid's and Cleric's mending and the Necromancer's drain trimmed (all three
  sat 1.5 to 2 rooms over the average at tier I).

## Round 13, lane H2 (2026-11-22): the 37 newer heroes against the showcase 3 answers
The designer's words: `docs/riffle-log/2026-11-22-round12.txt` (deck showcase3). Hero by hero, each note quoted with
what was built and its clip: `docs/HEROES-r13.md`. The looks: `docs/FX-STYLE.md`, "Round 13 (lane H2)". The clips:
`clips/showcase5/` (one per changed attack and ability, one per new trait).
- **The three REDOs** (Bandit, Beekeeper, Quartermaster) are new kits on the same ids, slots and art: the Bandit takes
  things off enemies (Snatch flings their weapon away, Bolas trips a runner, Dirty Trick bowls one into its friends,
  Stick 'Em Up shuts one down); the Beekeeper calms with smoke, sets a hive on them, glazes friends in honey, and his
  bees stay pestering; the Quartermaster is the man with the pack (no potions): kit handed out, a supply crate, a
  barricade, a pot over an enemy's head.
- **Statuses the notes asked for** are each hero's own effect behind one function in kits2.js (whirl, dirty, targeted,
  tracked, trapped, spin, ward, weaken), ready to lift into statuses.js; the list is in HEROES-r13.md. Warded is my
  name for the protection status (a pale blue border: the border means protection). Shackled waits for its hero.
- **Ids kept** when a slot got a new ability or trait (saves keep their nodes); names, words and behaviour changed. The
  trait ids did change (seventeen new traits): old ids no longer resolve, which only matters to a save that stored one.
- **Role calls**: the Valkyrie is a support now (the note: "Is more of a support"); the Engineer moves as a shooter
  (her wrench is for what reaches her, cogs from afar: as a melee mover her 190 reach drew the wrench's swing across the
  room); the Chef, Trapper and Engineer shoot from shorter range (200, 180, 190).
- **Balance** (tools/balance.mjs, the 37 as leads, tier I at rank 0 and tier III at rank 1; before and after in
  `docs/balance/r13-h2-*.txt`, the after run 4 reps on the merged code). Five passes. Healers and pet makers came down
  (Beekeeper, Shaman, Chef, the Engineer's cogs, turrets, towers and medbay, the Valkyrie's glow); the Cultist's bolt
  bursts only built-up bleeding (it burst every bolt: a third of a boss's health); Point Blank, the falcon, Juggling
  Act III and Parry III trimmed; the low ones went up a step of health or damage (Gladiator, Slinger, Jester, Griffon,
  Haymaker, Harpooner, Dame, Grandpa, Werewolf, Shade, Seer, Grenadier); the Warlock takes 40% less as the demon (he
  went down three times a run, in melee on a caster's health); Old Tales 4 s (II 6 s): at 2 s it measured worth less
  than nothing (tools/ability-worth.mjs). Before: Engineer +4.8, Beekeeper +4.3, Shaman +3.9 rooms over the average at
  tier I, Griffon -2.4 at tier III. After: role shares tanks 23-24%, shooters 41-42%, supports 18-20% of the party's
  damage; everyone within 1.5 rooms of the average but Chef +2.1, Beekeeper +1.9, Valkyrie +1.8, Shaman +1.8 and
  Crossbowman +1.6 at tier I and Pirate +2.0, Beekeeper +1.9 at tier III (the batches move a hero about a room run to
  run; healers sit over the average in every lane: the Druid +1.6 at tier I in the same run).

## Round 13, lane B (2026-11-22): the seven designed bosses again (bosses3)
The designer's verdicts are the v12-bosses answers in `docs/riffle-log/2026-11-22-round12.txt`; each boss's doc
(`docs/BOSS-*.md`) opens with its words and what was done. The calls the lane made:
- **How a code-drawn boss is drawn** (`js/boss-draw.js`): as a figure, every shape laid down twice (grown by the outline
  in ink, then in paint), so a jointed body has one outline like the SVG art; soft gradients, a gloss, a thin seam where
  parts overlap. A struck boss gets a white wash for a frame, not solid white. Each boss's drawing sits beside its fight
  (`js/boss-<id>-fx.js`); `js/fx-boss.js` is only a pointer now.
- **"Samey"**: each boss's doc has a table of its moves with two columns: what the move asks the party to do, and what
  it looks like. No two rows of a boss match. Generic strikes (the bone spikes every zone ended in) are replaced by each
  move's own picture (`z.quiet` on the zone, an effect from `boss-kit.js bfx`).
- **The Great Engine**: one machine with jointed arms (shoulder hub, upper arm, elbow gear, forearm, wrist) that
  telescope on piston rods; a hammer and a claw; broken hands are forged back by welder drones, not a timer.
- **The Sand Wurm**: it lives under the sand. It is hittable only out of it: arcing from hole to hole, or reared up.
  It wakes as the party walks in.
- **Cinder**: an animal that walks: four stepping legs, a prowl round its mark, a body that follows its head's path;
  its fire is the game's fire (fire puddles, inked flames, the Pyromancer's fireball).
- **The Spire's boss is a biblically accurate angel** (the art lane's sprite; the designer marked it GOOD in round 14).
  The kind's id and name are still `gildedSeraph` / "The Gilded Seraph": **open: rename it?** "Horns" was read as
  **trumpets**: four of them stand round it and sound; **open: did they mean horns on its head?** The four chains are as
  described: one from each corner, each at a hero; what a chain hits is dragged to its corner and shackled 0.9 s.
- **The Winter Queen** is kept; her images are **ice mirrors** (slabs of clear ice drawn in code, her shape caught in
  each; still, casting nothing: her own art drained to white read as a second queen) and the Lattice (beams between
  her and her mirrors) is what they are for.
- **The Goblin Chieftain**: about two minutes (wins 116 s, was 218 s): blows a fifth to a quarter harder, health 440 from
  1000. The spear and the bomb barrage are gone; a thrown axe flies a ring.
- **The Great Ooze**: no tentacles. It rolls and bounces, splits in two and slaps back together; drawn in the picked
  slime's look; its shadow is 62% of what it was.
- **Boss parts take no status at all** (`boss-kit.js PART`: every id in `statuses.js`), so a hand or a drum can't be
  charmed over or frightened off.
- **Hooks left in shared files**, each one line and marked: `render.js` `u.shadowK`; `fxkit.js` `z.quiet`;
  `scenery.js` `z.col`, `z.soft`, `z.unseen`; `parts.js` `def.pose`; `render.js` `def.flashAt` (the three sprite
  bosses of this lane show white for a frame when struck; with four heroes on them they were white a third of the time).
- **Testing**: `?bossmove=<name>` makes a boss open with one move (each boss's brain lists its names);
  `lab.html?m=boss&boss=<id>&bossphase=N&bossmove=<name>`.

## Round 14, lane S (2026-11-22): the statuses' second pass
The designer's words: `docs/riffle-log/2026-11-22-round14.txt` (deck v16-statuses). Rules and every number:
`docs/STATUSES.md`, "Round 14". Clips: `clips/r14/statuses/` (git-ignored). Only what each note asked was changed; the
Enchantress's kit is as built except where the charm rules force it.
- **Charm**: bosses, mini-bosses and boss parts take no charm. An enemy charmed over to the party no longer holds its
  room open; when the room is won, every enemy still charmed there is a **follower** for the rest of the floor (it
  walks through the door with the party and fights for them until it dies or the floor ends). My calls: the floor as
  the limit (the lead's default: a floor is the run's own stretch, and with no end the Enchantress would build a
  retinue across a dungeon); a mini-boss counts as a boss; a wave still to come keeps the room open (the charmed one
  fights it for the time it has); what a charmed unit calls up or splits into is charmed the same way; a chain's body
  turns with its head; a turret bolted to its room stays behind; cleanses and Heartbreak leave a follower alone; the
  party's last hero standing, and a side's last unit in a battle, are still only Smitten (turned, nobody would be left
  fighting for that side).
- **Confused**: the random turn is a turn you can see and a few steps the wrong way; Addled lets off one ready ability at
  random now and then instead of all at once; swirls pop up on the body while it builds, question marks when addled.
- **Sleepy**: every wind-up and charge-up up to 40% longer (x fill), one multiplier (statuses.js `windMul`) read by the
  sim's wind-ups, the shared tells in elites.js and boss-kit.js, the danger zones and a hero's queued shots. Not
  stretched: the designed bosses' own move timers that don't go through those.
- **Bleeding**: the round 13 look (wash, cuts, drops) is gone. Three looks to pick from, `?v_bleed=1..3`: Spurts (the
  default), Trail, Drop. The game shows Spurts until the pick.
- **Fear**: backs away from the first point (and keeps off further the more afraid), terrified turns its back and runs,
  and the panic spreads to its own side within 120, halved at every hand so it dies out after two.
- **Who uses them**: the ghost's touch builds Sleepy (30) instead of Cursed. The enemies' bite chomp (rats, bats,
  hunter spiders) opens first and is turned 90 degrees; the Druid's wolf bite variants are untouched.
- **The Succubus** answers a blow with a charming kiss on a 4 s cooldown (24), not 8 on every blow; the fights measure
  about the same as before. **Healer hunters** hunt the healer only while in the mood (even odds every 3-5 s).
  **Poison** drops to 20 when the sickness ends.
- Checks: `tools/test/charm-rooms.mjs`, `tools/test/fear-spread.mjs`, `tools/test/hunters.mjs`,
  `tools/test/sleepy-confused.mjs` (the last three also run on the round 13 code for the before numbers);
  `tools/status-clip.mjs` records a dungeon run now (`--run`, `--setup`), takes `--q`, `--zoom` and `--speed`.

## Round 14, lane W (2026-11-22): the wagon's third round
The designer's notes on 0.15.0's wagon (deck v15-book-wagon, card wagon2: parts size, edge, downed), each done as
written; the rules are in docs/CONVOY.md. Calls made on the way:
- **"15% less wide"** is the open ground between the tree lines: 2100 -> 1785 (the world 2800 -> 2385). The camera
  still shows 1500 across (it was marked good).
- **"Everyone 50% slower"** is movement, on the road only: every unit's speed is halved (walking, and the lunges and
  charges worked out from it), the wagon's too; attack rates, shots and the dungeons are as they were. At half speed
  the old road made a trip of about 11 minutes, so **a stretch is 1,500 of road, not 2,300**: a trip is about 8 min
  10 s in the batch (6 min 10 s before). Speeding anything back up was not an option.
- **A trickle and bursts, from all sides**: points come in all the time; half go on single foes from a random side,
  half are saved for a crowd every 38-50 s, sometimes from two sides at once. "All sides" is left, right, ahead and
  behind; all four still walk out from under the trees (the ones for ahead and behind come out up or down the road
  and then walk on to it), so nothing pops into view.
- **Guarding sides** is the designer's scheme as written: four half-ground regions cut along the wagon's four edges
  (front: above its tail; back: below the oxen's noses; left and right: this side of its far flank). "The cart" is
  taken to be the whole of it, oxen included. Inside its region a hero is also held near the wagon (430 from its
  outline to pick a fight, 640 at most), looks no further than 620, prefers foes on its own side and avoids those the
  others are already on. Fewer than four: three = front and two flank guards who share the rear; two = left and right.
  The sturdiest takes the front; a healer takes a flank and stands in close, in reach of every post.
  **This replaces "they walk ahead of the oxen in a loose line" with "each stands at its post"** when nothing is
  about (still no huddle). Non-gatherers now leave their side for gold only when it is close by (340); gatherers as
  before. Reviving is as before.
- **The wagon solid all round**: a row of body circles (and one at each corner of the bed) as units set in place; a
  blow on any lands on the wagon. Two things followed. Three times as many foes can reach it at once, and a split
  slime's brood broke it in the first stretch (the wagon broke in half the level 3 trips), so **a blow on a body circle
  counts 0.6** of one on its middle. And everyone needed a way round it: a unit whose straight line runs through the
  wagon walks to the nearest corner first (sim.js asks convoy.js). The wagon also became immune to charm, confusion,
  sleepiness, fear and bleeding (it could be charmed before: nothing in the Wildwood does it, so it had not shown).
- **Difficulty kept** (tools/convoys.mjs, 60 trips a level, the Wildwood, on main's 0.19.0 heroes, before -> after):
  delivered 82% -> 80% at level 3, 90% -> 85% at level 4, 87% -> 93% at level 5 (60 trips is good to about 5 points
  either way); foes out of the trees a trip 47 -> 34, 46 -> 33, 46 -> 34, and the ones made mid-fight (a slime's
  brood, summons) 23 -> 31 at every level: about 69 bodies a trip before and 65 after (a foe on its own is rolled
  without a cap on its cost, so the trickle brings more of the big ones); gold picked up 90/92/88% -> 85/88/89%. 0
  stuck, 0 errors, nothing popping into view. FLOW: 0.27 points a second growing 0.003 a second, half kept for the
  bursts (tuned twice: 0.31 matched the heroes this lane started from, 53/58/68% -> 52/67/70%, and came out about
  5 points hard on 0.19.0's).
- **Two things the batch found**, both fixed at the source: a melee hero could be given a foe pressed to the wagon's far
  flank, just past its edge, with nowhere on its own side to strike it from (it stood at the corner for ever: such a
  foe is no longer its to fight, and a hero past its edge is eased back square to the edge, not through the wagon);
  and the Bandit Chief, hiding at the trees past his stockade, was out of every guard's reach (he is everyone's now,
  wherever he stands). A stand-off's stragglers at a gate also wore down to nothing without ever falling (round 13's
  rule took their health but never finished them): they fall now.
- **The tree line** (sent back twice): three takes to pick from, `?edge=crowns | firs | bank`; **crowns is the
  default** (my pick: the biggest, simplest shapes, closest to how the heroes are drawn; firs is the busiest of the
  three, the bank reads least like trees). All three are two flat-shaded inked rows on layers that slide faster than
  the ground (1.5x and 2x), cached as tiles and only translated. The new line is in every country (hills, dunes and
  crags in the same big flat shapes): the other countries were marked good, but leaving round 13's small trees in
  some of them would have kept the look that was sent back. Round 13's bushes and fallen trunks at the trees' foot
  went with it.
- **The ground**: the tufts and the puddles are gone, everywhere (the Sewers' outfall lost its extra puddles too).
  The patches, the flowers and the road are as they were.
- **Tools**: `tools/edge-shots.mjs` (stills of the tree line), `tools/clip.mjs` takes `--lean`, `--calm`, `--send`,
  `--eval`. The recording tools left a headless Edge running after every run, not just failed ones (Edge starts
  itself again under another process id, which `taskkill /T` on the first doesn't reach): clip.mjs, convoy-shots.mjs
  and edge-shots.mjs now stop whatever still runs on their own profile folder, clip.mjs also when a run fails or
  hangs (`--max` seconds). The other tools that start Edge the same way still leave one behind each run. The three
  tools also wait on a timer (a headless page's frames stalled on a busy machine) and try a page load again when it
  comes up incomplete (`python -m http.server` refuses some of a page's hundred requests when they come in a burst,
  and one module missing leaves the game never starting: that was a three-minute wait and a failed run about one
  time in three). `?sides` draws each hero's region for checking.

## Round 14, lane U (2026-11-22): the unit page; the Book as grids
From the Riffle answers (`docs/riffle-log/2026-11-22-round14.txt`, card "book", and v141-battle part "dev"). The
structure is in `docs/UI-v4.md`; what was decided, and what was read into the designer's words:

- **One unit page** (`js/unit.js`) for a hero or a monster, opened the same way from the camp (a tap on a hero), the
  Book (a card) and the battle page (a row's picture). The camp's old hero panel (Gear / Skills / About) is gone: its
  parts are the page's Main / Upgrades / Stats, and what it could do is passed to the page as `acts`, so the Book's
  copy of a hero's page equips and upgrades too.
- **Pages side by side, swiped** (`js/pager.js`): a hero has Main, Upgrades, Preview, Stats; a monster Overview,
  Preview, Stats under a Base / Elite / Major switch that drives all three. The tabs are on top (the designer: "a top
  bar"); the controls of a page (moves, the tier dial, the floor stepper) are at the bottom.
- **The Book is five grids** (Heroes, Monsters, Trinkets, Statuses, Dungeons), swiped the same way. No strip of faces
  under a unit: Back returns to the grid where it was left. **Potions sit under the trinkets** on the Trinkets grid
  (the designer named four pages; a sixth tab for nine potions wasn't worth the width). **Open: their own page?**
- **Dungeon overview**: floors, who lives on each, mini-bosses and the boss, deepest floor, boss kills. The save has no
  runs, deaths or fastest clear by dungeon; the page says so rather than guess. **Open: record them?**
- **Monster stats "as they are in game"**: for a chosen dungeon floor (a stepper; it opens on the first place the kind
  is met), from `dungeon.js enemyMult` and `battleFoe`. An ordinary kind is taken at the middle room of the floor (the
  floor's average, the designer's "or would just show average"); a boss or mini-boss in the floor's last room, for the
  party's present size. Trinkets left off.
- **Stat icons** all come from `icons.js statIcon(id)`; the set there is a stand-in until the style is picked
  (`design/icons-r14`). Round 19 (icons-misc lane): picked, "A as stats. Maybe B." statIcon now gives round 14's style A
  painted emblems (`tools/icons-misc/stats.mjs`, built into `js/icons-r19.js`), the skill web's stat nodes included;
  style B and the old stand-ins stay behind Settings -> Stat icons (`?icons=b`, `?icons=statold`). Trinkets and potions
  were tried again with no container ("Maybe just no container?"), in two paints (painted object, soft paint), with the
  stand-in UI pictures (coin, points, lock, flag, door...); they stay behind Settings -> Trinket, potion and small icons
  (`?icons=r19`, `?icons=soft`) until the designer picks (deck `r19-icons-misc`). "I like the square borders more" was
  read as about the abilities (lane icons-abil), so nothing here has a border.
- **Previews, no words** (`preview-sim.js STAGE_TEXT = false`): the round 13 marks are gone and so are the game's own
  floating words and hit numbers on a stage (read as "No text pop up", all of it; one constant brings the game's
  numbers back if that was too much). Units that matter carry a health bar there (`u.barAlways`). What a tier adds is in
  the caption under the stage.
- **A locked ability plays** as it is at tier I, marked locked.
- **Trait scenes** (`TRAIT_SCENE`): one small yard each with only what the trait needs; attackers are targets holding a
  sword, bow, spear or hammer (`art/lab/dummy-<weapon>.svg`), in front of the hero, facing it; a number-only trait is
  shown as two things side by side that differ in the one way it cares about; a gold ring pulses once round whoever the
  trait just acted for. With abilities on, the stage casts them itself in turn (the hero's own choosing wouldn't spend
  one on a single target).
- **No trinkets on elites and majors** on a stage (taken off after the dice hand them out, so the kind's own dice are
  as before).
- **The status meter** "freaked out when full" because it showed the raw value, which is emptied in the step it
  fills, with "Burst!" swapped in and the bar's length changing with the words. Now: fixed size, fills, holds full for
  the burst, the picture of the burst's state lit while it lasts, then falls to what is left.
- **A burst that needs a trigger is shown both ways**, turn about (Frozen: left alone, shattered by a hammer; asleep:
  left alone, woken by a blow), with a switch to hold one.
- **Dev controls in one place**: Settings -> Dev (unlimited gold and points, the whole skill web, battle: field
  everything). The battle picker's switch is gone.
- **A stage fix that came with it**: the target that steps up to an elite or major whose move hasn't come is now held
  there (a turret's shots kept knocking it out of reach), so those moves show in every loop again.
- **Not done**: opening a unit from the battle *picker's* tiles (a tap there adds the unit; the stack's row opens the
  page instead). Over the skill web one finger pans the web, so there a swipe turns the page only from the screen's left or right
  edge (44 px), or on the tabs. **Open: two fingers for the web and one for the pages instead?**

## Round 14, lane L (2026-11-22): rooms that dragged on
The designer on the wither card: "I said no. I said to fix the source not the symptom." Everything measured, each cause
and its evidence: `docs/LONG-ROOMS.md`; the tools: `tools/long-rooms.mjs` and `runs.mjs --rooms` / `--watch`.
- **No clock on a room.** The stand-off clock left after the wither rule is gone (every enemy waking after 25 s without a
  kill; after 45 s of that or 150 s in a room, `w.stale`: enemies 30% faster, no backing off, regrowing, mending, calling
  help, digging in or slipping away, trolls dropping their boulders, turrets burning out, and in boss rooms the bosses'
  own summons and drones stopping). Nothing in a dungeon reads how long a room has lasted.
- **What was found**: most of the long-room time was a grind, not a stand-off (92% of it in four 150-run campaigns,
  82% in a sweep of 576 runs): deep rooms of the Foundry and the Dunes ground on for three to seven minutes, kills coming
  steadily, with a healer keeping the party out of danger. The clock had been hiding it by speeding up every room past
  150 s.
- **Fixed at the source**: enemy health and blows (`dungeon.js` HP_POW 0.85 -> 0.75, HIT_STEP 0.05 -> 0.09: round 8's
  "dangerous, not long", one more step; at the Foundry's floor 3 health 19% lower, blows 20% harder); revives (a helper
  no longer stands for minutes on its way to a friend it can't reach); a unit that can't get at its target picks another
  (`sim.js reachCheck`); shooters step round what blocks their line; fighters meet gears instead of chasing them; the
  troll's boulder throw, which never fired (its tell was never run), and a wedged troll lets its boulder be; heroes go for
  enemy healers first and the choir sprite no longer heals itself; shooters go round the gilded golem's mirror. The
  floors' last foes keep round 8's numbers (benched, the new step made the Queen and Cinder twice as hard).
- **The bosses' adds**: the clock had switched every boss's adds off 45 s into its fight, so three were measured without
  them; lighter now (the angel's Host every 45 s: back at its 12 wins in 20; the Ooze's Brood every 16 s and three at
  most: 12 against 7, a little easier; the Wurm's Brood one scarab at a time at 30%: still 3 against 9, left for lane B).
- **Measured** (`docs/LONG-ROOMS.md`): long-room time -37% in the campaigns, -28% in the sweep; runs at the 420 s cut
  16 -> 8; rooms over 240 s 13.0% -> 8.2% (campaigns). Win rates within noise of main 0.20.0 but the Sewers at level 30
  (1 of 12 against 4); on 0.20.0 the seed-2 campaign reached each boss 6-30 runs later than main (one seed: to measure).
- **Open, for the designer**: a hero left alone who can neither win nor lose (a Cleric against gears she can't hit);
  enemy armour growing to the 60% cap deep down (capping its growth measured -17% long-room time, but makes the late
  dungeons easier); battle mode's own 75 s press-in and 240 s judge, and the wagon's gate clock (foes withering after
  70 s: lane W's mode, reported, not changed).
- **Tools**: `tools/edge.mjs`, one headless Edge for every recording tool, closed over CDP and then by its own profile
  folder (the launcher pid taskkill used to target had already exited, so every run left an Edge behind).

## Round 14, the lead after lane L (2026-11-22): 0.20.1
- **The wagon's gate drain is gone** (foes losing 3% health a second after 70 s stopped at a stretch's gate): it was the
  wither rule in another mode, and the designer's ruling is "fix the source not the symptom". The source was a foe out
  past where a guard goes (the round 14 sides and leash). Now, 6 s stopped at a gate with foes still near, the guards
  leave their sides and hunt (`HUNT_AFTER`, js/convoy.js pickFor and guardTick); after 40 s the foes press in as before.
  Measured without the drain: delivered 24 of 30 at level 4, 17 of 20 at levels 3 and 5, 0 stuck.
- **The Sand Wurm**, 5 wins in 30 once its Brood ran the whole fight (lane L: the old clock had switched the Brood off).
  Cause found: the Brood's scarabs took the room foes' harder blows (HIT_STEP 0.09, the boss keeps 0.05) and come up
  beside the back line. The Brood's scarabs hit at 40% (`SW.brood.dmgMul`), the rooted window is 9.5 s (8.5), and heroes
  would rather hit a boss while its window is open than its adds (`WINDOW_PULL`, js/sim.js; by itself worth 2 wins in 30).
  Now 15 wins in 40 at level 54; the level itself is round 12's and is re-measured with the campaigns.
- **Kept from lane L as built**: no clock on a room; room foes' health 7-19% lower and blows 4-20% harder by depth
  (HP_POW 0.75, HIT_STEP 0.09), bosses and mini-bosses on round 8's numbers. Battle mode keeps its 75 s press-in and
  240 s judge (a sandbox's rule for setups that can't end, not a room's).
- **Asked in Riffle (deck v201-rooms)**: a lone hero who can neither win nor lose; my pick is to leave it to the player.
- Campaigns on 0.20.0 before lane L (four seeds, 150 runs, wipes at 75%): the Foundry's boss first falls at runs 101, 80,
  91, 62; runs at the 420 s cut 2, 6, 8, 2.
- **0.20.2, the hit step eased (the lead).** Four-seed campaigns after lane L: the Foundry's boss first fell at runs 100,
  121, 112, 141 (0.20.0: 101, 80, 91, 62). The slowdown sat in the last three dungeons, where room foes' blows were up to
  20% harder. HIT_STEP 0.09 -> 0.07 (about 15% harder at the Foundry's floor 3; health as lane L left it): the boss falls
  at 97, 96, 120, 73; runs at the 420 s cut 7 (13 at 0.09, 18 on 0.20.0). Rooms over the same four campaigns: median
  121 s, 90th 234 s, 9.1% over 240 s (before lane L 134 s, 255 s, 13.0%; at 0.09 110 s, 225 s, 8.2%; the 0.07 campaigns
  spend more of their runs in the Foundry, whose rooms are the longest, so the mix is a little against it).
- **Art round 12** merged (design/class-round12; props in art/summons and art/heroes/r12, not wired; the wiring table is
  in its notes.md). Deck art-round12 sent. The game keeps stand-ins for the six new heroes until the picks.

## Round 15, lane N (2026-11-22): six new heroes (the Mob, the Clockmaker, the Air Mage, the Warden, the Telekinetic, the Earth Mage) and Shackled
The designer's words: the showcase 3 deck notes (`docs/riffle-log/2026-11-22-round12.txt`). What was built, hero by
hero, with every clip: `docs/HEROES-r15.md`. The numbers: `docs/balance/r15-newheroes.txt`. The calls made here:
- **The Mob is four units that are one hero** (`js/mob.js`): the torch-bearer is the hero's own unit, the other three
  are bound to it (their health, statuses, buffs, kit and side are its fields). Not one unit drawn as four: they are
  really apart, really knocked about one by one, and really run back together.
- **One blow that catches several of its bodies** lands in full on the first and 30% on each more (a slam on all four:
  190%). The designer said one health pool and nothing about area attacks; without a rule every area attack in the game
  hits this hero four times. **Open: is 190% the right price, or should a blow only ever land once?**
- **"Each is like 30%"** was read as what each is worth in a fight. Health: 388 against a plain fighter's 314 (31%
  each). Blows: at 30% each on paper the Mob measured as the weakest hero in the game (four small bodies spend part of
  every fight finding a place to stand, and are in reach of more enemies), so they were raised three times: 18.1 a
  second on paper against the Haymaker's 13.0 (35% each). Strength in Numbers also takes 7% off a blow for each
  neighbour, and Scatter heals from tier I, for the same reason. It is now inside the fighters' spread and still on
  the weak side of it (below).
- **Where they ended** (`docs/balance/r15-newheroes.txt`, section 7): all six inside their role's existing spread at
  tier I and tier III but one. **Strong:** the Telekinetic at tier III (+1.19 rooms against the batch, over the old
  caster top of +1.01; Hurl III), flagged and not eased; the Earth Mage at tier I (+1.11, inside). **Weak:** the Mob
  (-0.64 and -0.85, it takes 56-57% of its party's damage); the Warden's damage at tier I (19%, a point under the
  tanks); and two of the Warden's abilities by rooms cleared, Nullify (+0.00 at tier I, though it spares the party the
  most damage of any of the eighteen) and Chain Gang (inside the noise at both tiers). **Open: ease Hurl III, lift the Mob again?**
- **Armour against the Mob's blows** counts 35% (`mob.js MOB.armour`): armour takes its points off every blow, which
  is four times for the Mob and once for a fighter. **Open: or should small blows just bounce off armour, as a swarm's do?**
- **A heal that reaches several bodies counts once**; a status lands on the hero whichever body it caught; charmed,
  down, lifted and through a door they go as one.
- **Names**: the "Clock work hero" is the **Clockmaker** (id `clockwork`). **Open: the name.**
- **Each kit's three jobs** (the "samey" note): the Mob holds one / herds many / gets out; the Clockmaker turns a
  friend back / slows a patch / stops the room; the Air Mage pushes / lifts / pulls; the Warden shuts one down /
  undoes what is in the air / holds a crowd on himself; the Telekinetic throws a thing / throws an enemy / shelters
  friends; the Earth Mage shakes / spikes / walls.
- **Shackled** (`docs/STATUSES.md`, "Round 15"): the designer's rule is the burst. My additions: it is a build-up like
  every other status; while it builds, cooldowns run up to 50% slower; 4 s; the setback is once, when the irons lock,
  and never past one full cooldown; bosses 40% of the time, a quarter of a cooldown, 12 s before the next. An enemy's
  "cooldowns" are the moves its brain times with `elites.js due()`: that helper keeps each timer's length now so the
  burst can set each back by its own share. **Open: should it do nothing at all while it builds?**
- **No words pop up** for anything new: Shackled has no "SHACKLED" text, the Mob's and the mages' effects are drawn.
- **Hurl really takes the rock** out of the room (the way through opens, the path grid is rebuilt). Not fountains,
  trees, a boss room's pillars, a troll's boulder or anything with health of its own.
- **Stone Wall is a real wall** (`sim.js wallRect`, the Ice Wall's kind): nothing walks through it and the enemy
  can't see or shoot through it. As a plain wall it measured as a loss (it stood in the party's own line of fire), so
  it is raised low on her side: the party sees and shoots over it (`wall.over`, read by `path.js lineClear` and the
  shot loop in sim.js). She still only raises it across the way of a brawler coming for a soft friend.
- **Mind Shield holds her still** while it is up: the dome is round her, and a hero who kites would walk it off the
  friends it shelters.
- **Rewind's revive** (tier III) is once a room and only for a friend who fell within the last 5 s; his own trait is
  the same trick on himself, once a room.
- **Looks in takes** (`js/fxvar.js`): `?v_shackle=1..3` (Irons, Wound, Staked) and `?v_timeBubble=1..2` (Dial,
  Glass); take 1 is in the game.
- **Art**: stand-ins by recolour in `art/heroes/standin/` (`tools/standins.mjs`); the list and the one line to change
  when the real files land: `docs/ART-NEEDED.md`.
- **Sounds**: nothing new. Every ability gets the game's ability cue from `kits.js`; shots, walls, blasts and statuses
  are heard by `sfx.js`'s watcher as they are for every hero. Shackled has no sound of its own yet.
- **Tools**: `tools/hero-clips.mjs` (the clips, through `tools/clip.mjs`), `tools/test/hero-vs.mjs` (one hero against
  others of its role, same parties and seeds), `tools/standins.mjs`. `tools/heroes-doc.mjs` writes the six into
  `docs/HEROES.md` too.

## Round 15, lane E (2026-11-22): art round 12 wired in, the eight lifted statuses, clips that spend points, bosses at their levels
### 1. Art round 12's summons, props and weapon hands (design/class-round12/notes.md, section C)
- **How**: each code-drawn kind has its `art` and `headR` (js/heroes2.js); its `LOOK2` drawing is gone (fx2.js) and
  what it also did is kept in a new table, `ART2.<kind>` (looks2.js says how, fx2.js fills it, render.js
  `drawPartsUnit` runs it): under it, in the body's frame, its parts' pose, how solid, over it in its SVG units, after.
  The demon form is art on the def Awaken swaps in (kits2.js `summonImp`; its picture is got ready with the Warlock's,
  heroes2.js `forms`); the imp only changed its art path.
- **Kept from the code drawings** (the notes' table, every row): the bale's straw rolling with `u.roll` (straw lines in
  its own two colours run over its body between the twine bands) and its flames when burning; the totem's rise out of
  the floor and its crack; the spirits see-through (`spiritA`) with their light-blue glow, the bear's rocking walk,
  the eagle lifted by `u.hop` with its wings beating (drawn narrower and wider across), the beaver's turn when it
  shoots (`u.spin`); the cauldron's fire and bubbles; the hive's three bees; the crate's gold pulse; the barricade's
  crack and its spiked file when `u.spikes`; the pavise's crack; the bomb swelling faster and its spark's glow creeping
  down the fuse; the torcher's jet; the tesla's glow at the ball; the mortar's kick back (its `#top` slides back);
  the medbay's green pulse; the med drone's wobble and spinning rotors (two blades over its rotor discs); the wind-up's
  key turning (its `#back` squeezed across: parts.js `place` takes `sx`) and a waddle as it steps; the demon's glow
  and embers. The party's summons' pictures are asked for when a room starts (render.js `warmArt`), so a totem's
  rise isn't spent while its picture renders.
- **Lost, said plainly**: the spirit bear's paw swing (the picture has no paw of its own: the rig's lunge on each blow
  stands in); the bomb's fuse getting shorter (the picture's fuse is fixed: only its glow creeps down); the wind-up's
  stepping feet (the waddle stands in). Gained from the rig, as every unit with art has: the white flash and the
  squash when hit.
- **Facing**: the standing things (totem, cauldron, hive, tesla) and the ones the code never turned (crate, medbay,
  med drone, the bomb) are drawn as their file is, foot down the screen (`def.upright`, also with the view turned).
  The pavise and the barricade turn to their facing, as the code's did (the notes list the pavise as standing, but
  the code turned it to face the enemy, and a pavise only works facing them). The torcher and the mortar turn their
  top over a deck that stays where it was set down (`turret: true`; render sets `u.baseA` on first sight).
- **Colours**: the props keep their own colours (`def.ownLook`): the code drawings were never turned our summons'
  blue-grey. The imp keeps the blue-grey, as the placeholder had ("only the art path changes"); one word
  (`ownLook: true` on `warlockImp`) gives it its own purple and pink.
- **Warhelm**: `#arm-l-hammer` rides his left fist and hides while the hammer circles or flies (`u.kit.hammerOut`);
  his fist stays. Storm Born's fists now take turns (`style.dual`): the split was made "so the fists can alternate",
  the designer's own words for Storm Born ("punches with his fist alternating"); a pose change only, no sim change.
- **Bearskin**: `#arm-r-club` hides while he claws (`u.kit.clawsT`); the paw on his fist claws.
- **Trapper**: the jaw trap stays on his hip while traps are out (the notes said it "could be hidden": not asked).
- **The Engineer's mortar is the kind `snowMortar`**: `mortar` was also the Foundry's enemy, and units.js
  `Object.assign(DEFS, ENEMIES)` put the enemy in its place, so Tinker's "snowball mortar" has been a Foundry mortar
  firing shells, and the first time an Engineer built one the code drawing was hung on the Foundry's shared def (every
  Foundry mortar drawn as the Engineer's tower after that). Plainly a bug, and the art couldn't be wired without it:
  renamed (heroes2.js, kits2.js, fx2.js). The Engineer's mortar now lobs the snowballs its words promise.
- **Weak, said plainly** (as they read in the game, `clips/r15/wire/`): the med drone is a pale dot with a green speck
  (its rotor blades barely show at game size); the medbay is a pale flower on the deck with a small green cross (the
  code's big green cross read more plainly); the pavise reads as a painted shield on a prop; the demon form is dark,
  but its wings, red face and sword read on the floors seen. None reads worse than its code drawing in a way that
  loses what it is, so all are wired.
- **Evidence**: `tools/wire-shots.mjs` (the renderer bench's showcase through `tools/labshot.mjs`, which got `--eval`,
  `--probe` and a second wait so a picture first asked for mid-step is drawn): `clips/r15/wire/<name>-before.png` and
  `-after.png` at the game's default zoom, cropped round the hero and the thing; `full/` has the whole frames.
- `sw.js` unchanged (its list already held every file: `build-sw.py 0.21.0` gives the same file).

### 2. The newer heroes' eight effects lifted into the statuses
- Whirled, Spun, Dirty, Targeted, Tracked, Trapped, Warded, Weakened: statuses.js rows (`WHIRLED` ... `WEAKENED`,
  `HERO_STATUS`), icons, Book cards with previews, HUD rings, rules in docs/STATUSES.md ("Round 15 (lane E)").
- **Whirled's and Spun's values stay in `u.k2s`**, not `u.st`: everything that resets `u.st` (cleanses, going down,
  revives) and Nullify II's "anything building on a friend" check would otherwise have reached them.
- **Shared rules kept apart (today's behaviour)**: cleanses don't take them off; the designed bosses' default "nothing
  builds on us" (boss-kit.js) is not extended to them; boss limits stay as they were (only `def.boss`); a Mob's or a
  chain's body takes them itself; stats don't count them. **Resistances**: `def.res.<id>` is read now (`resTo`); no
  kind has one. **Fixed, plainly a bug**: Nullify II stripped Warded's border but left its shield on (kits3.js).
- **The Book's generic "Weakened"** (a red down arrow, any harmful buff) **is "Hindered" now**: two tiles had one name.
- **Proof of unchanged behaviour**, same seeds before (main 0.21.0) and after, `--v`: `runs.mjs --n 3 --theme all`;
  `--level 30` and `--max` with `griffon,digger,marksman,falconer` and `airMage,pirate,griffon,monk`: identical line
  for line. With the Shade in the party (`trapper,monk,alchemist,shade` at 30 and max, `shade,alchemist,warden,trapper`
  at 30) two runs of the very same code differ: the Shade's shadow clone uses `Math.random()` (kits2.js
  `shadowCloneBrain`, since round 13). Those were compared with `Math.random` seeded the same way in both (a wrapper,
  not in the repo): identical line for line. Not fixed (outside the lane): it makes any batch with the Shade
  unrepeatable.

### 3. tools/clip.mjs spends skill points
- By default every hero's points for its level (START_POINTS + level - 1, less what it has spent) are spent with
  progress.js `autoSpend`, as runs.mjs does: a run's or a convoy's party at `--level`, and in a battle every hero not
  named in `--nodes` (at its save's level). A hero named in `--nodes` keeps exactly those. `--nospend` is the old way.
- `tools/hero-clips.mjs` passes `--nospend`: its battles name the hero's tiers in `--nodes` and its runs force the
  tier at the use, so its clips stay as made. `tools/status-clip.mjs` doesn't use clip.mjs (its battles set each
  hero's nodes with `tierBuild`); unchanged.

### 4. The bosses at the levels the campaign meets them (docs/balance/r15-bosses.txt; nothing retuned)
- **A round 15 bug decides five of the nine**: the Mob's `partOf` (a body's death, blow share and statuses go to its
  lead) also catches the designed bosses' parts (boss-kit.js `part()` sets `partOf`), so breaking a part kills the
  boss: the Great Engine dies at 92% health when a hand breaks (40 of 40 at 55, fights of about 22 s), Cinder 38 of 40
  in about 40 s. Fix proposed (measured on a copy, not made): send to the lead only when it is a Mob's
  (`u.partOf.bodies`), in sim.js kill, hurt's pool, addStatus and step. With it, at the level met: the Engine 7 of 40,
  Cinder 19, the Sand Wurm 6, the Great Ooze 11, the Seraph 30.
- runs.mjs `--campaign` prints the levels each run went in at, and with each boss kill the party's levels then.

### Found and not fixed (outside the lane)
- The boss-part bug above; the Shade's `Math.random()` above.
- `tools/test/progress-check.mjs`: "falling mid-floor loses 20% of the gold" fails, the same on untouched 0.21.0.
- `tools/test/t1.mjs`-`t5.mjs` can't run: they import `playwright` (not installed: tools has `playwright-core`), use
  port 8811, and drive camp buttons the game no longer has (`#enterBtn`, `#toCamp`, `GAME.save.depth`). Run through a
  stand-in on port 8975 they stop at those buttons, as they would on any recent build.
- Batches with `trapper,monk,alchemist,shade` and `shade,alchemist,warden,trapper` get stuck now and then (a room that
  never ends), the same before and after this lane.

## Round 15, the lead after lane E (2026-11-22): 0.21.1
- **Bug fixed, live since 0.21.0: breaking a boss part killed the boss.** The Mob's code read `u.partOf` as "a body of
  the Mob", but boss parts (boss-kit.js part()) carry `partOf = core` too: a broken hand ended the Great Engine at 92%,
  and parts' blows, statuses and clocks went to the core. Every Mob read now asks `mobLead(u)` (js/mob.js: the lead only
  when it has `bodies`); battle.js, inspect.js and render.js ask the same. Found by lane E's boss benches.
- **Two bosses eased to about even** at the level the fixed campaign meets them (docs/balance/r15-bosses.txt): the Great
  Engine's health 680 -> 580 (lane E's proposal; 20 of 40 at level 58, was 7-10); the Sand Wurm's breach 113 -> 80 and
  its landing 68 -> 54 (lane E proposed -20%, which gave 10 of 40 at 51; one step more gives 20 of 40).
- **Not taken yet, proposals in r15-bosses.txt**: the Elder Ent's health +20% and the Bone King's 1000 -> 1200 (both win
  too often), the Great Ooze's health -6% (13 of 40). Left for a pass with the designer's boss answers in.
- Lane E's own calls are in its entry above (the Engineer's mortar renamed `snowMortar`: a Foundry enemy of the same
  name had been overwriting it; the Book's generic "Weakened" is now "Hindered").

## The designer's tag-system notes (2026-11-22, chat; not built, the rest is coming in Riffle)
- Mute and Deaf are traits, always on. Silenced and Deafened are statuses that wear off.
- Deaf is deaf to everything: a Deaf hero gets nothing from its own side's sound effects either (the Bard's songs,
  rallying shouts), as well as being immune to the enemy's.
- No console port for now. An engine port was discussed (Godot the better fit); not decided.

## Round 16: the balance audit (2026-11-23)
The designer: pin every open idea and move on to balance. Go through every hero, enemy and status for how strong they
are against each other; before any tournament, test every hero in different scenarios (1v1, a foe with charged
attacks, a swarm, a melee + ranged duo, a normal dungeon level, with an ally) for how often each ability fires, with a
full breakdown per ability against the weapon (damage, blocked, healing, kills, statuses applied, status damage, time
under statuses and buffs); the same audit for enemies ("2 rats taking out a wolf"); how much each status changes
outcomes in mirror fights with a status fed in at a fixed rate; and the lasting-state cooldown problem (the farmer's
hay bale, the Thor-like hero: a cooldown runs while its state lasts, so it's ready the moment the state ends; it
should start charging at exit, or count the ability's average length). "I want to see the results of your findings
before you run a tournament or change stats/fix cooldowns."

The lead: measurement only this round. A null-guarded hook (js/stats.js AUDIT.on: hurt, block, heal, down, status,
burst, cast) added on main; four Opus lanes in delve-wt: audit-heroes, audit-foes, audit-statuses, audit-cooldowns,
each writing tools/audit/<lane>/ and docs/audit/<lane>.md. Tournaments (1v1 brackets at several tiers, and 2v2 with a
Paladin on each side so healers and supports count) wait until the designer has read the findings.
Pinned in Riffle Misc ("Pinned: more ideas"): tags on everything, red when evil, unit maker, unlocks and quests,
battle videos, scripted lines in videos, lore, who can find Delve.

Later in round 16 the designer asked for measured values, not only a worth number (statuses lane leads with them), and
a with-or-without test per ability (a fifth lane, audit-worth: docs/audit/worth.md), and asked whether Stagger or
Shock carries Warhelm against bosses (docs/audit/boss-stagger.md: both, Shock a bit more; tier II alone wins 74% of
boss fights, 54% with neither).

Findings, all six areas in docs/audit/, reported in Riffle (topic balance, "Round 16: the balance audit"), with the
calls in "Round 16: calls from the audit". Nothing changed in the game; the lead's picks, all waiting on the designer:
- Fix five bugs first: battle mode ends a fight when a side's last fighter is ethereal (battle.js `fighting()`);
  Barrage replaces Frost Arrow's queued shot (`u.later`); `lob()` zones credit nobody; a Saw-Blade-only side loses at
  once; unit ids never reset, so a seed doesn't replay a fight.
- Cooldown rule (a): the cooldown starts when the state or world effect ends (Storm Born 81% -> 50-57%).
- Poison: Sickened 30% -> 15% (Poison is worth ~3x Burn); Confused: Addled abilities aim at random.
- Enemies: Wolf cost 1.5, Rat 1.3, Gilded Golem's mirror sends back half; the status foes after the Poison call.
- Do-nothing abilities and flat upgrades (Valkyrie's Call, Roll, Supply Crate, Old Tales, Entangle, Cure III worse
  than Cure I) drafted in a deck after the tournament.
- Tournament after the fixes and the cooldown rule: 1v1 at I-III, 2v2 with a Paladin each side, a three-foe group
  bracket (44 abilities need 2+ foes), bosses scaled; health margin breaks ties.

## Round 17: fixes, slimes, enemy prices, playtests (2026-11-24)
The designer (chat): handle the five bugs from the audit. Slimes have too much health and the wolf maybe too little
damage. Slimes hop with a real vertical offset, aren't touched by floor things while in the air, jump further and
faster, and their contact does the damage. Weak abilities can be balanced by when they fire (a dodge roll only when a
blow is about to land). Every enemy priced against the Wildwood's first floor, all in one price range and strength;
dungeons, floors and rooms then scale their stats. The first room could hold a major: not a gradual introduction.
"Might" remove trinkets from elites and majors later (not now). Play the game from zero with different strategies and
report the progression (levels, gear, seats, how hard each room and boss is).
The lead: four Opus lanes in delve-wt: fixes16 (five bugs + when abilities fire; no number or cooldown changes),
slimes16 (hops, airborne, contact damage), foes16 (one worth-per-cost yardstick at Wildwood floor 1, every kind its
own cost, RANK_MULT re-set to keep each dungeon's overall difficulty, elites x3 and majors x7 of a kind's cost taken
from the room budget, no majors on the Wildwood's first floor), play16 (fresh-save campaigns with several strategies,
measurement only, on the game as it is now). Cooldown rule, Poison, Confused and the tournament still wait on the
round 16 calls deck.
Round 17 landed (0.21.3 to 0.22.0, 2026-11-24): the five bugs fixed (docs/audit/fixes16.md), abilities fire in their
situation through js/threat.js (no number changes; Roll and Dash are checked every step while ready), Cure III bug
fixed; slimes hop with height, skip floor effects while up, hit by landing (docs/slimes16.md; lead's calls: lobs and
passing gas miss them mid-hop, heroes' leaps aren't airborne, Ice Slime chills on touch); every enemy priced on one
yardstick at Wildwood floor 1 (js/prices.js, docs/audit/foes16.md), RANK_MULT re-set to [0.75, 2.15, 3.82, 3.96, 4.03,
5.22, 5.6, 6.5, 7] keeping each dungeon's difficulty, R12_MULT keeps the old numbers for bosses, hazards and XP;
elites cost x3 and majors x7 from the room budget, none on the Wildwood's first rooms, no majors on its first floor;
Gilded Golem's mirror sends back half; the endless Scorch loop fixed. Playtests (docs/audit/play16.md, on 0.21.2): a
lone hero reaches all tier IIIs in the Wildwood, the Alpha is won 98% at first try, the Ent is a wall, foes climb
45-56% within a run. Open in Riffle (topic balance): tier III gates, Wildwood bosses, gentler first run, solo
viability, floor step, enemy statuses growing with depth, Valkyrie's Call, three slime calls; plus the round 16 calls.

## Round 17, lane foes17 (2026-11-24): trolls get their boulders; chains follow the leader
The designer: "look into the troll shaped enemies not being able to get their boulders"; the yeti's snowball "is its own
entity. Should not move like it's nothing"; chains: "Follow the leader segments, each with its own hit box"; the sand
serpent: "each segment the same size. Add a tail segment that has it taper off. Show with and without each segment
having its own outline. ... chained back to front. Not stacked near the head. Is always laying down. Moving like the
centipedes from florr.io ... in bursts and in a slither motion". Everything measured: docs/foes17.md.
- **Trolls** (troll, rock troll; foes9.js boulderBrain): its own boulder was in the way of every path it asked for
  (path.js pathClear now takes a skip; sim.js goalVec skips a troll's own boulder), it steered off its own loose
  boulder, the round-14 jam rule stood it bare-handed 6 s beside its boulder every time a hero leaned on the boulder,
  a boulder out of its reach was tried again for good, and the elite's recall rolled it through the troll. Now: reach
  26 past touching; a recalled boulder is caught; a jam with a hero at the boulder or a line to its mark is just its
  throw (no rest; 4 s rest only with no line); **a boulder it can't get to (no nearer by 20 in 3 s): it tears a new
  one out of the floor (1.1 s) and the old one crumbles** (lead's call: the yeti's own rule for a ball it can't use).
  Dungeon runs, back in its hands within 6 s of letting go: Warren 82% -> 94%, Crypt 69% -> 97%, Foundry 79% -> 96%.
- **The yeti** (foes10.js): it pushes the ball the nearest way it can (its body fits behind, room ahead), so a ball on
  a wall goes along or off it; with no way (a corner, a pocket) it hauls the ball out backwards, hands on its front;
  it walks round its ball, not into it; a ball it gets nowhere with for 9 s it leaves to melt and packs another.
  Staged wall / corner (the ball pushed 50 off where it lay within 15 s): 0/20 -> 20/20 (8 s, 11.5 s); in real
  rooms about even (80% back within 6 s before and after: the haul is slow on purpose).
- **Chains** (families.js; the sand serpent and the chain crawler; the Sand Wurm keeps its own body): a trail laid by
  distance, each link a fixed distance along it (gap = a link's length: serpent 26 -> 52, crawler 28 -> 38; bodies
  longer: 156 -> 357, 224 -> 337); equal links and a tapering tail link (smaller hit circle); a knock back into its body
  or a too-sharp corner lays the body as a chain (each link its own gap); turns no tighter than 0.8 gap; bursts (a surge
  to 2.2x its pace, a glide at 0.7x; serpent 1.1 s beat, crawler 0.9 s) and a slither (serpent +-0.5 rad, crawler
  +-0.22) tied to the ground; no lunge back through its own body; flat (def.flat: no step bounce or breathing; the
  serpent's strike no longer lifts its head). Spacing kept at 0.87-1.08 of a link in every test (before: down to 0.10
  on a knock, links piled 1-2 s a run).
- **Open, for the designer**: one body or each link outlined (`?chainlines=own`, clips both ways); the longer bodies;
  the troll tearing up a new boulder; the head's two diamond shapes are in its SVG (not touched).

## Round 18 (2026-11-24): tags, boulders, snakes, the Water Mage

The designer, in chat (while still reading round 17's report):
- "Work on the tag system. For example constructs (stationary, built) can be tagged construct, then there could be a separate healing ability that only affects constructs. Think the engineer hitting its turrets with their wrenches. Can heal its constructs but not his allies. Or any fire tagged entity taking damage when wet or in water. Or the silence stopping mouth abilities. Add the obvious ones. Then anything else you could imagine being good, you can suggest. Also add to riffle."
- "Also look into the troll shaped enemies not being able to get their boulders."
- "And segmented snake enemy movement being right." (Riffle, earlier: follow-the-leader segments each with its own hit box; equal segments, a tapering tail, chained back to front not stacked near the head, always lying down, moving in bursts with a slither like florr.io's centipedes.)
- New hero, the Water Mage: Bubble Shields (block magic, not physical; popped, they wet the one inside and knock those near back); Dome (large, wets every enemy in it, nothing enters or leaves, deflects projectiles, slowly heals allies); main attack a beam to the nearest target or a hurt ally, 2 s on, 1.5 s recharge, wets slowly, on allies heals and washes off what Wet would without wetting; Water Cannon (a large water laser healing allies, hurting and wetting enemies). Trait: hurt while on water, splashes 3 projectiles back at the attacker (as the lizards do).
- Credits: the weekly limit resets tonight; no swarm of top-effort agents.

Lanes (Opus, worktrees in delve-wt): tags17 (tag registry, construct repair by the Engineer's wrench, fire hurt by water, Silenced stops mouth abilities, the obvious tags, a suggestions list for Riffle), foes17 (troll boulder fetching, chain movement), water17 (the Water Mage; its bubble's magic check is wired to the tag lane's isMagicHit at merge).

Round 18, more rulings (chat):
- Valkyrie's Call: "Battle mode can have downed allies that can only be revived with abilities. (Corpses can be used for necromancy)". So battle mode gets a downed state; only reviving abilities bring them back; corpses feed necromancy. Queued for the next free lane (after tags17/foes17 merge: it touches battle.js and death).
- Slime calls: "Gas can hit slimes ... aoe slams shouldn't hit them (like from hammer weapons). Explosions can hit them." Leaps: "The winged tank or Valkyries saving jumps make them airborne not hovering. Slime just goes to the hovering layer for a bit. A witch on her broom also goes to the flying layer." So height layers: floor, hovering, airborne/flying, with hit kinds deciding reach. Given to tags17.
- "Fire tagged enemies that get set on fire don't take damage, instead getting a rage like boost." Given to tags17.
- "Also think about the physical damage types, sharp vs blunt damage." Given to tags17 (hit kinds; obvious interactions built, the rest suggested).
- "Get an agent on all enemies resistance and immunities and see if they make sense." Lane res18: an audit that proposes (no game code), on top of the tag system; its calls go to Riffle.
- res18 landed (docs/audit/res18.md, 165 kinds): 7 plain bugs (the undead name test catches the Orc Warboss and misses the Bone King, Grave Warden, Mummy, Icicle Wraith; chains build statuses once per segment; four Book gaps) to be fixed after tags17 merges; rules by tag proposed; 8 calls sent to Riffle (deck r18-resistances).

## Round 18, lane tags17 (2026-11-24): the tag system
The designer: construct-only healing (the Engineer's wrench on her turrets, not her allies), fire things hurt when wet
or in water, silence stopping mouth abilities, "add the obvious ones", suggest the rest. During the lane: fire things
set on fire get a rage-like boost instead of damage; sharp vs blunt; magic its own damage type, apart from the
elements it carries; height layers (a hopping slime hovers; the Griffon's and Valkyrie's leaps and the Witch's broom
fly). Everything in docs/tags17.md; code js/tags.js; checks tools/tags17/check.mjs.
- One registry, js/tags.js: unit kinds (from honest def fields plus explicit lists), abilities (mouth, sound, magic;
  the heroes' existing `tags` string left alone), enemy moves by their due() key, hits (hitKinds: type sharp | blunt |
  magic, elements, delivery). Shown in the pause panel.
- Built: the Engineer's wrench repair (12% of a construct's health a whack, with no foe within 90); constructs take no
  bleed or poison; Doused fire things ((1.5 + 0.06 x wet)/s, in water at least 60 wet, bosses half); water puts out
  half the burning; Kindled fire things (up to +30% dealt and attack speed, +15% move, Flare at full; bosses half;
  only the other side's fire); Silenced = mouth only (rule change); the Warden's Nullify keeps its full lock as
  Nullified (a mouth-only silence would stop 5% of what it stops); the undead tag for the Cleric's holy bonus (now
  reaches the Bone King, Grave Warden, mummies, Icicle Wraith); layers floor / hovering / flying (slams miss hovering,
  gas and explosions reach it; only shots reach flying); type resistances as a mechanism, none set.
- Merged tags17 and water17 (0.23.0). At merge: the Water Mage's bubble asks tags.js isMagicHit, so magic is its own hit type and a fire-carrying blade (sharp + fire) passes the bubble (its check updated to match). Fixed a crash on main found by water17: Encore / Old Tales / Supply Crate asked each other's scores for ever in a party with two of the Bard, Grandpa Sickle, the Quartermaster (wantedNow now looks one level deep).

Round 18, free rein (chat, 2026-11-24 ~20:00 the designer's time; the PC's clock is an hour behind theirs):
- "If I don't get back to you by like 12 my time I just want you to work. Find something to do. Free to use fable how u see fit." Ideas they listed: cleanup / unify systems; audit for repetitiveness; more, better art with Fable; more effects and interactions; synergy ("I do like the idea of synergy so see where you can make that the case"); smarter brains; weapon slash looks that match the attack animation ("spears slash is centered when the spear is usually off to 1 side"); more interesting enemy shapes (Binding of Isaac variety: flies flying in formations); a clockwork boss built into the level ("they are the room").
- Now: "I don't like how dash slash abilities work currently in general. Everyone from the wolf to hero's abilities. Make a few completely new variations of it." Lane dash18 (Fable, high: the current dashes were turned down).
- Now: the Book's previews: "Many abilities aren't shown at all, aren't in the right scenario to show themselves off, don't change between tiers when sometimes they should, the dummies don't attack like how an enemy would, I don't want the hero's to just take invisible damage." Lane preview18 (Opus).
- Merged foes17 (0.23.1): trolls fetch their boulders (path checks skip their own boulder, a lean-on jam counts as a throw, an unreachable boulder crumbles and a new one is torn from the floor: a call), the yeti hauls its snowball off walls and out of corners, the sand serpent and chain crawler follow the leader with equal links, a tapering tail, bursts and a slither (docs/foes17.md; `?chainlines=own` draws each link outlined). Audit fixes: the undead tag (tags17) already fixed the name test; a chain now takes a status once a frame per source, not once per segment (x4.6-5.8 -> x1.6, the head plus one link's share).

## Round 18, lane downed18 (2026-11-24): downed heroes in battle mode
The designer, on Valkyrie's Call never firing in battle mode: "Battle mode can have downed allies that can only be
revived with abilities. (Corpses can be used for necromancy)". The lead's calls, all easy to change (js/battle.js top):
- **Who goes down.** In a battle a picked hero (anything with a kit), on either side, goes down at 0 as in a dungeon
  (sim.js killNow: the same state, grey and limp, out of the fight, not a target, no statuses). Monsters, elites,
  majors, bosses, summons, constructs and the Mob's other bodies just die and leave bodies, as before.
- **Only abilities bring them back**: Valkyrie's Call (any tier; once a fight, as it is once a room) and the
  Clockmaker's Rewind III (a friend who fell in the last few seconds; once a fight). No standing over them (the Raiser
  and Light of Valhalla revive speeds don't apply in a battle), no getting up when it ends. The cheat-death hooks
  (Phoenix Feather, Old Bones, Spare Second, Back From the Wild) still keep a hero from going down, as before.
- **Bleeding out**: nobody can finish a downed hero, but after 15 s (BLEED_T) unrevived it dies where it lies and leaves
  its body. A ring in its side's colour runs down round it, pulsing over the last 4 s.
- **Losing**: a side with nobody up (everyone downed or dead) has lost at once; the downed count for nothing in the
  health-left tie-break.
- **Bodies**: whatever dies leaves a body as before (that already held in battle mode). A downed hero is not a body: no
  Necromancer can raise it while it might still be revived; once it bleeds out, the Necromancer's Raise Dead (either
  side) can. The Seraph's and the Radiant's raise stays as it was: only their own host's kinds, so never a hero.
- **Wraith Veil** in a battle: the ghost rises and fights on while its hero lies downed (it used to vanish at once, the
  hero being dead), on either side.
- **Result card**: a row says how many lie downed at the end ("1/2 left · 1 down"), "downed once, back up once",
  "1 revive" for the one who revived; under each side, who brought whom back and when. The strip under the fight
  shows a downed stack's chip faint brown-grey rather than gone.
- **Fixed on the way** (sim.js hurt): a blow whose own burn scorched its target to 0 brought it down twice (two
  'heroDown's, two Wraith Veil ghosts, a kill counted twice); now once.
Measured (tools/downed18/measure.mjs, tier III heroes, 8 seeds a setup): Valkyrie's Call casts in hero-vs-hero fights
0 -> 1.38 a fight (22 of 22 casts brought someone back; 24% of all downs revived, 40% bled out); with a party against
majors 0 -> 0.03 (heroes rarely go down there, and mostly it's the Valkyrie herself); Rewind III brought 6 back in 24
fights; every fight ended, 0 problems; the hero Necromancer raises 1.7 bodies a fight, the Seraph 1.1.
tools/battles.mjs: 528 battles, 0 problems, 9 -> 10 out of time (lone kiters, new dice), blue 249 -> 246, red 274 ->
277, draws 5 (after merging main: 8 out of time, blue 248, red 276, draws 4). tools/preview-check.mjs: threw 0, never
fired 0, not offered 0. Clips: docs/clips/downed18/.
- 0.24.1, the audit's Book fixes: the Book's resistance chips now show what really lands (a shell's or hook's immunities, the bosses' charm rule, tag rules), so bosses show Charm immunity and constructs their bleed/poison immunity; the Golden Skeleton's and Dust Devil's lists name all fifteen statuses; the Elder Ent's page says it can't be stunned, rooted, frozen, knocked out or put to sleep.
- 0.24.2: foes17b, a knock back slides a chain's whole body as one piece (it piled the links up on the head); clips re-staged.
- 0.25.0: preview18, the Book's ability previews are small real fights (js/preview-scenes.js: 22 scene recipes, real enemies with their own brains, no damage from nothing, the hero's own brain casts, scenes built for tier III). Wrong-scenario 35 -> 0, invisible damage 49 kinds -> 0, tiers alike 57 -> 18 (number-only tiers). docs/preview18.md. Still on straw dummies: the monster pages' previews.

## Round 18, lane dash18 (2026-11-24): the dashes

The designer: "I don't like how dash slash abilities work currently in general. Everyone from the wolf to hero's
abilities. Make a few completely new variations of it." Everything is in docs/dash18.md (the survey, the six, who uses
which, the numbers); code js/dashes.js, looks js/fx-dash.js; checks tools/dash18/ (smoke.mjs, threat-check.mjs).
- Six variations in one module any unit can use: draw cut, blink chain, hook, feint, drag and fling, pounce. Each has a
  tell (the body settles; anything not a hero shows its path on the floor, and threat.js sees it coming), a posed body, a
  weapon that is tracked (the hit is what the blade or body really passed through; the slash drawn is the path the
  blade's point took), and a follow-through. A dash is still a 'dash' act, so what stops or shortens dashes still does.
- Re-assigned: Iaido, Spear Lunge, Spear of the Sky, Bayonet (draw cut); Shadow Walk (blink chain); Backstab, the
  Werewolf's man-form Pounce, Sacrifice (hook); Twinfang's Dash, Crescent Cut (feint); Charge, Shield Rush, Thunder Blow,
  Shield Bash (drag and fling); the Werewolf's wolf Pounce, Bear Claws (pounce). Enemies: every rush() names its style;
  a small foe's `ability: 'dash'` names one on its def (def.dash) and its cut is a part of its own blow.
- Lane calls (say if any is wrong): an enemy's pounce watches its mark while it crouches and picks its spot as it leaves
  the floor; a hero's hook and pounce follow their mark; enemies are not untouchable mid-dash, heroes are where the old
  move was; Shadow Walk's cut is lighter (the chain finds three marks); Iaido III's cut back lands at 0.3 of the first
  cut (measured, the old cut back hit nothing, so III was worth what II was; it is now worth about a quarter more); Twinfang's
  Dash in nicks for half a stab; Spear of the Sky is 1.0x (it now hits what the point passes).
- Left alone on purpose: the bosses' charges (their own tells, crashes and dazes), the boar and the Gaper (their own
  endings), chain heads (crawler, sand serpent: the plain straight run, their bodies follow the head's path), flights
  and rescues (Leap, Swoop, Sky Dive, Challenge, Burrow), Roll, the Ninja's Substitution.
- 0.26.0: dash18 merged (six dash moves in js/dashes.js: draw cut, blink chain, hook, feint, drag and fling, pounce; every dash re-assigned; docs/dash18.md). Film check: none broken; to look at in the weapon-slash pass: the feint's crescent sweeps wide of the dagger, the bone spear's delayed wounds don't show, faint feint/hook copies, the Shade ends as a blob under a foe.

## Round 18, lane preview18b (2026-11-24): the monster pages and the statuses in the Book
The rest of the designer's note on the Book's previews ("the dummies don't attack like how an enemy would, I don't want
the heroes to just take invisible damage"): lane preview18 had done the heroes' abilities. The lane's calls (all in
js/preview-scenes.js, easy to change; docs/preview18b.md has the audit, every number and what's still weak):
- **A monster's moves are shown against real heroes** (FOE_SCENES: a Paladin and an Archer for most, three round it for
  a quake, standing their ground for shells and bombs, backed against the edge for a charge, four in a boss's hall),
  running their own brains with their abilities held, hitting softly and kept up. No straw targets, no pokes from
  nowhere, no health set lower (a move that waits for it to be hurt starts it hurt), no target moved up to it; its
  death move comes from a hero's blow in view.
- **Every status comes from a fighter in view** (STATUS_SCENE): a build-up rides on a fitting hero's own blows (a third
  a blow, bursting on the third), a timed state comes from the ability that puts it on in a run (Shield Bash II for
  stunned, the Dame's Challenge for taunted, the Jester's Mock for warded...), a state on a hero is put on by a friend.
- **Silenced has a preview**: a major choir sprite sings, the Cleric's Smite staggers it quiet (its own rule), its volley
  of shots still goes while its song waits, then it sings again.
- Measured (tools/preview18b/foe-audit.mjs, the same ruler before and after): monster previews on straw 975 -> 0, blows
  or health lost with nothing behind them 720 previews (3205 blows) -> 0, the stage helping it 366 -> 0, wrong scenario
  27 -> 7, late (not within 2.5 s) 75 -> 24; statuses on straw 41 -> 0, from nothing seen 41 -> 0, late 26 -> 0, no
  preview 1 -> 0. tools/preview-check.mjs reports the monster moves and the statuses too; threw / never fired / not
  offered 0 / 0 / 0. tools/battles.mjs: 528 battles, 0 problems (after merging main). Clips: docs/clips/preview18b/.
- Found on the way, not changed (the heroes' side): measured from the same unit ids every time, 35 hero abilities play
  the very same loop at two tiers and 15 more differ only in where things went (`preview-check --steady`); the ids
  had been making those loops differ.
- 0.26.1: preview18b, monster pages and status previews play against real heroes (straw dummies 1016 -> 0, unseen blows 3205 -> 0), Silenced has a preview; unit ids steady per loop. Open: 7 monster previews hit nobody, 24 late; with steady ids 35 hero abilities play the same loop at two tiers; Rogue Wave and Mock show 2 unseen blows after the dash merge; trinket/potion previews still on dummies. docs/preview18b.md.

Round 19 (2026-11-25, free rein from midnight the designer's time): the designer is answering the 0.19 heroes deck (v19-heroes) and the 0.21 one tonight; notes so far in docs/riffle-log/2026-11-25-v19-v21-partial.txt. Those notes go first, ahead of my own list. Lanes (Opus; Fable is at 92% until 02:00 PC): sys19 (shared rules from the notes: one shadow system, thrown things land on centre, airborne drawn above and not colliding with the floor, thrown weapons look like held ones, free hands don't float, the taunted V mark, previews don't pin, pronouns), melee19 (Old Guard, Dame, Griffon, Bulwark, Warhelm, Bearskin, Haymaker), rogue19 (Bandit with a Disarmed state, Shade incl. a new Shadow Walk with the blink chain kept spare, Monk, Cultist), caster19 (Digger, Grandpa, Alchemist, Shaman incl. bear and salmon sketches for approval, Witch). Queued: the Warlock's four-form redesign (Fable after the reset), the heroes still owed, the Mob's notes.

## Round 19, lane outline19 (2026-11-25): one outline ("check that outline thickness is consistent everywhere")
- **OUTLINE 2.4 room units for everything** (js/util.js): the median of the old spread and what code drawings used.
  It was 1.2 (bees, wasps, slimelets) to 6 (the Gilded Seraph) on SVG figures, because the parts' ink was grown by 6
  SVG units and so scaled with the sprite; props 1.4-4.1 px with their size; code-drawn bosses 3.6.
- **Drawn by the renderer, not built into the art**: parts.js grows each part's ink by OUTLINE for the size the figure
  is drawn at (getRig's sizeU; an elite's bigness doesn't thicken it), over body + hands + weapon as one; props are
  outlined by sprites.js getProp (their #sprite only, never a #light or the oil); rats and mice by their size; boss-draw
  OL = OUTLINE; the camp one CAMP_LINE (OUTLINE at the heroes' camp scale). Pictures in pages get the old filter back at
  load (sprites.js uiArt), so portraits look as before.
- **Stripped** (tools/outline19/strip-outlines.mjs, re-runnable): the #outline filter and data-line from 252 art files;
  rock-3's stones marked data-ink="own" (each outlined on its own). Interior lines kept.
- Frame cost unchanged (tools/outline19/perf.mjs). Open, for the designer: big bosses read lighter at a hero's line.
  Details, numbers and sheets: docs/outline19.md, docs/clips/outline19/.

## Round 19, lane sys19 (2026-11-25): the shared rules in the designer's 0.19 notes
- **One shadow system** (js/height.js castShadow / projZ; render.js drawShadows). Every shadow is a disc in the units'
  merged shadow layer (same colour, softness, strength), laid before pillars and pickups. Into it now: pillars, crates,
  the chest and pedestal (their own softer shadow gone); every lob (kits2 lob: bread, flasks, bombs, cauldron, totem,
  hive... drew a second shadow and was lifted twice: fx.js lifts once, fx2 lobUp is a no-op); and every code-drawn thing
  in the air: Storm Born's hammer, the frog, the broom, the falcon, the flock (a shadow per bird), the anchor, Javelin
  Rain, the cannonball, the ram, the sheep, Ill Omen, Rain Dance's cloud, Hurl, the Cinder's falling fireball. A thing
  that stands (def.upright) casts at its foot when it has one (the totem: FOOT table in render.js, def.foot). A hidden
  unit (frog, flock, smoke) casts none of its own. Left alone: ground bodies that are part of a thing's look (burrow
  mounds, the wurm's sand heap and holes), Levitate's dashed ring.
- **Lobs land on the middle** (kits2 lob): it flies from the thrower's edge only the rest of the way (it went the full
  distance from the edge: a body's width past); a lob at a unit (opts.at, or a unit standing exactly on x, y) follows it
  (sim.js p.lobTo, at most twice the throw's speed) and lands on its middle; land(x, y) gets where it came down. Lead's
  call: bombs and the cauldron thrown at an enemy follow it too.
- **The air over the floor** (height.js airTier, bodiesMeet): drawn floor, then hovering, then flying (u.hop >= 10, >= 34
  high, flyT, a slime's hop, tag `hover` (the imps: new tag, layerOf hovering, so slams miss them), tag flier kinds that
  aren't walking heroes); bodies on different heights never push or block (anything that leapt, was tossed, pounces,
  hops, swoops; the imps). Always-flying kinds (bats, spirits) still touch floor bodies (their hit layer is the floor,
  round 17): a call for the designer.
- **Thrown weapons as held** (render.js drawHeldWeapon): the Stormhammer, Skull Splitter's flight and its hammer lying
  where it fell, Storm Born's circling hammer draw the hero's own weapon part. The Griffon's art split like Warhelm's
  (arm-l-hammer + arm-l fist); his fist now stays while the hammer flies.
- **Free hands** (parts.js): an arm part that is only a fist, drawn over the body in the file, is a free hand when the
  other holds the weapon (no shield, bow or second weapon): drawn under the body and rested back 18 at its side (most
  heroes' off hand). Old Guard's two-handed greatsword turns about the hands on the grip (oldguard.svg pivot), not his
  right shoulder; other two-handed arts (Granny, Haymaker, Digger, Samurai) left as they are.
- **Taunted** (sim.js taunt): one way in for every taunt an ability or trinket puts on (Hold the Line, Challenge, Showboat,
  the Warden's chains, the trinket, the status preview), each wearing Hold the Line's red V while held, raised above the
  health bar (it was hidden under it). Challenge's "!" gone. A tank's blows drawing attention (sim.js hurt) get no mark.
- **No pinning** (js/leash.js): the Book's previews (hero abilities, traits, monster pages, statuses, trinkets) and the
  bench (lab.js m=show) no longer put units back each frame; a unit kept is held by its walking (moveMul) and walked back
  only once far off and nothing moves it. A shoved, flung, pulled or knocked unit stays where it went.
- **Pronouns**: the Alchemist is they/them in its texts (heroes2.js, code notes); the others match the designer's use.
- Checks: battles 528, 0 problems, 10 out of time; preview-check threw / never fired / not offered 0 / 0 / 0 (monster
  previews late 24 -> 30, wrong scenario 7 -> 8: borderline timings both ways). Clips docs/clips/sys19/ (-before beside).
- Round 19, chat: "Also check that outline thickness is consistent everywhere. Outlines shouldn't if possible be built into the sprites." Lane outline19: audit every outline (baked vs drawn, on-screen thickness), one renderer-drawn outline at one constant thickness over the whole assembled figure (the old ruling: outline added afterwards, like a shader), a re-runnable script strips baked outer strokes from the SVGs, frame cost measured.

## Round 19, lane melee19 (2026-11-25): the knights' and brutes' notes (Old Guard, Dame, Griffon, Bulwark, Warhelm, Bearskin, Haymaker)
The designer's notes on 0.19's heroes (docs/riffle-log/2026-11-25-v19-v21-partial.txt). The looks are in js/fx-melee.js
(new: it fills fx2.js's tables, as fx-dash.js does); the weapon poses an ability holds are kits2.js meleePose (u._force).
Clips (not in git): docs/clips/melee19/before (as it was), w2-w4 (after); tools/melee19/clips.mjs records them.
- **The warhammer slam** (Griffon, Warhelm: "Same slam as griffon"): a 0.2 s wind-up (def.windup: the hammer raised back,
  parts.js style.slamPose), driven down further out in front (def.aoeAt 0.9 / 0.85 of his reach, was 0.55), a round crater
  with a pale lip, a white flash, soft dust rolling out to the blow's real reach, a few chips; no cracks. The pinned "What is
  that?" (0.48 s) was the slam's own grey hammer head drawn falling onto the spot: gone (the hammer in his hand comes down).
- **Dame**: her cut sweeps in across her (style.lefty: the left arm swings in, the arc follows; it was a backhand outward).
  Challenge III hastes her as she goes in (4 s, 30%).
- **Griffon**: Swoop and Wing Guard wings are the helm's wing shape and colours, drawn over him, about 40% smaller than the
  old fans; Swoop's beat as he flies, a downdraft of dust and gold feathers at take-off, the landing swirl turns the way he
  spins (bands tapering behind their fronts) with a soft edge at its real reach; he no longer snaps round on landing (he turns
  to the foe at his own pace). Wing Guard's blast is two curved fronts of air and loose feathers. The small thunderclap
  (Stormhammer II, Wing Guard III, Storm Born III) has no yellow zig-zags: a flash, a pale shock to its reach, cloud puffs.
  Whirled's curls run on a circle round the foe with the faint circle shown. (The thrown hammer's look is sys19's.)
- **Bulwark**: the stab is drawn back and driven straight out along the shaft (style.stab, no wave of the arm), and its
  streak runs down the spear off his right side (style.stabX), as does Return Thrust's line; Brace's glint and Return
  Thrust's star sit on the spear's real head (read off the posed sprite).
- **Warhelm**: Skull Splitter lands in the same crater, wider, with forked lightning crackling out to the slam's reach.
- **Bearskin**: Bear Claws keeps the pounce (a light rake on landing, 0.3x), then **he swings**: 3 paw swings (III: 5 harder,
  then the bite), one every 0.27 s, left and right paw in turn, stepping in with each so it stays in reach; the claw marks are
  swept by his paw across his front. Numbers: each swing 0.58x his blow (III 0.66x); was 6 / 12 swipes of 0.42x, many of which missed (no step in). The bite is
  turned flat with him (jaws across his facing, closing along it). Hibernate: he lies curled low and breathes (u.squish), a
  warm glow and big Zs float up off him; III wakes with a roar out of his front and dust blown out all round (no ring). Maul:
  the club hauled up over his head, held a beat, brought straight down; the foe squashed flat; a deep crater; no star of its
  own on the foe (the "weird star" was the 'bonk' look).
- **Haymaker**: the fork turned 20 degrees towards straight ahead and slid in towards his middle (art/heroes/haymaker.svg).
  Hay Bale: he rides on top (he was 0.6 units nearer the viewer than the bale; the bale moving on after him drew it over
  him; now 4, and his hop of 26 was lost in a comment), no straw lines on the bale, one straw dropped on the floor every
  13 units it rolls, lying 1.4 s then fading, and a burst of hay over each one it hits. Toss in three beats: the fork in low
  (0.2 s; the foe is caught and stopped), heaved up and back over his shoulder with the foe on the tines (to 0.46 s), and
  only then thrown.
- **Old Guard**: Parry holds the greatsword itself flat across his front (a pose, not a bar of light), a glint running its
  edge; the catch is a clash, sparks and a short crescent. Rally: a gold war cry bursts out of his front and sides, three
  waves, and gold light washes out to its reach. Haste (every Haste): pale blue copies of the body trail behind as it moves,
  longer speed lines. **Last Stand** (rule change): while he is in the party, whoever is last standing gets it, once a room
  (each friend carries a small hook from him, so it comes when he is the one down): on him as before (10 s, haste 35%, every
  ability ready); on a friend 6 s, haste 25%, its cooldowns halved. (The arm pivot from one shoulder is sys19's.)
- Worth (tools/ability-worth.mjs, 12 parties a hero, same seeds; tools/melee19/worth/): Bear Claws' share of Bearskin's
  damage I 17% -> 17%, III 26% -> 30% (rooms and hero dmg/s within the run-to-run noise). Nothing else's numbers changed;
  Challenge III's haste and Last Stand for friends add a little (Challenge I 0%/II-III share n/a; Old Guard's rooms 8.3 ->
  8.9 at I, 7.1 -> 7.9 at III, inside the noise). The windup on the two warhammers (0.2 s, the blow lands then): Warhelm's
  dmg/s 7.25 -> 7.40 (I), 11.0 -> 10.8 (III); the Griffon's 3.52 -> 3.63 (I), 6.00 -> 4.45 (III, one noisy row: his attack
  share 52% -> 48%).
- **Second pass (the coordinator's frame check of the clips)**. Why the first clips didn't show it: the clips were recording
  the real ability code, but (a) the poses an ability holds (Parry, Toss, Maul) went through u._force and the Maul's club was
  posed about the wrong axis and drawn under the pelt; (b) every struck body went solid white for 0.12 s (the "white puffs"
  hiding heroes and foes); (c) the default cast star (fxkit castFlash) was the Maul's "weird star"; (d) the camera framed the
  fight, not the move; (e) the attack arcs were drawn as a centred crescent, not where the weapon goes. Fixed: **slashes follow
  the weapon** (fxkit tipSlash: style.tip names the weapon's point in the art; the arc is the band that point really sweeps
  between parts.js's wound-back and struck-through poses, from where the body is; a stab is a streak down the line the point
  travels; the slam lands where the hammer head comes down) for the Old Guard, Dame, Griffon, Bulwark, Bearskin, Warhelm and
  Haymaker; a struck body now flashes a pale wash, its picture readable; the Maul hauls the club over his head (drawn over
  him, parts.js pose.over) and squashes the foe flat, with no star and no white pop; Bear Claws' paws swing (kits2 CLAW_KEYS)
  and the claw marks are drawn along the claws' real path; Parry's pose lies the sword across his front; Rally's three waves
  0.28 s apart and a gold band of light out to its reach; Hibernate lies him flat, a warm pool under him, big Zs; the waking
  roar without the dust cloud; the bale shows ahead of him, the hay burst thrown away from him; Bulwark's hit lands on the
  spear's line (o.at); the Stormhammer doesn't burst when caught. Bear Claws re-measured: share 17% (I) / 28% (III).
- Left to sys19 (shared): the taunted V mark, thrown hammers looking like the held ones, airborne drawing and collisions, free
  hands and shoulder pivots, one shadow system.
- Round 19, chat: "Get a fable agent on redoing the sandworm. It's good but has many misc problems." Lane wurm19 (Fable, high): find and list every problem by playing and filming it, then fix, keeping its identity and win rate.
- Round 19, chat, a new boss to test the shape: "An Ik spider. Its head/body is always flying/ in the air. It has 6 legs that keep it up and walk on the ground. Its attacks are stomps and slamming its head into the ground, if it doesn't hit something it is stunned on the ground for a second. Each leg has its own hp and will break when the foot is destroyed. The leg will still show but badly damaged and can't attack, each leg damaged makes the time the head spends on the ground longer and how fast it can move. Before slamming its head it will have a telegraph circle underneath it as it walks for a bit then will pause for a split second and slam. U can add additional abilities. Get fable on it." Lane spider19 (Fable, high); not placed in a dungeon.
- melee19 sent back: its clips didn't show what its report said (Maul, the Dame's swing, Parry, Rally, Hibernate, the hay bale); the stray pink slash arcs to be made to follow the weapon. Its first version sits merged on local main, unpushed, until the fix lands.



## Round 19, lane rogue19 (2026-11-25): the Bandit, the Shade, the Monk, the Cultist
The designer's notes on 0.19 (`docs/riffle-log/2026-11-25-v19-v21-partial.txt`), all of them on these four. Everything is
in docs/rogue19.md (rules, calls, numbers); clips docs/clips/rogue19/.
- New shared rules: **Disarmed** (a status: weapon hidden and its blows and weapon abilities stopped; only what holds a
  weapon; the Dame's Disarm folded in, a beast keeping the old softer blows), **incorporeal** (physical hits pass, magic
  lands, no collision: the Shade's Blackout and clones, the Ghost), **Anti-heal** (heals do half), **Spun** slippery
  turning and a Dazed burst.
- Bandit: Hostage in Stick 'Em Up's slot (the lane's rework), Dirty Trick alternating cuts and a punch that disarms,
  Bolas puts on Trapped (ring and three weights), trait Light Fingers (a chain of three draw cuts, each disarming).
- Shade: daggers at her sides; Blackout follows her and makes her incorporeal; clones move as she does, in that form;
  Shadow Walk is the 4-6 s blinking (the round 18 blink chain kept as shadowWalkChain).
- Monk: three-part Fists combo; Flurry walks in, a late last punch, Weakened at II; Inner Peace blocks blows and shots
  outright (gold plates); Palm Strike a great flat hand in a short cone.
- Cultist: bolt Anti-heal; Blood Pact bleeds the friends too, its own look; Ritual Circle round one nearly dead,
  sacrificed if it stays; Sacrifice a chain through the bleeding, bursting them; Blood Rite takes a dying friend for his
  cooldowns (a hero goes down, as at 0).
- Calls (say if wrong): the Palm Strike note's "low acceleration but high max turn speed" read as Spun, not the Monk's
  own turning; who can be disarmed (tags.js ARMED) decided by each art (what shows a weapon that can be taken out);
  Inner Peace stops physical hits outright (shorter: 2 / 3 s); Blood Rite downs a hero friend (as at 0).
- Round 19, chat: "Get a few opus agents to just make a bunch of art. Terrain, obstacles, walls in dungeons so they match doors and are taller than doors, character, projectile, effects, redo status effects to see if they can come up with better designs that I like, etc. go crazy for the last bit of credits left. Like honestly spawn like 8 agents maybe more." Eight Opus art lanes (art-walls, art-floors, art-props, art-statusfx, art-shots, art-hitfx, art-foeart, art-heroart): options only, in design/r19-art/, each with a Riffle board deck (stack r19art); nothing replaces live art until picked.
## Round 19, lane caster19 (2026-11-25): the Digger, Grandpa Sickle, the Alchemist, the Shaman, the Witch
Every note on these five in the designer's 0.19 deck, done as asked; everything in docs/caster19.md. The lane's calls (say
if any is wrong):
- **Dirty** is one status on either side: on a foe its *helps* are washed off ("clears enemies' effects" read as the buffs
  helping it, not its burning or poison), it attacks 30% slower for 6 s, and the Digger's spade (swing or clods) lands
  double and knocks the dirt off. Look: a brown wash and a cloud of dust, no smears.
- **Bury** buries things with brains of their own too (they were only stunned); a new tag, `burrower` (scarabs, the sand
  serpent, the drill bot, the Sand Wurm), digs about while buried.
- **Sheaves** (Old Tales' slot): "15% boost" read as cooldowns running 15% faster for 3 s after each blow on a hayed foe;
  a sheaf is on Grandpa's side, so enemies strike it (and are hayed) and friends tread on it (and are healed); no longer
  a mouth/sound ability. The story book's drawing is kept for later.
- **Elixir**: II's second tube rolled on its own (friend weighted by need, brew never the same); the strong brews moved
  to III with the splash.
- **Monstrosity**: knock back 320 (was 160), 60% faster (was 25%); a sketch sprite (alchemist-monster.svg) for the art
  round.
- **Broom Ride**: seen and targetable now; she is on the flying layer, so only shots reach her. To keep her strength: its bombs 0.9 -> 1.0 of her damage, its cooldown 11 -> 10 s (measured level with main).
- **Healing Totem**: its body is only its foot (r 13); its picture stands up the screen from there.
- **For approval**: design/caster19/bear.png (a large brown bear, the spirit bear after approval) and salmon.png.
- Round 19, chat: "Stop agents". Stopped (work so far kept on their branches, unmerged): wurm19, spider19, icons-abil, art-props, art-statusfx, art-shots.

## Round 19, lane spider19 (2026-11-25): Old Longlegs, the IK spider (a test boss, in no dungeon)
The designer: "Make a new boss. Doesn't have to be in a dungeon yet. Mostly to test the shape. An IK spider. Its head/body
is always flying / in the air. It has 6 legs that keep it up and walk on the ground..." (the whole note, the body plan,
every move and number: docs/BOSS-ik-spider.md; code js/boss-spider.js, js/boss-spider-fx.js; clips docs/clips/spider19/).
The lane's calls (say if any is wrong):
- **The body is on the flying layer while it is up**, and the unit stands where the body is drawn (its floor point plus
  its height up the screen), so shots land on the body you see; its shadow is on the floor point, in the shared layer.
- **Feet are units** (10% of its health each); a blow on a foot passes 85% on to the body. Shooters are sent to the body
  and blades to the feet by marking the other "out of reach" (sim.js's own list), not by a new targeting rule.
- **Legs**: two tripods taking turns; knees up; drawn by solving each knee in three dimensions and showing height the
  game's way. A knee is drawn at 35% of its height over the hip, or the near legs cover the face.
- **Four legs broken: it collapses** and fights from the floor; it needs three feet down to lift one, so no stomps with
  three left. The slam's stun (1 s + 0.3 s a broken leg) keeps growing on the floor (2.8 s with all six gone).
- **Extra abilities**: a web spit (holds 1.5 s, its own hold drawn as web, not Rooted's vines; the slam goes for whoever
  is held) and a brood (Hunter Spiders let down on threads from under it).
- **Where it is**: `?bossroom&boss=ikSpider`; battle mode's new tab "No dungeon yet" (always open, the third dungeon's
  strength: bosses.js `LOOSE_BOSSES`, `def.home`); the Book, the same group (`def.bookOpen`). In no dungeon's roster.
- **Where it sits**: level with the Great Ooze for the bench party at level 25 (34 of 40, 160 s); easier than the Ooze
  for an all-blade party (34), three shooters (38) and two mages (22).
- Checks: battles 530, 0 problems, 11 out of time; preview-check threw / never fired / not offered 0 / 0 / 0.
## Round 19, lane wurm19 (2026-11-25): the Sand Wurm's misc problems
The designer: "Get a Fable agent on redoing the sandworm. It's good but has many misc problems." No specifics, so the
lane recorded fights frame by frame and measured them; 29 faults found and written down before any fix, each with what
was done and the clip and second where it shows: docs/wurm19.md. The fight itself is unchanged (burrow, heave, breach
arcing hole to hole, rear-up with lunge and inhale, brood, coil); docs/BOSS-sand-wurm.md is as it is now.
- **Plainly broken, fixed**: the body vanished the moment the head dived (a fifth of all the time it was out, its rings
  were there to be hit and not drawn); the roar at each phase turn showed no wurm at all (so no phase change was ever
  seen); health bars hung over single rings; its death was cut off by the summary 0.6 s after it fell.
- **Drawn as two lots by height** (js/boss-wurm-fx.js): what is on the floor at a hole's mouth, what is up in the air;
  each one figure with one outline through boss-draw's figure(); the lot in the air goes in the game's own "in the air"
  pass. A ring is in the air for the game from 30 up (the low rings of a reared neck are floor bodies: the heroes at it
  are seen). A status washes the whole body once (it showed every ring through the next, like glass).
- **Sand that reads as sand**: rays of sand along the floor round a breach (the stakes standing on the hole, over the
  wurm, are gone), dust as clouds, clods as dark lumps (they were floor-coloured discs: bubbles), a churned furrow as
  wide as the wurm that lies 4 s and slumps in one (the designer's note on the Digger's burrow), sand heaped over the
  head stuck after a lunge, a death in which each ring drops as itself and sinks into the sand.
- **The bite is the head's own**: it draws back, darts and its jaws clap shut (two straight tusk bars closed from the
  sides before, nothing like its mandibles).
- **Where it comes up**: holes keep clear of columns and walls, arcs stay in the room and take the longest clear way,
  the coil's ring is laid off the columns, the reared neck minds walls; an open hole can't be stood in.
- **Calls** (each small, each in docs/wurm19.md): under the sand the head is still followed but can't be struck
  (`u.noStrike`: sim.js tryAttack, kits.js kitThink; the party landed 112 blows a fight on the mound and threw 34
  abilities at it; now 11 and none); with its blows and abilities kept for when the wurm is up the party won 97 of 100,
  so its blows are 40% harder (breach 112, landing 76, lunge 136, bite 189, coil 162) and it stays reared 8.5 s again;
  the roar can be hit; **every boss's room is held 1.3 s after it falls** (`BOSS_END_T`, js/dungeon.js); the Book's
  page of it has a face (`def.picture`, js/inspect.js), sand under it, and words (js/bestiary.js: the designer's to
  rewrite). Left: a frozen wurm hangs in mid-air.
- **Measured** (level 51, where the campaign meets it; the band is 40-60%): before 67 of 100 (52 at level 48, 87 at 54); after 58 of 100 and 53 on other seeds (49 at 48, 73 at 54), fights of about 154 s;
  a melee four 15 of 40, a four of shooters 16 of 40.
  Checks: battles 530, 0 problems; preview-check 0 / 0 / 0 (the wurm's preview no longer a "wrong scenario").
- **Found, outside the lane**: six designed bosses have no face or words in the Book; no designed boss plays the phase
  sound (sfx.js reads `u.k.phase`); a hero with nothing to aim at does not heal.
- Round 19, chat: the IK spider "is good. Cool. Buuut, I was picturing something more on stilts, the head very high up like near where the witch would fly, much larger. Try again make this one jungle themed, spider shaped in how it has legs but not a spider." Old Longlegs stays; lane stilts19 (Fable, high) builds a second, jungle stilt-walker. And: "get another one on fixing the drake. Body moves weird, don't like how it attacks. Very slow, etc." Lane drake19 (Fable, high).
## Round 19, lane stilts19 (2026-11-25): the Canopy Idol, the jungle stilt-walker (a second test boss, in no dungeon)
The designer, on Old Longlegs: "This spider is good. Cool. Buuut, I was picturing something more on stilts, the head
very high up like near where the witch would fly, much larger. Try again make this one jungle themed, spider shaped in
how it has legs but not a spider." Old Longlegs is untouched. The new one, every move and number:
docs/BOSS-stilt-idol.md; code js/boss-stilt.js, js/boss-stilt-fx.js; clips docs/clips/stilts19/.
The lane's calls (say if any is wrong):
- **What it is**: a carved hardwood idol head, mossed over, crowned with leaves and blooms, carried on a yoke by six
  bamboo stilts shod with stone hooves. Working name: the Canopy Idol (`stiltIdol`).
- **How high and how big**: the head rides 132 over the floor (the Witch's broom: 70; the spider: 44), drawn 119 up
  the screen and 1.4 times bigger for being nearer; its hooves stand in a ring 360 across (the spider: 252). Higher
  and the head leaves a phone's screen at the far wall; the floor point is held where the head is inside the walls.
- **The spider's rules, kept**: flying layer while it is up, the unit where the head is drawn, hooves as units (10% of
  its health, a blow passes 85% on), two tripods, stomps, the slam with its following circle, pause and stun (1 s +
  0.3 s a broken stilt), collapse at four broken.
- **Drawn differently from the spider**: every stilt goes under the head (a stilt behind the head's picture is below
  it); a stomping stilt swings out nearly straight; a broken stilt is in two pieces (a stump hanging from the knee, the
  rest dragged on a strand); a pale ring is drawn over the head where someone on the floor is hidden behind it.
- **The long drop**: 150 in 0.16 s, with streaks down the screen, leaves left hanging where the crown was, the shadow
  swelling, dust and leaves on landing.
- **Its own two moves**: a liana let down on whoever stands furthest off, who is hauled in under the head and tangled
  0.8 s; seed pods shaken out of the crown that fall the whole height, the first of each shower leaving a Sproutling.
  Every tell is the game's red circle.
- **Where it is**: `?bossroom&boss=stiltIdol`; battle mode's "No dungeon yet" tab and the Book's group of that name,
  beside Old Longlegs (`LOOSE_BOSSES`, `def.home`, `def.bookOpen`: the spider lane's hooks, nothing new).
- **Where it sits**: health 1550 (the spider: 1400). At level 25, of 40: bench party 39 (the spider 34), all blades 29
  (34), three shooters 32 (38), two mages 18 (22): 118 of 160 against the spider's 128.
- Checks: battles 532, 0 problems, 11 out of time (as before the lane, plus its two); preview-check threw / never fired /
  not offered 0 / 0 / 0; tools/stilts19/planted.mjs: no planted hoof moved in a minute's fight.
- **Left**: no sounds of its own; with the head down its near knees are drawn under it; `sw.js`'s list needs
  tools/build-sw.py (not run, as told); one fight in some 400 on an earlier build ran ten minutes without ending and
  was not seen again.
- Lead, merge (0.34.0): clips checked by hand (walk, slam-hit, leg-break, collapse at the cited seconds: head high over
  its shadow, the drop, the snapped stilt dragging, the floor fight all show). Merged, battles 532 / 0 problems,
  preview-check 0 / 0 / 0, sw built (555 files). Riffle deck r19-idol (art, stack r19): report + draw-order + hidden-ring calls.

## Round 19, lane drake19 (2026-11-25): the Cinder Drake ("Body moves weird, don't like how it attacks. Very slow, etc.")
Found first, by playing and filming it (28 faults, each with its clip and second: docs/drake19.md), then fixed. It
stays what it is: the Ember Deep's boss, a long wingless fire drake that walks (round 9's "No wings. No flying."
stands), three phases, its fire the game's fire.
- **Its body is a spine** (js/boss-cinder.js spine / pose): a chain of joints dragged behind the head, each with a
  limit to its bend, stiff through the trunk, pushed aside by pillars and kept in by the walls. It was a train on
  rails (every joint replayed the head's path, corners and all: kinked 76% of the fight, and wound into knots round
  whoever stood at its neck). Now it cannot kink or knot (8% and 0.3%, the tail mid-whip and walls). The tail is three
  springs (it trails, swings out on a turn, whips base first); it breathes, swells before the scorch, gathers before
  the rush; it sleeps curled up inside the room (it lay out through the far wall); its hit boxes sit where it is drawn
  (`fixed`: the game was pushing them off each other); no health bars over its back.
- **It turns like a long animal**: the head turns on its neck up to 1.5 rad from its chest, quickly; it can *go* at
  most 1.1 rad off its chest (`LEAD`), so the body comes round in a curve about 280 across.
- **It hunts in passes** (it prowled a ring 250 out, side-on to everyone): at its mark, by their side and on, a wheel
  at a run, again. In front of it the mouth, beside it a claw, behind it the tail.
- **Its moves**: the **Bite** rears back and really darts (the head moves 108), 1.4 a fight -> 11; a new move, the
  **Claw** (a foreleg rakes whoever hugs its chest); the **Tail Sweep**'s arc rides with the hips; the **Scorch** is
  told on its body (it breathes in), 2.4 s, creeping forward, aimed at who is ahead; the **Rush** gathers, gallops
  190 past the furthest hero in front of it and skids. Fire Call, Ring of Fire, Molten and the phase roars kept
  (the ring about 6 s). Its **death**: the whole animal drops where it stood and cools to a charred husk that stays.
- **Its pace**: 7.9 -> 16.5 moves with a tell a minute; the median wait between two 7.0 -> 3.3 s. It walks at 84 (56).
  Every move's clock runs whenever it is free (it ran only while that move could be used).
- **threat.js**: a boss's own running move can say when it will reach a hero (`u.strikes`, one line): the drake's
  rush and scorch do, so a dodge or a guard can be timed against them.
- **Numbers** (level 44, where the campaign meets it; the band is 40-60%): before 40 of 100 and 46 on other seeds (37 at level 41, 67 at 47);
  after 50 and 57 (48 at 41, 74 at 47), fights of about 159 s; a melee four 24 of 40 (23), four shooters 0 of 40 (0).
  Health 800 (900); bite 70, claw 46, tail 70, rush 78, fireball 62 (68), scorch 15 a tick (17).
- **Also**: its face and words in the Book (`def.picture`, js/bestiary.js: the designer's to rewrite), the phase sound
  at its turns. Checks: battles 532, 0 problems; preview-check 0 / 0 / 0.
- **Left / outside**: jammed at a wall with a hero in its bend it can lie in a tight C for a moment; status flames are
  drawn on its head only; four shooters cannot win it (0 of 40 before and after).
- Lead, drake19 merge (0.35.0): clips checked by hand (phase-1 before/after, rush, scorch, bite, ring, death, full fight):
  the body bends in curves, legs and tail move, the rush gallops. The body often reads pale peach in the zoomed fight:
  that is the shared status wash (washOf, same code as before the lane), left as is and noted. Merged, battles 532 / 0,
  preview-check 0 / 0 / 0, sw built. Riffle deck r19-drake (art, stack r19): report + numbers + no-spin calls.
- Round 19, chat: "Give me an option to turn off outlines and hp bars completely in settings". Lane toggles19 (Opus, high):
  two Settings switches, on by default. Outlines off = every ink silhouette outline in the arena and camp (units, bosses,
  props, shots, effects); text outlines, UI icons, protective rings and telegraphs stay. Bars off = every bar over units
  and the boss's top bar; the hero cards' bars in the HUD stay (the party panel, not the fight).

## Round 19, lane toggles19 (2026-11-25): "Give me an option to turn off outlines and hp bars completely in settings"
- **Two switches** in Settings, a new group "Outlines and health bars" above "Enemy health, once hurt": **Outlines**
  and **Health bars**, both on by default (on = the look as it was). Saved (`delve.outlines`, `delve.hpbars`); a flip
  shows at once, no reload. Test flags `?outlines=0|1`, `?hpbars=0|1` (not saved). Audit and how: docs/toggles19.md.
- **Outlines off** takes the ink line off everything in the fight and the camp: the SVG figures (heroes, monsters,
  summons), the code-drawn bosses, props, walls and floor dressing, projectiles, thrown weapons, effects, puddles,
  status looks (the ice block), the convoy's road and trees, the camp's things. Each ink pass is skipped (never drawn
  at width 0); pictures cached with their ink are painted once more on a flip. A code-drawn boss also loses its
  seams (their outer half would ring it). Kept: ink-coloured eyes, mouths, cracks and other drawing inside a figure;
  text outlines (damage numbers); protective borders (Guard's gold sits right against the body now); telegraphs; the
  HUD's rings and marks (battle sides, bleed-out timers, wave arrows, the selection ring); UI pictures and icons.
- **Health bars off** takes every bar over a unit (all five styles, style 4's wash, battle mode's bars on both sides,
  the bars on boss parts) and the boss's bar at the top of the arena. **Kept: the hero cards' bars in the bottom HUD**
  (that's the party panel, not over the fight), and battle mode's side totals in its bottom strip. While bars are off
  the "Enemy health, once hurt" picker is greyed and says so.
- With outlines off and bars on, the bars drop their ink rims too (they sit in the arena).

## Round 19: slow motion (lead, 0.37.0)
- Designer: "Slow mo timescale. 0.5 and 0.25x". The speed button now cycles 1× → 2× → 4× → ¼× → ½× → 1×, labelled ¼× and ½×, and the choice is saved like the others.
- Slow speeds take one smaller step every frame (frame time × speed, at most 1/60 s) instead of a full step every second or fourth frame, so ¼× moves smoothly rather than at 15 updates a second. 1×, 2× and 4× are unchanged.
- Checked: in the browser ¼× moved the game 0.51 s in 2 s and ½× moved it 1.01 s, with the picture changing every frame. `node tools/battles.mjs --steps 240` (new flag, quarter-size step): 532 battles, 0 problems, 11 out of time, the same as at the normal step.
- Sounds play at normal pitch in slow motion; only the game slows.

## Round 19b (2026-11-26): looks, trolls, boulders, plain folk (requests, lanes started)
The designer, in chat, word for word:
- "This might be easier said than done. But tried coloured outlines depending on the colour of the entity. I'm exploring looks."
- "I want to see what they look like pixelated"
- "get a fable agent to fix the troll shaped units. The troll should rotate more around the boulder when turning. Many times the boulder just pushes entities through walls and stuff as it supposedly doesnt get pushed back when being held."
- "visual overhaul of bolders. I want you to try 2 methods, it seems u are already trying 1 of them with the yeti where you have a circular texture just needs the placeholder removed. Second is getting a flat repeating texture, put a mask on the boulder to cut out from the texture, as it moves it pans the texture, and maybe it gets a fish eye like distortion to make it seem round. Should have the same look as the current boulder. Also give the boulder particle effect. A dirt trail."
- "I want you to make some "normal" looking bases. No armour or equipment, maybe just a basic sack tunic, then a bunch of hair styles and skin colours, facial hair, jewelry. U can also play around with different body types like fat, brutish, skinny, feminine if u can, etc."

Lanes (worktrees ~/Dev/delve-wt/, shared rules in ../COMMON-r19b.md):
- looks19 (Opus xhigh): outlines in a dark shade of each thing's own colour, and a pixelated look; both are Settings switches and URL flags, to try on the phone.
- troll19 (Fable high, as asked): trolls and yetis turn by walking round the boulder; a held or rolling boulder is a solid that never pushes anything through walls; problems listed with before/after films.
- boulder19 (Opus xhigh): method A, a round texture that rolls (the yeti's placeholder removed); method B, a masked, panned texture with a fish-eye bend; same look as today's boulder; a dirt trail (snow for the yeti); ?boulder=a|b.
- bases19 (Fable high, art with big design calls): one plain sack-tunic base first, then layers (skin, hair, facial hair, jewellery, tunics, body types), a test villager kind in battle mode, boards with the base card first.
- Lead, looks19 merged (0.38.0): Settings gains "Outline colour" (Ink / Own colour 58% / Own colour, bright / One colour each) and "Pixel look" (Off / 2 / 3 / 4), both off by default; flags ?olcolor= ?pixel=. inkFor(fill) in util.js is the shared helper. I checked crops of the stills: own colour gives the spider purple edges, slimes blue, goblins green; pixel 4 reads as pixel art. Known: things the colour of their floor lose edge; the pixel look is the game drawn small, so pixels shift as figures turn. Report docs/looks19.md, clips docs/clips/looks19.
- Lead, bases19 merged (0.39.0): the plain person (the approved base human, sack tunic, no gear) plus layers in js/folk.js: 7 skins (+4 fantasy, off), 20 hair styles, 9 hair colours, 10 facial hair, 11 jewellery pieces in 3 metals, 6 tunics in 9 cloths, 7 builds (average, skinny, fat, brutish, feminine, old, young). The Villager test kind is on battle mode's "No dungeon yet" tab, each one rolled from its id; ?folk=<key> dresses them all alike. I checked the base, fat, long-hair and mix boards and the crowd film: in style, every villager different. Known: tunics subtle at game size, feminine close to skinny, same-coloured hair and beard merge. Report docs/bases19.md, boards and clips docs/clips/bases19.
- Lead, boulder19 merged (0.40.0): troll boulders and yeti snowballs roll. Method B (default): a repeating tile, cut to the ball's shape, panned by distance with a fish-eye bend. Method A: the ball's own picture turned in 3D. Both match the old boulder at rest pixel for pixel, with light fixed to the room. A dirt trail (dust, clods, scuffs; snow spray for the yeti) scales with speed. The yeti's placeholder was two thin turning bands drawn by snowRoll, plus a blown-up smaller picture while it grew; both gone. Switches: Settings > Dev "Rolling boulders" (?boulder=b|a|old), "Boulder dirt trail" (?dirt=0|1). I wired inkFor into the ball, dust and clod outlines. My first edit put a comment mid-line and swallowed a ctx.restore(), which hid every unit; caught in the browser, fixed before release (the headless checks can't see drawing).
- Round 19b, chat: "For the troll. Things that are touching the boulder almost get glued to it, in front. Like if he rolls the bolder into someone it kind of holds the target in front." Sent to troll19 to add to its list. "Also corpses should not collide or render ontop of anything": lane corpses19 (Opus xhigh): every dead body (corpses, husks, downed heroes) never pushes, blocks or is pushed, and lies under everything once it has fallen.
## Round 19, lane troll19 (2026-11-26): the troll walks round its boulder; boulders and snowballs are solid
The designer: "get a fable agent to fix the troll shaped units. The troll should rotate more around the boulder when
turning. Many times the boulder just pushes entities through walls and stuff as it supposedly doesnt get pushed back
when being held." And later: "For the troll. Things that are touching the boulder almost get glued to it, in front.
Like if he rolls the bolder into someone it kind of holds the target in front." Fourteen problems found first, on film
and by count, then fixed; every number and clip: docs/troll19.md. Troll-shaped = troll, rock troll, yeti, their elites
and majors; the same code in dungeons, battle mode, the Book's previews and the wagon mode.
- **A boulder or snowball is a solid body, not a rock** (js/boulders.js, new; sim.js physics hands them to it). It was
  a round obstacle set in front of the troll each step with nothing asked, and the sim threw whoever it reached out of
  it on the far side: into walls, out of the room. Now the room's edge, walls, crates and rocks stop it; bodies and the
  boulder push each other by their masses (troll and boulder 11, a paladin 2.8); a body with its back to a wall stops
  the boulder, and a stopped boulder stops the troll. Counted over the same 504 staged runs, 648 fights in walled rooms
  and 36 dungeon runs: a body's middle inside a wall 859 times before, 0 after; outside the room 4,605 times, 0 after;
  the boulder's middle in a wall or outside the room 7,789 times, 0 after.
- **It turns by walking round the boulder** (foes9.js `carry`, CARRY): the boulder is on a rod from the troll's fists,
  pushed along the line through it and dragged when the troll backs off; to send it another way the troll steps round
  it, heaving it a little the other way (the two turn about a point three tenths of the rod from the boulder; it was
  the troll's own middle). A half turn: the troll's feet 66 and the boulder 310 before, 173 and 105 after, in the same
  1.1 s. No room to walk round: the long way, else the boulder swung round the troll (solid), else pushed on or dragged
  back out.
- **Nobody rides on the boulder's front**: with the boulder up against its mark the troll stops pushing and bowls it
  into them (the point-blank roll); anyone else in a moving boulder's way slips off round its face to the side. A hero
  standing in its way was carried 4.9 s and 540 far in 10 s; now 0.4 s and 43.
- **Also**: a new boulder is put down from the troll outwards (never into a wall); the roll tests the round shape and
  rolls on while its troll is stunned; the yeti's hands push through the same solid pass; a yeti on the wagon road no
  longer throws an error (its ball's way round the wagon); sim-wide, a body thrown out of a rock or shoved by a bigger
  body is put out of the walls again in the same step.
- **Strength**: the trolls' side won 919 of 1,620 fights before and 907 after (no kind moved more than the yeti's 49% to
  44%). Fights against trolls are a fifth to a quarter shorter: both sides land more now that nobody is shoved about.
  No health or damage was changed.
- **Not stuck** (round 17's test): every staged spot as in round 17; in fights its boulder is back in its fists within
  6 s as before (troll 134 of 134).
- **The lane's calls** (docs/troll19.md): the boulder's three tenths of the turn; stopping at its mark; slipping off
  rather than being knocked off; the rock troll turning quicker than it did (1.2 s a half turn, was 1.9 s); no
  set-down-and-brawl rule; shorter fights left as they are.
- Checks: battles 532, 0 problems, 8 out of time; preview-check 0 / 0 / 0. `sw.js` needs tools/build-sw.py for
  js/boulders.js (not run, as told).
- Lead, troll19 merged (0.41.0): I watched the turn, push and corner films before/after: the troll now walks round its boulder, a hero slides off the boulder instead of riding its front, and the corner case keeps the paladin inside the room. Loaded a troll/rock troll/yeti fight in the browser: everything draws. Also fixed by the lane: a live wagon-mode crash with a yeti on the road.
- Round 19b, chat (after 0.41.0), word for word: "Work on the physics overall. I see a lot of jarring jumping of units or segments of entities like the spider and drake. If a spider puts its foot down on an entity either the spider jumps in a spit second or the entity does and it's jarring. Many times when things are on layers where they shouldn't collide they do. Work on collision layers and render order (spikes shouldn't ever render onto of an entity)" and "Also the troll should fight back while going to boulder. And yes they should bowl more often. Boulder should go further and start a bit faster. Should show a charge up animation. Boulder should have hp and can be destroyed and targeted.idk why spikes come out when the boulder is bowled. They should back away from enemies to a min distance before the bowl otherwise they will charge forwards still holding the boulder. Boulder should do heavy knockback. Currently it just barely knocks things to the side. There no strong impact. Rock troll should have a huge boulder and the boulder comes back to them."
  Lanes: physics19 (Fable high): jump detector, smooth capped separation, feet and segments, one collision-layer matrix, one render order (spikes under units). troll19b (Fable high): fights while fetching, bowls more often, further and faster, wind-up tell, boulder health (targetable, breakable), find the bowl "spikes", back off before bowling, heavy knockback with impact, huge returning rock-troll boulder. Merge order: corpses19, then physics19 merges main, then troll19b.
- Lead, corpses19 merged (0.42.0): bodies lying still are never moved; boulders and balls roll over them; raised walls don't shove downed heroes; a new body layer draws landed bodies and downed heroes (with their rings) right after the floor; a body still flying is drawn over units until it lands. Headless check 998 body pushes before, 0 after. Calls (in deck, my picks taken for now): thrown bodies stop at rocks/crates; downed heroes count as bodies (the wagon still nudges them on the road); puddles and danger marks draw over bodies. I zoomed the boulder film at 5.2 s (the downed ring now under the troll) and loaded a villager/goblin/troll fight in the browser.
## Round 19, lane physics19 (2026-11-26): jumps, collision layers and the draw order
The designer: "Work on the physics overall. I see a lot of jarring jumping of units or segments of entities like the
spider and drake. If a spider puts its foot down on an entity either the spider jumps in a spit second or the entity
does and it's jarring. Many times when things are on layers where they shouldn't collide they do. Work on collision
layers and render order (spikes shouldn't ever render onto of an entity)". The audit first (fifteen things found, by
count and on film), then the fixes; every number, the table and the clips: docs/physics19.md.
- **One place for it: js/layers.js (new; the game loads it).** What a body is (corpse, ghost, part, link, structure,
  body), how high it is (floor, hovering, flying: the same answer the renderer draws by), what touches what, how
  bodies come apart, and the draw order as one list.
- **Bodies ease apart; they are not put apart in one step.** What two walked into each other this step is taken out at
  once (up to 270 a second: nobody walks through anybody); what was already there eases out (90 a second plus 6 times
  what is left, 330 at most, and no body is pushed more than 330 a second in all). A body in a rock the same. Walls and
  the room's edge are still at once (troll19). Thrown 6 or more in one step, over the same 188 fights: 8,536 times
  before, 152 after. `?push=hard` puts it back to compare.
- **Anchors.** A boss's placed parts (feet, hooves, the drake's and wurm's body, the engine's hands), a chain's links
  and things stood on the floor are never moved by a push, and never push each other; a boss with parts is one too
  while it is stunned, frozen or asleep. A body never touches its own animal. A body pushed by its own boss or its
  parts: 26,869 times before, 0 after (the idol's head was shoved by its own lifted hooves).
- **Height for touching is height for drawing.** Everything off the floor was one height, and the kinds that always
  fly were on the floor. Now floor, hovering and flying never touch each other, and bats, ghosts, wisps, spirits,
  cherubs, angels, bees, drones and the Gilded Seraph are flying for bodies too (sys19 had left that for the
  designer). What a blow or a zone reaches is unchanged (tags.js). Walls and rocks stop every height. Pushes between
  heights: 25,664 before, 0 after.
- **Feet.** A foot comes down beside whoever stands on its spot (boss-kit.js footClear), never moves for anybody, and
  whoever it still lands on is eased out. A stomp is called off if the animal is stunned in the middle of it. The
  spider comes round to spit at 3 rad/s and the idol to cast at 2.2 (7 before: their feet whipped across the floor);
  a long step takes longer. A standing hero's worst single step under the spider: 50.5 before, 3.7 after.
- **The drake.** A joint of its spine bent past its limit comes back at 2.6 rad/s, not in one step: its body went
  round behind its head as a stiff rod and could flip (its rear 160 to 190 in a step).
- **Also eased**: a body picked up by a shouldered charge (onto the carrier's front over a few steps), Showboat's ring.
- **The draw order: whatever comes up out of the floor is under every body.** Moved under: the Bone King's spikes
  (they were the last thing drawn), a danger circle's bone and ice spikes, the Earth Mage's Spike Chain, big spike and
  heaved slabs, the Frost Mage's nova, lying caltrops, vine patches, the Winter Queen's crystals (a third place for a
  boss's effects, BFX.low: over the floor's effects, under the bodies).
- **Strength**: party wins in each boss's room, 260 fights a tree for the five that moved most: Old Longlegs 85% to
  80%, Cinder 54% to 55%, the Winter Queen 72% to 71%, the Chieftain 68% to 65%, the Sand Wurm 58% to 54%; the others
  within 2 of 60. Plain fights: the foes won 168 of 450 before, 178 after. Nothing changed in health or damage.
- **The price**: bodies are inside each other for longer (a pair more than 16 deep: 1,815 pair-steps before, 17,965
  after, of 4.9 million unit-steps).
- **Left**: moves that are fast on purpose (the drake's bite, the wurm's and the Bone King's lunges, the engine's
  punches), abilities that put somebody somewhere at once (grabs, hooks, blinks), a chain's body snapping when its
  head strikes, boulders (boulders.js still puts a body out of a boulder in one step: troll19b's file this round), a
  wall raised on somebody.
- **The lane's calls** (docs/physics19.md): fliers never bump walkers; a foot beside, never on; walls and rocks stop
  every height; a stunned boss with parts cannot be shoved; spikes under every body even where that hides most of the
  effect (the Earth Mage's spike under an enemy); 5.5 a step as the most a body is pushed.
- Checks: battles 535, 0 problems, 8 out of time (main: 535 too, 8); preview-check 0 / 0 / 0. `sw.js` needs
  tools/build-sw.py for js/layers.js (not run, as told).
## Round 19, lane troll19b (2026-11-26): the trolls' bowl; boulders with health; the rock troll's boulder comes back
The designer, after seeing 0.41.0: "Also the troll should fight back while going to boulder. And yes they should bowl
more often. Boulder should go further and start a bit faster. Should show a charge up animation. Boulder should have hp
and can be destroyed and targeted.idk why spikes come out when the boulder is bowled. They should back away from enemies
to a min distance before the bowl otherwise they will charge forwards still holding the boulder. Boulder should do heavy
knockback. Currently it just barely knocks things to the side. There no strong impact. Rock troll should have a huge
boulder and the boulder comes back to them." Every number and clip: docs/troll19b.md. The numbers that set the feel are
js/foes9.js `BOWL`.
- **Fists on the way to its boulder**: anyone in reach gets the troll's ordinary blow, then it walks on (0.9 s at most
  over one blow, 1.2 s walking before the next). The rock troll while its boulder is out, and the yeti on its way to
  its ball, the same.
- **Bowls more often**: 1.4 to 2 s after it has the boulder again (it was 5 to 7 s from the last bowl, plus troll19's
  3 s stand at its mark, which is gone), and it hurries after its boulder at twice its walk. Staged, bowls a minute:
  troll 7.3 to 8.3 before, 9.3 to 13.2 after; rock troll 5.5 to 7.0, then 8.2 to 10.7.
- **Further and faster**: let go at 400 (was 320; rock troll 420, was 360), slowing at 0.6 a second (was 0.9): about
  650 with nobody in its way (was 350). Each body it strikes takes a tenth to three tenths of its speed and it rolls on.
- **A wind-up, 0.7 s** (was a 0.45 s shuffle): the troll steps back and rears, the boulder drawn in against its chest,
  shaking, swelling and paling, grit thrown up; a lunge and dust as it goes.
- **Boulders and snowballs have health and can be gone for** (js/boulders.js `giveBody`): the health is a unit that
  sits on the ball (kinds boulderBody, snowBody: no body of its own, draws nothing, takes no status, never counted as
  a foe left standing), so whatever hurts a unit hurts a ball, and it has any foe's health bar (the picked style, the
  Health bars switch). Who goes for it (sim.js chooseTarget asks boulders.js `ballTarget`): a fighter whose pick is
  out of reach behind a ball within a few steps; a shooter when a held ball is on his line of fire in range; nobody
  else. A troll's boulder has a quarter of the troll's health, the rock troll's seven tenths of the rock troll's (the
  troll's was a flat 55 to shots only; the rock troll's could not be hurt). Broken: the troll bare-handed for good (as
  round 9); the rock troll tears up a new one after 7 s.
- **The spikes**: the warning line before a bowl was a danger zone of the 'bone' kind with no blow of its own, and a
  zone that runs out strikes; the bone kind's strike is drawn as a row of spikes along it. The line only warns now
  (cancelled, as the yeti's). The rock troll's charge line the same.
- **Backs off before it bowls**: in range it stands off instead of walking the boulder in; nearer than 120 it backs
  away first (1.5 times its walk, 1.3 s at most, or until its back is against something). Seconds a minute holding the
  boulder against a hero: 14 to 18 before, 0.3 to 5.6 after.
- **A heavy blow**: thrown on down its way, by weight (`knock` 900 times mass to the three quarters: an archer about
  210, was 130; a paladin 140, was 70; a shield takes a fifth of it), off their feet 0.2 s, a burst of dust, sparks,
  shake, a hair of hit-stop, the game's boom.
- **The rock troll**: a boulder of 54 (the troll's 41; elite 66, major 80), and it rolls home to the rock troll after
  every bowl, wherever the troll is; the troll fights with its fists meanwhile. Back in its fists in 2.0 to 2.2 s (was
  4.1 to 4.6 on foot). Its run behind the boulder is rarer (15%, was 40%) and ends with the boulder let go.
- **The yeti**: its ball has the same health-as-a-unit, the same thrown blow, and it hits back on its way to its ball.
  Its heave, its pace and its packing are as they were.
- **Strength** (the same 1,620 fights): the trolls' side won 907 at 0.41.0, 941 now. Troll 8% to 13%, rock troll 7% to
  11%, yeti 44% to 48%, elite troll 62% to 68%, elite rock troll 57% to 63%, majors 74% to 71% and 65% to 64%. To get
  there: the bowl's own damage 14 / 18 to 6 / 7 (walls do the rest to a thrown body) and its stagger 50 to 30; the
  troll's health 170 to 155 and fists 16 to 13; the rock troll's health 190 to 172. With the bowl changes alone the
  elite troll won 82%.
- **Kept from troll19**: nobody's middle in a wall or outside the room, by a boulder or not, in the same staged runs,
  walled fights, dungeon runs and wagon trips; carried on a boulder's front 0.7 s a minute (was 2.4); its boulder
  back within 6 s in fights 179 of 180. Two faults the tests found, fixed: a troll snatching at a boulder from further
  than it can hold it, for a minute; a big boulder dragged into a slot too narrow and left in the wall (it crumbles
  now, round 17's rule).
- **After lane physics19** (main merged in, 0.43.0): a body found deep in a ball at the start of a step eases out of
  it (layers.js softRock) instead of jumping a boulder's width; what is new of an overlap each step is still put
  right at once. The cost: a hero under a boulder torn up where he stands is inside it for half a second (a body
  inside a boulder 690 times in the 648 walled test fights, 134 at 0.41.0; about a fifth of that with the easing off).
- **The lane's calls** (docs/troll19b.md): the troll's broken boulder stays broken; who goes for a boulder; how far a
  body is thrown; the rock troll's run kept, rare; the troll's hurry; a boulder rolls on through whoever it strikes;
  in battle mode a boulder carries a bar and a side ring like every unit there.
- Checks: battles 535, 0 problems, 9 out of time (main: 8); preview-check 0 / 0 / 0. No new file the game loads. The
  Book's words for the rock troll ("The boulder can't be hurt"), its elite's move, the troll and the yeti were
  corrected to match (bestiary.js, movetext.js).

## Round 19c (2026-11-26): rock troll keeps its charge; a boulder-riding troll; multiplayer asked about

Designer, word for word: "How hard to get mobile multiplayer with twin stick controller support right now. The 3 abilities will show as buttons on the screen. Close to what the maze roguelike does. It would be fun if you made a troll variant that can walk on the boulders like the farmer on hay. Rock troll keep its charge forward."

- Rock troll keeps its run behind its boulder (BOWL.charge stays as troll19b left it, 0.15). Riffle card r19-troll19b/run handled.
- New troll variant that rides its boulder like the Haymaker rides his hay bale: lane rider19 (worktree ~/Dev/delve-wt/rider19).
- Multiplayer: a question only, answered in chat with an estimate; nothing built until the designer says go.

## Round 20 (2026-11-29): video-first autobattler, misses and agility, tournaments, survivors mode, hero colours, comment names

Designer, word for word:
"The troll rider should just be a normal looking troll with different details.... at no point have we made a variant that drastic. Maybe lava/hell themed

My main goal for you is to go through witg plan to make this an autobattler we can make entertaining video of (no dialogue), think up interesting scenarios to watch

Maybe balance it more to be a shorter ttk for hits that land but maybe make them more agile? I want abilities and attacks to miss.

Also run the tournaments to see the best hero's. As well as ones that test the same unit type (caster, tank, support, skirmishes, etc) in different situations. Example which healer keeps an ally alive the longest.

Also make a vampire survivors like mode. Endless open room, endless waves of many weaker enemies (that gradually scale to stronger ones). The hero (or heroes) will pick up gold which will make them upgrade something on their skilltree automatically.
Give them slow passive healing

Get an agent on being able change the colour of any hero. Hair, skin, primary equipment colour and secondary equipment colour. For equipment the brightness value should stay pretty constant. A dark purple hood can turn into a dark red or green cloak but not a bright white yellow. Pure blacks and whites can be tinted slightly so you can get off faint pink or yellow or blue from white, the overall brightness should stay similar.

Also get an agent working on being to read comments for yt, Instagram, and maybe TikTok. If it detects a unit name it will save the commenter ID and unit name to be entered for the next possible video."

The lead's lanes (Opus, worktrees ~/Dev/delve-wt/, rules in COMMON-r20.md; usage 37% of the week at start):
- show20: the video plan. Scenario list, a video mode (no UI, follow camera, name tags), filmed samples.
- agile20: shorter time-to-kill for blows that land, more agile units, attacks and abilities that can miss.
- tourney20: tournaments (1v1 brackets by tier, 2v2) plus role tests (which healer keeps an ally alive longest, tanks,
  casters, supports, skirmishers in set situations); measured on 0.45.0 now and re-run after agile20 merges.
- survive20: survivors mode (endless open room, scaling waves, gold auto-buys skill tree upgrades, slow regen).
- lava20: the Tumble Troll becomes a normal troll with different details, lava/hell themed (riding behaviour kept).
- tint20 (starts when a slot frees): hair, skin, primary and secondary equipment colour per hero, brightness kept.
- comments20: a private tool outside the public repo (~/Dev/delve-comments): reads YouTube / Instagram / TikTok
  comments through official APIs with the designer's own keys, finds unit names, queues commenter + unit for the
  next video. Commenter data never goes into the public repo.

## Round 20b (2026-11-29): heroes balanced to one strength; retargeting and strafing away from crowds

Designer, word for word: "You have permission to balance the hero's as you see fit so they all sit around the same strength (but obviously have some situations they are better at. The overall win rate should be around the same on average for many different situations).

Hero's should be able to retarget and strafe away from large parties."

The lead: two Opus lanes. move20 (heroes retarget sensibly and strafe or back away from crowds; behaviour, no numbers) and
herobal20 (balance all 60 heroes with tools/tourney20 so each hero's win rate averaged over many situations sits near
the same value, each keeping situations it's best at). herobal20 builds its plan and first passes now, merges move20
when that lands, and does its final passes on top of it.

## Round 20c (2026-11-29): sound and open music; solo variants of ally-only abilities

Designer, word for word: "U can work on sound and find open source music. Many abilities that work only in allies should get a variant where they can use solo."

The lead: two Opus lanes. sound20 (game sound pass, offline sound for the video films from fight events, open-licence
music found and logged with its licence; never run downloaded scripts) and solo20 (every ability that does nothing
without an ally gets a solo form; herobal20 merges solo20 and move20 before its final balance passes).

### Round 20b merged as 0.54.0 (2026-11-29): herobal20
All 60 heroes tuned through one table, js/herotune.js (`?herotune=0` shows the old numbers). Strength = mean of six
formats (1v1, 2v2, groups, swarms, bosses, role tests) at tiers I-III. Spread per tier went from about 13 points to
2.5-4; every hero's three-tier average is now 44-53 (was 25-70). Shooters and top casters softer, tanks and weak
supports stronger, tier III runaways (Telekinetic, Clockmaker, Digger) get smaller skill webs. Engineer and Dame at
tier I are still outside the band. The lone-Archer campaign start is slower (first Alpha on run 9-11, was 3-7).
Questions in the Riffle deck "r20-herobal20" (balance topic).

## Round 21 (2026-11-29): sound sounds AI-made, music, replay, intro, busy fights

Designer, word for word: "Sound have that ai sound design vibe to it (because it is ofc) look online for skills for better sound design. / I don't like the music. Atleast the one u showed in the rat vs paladin / I don't like the replay. / I don't like the introduction/ set up to the fight. Doesnt look good. / The rat vs the paladin was too busy. Maybe have hp show by making hurt entities turn darker up to 60-70% at 0 hp."

The lead: every game sound so far is synthesized in code (round 20 sound20), which is likely the "AI" feel. Three Opus
lanes. sound21: real recorded open-licence sounds (CC0 first) layered and varied, following what the published Claude
sound-design skills teach (read, not installed or run); Toy Soldiers is out; new music candidates go to the designer as
a sound board. show21: new intro/setup and replay, several distinct looks as clips to pick from, with "no replay" as one
of the options. clarity21: what makes the rats-vs-Paladin film busy, and health shown by darkening (to about 65% darker
at 0 health) in place of bars, behind a switch.

## Round 22 (2026-11-30): fixes, Bone King overhaul, telegraphs, unit creator plan

Designer, word for word: "The clips zoom a bit too close. 
No health bars on bosses. 

The paladins protect range is way too far. 

When a unit dies it should stay dark instead of going back to lit. 

Make the shadow on heroes for heads less dark. (For the ones with the dark foreheads) 

Take away the bottom jaw from the bow skeleton. 

I think the skeleton boss needs an overhaul overall. It's look, design, how it snaps before it charges, how it barely animates and it's lamp doesnt do much. 
I don't know if I like the spike attacks they do. At least the look. Why when they charge they leave a spike trail? 

I might have you make more subtle telegraph areas. Or have the telegraph more in their animation than the area. 

This is a big request and I think you've answered it before. But a unit creator. Any look, any combination of weapons, skills you can learn that are dependent on the weapons you use or worn equipment, skills you can learn independent of your weapons, very component based weapons, like you could use the the throw and jump to weapon like warhelm, but when the weapon hits something it instead returns to you and pulls the enemy in and it's actually a trident and water themed. This is just an example. Don't make this yet just plan it out. 
My goal is to have less discrete unit types, units will start off as peasants and evolve over levels into a role. You can follow your peasant become a powerful mage. This will also need a much larger wardrobe and weapon sprite pool. I want wooden swords, or crude knight armour, then slightly better knight armour, then a good iron armour, then maybe a legendary iron armour or dragon scale knight armour. It would be a web not every thing needs its own tree with the same number of leaves (art), there can be overlap. Tell me if you get what I mean."

The lead's reading and calls:
- "protect range" = the Paladin's Consecrate holy ring (105 / 140 across tiers, the big faint ring in the rats film;
  Guard never fires there, he has no friends). Made smaller. Pinned in Riffle in case he meant Guard's reach.
- "spike trail when they charge" = the Bone King's last-phase lance, which leaves a wall of bone along its line
  (round 8 design: a temporary wall). The spike rows are his other attack. Both go into the overhaul.
- Telegraphs: "I might" = a study, not a switch-over. Animation-led wind-ups and quieter floor marks behind switches,
  the old look stays the default until the designer picks.
- Unit creator: plan only, nothing built.
Four Opus lanes: fixes22 (zoom, boss bars, dead stay dark, holy ring, head shadow, archer skeleton jaw), king22 (Bone
King overhaul), tell22 (telegraph study), creator22 (plan doc only).

### Round 22: the designer on the unit creator plan (2026-11-30)
Word for word: "The web vibe is right. The actual labels are more wrong I feel. Like you will have multiple levels before you get to a "hunter", think a peasant with a crude bow, then a ok bow, then maybe a hood, then a good bow, then a good hood, just to get to a base archer, then the archer can spread out. Overall I don't know if the classes we've made should all be on about the same level or if the web tree requires a new roster but based off the work we've already done as inspiration. I want the base splits to be quite generic and simple sounding. As they branch out they become more complex and focused on an element more. Honed. 
Web might need to be 3d, rogue, knight, and mage as each axis. 

U can't move from a spear to to axe easily but a spear to halbert to axe makes more sense

Maybe having schools of "magic" would be nice aswell to help categorize and keep thematic. 

There are multiple"
(The message seems cut off after "There are multiple"; asked for the rest before the second plan pass.)
The rest, word for word: "There are multiple levels to it. Magic for magic wielders, fighting styles, sharp vs blunt weapons, fast vs slow, aoe vs single target, etc. 

Elemental would be its own school and you can focus on a magic type more. Radiant/blessing magic is another, then necromancy/dark as another, occultist magic/demonic, spirit/shaman magic, illusion magic, and so on"

The lead: second plan pass, lane creator22b (plan only). Schools are the designer's list, Elemental being ONE school with
elements inside it to focus on (not each element a school, which the lead had suggested). Categories have several layers:
magic schools for casters, fighting styles, and weapon traits (sharp/blunt, fast/slow, area/single). The lead leans to a
flat triangle (knight, rogue, mage corners) over a 3D web, put to the designer as a question.

Another layer, word for word: "Support vs defence vs utility vs attack"

### Round 22: see-through effects study (2026-11-30)
Designer, word for word: "I want to see what all the special effects would look like if they were transparent at different levels (50%, 80%, 30%...)"
The lead: `?fxa=0.5` (any 0 to 1) draws effects see-through: ability zones, floor patches an attack left, swing arcs, projectiles, sparks and dust, rays, bursts, and status looks on bodies (burning, frost). Not faded: units, danger marks, the room's own traps, status icons. Off by default. Films in docs/clips/fxa22 (tanks-vs-casters, same fight at 1 / 0.8 / 0.5 / 0.3).

Designer, on the films, word for word: "Effects as in explosions, particle effects from statuses, snow trails from the ice spike etc. not everything. Projectiles and slashes should probably stay visible as well as rays and lightning. 
That orange thing was a a fire puddle from fire mage..."
The lead: lane fxa22 narrows ?fxa= to explosions/bursts, particles (status particles, sparks, dust), and trails; projectiles, slashes, rays, lightning stay solid.

Designer, on the narrowed films, word for word: "It looks busy but the transparency doesn't fix it. Actually looks quite bad at low transparency."
The lead: see-through is dropped as the answer; `?fxa=` stays in the code as an unused switch (off, drawing unchanged).
The real problem is busyness, so lane calm22 studies less clutter instead of fainter clutter: fewer particles, shorter
and smaller bursts and trails, a cap on how many effects play at once, and big looks kept for big moves. Same fight,
same moments as the fxa22 films, so the before is the 100% film.
Lane calm22 merged (0.63.0): `?calm=1|2|3` (lighter, calm, quiet) draws fewer flame licks, sparks, snow and after-images,
shorter and smaller, capped on screen; deaths, danger strikes, boss looks, spell patches, shots, slashes, rays, lightning
untouched. Most clutter was burn bursts piling on bodies standing in fire. Off by default; the lead's pick is calm (2).
The fire wall and fireball itself stay as they are, and are now the biggest thing on screen in that fight.

## Round 23 (2026-12-01): answers on the round 22 decks
Full answers word for word: docs/riffle-log/2026-12-01-round22-and-late.txt. The designer's notes, word for word, and the lead's reading:

Calmer effects (calm22): "Could also be because a lot of things render over the entities. When an entity has an effect it's particles can render over them, but i don't think explosions should" / snow and copies: "This is not a problem at all" / level: IDK, "It might be how the effects are drawn. Having an outline usually signifies a lot of importance. That might be it, along with layering."
The lead: ?calm= stays an unused switch. Next study (calm23): effect outlines (dark ink lines on bursts, flames, rings) are the suspect: try effects with no outline or a soft one, keeping outlines for what matters (units, shots, danger). And layering: explosions and bursts draw UNDER the fighters; a status's own particles may stay over its body.

Fixes (fixes22): camera step back GOOD. Boss bar: "Zooms in too close on its death and overall I don't like how dark things get. Reduce low hp darkness by like half for everyone". Dead: "They should be dark and faded out." Holy ring: "??? Why do this?" and "Guard. I want it to have a reach limit not the ring ability". Foreheads GOOD. Bow skeleton: "Holds bow weird".
Warnings (tell22): "I want the darkness to follow a gradual decay curve. Barely dims from 100-25% go then rapidly dims from 25-0% but as a function. Any tint from effects should override damage tint completely." Small blows: "Without the glint". "Ogre shadow too big". Which look: IDK.
The lead (fixes23): the Paladin's ring goes back to its old size (I misread "protect range": it was Guard); Guard gets a reach limit. Hurt darkness follows a curve, about half as dark overall, barely dimming above 25% health and dropping fast below. A status tint replaces the hurt tint while it lasts. The dead are dark and faded. Boss death camera less close. Small-blow glint off. Ogre shadow smaller. Bow skeleton's grip fixed. Warning look stays as today until they pick.

Bone King (king22): look GOOD, idle GOOD, spike trail cut GOOD, court GOOD. Charge: "Don't like the sword stuck mechanic. Could slam sword in ground to trigger the hands attack though." "In the clip the damage flash effect his cape different". Hands: "Don't love the hands. Should have large hands at the end". Cleave: "The slash area should match the animation." Lantern: "Layering is weird with hand". Phase turns DECENT. Fall: "Doesnt look great". Look: "Head could look cooler. Doesnt completely match the style of the smaller skeletons." Wall stays cut (GO), lantern as built (GO), size kept (GO); hands question IDK.
The lead (king23): no sword-stuck; slamming the sword into the floor is what calls the hands. Hands rows end in one large hand. Cleave area matches the swing. Lantern drawn on the right side of the hand. Cape flashes like the rest of him. A better fall. Head redone closer to the small skeletons, as options.

Opening and ending (show21): "Don't like winner screen. Crown bad". Ending IDK: "The clip u showed off didn't give the most ex ing ending to judge". Opening: Drop in.
Sounds (sound21): "Music loud, not a big fan of it", "Death sound/ yell bad.", Wurm vs villagers "Meh". Music picked: Swordfight III, Epic March Loop, JRPG Epic Rock, QaziJamJam, Raiders March, Taiko loop ("Maybe good for skeleton king? Crypts", "Chieftain boss. But lack variation").
The lead (fixes23): music quieter, the death yell replaced, crown on the winner screen redone; the ending gets a better test fight later.

Unit creator (creator22b): steps before a name "Right idea"; new plain roster RETHINK; layers YES ("Cleric so close to knight. Maybe the triangle categories are wrong."); schools YES with notes (alchemy school for plague doctor/witch/alchemist, plants are elemental, hexes its own school, occult demonic/eldritch, blood magic maybe under occult, "Mind is cool", "I feel like we are missing schools/themes"); base weapons "stick, wooden club, slingshot, amber wand (simple weak sparks), and rock (lobbed attack)" with material levels and variations (full text in the log); "Triangle or 3D?" "Circle?"; the roster: heroes are not end goals, "Could treat the web more as a behavioural thing" (looting, a ranged-minded unit ignores the sword, drifts to a split build). Names land "As soon as they get the weapon ig. Just a weak one". Druid: nature. Base names: "Tinker maybe."
The lead: plan only, a third pass later (behaviour web, base weapons, more schools); not started this round.

### Round 23: Riffle tidy (2026-12-01)
The designer: "Update riffle and read updates. Some things are outdated." The lead swept every owed card and thought
(docs/riffle-log/2026-12-01-sweep.md): 84 cards that later work built or replaced were marked handled with a line each,
all 27 old thoughts (round 6, built in 0.7.0) answered, finished decks archived. The 20 newer heroes in the 0.19 deck
were never looked at and their films are stale: handled with "I'll film this hero again and ask fresh" (to do).
Still owed: about 169 cards, 65 of them built the lead's way and only needing a yes.
Lane king23 merged (0.64.0): no sword-stuck; a raised-sword floor slam calls the hands; rows end in one large hand
(grabs 0.8 s, 18 damage); small hands redrawn as claws; cleave area and swing match; lantern drawn inside his figure;
cape and lantern flash white when hit; new fall (soul rises, heap under the cape); heads a/b/c (`?kinghead=`, b default).
New rule: a boss's danger strike waits while the boss is stunned/frozen/asleep/terrified. Party win rate unchanged (~47%).
Lane fixes23 merged (0.65.0): hurt darkness one exponential curve, max 33% (was 65%), ~0 above 25% health; any status
tint switches hurt darkness off; corpses 50% dark and faded to 0.42 (`?deadfaint=0` old), downed stay solid; Paladin
ring back to 105/140, Guard takes a friend within 150 (drops past 200), so it fires about a third as often; boss
last-blow shot frames the whole body; small blows no glint; one shadow rule (at most 1.3x body; ogre -13%, skeletons and
slimes ~-17%, props up to -30%; `?shadowfit=0`); bow skeleton grip; winner screen `&win=crown|laurel|banner|old`
(crown default); music 6 dB down; death sound without the yell (candidates in the deck). New files js/shadowfit.js, js/wincard.js.
Lane calm23 merged (0.65.0): `?fxlayer=under` draws blasts, impacts, novas, rings, hit stars, death puffs and burst
particles under the fighters; `?fxo=soft|none` effect outlines. The lead's pick: under + soft, off until the designer picks.

### Round 23 follow-up: effect outlines (0.66.0)
The designer, word for word, after the calm23 films:
> Ok the burning on the ground can have outline.  Stuff that is "static". Are an actual "thing"
> The shock effect shouldn't have an outline like the rest of the effects.
> The sprint lines should not have outline, or hit effects (deflect)

Rulings (lead):
- On by default now: explosions and bursts drawn under the fighters, and effects drawn with no outline (read as "like the rest of the effects": no outline).
- Exceptions that keep the full outline: a spell's patch on the floor (burning ground, poison, frost, holy ground...) and its puddle edge, and the Pyromancer's fire wall. These are "things".
- Never outlined, whatever the mode: the crackle round a shocked body, haste's speed lines, the hit star and the clang on a shield.
- Lightning bolts, shots, slashes and rays keep their outline (not named; round 22 kept them solid).
- Switches: `?fxo=soft` thin outline on effects instead; `?fxo=old` and `?fxlayer=over` for how it was. js/fxo.js staticInk / noInk.
- Films: docs/clips/fxo24/none(-close).mp4 and soft(-close).mp4.
- 0.67.0, the designer: "Soft outline on all other things like particle effects. Not no outline". Effects now take the
  soft outline (thinner, a darker shade of their own colour) by default; floor patches keep the full outline; shock
  crackle, speed lines and hit stars stay without. `?fxo=none` for no outline. Film: docs/clips/fxo24/soft-close.mp4.

## Round 24 (2026-12-01): showcase films
The designer, word for word, after the "Showcase films" deck (24 films, r23-promo):
> Films resolution really bad? Have they just not fully downloaded?
>
> I also want a few variants of the intro. The camera position can stay but the overlay/ui stuff can change.
>
> Get an agent to fix riffle so videos can hold sound cause that was a request I've made before.
>
> I don't care if the camera pulls back that far. I would even add more of a min buffer on the camera so there is a bit more blank space on the side of the camera. Also move a lot smoother. Should not have small jitter from fine movements.
>
> When horizontal. Both of the side bars should go onto the top of the screen. Split left and right.
>
> Also show me clips without the name bars ui.
>
> 90 seconds is not too short. Don't leave them out.

Lead: the blur is Riffle squeezing each film under 2 MB with its sound stripped (riffle.py VIDEO_LIMIT); a Riffle lane fixes
films keeping sound and resolution. Lane video24 (Delve): camera margin + smoothing, wide layout with both bars on top,
intro overlay variants, films with and without the name bars, the whole set refilmed including Bone King and dragonborn.

### Round 24: the big push (2026-12-02)
The designer: "there's no agent limit broski." On the options: unit creator third pass "sure"; heroes refilm "sure. Better
preview videos for every ability showcase to show off the abilities better and make the dummies actually attack with
attacks. Not just omnipotent damage from nowhere. Projectiles are projectiles."; farming roguelike "no"; media player "meh".
And: "Get agents to make BUNCH OF ASSETS. Trying as hard to stay with the stuff we have now. A bunch of different swords in
different materials and qualities. Fire sword. Broken sword. Chipped. More interesting engraved swords, and so on. Great
sword. Rapier, the list goes on. So make a bunch of agents that are each on a huge pool of assets each. Like literally 1
just on swords another on cloaks, another on hats, another on facial hair."
Lanes: abil24 (previews), creator24 (plan, third pass), and asset pools a24-swords, -daggers, -axes, -blunt, -polearms,
-ranged, -casters, -shields, -hats, -cloaks, -facehair (extends folk.js), -body, -charms (rules ~/Dev/delve-wt/COMMON-assets24.md):
code generators in new js/gear-<pool>.js files, top-down in the heroes' style, not wired into the game yet.
The designer, then: "Sure make a bunch of enemy art. Really try to not produce low quality stuff. Take time on it cause
last time I let you go off on art on opus it was quite poor. Don't make any functionality." / "Yes on the room art and
obstacles art." Lead: art lanes on Fable (repeated Opus art failures), study-three-critique process, ~15-25 pieces
each, art only (~/Dev/delve-wt/COMMON-art24.md): e24-beasts, e24-folk (bandits NOT redone: already redone in round 19, the designer corrected the lead), e24-undead, e24-arcane,
r24-floors, r24-props-dungeon, r24-props-wild.
Lanes abil24 + video24 merged (0.68.0). abil24: the Book's previews: foes go straight for their target, a skeleton archer
replaces the slow orc at the back (real arrows), Rally Cry's stuns struck in view, the givers of friends' statuses in the
scene, Broadside's pack held by a friend; checker tools/abil24/check.mjs (86 -> 70 abilities flagged, 0 damage from
nowhere); 180 films of the 20 unreviewed heroes. video24: camera with more margin, a dead zone and a damped spring (peak
jolt 3.6 -> 0.26 px; `&vcam=old`), wide frames put both bars along the top split left/right, `&labels=0` hides only the
bars, openings `&intro=versus|callout|rollcall` (lead's pick versus, not default until the designer picks), end-of-fight
bars freeze (spider count, gladiator bar), long names shorten to "Bandit +2"; all 26 fights refilmed with and without bars.
0.69.0, the designer: "the previews in delve end to soon after showing off ability. Should have like a 1-2 second delay
more than what it has now." Every preview (abilities, traits, attacks, foe moves) now plays 1.5 s past its own end
before it starts again (js/preview-sim.js PREVIEW_HOLD); the checkers count the hold.

## Round 25 (2026-12-08): automated video posting
The designer: "Look into automated video posting. Handled by you". Research and plan in docs/VIDEO-POSTING.md; questions
in Riffle deck r25-posting. Lead's pick: YouTube Shorts first (no review since 2 Nov 2026, 100 uploads/day), Instagram
Reels second, TikTok drafts until its audit; nightly film + Riffle approval swipe before anything goes public. Nothing
built until the designer answers and makes the accounts.

## Round 25 (2026-12-08): the art redone with care
The designer: "I made a lot of comments on the art you did last pass. Wasn't entirely impressed. Some passed but barely.
I'm not going to finish reviewing the rest. Instead I want you to go back through everything and do it right. You can
have sub agents. ... So take your time and put care into them. No rushing. Compare to already approved work. ... If you
can think of anything else you can work on related to this project, go for it. ... I feel like a max of 10 opus agents is good."
Their comments on the round 24 decks, word for word: docs/riffle-log/2026-12-08-r24-art-answers.txt.
Lessons drawn (all lanes, ~/Dev/delve-wt/COMMON-r25-art.md): pictures through the game's own outline (no SVG morphology
filter); no line highlights or crescent shading, matte stays matte; paint lies flat; pieces line up and merge; held items
held like the heroes hold them, at the right size; effects (sparkles, school touches, glows, eye glows) are not baked:
an animated effect system (js/fx-touch.js) attaches to an `fxAnchor` every gear generator exports; readable not fussy
detail; creatures hands with no arms; animating parts separate (tails, tongue, modular pillars); start from the game's
existing art where it has one; props on the tile grid.
Lanes (10 Opus): r25-casters (+ effect system), r25-blades (swords, daggers), r25-heavy (axes, blunt, polearms),
r25-ranged, r25-guard (shields, charms), r25-wear (hats, cloaks, body, hair), r25-beasts, r25-folk (humanoids, undead),
r25-arcane, r25-rooms (floors, walls, props). Unreviewed round 24 art decks archived (replaced by round 25's).
Also from the answers: video wide bars "Ability to name the team instead of just saying who it is."
- 0.70.0 (lead): video side bars take a team name: scenario "team": {"blue","red"} or &team_blue= / &team_red=; it replaces the list of kinds, the faces stay. Films docs/clips/team25/.
- 0.71.0: lane r25-ranged merged: ranged pool redone (game renderer pictures, arrows from the game arrow with own outline); js/parts.js: data-ink="own" / data-follow parts (opt-in) and a smoother outline at big sizes.
Round 25 lanes all merged (2026-12-08/09), every picture checked by the lead, decks sent: r25-ranged (0.71.0: parts.js own-outline parts + smoother big outlines), r25-beasts (stag sent back once: antlers on the skull; toad and bear claws), r25-guard, r25-wear (pools cut hard: quality over count), r25-blades, r25-arcane, r25-folk, r25-heavy (22 families), r25-casters (+ js/fx-touch.js animated school effects; fire embers and frost outline sent back once), r25-rooms. No art wired into fights yet.
Polish pass started on each lane's self-named weakest pieces (p25-foes, p25-fx, p25-rooms, p25-gear), updating the same decks.
Polish pass merged (p25-fx, p25-foes, p25-rooms, p25-gear), decks resent with a "Polished" before/after card. Open for the
designer: sporeling (four tries, unchanged: a face or a different mushroom?), the crown's new velvet cap, the war bear's
cloth caparison instead of steel, and two one-line game changes left unmade: render.js floor pad 48 -> 56 (door crowns
flush with walls) and a per-place void colour (sea all round the ship deck).
- 0.71.1 (lead): the offline cache leaves out art/r24 and art/r25 (libraries not loaded by the game; ~4 MB less to download).
Lead, "Lots of credits left. Find something to do": two bench pages from round 25's art, nothing in fights changed.
zoo.html (lane zoo25): every r25 foe and prop at game size by family, moving parts animated (tail springs, toad tongue,
scorpion strike, centipede crawl, wings), iron golem head/hand builder, elemental heads, fx-touch idle effects.
dresser.html (lane dress25): dress the plain person in any mix of the r25 gear, school effects animated, idle/attack
poses, random with kept slots, share codes; gear-body.js wearBody tunic bug fixed, gear-casters dressFolk stacks.
Known for wiring later: casting items' arm-r-weapon part isn't posed by poseFor. Links from lab.html. 0.71.3.

## Round 26 (2026-12-09): holds and attack motions
The designer, word for word, after the Dresser: "Oh I don't like how the weapons animate when they attack or if I like
where the hands are held, play around with that. Aswell as alternative draw rules like hands and weapon above body always
and with its own outline separately, but maybe held further from body". Lane hold26: labelled hold and attack variants
behind ?hold= / ?atk= (game and Dresser), filmed with sword+shield, two-handed axe, spear, staff, bow. Also running:
fix26 (door crowns flush, sea void, casting items follow the arm, behind switches) and spore26 (sporeling options).
- 0.71.4: lane fix26 merged: ?floorpad=56 (door crowns flush), ?seavoid=1 (a place sets its own void colour; no current room does), casting items arm-*-weapon follow their arm (no art changes).
- 0.72.0: lane hold26 merged: js/hold.js, ?hold=a..e (on top with own outline, held out 7/14, hands on top) and ?atk=a..c (weighty, arc) in game and Dresser; default unchanged. Lead pick: hold c + atk c.
