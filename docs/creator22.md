# Unit creator and peasant to role: the plan (round 22, lane creator22)

A plan only. Nothing in the game changes this round. The picture of the role web is `docs/creator22-web.svg`
(a still of it: `docs/clips/creator22/web.png`).

Asked before: in round 16 (2026-11-23) a "Unit maker" was pinned in Riffle Misc ("Pinned: more ideas"): *"Make a unit
from the parts and abilities the game already has: pick a body, a weapon, a kit, a look, then fight with it. About 15
to 25 hours."* It was pinned with the rest of that card and never answered or started. What you ask for now is much
bigger than that card: weapons built from parts, skills tied to weapons and gear, peasants that grow into roles, and a
graded wardrobe. So this plan starts fresh and keeps the old card's idea as its first playable step.

---

## 1. What I understand you want

- **Fewer fixed unit types.** In place of 60 heroes that are each one fixed thing, one kind of unit: a person.
- **Everyone starts as a peasant** (the plain person from round 19: sack tunic, farm tool) and grows over levels into
  a role. You can follow one peasant's whole story, from pitchfork to powerful mage.
- **What a unit is comes from what it holds, what it wears and what it has learned.** Its look comes from the same
  things, so you can see what it is.
- **Weapons are built from parts.** Your example: the Warhelm's "throw the hammer and jump after it", but on a trident
  that comes back to the hand and drags the enemy it hit, with a water theme. The same throw on a different weapon
  does a different thing.
- **Two kinds of skills:** ones that need a weapon or a piece of gear (a shield move needs a shield), and ones the unit
  just knows whatever it holds.
- **A much bigger wardrobe and weapon pool, in grades:** wooden sword, crude knight armour, better knight armour, good
  iron armour, then legendary iron or dragon-scale. Real new shapes at each step, not recolours.
- **A web, not trees:** lines don't all need the same number of steps or pieces, and pieces and roles can be shared
  between lines.

## 2. The model

A unit is four things: **its body** (the look it was born with), **its gear** (what it holds and wears), **its skills**
(what it has learned) and **its level**.

### Body (the look you choose)
Build, skin, hair style and colour, beard, jewellery: the round 19 plain-person layers, already in the game (7 builds,
7 skins, 20 hair styles, 9 hair colours, 10 beards, 11 jewellery pieces, 6 tunics in 9 cloths). The round 20 colour
picker (hair, skin, main and second gear colour, brightness kept) colours the gear.

### Gear slots
Seen from above, a unit shows its head, its shoulders and chest, its back and two hands. So the slots are:

| slot | examples |
|---|---|
| Head | hood, straw hat, pot helm, kettle helm, great helm, horned helm, circlet |
| Body (chest and shoulders) | sack tunic, padded coat, leather jerkin, mail, plate, robe |
| Back | cloak, quiver, pack, pelt, wings (rare, legendary) |
| Main hand | a weapon, or a two-handed weapon that fills both hands |
| Off hand | shield, dagger, torch, book, lantern, or empty |
| Charm | the trinkets we already have (1 or 2), not drawn |

Pieces of different lines mix: an iron helm over a robe is allowed, and it shows.

### Weapons built from parts
Every weapon has four parts. The first two are art; the last two are rules (and effects you see in the fight).

1. **Family**: how it is held and how its plain attack moves. Sword, greatsword, dagger, axe, hammer or mace, spear,
   trident or fork, scythe, bow, crossbow, sling, staff, wand, shield, fists, farm tool. Each family already has its
   motion in the game (swing, thrust, draw, cast, throw, punch).
2. **Make (grade)**: wooden, crude, iron, fine, legendary. Sets the numbers (damage, weight, reach) and the shape.
3. **Head**: what the weapon does when a skill sends it out. Examples: *returns* (comes back to the hand),
   *hooked* (drags what it hits), *barbed* (sticks and tethers), *weighted* (the thrower leaps after it and slams),
   *bouncing* (goes on to a second foe), *spinning* (circles the thrower).
4. **Theme**: none, fire, frost, water, storm, earth, wind, holy, shadow, poison. Adds that status to its hits
   (burn, chill, soaked, shock...) and colours its trail and hit marks.

