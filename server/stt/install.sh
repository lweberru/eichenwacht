#!/usr/bin/env bash
# Called before switching releases. A partial download cannot replace a working installation.
set -euo pipefail
umask 022
cd "$(dirname "$0")"
scripts=$PWD
version=$(sha256sum install.sh worker.py check.py | sha256sum | cut -c1-16)
home=/opt/eichenwacht/stt-$version
if [[ ! -f $home/.ready ]]; then
  (
    if ! dpkg -s python3-venv >/dev/null 2>&1; then
      apt-get update -qq
      DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends python3-venv
    fi
    python3 -m venv "$home"
    "$home/bin/python" -m pip install --disable-pip-version-check --only-binary=:all: \
      faster-whisper==1.2.1 numpy==2.2.6
    mkdir -p "$home/model"
    url=https://huggingface.co/Systran/faster-whisper-small/resolve/536b0662742c02347bc0e980a01041f333bce120
    cd "$home/model"
    for file in config.json model.bin tokenizer.json vocabulary.txt; do
      curl -fsSL --retry 3 --max-time 300 "$url/$file" -o "$file"
    done
    sha256sum -c <<'HASH'
b55496ac7940a7ae47d2c01eab40edfd8701feec1229d9cce3b40014383fb828  config.json
3e305921506d8872816023e4c273e75d2419fb89b24da97b4fe7bce14170d671  model.bin
fb7b63191e9bb045082c79fd742a3106a12c99513ab30df4a0d47fa6cb6fd0ab  tokenizer.json
34ce3fe1c5041027b3f8d42912270993f986dbc4bb34cf27f951e34a1e453913  vocabulary.txt
HASH
    touch "$home/.ready"
  ) >&2
fi
"$home/bin/python" -B "$scripts/check.py" "$home" >&2
printf '%s\n' "$home"
