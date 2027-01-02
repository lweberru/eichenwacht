#!/usr/bin/env bash
# Run from infra under the same OpenTofu lock as the game release.
source ./remote.sh
[[ ${SITE_ID:?} =~ ^[a-f0-9]{64}$ && ${RELEASE_ID:?} =~ ^[a-f0-9]{64}$ ]]
base=/var/www/eichenwacht
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
node build-site.mjs "$stage"
cp site.conf "$stage/site.conf"
(cd "$stage" && sha256sum site.conf >>SHA256SUMS)
# Ship only changed content. Unchanged media are hard-linked to the previous publication.
"${remote[@]}" "test \"\$(readlink /opt/eichenwacht/current)\" = /opt/eichenwacht/$RELEASE_ID && sudo -n install -d -m 755 $base/releases"
rsync -rc --perms --chmod=D755,F644 --link-dest="$base/current" --rsync-path='sudo -n rsync' \
  -e "${remote[*]:0:${#remote[@]}-1}" "$stage/" "ubuntu@$GAME_IP:$base/.incoming-$SITE_ID/"
"${remote[@]}" sudo -n bash -se -- "$SITE_ID" <<'REMOTE'
set -euo pipefail
cd /var/www/eichenwacht
dir=releases/$1
verify() { (cd "$1" && sha256sum --quiet -c SHA256SUMS && test -s pages/de/home.html); }
if [[ ! -d $dir ]]; then
  verify ".incoming-$1"
  mv -T ".incoming-$1" "$dir"
else
  cmp ".incoming-$1/SHA256SUMS" "$dir/SHA256SUMS"
  verify "$dir"
  rm -r -- ".incoming-$1"
fi
# Nginx needs a graceful reload only when its routing configuration changes.
conf=/etc/nginx/eichenwacht-modules/homepage.conf
install -d -m 755 /etc/nginx/eichenwacht-modules
if ! cmp -s "$dir/site.conf" "$conf"; then
  if [[ -f $conf ]]; then cp "$conf" "$conf.previous"; fi
  install -m 644 "$dir/site.conf" "$conf"
  if ! nginx -t || ! systemctl reload nginx; then
    if [[ -e $conf.previous ]]; then mv "$conf.previous" "$conf"; else unlink "$conf"; fi
    exit 1
  fi
fi
ln -sfnT "$dir" current.next
mv -Tf current.next current
REMOTE
