#!/usr/bin/env bash
# Evaluate frozen weights on paired starts. This never updates latest or retrains.
set -euo pipefail
umask 077
cd "$(dirname "$0")/../.."
export BATTLE_PLAN=mana BATTLE_SERIES=${1:?Serie fehlt} REFERENCE=${3:?Klassische Referenz fehlt}
parts=${WORKERS:-8}
rounds=${ROUNDS:-1440}
[[ $parts =~ ^([1-9]|1[0-6])$ && $rounds =~ ^[1-9][0-9]{1,3}$ && $((10#$rounds % 96)) == 0 ]] || exit 2
exec 9>.private/lernarena/training.lock
flock -n 9 || exit 1
out=$(mktemp -d .private/lernarena/check.XXXXXXXX)
echo "$out"
cp "$2" "$out/weights.json"
printf 'control=output-only\nseries=%s\nrounds=%s\nlowMana=%s\n' "$1" "$rounds" "${LOW_MANA:-0}" > "$out/run.info"
sha256sum "$2" "$REFERENCE" >> "$out/run.info"
seq 0 "$((parts-1))" | xargs -P "$parts" -I% node tools/lernarena/batch.mjs evaluate % "$parts" "$rounds" "$out"
node tools/lernarena/report.mjs "$out" "$parts" --evaluate-only > "$out/results.json"
