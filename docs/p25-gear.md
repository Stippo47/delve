# Gear polish (round 25, lane p25-gear)

A polish pass over round 25's merged gear lanes: the weak spots their own reports listed, fixed in place with each
lane's own tools (pictures through the game renderer, js/parts.js, headless Edge at dpr 3). Decks updated, not sent.

Pictures: the re-rendered ones are in `docs/clips/r25-<lane>/` under their old names (copied into the main checkout
too, so the deck paths resolve after the merge); round 25's versions are kept in `docs/clips/p25-gear/before/<lane>/`;
check sheets in `docs/clips/p25-gear/work/`, `wear-before/`, `wear-after/` (all git-ignored).

Each deck has a new "Polished" report card (one part per fix, before beside after) after its first card, and a
"Polished: ..." note on every item a fix changed. `tools/p25-gear/decks.py` writes both; if a lane's own deck
generator is run again, run it after. All six pass `riffle.py check`.

## The fixes

| weak spot | what changed | before | after |
|---|---|---|---|
| Rapier, sabre, katana alike at game size | Rapier 86 long, thinner (3.9), cross span 23 and 3 thick, bigger pommel. Sabre: bend 22, a little wider toward the point, a bolder knuckle bow. Katana: tsuba 2 wider each grade, held 6 lower so the dark tsuba and gold collar clear the shoulder, a slightly stronger curve. | before/r25-blades/study-fam-held.png | work/fam-held.png, r25-blades/sw-shape-fam-{rapier,sabre,katana}.png |
| Khopesh reads like a cane | A narrow neck opening into a broad sickle crescent (belly 15.5 on the outside of the curve), sharp point, 118 degrees of hook (was an even-width 143-degree hook). | before/r25-blades/sw-shape-fam-khopesh.png | r25-blades/sw-shape-fam-khopesh.png |
| Masterwork guard's curl a C under the fist | Quillons run straight out and flare into broad flat ends, the langet down onto the blade, one form (swords and daggers share it). | before/r25-blades/sw-grade-grade-arming-master.png | r25-blades/sw-grade-grade-arming-master.png, sw-grade-grade-great-master.png |
| Halberd and glaive heads under the chin | The heads are mirrored: the axe and the edge face outward, away from the face; fxAnchor follows the edge. | before/r25-heavy/halberd-1.png, glaive-3.png | r25-heavy/halberd-1.png, glaive-3.png, anchors.png |
| Drawn slingshot busy | Held as the Archer holds a bow: the fork's prongs open back toward the body, the left fist on the handle in front, the band is the renderer's own live string (thin, thin outline), straight across the prong tips at rest, the right fist and stone at its middle; the string pulls back with the drawing fist. No game code changed (bows already use the string). | before/r25-ranged/slings-slingshot.png | r25-ranged/slings-slingshot*.png, film-draw-slingshot.mp4 |
| Crossbow stirrup behind the bolt | A broad iron D, as wide as half the prod and 5.5 thick; its sides stand clear of the bolt. | before/r25-ranged/crossbows-light-good.png | r25-ranged/crossbows-light-good.png, crossbows-heavy-master.png |
| Hand guards (wraps, bracer) a different fist | The guard's fist is now the folk fist itself: its gHand shading, its size on every build (was flat skin, 1.15x), its place and turn. Straps lie on it; the bracer's fist shadow falls on the cuff only (it smeared below the fist). The gauntlets keep their own plated fist. | before/r25-guard/shields-guard-0.png, -1.png | r25-guard/shields/guard-0.png, guard-1.png |
| Holy symbols, pendants, rings a few pixels | Pieces hung alone under the chin drawn 1.35x; finger rings 1.6x, knuckle rings 1.2x. Holy symbols from the fine grade sit on a dark enamel field inside their rim (the frame was the symbol's own metal, so the symbol sank into a disc); the open hand drawn 0.8 inside it. | before/r25-guard/charms-items-*.png, arena-charms.png | r25-guard/charms/items-{holystar,hand,pendant,gemring}.png, arena/charms.png |
| Gold crowns vanish into blonde hair | A deeper, darker contact shadow on the hair, and from the plain crown up a velvet cap fills the ring (crimson by default, the crown's second colour). The iron crown stays open. | wear-before/crowns-blonde.png | wear-after/crowns-blonde.png, r25-wear/hats/crown-1.png, crown-2.png |
| Afro at the brim sides | Hair below a hat's line is kept only close to the head (55 each side at the line, widening to 76 toward the shoulders), not across the whole box. | wear-before/hair-under-*.png | wear-after/hair-under-*.png |
| Hooded cloak's hood a lighter lobe | The hood is the cape's own colour and open: a dark hollow inside a rim of cloth, closed only at its point. | wear-before/hooded-cloak.png | wear-after/hooded-cloak.png, r25-wear/back/hooded-cloak-0.png |
| Wool, linen (velvet, silk) look alike | Velvet and silk no longer exist (round 25's wear lane cut them); the cloths that do (felt, cloth, wool, linen on hats and hoods) now differ: wool has knitted ribs, linen a few soft folds, painted flat. | wear-before/hood-cloth.png, hat-cloth.png | wear-after/hood-cloth.png, hat-cloth.png |
| Crystal shard wand and quill held part way along | The wand's fist sits 26 along; the shard's binding and the bare quill now lie in it, a short butt behind, the shard and vane forward; both shortened a little to stay in the box. fxAnchor starts at the fist. | before/r25-casters/form-wand-crystal.png, -quill.png | r25-casters/form-wand-crystal.png, form-wand-quill.png |

## Still off, plainly

- The crown's velvet cap is a new element, not just a fix; the designer may want it as an option.
- Felt and plain cloth still differ only by their default colour.
- The khopesh keeps its bronze default; at game size the crescent reads, the colour is warm next to steel blades.
- The slingshot's held pose changed (prongs toward the body, like the Archer's bow); its fork no longer tips forward.
- The bracer still shows little at game size (its cuff runs under the body, as the designer asked).

## Checks

`node --check` and an import of every js/gear-*.js: clean. `node tools/r25-heavy/smoke-pole.mjs`: 0 bad;
`boxcheck.mjs`: the same four brute masterworks as before. `node tools/preview-check.mjs`: clean.
`node tools/battles.mjs`: 538 battles, 0 problems (8 ran out of time). No game code outside the gear modules changed.
