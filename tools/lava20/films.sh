#!/bin/bash
# Lane lava20: every clip for the report (needs node tools/serve.mjs 8985). Ember Deep floor.
cd "$(dirname "$0")/../.."
export ARENA=ember
C=tools/lava20/clip.sh
bash $C across cross 8 1 room | tail -1
bash $C across-close cross 8 1.5 follow | tail -1
bash $C line line 8 1 room paladin,archer,cleric,tower | tail -1
bash $C line-close line 8 1.5 follow paladin,archer,cleric,tower | tail -1
bash $C wall-close wall 7 1.5 follow | tail -1
bash $C break-close break 7 1.5 follow paladin,archer,cleric | tail -1
bash $C fight live 30 1 follow paladin,archer,cleric | tail -1
