#!/bin/sh
# Round 24 (lane video24): frames from a film at given seconds (negative: from the end), side by side, for looking at.
#   sh tools/video24/peek.sh film.mp4 out.png 0.5 1.5 8 -3 -1 [--cols 4] [--width 1600]
f=$1; o=$2; shift 2
d=$(mktemp -d); i=0; dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
for t in "$@"; do
  case $t in -*) t=$(echo "$dur $t" | awk '{printf "%.3f", $1+$2}');; esac
  ffmpeg -y -loglevel error -ss $t -i "$f" -frames:v 1 -vf "drawtext=text='$t':x=8:y=8:fontsize=28:fontcolor=white:box=1:boxcolor=black@0.6" $d/$(printf %02d $i).png 2>/dev/null; i=$((i+1))
done
n=$i; ins=""; for j in $(seq 0 $((n-1))); do ins="$ins -i $d/$(printf %02d $j).png"; done
if [ $n -gt 4 ]; then
  h1=4; ffmpeg -y -loglevel error $ins -filter_complex "$(for j in $(seq 0 $((n-1))); do printf "[$j]"; done)xstack=inputs=$n:layout=$(python -c "
n=$n;c=4
import sys
out=[]
for k in range(n):
  r,cc=divmod(k,c)
  out.append(('+'.join(['w0']*cc) or '0')+'_'+('+'.join(['h0']*r) or '0'))
print('|'.join(out))"):fill=black,scale=1600:-1" "$o"
else ffmpeg -y -loglevel error $ins -filter_complex "hstack=$n,scale=1600:-1" "$o"; fi
rm -rf $d
