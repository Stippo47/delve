# Unit creator, third pass: a behaviour web, base weapons, more schools (round 24, lane creator24)

A plan only. Nothing in the game changes. The first two passes (`docs/creator22.md`, `docs/creator22b.md`) stay as
they were; this pass only changes what your answers on the second pass asked to change.

Pictures (full size, each one checked): `docs/clips/creator24/*.png`; their sources `docs/creator24/*.svg`, drawn by
`tools/creator24/` (`web.py`, `weapons.py`, `schools.py`, data in `common.py`), stills by `node tools/creator24/png.mjs`.

**Your answers this pass works from, word for word** (from `docs/riffle-log/2026-12-01-round22-and-late.txt`):

- Steps before a name: YES, "Right idea". The ladders: "Overall I like the vibe. I don't want anything to be too
  restrictive and for each level to have a purpose."
- The new plain roster: RETHINK. On the roster card: "It would be great to have our hero's be in the tree but it's
  feeing forced. Would be nice when it works out but don't try to force anything into place. Like a spearman to a
  Valkyrie just feels wrong. Unique hero's like the dame will mostly exits as a predefined character. This skill web is
  for a generic peasant to turn into a hero like one of our defined ones but not exact. A peasant man can get similar
  equipment and abilities as the dame, maybe with a cape instead and different colour palette/ hair/ and skin tone.
  Could treat the web more as a behavioural thing. Guilds the type of equipment and abilities they try to learn but
  doesnt limit them to certain selections. Imagine having a looting system and the characters who is more into ranged
  fighting will ignore the sword/ let someone else have it. Even if it's better than what they have, but maybe they find
  a really good dagger and their rest of their equipment/ abilities have good overlap with rogue playstyle so they
  switch from ranger to rogue which might lead them to a split ranger/rogue build or they go full occultist or jester."
- Heroes as honed roles: "Like I said separate/ not end goals/ more like guidelines. Griffon is a human…"
- Layers: YES, "Cleric so close to knight. Maybe the triangle categories are wrong."
- Triangle or 3D: IDK, "Circle?"
- When does a name land: "As soon as they get the weapon ig. Just a weak one"
- Weapon neighbours: "The base weapons should be stick, wooden club, slingshot, amber wand (simple weak sparks), and
  rock (lobbed attack) most things should be able to branch off from there. Like getting a wooden sword/spear/or stake
  (dagger base) from a stick. An axe can come from the club as well as hammers, bows from slingshots. Torch from stick
  or maybe club. For a weapon it may have levels of material/craftsmanship or variations/complexity. Material for a
  sword would go crude wood, wood, stone, copper, iron, etc. variations of a sword would go broadsword, machete,
  rapier. Broadsword could turn into great sword, machete into cutlas, and rapier into. Cutlas into a sabre. Maybe
  longsword into katana? Then you can get more interesting ones like kopesh, or hamberge great sword. I do think a
  spear would come before a pitchfork for example. "kitchen knife" would maybe come off of a "knife" base. Throwing
  knife, dagger, and kitchen knife can all come from knife. Maybe sai comes from dagger or knife. Throwing stars from
  throwing knifes. Overall I like your web"
- Schools: "Plague doctor, witch and alchemist might fall more under an alchemy school. Plants are more elemental than
  spirit. Werewolf and bearskin don't really fit. Hexes feels like it's own school as well. Occult should be demonic/
  maybe eldritch themed. Blood magic might even be its own school or class under occult with overlap. Mind is cool.
  I feel like we are missing schools/themes."
- Song and Mind: GO. Druid: GO, "Nature prob". Focus: "Idk yet". Base and branch names: "Tinker maybe."
  Earned early pieces, cost of a weapon switch, purpose as a layer, one fighting style at a time: GO.

**What changes, in one table:**