**Your trident, built from parts:** family *trident*, make *iron*, head *hooked + returns*, theme *water*. Its skill
**Hurl** throws it; the head decides what happens next: it bites the first foe, comes back to the hand and drags that
foe along, soaking it. The same skill with a *weighted* hammer is today's Skull Splitter (throw, leap, slam); with a
*returns* axe it is the Stormhammer's out-and-back; with a *barbed* harpoon it is Reel In. All four pieces of
behaviour already exist in the game today on separate heroes, so this is a rearrangement, not a new invention.

### Skills
- **Weapon skills**: belong to a weapon family (Spear: Hurl, Brace, Impale, Sweep). Learned by levelling up with that
  family in hand; usable only while holding that family. 47 of today's 180 abilities are already marked as done with
  the weapon (they stop when a unit is disarmed), so the first sort is half done.
- **Gear skills**: come with worn gear. A shield gives Shield Bash, Guard, Hold the Line, Shield Wall. Heavy armour
  gives Unmovable or Last Stand. A bear pelt gives Maul and Bear Claws (the Bearskin's paws already live on his hands).
  Take the gear off and the skill goes quiet.
- **Free skills**: the unit's own. Rage, Leap, Roll, Rally, healing, and the spells. Kept whatever it holds.
- **Spells are free skills**, so a knight can learn one; a **focus** (staff, wand, orb, book) is the caster's weapon
  family: it adds its theme to spells and shapes them (a staff makes bolts heavier, a wand quicker).
- **Slots in a fight: three abilities and one trait**, as now. A unit can know more than three and picks which three
  to carry. The fight's brain, the screens and the balance tools are all built around three plus a trait.

### How the look follows
The body is drawn first, then body armour, head, back, then the hands with what they hold (weapon behind the
shoulder and forward, hands turned to the handle: the round 3 and 4 rules). A theme shows on the weapon as an effect
(a wet sheen and drips for water, embers for fire) and in the hit marks, not as a recoloured sprite. So a unit's
picture answers "what is it?" at a glance: a peasant in a pot helm with a trident is visibly different from a knight
in plate with a longsword.

## 3. Peasant to role

![the role web](clips/creator22/web.png)

(Source: `docs/creator22-web.svg`.) The same web as a list; "also from" marks an overlap:

```
Peasant (level 1)
├─ Militia (3) ─┬─ Knight (6) ─┬─ Paladin (10)       also from Priest
│               │              └─ Warlord (10)
│               └─ Guard (6)   ── Bastion (10)        Guard also from Brawler
├─ Brawler (3) ─┬─ Barbarian (6) ── Berserker (10)
│               └─ Monk (6)                           (stops here)
├─ Farmhand (3) ┬─ Reaper (6)                         (stops here)
│               └─ Tinker (6) ── Engineer (10)        Tinker also from Hunter
├─ Hunter (3) ──── Ranger (6) ── Tide Hunter (10)
├─ Cutpurse (3) ┬─ Rogue (6) ── Assassin (10)
│               └─ Duelist (6)                        (stops here)
├─ Hedge-witch (3) ┬─ Druid (6)                       (stops here)
│                  ├─ Occultist (6) ── Necromancer (10)   Occultist also from Cutpurse
│                  └─ Mage (6) ─┬─ Archmage (10)      Mage also from Acolyte
│                               └─ Spellblade (10)    also from Knight
└─ Acolyte (3) ─── Priest (6)
```

- **Levels**: a peasant fights as a peasant from level 1. At **level 3, 6 and 10** it reaches a **calling**: the game
  offers two or three roles next to it on the web, leaning towards what it has used and worn (a peasant that has
  fought with a spear and a shield gets Militia offered first). You pick; in videos and survivors mode the game picks.
- **What a calling gives**: a trait, a small lean in its numbers (more health, more speed, more spell power), opens
  that role's skill list for the next level-ups, and opens that role's look pieces in the shop.
- **Every level between callings** gives a skill point as now: a new skill, a tier on a skill, or a stat node.
- **Overlap (the dashed lines)**: Mage can be reached from Acolyte or from Hedge-witch; Paladin from Knight or from
  Priest; Tinker from Farmhand or from Hunter; Guard from Militia or from Brawler; Occultist from Hedge-witch or from
  Cutpurse; Spellblade from Mage, or from Knight.
- **Uneven depth**: Reaper, Monk, Druid, Duelist stop at level 6 and grow in skills after that. Mage goes on to
  Archmage. No line has to be as long as another.
- **Elements are themes, not roles**: a Mage of fire and a Mage of frost are the same role with a different theme.
  That alone folds the Pyromancer, Frost Mage, Storm Mage, Water Mage, Air Mage and Earth Mage into one role.
- **The role's name** is the web's name plus the theme when there is one: "Ember Knight", "Tide Hunter", "Frost
  Mage". The unit's own name is separate and yours (or a commenter's).

## 4. The gear grade web

### The armour line you described (body slot, with the helm beside it)

```
 sack tunic ── padded coat ── crude knight armour ── knight armour ── good iron armour ──┬── legendary iron
 (peasant)     (Militia)      (mismatched plates,    (matched          (full plate,        │   (gilded trim, crest)
               straw hat      rope ties, pot helm)   pauldrons,         fluted, visored     │
                                                     kettle helm)       great helm)         └── dragon-scale knight armour
 leather jerkin ── studded leather ── scale coat ───────────────────────────────────────────────┘   (scales, horned helm)
 (Hunter)          (Ranger)           (shared with Tide Hunter, Duelist)
```

The dragon-scale armour is reached from the iron line **or** the leather line: one art piece, two ways in. That is the
overlap you described.

### The sword line

```
 wooden sword ── crude iron sword ──┬── arming sword ── knight's longsword ──┬── legendary rune blade
 (peasant)       (notched, wrapped   │   (clean cross)   (long, fuller,        └── dragonbone blade
                  grip)              │                    big pommel)
                                     ├── cutlass ── sabre                 (Cutpurse, Duelist)
                                     └── greatsword (two hands)           (Barbarian, Warlord)
```

The crude iron sword is the shared root of three lines. The cutlass line stops at two steps; the longsword goes to
five.

### How many art pieces

| kind | pieces | already in the game (lifted out of today's heroes) | new |
|---|---|---|---|
| Weapons (about 15 families, 2 to 5 grades each) | ~50 | ~25 (swords, hammers, spears, bows, scythe, fork, spade, sickle...) | ~25 |
| Body armour and robes | ~20 | ~6 | ~14 |
| Helms, hats, hoods | ~20 | ~6 | ~14 |
| Backs (cloaks, quivers, pelts, wings) | ~8 | ~4 | ~4 |
| **Total** | **~100** | **~40** | **~60** |

Because the slots mix, 20 bodies x 20 heads x 8 backs make thousands of looks from about 50 wearable pieces, and every
weapon goes with every look.

### Keeping the pool manageable, without recolours
- **A grade step must change a shape you can see from above at game size**: the helm's outline, the pauldrons' size
  or count, a crest, a plume, a cape. If two grades would differ only in colour, they become one grade.
- **Colour is never a grade.** The colour picker (main and second colour) is the player's, on any piece. A theme is an
  effect on the weapon (sheen, drips, embers) and in the hit marks, and is named as an effect, never shown as a new
  item.
- **Lines share pieces** (the dragon scale, the crude sword, the scale coat), so a new line costs only its own steps.
- **One line first.** The knight armour line and the sword line get drawn as one board on the peasant body, at game
  size and close up, and you approve the look of a grade step before the other ~55 are drawn.

## 5. The 60 heroes, balance, fights, campaign, video

### The 60 heroes
- **Most become roles, themes or skill sets.** Paladin = Knight + Priest. Tower and Bulwark = Guard. Archer, Huntress,
  Trapper, Falconer = Hunter and Ranger. Pyromancer, Frost, Storm, Water, Air and Earth Mage = Mage with a theme.
  Necromancer, Warlock, Cultist, Witch = Occultist and Necromancer. Cleric, Seer = Priest. Druid, Shaman = Druid.
  Twinfang, Bandit, Shade, Ninja = Rogue and Assassin. Dame, Pirate, Gladiator, Samurai = Duelist. Wildmane,
  Berserker, Bearskin, Warhelm = Barbarian and Berserker. Monk = Monk. Haymaker, Digger, Grandpa Sickle, Granny
  Reaper, Beekeeper, Chef, Slinger = Farmhand and Reaper, the peasant's own first callings. Crossbowman, Marksman,
  Grenadier, Engineer, Alchemist, Plague Doctor, Quartermaster = Tinker and Engineer. Harpooner = Tide Hunter.
  Old Guard = Warlord. Warden = Guard (chains as a weapon family). Bard = a Cutpurse or Acolyte line with an
  instrument as its focus.
- **Their 180 abilities become the skill pool**, sorted into weapon, gear and free skills.
- **Each of today's heroes is kept as a preset**: a ready-made look, gear and three skills you can load in the
  creator, fight in tournaments, or hire as a veteran. Their drawings stay for the presets.
- **About eight stay unique named heroes** because what makes them isn't gear: Werewolf, Clockmaker, Jester,
  Enchantress, Telekinetic, the Mob, Valkyrie, Griffon. They can be rare recruits or "legendary" opponents.

### Balance
Today's balance is one number table per hero, measured with the tournament tools. Open combinations can't be tuned
hero by hero, so balance moves to **the pieces**: each weapon family, grade, armour piece and skill has its numbers in
one table, and strength is measured by **random-build tournaments** at each level (hundreds of random legal builds,
the same six formats as round 20b). The aim is the same as round 20b: any sensible build at a level sits near the same
strength. Rules keep the worst stacks out: one shield, two-handed weapons fill both hands, heavy armour slows walking
and stretches spell cooldowns a little, skill tiers cost more the higher they go.

### Fights
The fight itself doesn't change: a unit built from parts fights like any hero now (same brain, same moves, same
dashes, same statuses). Its numbers and plain attack come from its gear instead of a hero sheet.

### Campaign
Levels are already permanent and already give skill points, so peasants slot straight in. The camp hires peasants
cheaply; the shop sells gear up to the grade of the deepest dungeon beaten; the legendary pieces drop only from
bosses (the Cinder Drake drops dragon scale). Callings happen at camp after a run. Old saves keep their heroes as
presets.

### The video goal
This is where it pays most. A **"follow the peasant" series**: a commenter's name goes on a peasant (the comment tool
from round 20 already queues names), and each video shows that peasant's next fights; at a calling the look changes
in the fight (new helm, new weapon), which tells the story without words. **Peasant tournaments** where every entrant
starts equal and levels between rounds. A visible grade change is the "level up" moment, so the grades must read at
video size.

