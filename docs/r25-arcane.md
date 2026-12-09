# Round 25 art lane r25-arcane: magical and made foes, done again

Art only, nothing wired into the game. A redo of round 24's e24-arcane (art/r24/e24-arcane/, docs/e24-arcane.md) after
the designer's notes (~/Dev/delve-wt/r25-notes/r24-e24-arcane.txt) and the round 25 lessons
(~/Dev/delve-wt/COMMON-r25-art.md).

- SVGs: `art/r25/r25-arcane/<name>.svg` (the default of each piece), `art/r25/r25-arcane/elementals/<element>-<head>.svg`
  (every element with every head), `art/r25/r25-arcane/iron-golem/` (the iron golem generator's heads, hands and mixes).
- Source: `tools/r25-arcane/src/` (round 24's library, copied: `lib.py`, `common.py`, `kit.py`, plus round 24's
  modules; round 25's pieces are in `elem25.py`, `iron.py`, `made25.py`, `wild25.py`, which replace round 24's pieces
  of the same name).
- Pictures: drawn by the game's own renderer (`js/parts.js` loadArt / getRig / paintRig, the game's ink outline) on a
  canvas in headless Edge at dpr 3: `tools/r25-arcane/page.html` + `shots.mjs` (round 24's tool, moved to dpr 3, with
  a game-size row beside the liked Ent, Wisp and Troll). No SVG filter anywhere.

      python tools/r25-arcane/src/build.py [name ...|elementals]   # SVGs (no name: everything, variants included)
      python tools/r25-arcane/jobs.py big <name> ...                # one large picture each + game size beside Ent, Wisp, Troll
      python tools/r25-arcane/jobs.py bigs <out>:<svg>:<size>:<title> ...
      python tools/r25-arcane/jobs.py board|arena ...               # side-by-side critique boards, rooms
      python tools/r25-arcane/deck.py                               # the draft deck

Pictures (git-ignored): `docs/clips/r25-arcane/<name>.png` (each piece: large, then at game size in four facings on a
light and a dark floor, after the liked Ent, Wisp and Troll at the same scale), `docs/clips/r25-arcane/elementals/`,
`docs/clips/r25-arcane/iron-golem/`, `docs/clips/r25-arcane/arena-*.png` (standing in real rooms at game size beside
the Paladin, Archer, Ent, Troll and Wisp), `docs/clips/r25-arcane/study/` (round 24's pieces beside the bar, at dpr 3),
`docs/clips/r25-arcane/work/` (my critique boards, kept to show the passes).

(sections below are filled in as the work goes)
