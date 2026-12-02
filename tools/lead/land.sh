#!/bin/sh
# Lead: land a finished lane: copy its clips, merge, check, name check, push, send its deck, remove the worktree.
#   sh tools/lead/land.sh <lane> [deck-file-name]   (run from ~/Dev/delve; the lead has already looked at the clips)
set -e
L=$1; D=${2:-r24-$L.json}; W=../delve-wt/$L
[ -d "$W/docs/clips/$L" ] && { mkdir -p docs/clips/$L; cp -r "$W/docs/clips/$L/." docs/clips/$L/; }
git merge -q --no-ff $L -m "Merge $L

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
for f in js/*.js; do node --check $f || { echo BAD $f; exit 1; }; done
if git diff --name-only HEAD~1 HEAD | xargs grep -Il -i -e isaiah -e mememonkey 2>/dev/null; then echo NAME FOUND; exit 1; fi
git push -q
[ -f tools/riffle/decks/$D ] && python "$HOME/.claude/skills/riffle/riffle.py" deck tools/riffle/decks/$D 2>&1 | tail -4
cd ~ 2>/dev/null; cd - >/dev/null
for j in "$W/tools/node_modules" "$W/node_modules"; do [ -e "$j" ] && cmd //c rmdir "$(cygpath -w "$j")" 2>/dev/null; done # links to the main checkout: unlink, never delete through them
git worktree remove --force $W 2>/dev/null || echo "worktree $W not removed: remove it by hand after unlinking any links inside"
git branch -D $L >/dev/null
echo "landed $L"
