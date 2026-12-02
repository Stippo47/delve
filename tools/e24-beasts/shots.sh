#!/bin/sh
# e24-beasts: the lead's pictures: one large picture per piece, and one in-arena still at game size beside the
# heroes and the liked wolves (redos beside the piece they redo).   sh tools/e24-beasts/shots.sh [name ...]
cd "$(dirname "$0")/../.."
D=docs/clips/e24-beasts; mkdir -p $D
A=art/r24/e24-beasts
# name size [original-kind]
LIST="bear 145
cave-bear 160
war-bear 150
owlbear 150
toad 105
scorpion 110
thornback 130 boar
tusker 135
giant-rat 85
plague-rat 85
panther 125
stag 135
giant-bat 110
vulture 125
monitor 120
basilisk 135
centipede 120
croc 106 croc
scarab 80 scarab"
want="$*"
J="["; sep=""
echo "$LIST" | while read n sz orig; do
  [ -n "$want" ] && ! echo " $want " | grep -q " $n " && continue
  if [ -n "$orig" ]; then
    node tools/e24-beasts/arena2.mjs $D/$n-arena.png --set "crab=$A/$n.svg@$sz" --b "$orig,crab,wolf" --a "paladin,archer" --gap 14 --clip 0,230,414,400 | tail -1
  else
    node tools/e24-beasts/arena2.mjs $D/$n-arena.png --set "crab=$A/$n.svg@$sz" --b "wolf,crab,direWolf" --a "paladin,archer" --gap 14 --clip 0,230,414,400 | tail -1
  fi
done
