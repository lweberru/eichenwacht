# Turmwache · Beobachtung und Einzelfreigabe

Die Turmwache überwacht Eichenwacht auf einer eigenen Maschine. Standardmäßig beobachtet sie nur. Mit dem separat eingerichteten Backup-Helfer ist nach persönlicher Freigabe ein einzelner verschlüsselter Upload möglich. Probeentscheidungen bleiben dauerhaft wirkungslos. Modell, MCP-Werkzeuge und GitHub können keine Maßnahmen starten.

## Modellfehler und STACKIT-Status

Der Sensor unterscheidet im Fünf-Minuten-Fenster `Modelldienst nicht erreichbar` von Sprachfehlermeldungen. Er übermittelt nur Zähler und den Zeitpunkt der letzten Modellwarnung. Ein Fall entsteht nach 30 Sekunden anhaltendem Signal. Schon eine Warnung kann dafür genügen. Erholung bedeutet fünf Minuten ohne weitere Warnung. Ob ein neuer Aufruf gelang, bleibt offen.

Bei `STACKIT_MODEL_STATUS=1` ruft die Turmwache alle zwei Minuten die [öffentliche Statusübersicht](https://status.stackit.cloud/api/v2/summary.json) ab. Die Anfrage enthält keine Spiel- oder Vorfalldaten. Nur explizit mit **AI Model Serving** verknüpfte laufende Meldungen zählen. Der Zeitpunkt der letzten Modellwarnung muss in der Wartung liegen oder seit Beginn einer laufenden Störung eingetreten sein. Die Bezeichnung GPU stammt aus dem Wartungstitel. Freitexte werden verworfen. Ein fehlgeschlagener oder über fünf Minuten alter Abruf gilt als unbekannt. Das Spiel liefert keine eindeutige technische Fehlerursache.

DOT findet die Einordnung im Befund, im Ereignis und in `betrieb_vorfall`. Bei einem geänderten Befund bleibt der erste Eintrag im Verlauf erhalten. `server_status` unter `turmwache.tagesbericht` und `betrieb_updates` unter `tagesbericht` liefern zusätzlich den letzten innerhalb von 24 Stunden eröffneten oder noch offenen Modellfall (`letzterModellfehler`) und bei aktivem Abgleich den aktuellen `stackitModelServing`-Abruf. Eine Wartung allein löst keinen Fall aus. Für Modell- und Sprachwarnungen gibt es keine KI-Selbstdiagnose, keine Befehle und keine Freigabe.

Vor dem Update das Journal sichern. Auf der Turmwache `watch.mjs`, `monitor.mjs`, `provider.mjs`, `journal.mjs`, `evidence.mjs` und `investigations.mjs` zusammen aktualisieren. Nur bei bestätigtem STACKIT-Modellendpunkt des Spiels die Variable für den Dienst setzen. Nach dem Neustart der Turmwache auf dem Spielserver `collector.mjs`, `monitor.mjs` und `log-summary.mjs` aktualisieren und nur `turmwache-sensor` neu starten. Vor einem Anbieterwechsel die Variable entfernen und die Turmwache neu starten.

## Regelmäßige Prüfung des Spielstarts

Ein isolierter Chromium-Browser öffnet die öffentliche Seite `/spielen?lang=de` und lädt sie erneut. Die Probe prüft das Anmeldeformular mit Kontoname, sichtbarem und bearbeitbarem Passwortfeld und aktiver Schaltfläche. Das erfasst auch Startfehler, bei denen HTTPS, Spielschleife und WebSocket für sich genommen funktionieren. Die Probe meldet sich nicht an. Sie läuft als Bot mit leerem Profil und speichert weder Seiteninhalte noch Kontodaten oder Fehlermeldungen im Klartext.

- Vier Minuten nach Ende des letzten Laufs startet die nächste Probe. Die Turmwache stößt bei einer neuen extern beobachteten Spielversion und nach dem ersten Fehlschlag eine vorgezogene Prüfung an.
- `betrieb_updates.browser` zeigt die letzte Messung mit Zeitpunkt, Dauer, beobachteter Version, Erstaufruf (`start`), Neuladen (`neu`) und Fehlerfolge. Nach einem gescheiterten Erstaufruf bleibt `neu` leer. Das Journal erfasst schon den ersten Fehler. Zwei aufeinanderfolgende fehlerhafte Läufe derselben Version öffnen den Fall **Spielstart im Browser**. Ein erfolgreicher Doppellauf meldet Erholung. Der Fall schließt nach zehn stabilen Minuten bei einer weiteren erfolgreichen Prüfung.
- JavaScript-Ausnahmen wie `ReferenceError` haben Vorrang vor einem pauschalen WebGL-Hinweis. Modulfehler, ein fehlendes Formular und ein fehlgeschlagener Grafikkontext des Spiels werden getrennt erfasst. Eine defekte Kontrollumgebung, ein abgestürzter Browser oder ausgebliebene Ergebnisse führen zum separaten Fall **Browsermessung**. Sie beweisen weder Ausfall noch Erholung des Spiels.
- Beide Fallarten dienen nur der Meldung. Keine KI-Reparatur, keine Befehle und keine Freigabe. DOT sieht die offenen Fälle im Serverstatus und im Betriebsjournal. Push für neue Störungen setzt ein Abo für `betrieb.stoerung` voraus. Das Freigabeabo bleibt davon getrennt.
- Die Probe verwendet Software-WebGL in Chromium. Einzelne GPU-, Browser- oder Geräteeinstellungen bei Spielern und Fehler nach dem Absenden von Zugangsdaten bleiben außerhalb der Messung.

### Einrichtung auf der Turmwache

`probe.mjs`, Node 22 als `node`, `node_modules/playwright-core` und das zum Paket passende Verzeichnis `chrome-headless-shell-linux64` samt Ubuntu-Laufzeitbibliotheken unter `/opt/ew-probe` bereitstellen. Geprüft mit Playwright Core 1.64.1 und Headless Shell 1248. Browser und Bibliotheken bei Updates gemeinsam aktualisieren. Eigenes Systemkonto `ew-probe` ohne Login einrichten. Unter Ubuntu 24.04 `ew-probe.apparmor` als `/etc/apparmor.d/ew-probe` installieren und laden, damit der Browser seine Sandbox nutzen kann. Die drei Units `turmwache-browser.service`, `.timer` und `.path` installieren. Die Probe hat keinen Zugriff auf das Betriebsjournal oder die Zugangsdaten der Turmwache.

Einmal die Service-Unit starten und `/run/ew-probe/status.json` prüfen. Timer und Path-Unit aktivieren. Vor dem Wechsel das Journal sichern. `watch.mjs`, `startup.mjs`, `journal.mjs` und `investigations.mjs` gemeinsam bereitstellen und die Turmwache mit `BROWSER_CHECK=1` neu starten. Zum Abschalten die Variable entfernen, den Beobachter neu starten und Timer, Path-Unit und laufende Browserprobe stoppen.

## Einmaliger Backup-Upload

1. Nur ein abgewiesener PUT mit HTTP 429, 500, 502, 503 oder 504 beendet den regulären Job mit Status 75. Ungewisse Netzwerkfehler, Aufbewahrung, fehlender Timer oder unklare Daten bleiben manuell zu klären. Der Helfer wartet bis zu 17 Minuten. Er übermittelt die Kennung genau dieses fehlgeschlagenen Laufs über sein eigenes Clientzertifikat.
2. Die Turmwache bindet den Vorschlag `backup-upload-v1` an Fall, Lauf, Version und Spielstart. Frist 15 Minuten. Der private Link führt zur Admin-Anmeldung. Eine Zustimmung gilt nur für den angezeigten Eingriff. Ablehnung, geänderte Lage, Erholung, Wiederholung innerhalb eines Tages oder veraltete Messwerte sperren den Versuch.
3. Der Helfer muss die Freigabe innerhalb von 45 Sekunden abholen. Das Journal reserviert sie atomar vor der Antwort. Innerhalb von höchstens zehn weiteren Sekunden und vor Fristende prüft der Helfer lokal Backupstatus, aktuelle Speicherung, Datenträger, Platz und Dienste erneut. `/run/turmwache-pause` blockiert neue Uploads. Ein laufender Upload wird dadurch nicht abgebrochen.
4. Der Helfer verschlüsselt die aktuelle Welt und sendet genau einen PUT mit Überschreibschutz und eine HEAD-Abfrage zur Größenkontrolle. Kein Listen oder Löschen. Die normalen Aufbewahrungsregeln beim nächsten regulären Lauf bleiben erhalten. Ein erfolgreich geprüfter Upload zählt im Bericht. Eine Wiederherstellungsprobe ist separat erforderlich.
5. Ohne Ergebnis nach zwei Minuten markiert das Journal den Versuch als unklar. Objektbestand und Dienstjournal manuell prüfen. Niemals erneut automatisch anstoßen. Ein bestätigter Ersatzupload lässt die ursprüngliche systemd-Fehlermeldung zu Diagnosezwecken stehen. Der Messdienst ordnet die Bestätigung genau diesem Lauf zu. Der Fall schließt nach zehn stabilen Minuten.

### Installation und Abschalten

Auf der Turmwache `repair.mjs` mit dem Journal installieren. Auf dem Spielserver benötigt der Sensor `backup-state.mjs`. Der Helfer braucht die lesbaren Dateien `backup-state.mjs`, `repair.mjs`, `retry.mjs`, die Unit `turmwache-retry.service` und ein eigenes mTLS-Clientzertifikat mit CN `repair`. Er läuft unter dem bestehenden Sicherungskonto mit derselben Speicherverbindung. Seine Programmlogik enthält keinen Löschlauf. Der Speicherzugang des Sicherungskontos selbst hat weiter die Rechte des regulären Jobs. Die Unit nur per `OnFailure=turmwache-retry.service` in einem Drop-in von `eichenwacht-backup.service` anfordern. Keine zeitgesteuerten Uploads durch die Turmwache.

Erst nach Aktualisierung von Spiel, Messdienst und MCP 1.4.0 mit gültiger DOT-Bindung auf der Turmwache `BACKUP_RETRY=1` setzen und den Beobachter neu starten. Zum Abschalten die Variable entfernen und den Beobachter neu starten. Bereits reservierte Aufträge im Journal prüfen. Vor einem Rückbau zuerst die Freigaben deaktivieren und den Helfer auslaufen lassen.

## Stufe 6 · Signierte Befehlspläne

Bei passendem Messbefund wählt die KI bis zu zwei unterschiedliche Maßnahmen in der gewünschten Reihenfolge. Die Turmwache ergänzt für jede Maßnahme eine feste Prüfung davor und danach. Alle drei oder sechs Befehle erscheinen vor der Freigabe. Die KI kann keine Programmtexte oder Argumente einschleusen. Außerhalb des Katalogs bleibt der Vorschlag manuell. Der Backup-Upload hat weiterhin einen separaten Freigabeweg.

| Messbefund | Möglicher Eingriff auf dem Spielserver | Wirkung |
| --- | --- | --- |
| TLS-Zeitgeber inaktiv | Bereits aktivierten Timer starten | Kann einen verpassten Erneuerungslauf nachholen |
| Zertifikat unter 21 Tagen Restlaufzeit | Zertifikatsdienst starten oder nginx neu laden | Certbot kann Zertifikate ersetzen und nginx über seinen Deploy-Hook neu laden |
| Auffälliger externer Diensttest, auch bei unbekannter Störung | nginx neu laden | Übernimmt die vorhandene Konfiguration |
| Externe MCP-Metadaten fehlen trotz laufendem Dienst | MCP neu starten | Kurze Unterbrechung, aktuelle Links und Anmeldungen können verfallen |

Die Befehlsliste enthält alle direkten Programmaufrufe des Ausführungsdienstes. Bei systemd-Diensten gelten die beschriebenen Folgewirkungen. Spielneustart, Spielstandänderungen, freie Shell, Paketinstallation, Löschen und selbstständige Rücknahme gehören nicht zum Katalog.

1. DOT soll `dotText` unverändert mit allen Prüfungen und SHA-256 anzeigen. Mit der Liste auf der Admin-Seite abgleichen. Nur dort über **Genau diese Befehle einmal ausführen** bestätigen. Bei Abweichungen ablehnen. Eine Chat-Nachricht allein erteilt keine Freigabe.
2. Erst nach Admin-Anmeldung und Klick signiert der MCP den gespeicherten Auftrag einschließlich Ziel, Kennung, Fall, Fassung, Spielversion, Start, Frist, Reihenfolge und Befehlen. Keine Befehle aus Formulardaten. Eine andere Liste braucht eine neue Freigabe.
3. Der Ausführungsdienst muss sich in den vergangenen 20 Sekunden gemeldet haben. Das Journal vergibt den Auftrag innerhalb von 45 Sekunden höchstens einmal. Der Dienst prüft Signatur und Katalog unabhängig und legt eine lokale Sperrdatei für die Prüfsumme an. Vor jedem Befehl überprüft er Spielinstanz, aktuelle Statusdatei, Pausensignal und eine neue Schrittfreigabe. Er startet direkt die festen Argumentlisten ohne Shell.
4. Bei Fehler, abgelaufener Frist oder geänderter Lage stoppt die Folge. Ein bereits gestarteter systemd-Auftrag kann nach einem Timeout weiterlaufen. Nach 90 Sekunden ohne Rückmeldung gilt der Versuch als unklar. Keine Wiederholung. Bei unklarem oder gestopptem Versuch oder nach zwei Minuten weiterhin auffälligem Signal folgt eine lesende Diagnose. Rückgabecode 0 belegt keine Erholung.
5. `betrieb_vorfall` zeigt den Plan, die persönliche Entscheidung, `plan.ausfuehrungsstatus`, Befehle und gemeldete Rückgabecodes. Nach einer unterbrochenen Verbindung zusätzlich das lokale Journal von `turmwache-executor` prüfen.

### Einrichtung und Abschalten

Auf dem Spielserver benötigt der MCP ab 1.6.0 `SIGN_COMMANDS=1` und das Credential `plan-signing` mit einem eigenen Ed25519-Schlüssel. Nur den öffentlichen Schlüssel als `plan-public` auf der Turmwache und beim Ausführungsdienst hinterlegen. Eigenes mTLS-Zertifikat mit CN `executor` ausstellen. Auf dem Spielserver das Systemkonto `ew-plan`, die Polkit-Regel `60-ew-plan.rules`, die Unit `turmwache-executor.service`, `commands.mjs` und `executor.mjs` installieren. Sensor mit `collector.mjs` und `monitor.mjs` aktualisieren. Vor dem Versionswechsel das Betriebsjournal sichern. Turmwache mit allen Modulen derselben Version, aktiver Planung und `AI_COMMANDS=1` starten. Danach den Ausführungsdienst starten. In DOT `befehlsfreigabe` und `befehlsdienst` prüfen.

Die Datei `/run/turmwache-pause` blockiert neue Schritte und den gesonderten Backup-Helfer. Zum Abschalten von Stufe 6 den Ausführungsdienst stoppen und auf der Turmwache `AI_COMMANDS=0` setzen und neu starten. Gespeicherte Entscheidungen und Einmalsperren erhalten.

## Stufe 5 · Reparaturpläne für DOT

Nach einer erfolgreichen Diagnose kann die KI für eine noch aktive Störung einen individuellen Plan vorlegen. Das gilt auch bei unbekannter Kategorie, einem Rückfall oder einem gestoppten, unklaren oder wirkungslosen Backup-Versuch. Bei einem regulären Backup-Auftrag bleibt dessen separate Entscheidung maßgeblich. Eine Ablehnung oder ein Fristablauf startet keine neue Freigaberunde. GitHub-Texte lösen keine Planfreigabe aus.

1. Das Modell erhält die eingegrenzten Befunde aus Stufe 4 und die geprüfte Diagnose. Es formuliert Ziel, Voraussetzungen, zwei bis vier Schritte, Risiko, Abbruchkriterium, Rückweg und Erfolgskontrolle. Bei unsicherer Ursache zuerst die Gegenprobe bewerten. Bei Backup-Fällen gilt die Planfreigabe ausschließlich für lesende Prüfungen.
2. Die Planung hat höchstens zwei zusätzliche Modellaufrufe und 38 Sekunden. Ein Filter prüft Format, Länge und auffällige Inhalte. Fachliche Richtigkeit muss der Betreiber prüfen. Ohne gültigen Plan, bei fehlenden frischen Hostdaten oder bei einem Lagewechsel gibt es keine neue Freigabe. Die Diagnose und der Grund stehen im Journal.
3. Das bestehende Ereignis `betrieb.freigabe_noetig` meldet nur Fallnummer und Status. DOT ruft `betrieb_vorfall` ab und zeigt die konkrete Fassung mit privatem Link. Das Feld `plan.status` beschreibt die Planentscheidung. `entscheidung` und `reparatur` betreffen weiterhin den früheren Einzelauftrag oder die Probe.
4. Über den Link mit dem ausstellenden Admin-Konto anmelden. Den Plan prüfen und **Plan zur manuellen Umsetzung freigeben** oder **Ablehnen** wählen. Der Link gilt höchstens 15 Minuten ab Erstellung. Erholung, Wechsel von Spielstart, Version oder Mount und veraltete Messwerte machen eine offene Anfrage ungültig.
5. Die Entscheidung für `plan-manuell-v1` dokumentiert ausschließlich die Zustimmung zu dieser Fassung. Der Betreiber setzt sie manuell um. Ohne Stufe 6 kann nur `backup-upload-v1` einen Auftrag erzeugen. Das Journal enthält unter `planverlauf` die Fassungen samt Anlass, Inhalt, Zeit und Status. Die Turmwache beobachtet das Signal weiter. Weder Zustimmung noch Erholung belegen, dass die Maßnahme ausgeführt wurde.

### Aktivierung

Zuerst den kompatiblen MCP ab 1.5.0 installieren. Das Journal sichern und die Module der Turmwache einschließlich `plans.mjs` und `push.mjs` gemeinsam aktualisieren. Mit `AI_PLANS=1` und aktiver Diagnose den Dienst neu starten. `server_status` meldet für DOT `turmwache.planfreigabe`. Bei aktiver Planung entfallen die sonstigen Probeentscheidungen für neue Fälle. Mit `AI_PLANS=0` und Neustart verfällt die offene Planfreigabe. Bereits dokumentierte Entscheidungen bleiben erhalten.

## Stufe 4 · Selbstständige Diagnose

Alle 15 Sekunden sucht die Turmwache einen offenen Anlass. Neue Vorfälle und Rückfälle zählen getrennt. Der Agent prüft auch einen lokal gestoppten Versuch und ein unklares Reparaturergebnis, einschließlich einer fehlenden Rückmeldung. Nach einem bestätigten Upload untersucht er ein nach 120 Sekunden weiter auffälliges Signal erneut. Ein nicht bestätigter Upload erlaubt keine Aussage über den Objektbestand. Zuerst Objekt, Zeitpunkt und Größe manuell abgleichen. Die Diagnose verbraucht und erteilt keine Freigabe.

Der Messdienst zählt einmal pro Minute bis zu 200 Fehlermeldungen ab Schweregrad „err“ aus fünf Minuten. Er unterscheidet Speicher, Ein-/Ausgabe, Netzwerk, Dienste und sonstige Fehler anhand lokaler Textmuster. Einträge darüber kennzeichnet er als begrenzt. Die Zeilen verlassen die Spiel-VM nicht. Ab fünf Meldungen entsteht ein Fall „OS-Fehler“. Eine fehlgeschlagene Zählung bedeutet unbekannt. Ab 90 Sekunden meldet die Turmwache die Lücke. Die Kategorien sind Indizien. Einzelne Meldungen können mehrere Ursachen haben.

### Wie eine Diagnose entsteht

Das eingerichtete Modell wählt über native Werkzeugaufrufe selbst die nächste Abfrage. Dafür erhält es die Fallkategorie, den Anlass, dessen Alter, den Signalzustand und die Reparaturphase. Bei unbekannter Kategorie bleiben Freitexte lokal. Jedes Werkzeug hat feste SQL-Abfragen und eine Positivliste der übermittelbaren Felder. Weder Shell noch freie Abfragen, Internetrecherche, Zugangsdaten, Anfragenummern oder Spielstände stehen dem Modell zur Verfügung.

| Werkzeug | Daten |
| --- | --- |
| `get_server_health` | Spielschritte, Speichern, Fehler und Auslastung einschließlich Spitzen aus 15 Minuten |
| `get_service_status` | Dienste, Timer, Exportalter, Starts und automatischer Neustartzähler |
| `read_service_logs` | Aggregierte Fehlerklassen, Kernel- und Sprachdienstmeldungen |
| `get_disk_usage` | Mount, Schreibschutz, Platz und Inodes |
| `get_backup_status` | Alter der letzten Bestätigung, Fehlerstatus und Reparaturphase |
| `get_release_history` | Bis zu zehn beobachtete Versionen und Starts aus 24 Stunden |
| `get_incident_history` | Bis zu fünf frühere gleichartige Fälle mit Ergebnis und parallele Kategorien |
| `get_external_checks` | HTTPS, WebSocket, TLS, Versionsabgleich und MCP-Metadaten |
| `get_observer_health` | Zustand der Turmwache und Alter ihrer Quellen |

Höchstens drei Auswahlrunden und fünf verschiedene Modellabfragen pro Untersuchung. Der Dienst ergänzt je nach Fall bis zu zwei fehlende Pflichtabfragen. Ein getrennter Modellaufruf wertet ausschließlich den projizierten Befund aus. Gesamtdauer höchstens 60 Sekunden. Höchstens 12 Untersuchungen pro Stunde und 48 pro 24 Stunden einschließlich Wiederholungen. Bei einem Fehler ist nach zwei Minuten eine weitere Diagnose möglich. Datenbank und Protokoll überstehen einen Neustart.

DOT erhält die letzte Einschätzung im Feld `diagnose` des Falls. Unter `betrieb_vorfall` stehen die Modellanfragen, abgefragten Werte, Pflichtprüfungen und Ergebnisse im Verlauf. Eine Einschätzung ist eine unbestätigte Hypothese, keine Handlungsanweisung. Bei unklarem oder gestopptem Versuch wird nur der KI-Prüfvorschlag übernommen. Entsprechendes gilt, wenn der automatische Neustartzähler null ist und mindestens zwei Spielstarts innerhalb von jeweils 30 Sekunden zu verschiedenen Versionsänderungen passen. Diese zeitliche Zuordnung ist kein Ursachenbeweis. Die tatsächliche Reparaturphase stammt aus dem Journal. Eine geänderte Falllage während der Untersuchung verwirft die Antwort. Zeitablauf, fehlerhafte Ausgaben und gesperrte Werkzeuge lassen die Regelüberwachung weiterlaufen. Die Diagnose erstellt keine neuen Ereignisabos.

### Betrieb

Auf der Turmwache `agent.mjs`, `evidence.mjs` und `investigations.mjs` mit `watch.mjs`, `journal.mjs`, `triage.mjs` und `monitor.mjs` aus demselben Stand ausliefern. Auf der Spiel-VM `collector.mjs`, `log-summary.mjs` und `monitor.mjs` gemeinsam installieren. Vor dem Wechsel das Betriebsjournal sichern. Nur die beiden Turmwache-Dienste neu starten. Mit `AI_DIAGNOSIS=0` und einem Neustart der Turmwache lassen sich die Modellaufrufe abschalten. Die Freigaberegeln und die Überwachung bleiben bestehen.

## Datenfluss

- Der Spielprozess schreibt nach dem regulären Speichern alle fünf Sekunden mit `OPS_PULSE` einen getrennten, atomar ersetzten Bericht. Tickabstände, Spitzenzeit, abgeschlossene Speichervorgänge, technische Anmeldefehler, Abbrüche und Anzahl der Zustandsbilder sind aggregiert. Der Bericht enthält weder Freigaben noch Namen. Ohne konfigurierte Ausgabedatei bleibt das Spiel unabhängig.
- Der Messdienst auf der Spiel-VM prüft alle zehn Sekunden System, Dienste, Speicher und Statusbericht. Er zählt im Journal passende Fehlermeldungen und sucht nach der letzten Bestätigung des Backup-Uploads. Das ersetzt keine Wiederherstellungsprobe. Der Systembenutzer braucht Lesezugriff aufs Journal. Die Weltdatei liest er nicht.
- Der zweite Server prüft alle 30 Sekunden HTTPS, Zertifikat, die erste Nachricht auf /welt und die MCP-Metadaten. Eine Anmeldung am Spiel ist dafür unnötig. Er liest öffentliche Issues und Kommentare alle zwei Minuten. Meldungstexte werden nur lokal kategorisiert. Ein GitHub-Hinweis reicht nie für eine Probeentscheidung.
- Die KI nutzt den begrenzten Diagnosezugang mit neun Leseabfragen. Die Regelüberwachung arbeitet unabhängig weiter.
- Messwerte liegen 30 Tage in SQLite, abgeschlossene Vorfälle und Ereignisse 180 Tage. Die Turmwache erkennt Dienststarts und neue Spielversionen. Sie kann den Anlass eines manuellen Starts nicht aus dem Prozesszustand ableiten.

## DOT

Nur die Kombination aus explizit eingerichtetem Admin-Lesezugang und gebundenem OAuth-Client sieht die Erweiterung. Der reguläre Serverstatus enthält für diese Verbindung den Stand der Turmwache. Ab MCP 1.2.1 enthält er bei einer offenen Anfrage auch den privaten Bestätigungslink und eine stündlich erneuerte Übersicht über die letzten 24 Stunden. Sie zeigt die Zahl der erfolgreichen Proben und der Messungen seit Beginn der jeweiligen Beobachtungszeit. Aus Lücken wird keine Verfügbarkeit abgeleitet. Für eine vollständige Abfrage verwendet DOT zusätzlich die folgenden Werkzeuge.

1. `betrieb_updates` mit der zuletzt verarbeiteten Ereignisnummer in `seit`. Solange `weitere` gilt, mit `stand` fortsetzen. Bei einer Lücke die offenen Fälle mit dem Verlauf abgleichen. Messzeiten prüfen. Fehlende Daten bedeuten „unbekannt“.
2. `betrieb_vorfall` mit der numerischen Fallnummer zeigt Befund, Maßnahmen, Entscheidungen und frühere Fälle. `betrieb_verlauf` liefert die Chronik rückwärts mit `vor` als exklusiver Grenze.
3. `betrieb_entscheiden` liefert für einen offenen Vorschlag einen privaten, befristeten Link. Im privaten Chat als klickbaren Link anzeigen. Ohne Ticket gibt die Seite HTTP 403 zurück. Der Besitzer des Tickets muss sich mit dem Admin-Konto anmelden, das den gebundenen Zugang DOT eingerichtet hat. Die Anmeldung läuft über den Spielserver. Der MCP prüft den kurzlebigen Nachweis im Export und die aktive OAuth-Verbindung vor der Anzeige und der Entscheidung. Erst der ausdrückliche Klick nach der Anmeldung bestätigt die konkrete Maßnahme. Bei fehlendem Spielzugang ist nur manuelle Hilfe möglich.
4. DOT meldet neue Fälle, Erholung, Wiederholung und Abschluss. Der Betreiber erhält einen Hinweis bei fehlendem Kontakt. Der stündliche Abruf bleibt parallel zur Push-Zustellung aktiv.

## Ereignisse ab MCP 1.3.0

Die Turmwache versendet direkt von ihrer eigenen Maschine. `betrieb.stoerung` meldet einen neuen Fall, `betrieb.freigabe_noetig` eine noch offene Entscheidung. `betrieb.erholt` meldet ein normales Signal, `betrieb.rueckfall` das Wiederauftreten und `betrieb.abgeschlossen` den Abschluss nach zehn stabilen Minuten. Die Ereignisdaten enthalten ausschließlich die numerische Fallnummer und den Status. Entscheidungen bleiben beim Menschen.

- Pro OAuth-Familie, Ziel und Ereignis wird ein Abo erneuert. Es beginnt beim aktuellen Journalstand, ohne historischen Abruf. Höchstdauer 24 Stunden, höchstens 32 Abos. Callback und Schlüssel bleiben in der geschützten Datei `push.sqlite` außerhalb der Journalsicherung. Bei Verlust müssen die Abos neu angelegt werden.
- Nur HTTPS auf Port 443 für chatgpt.com und openai.com samt Subdomains mit öffentlicher IPv4-Adresse. Die Verbindung verwendet die geprüfte Adresse mit TLS-Namensprüfung und folgt keinen Weiterleitungen. Vor der ersten Zustellung muss der Empfänger eine signierte Zufallsanfrage korrekt beantworten. Eine andere Callback-Domain erfordert vorab eine Prüfung.
- Alle zehn Sekunden gleicht der MCP die Betriebsberechtigung über gegenseitig authentisiertes TLS ab. Widerruf entfernt die betroffenen Abos beim Abgleich. Bei Ausfall des MCP oder veralteten Spieldaten sendet die Turmwache höchstens bis zehn Minuten nach dem letzten gültigen Abgleich. Danach pausiert sie bis zur erneuten Bestätigung oder zum Ablauf des Abos.
- Die Turmwache prüft das Journal alle zwei Sekunden. Bei temporären Fehlern folgen bis zu sechs Wiederholungen mit wachsendem Abstand und gleicher Ereignis-ID. HTTP 410 löscht das Abo. Dauerhafte Fehler und ausgeschöpfte Wiederholungen überspringen das Ereignis. Der Stundenabruf deckt Lücken ab. Unabhängige Abos können in unterschiedlicher Reihenfolge eintreffen.
- Für die Aktualisierung die Module `watch.mjs`, `journal.mjs`, `webhook.mjs` und `push.mjs` gemeinsam bereitstellen und die Turmwache neu starten. Vorher das Betriebsjournal sichern und die bisherigen Module für die Rückkehr aufbewahren. Anschließend den [MCP aktualisieren und die Verbindung testen](../mcp/README.md#betriebsereignisse-ab-mcp-130).

## Betrieb und Tests

Node.js 22 mit node:sqlite. Die beiden systemd-Units laufen unter eigenen Konten auf getrennten Maschinen. Ein privater Kanal mit gegenseitiger TLS-Authentisierung trennt Messdienst und MCP. Schlüssel und Bindung über systemd-Credentials bereitstellen. Auf dem Spielserver erhält nur der Messdienst Zugriff auf die Betriebsdatei. Der MCP-Dienst benötigt eine separate ausgehende Freigabe zur Turmwache. Die privaten Bereitstellungsdaten gehören nicht ins Repository.

Mit `node --test turmwache/test.mjs`, `npm test` im Projekt und `npm test` im eingerichteten MCP-Verzeichnis prüfen. Zum Abschalten die beiden Turmwache-Units beenden, die optionale MCP-Anbindung entfernen und den MCP-Dienst neu starten. Die Spielwelt hat keine Abhängigkeit von der Turmwache.
