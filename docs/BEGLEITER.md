# Tierbegleiter in Eichenwacht

Stand 1.3.135 · 30. Dezember 2026

Ein gerufenes Tier hilft im Kampf gegen Monster. Seine Bewegung, Stimme und Treffer zeigen, wann es eingreift. Der Spieler entscheidet pro Tier, wie weit es sich vom Charakter entfernen darf und ob es kämpfen soll. Die fünf Reittiere bleiben davon unabhängig.

## Bedienung

Unter **Heim & Tiere → Tiere** erscheint das gerufene Tier direkt unter den Reitern. Ist kein Tier unterwegs, wähle beim gewünschten Tier zuerst **Rufen**. Über die Pfotentaste im Spiel lässt sich der Begleiter ein- und ausstallen. Seine Einstellung bleibt bei einem Wechsel, nach dem Ausloggen und bei einem Serverneustart erhalten. Zwei Wölfe können verschiedene Einstellungen haben.

| Modus | Wann das Tier eingreift |
| --- | --- |
| Defensiv | Standard auch für bisherige Begleiter. Es verteidigt dich gegen ein Monster, das dich im Umkreis von 6 m angreift. |
| Unterstützend | Es verfolgt das zuletzt direkt von dir getroffene Monster bis zu 18 m von dir entfernt. Jeder neue direkte Treffer erneuert die acht Sekunden. Ohne gültiges Ziel schützt es dich defensiv. |
| Friedlich | Es folgt dir und greift auch bei einem Gegenangriff nicht ein. Praktisch beim Zähmen. Der eigene automatische Angriff hat seine eigene Einstellung. |

Eine Zielauswahl allein löst keinen Unterstützungsangriff aus. Schaden über Zeit und die Treffer des Tiers verlängern den Auftrag nicht. Ist das Ziel besiegt oder außer Reichweite, sucht das Tier bei Bedarf einen Angreifer oder kehrt zurück. Ein Wechsel zu Friedlich wirkt auch während der eigenen Angriffswartezeit.

## Fähigkeiten

Der erste erfolgreiche Treffer nutzt die Spezialfähigkeit. Danach ist sie nach zehn Sekunden beim nächsten Treffer wieder verfügbar. Der Timer gilt gemeinsam für alle Begleiter einer Figur. Der normale Angriff hat 1,45 Sekunden Abstand. Seine Stärke steigt wie bisher mit Tierkunde und Stufe. Die Prozentwerte beziehen sich auf diesen Schaden vor der Schadensberechnung am Gegner.

| Begleiter | Fähigkeit | Wirkung |
| --- | --- | --- |
| Wiesenhase | Fersenkick | Springt zu und gibt bis zu 4 Ausdauer zurück. |
| Rotfuchs | Flankenhieb | Dreht sich beim Sprung ein. Gegen ein Ziel mit weniger als der Hälfte seiner Lebenspunkte verursacht der Treffer 75 % mehr Schaden. |
| Waldwolf | Doppelbiss | Beißt zweimal zu. Beide Bisse zählen zusammen als ein Treffer mit 40 % mehr Schaden. |
| Wildkeiler | Keileransturm | Stürmt mit höherem Tempo an und bremst gewöhnliche Gegner 1,5 Sekunden lang. |
| Kronenhirsch | Geweihstoß | Senkt den Kopf und verschiebt den nächsten regulären Angriff eines gewöhnlichen Gegners auf frühestens eine Sekunde nach dem Treffer. Laufende Angriffsvorbereitungen bleiben bestehen. |
| Schnee-Eule | Sturzflug | Stößt herab und gibt bis zu 4 Mana zurück. |
| Nebelschweif | Nebelfrost | Trifft mit Eis aus bis zu 5 m und verlangsamt gewöhnliche Gegner für 2 Sekunden. |
| Sternhirsch | Sternengeweih | Sendet aus bis zu 5 m einen magischen Stoß aus und heilt bis zu 4 Leben. |
| Lindwurm | Flammenatem | Speit Feuer auf ein einzelnes Ziel aus bis zu 6 m. Grundschaden des Spezialtreffers +40 %. |

