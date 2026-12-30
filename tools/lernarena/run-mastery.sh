#!/usr/bin/env bash
# Use a fresh private output directory on the lab host. Never updates the model registry.
set -euo pipefail
umask 077
cd "$(dirname "$0")/../.."
d=${1:?output}
series=${2:?series}
mkdir -p .private/lernarena
exec 9>"${LAB_LOCK:-.private/lernarena/training.lock}"
flock -n 9 || exit 75
exec 8>>"${LAB_GPU_LOCK:-.private/lernarena/gpu.lock}"
flock -n 8 || exit 75
mkdir "$d"
py=${PYTHON:-python3}
"$py" -c 'import torch; assert torch.cuda.is_available();print(torch.cuda.get_device_name())'
export BATTLE_PLAN=mastery
lab=tools/lernarena
workers(){
  seq 0 7 | xargs -P 8 -I% node "$lab/mastery.mjs" "$1" % 8 "$2" "$d" "$series"
}
date -u
workers train 3600
date -u
"$py" "$lab/accelerator.py" "$d" --parts 8 --epochs 24
date -u
workers check 512
node "$lab/masteryReport.mjs" "$d" "$series" > "$d/summary.json"
date -u
echo complete
