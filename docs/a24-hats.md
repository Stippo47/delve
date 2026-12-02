# Round 24, lane a24-hats: headwear

The designer: "Get agents to make BUNCH OF ASSETS. Trying as hard to stay with the stuff we have now." This lane: the
head slot of the planned unit creator (docs/creator22.md, creator22b.md).

## What's in the pool
44 pieces, each in 4 steps (crude, plain, fine, grand) = 176 distinct outlines, plus materials, 4 conditions and 8 extras
on top. Every step changes the shape seen from above (a wider brim, a point, horns that grow, a crest, a mail curtain);
colour alone never makes a step. Nothing is wired into the game.

| group | piece (key) | the 4 steps (each a new outline) | materials | extras it takes |
|---|---|---|---|---|
| hat | Straw hat (`strawhat`) | Frayed straw → Straw hat → Wide straw hat → Sun hat | straw, reed, felt | band, feather, flowers |
| hat | Farmer's hat (`farmhat`) | Floppy felt → Farmer's hat → Pinned brim → Plumed brim | felt, leather, straw, wool | band, feather |
| hat | Conical hat (`kasa`) | Rough cone → Conical hat → Tiered cone → War hat | straw, reed, lacquer, iron | band, gem |
| hat | Cap (`cap`) | Cloth cap → Peaked cap → Panel cap → Officer cap | cloth, wool, felt, leather | band, feather, gem |
| hat | Beret (`beret`) | Floppy cap → Beret → Pinned beret → Plumed beret | wool, felt, velvet, cloth | feather, gem, plume |
| hat | Feathered hat (`cavalier`) | One feather → Plumed hat → Two plumes → Grand plumes | felt, velvet, leather | band, gem |
| hat | Tricorn (`tricorn`) | Battered tricorn → Tricorn → Braided tricorn → Captain's tricorn | felt, leather | feather, gem |
| hat | Bicorne (`bicorne`) | Plain bicorne → Edged bicorne → Cockade bicorne → Admiral's bicorne | felt, leather | feather, gem, plume |
| hat | Wizard hat (`wizard`) | Floppy cone → Wizard hat → Starry hat → Archmage hat | cloth, felt, velvet, silk | band, gem |
| hat | Witch hat (`witch`) | Crumpled hat → Witch hat → Buckled hat → Coven hat | felt, cloth, velvet | band, gem, flowers |
| hat | Top hat (`tophat`) | Crushed top hat → Top hat → Tall top hat → Grand top hat | felt, silk, leather | band, feather, gem, flowers |
| band | Bandana (`bandana`) | Rag → Bandana → Spotted bandana → Coin bandana | cloth, silk, wool | gem |
| band | Headband (`headband`) | Rag strip → Headband → Studded band → Feathered band | cloth, leather, silk, hide | feather, gem, studs, horns |
| band | Turban (`turban`) | Head wrap → Turban → Jewelled turban → Grand turban | cloth, silk, wool | gem, plume, feather |
| hood | Kerchief (`kerchief`) | Rag scarf → Kerchief → Bordered kerchief → Veil | cloth, wool, silk, linen | flowers, gem |
| hood | Hood (`hood`) | Sack hood → Hood → Dagged hood → Long-tailed hood | cloth, wool, felt, linen | gem, feather |
| hood | Leather hood (`leatherhood`) | Hide hood → Leather hood → Scalloped hood → Ranger's hood | leather, hide, felt | studs, gem |
| hood | Mail coif (`coif`) | Padded cap → Mail coif → Banded coif → Coif and cap | iron, steel, blackiron, cloth | band |
| hood | Pelt hood (`peltHood`) | Pelt → Wolf pelt → Bear pelt → Great beast pelt | fur, whitefur, hide | horns, gem |
| hat | Fur hat (`furhat`) | Coonskin cap → Fur cap → Ear-flap hat → Tall fur hat | fur, whitefur | gem, feather |
| helm | Leather cap (`leathercap`) | Skull cap → Ear-flap cap → Banded cap → Reinforced cap | leather, hide, felt | studs, band |
| helm | Pot helm (`pothelm`) | Cooking pot → Pot helm → Rimmed pot → Ridged pot | iron, copper, bronze, blackiron | studs, plume, horns |
| helm | Kettle hat (`kettle`) | Narrow kettle → Kettle hat → Ridged kettle → Fluted kettle | iron, steel, bronze, blackiron, gold, copper | studs, plume, band |
| helm | Nasal helm (`nasal`) | Iron cone → Nasal helm → Banded nasal → Nasal and mail | iron, steel, bronze, blackiron, gold, copper | studs, plume, horns, wings |
| helm | Great helm (`greathelm`) | Bucket helm → Great helm → Sugarloaf helm → Crested helm | iron, steel, bronze, blackiron, gold, copper | horns, wings, plume, studs |
| helm | Barbute (`barbute`) | Open helm → Barbute → Keeled barbute → Crested barbute | iron, steel, bronze, blackiron, gold, copper | plume, studs, horns |
| helm | Sallet (`sallet`) | Open sallet → Visored sallet → Long-tailed sallet → Sallet and bevor | iron, steel, bronze, blackiron, gold, copper | plume, studs |
| helm | Horned helm (`horned`) | Nub-horned cap → Horned helm → Ram's helm → Great-horned helm | iron, steel, bronze, blackiron, gold, copper | studs, gem |
| helm | Winged helm (`winged`) | Feathered cap → Winged helm → Great-winged helm → Crested winged helm | iron, steel, bronze, blackiron, gold, copper | studs, gem, plume |
| helm | Kabuto (`kabuto`) | Footman's kabuto → Kabuto → Moon-crest kabuto → General's kabuto | lacquer, iron, blackiron, gold | gem, plume |
| helm | Gladiator helm (`gladiator`) | Grille helm → Crested helm → Finned helm → Champion's helm | bronze, iron, steel, gold | studs, gem |
| helm | Morion (`morion`) | Cabasset → Morion → High-combed morion → Etched morion | iron, steel, bronze, blackiron, gold, copper | plume, studs |
| helm | Skull helm (`skullhelm`) | Goat skull → Ox skull → Beast skull → Dragon skull | bone, blackiron, gold | gem, studs |
| crown | Crown (`crown`) | Spiked band → Crown → Fleured crown → Arched crown | gold, silver, bronze, iron, bone, wood | gem, studs |
| crown | Circlet (`circlet`) | Wire circlet → Circlet → Peaked circlet → Winged circlet | gold, silver, bronze, copper, iron | gem, wings |
| crown | Tiara (`tiara`) | Comb → Tiara → Jewelled tiara → Sunburst tiara | gold, silver, bronze | gem |
| crown | Wreath (`laurel`) | Twig wreath → Laurel wreath → Full laurel → Ribboned laurel | leaf, gold, silver, wood | gem, flowers |
| crown | Flower crown (`flowercrown`) | Daisy chain → Flower crown → Blossom crown → Trailing crown | leaf | - |
| crown | Antler headdress (`antlers`) | Spikes → Forked antlers → Stag antlers → Great antlers | hide, leather, fur, cloth | gem, feather |
| mask | Fox mask (`foxmask`) | Carved fox → Fox mask → Tasselled fox → Gilded fox | wood, bone, lacquer | flowers |
| mask | Demon mask (`onimask`) | Carved demon → Demon mask → Horned demon → Gilded demon | lacquer, wood, bone | - |
| mask | Tribal mask (`woodmask`) | Bark mask → Carved mask → Feathered mask → Sun mask | wood, bone, gold | feather |
| hat | Jester's cap (`jester`) | Sack cap → Two-horned cap → Three-horned cap → Motley cap | cloth, silk, velvet | gem |
| hat | Mitre (`mitre`) | Skullcap → Low mitre → Mitre → Jewelled mitre | cloth, silk, velvet | gem |