| second pass | this pass | because you said |
|---|---|---|
| A tree of named roles: 7 bases, 22 branches, 58 heroes at the end | **No tree.** A unit has a **spot** on a circle that moves with what it does, picks up and learns; its title is read off the spot | "Could treat the web more as a behavioural thing" |
| Heroes as the honed ring, each reached by a line | Heroes are **landmarks**: dots where their kit puts them, no lines, never a unit's name | "not end goals/ more like guidelines", "don't try to force anything" |
| A triangle: knight, rogue, mage corners | A **circle of six**: Guard, Strike, Hunt, Trick, Cast, Mend (the six roles the game already gives heroes) | "Cleric so close to knight. Maybe the triangle categories are wrong." "Circle?" |
| A name at level 6 | A **plain name as soon as it holds a weapon**, even a weak one | "As soon as they get the weapon ig. Just a weak one" |
| Farm tools in the middle of the weapon map | **Your six bases** in the middle (stick, wooden club, slingshot, amber wand, rock, and the knife from your note); farm tools are variations further out | your base weapons note; "a spear would come before a pitchfork" |
| Weapons by family and grade | Two knobs: **material** (crude wood to steel and a rare step) and **variation** (broadsword, machete, rapier...) | "levels of material/craftsmanship or variations/complexity" |
| Eight schools | **Fifteen**: your Alchemy and Hex added, plants into Elemental, Occult made demonic and eldritch with Blood inside, Dark renamed Death, and five of mine for the gaps | your schools note |

Still holding, unchanged: gear slots, weapons from parts (head and school touch), the grade art rule (a step changes a
shape seen from above, never only colour), the small steps before the look settles (YES), early pieces earned with the
level (GO), practice carrying half per link on the weapon map (GO), purpose as its own layer (GO), the style follows the
hands (GO), three abilities and a trait in a fight, battle mode before the campaign.

---

## 1. The behaviour web

### The circle

![the circle](clips/creator24/circle.png)

- **Six directions, each a thing a unit likes to do:** **Guard** (stands in front, takes hits, keeps friends safe),
  **Strike** (charges in, hits hard up close), **Hunt** (picks targets from far off), **Trick** (slips round, strikes
  from behind, steals, dodges), **Cast** (hurts and bends the fight with spells), **Mend** (heals, shields, lifts
  friends). They are the six roles the game already gives every hero (tank, melee, ranged, skirmish, caster, support),
  named by what they do.
- **The order puts like next to like.** Hunt sits next to Trick (your ranger drifting to rogue is one step), Trick next
  to Cast (rogue to occultist or jester is one more), Cast next to Mend (both spells), Mend next to Guard (both keep
  friends alive), Guard next to Strike (both front line). Opposites are real opposites: Guard against Trick (stand or
  slip), Strike against Cast (steel up close or spells from the back), Hunt against Mend (harm from afar or help).
- **Distance out is how set a unit is.** In the middle a peasant; inside the first ring, plain (named by its first
  weapon); inside the second, set (named by main weapon or school); out to the rim, honed. A unit with two leanings
  sits between them, a little further in.
- **Why it fixes the Cleric:** in the triangle, healing had no corner, so the Cleric had to be "part knight, part
  mage" and landed beside the Knight. On the circle, healing is its own direction. The Knight's neighbour is the
  Paladin, who really is half guard and half healer; the Cleric sits in Mend, leaning to Cast.

![the options](clips/creator24/options.png)

The four shapes side by side. **3D** keeps the same three categories, so it has the same problem, and seen straight on
it is the triangle. **Two axes** (close or far, steel or spell) are easy to measure but put the Knight and the Rogue on
the same spot. **The circle** is my pick: any number of directions, no corners forced, and it reads on a phone.

### Where a unit stands, and how it moves

A unit's spot is worked out, never chosen. Three things pull it, each piece pulling towards one or two directions:

1. **What it holds and wears now.** A shield pulls to Guard, a bow to Hunt, a dagger to Trick (some Strike), a wand to
   Cast. Changing gear moves the spot at once, a little.
2. **The skills it carries.** Each skill already has a purpose (attack, defence, support, utility) and a style; together
   they give its pull. Shield Bash pulls Guard, Roll pulls Trick, Heal pulls Mend.
