#!/bin/bash
# Lane king22: the clips (needs node tools/serve.mjs 9002). bash tools/king22/clips.sh [moves|turns|full|old]
C=docs/clips/king22; W="node tools/king22/watch.mjs"; Z="--w 1280 --h 720 --scale 1 --follow"; P="--party paladin,archer"
case "${1:-moves}" in
moves) for m in cleave lance rows; do $W $C/w-$m --secs 9 --from 5 $Z --zoom 1.7 $P --q "bossmove=$m" --mp4 $C/windup-$m.mp4; done
  for m in twin nova ring; do $W $C/w-$m --secs 9 --from 5 $Z --zoom 1.5 $P --q "bossmove=$m" --mp4 $C/windup-$m.mp4; done ;;
turns) $W $C/w-court --secs 16 --from 5 $Z --zoom 1.0 --q "bossphase=2" --mp4 $C/turn-court-leap.mp4
  $W $C/w-unbound --secs 12 --from 5 $Z --zoom 1.3 --q "bossphase=3" --mp4 $C/turn-unbound.mp4
  $W $C/w-last --secs 16 --from 5 $Z --zoom 0.9 --q "bossphase=4" --mp4 $C/turn-last-court.mp4 ;;
idle) $W $C/w-idle --secs 12 --from 0 $Z --zoom 2.0 --party archer --level 1 --q "bossmove=none" --mp4 $C/idle-walk-lamp.mp4 ;;
full) $W $C/w-after-full --secs 260 --until --w 1280 --h 720 --scale 1 --follow --zoom 0.7 --seed 3 --mp4 $C/after-full-fight.mp4 ;;
old) $W $C/w-old-full --secs 260 --until --w 1280 --h 720 --scale 1 --follow --zoom 0.7 --seed 3 --q "king=old" --mp4 $C/before-full-fight-switch.mp4 ;;
esac
