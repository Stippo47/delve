#!/bin/sh
# Round 20, lane solo20: the before/after clips (docs/clips/solo20/). Needs `node tools/serve.mjs 8990` on this worktree.
D=docs/clips/solo20; F="node tools/solo20/film.mjs"
f() { out=$1; shift; [ -s "$D/$out" ] && return; echo "== $out"; $F "$D/$out" "$@" 2>&1 | tail -2; }
f valkyrie-v-archer-before.mp4 --a valkyrie:3 --b archer:3 --seed 4 --secs 34 --q solo=0
f valkyrie-v-archer-close.mp4  --a valkyrie:3 --b archer:3 --seed 4 --from 1 --secs 19 --zoom 1.6 --follow valkyrie
f paladin-v-wildmane-before.mp4 --a paladin:3 --b wildmane:3 --seed 1 --secs 50 --q solo=0
f paladin-v-wildmane-after.mp4  --a paladin:3 --b wildmane:3 --seed 1 --secs 50
f paladin-v-wildmane-close.mp4  --a paladin:3 --b wildmane:3 --seed 1 --from 14 --secs 15 --zoom 1.6 --follow paladin
f cleric-v-wildmane-before.mp4 --a cleric:3 --b wildmane:3 --seed 2 --secs 30 --q solo=0
f cleric-v-wildmane-after.mp4  --a cleric:3 --b wildmane:3 --seed 2 --secs 30
f cleric-v-wildmane-close.mp4  --a cleric:3 --b wildmane:3 --seed 2 --from 4.5 --secs 12 --zoom 1.6 --follow cleric
f shaman-v-wildmane-before.mp4 --a shaman:3 --b wildmane:3 --seed 1 --secs 30 --q solo=0
f shaman-v-wildmane-after.mp4  --a shaman:3 --b wildmane:3 --seed 1 --secs 30
f shaman-v-wildmane-close.mp4  --a shaman:3 --b wildmane:3 --seed 1 --from 1 --secs 12 --zoom 1.6 --follow shaman
f griffon-v-archer-before.mp4 --a griffon:3 --b archer:3 --seed 1 --secs 30 --q solo=0
f griffon-v-archer-after.mp4  --a griffon:3 --b archer:3 --seed 1 --secs 30
f griffon-v-archer-close.mp4  --a griffon:3 --b archer:3 --seed 1 --from 1 --secs 9 --zoom 1.6 --follow griffon
f dame-v-berserker-close.mp4  --a dame:3 --b berserker:3 --seed 1 --from 26 --secs 6 --zoom 1.6 --follow dame
echo ALLDONE
