#!/bin/sh
cd "$(dirname "$0")" || exit 1
if ! command -v node > /dev/null; then
  echo 'Bitte zuerst Node.js 22 oder neuer installieren.'
  exit 1
fi
exec node server/main.js --open