## 6. Risks and what's hard

- **Balance of open combinations** is the biggest. Some mixes will be far too strong (a pull plus a big area slam plus
  a stun). Random-build tournaments find them; the piece tables and the stacking rules fix them. It will take several
  rounds and never be perfect; presets stay balanced as today.
- **Art cost and send-backs.** About 60 new pieces, and grades that must read at game size (a hero is about 19 pixels
  on the road, bigger in battle). The approved-board-first rule above is there so we don't draw 60 pieces in a style
  you send back.
- **Weapons in hands.** Today each hero's weapon is drawn into its hand. Lifting it out to its own piece has been done
  twice (the Warhelm's hammer, the Bearskin's club) and works, but every weapon needs a grip point and a tip, and
  two-handed ones need both hands placed.
- **iPhone 11.** Each distinct look is turned into pictures once and kept, like a hero kind now. A fight with 20
  distinct looks costs the same as 20 different heroes today. Fine for battle mode; survivors mode with many peasants
  needs a limit on distinct looks per fight (similar units share one).
- **The fight brain choosing skills** is already solved for fights (each skill scores how worth using it is now).
  New is a brain for **choosing a build** at level-ups and callings for auto play and videos: it should keep a
  unit's story coherent (a spear user keeps growing into spear things) with a little seeded personality.
