# Round 20, lane tint20: a colour choice for every hero

Branch `tint20`. Draft deck (not sent): `tools/riffle/decks/r20-tint20.json`, topic art, stack r20.

## What was asked, what was done, where to see it

| Their words | What I did | Where it shows |
|---|---|---|
| "being able change the colour of any hero. Hair, skin, primary equipment colour and secondary equipment colour" | All 60 heroes (and the Werewolf's beast form, the Alchemist's monster, the Mob's three other bodies) have a colour map. Each hero gets the channels its picture actually has: main colour on all 60; skin on 59 (the Mob's page picture is four people at once, so its page has no skin row; his bodies do take it in fights); second colour on 44; hair on 28 (most of the others wear a hood, hat or helmet). The beast and monster forms keep their own skin. | `docs/clips/tint20/ways-grenadier.png` (all four at once), `ways-pyromancer.png` (main and second) |
| "For equipment the brightness value should stay pretty constant. A dark purple hood can turn into a dark red or green cloak but not a bright white yellow." | Equipment colours keep their lightness exactly (OKLab L, the lightness the eye sees). Only hue and strength change, and every shade of the piece keeps its offset from the main shade, so the light top, dark side and folds stay. | `ways-necromancer.png`: the dark purple hood as dark red, dark green, dark teal, dark blue and rust |
| "Pure blacks and whites can be tinted slightly so you can get off faint pink or yellow or blue from white, the overall brightness should stay similar." | Any shade lighter than L 0.9 or darker than L 0.3 takes at most a faint tint (OKLCH chroma 0.032) unless it already had more colour. A piece whose main shade is that light or dark (a white robe, a black hood) only gets faint tints: its swatch row is plain, rose, peach, cream, mint, sky and lilac. | `ways-cleric.png`: the white robe in faint pink, cream, mint, sky and plain white |
| (lead) hair wide range, skin natural plus fantasy, matching the round 19 folk palette | Hair: the folk's nine colours plus six dyes; hair may change lightness (black to blonde), the shades are mapped so they keep their order and spacing. Skin: the folk's seven skins and its moss, slate, ash and ember, plus a grey. Skin is turned exactly the folk way (each shade is the face colour times its own ratio), so a hero in Deep has the very shades a Deep villager has. | `ways-wildmane.png` (hair), `ways-huntress.png` (skin; she starts darker and goes both ways) |
| (lead) picker on the hero page | A fifth tab, **Colours**, on every hero's page (camp and Book): the hero large and at game size, a row of swatches per channel (the first dot is "as drawn"), a hue slider for main and second colour with the lightness locked, Reset per row and "Back to the drawn colours". The hero changes as the slider moves; the choice is saved when the finger lets go. | `docs/clips/tint20/picker-phone.png` (390 x 844, 3x) |
| (lead) saved per hero; battles, camp, Book preview, portraits | `save.heroes[id].tint` (kept by save.js's normalise, no migration). Every drawing reads it: fights and runs (render.js), the fire (camp-scene.js), the Book's preview (same renderer), every face (ui-kit.js face, main.js results), the hero page's bar. | the picker still's top bar shows the new face |
| (lead) cached for an iPhone 11 | A tinted hero's art address is its file + `#t=<key>`, so each colourway is its own rig in parts.js: split and rasterised once per size, then nothing extra per frame. The slider never makes rigs (its picture is SVG text); only kept colours are built. | |
| (lead) scenario files can set colours (show20) | See "For show20" below. | `docs/clips/tint20/red-vs-blue.mp4` (10 s; red side top, blue bottom, from 0 s) |

## For show20: colours from a scenario

- Any unit: `u.tint = { pri, sec, hair, skin }` (or `false` for "as drawn", overriding the save). Read every frame through `artOf(u)` (js/tint.js); set it any time.
- Battle setup (js/battle.js `newBattle` / `GAME.startBattle`): a stack can carry `tint`, `{ k: 'paladin', n: 2, tint: 'red' }`, and a whole side can be dressed with `tints: { a: 'blue', b: 'red' }` (a stack's own tint wins).
- Values: `pri` / `sec`: a name (`red rust orange gold olive green teal sky blue violet plum rose grey`), a hex (only its hue and strength are used) or `{ h: degrees, c: chroma }`. `hair`: a folk hair name (`black umber brown chestnut ginger sandy blonde grey white`), a dye (`crimson pink violet blue teal green`) or a hex. `skin`: a folk skin (`pale fair olive tan brown dark deep moss slate ash ember grey`) or a hex. A plain string, `tint: 'red'`, means both equipment colours.
- `tools/clip.mjs`: `--teams red,blue` (Red's colours, then Blue's), or per stack `paladin*2~red` / `paladin~pri=red+sec=gold+hair=blonde`.
- Note: the rules still apply, so a black or white piece on a "red" team only goes faintly pink (the ninja's hood stays black; his scarf turns red).

## How it is built
- `js/tint.js` (new): OKLab maths, the turning rules, names, `tintSvgText`, the `#t=` address, `artOf(u)`, `savedTint`, swatch rows.
- `js/tint-map.js` (new, generated): per art file, each channel's main colour and member colours. Nothing in drawing code names a colour.
- `js/tint-ui.js` (new): the Colours page (styles injected by the module, no CSS file).
- `tools/tint20/analyse.mjs` draws each file with each colour swapped for magenta to measure where and how much it covers, groups colours painted on one shape, and makes a first guess (skin paints, ink, tiny, gold, steel, wood, hair near the head, then clusters by hue and area). `tools/tint20/overrides.json` is the hand check (I went through every file's colours one by one on the check sheets); `build-map.mjs` writes js/tint-map.js. `check-boards.mjs`, `zoomc.mjs` make the checking sheets; `stills.mjs`, `picker-shot.mjs` the stills.
- Shared files touched (marked `round 20, lane tint20`): parts.js (loadArt reads `#t=`), sprites.js (tinted page pictures; `withUiOutline` exported), render.js (artOf in 3 places), camp-scene.js, ui-kit.js, main.js (bindTints, faces ready before the camp shows), unit.js (the tab), battle.js (stack/side tints), tools/clip.mjs (`--teams`, `~`).

**New files the game loads**: `js/tint.js`, `js/tint-map.js`, `js/tint-ui.js`.

## Calls I made
- Metal, gold trim, wood, eyes, gems, flames, pans and the like stay as drawn. Two exceptions where a hero wears no cloth: Warhelm's main colour is his steel helm and pauldrons, the Gladiator's is his bronze helmet and shield (painted armour).
- What is "main" and "second": the main is the biggest cloth (hood, hat, coat); the second is the next piece, shield, sash, collar, fur, plume. The Paladin's main is the plume, his second the shield; the Tower's main is his red shield and plume base, second his white plume.
- Forms keep their own skin (the Alchemist's purple monster, the werewolf); their hair and clothes follow the hero's choice.
- The hue slider keeps the chosen dot's strength; to make something duller pick Grey or a dot, then slide.
- Anyone can recolour any hero, owned or not; the choice is free (no cost).

## What still looks off / not done
- 16 heroes have no second colour: Archer, Wildmane, Berserker, Cleric, Druid, Old Guard, Dame, Bearskin, Warhelm, Alchemist, Trapper, Valkyrie, Engineer, Werewolf, Clockmaker, Earth Mage. Their only other big pieces are gold, steel, wood or skin. 32 have no hair row (hidden under headgear).
- A colour used both by a channel and by a small thing is turned in both: the Necromancer's skull takes the bone edging's faint tint; the Harpooner's rope ring follows his moustache.
- The six stand-in heroes (Mob, Clockmaker, Air/Earth Mage, Warden, Telekinetic) were mapped with less care: their art is temporary. The Mob torch-bearer's moustache follows his main colour.
- The battle HUD's small faces show the save's colours, not a scenario's team colours.
- A summon (skeletons, totems, the Shade's clone) is not tinted.
- Checks: every js file passes node --check; preview-check 0 / 0 / 0; battles 538, 0 problems, 9 out of time.
