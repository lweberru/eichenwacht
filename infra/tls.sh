#!/usr/bin/env bash
source ./remote.sh
for i in {1..36}; do
  if "${remote[@]}" true 2>/dev/null; then break; fi
  sleep 4
done
"${remote[@]}" 'sudo -n install -m 755 /dev/stdin /usr/local/sbin/eichenwacht-web' < web.sh
"${remote[@]}" sudo -n bash -se -- "$GAME_IP" "${GAME_DOMAIN:-none}" "${REDIRECT_DOMAIN:-none}" <<'REMOTE'
set -euo pipefail
cloud-init status --wait
export DEBIAN_FRONTEND=noninteractive
apt-get -qq -o Acquire::Retries=3 update
apt-get -qq -y -o DPkg::Lock::Timeout=180 install --no-install-recommends nginx python3-venv
if [[ ! -x /opt/certbot/bin/certbot ]]; then python3 -m venv /opt/certbot; fi
/opt/certbot/bin/pip install -q certbot==5.12.0
install -d -m 755 /var/www/eichenwacht-acme
install -d -m 700 /etc/eichenwacht
echo "$1" >/etc/eichenwacht/web-ip
if [[ -L /etc/nginx/sites-enabled/default ]]; then unlink /etc/nginx/sites-enabled/default; fi
/usr/local/sbin/eichenwacht-web bootstrap
/opt/certbot/bin/certbot certonly --non-interactive --agree-tos --register-unsafely-without-email \
  --preferred-profile shortlived --webroot -w /var/www/eichenwacht-acme --cert-name eichenwacht \
  --keep-until-expiring --ip-address "$1"
# Switch the HTTP redirect only after the new certificate has been issued.
if [[ $2 != none ]]; then
  cert_args=(-d "$2")
  if [[ ${3:-none} != none && ${3:-none} != "$2" ]]; then
    cert_args+=(-d "$3")
  fi
  /opt/certbot/bin/certbot certonly --non-interactive --agree-tos --register-unsafely-without-email \
    --webroot -w /var/www/eichenwacht-acme --cert-name eichenwacht-domain \
    --expand --keep-until-expiring "${cert_args[@]}"
  echo "$2" >/etc/eichenwacht/web-domain
  if [[ ${3:-none} != none && ${3:-none} != "$2" ]]; then
    echo "$3" >/etc/eichenwacht/web-redirect
  else
    : >/etc/eichenwacht/web-redirect
  fi
else
  : >/etc/eichenwacht/web-domain
  : >/etc/eichenwacht/web-redirect
fi
/usr/local/sbin/eichenwacht-web bootstrap
cat >/etc/systemd/system/eichenwacht-cert.service <<'UNIT'
[Unit]
Description=Renew Eichenwacht TLS certificate
After=network-online.target nginx.service
[Service]
Type=oneshot
ExecStart=/opt/certbot/bin/certbot renew --quiet --deploy-hook "systemctl reload nginx"
UNIT
cat >/etc/systemd/system/eichenwacht-cert.timer <<'UNIT'
[Unit]
Description=Check Eichenwacht certificate every eight hours
[Timer]
OnCalendar=*-*-* 00,08,16:00:00
RandomizedDelaySec=15min
Persistent=true
[Install]
WantedBy=timers.target
UNIT
systemctl daemon-reload
systemctl enable --now eichenwacht-cert.timer
REMOTE
