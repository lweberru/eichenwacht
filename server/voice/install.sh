#!/usr/bin/env bash
# Called before switching releases. A partial download cannot replace a working installation.
set -euo pipefail
umask 022
cd "$(dirname "$0")"
scripts=$PWD
version=$(sha256sum requirements.txt install.sh prepare.py | sha256sum | cut -c1-16)
home=/opt/eichenwacht/voice-$version
if [[ ! -f $home/.ready ]]; then
  (
    if ! dpkg -s python3-venv >/dev/null 2>&1; then
      apt-get update -qq
      DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends python3-venv
    fi
    python3 -m venv "$home"
    "$home/bin/python" -m pip install --disable-pip-version-check --only-binary=:all: --require-hashes -r requirements.txt
    url=https://huggingface.co/rhasspy/piper-voices/resolve/890beba2eedb4aa016bdea94cd4f8b0b47dfd359/de/de_DE/mls/medium
    cd "$home"
    for file in de_DE-mls-medium.onnx{,.json}; do
      curl -fsSL --retry 3 --max-time 180 "$url/$file" -o "$file"
    done
    sha256sum -c <<'HASH'
69cd1d2aa5a35839a518966fcc4924b5f93e5f8c948ed0752b1a616ad53f65bf  de_DE-mls-medium.onnx
b0af1c89ddfdc72d32e015729b0e89b99eec13c2c8caa1db7488d98e9e570b40  de_DE-mls-medium.onnx.json
HASH
    bin/python -B "$scripts/prepare.py"
    touch .ready
  ) >&2
fi
"$home/bin/python" -B "$scripts/check.py" "$home" >&2
printf '%s\n' "$home"
