# KI-Spieler in Eichenwacht

Beschluss vom 26. Dezember 2026. Abenteurer dürfen Freunde, Rivalen und verlässliche Gruppenmitglieder werden. Wer gestern mit einer Figur unterwegs war, soll heute am Verhalten merken, dass sie sich kennen. Die Kennzeichnung als KI bleibt sichtbar.

**Grundausbau seit 26. Dezember 2026** · 1.3.48. Die Haken beziehen sich auf die unten beschriebenen, getesteten Ausbaustufen. Die offenen Praxisprüfungen stehen am Ende. [Versionsverlauf und Betriebsprüfung](UEBERGABE.md#letzter-bestätigter-stand).

## K26 · Dungeon-Expeditionen und gemeinsame Truhen · 1.3.139

**Aufbruch.** Wer Kartographie oder Schlösserknacken verfolgt, kann ein passendes Verlies im Umkreis von 135 m ansteuern. Eine reine KI-Gruppe erkennt auch unterwegs Eingänge bis 30 m. Die Leitung prüft Gesundheit, Ausdauer, Mana oder Pfeile, Kampfruhe und Abstand der Mitglieder. Als Richtwert gilt die beste Waffenfertigkeit der Leitung ab 15 Punkten je Gefahrengrad über dem ersten. Allein braucht die Figur weitere 15 Punkte und bleibt auf der Einstiegsebene. Die selbst gewählte Expedition hat pro Ebene sechs Minuten Zeit und nach dem Ausstieg fünf Minuten Pause. Eine menschliche Gruppe führt selbst. KI-Gefährten können ihr am passenden Eingang bis 45 m Entfernung folgen und fehlende Siegel auf dem Weg nachholen.

**Im Verlies.** Die Entscheidungen in `server/agentDepths.js` laufen nach der Gefahrenabwehr. Eine selbst geführte Erkundung kann die reguläre Kartographie und ihre zeitlich begrenzte Schatzspur nutzen. Mit menschlicher Führung bleibt die KI in der Nähe. Bei sichtbaren Truhen oder Zellentoren gibt sie Menschen kurz den Vortritt. Ein Tor öffnet sie nur bis fünf Meter von der führenden Figur entfernt. Bei Kämpfen oder schwer verletzten Gruppenmitgliedern riskiert sie keinen neuen Hinterhalt. Andere KI-Figuren erkennen über eine kurzlebige Reservierung, wer bereits zum Schloss geht. Menschen können jederzeit selbst öffnen.

**Werkzeug und Inhalt.** Die KI kann vor einer eigenen Tour direkt am Markt einen Dietrich kaufen und unterwegs eigenes Erz verarbeiten. Für Öffnen, Verbrauch, Schlösserknacken, Wächter, Siegel und Hinterhalte gelten die üblichen Spielaktionen. Das Ziel wird vor dem Öffnen ohne Kenntnis des Zelleninhalts ausgewählt. Persönliche Rettungsaufträge und zurückgelassene Rucksäcke bleiben bei den bisherigen Regeln.

**Gemeinsame Funde.** `Teams.dungeonChest` verteilt den einmal ausgewürfelten Inhalt von Dungeontruhen, geöffneten Zellenschätzen und Kronenschätzen direkt. Berechtigt sind verbundene, lebende Mitglieder des aktuellen Teams bis 18 m von der Truhe auf derselben Ebene der gemeinsamen Instanz. Gold wird gleichmäßig mit zufälliger Restverteilung geteilt. Einzelstücke gehen reihum. Die erste Position wird ausgelost und wechselt auch nach vollständig verteilten Runden. Die nächste Position gilt für die laufende Instanz und wird bei einem Serverneustart neu ermittelt. Beteiligte erhalten ihren eigenen Fundhinweis und beim Kronenschatz den Entdeckungsfortschritt. Die Solowertung bleibt Solo-Instanzen vorbehalten. Für Monster zählt weiter die Kampfbeteiligung.

## K25 · Übungsduelle · 1.3.138

Eine freie KI bestätigt unter **Team → Übungsduell** die Einladung direkt. Im Umkreis von 18 m gelten Sicht, Kampfruhe, Fußweg und die bisherigen Sperren. Bei Gefahr oder zu großer Entfernung verlässt sie die Lobby. Die Anmeldefrist beträgt 90 Sekunden. Geänderte Besetzung erfordert erneut die Zustimmung menschlicher Gäste.

Während der Wartezeit und im Duell pausieren Wegplanung und Alltagsaktionen in `server/autonomy.js`. Die Zeitpläne für An- und Abmeldung gelten weiter. `server/duels.js` verwaltet die Lobby und den abgetrennten Ring. `server/agentDuel.js` entscheidet nach drei Sekunden Vorlauf alle 300 ms für die Kopie. Sie behält ein gültiges Ziel, beachtet Seiten und Sicht, nutzt ihre Waffe, verfügbare Manöver und Kampfkünste, weicht Flächen aus und setzt bei Bedarf Willenskraft ein. Magier können auch Feuer, Heilung und Meditation verwenden. Die normale Kampfprüfung und der Verbrauch gelten im Ring. Die Entscheidungen sind regelbasiert. Weder Trainingsbeispiele noch Ausrüstung oder Gewinne aus dem Ring gelangen in die Spielwelt.

## K22 · Tagesablauf im Adminbereich · 1.3.132

Unter **Admin → KI-Abenteurer** bietet das ausgewählte Profil bei aktivem Zeitplan genau den nächsten Wechsel an. „Aufwecken“ meldet die Figur mit ihrem bisherigen Spielstand an. „Schlafen legen“ meldet sie ab. Die normale Dauer für Spielen oder Schlafen beginnt mit dem Wechsel neu. Danach greift wieder der Zeitplan. Doppelte Anfragen verlängern die laufende Phase nicht. Ein deaktivierter Zeitplan bleibt aus, bis man ihn aktiviert.

`server/accounts.js` prüft die Adminrechte und erfasst die Aktion. `server/autonomy.js` nutzt für beide Wege dieselbe Phasenberechnung mit gespeichertem Beginn und Ende. Die Grenze von zwölf aktiven Zeitplänen bleibt erhalten.

## K23 · Gemeinsam durch die Tür · 1.3.132

1. Der Gastgeber betritt das Haus oder Wirtshaus. Er bittet die Figur im Team oder in der Gilde herein. Persönlich geht das mit `@Name` bis zwölf Meter vom Hausrand. Normale Gespräche im Freien bleiben auf ihren bisherigen Hörkreis beschränkt.
2. Die Figur erfährt, ob ihr selbst der Zutritt erlaubt ist. Sie darf ablehnen. Bei einer Zusage übersetzt `server/agentVisits.js` die Einladung in einen Weg zur tatsächlichen Tür. Das Sprachmodell kann weder Koordinaten noch einen fremden Hauseingang festlegen.
3. Der Weg darf bis zu drei Minuten dauern. Der Server prüft an der Tür erneut den Gastgeber, die Gruppe bei einer Gruppeneinladung, die Kampflage und die Berechtigung. Der Gildenstein öffnet das Haus für die eigene Gilde. Privat gelten die normalen Schlüssel und zeitlich begrenzten Besuchsrechte.
4. Im Haus sucht die Figur neben dem Eingang Platz. Das Wirtshaus verwendet seine gewohnte Sitzplatzsuche. Der Besuch dauert höchstens zwei Minuten und endet früher, wenn der Gastgeber geht oder der Zutritt entfällt. Unabhängige Wirtshausbesuche und die Begleitung der Teamleitung gibt es weiterhin.
5. Die Einladung bleibt nur während der Sitzung gültig. Als Erinnerung an das Gildenhaus speichert das Profil die Kennung des zuletzt tatsächlich betretenen eigenen Gildenhauses. Für die Zeit vor dieser Funktion gibt es keine zuverlässige Besuchshistorie. Im Gespräch erhält das Modell nur die Auskunft, ob der Besuch belegt ist.

## K24 · Nachschlagen während eines Gesprächs · 1.3.132

Die Figur bekommt eine begrenzte Sicht auf die aktuelle Situation, eigene Ziele und freigegebene Erinnerungen. Dazu sucht `server/agentKnowledge.js` passend zur Frage im öffentlichen Spielwissen. Bei einer kurzen Nachfrage hilft die vorige Frage aus demselben Gespräch. Gegenstandsnamen lassen sich anhand der Übersetzungen in vier Sprachen zuordnen. Abenteurer können zu allen Einträgen des Bestiariums nachschlagen. Ortsansässige NPCs behalten ihre Fachgebiete.

Spiel und MCP nutzen die öffentliche Auswahl in `client/guideRows.js`. Der Server prüft die Kennung und Prüfsumme von `knowledge/<Build>.json` neben dem Releaseverzeichnis. Ohne dieses Paket liest er das verfügbare lokale Handbuch und die Webhilfe ein. Der Suchindex entsteht einmal beim ersten Abruf. Pro Anfrage gehen höchstens fünf Ausschnitte mit je 430 Zeichen an das Modell. Die Auswahl kann eine Frage verfehlen. Die Quelle enthält weder Kontodaten noch Adminbefehle. Handbuchwissen verleiht keine Spielrechte.

Die lokalen Tests prüfen unter anderem eine Einladung mit Ersatzschlüssel, Schlüsselentzug unterwegs, den Eintritt über die Gilde und das Wirtshaus. Die Modellantworten in den Tests sind simuliert. Für die Praxisprüfung sind frei formulierte Einladungen im Spiel und Nachfragen nach einem früheren Besuch wichtig.

## K21 · Persönliches Gesprächsgedächtnis · 1.3.126

Eine Abenteurerin kann sich beim Wiedersehen an den Traum ihres Gegenübers erinnern. Sie soll dazu eine eigene Meinung haben und von sich aus nur dann daran anknüpfen, wenn es zum Thema passt. Die aktuelle Aussage hat Vorrang.

### So funktioniert es im Spiel

1. Wähle eine KI-Figur in der Nähe und **Ansprechen**. Auch die direkte Anrede mit dem vollständigen Namen im Weltchat funktioniert. Erzähle zum Beispiel, was deine Spielfigur später in Nordlicht aufbauen möchte.
2. Wenn die Figur etwas Bleibendes erkennt, erscheint der Hinweis **Chat → Erinnerungen**. Dort und über die Figurenkarte kannst du den Vorschlag bis zu 90 Sekunden lang lesen und **Merken** oder **Verwerfen** wählen. Bestehende Einträge zeigt das Spiel vor dem **Ersetzen** durchgestrichen an. Ohne Bestätigung läuft der Vorschlag aus.
3. Frage die Figur nach einer Pause oder einer neuen Anmeldung, was sie von deiner Idee hält. Jeder bestätigte Eintrag gilt 30 Tage ab Bestätigung. Lesen verlängert diese Zeit nicht. **Vergessen** entfernt ihn aus dem aktiven Spielstand, verwirft weitere Entwürfe für dieses Paar und leert den zugehörigen direkten Kurzverlauf.

### Verarbeitung und Grenzen

- [Gespräch](../server/agentSocial.js) und [Gedächtnis](../server/personalMemory.js) nutzen denselben Sprachmodellaufruf. Nur eine direkte persönliche Ansprache enthält bestätigte Notizen dieses Paars. Eine optionale Zusammenfassung der eigenen Aussage kommt neben der direkten Rede zurück. Fragen, Zitate, reale persönliche Angaben und Anweisungen sollen keine Notizen werden. Längen-, Zeichen- und Inhaltsprüfungen fangen offensichtliche Fehlvorschläge ab. Entscheidend bleibt die Prüfung durch den Spieler.
- Der Server hält je Verbindung höchstens drei offene Vorschläge im Arbeitsspeicher. Über die Verbindung lässt sich nur eine eigene, unbenutzte Kennung bestätigen. Der Client kann keinen freien Text in den Speicher schreiben. Der [Dialog](../client/personalMemory.js) lädt ausschließlich die eigenen Einträge. Nur dieses Figurenpaar erhält den Inhalt im späteren persönlichen Modellkontext. Öffentliche Gespräche, Team, Gilde, Region, automatische Begrüßungen, KI-Profil, Lernarena und öffentliche Chronik erhalten keine persönlichen Notizen.
- Im Weltspielstand unter `personalNotes[Spielerfigur-ID][KI-Figur-ID]` liegen pro Paar maximal fünf Zusammenfassungen von jeweils höchstens 110 Zeichen. Die Kategorien sind Wunsch, Sorge, Vorliebe, Vorgeschichte und Überzeugung. Jedes Feld enthält Text, Ablaufzeit und eine zufällige Kennung. Ältere Spielstände beginnen leer. Aus abgelaufenen Gesprächen wird nichts rekonstruiert. Abgelaufene Notizen werden unmittelbar beim Lesen ausgeschlossen und beim Laden sowie ungefähr einmal pro Minute bereinigt. [Figuren- und Kontolöschung](../server/deletion.js) räumt die Einträge mit auf. Vorhandene Sicherungen durchlaufen die übliche Aufbewahrungsfrist.
- Die Notiz ist eine Rollenspielaussage. Alle Handlungen unterliegen weiterhin den normalen Spielregeln. Das Modell kann Zusammenhänge verkennen oder Details auslassen. Ohne eingerichtetes Sprachmodell gibt es keine neuen Vorschläge.

### Prüfung

Automatisiert mit zwei Spielenden, erneutem Laden, Fremdzugriff, abgelaufenen Vorschlägen, wiederverwendeter Bestätigung und Vergessen. In der isolierten Modellprobe konnte Merle nach Ablauf des Kurzverlaufs einen bestätigten Wunsch wiedergeben und einen nächsten Schritt vorschlagen. Das ist eine qualitative Stichprobe. Prüfe bei weiteren Begegnungen auch Korrekturen und Themenwechsel.

## K20 · Freie Gespräche in der Rolle · 1.3.125

„Merle, was würdest du mit einem freien Tag anfangen?“ und anschließend „Und warum gerade das?“ sollen sich wie ein Gespräch mit derselben Person anfühlen. Eine Jägerin darf beim Geruch von nassem Holz ins Erzählen kommen. Ein misstrauischer Händler darf bei einer Frage nach Ehrlichkeit unbequem werden. Wie die Figuren antworten, ergibt sich aus der Situation und ihren Eigenschaften. Es gibt keine hinterlegten Dialoge für die Testfragen.

### Gespräch oder Handlung

1. [Kanalauswahl und Anrede](../server/agentChat.js) prüfen, wer die Nachricht hören darf. Ein eindeutiger Handlungsruf wie „Heile mich“ behält seinen direkten Weg. Eine längere persönliche Frage bekommt Raum für eine eigene Antwort.
2. [Freie Einordnung](../server/freeConversation.js) prüft, ob der Beitrag zu einem ausführbaren Plan gehört. Die frühere Fassung ersetzte eine unlesbare oder unpassende Einordnung durch eine feste Rückfrage. Jetzt kann die Figur auch bei einer fehlerhaften Einordnung auf den Originaltext eingehen. Bei einem Ausfall des ersten Dienstaufrufs kann die separate Gesprächsfunktion übernehmen. Fehlt auch dort eine verwendbare Antwort, gibt es einen technischen Hinweis.
3. [Die Stimme der Figur](../server/agentDialogue.js) erhält für ein freies Gespräch die ganze Hintergrundgeschichte, Rolle, Gesinnung, Eigenschaften, Beziehung, Situation und kurze Vorgeschichte des Austauschs. Geselligkeit, Geduld, Neugier, Hilfsbereitschaft und Gier geben zusätzliche Hinweise zum Ton. Zum Thema passende Handbuchstellen helfen bei Regelfragen. Die Figur spricht in der gewählten Spielsprache und darf widersprechen, eigene Ansichten äußern und gezielt nachhaken.
4. Eine reine Gesprächsantwort kann im Kanal keine Handlung auslösen. Bei einer ausdrücklichen Bitte bleiben die strukturierten Entscheidungen und Prüfungen aus K13 bis K19 erhalten. Ein offener Vorschlag lässt sich nur im gleichen Adressatenkreis direkt anschließend bestätigen. Im [privaten Gespräch](../server/agentSocial.js) bleibt der bisherige, separat geprüfte Satz möglicher Handlungen bestehen.

### Wer erinnert sich an was?

- Je Sitzung und Kanal können bis zu drei eigene Beiträge mit KI-Antworten für höchstens 90 Sekunden erneut verwendet werden. Im unveränderten Kreis bleibt eine Nachfrage ohne Namen bei der zuvor angesprochenen Figur. Eine Frage an alle kann wieder mehrere Stimmen bekommen.
- Die Antwort über „Ansprechen“ oder `@Vollständiger Name` bleibt privat. Der Verlauf wird getrennt von mitgehörten Weltchatnachrichten, anderen Sprechern, Team, Gilde und Region behandelt. Bei einem neuen Zuhörerkreis entfällt der bisherige öffentliche Kontext.
- Neue Gesprächsausschnitte mit KI-Abenteurern landen nicht mehr in den dauerhaften Erinnerungen. Alte Ausschnitte werden beim Abruf herausgefiltert und bleiben in bestehenden Spielständen unangetastet. Sachliche gemeinsame Erlebnisse wie eine geleistete Heilung dürfen weiter in die Beziehung einfließen.
- Das Modell darf im Rollenspiel kleine Details ausgestalten. Diese sind keine verbindlichen Fakten der Spielwelt. Außerhalb des kurzen Verlaufs kann eine Figur solche Details später anders erzählen.

### Prüfstand

Fünf zusätzliche [Tests](../tests/agents.test.js) behandeln misslungene Einordnungen, den Wechsel von namentlicher Anrede zu Rückfragen und Gruppenansprache, ungültige Handlungen, abgelaufene oder falsch adressierte Zusagen und getrennte Privatgespräche.

In einer isolierten Welt mit erfundenen Figuren und dem eingerichteten Sprachdienst verlor Merle vor der Korrektur nach der ersten Nachfrage das Thema und sprach über Einsatzrisiken. Nach der Korrektur erklärte sie ihre Vorliebe für nasses Holz und die Stille beim Bogenschnitzen. Bei einer weiteren Probe mit demselben Fundstück wollte Merle den Besitzer suchen. Raban, ein eigennütziger Pfandleiher, wollte das Gold behalten. Beide blieben bei zwei Nachfragen bei ihrer jeweiligen Haltung. Auch eine absichtlich unlesbare Einordnung erlaubte noch ein Gespräch über die Heimat. Weitere Stichproben umfassten Deutsch, Englisch, Französisch, Spanisch und zwei private Fragen. Das sind einzelne Beobachtungen. Ein Sprachmodell kann weiterhin Absichten missverstehen oder sich wiederholen.

## Wege und Tempo · 1.3.109

- [x] Die KI plant weiterhin alle 300 Millisekunden. Bei einem erreichten Wegpunkt kann sie im nächsten Spieltakt das nächste bereits geprüfte Wegstück ansteuern. Ein abgebrochener Lauf wird dabei nicht neu gestartet.
- [x] In Ortschaften gehen allein reisende Figuren je nach Ehrgeiz und Geduld mit 48 bis 76 Prozent ihres normalen Gehtempos. Außerhalb variieren Gehen, Sprintdistanz und Ausdauerreserve. Aufträge mit Eile, Flucht und Teamwege haben Vorrang. Im Kampf gelten die normalen Bewegungsgrenzen.

## Figurenverwaltung · 1.3.109

- [x] Über **Admin → KI-Abenteurer** eine Figur wählen oder neu anlegen. Die 3D-Vorschau verwendet dieselben Merkmale wie die Figurenwahl. Beim Würfeln bleiben fest gewählte Felder und die Akzentfarbe erhalten. Beim Speichern werden die sichtbaren Werte übernommen.
- [x] Über **Figurenwerte** zur Ausrüstung und zu den Fertigkeiten derselben Figur wechseln. **KI-Profil** führt zurück. Ungespeicherte Eingaben vor dem Wechsel bestätigen. Die Verwaltung öffnet sich auch direkt aus der Figurenwahl.

## K13 bis K19 · Freie Gespräche und gemeinsame Pläne

Umgesetzt seit 1.3.107 live. Das frühere K13 zu Runenwörtern bleibt unter 1.3.52 dokumentiert.

- [x] **K13 · Verstehen.** Eindeutige Rufe bleiben schnell. Bei freier Sprache in Team, Region und Gilde bekommt der Dialogdienst eine gemeinsame, begrenzte Anfrage. Auch diktierte Nachrichten, Umschreibungen und Rückfragen funktionieren ohne @Team. An Menschen gerichtete Nachrichten bleiben außen vor.
- [x] **K14 · Handeln.** Das Modell schlägt nur angebotene Schritte vor. Der Server prüft Absender, Ziel, Berechtigungen, Kosten und Lage vor jedem Schritt. Eine Frage darf eine Antwort oder einen Vorschlag ergeben. Eine Einladung braucht die normale Annahme. Keine vom Modell gelieferten IDs, Koordinaten, Befehle, Geld- oder Inventartransfers.
- [x] **K15 · Wahrnehmung.** Rolle, persönliche Ziele, Beziehung, Kräfte, sichtbare Gegner, Entfernung, Gruppensituation, Ereignis und Zeit bis zur Welle bestimmen die Möglichkeiten. Keine privaten Chats anderer Spieler oder versteckten Ziele.
- [x] **K16 · Erinnerung.** Bis 90 Sekunden Gesprächskontext, höchstens 15 Minuten für strukturierte Absprachen in derselben Sitzung und Gruppe. Keine Gesprächsprotokolle im Spielstand. Die bestehende Beziehungspflege zählt weiter echte Erlebnisse.
- [x] **K17 · Diskussion.** Eigene Stimmen, begründete Absagen, konkrete Rückfragen und freiwilliges Umdenken nach einem Gegenargument. Kein Mehrheitszwang und keine Endlosschleifen zwischen KI-Figuren.
- [x] **K18 · Etappen.** Kurze Abfolgen wie Warten und anschließendes Sammeln beim Rufer. Vor jedem Folgeschritt erneut prüfen. Neue Befehle, Gefahr oder eine veränderte Welle können den Plan beenden. Im Spieltakt keine zusätzlichen Modellaufrufe.
- [x] **K19 · Kontrolle.** Im Adminbereich nur Entscheidungskategorie, Ergebnis, Häufigkeit und Dauer. Tests für alle vier Sprachen, ausbleibende Antworten, Gruppenwechsel, veraltete Ziele und viele Zuhörer. Gemeinsames Einspielen nach dem Abschlusstest.

### Ablauf und Grenzen

1. **Empfang.** Der Server prüft Kanal, Sichtbarkeit und Anrede. Ein eindeutiger Ruf wie „Heile mich“ behält seinen bisherigen direkten Weg. Bei freien Beiträgen wertet der Dialogdienst die Nachricht einmal gemeinsam aus. Er kann sie als Gespräch, Frage nach dem aktuellen Plan, Rückfrage, Vorschlag, Wunsch, Bestätigung oder unbeteiligte Unterhaltung einordnen. Weltchat, Flüstern und die bisherigen Gespräche mit Bewohnern behalten ihre eigenen Wege.
2. **Entscheidung.** Höchstens zwei Figuren in Region oder Gilde und bis zu vier im Team berücksichtigen ihre eigenen Möglichkeiten. Einladungen und akute Einzelhilfe bekommen einen Ansprechpartner. Im Team kann bei Widerspruch eine Figur die vorgebrachten Argumente noch einmal abwägen. Eine Enthaltung stimmt weder zu noch dagegen. Bei einem offenen Vorschlag bleibt die Entscheidung bis zur Bestätigung im selben Gespräch aus. Eine Zusage bindet nur die betreffende Figur.
3. **Handlungen.** Möglich sind Einladungen und Beitrittsanfragen, Heilung des Rufers mit tatsächlichen Kosten, Rollen, Begleitung, Treffen, Pause, Abbruch der eigenen Absprache, Ereignis, Orklager, Weltboss mit Gruppenprüfung, sichtbare Jagdziele und bei freien Figuren Sammelvorhaben. Angriffe und Schutz folgen den normalen Kampfregeln. Über Handel oder taktische Alternativen kann gesprochen werden. Inventar und Gold wechseln dadurch niemals den Besitzer. Wiederbeleben ist im Spiel eine eigene Entscheidung der gefallenen Figur.
4. **Pläne.** Bei Fragen wie „Was machen wir?“ bekommt die Figur im Team den Namen des aktuellen Einsatzes und bei Ereignissen das konkrete Ziel und die Welle. Eine Absprache hat Vorrang vor eigenen Vorschlägen. Fehlt bei einer Planfrage der bekannte Zielname in der Antwort, nennt der Server das geprüfte Ziel in der Spielsprache. Vor dem Senden wird noch einmal geprüft, ob das Ziel weiterhin gilt. Eine Bitte darf bis zu drei Schritte enthalten. Als Zwischenschritte zählen Warten, Rast, Sammeln am Treffpunkt, Heilung, kurze Jagd und eine Wellenpause bis zehn Sekunden vor dem nächsten Angriff. Das Erreichen des Treffpunkts, eine tatsächliche Heilung oder das Ende der Frist bestimmen den Wechsel. Eine veränderte Welle, eine andere Gruppe, Gefährdung oder eine neue Anweisung kann die Fortsetzung verhindern. Keine erneute Zielsuche nach verschwundenen Gegnern.
5. **Kontext.** Höchstens drei eigene Beiträge und die zugehörigen KI-Antworten im gleichen Teilnehmerkreis für bis zu 90 Sekunden. Nur die letzte direkt anschließende Bestätigung kann ein Angebot aufgreifen. Bis zu 15 Minuten können die vereinbarten Schritte ohne Wortlaut in Erinnerung bleiben. Eine neue Anmeldung beginnt ohne diese Daten. Keine Chatprotokolle in Chronik, Spielstand, Statistik oder öffentlicher KI-Übersicht.
6. **Betrieb.** Eine freie Deutung frühestens nach 2,5 Sekunden je Absender, maximal vier gleichzeitig und 180 pro Stunde bei vier Sekunden Zeitlimit. Stimmen nutzen die bestehenden, getrennten Budgets für Team und Region mit je fünf Sekunden Zeitlimit. Bei ungültiger oder ausbleibender Antwort keine Ausführung. K20 lässt in diesem Fall ein Gespräch ohne Handlung zu. In der Verwaltung unter KI-Abenteurer stehen Dauer, Art, Ergebnis und Sitzungszähler. Die Angaben betreffen die freie Auswertung. Die älteren direkten Abläufe haben eigene Regeln.

### Prüfstand

- Vierzehn gezielte Tests mit simulierten Antworten, darunter ein abweichendes Reiseziel bei der Orkbande, eine Warteabsprache und zwölf gleichzeitige Zuhörer mit einer Deutung und einer Einladung, eine abgelaufene Bestätigung, getrennte Kanäle, echter Reagenzienverbrauch, neue Gegner und eine neue Welle.
- Modellproben mit erfundenen Nachrichten in Deutsch, Englisch, Französisch und Spanisch. Die erste Fassung verwechselte Gruppenaufnahme mit einer Reise. Nach Anpassung erkannte das Modell die Aufnahmebitten, eine Verneinung und Warten mit anschließendem Folgen. In einer zweiten deutschen Probe mit vier Beispielen lagen Deutung und Einzelentscheidung zusammen zwischen 0,54 und 1,24 Sekunden. Einzelbeobachtungen, keine garantierte Antwortzeit.
- Zehn simulierte Minuten mit zwölf Figuren, 841 Monstern zu Beginn und 49 simulierten Ausfällen der autonomen Planung. Ohne Clients 12.000 Spieltakte, Median 1,14 ms, 95. Perzentil 5,40 ms, Maximum 28,25 ms. Der Versuch misst die Spielsimulation ohne Netz- oder Grafiklast.
- Praxisbeobachtung nach dem Update bleibt wichtig. Natürliche Sprache kann missverstanden werden. Bei unklarer Lage nachfragen und bei Bedarf den Namen voranstellen.

## Arbeitsweise und Grenzen

- In kleinen spielbaren Schritten entwickeln. Ein Haken bedeutet, dass der beschriebene Umfang geprüft und live bestätigt ist. Teilschritte und Messwerte unten eintragen. Neue Chats lesen zuerst diese Seite und die [Übergabe](UEBERGABE.md).
- Alle Aktionen laufen über dieselben Serverregeln, Ressourcen, Sichtweiten, Einladungen und Kampfsperren wie bei Menschen. Wissen aus eigener Wahrnehmung, erlaubter Teamkarte und öffentlichen Ereignissen. Keine versteckten Fallen verraten. Niemals Belohnungen für simulierte Abwesenheit.
- Die vorhandenen bis zu zwölf Zeitpläne laufen auch ohne menschliche Zuschauer. Ausfälle werden übersprungen. Sofortentscheidungen lokal im vorhandenen 300-ms-Takt, langfristige Planung selten und zeitversetzt. Dialoge und Modellimpulse bleiben optional. Kosten und Ausfälle des Modells dürfen Kämpfe nicht beeinflussen.
- Dauerhafte Daten klein halten. Für Beziehungen nur Figurenkennungen und belegte Erlebnisse verwenden, keine Chatprotokolle oder Kontokennungen. Löschung, Umbenennung, Teamwechsel, Schlaf, Neustart und alte Spielstände berücksichtigen. Keine Weitergabe privater Gespräche in Gruppen.
- Jede spielbare Phase erhält eigene Tests, eine kurze Spielprobe und einen Eintrag in der Verwaltung bzw. Anleitung. Dann Gesamttests, GitHub, geprüfter OpenTofu-Plan, private Sicherung mit Ladeprobe, Aktivierung und Prüfung von Spielstand, HTTPS, WebSocket und Folgeplan. Bei Problemen aktive Welt und Sicherungen erhalten.

## Phasen und Abnahme

- [x] **K01 Persönlichkeit.** Zehn stabile und einzeln editierbare Charakterzüge ergänzen Biografie, Gesinnung und 47 Neigungen. Mut prägt das Durchhalten, Hilfsbereitschaft die Heilung, Gier die Rohstoffwahl, Loyalität das Zusammenbleiben, Ehrgeiz die Trainingsziele, Geselligkeit die Kontaktaufnahme, Nachtragendheit die Dauer der Gegenwehr, Neugier die Erkundung, Geduld das Warten und Risikobereitschaft die Jagd. Zwei gleich ausgerüstete Figuren mit gegensätzlichen Werten in derselben Lage vergleichen.
- [x] **K02 Beziehungen und Erlebnisse.** Vertrauen, Sympathie, Respekt, Dankbarkeit, Rivalität und Feindschaft aus tatsächlicher Hilfe, Kämpfen und gemeinsamen Erfolgen entwickeln. Wiederholungen begrenzen, Versöhnung zulassen. Einen Gefährten retten, erneut einloggen und an seiner Einladung oder Begrüßung die Erinnerung erkennen.
- [x] **K03 Bewegung und Alltag.** Versetzte Plätze, Aufholen und Warten auf Nachzügler, Blickkontakt, Begrüßen, Rast nach Kämpfen, sichere Wege und Wirtshausbesuch. Auf Brücken und an Türen darf die Formation niemanden blockieren.
- [x] **K04 Gruppenkampf.** Rollen aus Waffen, erlernten Fähigkeiten und Vorräten ableiten. Beschützen, Gegner binden, Fokusziel, Abstand, Heilen, Gefahren meiden und geordnet zurückziehen. Die Praxisprobe am Torbrecher mit Tank, zwei Schadensausteilern und Heiler bleibt offen. Keine festen Zugangssperren.
- [x] **K05 Absprachen.** Treffpunkt, Warten, Folgen, Hilfe, Bereitschaft und Abbruch in Deutsch und Englisch. Nur erfüllbare Zusagen, klare Fristen und Rückmeldung bei Problemen. Im ursprünglichen Kanal antworten, wenig Kampfmeldungen. Abbruch, abgelaufenes Ereignis und Gruppenwechsel prüfen.
- [x] **K06 Lebensziele und Lernen.** Ein erreichbares Vorhaben über mehrere Sitzungen mit nächsten Schritten, Fortschritt und Alternativen. Etwa Handwerk, Reittier, Runenwort, Haus oder Boss. Eigene Erfolge und Niederlagen für Vorbereitung und Gruppenwahl nutzen. Keine Erfolge erfinden.
- [x] **K07 Expeditionen.** Gruppe zusammenstellen, Vorräte prüfen, Portal, Wegfindung, Siegel, Ebenenwechsel, Boss, Bergung und Rückkehr. Erst mit menschlicher Leitung, danach eigenständige Expeditionen. Instanzgrenzen und verschlossene Tore prüfen.
- [x] **K08 Sozialleben.** Wiederkehrende Freundesgruppen, gemeinsame Wirtshausbesuche, Gilden, Einladungen und Post mit Zustimmung und Ruhezeiten. Nur erlebte oder öffentliche Ereignisse erzählen. Keine Endlosschleifen zwischen KI-Figuren.
- [x] **K09 Geächtete.** Wegelagerer, Opportunisten, Rivalenjäger, Banditen, Einzelgänger und reumütige Spieler. Flucht, Wachen, Gegenhilfe, Sühne und Schutz vor wiederholten Überfällen auch nach Wiederbelebung prüfen. Kein Zugriff auf verborgene Ziele.
- [x] **K10 Berufe und Wirtschaft.** Spezialisierung, Marktpreise, Herstellung und Aufträge mit echten Beständen. Angebotsgrenzen gegen Marktflutung, keine abgesprochenen Scheingeschäfte. Gold, Vorräte und Rohstoffe in einer längeren Simulation vergleichen.
- [x] **K11 Diagnose und Balance** begleitet jede Phase. Admin sieht Aufgabe, Entscheidungsgrund, Beziehungen und Ziele. Isolierte Tests mit zwölf aktiven Figuren, Modell aus und gestört, Laufzeit und Datenwachstum protokollieren. PvP, Wirtschaft und Spielbarkeit am iPad separat beobachten.

- [x] **K12 Teamsuche und Weltbossziel.** Beitrittsanfragen, Vorräte und persönliche Siege. Live mit 1.3.52.
- [x] **K13 Runenwörter.** Zielwahl, Jagd und reale Werkstattkosten. Live mit 1.3.52.

## Einstieg in den Code

`server/autonomy.js` verwaltet Zeitpläne und Profile, `client/agents.js` die Verwaltung. `server/decisions.js` priorisiert Notsituationen, Gruppen und freie Ziele. `agentSocial.js` und `agentChat.js` behandeln Dialog und Kanäle. `agentMartial.js`, `agentEvasion.js`, `agentDefeat.js`, `agentGear.js` und `agentRunes.js` enthalten die jeweiligen Spielaktionen. Die neuen Fachmodule sind nach Aufgaben getrennt. Persönlichkeit und Ziele in `personality.js` und `agentGoals.js`, Beziehungen und Briefe in `agentBonds.js` und `agentFriends.js`, Alltag und Markt in `agentDaily.js` und `agentMarket.js`, Taktik, Überfälle und Expeditionen in `agentTactics.js`, `agentOutlaws.js` und `agentDepths.js`. Für Tests isolierte Welten in `tests/agents.test.js` verwenden.

## Prüfstand

### K01 · 1.3.38

- **Probe** In der Weltverwaltung eine Figur mit Mut 1 und eine mit Mut 5 vergleichen. Bei halbem Leben und bereitem Heiltrank trinkt die erste, die zweite spart ihren Trank. Die anderen Heil- und Nahrungsquellen beachten. Eine sehr loyale Figur holt ab vier Metern auf, auch die unabhängigste bleibt innerhalb von sechs Metern. Hilfsbereitschaft beeinflusst die Heilung der Teamleitung außerhalb des Kampfes.
- **Technik** Charakterzüge zwischen 1 und 5, Vorgaben aus unveränderlicher Figurenkennung, Vorlage und Gesinnung. Eingestellte Werte bleiben bei Umbenennung und Neustart erhalten. Einstellbar in der Adminansicht, zusätzliche Anfragen an das Sprachmodell entfallen. Kein Bonus auf Werte oder Beute.
- **Messung** `node tools/ki-probe.mjs`, zwölf aktive Figuren, 120 simulierte Sekunden, nur lokale Steuerung ohne Weltbewegung. 400 Runden während des Testlaufs, Median 0,50 ms, P95 3,88 ms, Maximum 12,60 ms. Profildaten blieben bei 10.171 Bytes. Diese Stichprobe misst weder einen kompletten Servertakt noch Bildzeiten.

### K02 · 1.3.39

- **Probe** Im Team eine KI um mindestens fünf tatsächlich verlorene Lebenspunkte aus einem laufenden Monsterkampf heilen. Bei höchstens 30 % Leben zählt die Hilfe stärker. Danach „Hallo“ im Teamchat schreiben oder in der Verwaltung die Beziehungen ansehen. Bei einem gemeinsamen Sieg zählen nahe Teammitglieder mit mindestens 0,2 Beitragsgewicht. Treffer im offenen PvP belasten das Verhältnis. Eine KI, die selbst gerade einen Überfall begonnen hat, wertet das Zurückschlagen ihres Opfers dabei neutral.
- **Folgen** Bekannte mit positiven Erfahrungen erhalten bei vergleichbaren Einladungen Vorrang. Misstrauische Figuren laden ihr Gegenüber von sich aus nicht ein. Geächtete beginnen keinen Überfall auf positiv bekannte Figuren. Selbstverteidigung bleibt möglich. Gemeinsame Erfolge und Hilfe können Misstrauen ausgleichen. Negative Erfahrungen verblassen je nach Nachtragendheit, positive langsamer.
- **Speicherung** Bis zu 32 Gegenüber pro Profil. Sechs begrenzte Werte, letzte Erlebnisart und Zeitpunkte. Je Figur und Art höchstens ein Eintrag pro fünf Minuten, im PvP zwei. Teamgruß auf Deutsch und Englisch ohne Modell. Nur der private Direktdialog bekommt das Verhältnis zum jeweiligen Gegenüber. Die Löschung einer Figur entfernt auch ihre Verweise, einschließlich Rücknahme bei einem Speicherfehler.

### K03 · 1.3.40

- **Probe** Mit zwei KI-Mitgliedern im Team auf freiem Boden stehen bleiben. Ohne laufenden Einsatz nehmen sie versetzte Plätze ein. Auf Brücken und bei belegten oder versperrten Plätzen läuft die Gruppe normal hintereinander. Eine KI an der Spitze wartet je nach Geduld kurz auf Nachzügler. Die Wegsuche bevorzugt Straßen bei ähnlicher Strecke.
- **Rast** Nach einem Kampf kann eine verwundete Figur allein kurz verschnaufen. Bei einer regulären Pause im Ort suchen ungebundene Figuren zu Fuß gelegentlich einen freien Hocker und hören der Band zu. Einladungen und aktive Ereignisse haben Vorrang. Eingänge, Plätze und Ausgang nutzen die üblichen Spielaktionen. Sitzsuche und Besuch haben Zeitgrenzen. Wiederanmeldung in der Gaststube führt zurück auf die Straße.
- **Messung** Zwölf Profile unter paralleler Testlast, reine Steuerung Median 0,66 ms, P95 6,74 ms, Spitze 20,75 ms. Für Lastvergleiche unter gleichen Bedingungen wiederholen.

### K04 · 1.3.41

- **Probe** Ein Spieler mit schwacher Verteidigung wird von einem Monster angegriffen. Eine gesunde KI an der Front kann mit Verspotten eingreifen. Ein bedrängter Schütze oder Magier sucht auf freiem Weg kurz Deckung hinter einem gesunden Nahkämpfer. Der erste verfügbare KI-Heiler versorgt Verletzte, ein weiterer übernimmt bei fehlenden Kräutern oder Mana. Der Kampf gegen den Torbrecher behält die bewährte eigene Wahl des Bossheilers, Banner und Gruppenschutz.
- **Grenzen** Keine zusätzlichen Werte, keine Kenntnis unbemerkter Gegner. Sichtbare Angreifer von verwundeten Teammitgliedern und der hinteren Reihe haben Vorrang. Der Rückzug ist kurz, respektiert Fesseln und startet nur bei freier Strecke. Die ersten Tests simulieren Monster und eine Vierergruppe. Beobachtung mit echten Spielern am Torbrecher bleibt Teil von K11.

### K05 · Bitte um Aufnahme im Regionschat · 1.3.106

- [x] „Nehmt mich ins Team auf, bitte“, „Kann ich in euer Team?“ und vergleichbare Sätze in den vier Spielsprachen gelten als Bitte um eine Einladung. Die Anrede per Name ist optional. Negierte Bitten lösen keine Einladung aus.
- [x] Unter den angesprochenen Figuren hat eine erreichbare KI-Teamleitung Vorrang. Sind nur freie Figuren angesprochen, kann eine davon einladen. Eine Figur entscheidet nach Persönlichkeit, Beziehung und Lage. Die Auswertung erhält eine Zusammenfassung ohne den ursprünglichen Chattext. Vor der Einladung prüft der Server Sitzung, Sichtbarkeit, Nähe, Gruppenzugehörigkeit, Platz und Einladungsrecht erneut.
- [x] Es gilt die normale Einladung mit Annahme oder Ablehnung unter Team. Bei einer vollen Gruppe, einer offenen Einladung oder ausbleibender Antwort gibt es einen persönlichen Hinweis. Die vorgegebene Modellausgabe im Test prüft den Ablauf. Welche Figur im Spiel zusagt, bleibt ihre Entscheidung.

### K05 · Freiwillige Regionsrufe · 1.3.61

- **Probe** Im Regionschat „Wer mag mit zum Orc Lager?“ schreiben oder mit „Region“ voran diktieren. Für ein konkretes Ziel Dornenwacht, Aschenzähne oder Frostbrecher nennen. Nach einer Absage „Ich heile euch!“ versuchen.
- **Entscheidung** Die vier nächsten ansprechbaren KI-Figuren im selben Außenbereich bis 40 m erhalten einzeln den erkannten Vorschlag und ihre Lage. Das Modell entscheidet anhand der Figur über Zusage, Absage oder Schweigen. Der eigene Regionszugang erlaubt vier parallele Anfragen und 120 pro Stunde. Sechs Sekunden Pause pro Rufer. Auf eine Lagerabsage kann der Rufer binnen 90 Sekunden einmal eingehen.
- **Spielwirkung** Eine bestätigte Zusage bindet die Figur für höchstens fünf Minuten an den Ruf. Der Server wählt das nächstgelegene Lager vom Rufer aus, sofern kein bestimmtes genannt ist. Sichtbare Orks am Ziel werden erst gemeinsam angegriffen. Eine Bitte um Begleitung sowie Rufe zu aktiven Ereignissen und Weltbossen nutzen die vorhandenen Wege. Teambeitritte erfordern weiter die übliche Zustimmung. Außerhalb der Reichweite, bei Teamwechsel während der Antwort oder bei anderweitigem Einsatz entstehen keine neuen Zusagen.

### K05 · Diskussion und Überzeugung · 1.3.60

- **Probe** Zwei oder mehr KI-Figuren im Team. Zwischen Wellen „Sollen wir die Bären so lange erlegen?“ schreiben, dann „Ich heile euch, kommt schon!“. Nach dem Kampf „Was machen wir jetzt?“ fragen. Mit „Was meinst du, Merle?“ gezielt nachhaken. Auch diktiert ohne Komma testen.
- **Gespräch** Die aktuelle freie Teamnachricht kann auch ohne Anrede an den externen Dialogdienst gehen. Bei erkannten offenen Planungsfragen reicht die strukturierte Absicht. Eindeutige Anreden an Menschen überspringen den Dialog. Name und Satzbau unterscheiden Anrede und Erwähnung. Bei Mehrdeutigkeit um den vollständigen Namen bitten. Jede KI kann mit `silent` aussetzen. Das erzeugt weder Sprachausgabe noch Stimme noch Auftrag.
- **Entscheidung** Jede KI berät unabhängig anhand von Persönlichkeit, Geschichte, Beziehung, Kräften, aktuellen Aufgaben und sichtbaren Zielen. Nur explizite KI-Stimmen zählen. Bei absoluter Mehrheit können die Andersdenkenden neu abwägen. Bei Gleichstand oder offener Planung kann eine gesellige Figur auf die anderen eingehen. Eine Anschlussrunde pro Nachricht verhindert Endlosschleifen. Menschen bekommen keine Stimme unterstellt.
- **Spielwirkung** Nur die kurze Jagd auf eine ausdrücklich vorgeschlagene Tier- oder Monsterart bekommt einen ausführbaren Auftrag. Der Server prüft die ursprünglichen Ziele und die Situation nach der Antwort erneut. Bestehende Folge- und Ereignisaufträge bleiben erhalten. Sonstige freie Vorschläge sind Gespräche. Reguläre Teamkommandos bleiben getrennt.
- **Grenzen** Keine fremden Gesprächsverläufe im Modell, keine gespeicherten Chats. Maximal fünf KI-Aussagen als flüchtiger Kontext für 90 Sekunden bei unverändertem Team und gleicher Ereigniswelle. Der separate Modellzugang ist auf vier gleichzeitige Anfragen, fünf Sekunden je Aufruf und 120 Aufrufe pro Stunde begrenzt. Bei Ausfall keine automatische Jagdzusage.

### K05 · 1.3.42

- **Probe** Im Teamchat „Warte hier 2 Minuten“, „Treffpunkt hier“, „Folge mir“, „Heile mich bitte“ und „Abbrechen“ testen. Auch „Wait here 2 minutes“, „Meet here“, „Follow me“, „Heal me“ und „Cancel“ funktionieren. Der Name vor der Bitte begrenzt sie auf eine Figur. Ein Treffpunkt bleibt für drei Minuten am Ort des Rufes. Ein Warteauftrag ohne Zeitangabe dauert eine Minute, sonst fünf Sekunden bis zehn Minuten. „Bereit?“ fragt die Restzeit oder den Zustand ab.
- **Sicherheit** Zusagen für Treffpunkte und Wartezeiten gelten auf der Oberfläche im eigenen Team. Kampf, Flucht und Bergung gehen vor. Austritt, Instanzwechsel, Abmeldung und Ablauf verwerfen die Zusage. Eine Heilung wird nur nach tatsächlichem Lebensgewinn bestätigt. Eine schwer verletzte KI kann im Team um Heilung bitten. Bei überlappendem Publikum höchstens ein Hilferuf in 60 Sekunden. Keine Modellaufrufe für diese Absprachen.

### K06 · Waffentraining ab 1.3.94

Eine Figur kann sich im Alltag für die stärkere Armbrust entscheiden, obwohl sie langfristig Bogenschießen lernen will. Bogen und Armbrust teilen sich einen Ausrüstungsplatz und trainieren getrennte Fertigkeiten. Wenn sich eine Figur allein der Jagd für ihr persönliches Waffenziel widmet, holt sie eine benutzbare Waffe des passenden Typs aus dem Rucksack. Die automatische Ausrüstungswahl darf innerhalb dieses Typs bessere Stücke wählen. Vor der nächsten freiwilligen Jagd wartet die Figur eine laufende Wechselsperre ab. Bei Bedrohungen, Gruppenaufgaben und Bossen greift weiter die taktische Entscheidung. Übung entsteht nach den normalen Spielregeln. Das öffentliche Profil zeigt volle Zehntel an.

**Probe** Einer allein jagenden Figur einen gewöhnlichen Bogen und eine benutzbare stärkere Armbrust geben. Mit Armbrust starten, Bogenschießen als Vorhaben und aktuelle Übung wählen. Waffe, Zielwert und beide Fertigkeiten nach mehreren Treffern vergleichen. Anschließend die Gegenrichtung, die Wechselsperre und eine zugesagte Teamrolle prüfen.

### K06 · 1.3.43

- **Probe** Verwaltung aktualisieren und das Vorhaben mit dem tatsächlichen Fortschritt vergleichen. Aus den Neigungen der Vorlage entstehen Trainingsziele, der Wunsch nach einem ersten Reittier oder Begleiter und Auftragsziele. Der Zielwert berücksichtigt den Ehrgeiz. Die Anzeige nennt auch das zuletzt erreichte Ziel. Die Wahl der Vorlage kann ein Vorhaben ablösen.
- **Verhalten** Jede dritte freie Zielwahl widmet sich dem Vorhaben. Vorräte, Bergung, direkte Bitten und Team bleiben vorrangig. Nach acht Versuchen ohne messbaren Fortschritt probiert die Figur etwas anderes. Der Neustart erzeugt keinen Fortschritt. Die sechs letzten unterschiedlichen besiegten Gegnertypen helfen bei der Vorbereitung nach einer Niederlage. Ein Gruppensieg gilt nicht als Beleg für eine sichere Einzeljagd.
- **Ausbau** Bau- und Gildengründungsrechte bleiben eingeschränkt. Eigene langfristige Haus-, Runenwort- oder Bossprojekte bleiben zusätzliche Zielarten für später.

### K07 · 1.3.44

- **Probe** Mit einem KI-Teammitglied durch den nahen Eingang der Halle der Urnen gehen, beim Siegel warten und nach Freischaltung absteigen. Die KI nutzt die regulären Türen und das Teamportal. Die Suche prüft höchstens 280 weitere Felder pro Aufruf. Sie berücksichtigt das begehbare Raster, Säulen, Sicht und verschlossene Tore.
- **Eigene Expedition** Eine ausgeruhte reine KI-Gruppe am Eingang kann zusammen aufbrechen. Die Führung wartet auf Begleiter, sucht die Siegel, die Treppe und die Schatzkammer und greift sichtbare Wächter an. Ohne Nachzügler, nach Zeitablauf oder bei niedriger Gesundheit kehrt sie zurück. Die Kartenziele beruhen auf den vorhandenen Ebenenplänen. Die Gruppe plündert keine reservierten Zellentruhen.
- **Grenzen** Isolierte Wegeprobe ohne Gegner in der Halle der Urnen mit menschlicher Leitung sowie zwei KI-Figuren. Keine Garantie für vollständige Durchläufe jedes Dungeons. Eine getrennte Gruppe kann umkehren. Die bestehende Bergung hat an der Oberfläche Vorrang.

### K08 · 1.3.45

- **Probe** Im Team nach einer Heilung oder einem gemeinsamen Sieg die KI mit Namen um einen Brief bitten. Auch „Merle, write to me“ und „Merle, no mail“ funktionieren. Beim nächsten Login innerhalb eines Tages wird die Nachricht privat zugestellt, sofern die Beziehung noch positiv ist. Maximal ein zugestellter Brief pro Paar und Tag. Die Poststation bietet weiter Reisen an.
- **Geselligkeit** Zwei beiderseits bekannte freie Abenteurer können sich zur Musik verabreden. Teamgefährten können der Leitung für bis zu 90 Sekunden ins Wirtshaus folgen. Gildeneinladungen können auch vertraute Figuren annehmen. Die Gründung einer Gilde bleibt Menschen vorbehalten.
- **Prüfung** 1.367 Tests bestanden. KI-Steuerung mit zwölf Figuren über 400 Runden, Median 0,62 ms, P95 3,46 ms.

### K09 · 1.3.46

- **Probe** In der Verwaltung Persönlichkeit und angezeigten Typ vergleichen. Bei mehreren sichtbaren und erlaubten Zielen bevorzugen Wegelagerer Straßen, Opportunisten angeschlagene Ziele, Rivalenjäger alte Gegner, Einzelgänger Alleinreisende und Banditen in einer Gruppe andere Gruppen. Reumütige unterlassen neue Überfälle und suchen bei Diebstahlsabsicht die Jagd auf Monster. Schutzgebiete, Verbergen, Team und Gilde gelten weiterhin.
- **Schutz** Ein neuer Überfall sperrt weitere KI-Überfälle für zehn Minuten pro Opfer. Nach Wiederbelebung gelten zusätzlich zwei Minuten Schonzeit. Beide Zeitpunkte überstehen eine erneute Anmeldung. Gute Teammitglieder können eine aktuell angreifende rote KI in Sicht abwehren. Wachen und Sühne laufen über die bisherigen Spielregeln.
- **Grenzen** Keine organisierte Bandenjagd oder Verfolgung über die Karte. 1.369 Tests bestanden, echte PvP-Begegnungen weiter beobachten.

### K10 · 1.3.47

- **Probe** Ein menschlicher Verkäufer bietet Holz für vier Gold an. Eine KI am Markt braucht für ihren Bogen noch ein Holz. Das Gold wechselt den Besitzer und das Holz verschwindet bei der Herstellung. Weitere Tests prüfen Vorräte, den Heiltrank und die Angebotsgrenzen.
- **Regeln** Holz, Erz, Fisch, Kräuter, Brot und Heiltränke. Hohe Neigungen bestimmen die Auswahl. Abzug für geplante Ausrüstung, laufende Aufträge und Eigenbedarf. Tränke und Brot werden mit echten Zutaten hergestellt. Angebote hängen von Persönlichkeit und Konkurrenz ab. Höchstens zwei je Figur, eines pro Ware, keine zusätzliche KI-Offerte ab drei vorhandenen Angeboten derselben Ware. Eine Marktaktion für den Verkauf alle zwei Minuten. Kein Ankauf bei anderen KI-Figuren, Team oder Gilde. Nur fehlende Zutaten bis zum Ladenpreis.
- **Prüfung** 1.372 Tests bestanden. Die erste Zehn-Minuten-Probe mit zwölf Startfiguren ergab keine Angebote aus zufälligen Marktbesuchen. K11 prüft deshalb auch gezielte Wege zum Markt. Die bisherigen NPC-Aufträge bleiben die Grundlage der Produktion. Es gibt keine automatische Bestellung auf Kosten eines Menschen.

### K11 · 1.3.48

- **Probe** Als Admin unter **Welt verwalten → KI-Abenteurer → Aktualisieren** zwei verschieden ausgerüstete Figuren vergleichen. Aufgabe, Waffenrolle, Gründe wie Selbstverteidigung oder Teambitte, Vorhaben und Beziehungen werden gemeinsam angezeigt. Kurze Aktionspausen können das Ergebnis der Momentaufnahme sein. Die Gründe bleiben im Arbeitsspeicher. Es wird kein Verlauf der Gespräche aufgezeichnet.
- **Markt** Freie Figuren mit Überschuss können nach der ersten Minute einen sicheren Markt in weniger als 85 Metern Entfernung ansteuern. Die Suche läuft höchstens alle 30 Sekunden, der Versuch dauert höchstens 30 Sekunden. Bei Ankunft gelten die aktuellen Preise, Angebote und Vorräte. Im gezielten Test brachte ein Sammler ein Holz zum Stand und behielt 19.
- **Lastprobe** `node tools/ki-probe.mjs` misst nur die KI-Steuerung. `--welt` simuliert zehn Minuten mit Monstern, Bewegung, Quests und Kampf. `--ausfall` lässt einen lokalen Ersatz für den Planer immer scheitern. Keine Live-Daten, externen Modellaufrufe, menschlichen Clients oder Bildmessungen. Die Welt ist zufällig, die Werte sind Stichproben.
- **Mit simuliertem Ausfall** Zwölf KI-Figuren, 841 Monster zu Beginn, 51 fehlgeschlagene Planungen. Bei 12.000 Takten lag der Median bei 1,17 ms, P95 bei 3,44 ms und das Maximum bei 23,71 ms. Profile von 10.958 auf 17.966 Byte. Rucksäcke zusammen zu Beginn und am Ende in Stück bzw. Gold.

| Gold | Erz | Holz | Fisch | Kräuter | Heiltränke | Brot | Angebote |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 120 → 2.757 | 0 → 19 | 0 → 55 | 0 → 37 | 24 → 37 | 12 → 7 | 12 → 7 | 0 → 1 |

- **Ohne Planer** Gleiche Dauer und Besetzung in einer zweiten Welt. Median 1,08 ms, P95 3,24 ms, Maximum 24,40 ms. Profile von 10.958 auf 20.160 Byte. Zusammen 2.537 Gold und kein Angebot nach zehn Minuten. Wenige oder ausbleibende Angebote bei frischen Figuren sind möglich. Aufträge, Kampf und Eigenbedarf haben Vorrang. Die Goldsumme enthält auch reguläre Belohnungen. Die beiden Stichproben erlauben keine Aussage zur Ursache der Unterschiede oder zur langfristigen Inflation.
- **Prüfung** 1.374 Tests bestanden. 82 Tests zu KI, Bossen und Spielstandsicherung liefen zusätzlich im Hauptverzeichnis erfolgreich durch. In beiden Lastproben blieb jeder der jeweils 12.000 simulierten Takte unter 50 ms.

### Weltweite Bossrufe · 1.3.152 · live

„Wer kommt mit zum Killen des Wurzelkönigs?“ erreicht im Weltchat auch entfernte KI-Spieler. Der Ruf ist während des Kampfes möglich. Der Server gleicht den Namen mit dem aktiven Boss ab. Eine Warnung oder eine Frage nach einem früheren Sieg löst keine Zusage aus.

- Ein vorbereitetes KI-Team hat Vorrang. Seine Führung antwortet einmal, die Mitglieder prüfen die Jagd erneut. Die üblichen Regeln für Erfahrung, Vorräte, Rollen und frühere Niederlagen gelten weiter.
- Wer noch einladen kann, bekommt alternativ ein Angebot von einer freien, kampfbereiten KI. Ihre Antwort im Chat lässt sich antippen, um sie einzuladen. Sie läuft auf den Ruf hin nicht allein zum Boss.
- Bei fehlender Unterstützung, einem inaktiven Boss oder einem erneuten Ruf innerhalb von 20 Sekunden sieht nur der Rufende den Hinweis. Ein erfolgreicher Ruf löst höchstens eine öffentliche KI-Antwort aus.

### Weltbossjagd und Warnrufe · 1.3.50

- **Vor dem Aufbruch** Für selbständige Angriffe müssen mindestens vier KI-Figuren innerhalb von 24 m um die Leitung bereit sein. Jede gezählte Figur braucht mindestens 80 % Leben und Rang 60 an ihrer aktiven Waffe. Der Durchschnitt muss 75 erreichen. Nahkampf, ein Magier mit Kräutern und Mana für drei Heilungen sowie ausreichende Ausdauer bzw. Munition zählen. Diese Richtwerte orientieren sich an der [Viererprobe](KAMPFKUENSTE-P08C.md). Sie sind keine Spielersperre. Andere Ereignisse und Alltag bleiben möglich.
- **Nach einer Niederlage** Pro Bossart merkt sich die Figur die letzte verlorene Begegnung anhand der öffentlichen Bosskennung. Dieses Gedächtnis ist getrennt von den letzten sechs normalen Niederlagen. Nach einem abgebrochenen Kampf wird dieselbe Erscheinung ohne neue Bitte gemieden, auch nach Schlaf oder Neustart. Bei einer späteren Erscheinung derselben Art gilt für vier Figuren Rang 85 im Schnitt oder für fünf Rang 75. Ein angerechneter Sieg gegen diese Bossart hebt die Zusatzvorsicht auf. Normale Tiere derselben Art zählen nicht. Für ältere Spielstände ohne Kennung gilt zunächst die noch aktive Vorsicht.
- **Verstärkung ab 1.3.166** Hat der Boss mindestens 10 % Leben verloren, in den letzten 18 Sekunden Schaden genommen und noch mehr als 15 Sekunden Zeit, kann eine gefallene Figur nach acht Sekunden mit ihrem Gepäck zurückkehren. Dafür müssen zwei weitere Beteiligte noch leben, in den letzten 20 Sekunden beigetragen haben und höchstens 46 m von der Reviermitte entfernt sein. Bei höchstens 35 % Restleben reicht eine Person. Heiler und fremde Teams zählen mit. Wer bereits kämpft, kann mit einem weiteren Beteiligten durchhalten. Die KI prüft beim Zurücklaufen erneut, ob sich der Einsatz lohnt. Warnrufe haben Vorrang. Nach zwei Rückkehren gegen denselben Boss in den letzten sechs Niederlagen wählt sie den normalen Schutzpunkt.
- **Warnungen** „Graurücken ist zu stark!“ oder „Don’t attack Grayback!“ wirkt lokal ohne Sprachmodell. Es gelten die normalen Kanalgrenzen. Ohne genannten Abenteurer reagieren alle berechtigten Zuhörer. Eine Figur bestätigt. Mit Namen lassen sich ein oder zwei Figuren ansprechen. Warnungen sind flüchtig, gelten für den jeweiligen Auftritt und werden durch eine bewusst angenommene neue Bossbitte ersetzt. Kein fremder Zuschauer kann die Mission eines anderen menschlichen Teams abbrechen.
- **Zehn-Minuten-Probe** Vier frische KI-Figuren vor Grimmfaust mit 20.000 Leben in einer isolierten Welt. Vor der Korrektur 16 Angriffsstarts aus vollem Bossleben, 64 Niederlagen und maximal 450 abgezogene Lebenspunkte. Danach kein Versuch und keine Niederlage. Eine vorbereitete Rang-75-Gruppe versuchte es einmal und brach nach Verlusten ab. Die Proben sind Einzelbeobachtungen mit zufälligem Kampfverlauf.

- **Regionsprobe** Zwei Figuren neun Meter vor Graurücken. „Greift Graurücken nicht an!“ löste eine Bestätigung aus. Nach zehn Sekunden betrug ihr Abstand 39 und 43 m. Nach 30 Sekunden war die Gruppe mit der Erzsuche beschäftigt. Dazu prüfen die automatisierten Tests 40 m Hörweite, gezielte Namensansprache, Chatpause, Teamzuständigkeit und englische Warnungen.

### K12 · Teamsuche und Weltbossziel · 1.3.52

- **Probe** In der Nähe einer freien, kampfbereiten KI-Figur ein Team bilden. Unter **Team → Beitrittsanfragen** erscheint bei einer Bossjagd der öffentliche Bossname. Die Aufnahme startet in einer gemischten Gruppe keinen eigenständigen Angriff. Eine persönliche Bitte im Regionschat bleibt nach der Aufnahme durch das Team des Rufers gültig.
- **Suche** `server/agentTeams.js` nutzt dieselben örtlichen Kontakte und dieselbe Beitrittsaktion wie die Spieloberfläche. Wertung nach Beziehung zur sichtbaren Kontaktperson und Gruppengröße. Misstrauen schließt die Kontaktperson aus. Eine Figur wartet höchstens 45 Sekunden. Warnung, Niederlage, Kampf, veränderte Absprachen oder ein abgelaufener Anlass können eine Anfrage entkräften. Die Leitung entscheidet. Für menschliche Leitungen höchstens eine KI-Anfrage je 90 Sekunden und je Absender frühestens nach 15 Minuten in derselben Sitzung.
- **Weltboss** Persönliche Vorbereitung ab Rang 60 an der aktiven Waffe. Pfeile und Heilkräuter nach Bedarf nachfüllen. Die Teamsuche kann vor der vollständigen Aufstellung beginnen. Für den selbständigen Kampfbeginn gilt weiterhin die Gruppenprüfung aus 1.3.50. Der letzte Boss mit angerechnetem Sieg und das nächste Ziel werden als Bossart gespeichert. Das normale Fertigkeitsziel bleibt erhalten.

### K13 · Persönliche Runenwörter · 1.3.52

- **Werkstatt** `server/agentRunes.js` prüft bei der Werkstattsuche die zwölf Rezepte anhand der getragenen Ausrüstung. Mindestens zwei der drei passenden Runen müssen bereits getragen, einsetzbar oder aus drei gleichen ungewöhnlichen Steinen herstellbar sein. Vollständige Kombinationen haben Vorrang. Die KI hält passende freie Plätze zurück, respektiert Sperren und behält mindestens 50 Gold. Keine automatische Entnahme. Bei der freien Jagd erhalten sichtbare, ohnehin geeignete Monster mit höherer Chance auf die fehlende Runenart bis zu zwölf Meter Vorrang. Auftragsziele bleiben unverändert.
- **Probe** Winterjäger aus Frost, Präzision und drei ungewöhnlichen Windrunen. Nach einer Fusion und drei Einsätzen ist das Wort aktiv. Verbrauch im Test 300 Gold und 60 Staub. In der Verwaltung stehen das Vorhaben, gegebenenfalls die fehlende Rune und nach Abschluss das erreichte Wort.
- **Lastprobe** Zehn simulierte Minuten mit zwölf Figuren, 841 Monstern zu Beginn und 41 simulierten Planerausfällen ohne Clients. Median 0,91 ms, P95 2,51 ms, Maximum 23,50 ms. Kein Takt über 50 ms bei 12.000 Messungen. Profilumfang von 10.958 auf 21.532 Byte. Keine Marktangebote am Ende dieser Stichprobe.

## Offene Praxisprüfungen und mögliche Erweiterungen

- [ ] Auf dem iPad im Team Warteauftrag und Abbruch, Wirtshausbesuch, Heilung und anschließenden Brief prüfen. In der Verwaltung zwei verschiedene Persönlichkeiten vergleichen.
- [ ] Torbrecher mit gemischter Vierergruppe spielen. Bei einem PvP-Überfall Schonzeit nach Wiederbelebung und Sichtschutz prüfen. Bei Dungeon-Rückwegen auf Nachzügler achten.
- [ ] Marktbestand, Gold und Serverlast über mehrere Tage mit echten Spielern beobachten. Bei dauerhaft zu wenigen Angeboten zuerst Wege, Vorräte und reale Nachfrage prüfen.

Hausbau und Gildengründung bleiben für KI gesperrt.