- **Composed skills need their own "worth using now" judgement.** For a skill whose effect depends on the weapon's
  head, the judgement has to come from the parts too (how far it reaches, whether it pulls, how wide it hits). This is
  the hardest code in the plan.
- **Identity.** The 60 heroes have personalities (their blurbs, their jokes). Generic peasants can feel bland. Presets,
  names from commenters and the visible story keep the character.
- **Size.** This changes what the game is. Doing it as a battle-mode creator first lets the campaign stay as it is
  until the creator feels right.

## 7. Staged build plan

Each stage is playable and filmed. Agent-hours are rough.

| stage | what it builds | what you see | hours |
|---|---|---|---|
| 0 | **The look of grades.** The knight armour line and the sword line drawn on the peasant body, close up and at game size. Nothing wired. | One board per line, full size, for you to approve the step size and style. | 8 to 12 |
| 1 | **The dresser.** A unit drawn from body + helm + armour + back + weapon in hand. Ten existing weapons lifted out of today's heroes into their own pieces. | A film of six dressed peasants fighting rats with plain attacks; a lab page to dress one. | 15 to 20 |
| 2 | **Gear makes the numbers.** Weapon family and grade set the plain attack (motion, reach, speed, damage, sharp or blunt); armour sets health and armour. | A film: the same peasant with eight different weapons against dummies; a peasant tournament. | 12 to 18 |
| 3 | **Skills from the pool.** Today's 180 abilities sorted into weapon, gear and free; any three plus a trait on a built unit; skills stop working without their gear. | The Paladin rebuilt from parts fights like the old Paladin (same film side by side), and a mix nobody had (Shield Bash + Fireball + Roll). | 20 to 30 |
| 4 | **Weapons from parts.** Heads (returns, hooked, barbed, weighted, bouncing, spinning) and themes (water, fire, frost, storm, holy, shadow, poison). Your trident first. | A film of Hurl with the water trident (bite, return, drag, soak), then the same skill with a hammer and an axe. | 25 to 35 |
| 5 | **The creator screen.** Look, gear, skills, a preview fighting a dummy; units saved. | Making a unit on the phone, start to fight. | 15 to 20 |
| 6 | **Peasant to role.** Levels, callings at 3, 6, 10, the role web, role names, the build brain for auto play. | A film of one named peasant from level 1 to 12 across several fights, the look changing at each calling. | 20 to 30 |
| 7 | **Balance by pieces.** The piece tables, random-build tournaments, presets measured against them. | A report: strength spread by level, the combos found too strong and what changed. | 15 to 25 |
| 8 | **The rest of the wardrobe.** The other ~50 pieces, in batches by line, a board per batch. Can run beside stages 2 to 7. | Boards, then the pieces in fights. | 50 to 90 |
| 9 | **Into the campaign.** Hire peasants, shop grades by dungeon, legendary drops from bosses, old saves kept as presets. | A run from the camp with two peasants. | 15 to 20 |
| | **Total** | | **about 195 to 300** |

