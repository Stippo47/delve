# Unit creator, second pass: the labels redone (round 22, lane creator22b)

A plan only. Nothing in the game changes. The first pass (`docs/creator22.md`) stays as it was.

**What changed since the first pass, and why.** You said: "The web vibe is right. The actual labels are more wrong",
then gave the reasons. So:

| first pass | this pass | because you said |
|---|---|---|
| A role name at level 3 ("Hunter" straight from the peasant) | Levels 1 to 5 are **visible gear steps** with no name; the **base role** lands at level 6, a **branch** at 12, the **honed** role at 18 | "a peasant with a crude bow, then a ok bow, then maybe a hood, then a good bow, then a good hood, just to get to a base archer, then the archer can spread out" |
| Today's 60 heroes spread across all rings as equals of the first split | A **new roster**: plain bases (Soldier, Archer, Thief, Apprentice...), plain branches, and **58 of the 60 heroes as the honed outer roles** | "the base splits to be quite generic and simple sounding. As they branch out they become more complex and focused on an element more. Honed." |
| A round web with seven families | A **flat triangle**: Knight, Rogue, Mage at the corners; the angle is a role's mix, the distance out is how honed it is | "Web might need to be 3d, rogue, knight, and mage as each axis." |
| Weapons as a free list | A **weapon map of neighbours**: cheap to move to the next one, far moves go through the ones between | "U can't move from a spear to to axe easily but a spear to halbert to axe makes more sense" |
| Fire, frost, water... as loose "themes" | **Schools of magic**, Elemental being one school with six elements inside it to focus on | "Elemental would be its own school and you can focus on a magic type more. Radiant/blessing magic is another, then necromancy/dark..." |
| One kind of tag | **Five layers**: triangle spot, purpose, fighting style, weapon traits, school | "There are multiple levels to it. Magic for magic wielders, fighting styles, sharp vs blunt weapons, fast vs slow, aoe vs single target, etc." and "Support vs defence vs utility vs attack" |

What still holds from the first pass, unchanged: the gear slots (head, body, back, main hand, off hand, charm), weapons
built from parts (family, grade, head, theme: the theme is now a school touch), the trident example, the grade art rule
(a grade step changes a shape seen from above; colour never counts), three abilities and a trait in a fight, today's
heroes kept as presets, swap gear at camp, battle mode before the campaign. Section 9 has the updated stage plan.

Pictures (full size, each one checked): `docs/clips/creator22b/*.png`; their sources `docs/creator22b/*.svg`, drawn by
`tools/creator22b/*.py` (roster data in `tools/creator22b/roster.py`), stills made by `node tools/creator22b/png.mjs`.

---

## 1. Many small steps before a name

Every level from 1 to 5 adds **one piece you can see**. The unit is still called "Peasant". When the kit adds up, at
level 6, it gets its **base role** name. After that the steps keep coming (one visible piece every other level, skills
in between), with a **branch** name at 12 and a **honed** name at 18.

Four ladders, one per corner plus the archer you described. The yellow outline is the new piece at that level. These
are top-down sketches of *which shape changes*, not the art.

![archer ladder](clips/creator22b/ladder-archer.png)
![soldier ladder](clips/creator22b/ladder-soldier.png)
![apprentice ladder](clips/creator22b/ladder-apprentice.png)
![thief ladder](clips/creator22b/ladder-thief.png)

