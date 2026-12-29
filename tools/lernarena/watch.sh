#!/usr/bin/env bash
# Periodic single job. Both an SSH disconnect and the next invocation are safe.
set -euo pipefail
umask 077
cd "$(dirname "$0")/../.."
root=.private/lernarena/continuous
[[ ! -e "$root/PAUSE" ]] || exit 0
exec 8>"$root/watch.lock"
flock -n 8 || exit 0
status=0
timeout --kill-after=60 75m bash tools/lernarena/cycle.sh > "$root/watch.tmp" 2>&1 || status=$?
mv "$root/watch.tmp" "$root/watch.log"
printf '%s %s\n' "$(date -u +%FT%TZ)" "$status" > "$root/last-exit"
exit "$status"
