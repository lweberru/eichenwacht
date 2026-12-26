#!/usr/bin/env bash
# Called during certificate provisioning and again after the backend switches ports.
set -euo pipefail
ip=$(cat /etc/eichenwacht/web-ip)
domain=$(cat /etc/eichenwacht/web-domain 2>/dev/null || true)
redirect=$(cat /etc/eichenwacht/web-redirect 2>/dev/null || true)
address=${domain:-$ip}
backend=8081
legacy='listen 8080;'
if [[ ${1:-} == bootstrap ]] && ! curl -fs --max-time 2 http://127.0.0.1:8081/ -o /dev/null; then
  backend=8080
  legacy=''
fi
cat >/etc/nginx/conf.d/eichenwacht.conf <<NGINX
server {
    listen 80;
    $legacy
    server_name _;
    location ^~ /.well-known/acme-challenge/ { root /var/www/eichenwacht-acme; }
    location / { return 308 https://$address\$request_uri; }
}
NGINX
serve_tls() {
local host=$1 cert=$2
[[ -f /etc/letsencrypt/live/$cert/fullchain.pem ]] || return 0
cat >>/etc/nginx/conf.d/eichenwacht.conf <<NGINX
server {
    listen 443 ssl;
    server_name $host;
    ssl_certificate /etc/letsencrypt/live/$cert/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/$cert/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    include /etc/nginx/eichenwacht-modules/*.conf;
    location / {
        proxy_pass http://127.0.0.1:$backend;
        proxy_http_version 1.1;
        proxy_set_header Host \$http_host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_read_timeout 90s;
    }
}
NGINX
}
serve_tls "$ip" eichenwacht
if [[ -n $domain ]]; then serve_tls "$domain" eichenwacht-domain; fi
if [[ -n $domain && -n $redirect && $redirect != "$domain" && -f /etc/letsencrypt/live/eichenwacht-domain/fullchain.pem ]]; then
cat >>/etc/nginx/conf.d/eichenwacht.conf <<NGINX
server {
    listen 443 ssl;
    server_name $redirect;
    ssl_certificate /etc/letsencrypt/live/eichenwacht-domain/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/eichenwacht-domain/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    location / { return 301 https://$domain\$request_uri; }
}
NGINX
fi
nginx -t
systemctl enable --now nginx
systemctl reload nginx