The round 16 "Unit maker" estimate (15 to 25 hours) covers roughly stages 1 and 3 with today's art; the rest is what
this round's ask adds.

## 8. Open questions, each with my pick

1. **Do the 60 heroes stay?** Pick: as presets (load, fight, hire as veterans); new units start as peasants; about
   eight that aren't gear (Werewolf, Clockmaker, Jester, Enchantress, Telekinetic, Mob, Valkyrie, Griffon) stay unique.
2. **Who picks the role?** Pick: at levels 3, 6 and 10 the game offers two or three roles next on the web, leaning to
   what the unit used and wore; you choose; videos and survivors mode choose for you.
3. **Do spells need a staff?** Pick: no. Spells are learned and kept; a focus (staff, wand, orb, book) adds its theme
   and shapes them. A knight can learn one spell.
4. **How many skills in a fight?** Pick: three abilities and a trait, as now. Units can know more and choose which
   three to carry.
5. **Can gear be swapped freely?** Pick: yes, at camp. Weapon and gear skills only work with that gear on. The role
   stays (it's the unit's story); a later calling can branch into an overlap role.
6. **Can players assemble weapons from parts?** Pick: weapons are found or bought whole (a "Tide Trident"); a forge
   at camp swaps one part (the head or the theme) for gold. Fully free assembly would break balance and make finds
   less special.
7. **What counts as a new grade in art?** Pick: a shape change you can see from above at game size (helm outline,
   pauldrons, crest, cape). Colour is never a grade; themes are effects on the weapon.
8. **Where does gear come from?** Pick: the camp shop sells up to the grade of the deepest dungeon beaten; legendary
   and dragon-scale pieces only drop from bosses.
