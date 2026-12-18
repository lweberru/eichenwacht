# Spielserver auf STACKIT

Dieses Verzeichnis verwaltet eine Welt in einem bestehenden STACKIT-Projekt in `eu01`. OpenTofu erzeugt das Netz, die Netzwerkkarte, eine öffentliche IPv4-Adresse, die Firewall mit vier Eingangsregeln, eine Ubuntu-24.04-VM vom Typ [`g2i.2`](https://docs.stackit.cloud/products/compute-engine/server/basics/machine-types/) mit 2 vCPUs und 8 GB RAM, 20 GB Startvolume, ein eigenes Datenvolume mit 5 GB und einen eigenen [Model-Serving-Token](https://docs.stackit.cloud/products/data-and-ai/ai-model-serving/how-tos/manage-auth-tokens/). Die zugehörigen Dienste und die Modellaufrufe können Kosten verursachen.

Die NPCs nutzen [STACKIT AI Model Serving mit geteilten Modellen](https://docs.stackit.cloud/products/data-and-ai/ai-model-serving/getting-started/getting-started-with-shared-models/). Der Standard ist `cortecs/Llama-3.3-70B-Instruct-FP8-Dynamic`. Das Spiel erreicht den OpenAI-kompatiblen Dienst über `https://api.openai-compat.model-serving.eu01.onstackit.cloud/v1`. Das Modell läuft beim Anbieter. Auf der VM laufen der Node.js-Spielserver, die Auslieferung des Webclients und die [deutsche Sprachausgabe](#serverstimmen-auf-der-spiel-vm).

Für freie NPC-Gespräche verwendet der Server denselben Modellzugang wie für Einzelaufträge. Die Gesprächsfunktion sendet Freitext, bis zu sechs vorherige Gesprächsrunden und ausgewählten Spielkontext an den Modelldienst. Details stehen in der [Spielanleitung](../README.md#was-eine-person-behält). Schütze Spielstand und Sicherungen entsprechend. Bei einer Störung des Modells bleiben lokale Aufträge verfügbar und freie Gespräche zeigen einen Fehler an.

## Bestehende Installation

Auf dem Verwaltungsrechner liegt der gültige Zustand im vorhandenen Projektordner. Verwende dort das Verzeichnis `infra` und den Starter `./run`. Er setzt die Projekt-ID und den Pfad zum Service-Account-Schlüssel, wählt eine vorhandene private OpenTofu-Installation oder OpenTofu aus dem Suchpfad und setzt restriktive Dateirechte.

```sh
cd infra
./run output game_url
./run output model_key_expires
./run validate
./run plan
```

**Sichere den Zustand privat.** `terraform.tfstate`, seine Sicherung und gespeicherte Pläne können den API-Schlüssel im Klartext enthalten. Das lokale Verzeichnis `.private/` enthält unter anderem den SSH-Schlüssel. Bewahre diese Dateien und die Projektzugänge zugriffsgeschützt und verschlüsselt gesichert auf. Bei einem Rechnerwechsel übernimm den gültigen Zustand vor einem neuen Plan. Ein leerer Zustand kann zur doppelten Bereitstellung führen. [Hinweise von OpenTofu zu sensiblen Daten](https://opentofu.org/docs/language/state/sensitive-data/)

Die folgenden Befehle gelten im Verzeichnis `infra` auf dem freigeschalteten Rechner.

```sh
ssh -i .private/deploy -o IdentitiesOnly=yes -o UserKnownHostsFile=.private/known_hosts "ubuntu@$(./run output -raw ip)"
```

Auf der VM prüfst du den Dienst mit `sudo systemctl status eichenwacht` und `sudo journalctl -u eichenwacht -n 40`. Der Spielstand liegt in `/var/lib/eichenwacht/world.json`. Bei einer frischen Welt erhältst du den einmaligen Einrichtungscode mit `sudo cat /var/lib/eichenwacht/world.json.admin-code`. Nach Einrichtung des ersten Admins entfällt dieser Schritt. Bei einer Übernahme bleiben vorhandene Rollen erhalten.

## Datenvolume für die Spielwelt

OpenTofu verwaltet das 5-GB-Volume `eichenwacht-world` in der Zone der VM und bindet es über `stackit_server_volume_attach` an. Es nutzt [STACKIT Block Storage der Leistungsklasse 4](https://docs.stackit.cloud/de/products/storage/block-storage/basics/service-plans/) (`storage_premium_perf4`). Das Startvolume trägt Betriebssystem, Software und Sprachmodell. Spielstand, Anmeldeübergabe und Sprachcache liegen auf dem Datenvolume unter `/var/lib/eichenwacht`.

Vor dem ersten Wechsel den Spielstand und den OpenTofu-Zustand getrennt sichern. Die Änderung der VM-Größe kann den Server kurz unterbrechen. Bei der Bereitstellung identifiziert `world-disk.sh` das zusätzliche Laufwerk anhand der Volume-ID und der Virtio-Seriennummer. Es formatiert nur das ausgewählte leere Laufwerk ohne Partitionen oder Signaturen. Das Skript hält den Spieldienst vor der Übernahme an, kopiert und vergleicht den letzten Stand und behält das bisherige Verzeichnis auf dem Startvolume unter `/var/lib/eichenwacht.before-<Volume-ID>`. Bei Daten auf beiden Seiten bricht es vor dem Kopieren ab. Die bisherige Kopie enthält auch Kontodaten. Sie ist nur für root zugänglich und veraltet ab der ersten Speicherung nach der Umstellung.

Der Eintrag in `/etc/fstab` verwendet die Dateisystem-UUID. Bei fehlendem Volume kann die VM zur Fehlerbehebung starten. Der Spieldienst setzt den Mount voraus. So entsteht bei einem fehlenden Laufwerk keine leere Ersatzwelt. Prüfe auf der VM mit

```sh
sudo findmnt -M /var/lib/eichenwacht -o SOURCE,UUID,FSTYPE,OPTIONS
sudo systemctl status var-lib-eichenwacht.mount eichenwacht.service
sudo du -sh /var/lib/eichenwacht
```

Bei einer Störung zuerst den Dienst anhalten und beide Stände separat sichern. Vor dem Neustart das zugehörige Volume und den neuesten gültigen Spielstand prüfen. Das Datenvolume ist mit `prevent_destroy` geschützt. Kosten fallen auch für ein ungenutztes Volume an. Die Sicherung auf der Startdisk ersetzt keine regelmäßige externe Datensicherung.

## Neue Installation

Vorausgesetzt sind ein vertrauenswürdiger Git-Checkout, Linux mit Bash, Git, SSH, GNU tar, curl und OpenTofu ab 1.10. Getestet wurde mit 1.12.6 und dem im Lockfile festgelegten STACKIT-Provider 0.124.0. Das Projekt braucht Zugriff auf Compute, Block Storage, Netzwerk, öffentliche IPs und Model Serving. Das angegebene Image und der Maschinentyp müssen in der Region verfügbar sein.

1. Lege im Projektstamm `eisenwacht-credentials.json` und `eisenwacht-server.env` privat ab. Das JSON enthält den Service-Account-Schlüssel. In der zweiten Datei stehen je eine Zeile `projectid: PROJEKT-UUID` und `orgid: ORGANISATIONS-UUID`. Die Bereitstellung benötigt nur die Projekt-ID. Der Service-Account-Schlüssel bleibt auf dem Verwaltungsrechner.
2. Erzeuge für eine neue Installation einen eigenen SSH-Schlüssel und ersetze die Beispieladresse in `site.auto.tfvars` durch die tatsächliche feste öffentliche Ausgangsadresse des Verwaltungsrechners. Für die automatisierte Anmeldung muss der Schlüssel ohne interaktive Passworteingabe nutzbar sein.

```sh
chmod 600 eisenwacht-credentials.json eisenwacht-server.env
cd infra
umask 077
mkdir -p .private
ssh-keygen -t ed25519 -N '' -f .private/deploy
printf 'ssh_source = "192.0.2.1/32"\n' > site.auto.tfvars
./run init
./run plan -out=.private/stage.tfplan
```

3. Prüfe den Plan. Bei einer **neuen Welt** kannst du ihn direkt anwenden. Für eine Übernahme lies zuerst den folgenden Abschnitt.

```sh
./run apply .private/stage.tfplan
./run plan
```

Der erste SSH-Kontakt speichert den Hostschlüssel lokal. Vergleiche den Fingerabdruck aus `ssh-keygen -lf .private/known_hosts` mit dem ED25519-Fingerabdruck im STACKIT-Startprotokoll. Für eine Prüfung vor der ersten Übertragung kannst du zunächst nur die Infrastruktur bis zur VM und öffentlichen IP bereitstellen und den bestätigten Hostschlüssel vorher hinterlegen.

## HTTPS und Zertifikat

Optional kannst du einen DNS-Namen verwenden. Setze zuerst den A-Eintrag auf die Ausgabe von `./run output -raw ip`. Sobald der Name aufgelöst wird, trage in der privaten `site.auto.tfvars` eine Zeile wie `game_domain = "spiel.example.org"` ein. Prüfe `./run plan` und übernimm die Änderung mit `./run apply`. Certbot holt ein eigenes Zertifikat für den Namen. Danach verweisen beide HTTP-Ports auf diesen Namen. Die HTTPS-Verbindung bleibt auf der angeforderten Domain, ebenso der WebSocket. Der direkte IP-Zugang über HTTPS behält sein eigenes Zertifikat. Ohne `game_domain` bleibt die IP das Ziel.

Öffne die Adresse aus `./run output -raw game_url`. Nginx nimmt HTTPS und WSS auf TCP 443 an und leitet das Spiel an `127.0.0.1:8081` weiter. Nur dieser lokale Proxy darf mit `TRUST_LOCAL_PROXY=1` die Clientadresse für die Anmeldebegrenzung übergeben. Port 80 dient der HTTP-01-Prüfung. Sonstige HTTP-Aufrufe auf 80 und 8080 führen mit Status 308 zur festen HTTPS-Adresse. SSH auf 22 bleibt auf die angegebene Verwaltungsadresse beschränkt.

OpenTofu führt `tls.sh` aus. Dieses installiert Nginx und Certbot 5.12.0, registriert einen ACME-Zugang ohne E-Mail unter Zustimmung zu den Nutzungsbedingungen und beantragt ein [kurzlebiges IP-Zertifikat von Let’s Encrypt](https://letsencrypt.org/2026/03/11/shorter-certs-certbot). Die öffentliche IP muss direkt erreichbar sein. Eine eigene Domain ist dafür nicht erforderlich. Der Zertifikatsschlüssel bleibt auf der VM.

Der Timer `eichenwacht-cert.timer` prüft alle acht Stunden mit einer zufälligen Verzögerung von höchstens 15 Minuten, ob eine Erneuerung ansteht. Certbot kann vor der eigentlichen Anforderung zusätzlich warten. Nach erfolgreicher Verlängerung lädt der Dienst Nginx neu. Auf der VM kannst du Timer, Ablauf und die Testverlängerung prüfen.

```sh
systemctl list-timers eichenwacht-cert.timer
sudo journalctl -u eichenwacht-cert.service -n 40
sudo openssl x509 -in /etc/letsencrypt/live/eichenwacht/fullchain.pem -noout -dates -issuer
sudo /opt/certbot/bin/certbot renew --cert-name eichenwacht --dry-run --run-deploy-hooks --deploy-hook "systemctl reload nginx"
```

Der Dienst startet automatisch. Bei einer Neuinstallation mit `start_game = false` steht die Zertifikatsprüfung bereit, während der Spielprozess auf seine Aktivierung wartet.

## Bestehende Welt übernehmen

1. Setze vor dem ersten Plan `start_game = false` in `site.auto.tfvars`. Wende den Plan an. So wird die Software vorbereitet, ohne eine leere Welt zu starten.
2. Kontrolliere, dass auf der Ziel-VM noch kein Spielstand existiert. Plane mit `start_game = true`. Falls die bisherige Adresse auf den Verwaltungsrechner zeigt, kannst du zusätzlich `forward_existing = true` setzen. Dafür braucht der lokale Benutzer systemd mit aktiviertem Linger und Port 8080 muss beim Aktivieren frei sein.
3. Beende die alte Instanz regulär, sichere ihren letzten Stand und lege eine Kopie als `infra/.private/import.json` mit Modus 600 ab. Wende den geprüften Plan an. Das Startskript lehnt das Überschreiben einer vorhandenen Welt ab. Es prüft das JSON und übernimmt die Datei vor dem ersten Start.
4. Überprüfe HTTPS, die WSS-Verbindung zu `/welt`, die Figuren und Rollen. Ab jetzt ist die Datei auf der VM maßgeblich. Eine Rückkehr zum alten Server erfordert dessen gestoppten Dienst, eine Sicherung der neuesten Welt von der ebenfalls gestoppten VM und die Aufhebung der Weiterleitung. Betreibe den Stand nur an einer Stelle.

Die optionale Weiterleitung läuft als `systemctl --user status eichenwacht-forward` und führt den alten Port 8080 über SSH zur VM. Sie verändert kein DNS. Dort erfolgt die Umleitung auf HTTPS. Speichere die HTTPS-Adresse direkt als Lesezeichen. So entfällt der unverschlüsselte erste Aufruf über den alten Rechner. Zum Abschalten die Unit mit `systemctl --user disable --now eichenwacht-forward` beenden und `forward_existing = false` setzen. Das Entfernen einer OpenTofu-Startaktion stoppt keinen laufenden Dienst.

## Änderungen und Schlüsselwechsel

- Eine Änderung der versionierten Dateien unter `client/`, `server/` oder an `package.json` löst die Installation beim nächsten Plan und Apply aus. Neue Dateien vor dem Plan in Git aufnehmen. Verändere den Checkout zwischen Plan und Apply nicht. Die Installation prüft den SHA-256-Wert des Node-Archivs, versendet nur versionierte Laufzeitdateien und startet den Dienst neu. Spieler melden sich anschließend neu an.
- `model` in `site.auto.tfvars` wählt eine andere im Projekt verfügbare Chat-Modell-ID. Das Modell muss das JSON-Format aus `server/story.js` liefern können.
- Der Schlüssel gilt 2160 Stunden. Prüfe `./run output model_key_expires`. Erhöhe vor Ablauf `key_version` in `site.auto.tfvars` von standardmäßig `"1"` auf `"2"`, später weiter. Erzeuge und prüfe einen Plan, wende ihn an und teste ein Gespräch. Das Spiel zeigt **KI** bei einer gültigen Antwort. Der Wechsel wird durch einen Apply ausgelöst. Es läuft kein automatischer Rotationsdienst.
- Der Token wird über SSH an die VM übermittelt. Nur root darf die Datei `/etc/eichenwacht/game.env` lesen. systemd gibt die Werte an den Spielprozess weiter. Keine Schlüssel in Cloud-Init, Client, Spielstand, Versionsverwaltung oder öffentliche Fehlerberichte schreiben.
- Änderungen an der Infrastruktur können Ressourcen ersetzen. Die VM ist mit `prevent_destroy` geschützt. Das Startvolume soll nach einer Löschung erhalten bleiben und kann weiter Kosten verursachen. Die Sicherung der Spielwelt und eine externe Sicherungshistorie bleiben eigenständige Betriebsaufgaben.

## Serverstimmen auf der Spiel-VM

OpenTofu ruft beim Release über `deploy.sh` das Skript `server/voice/install.sh` auf. Die erste Bereitstellung benötigt ausgehendes HTTPS zu PyPI und Hugging Face. Das Skript prüft die Paket- und Modellprüfsummen für Ubuntu 24.04 auf x86-64. Der Modellpfad unter `/opt/eichenwacht/voice-…` wird als `TTS_HOME` an den Spieldienst übergeben. Neue Releases verwenden die Installation weiter, solange sich Installer, Modellvorbereitung und Paketliste nicht ändern. Der Dienst startet bei Bedarf einen Piper-Prozess mit einem CPU-Thread, reduzierter Priorität und eigener Umgebung ohne die KI-Zugangsdaten. Die Stimmen brauchen keinen zusätzlichen Port oder API-Schlüssel.

Bei der Installation erstellt `prepare.py` aus dem geprüften MLS-Modell eine lokale Kopie `speech.onnx`. Ein zusätzlicher Eingang setzt die Dauer der Kontextlaute auf null. So kann der Textencoder kurze Äußerungen mit einem längeren Vorsatz verarbeiten, ohne dafür Audio zu erzeugen. Das Original und seine Gewichte bleiben unverändert. Vor der Umschaltung prüft `check.py` mit dem echten Modell kurze und lange Sätze, Satzgrenzen und die Verarbeitung von Chattext. Zur Wiederholung im Projektverzeichnis `"$TTS_HOME/bin/python" -B server/voice/check.py "$TTS_HOME"` aufrufen.

Die bestehende Spielverbindung überträgt MP3 nur nach der Figurenwahl. Öffentliche Dialoge werden in `/var/lib/eichenwacht/voices/` nach Modellversion, Sprecher und normalisiertem Text gespeichert, bis zu 256 MiB. Der Cache-Schlüssel enthält automatisch Prüfsummen von Worker, Modellvorbereitung, Installer und Paketliste. Alte Dateien fallen mit der Zeit aus dem Cache. Freie Beiträge und generierte Antworten werden nur für angemeldete Figuren mit passender Gesprächshistorie oder aktueller Nachricht akzeptiert. Die letzten 24 privaten Tondateien bleiben je Sitzung im Speicher. Beim Löschen des Gesprächs oder Verlassen der Figur endet die Wiederverwendung dieser Tondateien. Der Textverlauf folgt weiterhin den Spielregeln. Ohne `TTS_HOME` bleibt die Browserausgabe für eigene Installationen verfügbar.

Für einen Test auf einer separaten Instanz im Projektverzeichnis `npm run lasttest` oder `npm run lasttest -- --platz` ausführen. Für die Sprachlast genügt die Umgebungsvariable `TTS_HOME` mit dem installierten Modellpfad. Die Testwelt läuft nur auf der Loopback-Schnittstelle, erzeugt ihre Figuren selbst und öffnet keine Spielstanddatei. Pro Stufe sind es knapp zwei Sekunden Aufwärmzeit und zwölf Sekunden Messzeit. Die Kennzahlen und Grenzen stehen im [Prüfstand](../FEATURES.md#lasttest).