Conditions (each item lists the ones that suit it): **dented** (a bite out of the outline and a dark hollow), **torn**
(a notch out of the edge), **patched** (a raised patch of another cloth, or a riveted plate on metal), **cracked** (a
jagged crack and a chip). Extras: band, feather, plume, gem, studs, horns, wings, flowers; any mix of an item's extras.

## Spec and API (js/gear-hats.js)
`{ item, mat, grade: 0..3, cond, deco: [...], col, col2, trim }`: `col`/`col2` are cloth colours (DYES names or #hex;
only dyeable materials take `col`), `trim` the metal of small fittings (gold, silver, copper, iron, bronze). Unknown
values fall back to the item's defaults (`normalHat`). A short key like folk's: `hatKey(spec)` /
`parseHatKey('hat:horned.iron.2.dented.studs...gold')`.
- `hatSvg(spec)`: the piece alone in a hero-style file (220 box, centre 100,100, front +y, no outline).
- `wearHat(folkSvgText, spec)`: a js/folk.js figure wearing it. Pieces go at the end of `#body` (over head and hair);
  a few go just before the head (a hood's capelet, a bandana's tails, a veil). Ids are prefixed `hw`, so they don't
  clash with the figure's.
- Hair: each item has a hair rule. Hair shapes in `#body` (found by folk's hair gradient) get a clip: hair above the
  item's line is cut (it is pressed under the piece and would stick out above it); a hood keeps its face opening, so a
  fringe shows there. Tails in `#back` (ponytail, long braid) are never cut, so they come out behind. Beards sit below
  every line. Crowns, circlets, tiaras, wreaths, bands and masks leave the hair as it is. folk.js is untouched.

## What I lifted from today's art
- Haymaker: the straw hat (brim 100,68, 72x48; low crown; red band), and its brim is the frame of every brimmed hat
  (the designer: "use farmers as base" on the Witch, Beekeeper, Crossbowman).
- Crossbowman: the kettle hat. Pirate: the tricorn. Witch: the witch hat. Archer: the hood (kept snug, the opening
  runs past the chin so no sliver closes under it, as the Griffon note asked).
- Warhelm: the bowl, the light/dark split on the centre line, the light strip, the gold brow band, the horns.
- Valkyrie: the winged helm. Samurai: the kabuto (bowl, neck guard, crest). Gladiator: the barbute's T opening and
  the red crest. folk.js: the circlet, the headband, the soft-fill / dark-side / contact-shadow way of drawing.
- Poacher note ("keep the antlers, I like em"): the antler headdress. Bearskin: the jagged fur edge of the pelt hood.

## Open calls and my picks
- **Steps are crude / plain / fine / grand** to match creator22b's visible gear steps. Pick: keep 4; a piece can skip.
- **Hats sit high, as the heroes' do** (the brim over the top of the head, the face showing), not where a real hat
  would sit. Pick: keep, it matches the Haymaker and the Witch.
- **Hair pressed flat by a hat line, not redrawn.** Cheap and works on all 20 hair styles; an afro is cut to its sides
  under a helm. Pick: keep; a per-style "hat hair" could come later with the hair lane.
- **Masks are worn tipped back on the head**, so the folk face stays. Pick: keep; masks over the face are a separate
  call (the Bandit's).
- **Material is colour only.** The brief says grade is the shape change; materials just recolour (metal also gets the
  split shading). Pick: keep.

## Still looks off
- Farmer's hat, pinned brim (steps 3-4): the turned-up side is weak at game size.
- Sallet: the flared tail reads more as a brim than a tail.
- Demon and fox masks are plain next to the rest; the kerchief's chin tie reads as a ring round the face.
- Dark pieces (black tricorn, black bicorne) show their crown only faintly at game size.
- Not checked against the round 20 colour picker (it should tint `col`/`col2` like any cloth).

## Files
- `js/gear-hats.js` (new): the generator. `tools/a24-hats/`: `boards.mjs` (the pictures), `deck.mjs` (the draft deck),
  `look.mjs` / `fit.mjs` (my checking sheets), `ref.mjs` (renders today's heroes for reference), `importcheck.mjs`
  (loads the module in headless Edge: all 176 built, no errors).
- Pictures: `docs/clips/a24-hats/` (git-ignored): `<item>-g<step>.png` (176, one per picture: alone, worn, game size
  in 4 facings), `fit-*` (one piece on 12 hair styles), `cond-*`, `mat-*`, `deco-*`; `thumbs/`.
- Draft deck (not sent): `tools/riffle/decks/r24-a24-hats.json`, 5 family boards + one hair/wear/material board + a report.
