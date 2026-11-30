#!/bin/sh
# Round 22 (lane tell22): the three study fights, whole, in each telegraph look (needs tools/serve.mjs on 9003).
cd "$(dirname "$0")/../.."
for m in old soft anim both; do
  node tools/show21/film.mjs ../tools/tell22/scn/foe-camp --seed 1002 --port 9003 --q tell=$m --out docs/clips/tell22/full-camp-$m.mp4 | grep -E "filmed|->|error"
  node tools/show21/film.mjs ../tools/tell22/scn/party-mix --seed 1003 --port 9003 --q tell=$m --out docs/clips/tell22/full-party-$m.mp4 | grep -E "filmed|->|error"
  node tools/show21/film.mjs wurm-villagers --seed 1000 --port 9003 --q tell=$m --out docs/clips/tell22/full-wurm-$m.mp4 | grep -E "filmed|->|error"
done
