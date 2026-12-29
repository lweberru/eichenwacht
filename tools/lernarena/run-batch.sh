#!/usr/bin/env bash
# Run inside an isolated developer checkout. Synthetic data only.
set -euo pipefail
umask 077
cd "$(dirname "$0")/../.."
mkdir -p .private/lernarena
out=$(mktemp -d .private/lernarena/batch.XXXXXXXX)
parts=${WORKERS:-8}
[[ $parts =~ ^([1-9]|1[0-6])$ ]] || exit 2
echo "Laborordner $out"
run_workers() {
  local start=$SECONDS
  seq 0 "$((parts-1))" | xargs -P "$parts" -I% node tools/lernarena/batch.mjs "$1" % "$parts" "$2" "$out"
  echo "$1 $((SECONDS-start)) s"
}
run_workers simulate 5000
"${PYTHON:-python3}" tools/lernarena/accelerator.py "$out" --parts "$parts" "$@" | tee "$out/timing.log"
run_workers evaluate 480
node tools/lernarena/report.mjs "$out" "$parts" | tee "$out/results.json"
