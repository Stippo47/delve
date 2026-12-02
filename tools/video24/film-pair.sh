#!/bin/sh
# Round 24 (lane video24): one line of tools/video24/list.txt filmed twice, with the side bars and without (&labels=0),
# on the same seed. A seed of "find" searches 24 seeds for the most dramatic fight 12 to 130 s long that doesn't run
# out of time (a fight that runs out of time is never picked), then films both on it. Sound on except with the hook
# opening (film.mjs can't mix sound with it).
#   sh tools/video24/film-pair.sh <port> name scenario intro w h seed
P=$1; name=$2; scn=$3; intro=$4; w=$5; h=$6; seed=$7; O=docs/clips/video24/films
mkdir -p $O
snd=--sound; [ "$intro" = hook ] && snd=
common="--intro $intro --replay close $snd --w $w --h $h --port $P --max 135"
# a film whose headless Edge dies part way ("has been closed") is filmed again, up to twice
film() { log=$1; shift; for try in 1 2 3; do node tools/show21/film.mjs "$@" > $log 2>&1 && return 0; grep -q "has been closed\|Target closed\|took too long" $log || return 1; done; return 1; }
if [ "$seed" = find ]; then
  base=$(( $(printf %s "$scn" | cksum | cut -c1-4) * 10 ))
  film $O/$name.log $scn --find 24 --seed $base --len 12-130 $common --out $O/$name.mp4
  seed=$(grep -E '^seed' $O/$name.log | sed 's/^seed \([0-9]*\):.*/\1/')
  [ -z "$seed" ] && { echo "$name: nothing fits"; exit 1; }
else
  film $O/$name.log $scn --seed $seed $common --out $O/$name.mp4
fi
film $O/$name-nobars.log $scn --seed $seed $common --labels 0 --out $O/$name-nobars.mp4
for f in $name $name-nobars; do echo "$f: $(grep -E '^seed|filmed:|s \(hook' $O/$f.log | cut -c1-110 | tr '\n' ' ')"; done
