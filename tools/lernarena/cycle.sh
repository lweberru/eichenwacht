#!/usr/bin/env bash
# One bounded cycle, isolated GPU host. Can resume after each completed stage.
set -euo pipefail
umask 077
cd "$(dirname "$0")/../.."
root=.private/lernarena/continuous
lab=tools/lernarena
mkdir -p "$root"
exec 9>.private/lernarena/training.lock
flock -n 9 || exit 0
[[ -f "$root/PAUSE" ]] && exit 0
exec 7>>"${LAB_GPU_LOCK:-.private/lernarena/gpu.lock}"
flock -n 7 || { echo "GPU belegt. Versuch vertagt."; exit 0; }
if [[ ${LAB_RETENTION:-0} == 1 ]]; then node "$lab/retention.mjs" --apply; fi
export PATH="$PWD/bin:$PATH"
if [[ -z ${PYTHON:-} && -z ${VIRTUAL_ENV:-} && -x "$HOME/studio/venv/bin/python" ]]; then PYTHON="$HOME/studio/venv/bin/python"; fi
export PYTHON="${PYTHON:-python3}"
# A fresh installation is local-only. Keep existing explicitly provisioned publishers working.
[[ -f .private/lernarena/report-key.pem ]] || export LAB_PREVIEW=1
export BATTLE_PLAN=field ARENA_CYCLE=1
publish() {
  if [[ ${LAB_PREVIEW:-0} == 1 ]]; then
    node "$lab/publish.mjs" "$1" --preview > "$1/preview.tmp"
    mv "$1/preview.tmp" "$1/preview.json"
    return
  fi
  [[ -f .private/lernarena/report-key.pem ]] || return 1
  node "$lab/publish.mjs" "$1" && touch "$1/published"
}
# A failed report is idempotent and can be retried without re-training.
for review in "$root"/*/review.json; do
  dir=${review%/*}
  if [[ -f "$review" && ! -f "$dir/published" && ! -f "$dir/preview.json" ]]; then publish "$dir" || exit 1; fi
done
space(){
  local free
  free=$(df -Pk . | awk 'END{print $4}')
  [[ $free -gt 5242880 ]] || { echo "Labor hat weniger als 5 GiB frei ($free KiB)" >&2; exit 1; }
}
space
"$PYTHON" -c 'import torch; assert torch.cuda.is_available()'
BATTLE_SERIES=$(node "$lab/registry.mjs" prepare)
export BATTLE_SERIES
out=$root/$BATTLE_SERIES
export REFERENCE="$out/parent.json"
stage(){
  [[ ! -f "$out/$1.ok" ]] || return 0
  [[ ! -f "$root/PAUSE" ]] || exit 0
  space
  local name=$1
  shift
  "$@"
  touch "$out/$name.ok"
}
workers(){ seq 0 7 | xargs -P 8 -I% node "$@"; }
stage simulate workers "$lab/batch.mjs" simulate % 8 5000 "$out"
trainMonsters(){
  local prior=$root/$((BATTLE_SERIES-1))
  if [[ -s "$prior/memory.json" ]]; then cp "$prior/memory.json" "$out/inherited.json"; fi
  if [[ -s "$prior/motion-0" ]]; then cat "$prior"/motion-[0-7] > "$out/opponents"; fi
  node "$lab/hunt.mjs" samples "$out"
  "$PYTHON" "$lab/memory.py" "$out" "$BATTLE_SERIES"
  BATTLE_SERIES=8 node "$lab/hunt.mjs" memory "$out"
}
stage monster trainMonsters
stage explore workers "$lab/rollout.mjs" "$out" % 8
stage improve "$PYTHON" "$lab/improve.py" "$out" 8
stage raids workers "$lab/raids.mjs" "$out" %
stage evaluate workers "$lab/batch.mjs" evaluate % 8 1536 "$out"
node "$lab/report.mjs" "$out" 8 > "$out/results.json"
node "$lab/anchor.mjs" "$out/weights.json" > "$out/course.json"
node "$lab/load.mjs" "$out"
node "$lab/registry.mjs" finish
publish "$out"

# Optional private post-run on a co-located installation only. No human input
# in registry, publication, GPU weights, shared reports or the deployable model.
if [[ -n ${LAB_PAIR_WORLD:-} ]]; then
  [[ -f "$LAB_PAIR_WORLD" ]] || { echo "Private Vergleichswelt fehlt" >&2; exit 1; }
  node "$lab/samples.mjs" "$LAB_PAIR_WORLD" | node "$lab/pairedRun.mjs" --best > "$out/paired.tmp"
  mv "$out/paired.tmp" "$out/paired.json"
fi
