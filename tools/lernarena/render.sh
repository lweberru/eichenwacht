#!/usr/bin/env bash
# Run a foreground render in its original directory, sharing the lab GPU.
set -euo pipefail
umask 077
root=$(cd "$(dirname "$0")/../.." && pwd)
mkdir -p "$root/.private/lernarena"
exec 7>>"${LAB_GPU_LOCK:-$root/.private/lernarena/gpu.lock}"
flock 7
exec "$@"
