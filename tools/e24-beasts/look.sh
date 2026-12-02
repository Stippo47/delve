#!/bin/sh
# e24-beasts: draw pieces large in one row, for looking.  sh tools/e24-beasts/look.sh <out.png> <size> name name ...
cd "$(dirname "$0")/../.."
out=$1; s=$2; shift 2
f=""; for n in "$@"; do case $n in */*) p=$n;; *) p=art/r24/e24-beasts/$n.svg;; esac; f="$f${f:+,}$p"; done
node tools/e24-beasts/view.mjs --batch "[{\"out\":\"$out\",\"f\":\"$f\",\"s\":$s,\"w\":$(( s * $# + 60 )),\"nolabel\":1}]" 2>&1 | tail -1
