#!/bin/sh
# Round 20 (lane sound20): the six show20 clips again, with sound (each with its own music and sting; docs/MUSIC.md).
# Needs `node tools/serve.mjs 8989`. Out: docs/clips/sound20/<id>.mp4 (+ .sound.wav, .sound.json)
cd "$(dirname "$0")/../.."
P=${PORT:-8989}
f() { node tools/show20/film.mjs "$1" --seed "$2" --port $P --sound --music "$3" --sting "$4" --out "docs/clips/sound20/$1.mp4" || echo "FAILED $1"; }
f berserker-ring 4026 fighting-is-not-an-option victory-fanfare-short
f rats-paladin 2036 the-battlefield win-fanfare # (round 21, lane sound21: Toy Soldiers out)
f peasant-revolt 5027 medieval-battle medieval-victory
f frost-shatter 11038 determined-pursuit victory-fanfare-short
f samurai-waves 10031 battle-theme-a medieval-defeat
f wurm-villagers 9020 epic-boss-battle victory-fanfare-short
