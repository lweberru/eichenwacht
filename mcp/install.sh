#!/usr/bin/env bash
# Run from the unpacked release as root. No game restart or credentials needed.
set -euo pipefail
cd "$(dirname "$0")"
exec 9>/run/eichenwacht-mcp-release.lock
flock -n 9
base=/opt/eichenwacht-mcp
node=/opt/eichenwacht/node
version=$("$node" -p 'require("./package.json").version')
[[ $version =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]
target="$base/$version"
test ! -e "$target"
if ! id eichenwacht-mcp >/dev/null 2>&1; then
  useradd --system --user-group --home-dir /var/lib/eichenwacht-mcp --shell /usr/sbin/nologin eichenwacht-mcp
fi
install -d -m755 "$base" /etc/nginx/eichenwacht-modules /etc/systemd/system/eichenwacht.service.d
echo 'd /run/eichenwacht-info 2750 eichenwacht eichenwacht-mcp -' >/etc/tmpfiles.d/eichenwacht-info.conf
systemd-tmpfiles --create /etc/tmpfiles.d/eichenwacht-info.conf
cat >/etc/systemd/system/eichenwacht.service.d/30-mcp.conf <<'UNIT'
[Service]
Environment=MCP_EXPORT=/run/eichenwacht-info/summary.json
ReadWritePaths=/run/eichenwacht-info
UNIT
install -d -m755 "$target"
cp -R bundle.js feedbackStats.js knowledge.json knowledge.js main.js oauth.js events.js operator.js service.js package.json package-lock.json node_modules nginx.conf eichenwacht-mcp.service "$target/"
chmod -R u=rwX,go=rX "$target"
previous=$(readlink "$base/current" || true)
activate() {
  ln -sfn "$1" "$base/next"
  mv -Tf "$base/next" "$base/current"
  install -m644 "$1/eichenwacht-mcp.service" /etc/systemd/system/
  install -m644 "$1/nginx.conf" /etc/nginx/eichenwacht-modules/mcp.conf
  systemctl daemon-reload
  systemctl enable eichenwacht-mcp
  systemctl restart eichenwacht-mcp
  curl -fsS --retry 8 --retry-connrefused --retry-delay 1 -H 'Host: eichenwacht.klue.de' http://127.0.0.1:8094/.well-known/oauth-protected-resource/mcp >/dev/null
  nginx -t
  systemctl reload nginx
}
rollback() {
  trap - ERR
  if [[ -n $previous ]]; then activate "$previous"; fi
  exit 1
}
set -E
trap rollback ERR
activate "$target"
echo "MCP $version ready"
