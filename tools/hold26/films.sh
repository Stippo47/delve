#!/bin/sh
# Round 26, lane hold26: every Dresser film of docs/hold26.md (docs/clips/hold26/). Needs tools/serve.mjs on 9143.
cd "$(dirname "$0")/../.." || exit 1
F="--secs 1.8 --slow 2.7 --q big=0.72"
for w in ${*:-swsh axe2 spear staff bow}; do
  node tools/hold26/film.mjs hold-$w --fit $w --panels a/a,b/a,e/a $F
  node tools/hold26/film.mjs out-$w --fit $w --panels b/a,c/a,d/a $F
  node tools/hold26/film.mjs atk-$w --fit $w --panels b/a,b/b,b/c $F
done