Feuer und Eis berücksichtigen die elementare Stärke und Schwäche des Ziels. Die Reichweiten der Spezialangriffe gelten ab dem Tier. Reguläre Angriffe erfordern höchstens 1,65 m Abstand. Champions und Weltbosse sind von der Verlangsamung und Angriffsverzögerung ausgenommen. Ein erfolgreicher Treffer gibt 1 EP, auch beim Doppelbiss. Füttern, Fortschritt, Stufen und Stallplätze bleiben erhalten.

## Rückmeldung und Schutz

- Eine Pfote am Gegner kennzeichnet den tatsächlich abgezogenen Schaden. Beim Spezialtreffer steht der Name der Fähigkeit daneben. Gewonnenes Leben, Mana oder Ausdauer erscheint an der eigenen Figur. Bei vollem Vorrat entfällt diese Zahl.
- Andere Spieler in der Nähe sehen die Attacke und hören die räumlich abgemischten Geräusche. Nur der Tierführer sieht seine Zahlen. Unter den Soundeffekten laufen Tierlaute, Flügelschläge, Atem und Aufprall. Die lauten Rufe sind den Spezialangriffen vorbehalten.
- Begleiter eröffnen keinen Kampf gegen Spieler, Wachen, friedliche Wildtiere oder Übungsziele. In Schutzzonen, auf Booten und im Duell greifen sie nicht ein. Bei Verborgenheit verschwinden sie aus der Ansicht. Hindernisse, Instanz und erlaubtes Jagdgebiet werden berücksichtigt.
- Während der Zähmung oder des Aufnahmeangebots ist das Tier geschützt. Nach einer misslungenen Zähmung schonen der eigene Begleiter und der automatische Standardangriff das Tier zwölf Sekunden. Manuelle Angriffe und bereits aktive Flächenzauber bleiben wirksam.

## KI-Abenteurer

Auch KI-Abenteurer können friedliche Tiere zähmen, aufnehmen und füttern. Ihre aktiven Begleiter nutzen denselben Kampfablauf und dieselben Spezialfähigkeiten wie die Tiere menschlicher Figuren. Seit 1.3.135 wählt die KI für das aktive Tier den Modus. Beim Zähmen wird es friedlich. Bei Rückzug, wenig Leben oder in der Heilerrolle verteidigt es. Fernkämpfer, Schadensausteiler und erfahrene Tierführer können es beim Angriff unterstützen lassen. Nach acht Sekunden ohne weitere Kampfentscheidung gilt wieder Defensiv. Einen Stallwechsel löst das nicht aus.

## Technik und Prüfung

Die gemeinsamen Texte und Spielwerte stehen in `client/companions.js`. Der Server prüft `petMode` und speichert den Modus in `petProgress` beim jeweiligen Tier. Fehlt der Eintrag, gilt Defensiv. `petSpecialAt` hält den nächsten Zeitpunkt auf der Figur fest. Ziele und Suchzeiten bleiben in der Sitzung. Die Suche nach neuen Angreifern ist auf vier Durchläufe pro Sekunde und Begleiter begrenzt.

`server/companionCombat.js` führt Bewegung, Zielprüfung und Treffer aus. `server/game.js` verarbeitet den Schaden über den bestehenden Kampfpfad für Tierkunde und verschickt ein Ereignis `companion` im Nahbereich. `client/client.js`, `view.js`, `wildlife.js`, `sorcery.js` und `sound.js` verarbeiten es mit vorhandenen Tiermodellen, begrenzten Effektgruppen und dem räumlichen Ton. Spielerzauber behalten freie Effektplätze.

Die Tests in `tests/companions.test.js` vergleichen die Fähigkeiten mit der vollständigen Artenliste. Sie prüfen Wirkung, Wartezeiten, Tierwechsel, Speicherstand, Deckung, Schutz und Rückkehr. Für einen Spieltest mit einem Fernkämpfer einen Gegner in 10 bis 15 m Entfernung einmal treffen, den Hinweg beobachten und auf Friedlich schalten. Anschließend den Sternhirsch mit fehlendem Leben und die Schnee-Eule mit fehlendem Mana testen.
