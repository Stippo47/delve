#!/bin/bash
# Lane king23: the clips (needs node tools/serve.mjs 9022: 9012 is taken on this PC by another program).
#   bash tools/king23/clips.sh moves|turns|death|full|idle [move...]
C=docs/clips/king23; W="node tools/king23/watch.mjs"; Z="--w 1280 --h 720 --scale 1 --follow"; P="--party paladin,berserker"
case "${1:-moves}" in
moves) for m in ${2:-cleave twin lance rows nova ring}; do Q="bossmove=$m"; [ $m = twin ] || [ $m = nova ] || [ $m = ring ] && Q="$Q&bossphase=3"; [ $m = rows ] && Q="$Q&bossphase=2"
  $W $C/w-$m --secs 8 --from 5 $Z --zoom 1.6 $P --q "$Q" --mp4 $C/move-$m.mp4; done ;;
turns) $W $C/w-court --secs 14 --from 5 $Z --zoom 1.0 --q "bossphase=2" --mp4 $C/turn-court.mp4
  $W $C/w-last --secs 12 --from 5 $Z --zoom 0.9 --q "bossphase=4" --mp4 $C/turn-last-court.mp4 ;;
idle) $W $C/w-idle --secs 10 --from 0 $Z --zoom 2.0 --party archer --level 1 --q "bossmove=none" --mp4 $C/idle-walk-lamp.mp4 ;;
full) $W $C/w-full --secs 260 --until --w 1280 --h 720 --scale 1 --follow --zoom 0.7 --seed ${2:-3} --mp4 $C/full-fight.mp4 ;;
esac
