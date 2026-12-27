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
    url=https://huggingface.co/rhasspy/piper-voices/resolve/890beba2eedb4aa016bdea94cd4f8b0b47dfd359
    cd "$home"
    for file in de_DE-mls-medium.onnx{,.json}; do
      curl -fsSL --retry 3 --max-time 180 "$url/de/de_DE/mls/medium/$file" -o "$file"
    done
    for file in de_DE-thorsten-high.onnx{,.json}; do
      curl -fsSL --retry 3 --max-time 180 "$url/de/de_DE/thorsten/high/$file" -o "$file"
    done
    for file in en_US-libritts_r-medium.onnx{,.json}; do
      curl -fsSL --retry 3 --max-time 180 "$url/en/en_US/libritts_r/medium/$file" -o "$file"
    done
    for file in es/es_ES/sharvard/medium/es_ES-sharvard-medium.onnx{,.json} fr/fr_FR/mls/medium/fr_FR-mls-medium.onnx{,.json}; do
      curl -fsSL --retry 3 --max-time 180 "$url/$file" -o "${file##*/}"
    done
    sha256sum -c <<'HASH'
234dc4cf0fdb53ccb76b9b2c4d7ef1330364762674c1b78c1b62d8608c528a54  es_ES-sharvard-medium.onnx
c3d92a576c2fb5ac5120c9feeb6dd09e6577a564e20c75b91981ee1ceb441a90  es_ES-sharvard-medium.onnx.json
0ed223f78466917f2bae05ee90096ce69ab1fdeb251f55590d0e7422d234e162  fr_FR-mls-medium.onnx
252b0b0a6e4cc4949e23eccb956f9c779986c32f934f2f7e2191e5fdc2edca61  fr_FR-mls-medium.onnx.json
9df1c43c61149ef9b39e618e2b861fbe41e1fcea9390b2dac62e8761573ea4f1  de_DE-thorsten-high.onnx
6de734444e4c3f9e33b7ebe2746dbc19b71e85f613e79c65acf623200b99a76a  de_DE-thorsten-high.onnx.json
69cd1d2aa5a35839a518966fcc4924b5f93e5f8c948ed0752b1a616ad53f65bf  de_DE-mls-medium.onnx
b0af1c89ddfdc72d32e015729b0e89b99eec13c2c8caa1db7488d98e9e570b40  de_DE-mls-medium.onnx.json
10bb85e071d616fcf4071f369f1799d0491492ab3c5d552ec19fb548fac13195  en_US-libritts_r-medium.onnx
b471dc60d2d8335e819c393d196d6fbf792817f40051257b269878505bc9afb3  en_US-libritts_r-medium.onnx.json
HASH
    bin/python -B "$scripts/prepare.py"
    touch .ready
  ) >&2
fi
"$home/bin/python" -B "$scripts/check.py" "$home" >&2
printf '%s\n' "$home"
