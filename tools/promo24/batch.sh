#!/bin/sh
# Round 23 follow-up (lead): showcase films, as they would go on YouTube Shorts / Instagram Reels (vertical) and YouTube
# (wide). One line per film: name scenario intro w h. hook films are silent (film.mjs does not mix sound with the hook).
# sh tools/promo24/batch.sh <port> <listfile>
P=$1; O=docs/clips/promo24
while read name scn intro w h; do
  [ -z "$name" ] && continue
  snd=--sound; [ "$intro" = hook ] && snd=
  seed=$(( $(printf %s "$scn" | cksum | cut -c1-4) * 10 ))
  ok=0
  for len in 12-35 12-50; do
    node tools/show21/film.mjs $scn --find 12 --seed $seed --len $len --intro $intro --replay close $snd --w $w --h $h --port $P --out $O/$name.mp4 > $O/$name.log 2>&1 && { ok=1; break; }
  done
  echo "$name $ok $(grep -E '^seed|filmed:' $O/$name.log | tr '\n' ' ')"
done < $2
