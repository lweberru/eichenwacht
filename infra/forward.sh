#!/usr/bin/env bash
source ./remote.sh
file="$PWD/.private/eichenwacht-forward.service"
cat > "$file" <<UNIT
[Unit]
Description=Eichenwacht port 8080 to STACKIT
After=network-online.target

[Service]
WorkingDirectory=$PWD
ExecStart=/usr/bin/ssh -NT -o ExitOnForwardFailure=yes -o ServerAliveInterval=20 -o ServerAliveCountMax=3 -o StrictHostKeyChecking=yes -o UserKnownHostsFile=.private/known_hosts -o BatchMode=yes -o IdentitiesOnly=yes -i .private/deploy -L 0.0.0.0:8080:127.0.0.1:8080 ubuntu@$GAME_IP
Restart=always
RestartSec=4

[Install]
WantedBy=default.target
UNIT
systemctl --user link "$file"
systemctl --user daemon-reload
systemctl --user enable eichenwacht-forward.service
systemctl --user restart eichenwacht-forward.service
curl --retry 8 --retry-connrefused --retry-delay 1 -fsS http://127.0.0.1:8080/ -o /dev/null