| level | Archer line | Soldier line | Apprentice line | Thief line |
|---|---|---|---|---|
| 1 | crude bow (bent stick) | wooden sword | walking stick | kitchen knife |
| 2 | an ok bow (longer, smooth) | padded coat (quilted, bulkier) | hood (the same piece as the archer's) | face scarf (tails behind) |
| 3 | hood | pot helm | a book in the off hand | second knife |
| 4 | quiver on the back | plank shield | robe (long round hem) | hood |
| 5 | good bow (recurve tips, wrapped grip) | crude iron sword (notched) | carved staff (knob) | leather vest |
| 6 | good hood with dagged mantle = **Archer** | crude knight armour (mismatched plates) = **Soldier** | pointed hat = **Apprentice** | short cape = **Thief** |
| 8 | leather jerkin | kettle helm | mantle | a real dagger |
| 10 | longbow | iron shield | crystal staff | deep cowl |
| 12 | cloak = **Hunter** | knight armour (matched pauldrons) = **Knight** | school tome = **Elementalist** | matched daggers = **Sneak** |
| 15 | studded leather | good iron, tabard | flame-head staff | ragged cloak |
| 18 | frost-tipped bow = **Ranger** | sun shield = **Paladin** | ember-hemmed mantle = **Pyromancer** | curved fangs = **Twinfang** |

- **Pieces are shared.** The hood is one piece on the archer, the apprentice and the thief. Most early pieces are farm
  and village things, so the first steps of every line are cheap to draw.
- **The order isn't fixed.** The game offers two next pieces at each early level (say "a hood" or "a quiver"); the one
  shown is just one path. What the unit holds and wears decides which base role it reaches.
- **Where the early steps come from:** they are earned with the level (my pick, below), so a video can show a peasant
  growing without a shop visit. From the base role on, better pieces come from the shop and from drops.

## 2. The new roster

Three rings outside the peasant. Plain names close in, honed names far out. Today's heroes are the honed ring.

![triangle overview](clips/creator22b/triangle.png)

**Base, level 6 (7 roles, plain):** Soldier, Brawler, Archer, Thief, Tinker, Apprentice, Acolyte.

**Branch, level 12 (22 roles, plain; casters pick a school here):**

| base | branches |
|---|---|
| Soldier | Knight (shield and blade), Man-at-arms (two hands), Spearman (reach) |
| Brawler | Barbarian (fury), Farmhand (farm tools), Pugilist (brawling) |
| Archer | Hunter, Skirmisher (thrown), Sharpshooter (also from Tinker) |
| Thief | Sneak (twin blades), Brigand (dirty fighting), Duelist (also from Soldier) |
| Tinker | Brewer, Sapper (both kit) |
| Apprentice | Elementalist, Dark Mage (also from Acolyte), Mentalist (Mind), Illusionist (also from Thief), Minstrel (Song, also from Thief) |
| Acolyte | Priest (Radiant), Spirit Caller (Spirit), Occultist (also from Apprentice) |

**Honed, level 18 (58 roles: today's heroes, by their own names):** the close-ups, one per side, list every one with
its school or style and its second way in.

![knight side](clips/creator22b/triangle-knight.png)
![rogue side](clips/creator22b/triangle-rogue.png)
![mage side](clips/creator22b/triangle-mage.png)

| branch | honed roles (main purpose: A attack, D defence, S support, U utility) |
|---|---|
| Knight | Tower (D), Paladin (D S, also from Priest), Dame (D A, also from Duelist) |
| Man-at-arms | Old Guard (D A), Warhelm (A, storm, also from Elementalist), Warden (U) |
| Spearman | Bulwark (D), Valkyrie (S A, also from Priest), Harpooner (U A, water, also from Skirmisher), Gladiator (A U, also from Pugilist) |
| Barbarian | Berserker (A), Wildmane (A), Bearskin (D A, also from Spirit Caller), Werewolf (A, also from Spirit Caller) |
| Farmhand | Haymaker (U), Digger (U, earth, also from Elementalist), Grandpa Sickle (S), Granny Reaper (A, also from Dark Mage) |
| Pugilist | Monk (A D, also from Spirit Caller) |
| Duelist | Samurai (A), Pirate (A) |
| Skirmisher | Javelin Huntress (A), Slinger (U), Ninja (A U, also from Illusionist) |
| Hunter | Ranger (today's Archer hero) (A), Falconer (A), Trapper (U, also from Sapper) |
| Sharpshooter | Crossbowman (A D), Marksman (A) |
| Brigand | Bandit (U), Jester (U, also from Illusionist) |
| Sneak | Twinfang (A), Shade (A U, also from Illusionist) |
| Sapper | Grenadier (A), Engineer (A U), Quartermaster (S) |
| Brewer | Alchemist (A U), Plague Doctor (U S, also from Dark Mage), Chef (S), Beekeeper (S U) |
| Minstrel | Bard (S) |
| Illusionist | Enchantress (U) |
| Mentalist | Telekinetic (U A), Clockmaker (S U, also from Sapper), Seer (S U, also from Priest) |
| Elementalist | Pyromancer (A), Water Mage (S D), Frost Mage (U A), Storm Mage (A), Air Mage (U), Earth Mage (D U) |
| Dark Mage | Necromancer (A U) |
| Occultist | Warlock (A), Cultist (A S), Witch (U, also from Brewer) |
| Spirit Caller | Shaman (S), Druid (S U) |
| Priest | Cleric (S) |

- **Uneven on purpose.** Elementalist has six honed roles, Minstrel and Priest one each. Lines can grow later
  (a second Radiant role, a ring-4 Archmage who masters two elements) without changing the rest.
- **Not on the triangle:** the Griffon (a beast, not a person) and The Mob (a crowd of peasants: the peasant
  system's own joke). They stay unique heroes.
- **Renamed:** the Archer hero becomes **Ranger**, because "Archer" is now the base role. Everyone else keeps their name.

## 3. The triangle (and the 3D idea)

Knight at the top, Mage lower right, Rogue lower left. A role's **direction** from the middle is its mix (Paladin
leans knight with some mage; Duelist sits between knight and rogue). Its **distance** out is how honed it is: the
middle is plain and generic, the dashed ring is the heroes. Colour follows the mix (red knight, green rogue, blue mage).

Your 3D idea, drawn for comparison:

![3D comparison](clips/creator22b/triangle-3d.png)

With knight, rogue and mage as three axes, looking straight down the middle of the three axes gives *exactly* this
triangle. So the triangle is your 3D web seen from the front: nothing is lost, and it reads on a phone. Turned, the
3D view slides near and far roles over each other. My pick is the flat triangle (question card in the deck).

## 4. The weapon map

![weapon map](clips/creator22b/weapons.png)

- **The middle is the peasant's own tools** (pitchfork, billhook, sickle, hatchet, club, grain flail, walking stick,
  kitchen knife, sling, crude bow, wooden sword, bare hands). Every war weapon grows from one, which is also how
  history went: the billhook became the halberd, the grain flail the war flail, the pitchfork the military fork.
- **A line joins neighbours.** Spear to halberd to axe, your example, in yellow; spear straight to axe is far.
- **Practice carries:** using a weapon builds practice in it. Moving to the same weapon keeps all of it, to a
  neighbour half, two lines away a quarter, further nothing. So a spearman who wants an axe takes up the halberd first.
- **Skills ask for traits, not for one weapon** (section 5). Neighbours share traits, so they share most skills: the
  halberd is sharp, reaches and sweeps, so it can use some spear skills and some axe skills. That is why it is the
  bridge.
- The trident sits between the pitchfork, the spear and the harpoon. Your water trident is a trident with the
  returning, hooked head and the Elemental school's water touch.

**The same for armour:**

![armour map](clips/creator22b/armour.png)

Robes, leathers, iron and hides, light to heavy. Wearing heavier than you are trained for slows you and stretches
spell cooldowns; training carries to neighbours like weapon practice. Dragon scale is reached from the scale line or
the iron line (one piece, two ways in); gold pieces drop from bosses only.

## 5. The layers

Every skill and every role carries five layers. Each is short to say and each does a job.

![layers](clips/creator22b/layers.png)

| layer | what it is | the values | where it comes from |
|---|---|---|---|
| 1. Triangle spot | how you fight: armour and weight, speed and tricks, spells | knight, rogue, mage mix, and how far out | the base and branch roles taken |
| 2. Purpose | what a skill does for the team | attack, defence, support, utility | each skill has one |
| 3. Fighting style | how the hands are used | see the list below | what the hands hold, built by practice |
| 4. Weapon traits | what the weapon does on a hit | edge (sharp, blunt; spells are magic), speed (fast, mid, slow), reach (close, reach, far), spread (one target, line, sweep, area) | the weapon family and its grade |
| 5. School | magic's kind, for spells and weapon touches | the eight schools (section 6), an element inside Elemental | learned at the branch, for casters; any unit can learn a touch |

**Purpose is separate from the triangle.** A Radiant caster can be support (Cleric), defence (the Paladin) or attack
(Smite). A role's purpose is just the mix of its skills, shown as four bars; the level-up offer can lean to one
(a "lean" set per unit; videos pick it by personality). It never decides the role's name.

**Fighting styles** (ten, a starting list):

| style | hands | leans to | seeds from today |
|---|---|---|---|
| Shield and blade | one-hand weapon + shield | defence | Shield Bash, Guard, Hold the Line, Shield Wall, Shield Rush |
| Two hands | a great weapon | attack, sweeps | Great Sweep, Whirl, Shockwave, Cleave |
| Twin blades | two one-hand weapons | fast single-target | Backstab, Fan of Knives, Shadow Clones |
| Reach | a polearm | keep-away | Brace, Impale, Toss |
| Duelling | one blade, off hand empty or a dagger | parry and answer | Riposte, Disarm, Iaido, Challenge |
| Brawling | fists, grabs | close control | Flurry, Palm Strike, Pile On |
| Thrown | javelins, knives, hammers, nets, harpoons | reach with a return | Spear Lunge, Skull Splitter, Stormhammer, Reel In, Kunai Rain |
| Shooting | bow, crossbow, sling, gun | far single target | Barrage, Aimed Shot, Ricochet, Pinning Bolt |
| Fury | anything, light armour | attack while hurt | Rage, Unstoppable, Leap, Bloodied |
| Kit | flasks, bombs, traps, machines | utility | Brew Pools, Big Bomb, Jaw Trap, Deploy Turret, Supply Crate |

**How the layers steer what a unit learns.** A skill lists what it needs in layers, never a hero:
- Cleave: *sharp + sweep*. Any axe, greatsword, halberd or scythe can learn it.
- Shockwave: *blunt + slow*. Hammers and mauls.
- Reel In: *thrown style + hooked head*. Harpoons, and your trident with a hooked head.
- Consecrate: *Radiant school*. Any unit with Radiant, holding anything.
- Roll, Rally, Leap: *nothing*. Free skills anyone can take.

At each level-up the game offers three skills whose needs the unit meets now, weighted towards what it already uses
(most practice, most worn school, its purpose lean). So a spear user keeps being offered spear-ish things and its
story stays coherent; a unit that picks up a halberd starts seeing axe skills. Without the gear, a gear skill goes
quiet (as in the first pass). Today 46 of the 180 abilities are already marked as weapon skills, and the edge lists
(sharp, blunt per ability and per shot) already exist: about half of this tagging is done.

**How the layers show in the look:**
- Triangle spot: the overall kit (plate and helms toward knight, hoods and light leather toward rogue, robes toward mage).
- Fighting style: what is in the hands (shield, two hands on one haft, two blades, a pole, a sling).
- Weapon traits: the weapon's shape (blunt heads are round or flat, sharp ones edged; slow ones big; reach ones long).
- School: shapes on the focus, trims and hems (sun discs, bones, sigils, feathers, an element's head on the staff).
- Purpose: not drawn. It shows in what the unit does, and as four bars in its info panel.

## 6. Schools of magic

![schools](clips/creator22b/schools.png)

Six are yours; two are mine, marked. **Elemental is one school**: inside it a caster focuses on one element.

| school | what it does in play | statuses | look | seeds from today |
|---|---|---|---|---|
| **Elemental** | raw force; the elements mix (wet freezes faster, wet carries shock, water puts out fire, soaked foes fly further) | Burn, Wet, Chill/Freeze, Shock, Stagger (earth), knock-back (air) | the element on the focus head and hems: flame, drop, crystal, bolt, swirl, stone | the six elemental Mages; Warhelm (storm), Harpooner (water), Digger (earth), the Archer's Frost Arrow |
| **Radiant** | heals, shields, smites; more harm to the undead | Radiance | gold trim, sun discs, white cloth, a soft halo | Cleric, Paladin, Valkyrie |
| **Dark** (necromancy) | raises the dead, drains life, curses so the foe can't heal | Cursed, Bleeding | bone charms, skulls, green soul fire | Necromancer, Granny Reaper, Plague Doctor (overlap) |
| **Occult** (demonic) | pays with its own health for power, calls imps, hexes | Hex (frog), Cursed | horns, sigils, candles, red-violet flame | Warlock, Cultist, Witch |
| **Spirit** (shaman) | totems, spirit beasts, roots and growth, links friends | Entangle; spirit summons | feathers, masks, beads, pelts, teal wisps | Shaman, Druid; Bearskin, Werewolf, Monk (overlap) |
| **Illusion** | copies, swaps, charm, confusion, darkness | Charm, Confused, Fear | masks, mirror shimmer, doubled outlines | Enchantress; Shade, Jester, Ninja (overlap) |
| **Song** (mine) | sung buffs and sleep; it works by being heard, so Silence stops it and Deaf ignores it | Sleepy; buffs to friends | an instrument as the focus (lute, drum, horn) | Bard; the war-drum and choir foes |
| **Mind** (mine) | moves things and bends time; control with no element | Slowed, Lifted (both new names for what Slow Time and Levitate do now) | floating stones and gears, clock faces | Telekinetic, Clockmaker, Seer |

- **Focus inside Elemental.** An Elementalist (branch) casts the plain spells of any two elements. At the honed ring it
  commits to one (that's the name: Pyromancer, Water Mage...) and gets that element's big spells (Inferno, Water
  Cannon), keeping one other element's plain ones. Mixing is still possible, at the plain strength.
- **Why Song and Mind are their own.** Song already has its own rule in the game (sound and mouth tags: Silence stops
  it). Mind has three heroes that fit no other school and share a feel (moving and timing, not hurting).
- **Druid sits in Spirit**, not a Nature school of its own: roots, beasts and ancestors are all spirits of the land.
- **Not a school: kit.** Bombs, brews, bees and machines are craft, as `tags.js` already rules (the Alchemist's and
  Plague Doctor's flasks are chemistry, not spells). Kit is a fighting style.
- **A school touch on a weapon** (your water trident) is the first pass's "theme": a non-caster who learned a touch of
  a school puts its status on the weapon's hits, shown as an effect on the weapon (drips, embers), never as a recolour.

## 7. The 60 heroes, in short

58 become the honed ring under their own names (Archer renamed Ranger). Their 180 abilities become the skill pool,
tagged with the five layers. Each is also kept as a **preset** (ready-made look, gear and three skills) for tournaments
and old saves. Griffon and The Mob stay unique.

## 8. Risks (changes since the first pass)

- **More steps = more art.** The ladders need roughly 10 visible pieces per line to level 18. Shared early pieces
  (hoods, padded coat, farm tools) keep it down; estimate ~145 wearable and weapon pieces, ~45 lifted from today, ~100
  new (first pass: ~60 new).
- **Names held back to level 6** means early videos show "Peasant" for a while. The look changes every level, which
  is the story; the name is the payoff.
- **Tagging 180 abilities in five layers** is a sitting of careful work and easy to get subtly wrong. A table you can
  read and mark, before it's wired.
- **Practice and training** add numbers to balance. Kept to one rule each (halves per link).
- Everything else in the first pass's risks still stands (open-combination balance, weapons lifted out of hands,
  iPhone cost, the build brain, identity).

## 9. Staged build plan (updated)

Each stage is playable and filmed. Agent-hours are rough.

| stage | what it builds | what you see | hours |
|---|---|---|---|
| 0 | **The look of steps.** Your archer ladder (crude bow, ok bow, hood, good bow, good hood) drawn on the peasant body at game size and close up. Nothing wired. | One board, six figures, for you to approve the step size and style. | 8 to 12 |
| 1 | **The dresser.** A unit drawn from body + slots + weapon in hand; ten weapons lifted out of today's heroes. | Six dressed peasants fighting rats; a lab page to dress one. | 15 to 20 |
| 2 | **Gear makes the numbers.** Weapon traits (edge, speed, reach, spread) on every family; armour weight. | The same peasant with eight weapons against dummies. | 12 to 18 |
| 3 | **The layers.** The 180 abilities tagged with purpose, school (and element), style and trait needs, as a table for you first; then the learn rule (three offers that fit). | The table; the Paladin rebuilt from layers fights like the old one, side by side. | 20 to 30 |
| 4 | **The maps.** Weapon neighbours and practice; armour training. | A film: a spearman takes up the halberd, then the axe, keeping skills; one jumping straight to the axe loses them. | 8 to 12 |
| 5 | **Weapons from parts.** Heads and school touches; your trident first. | Hurl with the water trident, then the same skill with a hammer and an axe. | 25 to 35 |
| 6 | **The creator screen.** | Making a unit on the phone, start to fight. | 15 to 20 |
| 7 | **Peasant to role.** Gear steps to level 5, names at 6, 12, 18, the triangle, the build brain. | One named peasant from level 1 to 18, the look changing every level. | 20 to 30 |
| 8 | **Balance by pieces.** Piece tables, random-build tournaments by level. | A report: spread by level, combos too strong, what changed. | 15 to 25 |
| 9 | **The wardrobe.** The ~100 new pieces in batches by line, a board per batch; runs beside stages 2 to 8. | Boards, then the pieces in fights. | 80 to 140 |
| 10 | **Into the campaign.** Hire peasants, shop by dungeon, boss drops, old saves as presets. | A run from camp with two peasants. | 15 to 20 |
| | **Total** | | **about 235 to 360** |

## 10. Open questions, each with my pick

1. **Flat triangle or 3D?** Pick: the flat triangle. It is the 3D web seen from the front, so nothing is lost, and it
   reads on the phone.
2. **When does the name land?** Pick: base role at level 6, branch at 12, honed at 18; levels 1 to 5 are gear steps
   under the name "Peasant".
3. **Where do the early pieces come from?** Pick: earned with the level (two offered, one chosen; auto in videos).
   The shop and drops from the base role on.
4. **Today's heroes as the honed ring, under their own names?** Pick: yes, 58 of them (the Archer hero renamed
   Ranger); also kept as presets. Griffon and The Mob stay unique.
5. **The base and branch names** (Soldier, Brawler, Archer, Thief, Tinker, Apprentice, Acolyte; Man-at-arms, Pugilist,
   Sneak, Brigand, Brewer, Sapper, Mentalist, Minstrel, Spirit Caller...). Pick: these; rename any that feel off.
6. **Song and Mind as schools?** Pick: keep both (Song has its own rule already; Mind has three heroes no other
   school fits).
7. **Druid in Spirit, or a Nature school?** Pick: inside Spirit.
8. **How far does an Elemental focus go?** Pick: branch casts any two elements; honed commits to one and keeps one
   other at plain strength.
9. **Cost of switching weapons?** Pick: practice carries half per line on the map, so far jumps start from nothing.
10. **Purpose: its own layer?** Pick: yes, one per skill, a role shows the mix as four bars, separate from the
    triangle; a per-unit "lean" can steer the level-up offers.
11. **One fighting style at a time?** Pick: the style is whatever the hands hold now; skills of other styles the unit
    knows wait until the hands match.
12. **Bombs, brews and machines: a school?** Pick: no, kit (a fighting style), as the game already treats them.

---

## Lane report (creator22b)

- "The web vibe is right. The actual labels are more wrong": kept the web's look (one picture, rings, overlaps);
  replaced every label: new plain bases and branches, today's heroes moved to the honed ring (section 2, the four
  triangle pictures).
- "a peasant with a crude bow, then a ok bow, then maybe a hood, then a good bow, then a good hood, just to get to a
  base archer": the archer ladder uses exactly those five steps (plus a quiver, mine) to the base Archer at level 6;
  three more ladders for knight, caster, rogue (section 1, four ladder pictures).
- "the base splits to be quite generic and simple sounding... more complex and focused on an element more. Honed":
  section 2; the honed ring carries the schools and elements.
- "Web might need to be 3d, rogue, knight, and mage as each axis": the flat triangle with those corners, plus a 3D
  comparison picture; question 1.
- "U can't move from a spear to to axe easily but a spear to halbert to axe makes more sense": the weapon map with
  that path drawn, practice carrying by links; the armour map too (section 4).
- "Maybe having schools of 'magic'... There are multiple levels to it. Magic for magic wielders, fighting styles,
  sharp vs blunt weapons, fast vs slow, aoe vs single target": the five layers (section 5).
- "Support vs defence vs utility vs attack": the purpose layer, separate from the triangle, shown per role (section 5,
  the layers picture: Paladin and Cleric share Radiant but not a purpose; every honed role has its purpose lean in the
  section 2 table).
- "Elemental would be its own school... Radiant/blessing... necromancy/dark... occultist/demonic, spirit/shaman,
  illusion, and so on": the eight schools, your six plus Song and Mind marked as mine (section 6).
- Not done: no game code (plan only). The ladder figures are sketches of which shape changes, not art. Purpose
  splits per hero are my first read from their kits, not measured.
- Files: `docs/creator22b.md` (this); pictures `docs/creator22b/*.svg` and stills `docs/clips/creator22b/*.png`
  (triangle, triangle-knight, triangle-rogue, triangle-mage, triangle-3d, ladder-archer, ladder-soldier,
  ladder-apprentice, ladder-thief, weapons, armour, schools, layers); tools `tools/creator22b/` (roster.py, tri.py,
  ladder.py, maps.py, cards.py, png.mjs, deck.py); draft deck `tools/riffle/decks/r22-creator22b.json` (stack r22b,
  not sent). No game files added or changed.
