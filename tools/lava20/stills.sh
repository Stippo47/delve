#!/bin/bash
# Lane lava20: the options board's stills. Each option's picture full size (svg-X.png), and each option riding in the
# game (ride-X.png: the option copied in as art/enemies/magma-troll.svg for the shot; the pick, A, is put back after).
# Needs node tools/serve.mjs 8985 running.
set -e
cd "$(dirname "$0")/../.."
D=docs/clips/lava20
node tools/rider19/svgshot.mjs $D/svg-troll.png 640 art/enemies/troll.svg
for k in a b c; do
  node tools/rider19/svgshot.mjs $D/svg-$k.png 640 tools/lava20/options/magma-troll-$k.svg
  cp tools/lava20/options/magma-troll-$k.svg art/enemies/magma-troll.svg
  ARENA=ember bash tools/lava20/clip.sh ride-$k cross 2 1.5 follow > /dev/null
  ffmpeg -loglevel error -y -ss 1.0 -i $D/ride-$k.mp4 -frames:v 1 -vf "crop=560:560:560:300" $D/ride-$k.png
done
cp tools/lava20/options/magma-troll-a.svg art/enemies/magma-troll.svg
node tools/rider19/svgshot.mjs $D/svg-ball.png 640 art/props/magma-boulder.svg
