# P08 · Serververgleich für die Monsterjagd

Stand 24.12.2026 · [Ziele D2, T06 und T07](KAMPFKUENSTE.md#prüfplan)

**Fünf Reihen überschreiten die angestrebte Verkürzung der Kämpfe.** Besonders deutlich fällt der Unterschied bei Fäusten auf Rang 50 aus. Die Materialkosten der Schulen weichen bei gleicher Jagd stark voneinander ab. Der Vergleich liefert deshalb keine Freigabe für das Balancing.

## Messung vor möglichen Änderungen an D2

Je 128 gepaarte Durchläufe in 63 Reihen ergeben 8.064 Paare bzw. 16.128 simulierte Kämpfe auf zwei Serverständen. Die Referenz ist 1.1.9. Der Entwurf verwendet die Kampfbücher mit den Kombinationen aus P07. Pilotläufe, Wiederholungsprüfungen und der unten beschriebene Sonderversuch zählen hier nicht mit.

In allen 6.144 Paaren gegen einzelne gewöhnliche Gegner gewannen beide Versionen. Das gleich gewichtete Mittel über acht Waffen und sechs Ränge stieg von 2,02 auf 2,18 Sekunden. Dabei verdecken längere Kämpfe in manchen Profilen folgende Überschreitungen in anderen.

| Waffe, Rang | Gegner | Zeit 1.1.9 → Entwurf | Änderung | 95-%-Intervall | Zielgrenze |
| --- | --- | --- | --- | --- | --- |
| Armbrust 10 | Bär | 2,06 → 1,62 s | −21,3 % | −27,5 bis −15,1 % | −15 % |
| Fäuste 25 | Bär | 4,30 → 3,13 s | −27,3 % | −32,2 bis −22,4 % | −15 % |
| Rapier 50 | Orkhäuptling | 2,93 → 2,41 s | −18,0 % | −22,5 bis −13,5 % | −15 % |
| Fäuste 50 | Orkhäuptling | 4,12 → 2,67 s | −35,4 % | −39,0 bis −31,8 % | −15 % |
| Klinge 75 | Orkhäuptling als Champion | 26,92 → 20,04 s | −25,6 % | −26,6 bis −24,5 % | −20 % |

Beim Rapier umfasst das Intervall auch Werte innerhalb des Ziels. Die Armbrust liegt mit dem Intervallende nahe an der Grenze. Beide Fälle mit weiteren Startwerten und Gegnern nachprüfen. Bei Kämpfen von etwa zwei Sekunden kann schon ein eingesparter Angriff den Prozentwert deutlich verschieben. Dass eine Figur schneller siegt, belegt allein noch keine bestimmte Ursache.

- **Orkgruppe** · Klinge 2,82 → 2,77 s, Bogen 6,15 → 4,95 s und Zauberstab 1,40 → 1,40 s. Der Bogen verkürzt die Zeit um 19,5 %. Für Gruppen wurde keine eigene Zeitgrenze vereinbart.
- **Champion** · Der Bogen gewinnt 124 → 128 Mal. Die 124 gemeinsamen Siege dauern im Mittel 30,51 → 24,93 s, also 18,3 % kürzer. Die Magie gewinnt auf beiden Ständen jeweils 128 Mal in knapp 22 s.
- **Weltboss** · Beide Stände gewinnen 123 von 128 Versuchen. Bei den 119 gemeinsamen Siegen sinkt die Zeit von 60,01 auf 48,27 s. Der geschätzte Verbrauch des Dreierteams steigt über alle Versuche von 305,4 auf 715,8 Gold. Für einzelne Bossarten ist die Stichprobe zu klein.
- **Ohne Vorräte** · Bei Klinge, Bogen und Zauberstab stimmen die Zeiten auf Rang 75 mit der Referenz überein. Das Prüfszenario verwendet nur Ausrüstung und materialfreie Aktionen.

## Materialbilanz

Jeweils Mittelwerte pro begonnenem Kampf auf Rang 75. Die drei Spalten nennen den geschätzten Wiederbeschaffungswert in Gold und den rechnerischen Anteil aktiver Sammelarbeit in Sekunden. Das ±20-%-Ziel wird selbst unter gleichen Gegnern verfehlt. Beim einzelnen Orkhäuptling kostet die Magie im Modell rund 62 % mehr als der Bogen. Der Bogen braucht bei der Orkgruppe besonders viele Mittel. Gegen den Champion liegt schon die Summe der bekannten Magiepreise mit 197,5 Gold über dem vollständigen Klingenverbrauch von 150,9 Gold.

| Gegner | Klinge | Bogen | Zauberstab |
| --- | --- | --- | --- |
| Orkhäuptling | 28,4 / 0,51 | 21,5 / 0,24 | 34,9 / 1,71 |
| Orkhäuptling und drei Krieger | 47,5 / 0,52 | 66,5 / 0,86 | 43,2 / 2,45 |
| Champion | 150,9 / 2,18 | 166,8 / 1,58 | 264,5 / 17,46 |

Der Server zieht Materialien beim tatsächlichen Einsatz ab. Das Werkzeug erfasst jede Abbuchung im Rucksack. Beute, Tod, abgebrochene Eingaben ohne Verbrauch und der einmalige gebundene Startvorrat verfälschen so die Bilanz nicht. Für die Kampfausrüstung selbst, Verschleiß und Unterricht wird hier kein Gold angesetzt.

- **Gold** · Der erste Wert der Detailtabellen summiert die verfügbaren Händlerpreise. Er ist eine Untergrenze für den Einkauf einschließlich der Mittel ohne Preis. Der zweite Wert ergänzt Kräuter ohne Preis mit dem Sternkrautpreis von 8 Gold und den Mondtrank mit dem Wert von Silbernessel und Flusstau je Rezeptmenge. Das ist eine offengelegte Annahme. Der tatsächliche Spielerhandel kann abweichen. Die statistischen Intervalle erfassen diese Preisunsicherheit nicht.
- **Sammelzeit** · [Das Modell](../tools/martial-cost.mjs) löst Verbrauchsmittel über die Rezepte auf. Handwerks- und Sammelrang entsprechen dem Versuchsrang. Es rechnet anteilige Herstellungsmengen für wiederholte gleichartige Jagden. Ein Baum bzw. eine Ader liefert neben dem erwarteten Ertrag zwei Harze bzw. Splitter. Für beide Produkte zählt der größere Bedarf an Fundstellen. Pro Fundstelle gelten 0,8 s je vorbereitendem Hieb und 0,85 s für den letzten. Kräuter benötigen zwei Aktionen à 0,8 s, geteilt durch Erfolgswahrscheinlichkeit und Ertrag. Für zwei Flusstau zählen mittlere Bisszeit und 0,85 s fürs Einholen.
- **Grenzen** · Der Zeitwert schätzt reine Arbeit an der Fundstelle. Reise, Suche, Konkurrenz, Nachwachsen, Pausen, Verarbeitung und die Jagd auf Leder fehlen. Benötigtes Leder steht separat in Stück. Beispielsweise kommen beim Champion im Mittel 0,33 Leder für den Bogen hinzu. Die Kalenderzeit einer echten Sammelrunde ist offen.

## Getrennter Versuch mit 600 ms

**Nur in einer separaten Serverkopie.** Der Vorschlag würde die vereinbarte Entscheidung D2 ändern. Bei Nahkampf-Buchangriffen gegen Monster wurde nur der Nenner der Schadensberechnung auf mindestens 600 ms gesetzt. Der Zähler blieb bei 750 ms. Rapier mit 455 ms und Fäuste mit 480 ms erhielten dadurch rechnerisch rund 24 % bzw. 20 % weniger normierten Schaden vor Rundung. Waffentempo, Spezialangriffe, Grundangriffe, Fernkampf, PvP und Monsterwerte blieben unverändert.

Der Versuch umfasst weitere 1.536 Paare gegen einzelne gewöhnliche Gegner. Je Waffe und Rang gewannen beide Server alle 128 Kämpfe. Die Spalten mit Prozentwerten beziehen sich jeweils auf 1.1.9.

| Reihe | 1.1.9 in s | D2 in s | 600 ms in s | D2 in % | 600 ms in % mit 95-%-Intervall |
| --- | --- | --- | --- | --- | --- |
| Einzeln 0 · Rapier | 1,22 | 1,30 | 1,36 | 7,3 | 12,1 [0,6 … 23,6] |
| Einzeln 0 · Fäuste | 3,01 | 2,60 | 2,90 | -13,6 | -3,7 [-7,9 … 0,4] |
| Einzeln 10 · Rapier | 1,57 | 1,67 | 2,27 | 6,5 | 44,9 [31,9 … 57,9] |
| Einzeln 10 · Fäuste | 2,70 | 2,44 | 3,09 | -9,6 | 14,7 [7,3 … 22,1] |
| Einzeln 25 · Rapier | 2,38 | 2,60 | 2,77 | 9,2 | 16,7 [8,3 … 25,1] |
| Einzeln 25 · Fäuste | 4,30 | 3,13 | 3,52 | -27,3 | -18,2 [-22,8 … -13,6] |
| Einzeln 50 · Rapier | 2,93 | 2,41 | 2,64 | -18,0 | -10,0 [-15,5 … -4,5] |
| Einzeln 50 · Fäuste | 4,12 | 2,67 | 3,06 | -35,4 | -25,9 [-30,0 … -21,8] |
| Einzeln 75 · Rapier | 1,56 | 2,15 | 2,24 | 37,4 | 43,1 [35,7 … 50,5] |
| Einzeln 75 · Fäuste | 2,53 | 2,28 | 2,33 | -9,7 | -8,0 [-12,7 … -3,4] |
| Einzeln 100 · Rapier | 1,13 | 1,68 | 1,98 | 48,8 | 75,3 [64,0 … 86,6] |
| Einzeln 100 · Fäuste | 1,45 | 2,03 | 2,10 | 39,6 | 44,5 [37,5 … 51,5] |

Die Pauschalgrenze bringt Rapier 50 beim Punktschätzer in den Zielbereich. Für Fäuste 25 und 50 reicht sie nicht. Gleichzeitig werden die bereits längeren Kämpfe beim Rapier auf 10 und 100 nochmals langsamer. **Empfehlung** · D2 vorerst beibehalten. Direkt mit Grundangriffen und einzelnen Folgen vergleichen, woher die Abweichungen kommen. Die anderen beiden auffälligen Fälle Armbrust und Klinge bleiben bei diesem Versuch unverändert, weil ihre Grundpausen bereits über 600 ms liegen.

Für eine Wiederholung eine isolierte Kopie von P07 verwenden. In deren `server/martial.js` im Nahkampfzweig von `damage * (ranged ? 950 : 750)` durch `Math.max(600, weapons[mode].delay)` teilen. Den Nenner des zweiten Nahkampfterms `750 / weapons[a.mode].delay` ebenfalls mit `Math.max(600, weapons[a.mode].delay)` begrenzen. Dann die Kopie als vierten Parameter übergeben.

```sh
node tools/martial-pve.mjs ../base119 128 'solo/.*/(wrestle|fencing)' ../variante600 > /tmp/variante600.jsonl
node tools/martial-pve-report.mjs /tmp/variante600.jsonl
```

## Aufbau und Prüfumfang

Das Werkzeug führt beide Server mit getrennten Spielzuständen direkt in Node aus. Es verwendet normale Eingaben, tatsächliche Treffer, Vorräte, Abklingzeiten, Verfolgung, Bossphasen und Tod. Es verändert keine Monsterwerte. Der Takt beträgt 50 ms, das Wetter ist sonnig. Die Profilsteuerung basiert auf [arena.mjs](../tools/arena.mjs). Jede Reihe nutzt dieselben 128 Startwerte mit getrennten Folgen für Treffer, Schadensstreuung, kritische Treffer, Zustände und Beute. Beide Server erhalten dieselben Startpositionen, Gegnerarten und Anfangswerte. Unterschiedliche Aktionen können unterschiedlich viele Zufallszahlen verbrauchen.

- **Einzeln** · Wolf auf Rang 0, Bär auf 10 und 25, Orkhäuptling auf 50, 75 und 100. Die Reviere steigen von Stufe 1 über 2 auf 4. Grundwerte sind mindestens 25, Waffen- und Nebenfertigkeiten entsprechen dem Rang. Die regulären Ausrüstungsstufen sind 0, 0, 1, 2, 3 und 4. Fäuste brauchen keinen Waffenslot. Drei zusätzliche Reihen tragen auf Rang 100 den mythischen Ring Eisenpuls. Es wurden weder alle Relikte noch jede mögliche Ausrüstungskombination geprüft.
- **Rang 75** · Orkgruppe, Champion, leere Vorräte und Lebensstrom mit anschließendem Wechsel zur Klinge oder zum Bogen. Beim Weltboss kämpfen Klinge, Bogen und heilender Zauberstab zusammen. Die Bossauswahl des Servers ergab 18-mal Grimmfaust, 21-mal Frostklaue, 25-mal den Wurzelkönig, 14-mal Graurücken, 13-mal den Eisenschmied, 12-mal den Torbrecher, 15-mal Rauchnarbe und 10-mal Nachtzahn. Im Rohdatensatz steht der technische Typ jedes tatsächlich erzeugten Gegners.
- **Bewegung** · Je 32 Versuche aus vier und zehn Metern mit und ohne geplante Seitenschritte für Fernkampf und Magie. Nahkämpfer schließen immer auf. Die Steuerung versucht mit 60 % Wahrscheinlichkeit, angekündigten Gefahren auszuweichen. Die Weltposition bleibt gleich. Anders als bei zwei Spielern werden bei der Monsterjagd keine Spielerseiten getauscht.
- **Aktionen** · Volle Rucksäcke enthalten 50 Stück je Kampfmittel einschließlich Pfeilen, 20 je benötigtem Zauberreagenz, zwei Heiltränke und einen Mondtrank. Die Versuchspersonen kennen die ihrem Rang entsprechenden Fähigkeiten. Eine feste offensive Auswahl bevorzugt unter anderem Ansturm, Finte, Blutrausch, bei Gruppen Flächenangriffe und bei Elitegegnern Jägermal, Rüstungsbrecher und Meisterschuss. Klassische Angriffe bleiben verfügbar. Die Magie verwendet dieselbe Entscheidung wie in der Referenz. Diese Strategie optimiert weder Gold noch Kampfdauer und bildet keine menschliche Spielverteilung ab.
- **Messfehler bereinigt** · Die erste F12-Steuerung ließ beim Stillstand ein Laufziel gesetzt. Der Server lehnte dadurch das Zielen ab. Nach einem ausdrücklichen Bewegungsstopp wurden alle betroffenen Paare für Bogen gegen Champion und Weltboss erneut simuliert. Die Referenzwerte dieser 256 Paare stimmten einzeln überein. Nur die korrigierten Reihen zählen.
- **Bestehende Werkzeuge** · [balance.mjs](../tools/balance.mjs) liefert passende Kampfprofile, [gear-balance.mjs](../tools/gear-balance.mjs) prüft Ausrüstung, [magic-fights.mjs](../tools/magic-fights.mjs) prüft Stabduelle und [magic-balance.mjs](../tools/magic-balance.mjs) isoliert einzelne Angriffe bei garantierten Treffern. Der neue Vergleich ergänzt reale Kampfenden auf zwei Serverständen und die Verbrauchsbilanz der Bücher.

## Reproduktion mit Node ab Version 22

Die beiden externen Ordner enthalten getrennte Quellstände mit `package.json`, `server/` und `client/`. Für die erste Messung stammen sie aus 1.1.9 (`70d0702`) und P07 (`fba9108`). Der vierte Parameter erlaubt diesen älteren Entwurf. Ohne ihn wird der aktuelle Server geprüft. Das Messwerkzeug und die gemeinsamen Profil- und Preisangaben stammen jeweils aus dem aufrufenden Projekt. Die beim ersten P08-Lauf verwendeten Ergebnisse wurden mit einer Stichprobe von vier Startwerten je Reihe gegen P07 geprüft. Alle 252 Paare stimmten überein.

```sh
node tools/martial-pve.mjs ../base119 128 . ../p07 > /tmp/pve.jsonl
node tools/martial-pve-report.mjs /tmp/pve.jsonl
node --test tests/martialCost.test.js
```

Der dritte Parameter filtert mit einem regulären Ausdruck nach Szenario, Rang und Hauptwaffe, etwa `'champion/75/archery'`. Der erste Befehl erzeugt je Paar eine Zeile mit Startwert, Position, Bewegungsart, Gegnerdaten und beiden Ergebnissen einschließlich verbrauchter Stückzahlen.

## Leseschlüssel der vollständigen Tabellen

Siege je 128 Versuche, dahinter das ungefähre 95-%-Wilson-Intervall der Siegquote in Prozent. Zeiten und Veränderungen beziehen sich nur auf beidseitige Siege. Die Änderung ist das Verhältnis der mittleren Zeiten minus eins. Ihre 95-%-Intervalle beruhen auf der linearen Näherung für gepaarte Mittelwerte. Ein negativer Wert steht für einen kürzeren Kampf. Intervalle gelten je Einzelvergleich ohne Korrektur für Mehrfachtests.

Für beide Versionen zählen alle begonnenen Kämpfe zur Ressourcenbilanz. Gold wird als bekannte Preise / Modellwert ± ungefährer 95-%-Fehlerspanne des Mittelwerts angegeben. Restwerte sind Lebenspunkte, Mana und Ausdauer am Ende, beim Weltboss die Summe des Teams. Kontrolle zählt die Zeit, in der alle noch lebenden Gegner gleichzeitig betäubt oder auf der Flucht vor Furcht sind. Rückkehr zählt Versuche mit einer Rückkehr der Gegner zum Spawn. Die Steuerung löst keine eigenen Fluchtversuche aus. Die Zeitgrenze beträgt 60 Sekunden, bei Champions und Bossen 180 Sekunden.

<details>
<summary>Alle 63 Reihen vor einer möglichen Änderung an D2 anzeigen</summary>

### Kampfdauer und Siege

| Reihe | Siege 1.1.9 | Siege P08 | Paare | s alt | s neu | Änderung in % |
| --- | --- | --- | --- | --- | --- | --- |
| Einzeln 0 · Streitaxt | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 1,10 | 1,31 | 19,1 [2,2 … 36,0] |
| Einzeln 0 · Armbrust | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 1,89 | 2,32 | 22,9 [9,5 … 36,3] |
| Einzeln 0 · Zauberstab | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 1,95 | 1,95 | 0,0 [0,0 … 0,0] |
| Einzeln 0 · Klinge | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 0,94 | 1,22 | 29,9 [12,6 … 47,1] |
| Einzeln 0 · Streitkolben | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 1,18 | 1,74 | 47,3 [18,4 … 76,2] |
| Einzeln 0 · Rapier | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 1,22 | 1,30 | 7,3 [-3,9 … 18,4] |
| Einzeln 0 · Bogen | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 1,94 | 2,38 | 22,7 [10,9 … 34,4] |
| Einzeln 0 · Fäuste | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 3,01 | 2,60 | -13,6 [-18,2 … -9,0] |
| Einzeln 10 · Streitaxt | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 0,92 | 1,71 | 86,8 [57,5 … 116,1] |
| Einzeln 10 · Armbrust | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 2,06 | 1,62 | -21,3 [-27,5 … -15,1] |
| Einzeln 10 · Zauberstab | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 2,10 | 2,10 | 0,0 [0,0 … 0,0] |
| Einzeln 10 · Klinge | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 1,14 | 1,67 | 47,3 [29,0 … 65,6] |
| Einzeln 10 · Streitkolben | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 0,92 | 1,94 | 111,5 [76,7 … 146,4] |
| Einzeln 10 · Rapier | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 1,57 | 1,67 | 6,5 [-2,3 … 15,3] |
| Einzeln 10 · Bogen | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 1,89 | 1,64 | -13,6 [-21,3 … -5,8] |
| Einzeln 10 · Fäuste | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 2,70 | 2,44 | -9,6 [-14,9 … -4,4] |
| Einzeln 25 · Streitaxt | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 2,59 | 2,64 | 1,9 [-5,9 … 9,7] |
| Einzeln 25 · Armbrust | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 3,56 | 3,61 | 1,5 [-3,6 … 6,6] |
| Einzeln 25 · Zauberstab | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 2,93 | 2,93 | 0,0 [0,0 … 0,0] |
| Einzeln 25 · Klinge | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 2,22 | 2,57 | 15,7 [7,8 … 23,7] |
| Einzeln 25 · Streitkolben | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 2,59 | 2,71 | 4,6 [-3,5 … 12,7] |
| Einzeln 25 · Rapier | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 2,38 | 2,60 | 9,2 [1,6 … 16,8] |
| Einzeln 25 · Bogen | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 3,53 | 3,73 | 5,8 [-0,6 … 12,3] |
| Einzeln 25 · Fäuste | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 4,30 | 3,13 | -27,3 [-32,2 … -22,4] |
| Einzeln 50 · Streitaxt | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 2,44 | 2,45 | 0,3 [-6,7 … 7,3] |
| Einzeln 50 · Armbrust | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 3,18 | 3,12 | -2,0 [-6,2 … 2,3] |
| Einzeln 50 · Zauberstab | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 2,15 | 2,15 | 0,0 [0,0 … 0,0] |
| Einzeln 50 · Klinge | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 2,33 | 2,39 | 2,5 [-4,7 … 9,8] |
| Einzeln 50 · Streitkolben | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 2,44 | 2,49 | 2,2 [-4,3 … 8,7] |
| Einzeln 50 · Rapier | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 2,93 | 2,41 | -18,0 [-22,5 … -13,5] |
| Einzeln 50 · Bogen | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 3,05 | 3,14 | 3,0 [-1,9 … 7,9] |
| Einzeln 50 · Fäuste | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 4,12 | 2,67 | -35,4 [-39,0 … -31,8] |
| Einzeln 75 · Streitaxt | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 1,86 | 2,16 | 16,2 [8,0 … 24,5] |
| Einzeln 75 · Armbrust | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 2,73 | 2,53 | -7,2 [-10,7 … -3,6] |
| Einzeln 75 · Zauberstab | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 0,89 | 0,89 | 0,0 [0,0 … 0,0] |
| Orkgruppe 75 · Zauberstab | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 1,40 | 1,40 | 0,0 [0,0 … 0,0] |
| Champion 75 · Zauberstab | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 21,89 | 21,96 | 0,3 [-0,1 … 0,7] |
| Leer 75 · Zauberstab | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 3,54 | 3,54 | 0,0 [0,0 … 0,0] |
| Einzeln 75 · Klinge | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 1,57 | 2,14 | 35,7 [28,3 … 43,1] |
| Orkgruppe 75 · Klinge | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 2,82 | 2,77 | -1,7 [-7,6 … 4,1] |
| Champion 75 · Klinge | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 26,92 | 20,04 | -25,6 [-26,6 … -24,5] |
| Leer 75 · Klinge | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 1,57 | 1,57 | 0,0 [0,0 … 0,0] |
| Wechsel 75 · Klinge | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 1,94 | 2,29 | 17,9 [12,6 … 23,1] |
| Einzeln 75 · Streitkolben | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 1,64 | 2,19 | 33,6 [21,3 … 45,9] |
| Einzeln 75 · Rapier | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 1,56 | 2,15 | 37,4 [30,0 … 44,9] |
| Einzeln 75 · Bogen | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 2,00 | 2,47 | 23,7 [16,3 … 31,1] |
| Orkgruppe 75 · Bogen | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 6,15 | 4,95 | -19,5 [-23,2 … -15,8] |
| Champion 75 · Bogen | 124 [92,2 … 98,8] | 128 [97,1 … 100,0] | 124 | 30,51 | 24,93 | -18,3 [-19,6 … -17,0] |
| Leer 75 · Bogen | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 3,01 | 3,01 | 0,0 [0,0 … 0,0] |
| Wechsel 75 · Bogen | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 2,51 | 3,43 | 36,6 [27,2 … 46,1] |
| Einzeln 75 · Fäuste | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 2,53 | 2,28 | -9,7 [-14,6 … -4,9] |
| Einzeln 100 · Streitaxt | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 0,67 | 1,78 | 165,1 [133,7 … 196,5] |
| Einzeln 100 · Armbrust | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 1,75 | 2,00 | 14,4 [6,7 … 22,2] |
| Einzeln 100 · Zauberstab | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 0,78 | 0,78 | 0,0 [0,0 … 0,0] |
| Relikt 100 · Zauberstab | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 0,78 | 0,78 | 0,0 [0,0 … 0,0] |
| Einzeln 100 · Klinge | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 0,96 | 1,66 | 73,1 [56,8 … 89,4] |
| Relikt 100 · Klinge | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 1,01 | 1,68 | 66,8 [51,3 … 82,4] |
| Einzeln 100 · Streitkolben | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 0,58 | 1,80 | 212,4 [168,0 … 256,9] |
| Einzeln 100 · Rapier | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 1,13 | 1,68 | 48,8 [38,5 … 59,0] |
| Einzeln 100 · Bogen | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 1,71 | 2,00 | 17,0 [12,0 … 21,9] |
| Relikt 100 · Bogen | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 1,71 | 2,00 | 17,0 [12,0 … 21,9] |
| Einzeln 100 · Fäuste | 128 [97,1 … 100,0] | 128 [97,1 … 100,0] | 128 | 1,45 | 2,03 | 39,6 [32,6 … 46,6] |
| Weltboss 75 · Team | 123 [91,2 … 98,3] | 123 [91,2 … 98,3] | 119 | 60,01 | 48,27 | -19,6 [-20,9 … -18,2] |

### Verbrauch und Restvorräte

| Reihe | Gold alt | Gold neu | Sammelzeit alt → neu in s | LP / Mana / AU alt → neu | Kontrolle alt → neu in s | Rückkehr alt → neu | Zeitlimit alt → neu | Leder alt → neu |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Einzeln 0 · Streitaxt | 0,0 / 0,0 ± 0,0 | 3,6 / 3,6 ± 0,5 | 0,00 → 0,50 | 99,4 / 100,0 / 86,6 → 99,1 / 100,0 / 83,2 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 0 · Armbrust | 2,0 / 2,0 ± 0,0 | 4,0 / 4,0 ± 0,1 | 0,48 → 0,94 | 99,5 / 100,0 / 95,6 → 99,2 / 100,0 / 91,1 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 0 · Zauberstab | 17,0 / 17,0 ± 0,6 | 17,0 / 17,0 ± 0,6 | 3,62 → 3,62 | 99,4 / 78,9 / 100,0 → 99,4 / 78,9 / 100,0 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 0 · Klinge | 0,0 / 0,0 ± 0,0 | 3,6 / 3,6 ± 0,5 | 0,00 → 0,50 | 99,4 / 100,0 / 88,1 → 99,2 / 100,0 / 85,2 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 0 · Streitkolben | 0,0 / 0,0 ± 0,0 | 6,0 / 6,0 ± 0,0 | 0,00 → 0,84 | 99,3 / 100,0 / 85,5 → 98,7 / 100,0 / 78,9 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 0 · Rapier | 0,0 / 0,0 ± 0,0 | 3,8 / 3,8 ± 0,5 | 0,00 → 0,54 | 99,2 / 100,0 / 88,6 → 99,1 / 100,0 / 85,8 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 0 · Bogen | 2,0 / 2,0 ± 0,0 | 4,0 / 4,0 ± 0,1 | 0,47 → 0,94 | 99,6 / 100,0 / 94,6 → 99,0 / 100,0 / 90,5 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 0 · Fäuste | 0,0 / 0,0 ± 0,0 | 6,0 / 6,0 ± 0,0 | 0,00 → 0,84 | 97,6 / 100,0 / 87,4 → 98,0 / 100,0 / 83,8 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 10 · Streitaxt | 0,0 / 0,0 ± 0,0 | 13,6 / 13,6 ± 0,5 | 0,00 → 1,78 | 99,9 / 100,0 / 84,4 → 99,0 / 100,0 / 78,7 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 10 · Armbrust | 2,8 / 2,8 ± 0,2 | 5,4 / 5,4 ± 0,5 | 0,32 → 0,60 | 99,5 / 100,0 / 94,0 → 99,7 / 100,0 / 90,1 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 10 · Zauberstab | 18,3 / 18,3 ± 0,8 | 18,3 / 18,3 ± 0,8 | 3,82 → 3,82 | 99,5 / 78,1 / 100,0 → 99,5 / 78,1 / 100,0 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 10 · Klinge | 0,0 / 0,0 ± 0,0 | 13,4 / 13,4 ± 0,5 | 0,00 → 1,75 | 99,5 / 100,0 / 84,2 → 99,0 / 100,0 / 79,0 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 10 · Streitkolben | 0,0 / 0,0 ± 0,0 | 14,8 / 14,8 ± 0,6 | 0,00 → 1,95 | 99,7 / 100,0 / 84,2 → 99,0 / 100,0 / 77,4 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 10 · Rapier | 0,0 / 0,0 ± 0,0 | 13,3 / 13,3 ± 0,5 | 0,00 → 1,74 | 99,2 / 100,0 / 90,1 → 99,0 / 100,0 / 79,1 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 10 · Bogen | 2,2 / 2,2 ± 0,1 | 5,5 / 5,5 ± 0,5 | 0,25 → 0,61 | 99,7 / 100,0 / 95,1 → 99,7 / 100,0 / 90,0 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 10 · Fäuste | 0,0 / 0,0 ± 0,0 | 16,8 / 16,8 ± 0,6 | 0,00 → 2,23 | 98,5 / 100,0 / 82,7 → 98,9 / 100,0 / 75,8 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 25 · Streitaxt | 0,0 / 0,0 ± 0,0 | 30,7 / 30,7 ± 0,9 | 0,00 → 1,74 | 96,1 / 100,0 / 77,6 → 75,6 / 100,0 / 71,9 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 25 · Armbrust | 4,7 / 4,7 ± 0,2 | 20,3 / 20,3 ± 1,3 | 0,33 → 1,02 | 89,1 / 100,0 / 91,2 → 89,3 / 100,0 / 81,8 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 25 · Zauberstab | 33,5 / 33,5 ± 1,3 | 33,5 / 33,5 ± 1,3 | 5,90 → 5,90 | 90,8 / 67,0 / 99,8 → 90,8 / 67,0 / 99,8 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 25 · Klinge | 0,0 / 0,0 ± 0,0 | 30,3 / 30,3 ± 0,8 | 0,00 → 1,71 | 91,2 / 100,0 / 78,3 → 76,4 / 100,0 / 72,8 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 25 · Streitkolben | 0,0 / 0,0 ± 0,0 | 31,1 / 31,1 ± 1,0 | 0,00 → 1,76 | 89,5 / 100,0 / 76,6 → 75,5 / 100,0 / 71,5 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 25 · Rapier | 0,0 / 0,0 ± 0,0 | 30,5 / 30,5 ± 1,0 | 0,00 → 1,72 | 89,1 / 100,0 / 85,3 → 76,6 / 100,0 / 73,0 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 25 · Bogen | 4,4 / 4,4 ± 0,2 | 21,0 / 21,0 ± 1,1 | 0,31 → 1,05 | 90,5 / 100,0 / 93,3 → 89,0 / 100,0 / 81,8 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 25 · Fäuste | 0,0 / 0,0 ± 0,0 | 32,4 / 32,4 ± 1,3 | 0,00 → 1,84 | 83,4 / 100,0 / 79,4 → 76,8 / 100,0 / 70,1 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 50 · Streitaxt | 0,0 / 0,0 ± 0,0 | 30,4 / 30,4 ± 0,9 | 0,00 → 1,05 | 141,5 / 133,0 / 113,2 → 113,7 / 133,0 / 108,8 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 50 · Armbrust | 4,4 / 4,4 ± 0,2 | 23,9 / 23,9 ± 0,7 | 0,11 → 0,51 | 131,8 / 133,0 / 127,0 → 133,7 / 133,0 / 115,7 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 50 · Zauberstab | 28,3 / 28,3 ± 1,3 | 28,3 / 28,3 ± 1,3 | 3,88 → 3,88 | 134,2 / 107,7 / 131,0 → 134,2 / 107,7 / 131,0 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 50 · Klinge | 0,0 / 0,0 ± 0,0 | 30,0 / 30,0 ± 0,8 | 0,00 → 1,04 | 132,9 / 133,0 / 112,1 → 114,0 / 133,0 / 109,3 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 50 · Streitkolben | 0,0 / 0,0 ± 0,0 | 30,5 / 30,5 ± 0,9 | 0,00 → 1,05 | 132,0 / 133,0 / 111,1 → 113,4 / 133,0 / 108,3 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 50 · Rapier | 0,0 / 0,0 ± 0,0 | 30,1 / 30,1 ± 0,8 | 0,00 → 1,04 | 130,7 / 133,0 / 115,1 → 113,8 / 133,0 / 109,0 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 50 · Bogen | 4,0 / 4,0 ± 0,2 | 24,0 / 24,0 ± 0,8 | 0,11 → 0,51 | 132,8 / 133,0 / 128,5 → 133,6 / 133,0 / 115,7 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 50 · Fäuste | 0,0 / 0,0 ± 0,0 | 31,4 / 31,4 ± 1,3 | 0,00 → 1,08 | 127,0 / 133,0 / 117,4 → 113,4 / 133,0 / 107,6 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 75 · Streitaxt | 0,0 / 0,0 ± 0,0 | 28,8 / 28,8 ± 0,8 | 0,00 → 0,51 | 226,6 / 183,0 / 157,2 → 192,6 / 183,0 / 153,8 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 75 · Armbrust | 3,9 / 3,9 ± 0,2 | 21,7 / 21,7 ± 0,2 | 0,06 → 0,24 | 219,7 / 183,0 / 170,8 → 222,2 / 183,0 / 159,4 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 75 · Zauberstab | 10,9 / 34,9 ± 1,2 | 10,9 / 34,9 ± 1,2 | 1,71 → 1,71 | 227,5 / 142,6 / 172,0 → 227,5 / 142,6 / 172,0 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Orkgruppe 75 · Zauberstab | 19,1 / 43,2 ± 2,6 | 19,1 / 43,2 ± 2,6 | 2,45 → 2,45 | 224,0 / 135,3 / 171,9 → 224,8 / 135,3 / 171,9 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Champion 75 · Zauberstab | 198,0 / 265,0 ± 4,3 | 197,5 / 264,5 ± 4,3 | 17,52 → 17,46 | 184,5 / 60,8 / 171,9 → 183,1 / 60,6 / 171,9 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Leer 75 · Zauberstab | 0,0 / 0,0 ± 0,0 | 0,0 / 0,0 ± 0,0 | 0,00 → 0,00 | 219,0 / 176,0 / 171,9 → 219,0 / 176,0 / 171,9 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 75 · Klinge | 0,0 / 0,0 ± 0,0 | 28,4 / 28,4 ± 0,9 | 0,00 → 0,51 | 220,1 / 183,0 / 157,5 → 193,0 / 183,0 / 153,8 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Orkgruppe 75 · Klinge | 0,0 / 0,0 ± 0,0 | 47,5 / 47,5 ± 1,9 | 0,00 → 0,52 | 208,0 / 183,0 / 153,0 → 203,7 / 183,0 / 143,8 | 0,00 → 1,03 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Champion 75 · Klinge | 31,8 / 31,8 ± 0,3 | 150,9 / 150,9 ± 1,5 | 0,31 → 2,18 | 148,0 / 183,0 / 158,9 → 152,1 / 183,0 / 111,7 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Leer 75 · Klinge | 0,0 / 0,0 ± 0,0 | 0,0 / 0,0 ± 0,0 | 0,00 → 0,00 | 220,1 / 183,0 / 157,5 → 220,1 / 183,0 / 157,5 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Wechsel 75 · Klinge | 8,0 / 16,0 ± 0,0 | 34,4 / 42,4 ± 0,3 | 0,47 → 0,95 | 225,9 / 180,5 / 157,5 → 201,3 / 182,5 / 154,8 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 75 · Streitkolben | 0,0 / 0,0 ± 0,0 | 29,1 / 29,1 ± 0,7 | 0,00 → 0,51 | 220,8 / 183,0 / 154,8 → 192,2 / 183,0 / 153,7 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 75 · Rapier | 0,0 / 0,0 ± 0,0 | 28,6 / 28,6 ± 0,8 | 0,00 → 0,51 | 218,9 / 183,0 / 165,1 → 192,8 / 183,0 / 153,8 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 75 · Bogen | 2,6 / 2,6 ± 0,2 | 21,5 / 21,5 ± 0,2 | 0,04 → 0,24 | 224,4 / 183,0 / 171,5 → 222,6 / 183,0 / 159,0 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Orkgruppe 75 · Bogen | 6,0 / 6,0 ± 0,0 | 66,5 / 66,5 ± 1,0 | 0,09 → 0,86 | 209,2 / 183,0 / 170,4 → 210,6 / 183,0 / 131,4 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Champion 75 · Bogen | 52,9 / 52,9 ± 0,7 | 166,8 / 166,8 ± 2,0 | 0,62 → 1,58 | 116,3 / 183,0 / 170,9 → 141,3 / 183,0 / 154,1 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,33 |
| Leer 75 · Bogen | 0,0 / 0,0 ± 0,0 | 0,0 / 0,0 ± 0,0 | 0,00 → 0,00 | 219,0 / 183,0 / 172,0 → 219,0 / 183,0 / 172,0 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Wechsel 75 · Bogen | 10,6 / 18,6 ± 0,2 | 29,5 / 37,5 ± 0,2 | 0,51 → 0,71 | 226,9 / 182,2 / 171,5 → 226,6 / 183,0 / 159,3 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 75 · Fäuste | 0,0 / 0,0 ± 0,0 | 29,4 / 29,4 ± 0,6 | 0,00 → 0,52 | 218,9 / 183,0 / 159,8 → 191,4 / 183,0 / 153,5 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 100 · Streitaxt | 0,0 / 0,0 ± 0,0 | 24,1 / 24,1 ± 1,3 | 0,00 → 0,34 | 347,5 / 250,0 / 211,1 → 309,5 / 250,0 / 209,3 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 100 · Armbrust | 2,6 / 2,6 ± 0,2 | 20,2 / 20,2 ± 0,1 | 0,03 → 0,19 | 346,1 / 250,0 / 224,7 → 347,4 / 250,0 / 210,0 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 100 · Zauberstab | 9,9 / 33,9 ± 0,8 | 9,9 / 33,9 ± 0,8 | 1,51 → 1,51 | 349,9 / 210,3 / 225,0 → 349,9 / 210,3 / 225,0 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Relikt 100 · Zauberstab | 9,9 / 33,9 ± 0,8 | 9,9 / 33,9 ± 0,8 | 1,51 → 1,51 | 349,9 / 210,3 / 225,0 → 349,9 / 210,3 / 225,0 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 100 · Klinge | 0,0 / 0,0 ± 0,0 | 22,0 / 22,0 ± 1,4 | 0,00 → 0,31 | 345,6 / 250,0 / 211,9 → 313,8 / 250,0 / 209,9 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Relikt 100 · Klinge | 0,0 / 0,0 ± 0,0 | 22,4 / 22,4 ± 1,3 | 0,00 → 0,32 | 345,3 / 250,0 / 212,4 → 313,1 / 250,0 / 209,9 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 100 · Streitkolben | 0,0 / 0,0 ± 0,0 | 24,6 / 24,6 ± 1,3 | 0,00 → 0,34 | 347,2 / 250,0 / 207,3 → 308,5 / 250,0 / 209,2 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 100 · Rapier | 0,0 / 0,0 ± 0,0 | 22,4 / 22,4 ± 1,3 | 0,00 → 0,32 | 342,8 / 250,0 / 218,4 → 313,1 / 250,0 / 209,8 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 100 · Bogen | 2,2 / 2,2 ± 0,1 | 20,2 / 20,2 ± 0,1 | 0,02 → 0,19 | 347,5 / 250,0 / 224,6 → 347,4 / 250,0 / 210,0 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Relikt 100 · Bogen | 2,2 / 2,2 ± 0,1 | 20,2 / 20,2 ± 0,1 | 0,02 → 0,19 | 347,5 / 250,0 / 224,6 → 347,4 / 250,0 / 211,0 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Einzeln 100 · Fäuste | 0,0 / 0,0 ± 0,0 | 27,9 / 27,9 ± 0,9 | 0,00 → 0,38 | 341,5 / 250,0 / 212,7 → 301,5 / 250,0 / 208,1 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,00 |
| Weltboss 75 · Team | 282,9 / 305,4 ± 5,7 | 694,6 / 715,8 ± 10,9 | 12,15 → 17,65 | 445,5 / 401,4 / 482,8 → 527,1 / 398,5 / 429,3 | 0,00 → 0,00 | 0 → 0 | 0 → 0 | 0,00 → 0,48 |

</details>