3. **Practice: what it actually did in its fights.** The run stats already count damage by weapon and by ability,
   healing, damage taken and blocked, and kills. Blocking next to friends is Guard; weapon damage up close is Strike,
   at range Hunt; damage from behind, dodges and steals are Trick; spell damage and control are Cast; healing and
   shields are Mend. Practice moves the spot slowly and remembers, so one odd fight doesn't flip a unit.

**Temperament (born, seeded).** Each unit is born leaning: a favourite direction, a second one, and one quirk (mine,
four to start): **Steady** (rarely drifts; ignores things far from its spot), **Restless** (drifts easily; sees more
offers from next door), **Greedy** (grabs a much better item even when it fits badly), **Generous** (passes an item to a
friend who wants it more). Temperament steers choices most at the start (about 70% at level 1) and fades as practice
grows (about 20% by level 12): **a unit becomes what it does.**

**Nothing is locked.** Any unit can pick up and use anything; the web only steers what it wants and what it is offered.
The only hard rule left is the one you already passed: a gear skill needs its gear (a shield move needs a shield).

**Each level has a purpose.** Every level gives one thing you can see or use: a piece, a skill, or a tier on a skill.
The offer is three choices: **two from near the unit's spot, one from a neighbouring direction**. That third one is the
door to drift: never restrictive, never random. In videos and survivors mode the unit picks by its temperament.

### Names

- **No weapon: Peasant.** The moment it holds one, even a weak one, it gets a **plain title**: the direction that
  weapon points to, with temperament breaking a tie. So the same stick makes a steady peasant a **Watchman** and a
  hot-headed one a **Brawler**; the amber wand makes an **Apprentice** (Cast) or a **Healer** (Mend).
- **Set (second ring):** the title follows the main weapon or school: Hunt with a bow is an **Archer**, with a sling a
  **Slinger**, with a crossbow a **Crossbowman**; Trick with twin blades a **Rogue**, with a rapier a **Duelist**; Cast
  takes its school (**Elementalist, Necromancer, Hexer**); Mend too (**Priest** for Radiant, **Minstrel** for Song).
  **Tinker** ("Tinker maybe") lives here: the set title for a unit whose weapons are machines (Artifice).
- **Honed (out to the rim):** the school or element is added: **Frost Archer, Shadow Rogue, Ember Knight**.
- **Split builds** show both, the stronger first, while the second direction is at least half the first:
  **Archer-Thief**, then **Thief-Archer** as it drifts on, then **Rogue**.
- The unit's own name (Wren, or a commenter's) is separate, as before.

### Heroes as landmarks, not end goals

- Each of today's heroes is a dot on the circle where its **own kit** puts it: its game role, plus what its skills lean
  to (my read, in `tools/creator24/common.py`; the dots are placed by one rule, not by hand to fit a line).
- **No lines lead to them.** Nothing is "spearman to Valkyrie". A unit passing near a landmark gets that hero's kind of
  skills in its offers and its kind of gear more often in loot: a peasant near the Dame gets a duelling guard's kit,
  "maybe with a cape instead", in its own colours, hair and skin. **It never takes the hero's name.**
- **The heroes stay predefined characters** (presets in battle mode, recruits, opponents), with their own names, looks
  and jokes. 59 of them are landmarks: the Griffon is on the circle now (he is a man in a winged helm, my mistake last
  time). Only The Mob is off it (a crowd of peasants).
- Two landmarks land where you might not expect, and I left them there rather than force them: **Grandpa Sickle** and
  the **Valkyrie** sit in Guard, because half-healer, half-fighter averages to "keeps friends alive at the front". That
  is the rule working, and it is honest about them.

### One unit's drift: your ranger-to-rogue example

![drift](clips/creator24/drift.png)

