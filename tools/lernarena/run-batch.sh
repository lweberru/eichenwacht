#!/usr/bin/env bash
# Run inside an isolated developer checkout. Synthetic data only.
set -euo pipefail
umask 077
cd "$(dirname "$0")/../.."
parts=${WORKERS:-8}
[[ $parts =~ ^([1-9]|1[0-6])$ ]] || exit 2
export BATTLE_PLAN=${BATTLE_PLAN:-classic}
export BATTLE_SERIES=${BATTLE_SERIES:-0}
[[ $BATTLE_SERIES =~ ^[0-9]{1,4}$ && 10#$BATTLE_SERIES -le 4000 ]] || exit 2
mkdir -p .private/lernarena
exec 9>.private/lernarena/training.lock
flock -n 9 || { echo "Ein Trainingslauf ist bereits aktiv." >&2; exit 1; }
if [[ " $* " != *" --cpu-only "* ]]; then
  exec 7>>"${LAB_GPU_LOCK:-.private/lernarena/gpu.lock}"
  flock -n 7 || { echo "GPU belegt" >&2; exit 1; }
  "${PYTHON:-python3}" -c 'import torch, sys; torch.cuda.is_available() or sys.exit("CUDA fehlt. Training gestoppt.")'
fi
out=$(mktemp -d .private/lernarena/batch.XXXXXXXX)
echo "Laborordner $out"
printf 'outputOnly=1\nlowMana=%s\nseries=%s\nplan=%s\nworkers=%s\nnode=%s\n' "${LOW_MANA:-0}" "$BATTLE_SERIES" "$BATTLE_PLAN" "$parts" "$(node -v)" > "$out/run.info"
run_workers() {
  local start=$SECONDS
  seq 0 "$((parts-1))" | xargs -P "$parts" -I% node tools/lernarena/batch.mjs "$1" % "$parts" "$2" "$out"
  echo "$1 $((SECONDS-start)) s" | tee -a "$out/run.info"
}
run_workers simulate 5000
"${PYTHON:-python3}" tools/lernarena/accelerator.py "$out" --parts "$parts" "$@" | tee "$out/timing.log"
run_workers evaluate 480
node tools/lernarena/report.mjs "$out" "$parts" | tee "$out/results.json"
printf '%s\n' "$out" > .private/lernarena/latest.tmp
mv .private/lernarena/latest.tmp .private/lernarena/latest
node tools/lernarena/publish.mjs "$out" || { echo "Bericht ausstehend: $out" >&2; exit 1; }
