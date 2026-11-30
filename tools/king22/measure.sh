#!/bin/bash
# Lane king22: the Bone King's win rates, to tools/king22/<tag>-*.txt.   bash tools/king22/measure.sh before|after [extra page switch, e.g. king=old]
T=${1:-after}; D=tools/king22; Q=${2:+--q $2}
R="node tools/runs.mjs --boss --theme crypt"
for L in 29 32 35; do $R --level $L --party paladin,archer,cleric,twinfang --n 40 --v > $D/$T-L$L.txt 2>&1; done
$R --level 32 --party paladin,archer,cleric,twinfang --n 40 --seed 5000 --v > $D/$T-L32-seed5000.txt 2>&1
for P in paladin,berserker,twinfang,tower archer,pyromancer,frost,storm paladin,archer,twinfang; do $R --level 32 --party $P --n 30 --v > $D/$T-party-${P//,/-}.txt 2>&1; done
for f in $D/$T-L*.txt $D/$T-party-*.txt; do echo "$f: $(tail -2 $f | tr '\n' ' ' | cut -c1-160)"; done