Wren is born leaning Hunt, quirk Restless. Level 1, a slingshot: **Hunter**. Crude bow, hood, good bow: **Archer**.
After a room an iron sword drops: better than anything she has, but it pulls to Strike, two steps away; she leaves it
and Bram the Brawler takes it. Level 7, a fine dagger drops: it pulls to Trick, next door, and she already carries Roll
(a Trick skill), so it fits: **Archer-Thief**. The dagger opens Trick skills in her offers; she takes Smoke Bomb:
**Thief-Archer**. Twin daggers and a cloak: **Rogue**. From there she can go full rogue (near the Jester) or take a hex
touch and drift towards the Witch: your "full occultist or jester".

### Looting: who takes what

![loot](clips/creator24/loot.png)

After a room, each unit scores each drop: **want = fit x better**. *Fit*: how close the item's pull is to where the unit
stands, plus any skills it opens that the unit already knows. *Better*: how much it beats what the unit holds in that
slot. The highest want takes it; anything under a floor stays on the ground; ties go to the unit with less gear. Quirks
bend it (Greedy, Generous). In battle mode and videos it is all automatic; in the campaign you can hand an item to
someone else.

**For the video goal**, this is a scene with no words: loot drops, units walk to what they want, the archer walks past
the sword, two reach for the same dagger and the one who wants it more gets it.

---

## 2. Base weapons

![base weapons](clips/creator24/bases.png)

**The six bases** (your five, and the knife from your own note: "kitchen knife would maybe come off of a knife base"):

