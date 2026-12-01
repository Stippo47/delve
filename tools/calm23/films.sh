#!/bin/sh
# Round 23 (lane calm23): the films. Same fight and moments as calm22: tanks-vs-casters seed 7005, whole, the busy cut
# (film 26 s to 48 s) and the close (film 32 s to 38 s at half speed, a 720 x 720 crop on the tanks); and rats-paladin
# seed 2040 (73 rats on one Paladin), whole and cut. Needs `node tools/serve.mjs <port>` running.
#   sh tools/calm23/films.sh <port> [names...]   names: today none soft under best rats-today rats-best
P=${1:-9023}; shift
O=docs/clips/calm23
mkdir -p $O
q_of() { case $1 in today|rats-today) echo "";; none) echo "fxo=none";; soft) echo "fxo=soft";; under) echo "fxlayer=under";; best|rats-best) echo "fxo=soft&fxlayer=under";; esac; }
for n in "$@"; do
  q=$(q_of $n)
  case $n in rats-*) scn=rats-paladin; seed=2040;; *) scn=tanks-vs-casters; seed=7005;; esac
  node tools/show21/film.mjs $scn --seed $seed --port $P --out $O/$n.mp4 ${q:+--q "$q"} > $O/$n.log 2>&1
  tail -3 $O/$n.log
  case $n in
    rats-*) ffmpeg -v error -y -ss 4 -t 14 -i $O/$n.mp4 -c:v libx264 -crf 18 -pix_fmt yuv420p -an $O/$n-cut.mp4;;
    *) ffmpeg -v error -y -ss 26 -t 22 -i $O/$n.mp4 -c:v libx264 -crf 18 -pix_fmt yuv420p -an $O/$n-cut.mp4
       ffmpeg -v error -y -ss 32 -t 6 -i $O/$n.mp4 -vf "crop=720:720:300:480,setpts=2.0*PTS" -r 30 -c:v libx264 -crf 18 -pix_fmt yuv420p -an $O/$n-close.mp4;;
  esac
done
