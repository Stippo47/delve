#!/bin/bash
# Lane king23: the clips (needs node tools/serve.mjs 9022: 9012 is taken on this PC by another program, ArmourySocketServer).
#   bash tools/king23/clips.sh cleave|twin|lance|slam|hands|ring|nova|idle|death|full|turns
# --zoomx: a closer look than the game's zoom allows, the camera free of the walls (watch.mjs, lane king23).
C=docs/clips/king23; W="node tools/king23/watch.mjs"; Z="--w 1280 --h 720 --scale 1 --follow"
KILL="const S=await import('./js/sim.js'); const w=GAME.run.world, b=w.units.find(u=>u.kind==='boneKing'); const t0=w.time+1.2; const f0=GAME.recFrame.bind(GAME); GAME.recFrame=(dt)=>{ if(!b.dead && w.time>t0) S.kill(w,b,null); f0(dt); };"
for m in "$@"; do case $m in
cleave) $W $C/w-cleave --secs 6 --from 6 $Z --zoomx 1.5 --party paladin --level 20 --q "bossmove=cleave" --mp4 $C/cleave.mp4 ;;
twin) $W $C/w-twin --secs 6 --from 6 $Z --zoomx 1.4 --party paladin --level 20 --q "bossmove=twin&bossphase=3" --mp4 $C/twin-cleave.mp4 ;;
lance) $W $C/w-lance --secs 6 --from 6.6 $Z --zoomx 1.2 --party archer,cleric --level 5 --q "bossmove=lance" --mp4 $C/lance.mp4 ;;
slam) $W $C/w-slam --secs 4 --from 7.2 $Z --zoomx 2.2 --party paladin --level 3 --q "bossmove=rows" --mp4 $C/slam-close.mp4 ;;
hands) $W $C/w-hands --secs 6 --from 6.6 $Z --zoomx 0.95 --party paladin,cleric --level 10 --q "bossmove=rows" --mp4 $C/slam-hands.mp4 ;;
ring) $W $C/w-ring --secs 5 --from 6.6 $Z --zoomx 1.7 --party archer,cleric --level 5 --q "bossmove=ring" --mp4 $C/lantern-ring.mp4 ;;
nova) $W $C/w-nova --secs 5 --from 6.6 $Z --zoomx 1.7 --party archer,cleric --level 5 --q "bossmove=nova" --mp4 $C/lantern-nova.mp4 ;;
idle) $W $C/w-idle --secs 9 --from 2 $Z --zoomx 2.0 --party archer --level 1 --q "bossmove=none" --mp4 $C/idle-walk-lamp.mp4 ;;
death) $W $C/w-death --secs 5 --from 9 $Z --zoomx 1.6 --party archer,cleric --level 45 --after "$KILL" --mp4 $C/death.mp4 ;;
turns) $W $C/w-last --secs 8 --from 5 $Z --zoomx 1.0 --q "bossphase=4" --mp4 $C/turn-last-court.mp4 ;;
full) $W $C/w-full --secs 260 --until --w 1280 --h 720 --scale 1 --follow --zoom 0.7 --seed ${SEED:-3} --mp4 $C/full-fight.mp4 ;;
esac; done
