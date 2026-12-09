#!/bin/sh
# Round 26, lane hold26: a strip of stills of one blow (the big figure only), one row per variant, for checking by eye.
#   sh tools/hold26/sheet.sh <name> <fit> "<panels>" [face]   ->  scratch/h26/strip-<name>.png
cd "$(dirname "$0")/../.." || exit 1
T="0.03,0.12,0.22,0.30,0.335,0.37,0.40,0.45,0.52,0.60,0.66"
node tools/hold26/film.mjs "s-$1" --fit "$2" --panels "$3" --still "$T" --face "${4:-3}" --q "big=0.66" || exit 1
mkdir -p scratch/h26; rows=""; i=0
for p in $(echo "$3" | tr ',' ' '); do k=$(echo "$p" | tr -d '/');
  ffmpeg -y -loglevel error -i "docs/clips/hold26/s-$1-$k-%02d.png" -vf "crop=476:476:16:48,scale=238:-1,tile=11x1" -frames:v 1 "scratch/h26/row-$1-$i.png"; rows="$rows -i scratch/h26/row-$1-$i.png"; i=$((i+1)); done
ffmpeg -y -loglevel error $rows -filter_complex "vstack=inputs=$i" "scratch/h26/strip-$1.png" 2>/dev/null || cp scratch/h26/row-$1-0.png "scratch/h26/strip-$1.png"
rm -f docs/clips/hold26/s-$1-*.png scratch/h26/row-$1-*.png
