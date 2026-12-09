#!/bin/sh
# p25-rooms: shoot named wild props (large and arena) through the game's renderer.
#   sh tools/r25-props-wild/shoot.sh <out dir under docs/clips> <port> name[,name]
cd "$(dirname "$0")/../.." || exit 1
node -e "
const fs=require('fs'),P=JSON.parse(fs.readFileSync('tools/r25-props-wild/pieces.json','utf8')),o='$3'.split(',');
fs.writeFileSync('tools/r25-props-wild/sel.json',JSON.stringify(Object.entries(P).filter(([n])=>o.includes(n)).map(([name,p])=>({name,art:'r25/r25-props-wild/'+name,cells:[p.cells,p.cells],sc:p.sc,theme:p.theme,r:p.r,sh:p.sh,flat:p.flat})),null,1));"
node tools/r25-props-dungeon/spec.mjs tools/r25-props-wild/sel.json $1 > tools/r25-props-wild/spec-sel.json
node tools/r25-props-dungeon/shots.mjs tools/r25-props-wild/spec-sel.json --port $2 | tail -1
