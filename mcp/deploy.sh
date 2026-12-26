#!/usr/bin/env bash
# Build the independent release from the committed MCP directory.
set -euo pipefail
cd "$(dirname "$0")"
test -z "$(git -C .. status --porcelain -- mcp client HANDBUCH.md package.json)"
stage=$(mktemp -d)
trap 'rm -rf -- "$stage"' EXIT
git -C .. archive HEAD -- mcp HANDBUCH.md package.json 'client/*.js' client/handbuch.html | tar -xf - -C "$stage"
(cd "$stage/mcp" && npm ci --omit=dev --ignore-scripts --no-fund --no-audit && npm test)
cd ../infra
GAME_IP=$(./run output -raw ip)
source ./remote.sh
tar -C "$stage/mcp" -czf - . | "${remote[@]}" 'sudo -n bash -ec '"'"'
  stage=$(mktemp -d)
  trap "rm -rf -- $stage" EXIT
  tar -xzf - --no-same-owner -C "$stage"
  bash "$stage/install.sh"
'"'"''
