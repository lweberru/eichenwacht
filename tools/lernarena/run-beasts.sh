#!/usr/bin/env bash
# New, private working directory per experiment. Training never deploys weights.
set -euo pipefail
umask 077
cd "$(dirname "$0")/../.."
mkdir -p .private/lernarena
exec 7>>"${LAB_GPU_LOCK:-.private/lernarena/gpu.lock}"
flock -n 7 || { echo "GPU belegt" >&2; exit 1; }
python="${PYTHON:-python3}"
workers=8
run() {
  seq 0 "$((workers-1))" | xargs -P "$workers" -I% node tools/lernarena/beastTrial.mjs "$1" . % "$workers" "$2"
}
node tools/lernarena/beasts.mjs train.bin
"$python" tools/lernarena/beasts.py train.bin m1.json
run train 720
cat mob-{0..7} > mobs.bin
echo '720 training fights complete'
"$python" tools/lernarena/beasts.py train.bin m2.json mobs.bin
BATTLE_PLAN=field "$python" tools/lernarena/accelerator.py . --parts "$workers"
run test 432
echo '432 comparisons complete'
run review 0
node tools/lernarena/beastReport.mjs review-{0..7}.json > trialSummary.js
echo 'Independent review complete. Compare trialSummary.js with client/trialSummary.js.'
