#!/usr/bin/env bash
source ./remote.sh
: "${OPENAI_API_KEY:?}" "${OPENAI_MODEL:?}" "${RELEASE_ID:?}" "${WORLD_DISK:?}"
[[ $WORLD_DISK =~ ^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$ ]]
[[ $RELEASE_ID =~ ^[0-9a-f]{64}$ && $OPENAI_API_KEY =~ ^[a-zA-Z0-9_./+=-]+$ ]]
for i in {1..36}; do
  if "${remote[@]}" true 2>/dev/null; then break; fi
  sleep 4
done
"${remote[@]}" sudo -n bash -se <<'REMOTE'
set -eu
cloud-init status --wait
install -d -m 755 /opt/eichenwacht
cd /opt/eichenwacht
if [[ $(./node --version 2>/dev/null || true) != v22.24.0 ]]; then
  temp=$(mktemp -d)
  trap 'rm -rf "$temp"' EXIT
  curl -fsSL --retry 3 https://nodejs.org/dist/v22.24.0/node-v22.24.0-linux-x64.tar.xz -o "$temp/node.tar.xz"
  echo "d97f6cf3dcda8aac8401ffc168b0e6b6debb387a10816752e40e4bc88de33fa2  $temp/node.tar.xz" | sha256sum -c
  tar -xJf "$temp/node.tar.xz" -C "$temp" --strip-components=2 node-v22.24.0-linux-x64/bin/node
  install -m 755 "$temp/node" node.new
  mv node.new node
fi
id eichenwacht >/dev/null 2>&1 || useradd --system --user-group --home-dir /var/lib/eichenwacht --shell /usr/sbin/nologin eichenwacht
install -d -m 700 /etc/eichenwacht
REMOTE

# Only tracked runtime files, no database or project credentials.
target=/opt/eichenwacht/$RELEASE_ID
git -C .. ls-files -z -- client server package.json |
  tar -C .. --null -T - -czf - |
  "${remote[@]}" "sudo -n mkdir -p $target && sudo -n tar -xzf - --no-same-owner -C $target && sudo -n chmod -R a+rX $target"
voice=$("${remote[@]}" "sudo -n bash $target/server/voice/install.sh")
[[ $voice =~ ^/opt/eichenwacht/voice-[a-f0-9]{16}$ ]]
stt=$("${remote[@]}" "sudo -n bash $target/server/stt/install.sh")
[[ $stt =~ ^/opt/eichenwacht/stt-[a-f0-9]{16}$ ]]
"${remote[@]}" sudo -n bash -s -- "$WORLD_DISK" <world-disk.sh
"${remote[@]}" 'sudo -n install -m 644 /dev/stdin /etc/systemd/system/eichenwacht.service' <game.service
"${remote[@]}" 'sudo -n install -m 644 /dev/stdin /etc/systemd/system/eichenwacht-backup.service' <eichenwacht-backup.service
"${remote[@]}" 'sudo -n install -m 644 /dev/stdin /etc/systemd/system/eichenwacht-backup.timer' <eichenwacht-backup.timer
{
  printf 'TTS_HOME=%s\n' "$voice"
  printf 'STT_HOME=%s\n' "$stt"
  printf 'OPENAI_API_KEY=%s\nOPENAI_MODEL=%s\n' "$OPENAI_API_KEY" "$OPENAI_MODEL"
  echo 'OPENAI_BASE_URL=https://api.openai-compat.model-serving.eu01.onstackit.cloud/v1'
} | "${remote[@]}" 'sudo -n install -m 600 /dev/stdin /etc/eichenwacht/game.env.new && sudo -n mv /etc/eichenwacht/game.env.new /etc/eichenwacht/game.env'
if [[ -n ${BACKUP_BUCKET:-} && -n ${BACKUP_ACCESS_KEY:-} && -n ${BACKUP_SECRET_KEY:-} ]]; then
  {
    printf 'BACKUP_BUCKET=%s\n' "$BACKUP_BUCKET"
    printf 'BACKUP_ACCESS_KEY=%s\n' "$BACKUP_ACCESS_KEY"
    printf 'BACKUP_SECRET_KEY=%s\n' "$BACKUP_SECRET_KEY"
    echo 'BACKUP_ENDPOINT=https://object.storage.eu01.onstackit.cloud'
  } | "${remote[@]}" 'sudo -n bash -ec '\''
    if [[ ! -s /etc/eichenwacht/backup.key ]]; then
      /opt/eichenwacht/node -e "console.log(require(\"node:crypto\").randomBytes(32).toString(\"hex\"))" | install -m 600 /dev/stdin /etc/eichenwacht/backup.key
    fi
    { cat; printf "BACKUP_ENCRYPTION_KEY=%s\n" "$(cat /etc/eichenwacht/backup.key)"; } | install -m 600 /dev/stdin /etc/eichenwacht/backup.env.new
    mv /etc/eichenwacht/backup.env.new /etc/eichenwacht/backup.env
  '\'''
fi
"${remote[@]}" "sudo -n ln -sfn $target /opt/eichenwacht/current && sudo -n systemctl daemon-reload && sudo -n systemctl enable --now eichenwacht-backup.timer"
