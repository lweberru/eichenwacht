#!/usr/bin/env bash
set -euo pipefail
umask 077
cd "$(dirname "$0")/../.."
mkdir -p .private/lernarena
exec 9>.private/lernarena/training.lock
flock -n 9 || exit 1
exec 7>>"${LAB_GPU_LOCK:-.private/lernarena/gpu.lock}"
flock -n 7 || { echo "GPU belegt" >&2; exit 1; }
out=$(mktemp -d .private/lernarena/hunt.XXXXXXXX)
echo "$out"
printf 'series=%s\nplan=hunt\n' "${BATTLE_SERIES:?}" > "$out/run.info"
node tools/lernarena/hunt.mjs samples "$out"
"${PYTHON:-python3}" tools/lernarena/hunt.py "$out"
node tools/lernarena/hunt.mjs evaluate "$out"
if [[ ${1:-} != --preview ]]; then node tools/lernarena/publish.mjs "$out"; fi
