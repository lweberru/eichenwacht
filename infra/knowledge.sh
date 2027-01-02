#!/usr/bin/env bash
# Package the exact game revision. Can also seed a running release without restarting it.
set -euo pipefail
umask 077
here=$(cd "$(dirname "$0")" && pwd)
repo="$here/.."
[[ ${RELEASE_ID:?} =~ ^[0-9a-f]{64}$ ]]
revision=$(git -C "$repo" rev-parse --verify "${1:-HEAD}^{commit}")
stage=$(mktemp -d)
trap 'rm -rf -- "$stage"' EXIT
git -C "$repo" archive "$revision" -- client server package.json | tar -xf - -C "$stage"
cd "$here"
node --input-type=module -e '
  import { buildId } from "./release-store.mjs"
  import { siteFile } from "./site-files.mjs"
  if (buildId(process.argv[1], name => !siteFile(name)) !== process.env.RELEASE_ID) throw Error("Abweichender Spielbuild")
' "$stage"
git -C "$repo" archive "$revision" -- tools/handbook.mjs | tar -xf - -C "$stage"
mkdir "$stage/mcp"
cp ../mcp/{build,bundle}.js "$stage/mcp/"
node "$stage/tools/handbook.mjs"
node "$stage/mcp/build.js" "$RELEASE_ID"
if [[ -n ${2:-} ]]; then
  cp "$stage/mcp/knowledge.json" "$2"
  exit 0
fi
cd "${EW_INFRA_DIR:-$here}"
source ./remote.sh
# Only the verified hex ID is interpolated into the command. Stdin carries the JSON.
"${remote[@]}" 'sudo -n bash -ec '"'"'
  cd /opt/eichenwacht
  exec 9<.
  flock -w 30 9
  test "$(readlink -f current)" = "$PWD/$1"
  install -d -m755 knowledge
  install -m644 /dev/stdin "knowledge/$1.tmp"
  mv -T "knowledge/$1.tmp" "knowledge/$1.json"
  for file in knowledge/*.json; do
    id=${file#knowledge/}
    id=${id%.json}
    if [[ $id =~ ^[0-9a-f]{64}$ && ! -d $id ]]; then rm -- "$file"; fi
  done
'"'"' -- '"$RELEASE_ID" < "$stage/mcp/knowledge.json"
