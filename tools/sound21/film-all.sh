#!/bin/sh
# Round 21 (lane sound21): the films with the recorded sounds, and the same films with the old made-up ones (before/).
# Needs `node tools/serve.mjs 8991`. Out: docs/clips/sound21/<id>.mp4 and docs/clips/sound21/before/<id>-synth.mp4
cd "$(dirname "$0")/../.."
P=${PORT:-8991}; D=docs/clips/sound21
f() { node tools/show20/film.mjs "$1" --seed "$2" --port $P --sound --music "$3" --sting "$4" --out "$D/$1.mp4" || echo "FAILED $1"
      node tools/show20/film.mjs "$1" --seed "$2" --port $P --sound --music "$3" --sting "$4" --sfx synth --out "$D/before/$1-synth.mp4" || echo "FAILED $1 synth"; }
f rats-paladin 2036 the-battlefield win-fanfare
f berserker-ring 4026 swordfight-iii victory-fanfare-short
f wurm-villagers 9020 epic-boss-battle victory-fanfare-short
