#!/bin/sh
# Round 25, lane r25-rooms: build the dungeon props and shoot them (large and in an arena) through the game's renderer.
#   sh tools/r25-props-dungeon/run.sh [name,name]   (node tools/serve.mjs 9110 running)
cd "$(dirname "$0")/../.." || exit 1
node tools/r25-props-dungeon/build.mjs ${1:+--only $1} >/dev/null
node -e "
const fs=require('fs'),P=JSON.parse(fs.readFileSync('tools/r25-props-dungeon/pieces.json','utf8')),o='$1'.split(',').filter(Boolean);
fs.writeFileSync('tools/r25-props-dungeon/sel.json',JSON.stringify(P.filter(p=>!o.length||o.includes(p.name))));"
node tools/r25-props-dungeon/spec.mjs tools/r25-props-dungeon/sel.json docs/clips/r25-rooms/props-dungeon > tools/r25-props-dungeon/spec-sel.json
node tools/r25-props-dungeon/shots.mjs tools/r25-props-dungeon/spec-sel.json | tail -1
