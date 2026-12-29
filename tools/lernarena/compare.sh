#!/usr/bin/env bash
# Manual operator invocation only. No raw samples on disk or in the console.
set -euo pipefail
cd "$(dirname "$0")/../../infra"
export GAME_IP
GAME_IP=$(./run output -raw ip)
source remote.sh
"${remote[@]}" 'sudo -n /opt/eichenwacht/node --input-type=module - /var/lib/eichenwacht/world.json' \
  < ../tools/lernarena/samples.mjs | node ../tools/lernarena/trainParty.mjs --human
