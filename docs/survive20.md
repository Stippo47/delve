# Round 20, lane survive20: the Horde (a survivors mode)

Branch `survive20`, merged with main 0.48.0 (agile20, tint20) and retuned after it. Clips in `docs/clips/survive20/`.
Riffle deck draft: `tools/riffle/decks/r20-survive20.json` (topic builds, stack r20; not sent).

## What the designer asked, and what was done

**"Also make a vampire survivors like mode."** A new mode, the Horde, reached from the camp like the battle ring and the
wagon: a war horn on a post at the clearing's right edge, labelled HORDE (`camp.png`). Still an autobattler: the
heroes fight on their own. Start page: pick 1 to 4 heroes (owned ones; every hero with the cheat or the battle page's
dev unlock), shows the best time for that party size (`page.png`). In the run the top bar shows the clock and kills,
the hero cards' second bar shows gold toward the next level, the flag calls the run off. End card: time survived,
kills, levels, gold, bosses beaten, and each hero's level, damage, healing and every skill it bought in order as icons
(`result.png`, and the last 2 s of `whole-run.mp4`).

**"Endless open room"** No walls. The field is 32000 units across (the screen shows ~1300 of it) and the ground is drawn
round the camera, not cached whole: meadow with soft light and dark patches and a little dressing (flower drifts,
stones, mushroom rings, old bones, leaves), placed by a hash of the world cell so the same spot always looks the same
and nothing repeats in sight (`first-minute.mp4`). The camera follows the biggest knot of heroes.

**"endless waves of many weaker enemies (that gradually scale to stronger ones)"** A budget in prices.js cost points
fills every second (more as time goes, a thicker 7 s pulse every 40 s), spent on groups that pour in from one spot just
off screen, all round. The mix starts as rats and mice, then small slimes, bats, scarabs, bees; wolves and goblins from
~1:20; bandits, skeletons, hellhounds from 2:30; axes, maces, dire wolves from 4:20; orcs, boars, lizardmen, devils from
5:30; brutes, crocs from 8:00; trolls, ogres, yetis, demons from 10:00. Older kinds thin out but never vanish. Their
health grows with the clock (0.3 of the Wildwood's strength at the start: one blow kills a rat), their bite separately
(`hitAt`). Elites from 2:30, majors from 5:00 (each paid from the budget at x3 / x7 as in dungeons). A named boss at
3:00, then every 4 minutes (Bandit Chief, Alpha, Grave Warden, Pit Lord, Herald of Light), with a banner and the boss
bar. At most 100 foes on the field. `first-minute.mp4` (0:00-1:00 the rats come in and thicken), `late-crowd.mp4`
(5:00-5:14 a party of four at level 30 in a crowd of bandits, skeletons, imps, cherubs).

**"The hero (or heroes) will pick up gold which will make them upgrade something on their skilltree automatically."**
Killed foes drop coins (their usual drops) that lie 60 s; a hero walking near pulls them in (the game's short magnet).
Gold works like XP: each price paid is a level, and the level's skill point is spent on the web at once, by the camp's
own rules (linked node, tier before it, tier II from level 4, III from 9, keystones from 12...). The pick: new abilities
first, then tiers, keystones, masteries, stats, with a little luck. Each upgrade shows a gold ring bursting off the hero
and the skill's icon rising over its head in a badge (gold rim and tier numeral for an ability, blue for a stat, pink
for a keystone). `upgrade.mp4` at 0.5 s (level 10 to 11: Warhelm's tier II fist; slowed to 0.6x).

**"Give them slow passive healing"** Every hero standing mends 0.6% of its health a second (a full mend in ~3 min).

## The tuning (tools/survive20/sim.mjs, on 0.48.0)
- Lone heroes: median 3:49 over ten (paladin 4:37, warhelm 4:10, berserker 6:52, necromancer 4:37, grandpa 3:49; healers
  and pure shooters alone fall in 2 min: cleric 2:03, archer 1:55, pyromancer 1:50).
- A party of four: 5:25-7:01 (paladin/archer/cleric/pyromancer), 6:12-6:35 (warhelm/huntress/grandpa/pyromancer),
  levels ~30 each, the 3:00 boss beaten. `whole-run.mp4`: a lone Warhelm's whole run at 8x, 3:54, level 23, into the end card.

## Speed (the designer's iPhone 11)
- 100 foes and a party of four: a sim step 1.4 ms, a whole frame's drawing 4.1 ms (headless Edge with its GPU; 21 ms
  with software drawing only, where the ground copy alone is most of it, as the dungeon's floor copy is).
- Cheap ground: painted into a picture half a screen past the camera each way, repainted only when the camera nears its
  edge or the zoom settles; a frame is one copy. Foes, coins, corpses use the game's existing cached sprites.
- `node tools/survive20/perfparts.mjs --gpu` and `node tools/survive20/clip.mjs x --perf` measure it.

## Calls I made
1. **Gold buys levels** (each level's point spent at once), not bare skills: a skill alone was too small a step against
   a horde that grows by the clock. Past the whole web, more levels.
2. **One party purse**: gold picked up levels whoever is furthest behind; with each keeping its own, the front-liner
   reached level 21 while the archer and the healer stayed near 5. `?hordegold=own` tries the other way.
3. **A coin is worth more in a party** (x1.6 / 2.1 / 2.5 for 2 / 3 / 4): the crowd is held at 100, so a party shares
   about one hero's kills; without it a party fell no later than a lone hero.
4. **Start fresh**: level 1, only the first ability free (a healer with nothing stood and got bitten), no trinkets, no camp build.
5. **Nothing comes home** (like a battle): no gold, XP, items or Book counts; only the best time per party size is kept (save.survive).
6. **Bosses** from the floor mini-bosses that need no arena of their own; the designed dungeon bosses need their halls.
7. **A party keeps together**: each hero only takes on foes within 430 of the sturdiest hero, and one that strays 330 off
   walks back through the crowd (it slips between bodies on the way); in a lull they gather by it.
8. Sproutlings are left out of the mix: they root as turrets far off and pile up as faded shapes.
9. The camp spot and look: a war horn on a post with a torn red banner.

## Not done / still off
- A hero cut off by the crowd sometimes takes a long while to rejoin (one grandpa was 2000 away for over a minute); the
  camera stays on the biggest group meanwhile, so the lone one is off screen.
- A lone shooter that only ever kites drifts across the field (~3000 a minute); after about 5 minutes of nothing but
  running it would reach the field's rim (an invisible wall). No run in the tests reached it.
- Coins scattered far out are often left lying: a busy hero only collects nearby (the magnet is kept short, as asked).
- The pick of what to buy is the same scoring for every hero, not tailored per class.
- Measured on the desktop; not yet felt on the phone.

## Files
New (the game loads them): `js/survive.js`, `js/survive-art.js`, `js/survive-ui.js`, `css/survive.css` (linked in
index.html). Shared edits, each marked `(round 20, lane survive20 ...)`: `js/main.js` (the mode's start, step, HUD,
end; the flag), `js/render.js` (a world can draw its own ground: `w.drawGround`), `js/camp.js` and `js/camp-scene.js`
(the war horn), `index.html` (the css link). Tools: `tools/survive20/` (sim.mjs, clip.mjs, perfparts.mjs, probe.mjs).
Switches: `?hordecap=N` (foes at once), `?hordegold=own`. `GAME.openHorde()`, `GAME.startHorde(['paladin', ...])`.

Checks: every js file parses; preview-check 0 / 0 / 0; battles 538, 0 problems, 9 out of time.
