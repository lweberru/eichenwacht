#!/usr/bin/env bash
source ./remote.sh
[[ ${RELEASE_ID:?} =~ ^[0-9a-f]{64}$ ]]
"${remote[@]}" 'sudo -n mountpoint -q /var/lib/eichenwacht'
bash ./knowledge.sh
if [[ -f .private/import.json ]]; then
  "${remote[@]}" 'sudo -n bash -ec '"'"'
    cd /var/lib/eichenwacht
    if [[ -e world.json ]]; then echo "Existing save protected" >&2; exit 1; fi
    install -o eichenwacht -g eichenwacht -m 600 /dev/stdin world.incoming
    /opt/eichenwacht/node -e "JSON.parse(require(\"node:fs\").readFileSync(\"world.incoming\"))"
    mv world.incoming world.json
  '"'" < .private/import.json
  mv .private/import.json ".private/imported-$(date -u +%s).json"
fi
"${remote[@]}" 'sudo -n systemctl enable eichenwacht && sudo -n systemctl restart eichenwacht && curl --retry 10 --retry-connrefused --retry-delay 1 -fsS http://127.0.0.1:8081/ -o /dev/null && sudo -n /usr/local/sbin/eichenwacht-web'
"${remote[@]}" "sudo -n flock -w 30 /opt/eichenwacht /opt/eichenwacht/node /opt/eichenwacht/release-store.mjs confirm $RELEASE_ID"