| base | in a level 1 fight | grows into (yellow on the map: you named it) |
|---|---|---|
| **Stick** | mid reach, blunt, quick pokes | wooden sword (then the sword line), spear (then pitchfork, trident, javelin, halberd), stake (the dagger's other root), torch, staff (with the wand) |
| **Wooden club** | close, blunt, slow, staggers | axe (great axe, halberd), hammer (warhammer, maul), mace (flail), torch |
| **Slingshot** | far, one weak pellet, fast | bow (longbow, crossbow), sling (with the rock) |
| **Amber wand** | mid range, weak sparks that hop | wand (its school sets its head), orb, tome, staff (on a stick), ritual knife (with the knife: Hex and Occult) |
| **Rock** | lobbed over the front line, a small splash where it lands, slow | sling, throwing stones, bolas, flask and bomb (both Alchemy) |
| **Knife** | close, sharp, fast | dagger (sai, twin daggers), kitchen knife, throwing knife (throwing stars), sickle (scythe) |

- **A spear before a pitchfork**, as you said: farm tools are no longer the middle, they are variations (pitchfork from
  the spear, sickle from the knife, scythe a sickle on a long haft, flail from the mace).
- **Gaps I checked, and my answer:** Guard and Mend have no base weapon of their own. I don't add one. A Guard starts
  with the stick and its first off-hand piece (a pot lid), and a Mend starts with the amber wand (its sparks can warm a
  friend as well as sting a foe). Fewer bases, as you listed them.
- **Two parents** (dashed): the dagger comes from the knife or the stake, the torch from the stick or the club, the
  halberd from the spear and the axe, the sling from the slingshot and the rock. Practice carries half along each link
  (your GO), so a spearman takes up the halberd before the axe.

### Material: the ladder

![materials](clips/creator24/materials.png)

Your sword ladder, carried on: **crude wood, wood, stone, copper, iron, steel, then a rare step** (boss drops: dragon
bone, star iron). Each step **changes the shape** seen from above: a bent stick; a shaped blade with a peg; a wooden
paddle with flaked stone teeth; a short leaf-shaped copper blade; a straight iron blade with a groove and a full cross;
a longer, narrower steel blade with a curled guard; a ridged bone blade with a toothed back. Material raises the numbers
and keeps all practice (it is the same weapon). **Not every family has every step**, and the ladders are uneven on
purpose:

| family | its ladder |
|---|---|
| Sword | crude wood, wood, stone (paddle with teeth), copper, iron, steel, rare |
| Spear | sharpened stick, fire-hardened point, knapped stone point, copper leaf, iron socket head, steel long head, rare |
| Club, hammer, mace | branch, shaped club, stone head lashed on, copper-banded, iron head, steel, rare |
| Axe | stone axe (lashed), copper, iron, steel, rare (no wooden axe) |
| Knife | flint, copper, iron, steel, rare (no wooden knife) |
| Bow | green stick, shaped stave, horn-tipped recurve, layered composite, rare (no metal steps) |
| Slingshot | forked twig, carved fork with a pouch: it grows by becoming the bow, not by material |
| Amber wand | amber lump on a twig, polished amber on a carved shaft, a long quartz point, crystal in a silver cage, rune-cut rod, rare (a crystal floating over the rod) |
| Rock | pebble, fist stone, flint (sharp shards on landing): it grows by becoming the flask and the bomb |

A third, small knob sits on top of both: **condition and finish** (chipped, broken, worn, plain, fine, engraved). The
asset lanes drawing this round (swords, axes, blunt weapons, daggers, polearms, ranged, casters' foci, shields, hats,
cloaks, body armour, charms, facial hair) are building exactly this kind of library by family; this plan only says how
the pieces are arranged, not which drawing goes where.

### Variation: what it becomes

![swords](clips/creator24/swords.png)

Variations change **how it fights** (the weapon traits: edge, speed, reach, spread), and so which skills it opens. Your
sword lines: broadsword to greatsword to flamberge; machete to cutlass to sabre; longsword to katana; and the khopesh
(from the machete, or the sickle on the map). **"Rapier into." was cut off.** My pick for it is the **estoc**: no edge,
a long stiff point that pierces armour, so the rapier's thrusts carry on and get an armour answer. Every variation runs
the material ladder on its own (an iron cutlass, a steel cutlass).

---

## 3. Schools and themes

![schools](clips/creator24/schools.png)

| school | its own rule | statuses | landmarks | what changed |
|---|---|---|---|---|
| **Elemental** | elements mix: wet carries shock and freezes faster, fire dries the wet and burns plants, plants drink water and spread | Burn, Wet, Chill, Shock, Stagger, Entangle | Pyromancer and the five other Mages, Druid, Warhelm, Harpooner, Digger | **plants added as an element** ("Plants are more elemental than spirit"); the **Druid** is its plant focus ("Nature prob") |
| **Radiant** | heals, shields, smites; hurts the undead and demons more; healing past full becomes a shield | Radiance | Cleric, Paladin, Valkyrie | kept |
| **Death** | feeds on the fallen: bodies on the floor are its fuel | Curse, Bleed, no-heal | Necromancer, Granny Reaper | **renamed from "Dark"** so Shadow can have the word; the Plague Doctor moves to Alchemy |
| **Occult** | pays with its own health for power; three focuses inside (like the elements): **Demonic** (imps, hellfire), **Eldritch** (eyes, madness), **Blood** (bleeds, drains, pacts) | Bleed, Confuse, Fear | Warlock (demonic), Cultist (blood); no eldritch hero yet | "Occult should be demonic/ maybe eldritch themed. Blood magic might even be its own school or class under occult with overlap": Blood as a focus inside |
| **Hex** (yours) | makes things go wrong instead of hurting: misses, dropped weapons, trips, frogs; a hex jumps to the nearest foe when its holder dies | Hex (frog), Curse, Weakened, Disarmed | Witch | "Hexes feels like it's own school" |
| **Spirit** | totems and links: fixed spots that pulse, linked friends share their hurt | spirit summons, Warded | Shaman, Monk | plants out (to Elemental), beasts out (to Wild): "Werewolf and bearskin don't really fit" |
| **Illusion** | fools who to hit: copies take blows, charmed foes swap sides | Charm, Confuse | Enchantress, Jester | kept |
| **Song** | works by being heard: Silence stops it, the Deaf ignore it | Sleepy, buffs | Bard | kept (GO) |
| **Mind** | moves things and bends time; nothing resists it, but heavy things barely move | Slowed, Lifted | Telekinetic, Clockmaker, Seer | kept ("Mind is cool") |
| **Alchemy** (yours) | everything lands on the floor: puddles and clouds that mix (oil and fire, water spreads poison); lobbed, so it grows from the rock | Poison, Sleepy (gas), Wet, Burn | Alchemist, Plague Doctor, Witch, Grenadier, Chef | "Plague doctor, witch and alchemist might fall more under an alchemy school" (the Witch overlaps Hex) |
| **Wild** (mine) | packs and beasts: stronger with friends and animals close; calls beasts; a beast's shape as a stance | Bleed, Fear (howl) | Werewolf, Bearskin, Falconer, Beekeeper | the home for the two you said don't fit Spirit |
| **Shadow** (mine) | strongest unseen: from behind, in the dark, just after vanishing; light (Radiant, fire) breaks it | Fear, Weakened, Blind (new) | Shade, Ninja | rogues had no school of their own |
| **Runes** (mine) | marks that wait: glyphs on the floor and on gear that go off later; can wipe another school's patch | Shackle, Silence | Warden | nothing answered magic, and the weapon touch (your water trident) is a rune by nature |
| **Artifice** (mine) | built things act on their own (turrets, traps, clockwork); a moment to set up; can be repaired | Trapped, Stagger | Engineer, Trapper, Quartermaster, Clockmaker | brews went to Alchemy, so machines need a home |
| **Fortune** (mine, held) | every result rolls: coin flips, lucky crits, wild outcomes; luck saved and spent | (luck) | Bandit, Pirate, Jester | fun on video, but randomness is hard to balance: held unless you want it |

**Why these five, and not others.** I looked for what had no home after your notes: beasts and shapeshifters (Wild),
rogue magic (Shadow), anything that answers magic or marks gear (Runes), machines (Artifice), and luck (Fortune). I
left out ideas that would only rename a school already on the list (time is Mind's, poison is Alchemy's, curses are
Hex's, stars and moon would be Radiant or Mind with a new coat).

![schools and drives](clips/creator24/schools-drives.png)

**Schools are themes for everyone, not only casters.** Each feeds some directions on the circle: a Guard can be Runes or
Artifice, a Striker Wild or Blood, a Thief Shadow or Hex, a Hunter Alchemy or Wild. A non-caster takes a **touch** of a
school (as before: its status on the weapon's hits, shown as an effect, never a recolour); a caster's spells come from
it. "Focus" (how far a unit specialises inside Elemental or Occult) is still open: you said "Idk yet", and I haven't
picked it again.

---

## 4. What this does to the five layers and the stages

- **Layers:** the triangle spot becomes the **circle spot**; purpose, fighting style, weapon traits and school stay
  (all YES). The spot is now partly *made from* the other layers: the skills' purposes and styles and the weapon's
  traits pull it.
- **Stages** (the second pass's plan, changed where this pass touches it; agent-hours rough):

| stage | change | hours |
|---|---|---|
| 0 (the look of steps) | draw the **six base weapons** and one family's material ladder on the peasant at game size, for you to approve, before any other piece | 8 to 12 |
| 3 (the layers) | also tag each skill and each gear piece with its **pulls** on the six directions | +4 |
| 4 (the maps) | the weapon map from the six bases; materials and variations as two knobs | 8 to 12 |
| 7 (peasant to role) | becomes **the behaviour web**: spot from gear, skills and practice; temperament and quirks; names read off the spot; offers two near and one next door; landmarks feed offers | 25 to 35 |
| new 7b | **looting**: drops after a room, want = fit x better, the walk-to-loot scene, hand-over in the campaign | 12 to 18 |
| 9 (the wardrobe) | the asset lanes' library this round covers part of it; the rest by family | 60 to 120 |
| | **Total, all stages** | **about 235 to 370** |

## 5. Risks

- **Drift can make mush.** Units that drift too easily end up plain generalists near the middle, and plain is weak and
  dull on video. Practice remembering, temperament, Steady units, and honed strength only out at the rim keep most
  units moving in one direction. Watched in the build films.
- **Hidden numbers.** A spot made of three pulls can surprise you. Every unit's panel shows its spot on the small circle
  and what pulled it there (the three biggest pulls), so a drift can always be explained.
- **Fifteen schools is a lot to draw and balance.** Each needs a look and a skill set. The schools with no hero yet
  (Eldritch, Shadow beyond two, Runes beyond the Warden, Fortune) start small: three or four skills each.
- **Looting fairness.** A greedy unit hoarding off-fit gear is funny once and annoying always. Quirks are small nudges,
  not rules.
- Everything else in the earlier risks still stands (open-combination balance, weapons lifted out of hands, iPhone cost).

## 6. Open questions, each with my pick

1. **Triangle, 3D, two axes or a circle?** Pick: the circle of six (Guard, Strike, Hunt, Trick, Cast, Mend).
2. **Heroes as landmarks?** Pick: yes; dots where their kit puts them, no lines, never a unit's name; they stay
   predefined characters. Griffon on it, The Mob off.
3. **Names:** Pick: plain title the moment a unit holds any weapon, from the direction it points to (temperament breaks a
   tie); set title by main weapon or school; honed adds the school; split builds show both.
4. **Temperament:** Pick: a favourite direction, a second, and one quirk (Steady, Restless, Greedy, Generous); it fades
   as practice grows.
5. **Level-up offers:** Pick: three, two from near the spot and one from next door; nothing is locked.
6. **Looting:** Pick: want = fit x better, automatic in battle mode and videos; in the campaign you can hand an item over.
7. **Six bases:** Pick: your five plus the knife; no extra base for Guard or Mend (stick plus a pot lid; the amber wand).
8. **Material ladder:** Pick: crude wood, wood, stone, copper, iron, steel, rare; uneven per family.
9. **"Rapier into":** Pick: the estoc.
10. **Plants:** Pick: an element inside Elemental, the Druid its plant focus (not a Nature school of its own).
11. **Blood:** Pick: a focus inside Occult (with Demonic and Eldritch), not a school of its own.
12. **My five schools:** Pick: add Wild, Shadow, Runes and Artifice; hold Fortune.
13. **Dark renamed Death?** Pick: yes, so Shadow can have "dark".

---

## Lane report (creator24)

For each thing asked, what I did and the picture that shows it:

- **The behaviour web** ("Could treat the web more as a behavioural thing", "not end goals/ more like guidelines"):
  section 1. Units have a spot that moves with gear, skills and practice; temperament and quirks; offers two near and one
  next door; heroes as landmarks with no lines. Pictures: `circle.png`, `drift.png` (your ranger-to-rogue example,
  drawn step by step), `loot.png` (your looting example: the archer ignores the sword, takes the dagger).
- **Rethink the roster** (RETHINK; "spearman to a Valkyrie just feels wrong"): the tree of named roles is gone; plain
  titles are read off the spot; heroes are landmarks. Griffon put back on ("Griffon is a human…").
- **Triangle / circle / 3D** ("Cleric so close to knight", "Circle?"): `options.png` compares four shapes with the same
  four heroes; my pick is the circle of six.
- **Names** ("As soon as they get the weapon ig. Just a weak one"): section 1, Names.
- **Base weapons** with material levels and variations: section 2; `bases.png` (your links in yellow, mine grey),
  `materials.png` (one sword up your ladder), `swords.png` (your sword lines, estoc for the cut-off rapier).
- **More schools** ("I feel like we are missing schools/themes" and each note): section 3; `schools.png`,
  `schools-drives.png`.
- **"Tinker maybe."**: I read it as lukewarm. Tinker stays as the set title for machine users (Artifice), not a base.
  If it meant "rename Tinker", that is cheap to change.

Not done: no game code (plan only). The hero placements on the circle and the school-to-direction dots are my read,
not measured. The sword shapes are sketches of what changes, not art. I did not use the asset lanes' files.

Files: `docs/creator24.md` (this), `docs/creator24/*.svg`, stills `docs/clips/creator24/` (circle, options, drift, loot,
bases, materials, swords, schools, schools-drives), tools `tools/creator24/` (common.py, web.py, weapons.py,
schools.py, png.mjs, deck.py), draft deck `tools/riffle/decks/r24-creator24.json` (topic builds, stack r24, not sent).
No game files added or changed.
