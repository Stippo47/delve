#!/bin/sh
# Round 21 (lane sound21): re-level the recordings against the made-up mix (js/sfx21-trim.js). Needs the dev server.
# sh tools/sound21/level.sh [port]
cd "$(dirname "$0")/../.."
P=${1:-8991}; B=docs/clips/sound21/board; mkdir -p $B
printf '// emptied while measuring\nexport const TRIM21 = {};\n' > js/sfx21-trim.js
[ -f $B/synth.txt ] || node tools/sound-render.mjs $B/synth.wav --port $P --board --q sfx=synth > $B/synth.txt
node tools/sound-render.mjs $B/rec-raw.wav --port $P --board > $B/rec-raw.txt
node tools/sound21/trim.mjs $B/synth.txt $B/rec-raw.txt
node tools/sound-render.mjs $B/rec.wav --port $P --board > $B/rec.txt && tail -3 $B/rec.txt
