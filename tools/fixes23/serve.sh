#!/bin/sh
# Round 23 (lane fixes23): serve port 9011 from the worktree (after) or from an export of the round's base commit
# (before: git archive d1e5ece into $BEFORE). sh tools/fixes23/serve.sh before|after
PORT=9011
PID=$(powershell -NoProfile -Command "(Get-NetTCPConnection -LocalPort $PORT -State Listen -ErrorAction SilentlyContinue).OwningProcess" | tr -d '\r' | head -1)
[ -n "$PID" ] && taskkill //PID $PID //F > /dev/null 2>&1
cd "$(dirname "$0")/../.."
if [ "$1" = before ]; then ROOT="$BEFORE"; else ROOT=.; fi
nohup node tools/serve.mjs $PORT "$ROOT" > /dev/null 2>&1 &
sleep 1; echo "serving $1 on $PORT"