9. **Heavy armour on a caster?** Pick: allowed, and it shows, but heavy armour slows walking and stretches spell
   cooldowns a little, so a plate mage is a choice, not free.
10. **Where does it go first?** Pick: battle mode and the video tools first (stages 0 to 7); the campaign moves to
    peasants only once the creator feels right.
11. **How is a role named?** Pick: the web's name plus the theme ("Tide Hunter", "Ember Knight"); the unit's own name
    is separate and can be a commenter's.

---

## Lane report (creator22)

- "Don't make this yet just plan it out": done as a plan; nothing in `js/` changed.
- "Tell me if you get what I mean": section 1 says it back in seven lines, and is the first card of the deck.
- "any look": section 2, Body. "any combination of weapons": section 2, slots and weapons from parts.
  "skills ... dependent on the weapons you use or worn equipment" and "skills ... independent of your weapons":
  section 2, Skills. "very component based weapons" and the trident example: section 2, Weapons built from parts.
- "less discrete unit types ... start off as peasants and evolve over levels into a role": section 3 and the web
  picture; section 5 for where the 60 heroes go.
- "much larger wardrobe and weapon sprite pool ... wooden swords ... dragon scale knight armour": section 4.
- "a web not every thing needs its own tree with the same number of leaves (art), there can be overlap": sections 3
  and 4 (uneven depth, shared pieces, two ways into a role or a piece).
- The earlier unit builder: round 16's pinned "Unit maker" card (quoted at the top). Pinned, never answered or built.
- Files: `docs/creator22.md` (this), `docs/creator22-web.svg` and its maker `tools/creator22/web.py`,
  `docs/clips/creator22/web.png` (the still, for Riffle), `tools/riffle/decks/r22-creator22.json` (draft deck, not
  sent). No game files added.

## Notes for the builders (code grounding)

- Heroes: `js/heroes.js` (+ heroes2, heroes3, heroes-water): 60 heroes, each 1 attack, 3 abilities x 3 tiers, 1
  trait; `role`, `stats`, `weapon` (edge kind, 21 of 60 set), `style` (hand, slam, tip). The skill web `treeFor(id)` is
  generated from the three abilities, so any three abilities get a web for free.
- Kits: abilities are `{ score, use }` by id in kits.js / kits2.js / kits3.js / kits-charm.js / kits-water.js;
  damage reads the unit (`dmgOf(u, k)` off `u.def.dmg`), so most are already gear-agnostic. About 17 places check
  `u.kind === '<hero>'` (mostly kits2.js) and need a gear check instead.
- The trident's pieces exist: `hammerThrow` (out and back, `back`/`catchBy`, homing), `skullSplitter` (throw, leap,
  slam), `reelIn` (harpoon, tether, drag), the Water Mage's soak (`kits-water.js`). Projectiles carry `onHit`, `home`,
  `back`, so a head is an `onHit` / `land` module.
- Shared movement library precedent: `js/dashes.js` (six dashes as parameters, used by heroes and foes).
- Weapon skills list: `tags.js WEAPON_ABILITIES` (47) already marks abilities done with the weapon in hand.
- Drawing: `js/parts.js` splits an SVG into `#back`, `#body`, `#arm-l`, `#arm-r`, `#front`; weapon parts named
  `arm-r-<weapon>` already pose with the hand (`render.js WEAPON_PART`, the Warhelm hammer and Bearskin club in
  `art/heroes/r12/`); `bareArm` already separates a hand from its weapon. `js/folk.js` writes a whole figure in code
  from layers and `folk:` urls are rigs like any file: the dresser is folk plus gear layers. `js/tint.js` colours
  channels with brightness kept.
- Progression: `js/save.js` / `js/progress.js`: permanent levels, a skill point per level, trinkets bought with gold
  (1-2 slots), gems unused.
- Balance: `js/herotune.js` POWER table per hero; tools/herobal20 and tools/tourney20 measure; a piece table would
  sit beside it, and the presets keep their per-hero rows.
- Art rules from the designer's past notes: weapons forward, behind the shoulder, not on top; shields a special case;
  hands rotated to match the handle; weapons not too small, long handles held low; no slight recolours as new
  designs; change only what's asked.
