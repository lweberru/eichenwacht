set -euo pipefail
umask 077
: "${GAME_IP:?}"
remote=(ssh -i .private/deploy -o IdentitiesOnly=yes -o BatchMode=yes -o ConnectTimeout=8
  -o UserKnownHostsFile=.private/known_hosts -o StrictHostKeyChecking=accept-new "ubuntu@$GAME_IP")
