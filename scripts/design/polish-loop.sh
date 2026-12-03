#!/bin/bash
# Runs the design-polish agent over and over, each pass in a fresh Claude session, so no conversation keeps
# growing. Local dev tool, not part of the app. Needs the Expo web server (the agent starts it if it's down).
#
#   scripts/design/polish-loop.sh [passes=10] [minutes between passes=20]
#
# Each pass's result lands in /tmp/borp-polish/pass-N.json (look for "permission_denials" if a pass stalls).
# Stop it with Ctrl+C. Nothing is committed: review the diff and .claude/design-log.md, then commit yourself.
set -u
cd "$(dirname "$0")/../.." || exit 1
export PATH="$HOME/.nvm/versions/node/v24.22.3/bin:$PATH"

PASSES=${1:-10}
GAP_MIN=${2:-20}
OUT=/tmp/borp-polish
mkdir -p "$OUT"

for i in $(seq 1 "$PASSES"); do
  echo "$(date '+%H:%M') pass $i of $PASSES…"
  claude -p "Do one design-polish pass." \
    --agent design-polish \
    --permission-mode acceptEdits \
    --allowedTools "Read,Edit,Write,Glob,Grep,Bash(npx tsc *),Bash(npx expo *),Bash(node scripts/design/shoot.mjs *),Bash(curl *),Bash(git status *),Bash(git diff *),Bash(ls *),Bash(cat *),Bash(grep *),Bash(sed -n *),Bash(export *)" \
    --max-turns 60 \
    --output-format json > "$OUT/pass-$i.json" || { echo "pass $i failed, stopping"; break; }
  echo "$(date '+%H:%M') pass $i done → $OUT/pass-$i.json"
  [ "$i" -lt "$PASSES" ] && sleep $((GAP_MIN * 60))
done
