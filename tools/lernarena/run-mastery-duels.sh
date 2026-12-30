#!/usr/bin/env bash
set -euo pipefail
umask 077
cd "$(dirname "$0")/../.."
d=${1:?output}
mkdir "$d"
export BATTLE_PLAN=mastery
runner=tools/lernarena/duels.mjs
for step in train check;do
 args=()
 if [[ $step == check ]]; then args+=("$d/candidates.json"); fi
 seq 0 7 | xargs -P 8 -I% bash -c 'node "$1" "$2" "$3" 8 "${@:5}" > "$4/$2-$3.jsonl"' _ "$runner" "$step" % "$d" "${args[@]}"
 if [[ $step == train ]]; then
   node "$runner" select "$d"/train-*.jsonl > "$d/candidates.json"
 else
   node "$runner" report "$d"/check-*.jsonl > "$d/checked.json"
 fi
done
echo complete
