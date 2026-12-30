# Architektur und Ortschaften

Stand vom 30. Dezember 2026. Der abgenommene Entwurf von Lichtfurt ist die Grundlage für die Spielwelt. Der Rundgang bleibt unabhängig von der Anmeldung nutzbar.

## Brücken und Bootsfahrt · 1.3.133

Die Fahrbahn steigt von beiden Ufern in einem flachen Bogen zur Mitte an. Die Höhe hängt von der Spannweite ab. Die Stege, Flussufer und Wasserstände bleiben erhalten. Figuren und Kamera folgen beim Überqueren dem gleichen Bogen wie das Holzdeck.

Ein bemanntes Boot öffnet beide Flügel ab 21 m Abstand zur Brückenachse. In der Mitte des Fahrwassers ist die Durchfahrt ab 6 m frei. Beim Umkehren oder Weiterfahren schließt die Brücke wieder. Bei mehreren Booten bestimmt das Boot mit dem größten Platzbedarf die Öffnung. Ein leeres Boot unmittelbar unter dem Deck hält es ebenfalls offen.

Die Bewegung ist eine lokale 3D-Animation. Die Wegfindung und die Überquerung zu Fuß bleiben jederzeit möglich. Bei gleichzeitiger Durchfahrt kann eine Figur kurz über der Öffnung erscheinen. Beide Grafikvarianten teilen sich das Höhenprofil in `client/bridgeProfile.js`. Die Brücken in `client/bridgeViews.js` verwenden die einmal berechneten Modellhälften wieder. Nur in der Nähe werden Boote auf eine Durchfahrt geprüft.

## Belebte Fassaden · 1.3.132

Die 74 regionalen Betriebe und öffentlichen Gebäude in zehn Orten haben mindestens ein bewegtes Außendetail. Die zehn örtlichen Sonderbauten behalten ihre eigene Mechanik, zum Beispiel das Wasserrad in Lichtfurt. Bei den übrigen Betrieben ergibt sich die Bewegung aus dem Handwerk.

| Gebäude | Von außen sichtbar |
| --- | --- |
| Bäckerei und Schmiede | Dampf über den Broten und kurze Funkenstöße an der Esse |
| Apotheke, Fischhandel und Schneiderei | Hängende Kräuter, Fischernetze und Stoffbahnen bewegen sich im Wind |
| Zimmerei und Edelsteinschleiferei | Ein Lot pendelt am Balken, einzelne Steine blitzen nacheinander auf |
| Post und Hafenamt | Postwimpel und Hafenflagge wehen am Mast |
| Herberge, Wirtshaus und Rathaus | Schlüssel, schwingende Wirtshaustafel und wehende Banner |
| Marktstand, Brunnen und Palast | Hängende Waren, Windspiel unter dem Brunnendach und Wimpel auf beiden vorderen Türmen |

Die Auslagen sind Teil der gemeinsamen Fassadengeometrie. Die Bäckerei zeigt drei gewölbte Laibe mit flacher Unterseite, schrägen Einschnitten und hellerer Krume. In der Schleiferei sitzen fünf Steine mit sechs, acht oder zehn Seiten in Goldfassungen. Krone, Gürtel und Unterseite sind einzeln modelliert. Blickwinkel und Licht verändern die Reflexe. Ein zusätzlicher Durchgang für Glas entfällt. Die Fische haben einen dunkleren Rücken, helle Bauchseiten und gegabelte Schwanzflossen. Jedes Kräuterbündel hat gefaltete Blätter, die gemeinsam mit dem Stiel schwingen.

Die Böen bewegen die starren Schilder mitsamt der Schrift. Stoffe und Fahnen sind an einer Seite befestigt. Das Spiel berechnet ihre Auslenkung über denselben Zeitwert in `client/townMotion.js`. Die normalen Fassaden brauchen dafür keinen weiteren Zeichenvorgang. Marktstand, Brunnen und Palast erhalten jeweils einen gemeinsamen Aufsatz pro Modell. Die vorhandene Entfernungsausblendung gilt auch hier. Die Wimpel ändern die für die Kamera maßgebliche Gebäudehöhe nicht.

Die Richtung der Rauchfahnen dreht sich langsam. In den vier kalten Orten steigt der Rauch bis 5,1 statt 4,2 Meter über die Schornsteinöffnung und ist dichter. Nahe Bäckereien verwenden vier der neun Rauchpartikel für Dampf, in der sparsamen Stufe zwei von fünf. Die Gesamtgrenzen aus 1.3.130 gelten weiterhin. Goldhains Bäckerei, Schmiede und Wirtshaus haben auch auf den gestuften Dächern einen Kamin.

Die lokale Prüfung aller 246 regional gebauten Häuser ergab maximal sechs Teilmodelle und 7.068 Dreiecke pro Gebäude. Die geteilten Geometriedaten umfassen 34,07 MiB, davon 0,50 MiB für die Bewegungsdaten. 116 Häuser haben eine Rauchquelle, davon 56 im kalten Norden. Diese Messung beschreibt die Modelle und lässt keine Aussage über die Bildrate auf dem iPad zu.

## Straßengefälle in den Außenvierteln · 1.3.132

Am südlichen Ende von Goldhain stieg der mittlere Weg bei X −120 zwischen Z 255 und 263 von 10 m auf über 16 m. Die drei parallelen Zugänge zu den Häusern lagen außerhalb des alten Marktradius. Auch an einzelnen Hauseingängen in Falkenfels und Hochquell blieben Hügel stehen.

`client/relief.js` berücksichtigt die Grundstücke und gepflasterten Zugänge aus `client/townParcels.js` nach dem Platzieren der Ressourcen und vor dem Anheben der regionalen Plateaus. Ein Übergang über neun Meter verbindet die geglätteten Bereiche mit dem Umland. Dadurch bleibt Goldhain auf 10 m Höhe. Server und Browser berechnen die Höhen jeweils einmal beim Weltaufbau nach denselben Regeln.

`tests/townAudit.test.js` prüft alle drei Zugänge einschließlich ihrer Ränder auf Stadthöhe und misst das Gefälle entlang der Mittellinien aller Ortswege in Abständen von höchstens 50 cm. Die Grenze von 30 % dient dazu, abrupte Ausreißer im Gelände zu finden.

## Schrift im Ortsbild · 1.3.129

19 hölzerne Ortsschilder stehen an den Zufahrten der zehn Orte. Die Vorderseite ist Ankommenden zugewandt. Der Abstand zur Straße und zum Wasser wird an beiden Enden und in der Mitte geprüft. Neue Ortspläne müssen auch die vermessenen Standorte in `client/woodSigns.js` prüfen.

Die Betriebe tragen unter ihrem Zunftzeichen den Beruf, die sieben bespielbaren Wirtshäuser ihren Namen. Die alten Schlafhäuser erhalten kein Wirtshausschild. Die Bretter gehören zur 3D-Fassade. Alle gerade sichtbaren Ladennamen werden in einem einzigen Zeichenvorgang dargestellt. Bei ausgeblendeter Fassade verschwindet auch die Schrift. Für Beschriftungen gelten weiterhin die Entfernungsgrenzen der Fassadendetails.

## Freie Eingänge und Bewegung im Ort · 1.3.130

Die Ladenschilder sind 2,08 m breit, die Namen der Wirtshäuser 2,66 m. Die Zunftzeichen sind auf 72 % verkleinert. Die Unterkante des Rahmens liegt mindestens 35 cm über dem oberen Türbalken, einschließlich Spielraum für die Bewegung. Der Fischhandel in Eisbucht hat eine Treppe mit höherer Türschwelle. Sein Schild hängt am Giebel über dem Podest. Der Test in `tests/regionalBuildings.test.js` vergleicht jeden Betrieb direkt mit seiner fertigen Tür.

- Die Hinterkante der Markise bleibt an der Wand. Die freie Kante folgt den Böen. Wirtshaustafel und Schrift schwingen um eine gemeinsame Achse. Beide nutzen dieselben Windwerte aus `client/townMotion.js`. Die Schrift bleibt im gemeinsamen Zeichenvorgang. Die Hausvorschau berücksichtigt die Einstellung für reduzierte Bewegung.
- Abends wechseln einzelne Fenster langsam zwischen warmem Licht und dunkler Spiegelung. Die Geometrie enthält einen festen Wert pro Fenster. Der vorhandene Gebäudeshader berücksichtigt zusätzlich Hausposition und Zeit. Es entstehen keine neuen Lichtquellen.
- Die Öffnungen der Kamine und die Glut der Schmieden sind im Hausmodell verankert. `client/townAir.js` zeichnet Rauch und Funken zusammen in höchstens einem zusätzlichen Durchgang. Die normale Stufe berücksichtigt bis zu sechs nahe Gebäude in 43 m Umkreis und maximal 70 Partikel. Die sparsame Stufe beschränkt das auf drei Gebäude, 26 m und 19 Partikel. Funken erscheinen nur in der Nähe. Im Norden haben mehr Häuser einen Kamin.
- Die vier weit auseinanderliegenden Anleger nutzen dieselbe Hafenszene in `client/harbourMotion.js`. Boot und Bojen reagieren unterschiedlich auf den Wellengang. Die Leinen verbinden die bewegte Bordwand mit den Pollern. In der sparsamen Stufe bleibt eine Boje sichtbar. Spielerboote, Kollisionen und Wege bleiben unverändert.

Der Wald nutzt die vorhandenen Flugbahnen für kurze Rufe. Ab 1.3.132 ergänzen drei Landschaftsdetails die Umgebung der Orte.

### Wald, Berge und Küsten

| Aussicht | Admin-Ziel | Was sich beobachten lässt |
| --- | --- | --- |
| Waldlichtung | `/tp 56 32` | Bei 56 / 37 schwirrt eine Libelle über Seerosen und Schilf. In der Nähe hört man den Frosch und sieht nach seinem Sprung die Ringe im Wasser. |
| Südküste | `/tp -195 329` | Die Kämme brechen vor dem Strand. Schaum läuft auf den Sand und zieht sich zurück. Wind und Sturm verstärken den Seegang. |
| Berghang | `/tp -188 -108` | Felsschichten, Risse, Platten und Geröll unterhalb der Grate. Am Rand der Welt wechseln Schneefelder mit kantigen Felsvorsprüngen. |

Die Ergänzungen sind rein optisch und akustisch. Sie verändern weder Laufwege noch Schwimmen, Tierverhalten, Rohstoffe oder die Fahrt mit dem Boot.

- `client/pondSites.js` enthält zehn ebene Standorte. `client/ponds.js` zeigt höchstens einen Tümpel gleichzeitig. Bei einem überlappenden Spielerhaus entfällt die Dekoration. Wasser und Ufer samt Tieren brauchen zusammen zwei Zeichenvorgänge und höchstens 2.520 Dreiecke, auf niedriger Stufe 1.373. Die Geräusche blenden über zehn Meter aus.
- `client/surf.js` hält je naher Küste einen Streifen bereit. Seine Höhe und Schaumkanten folgen der gemeinsamen Spielzeit. Nur alle 32 Meter wechselt der Ausschnitt. Auf niedriger Stufe sinkt die Obergrenze von 10.240 auf 2.160 Dreiecke je Küste. Anleger dämpfen die Brandung.
- `client/scree.js` zeichnet bis zu 416 Steine gemeinsam, auf niedriger Stufe 145. Die Platzierung wird beim Wechsel des Zehnmeterrasters aktualisiert. `client/surfaces.js` und `client/worldBorder.js` liefern die Gesteinsstruktur und die Fernsilhouette.
- `tests/landscape.test.js` prüft die Ufer aller Tümpel, beide Küsten, Sichtweiten, Wiederverwendung und Grafikstufen.

## Parkbänke mit 1.3.108

Die Sitzpose orientiert sich an der Oberkante der drei Bretter und der Körpergröße. Die realistische Darstellung und die einfache Figur nutzen dieselbe Sitzfläche. Belegung, Aufstehen und Wege bleiben gleich.

## Mühlbach und Schutzzonen mit 1.3.87

- [x] Das Wasser tritt im Westen von Lichtfurt bei X −18 und Z −17 aus dem Bogen an der Nordmauer. Es treibt das Rad der Zimmerei bei X −19 und Z −5 an. Hinter den Schaufeln bildet sich Schaum. Unter der Kutschenstraße zwischen Z −1,69 und Z 3,1 läuft der Bach verdeckt. Südlich davon mündet er nach einer Biegung bei Z 10,43 in einen vergitterten Ablauf.
- [x] Spielwelt, [Rundgang](https://eichenwacht.klue.de/lichtfurt.html?lang=de) und Ortsmodell teilen sich die Geometrie. Die [einzelne Zimmerei](https://eichenwacht.klue.de/ortschaften.html?lang=de#ort-lichtfurt) zeigt den Ausschnitt am Rad. Westmühle und Goldmühle verwenden Windflügel.
- [x] Kein Fluss, keine neue Kollision, keine Schwimm-, Angel- oder Geräuschzone. Die zwei Wasserstücke teilen sich ein Material, das Mauerwerk ist ein gemeinsames Netz. Die Spielwelt blendet den Bach ab 92 m, in Innenräumen und unter der Erde aus.
- [x] Die Bodenkreise für Schutzzonen sind überall entfallen. Die Anzeige unter dem Ortsnamen und die tatsächlichen Zonengrenzen gelten unverändert.

## Zweite Ausbauphase · Regionale Architektur

Die Entwürfe zeigen jeweils ein Leitgebäude im Maßstab der Spielfigur. Jeder Ort soll schon aus der Entfernung an Dach und Baukörper erkennbar sein. Der bestehende Ortsplan, Gartenwege, Übungsplätze, Durchgänge und die Beschränkung der Stadtmauer auf den Außenrand bleiben verbindlich. Alle zehn Stile wurden abgenommen und für die Grundstücke in der Spielwelt ausgearbeitet.

| Ort und drehbares Spielmodell | Ausbau vom einfachen Haus bis zum Wahrzeichen |
| --- | --- |
| [Goldhain](https://eichenwacht.klue.de/ortschaften.html?lang=de#ort-goldhain) | Fürstenstadt zwischen Florenz und Prag. Heller Sandstein und Gesimse im Wohnviertel, offene Säulengänge, Marmor, Goldschmied und schmiedeeiserne Balkone am Hof. Königliche Fahnen, Rosenhecken, Statuen und Brunnen vor der gepflegten Außenmauer. |
| [Dornhafen](https://eichenwacht.klue.de/ortschaften.html?lang=de#ort-dornhafen) | Hansestadt mit rotem Backstein, Staffelgiebeln und Grünspan. Schmale Kaufmannshäuser, am Kai hohe Speicher mit Lastenwinden, Netzen und Salzfässern. Segel und Möwen am Hafen. |
| [Lichtfurt](https://eichenwacht.klue.de/ortschaften.html?lang=de#ort-lichtfurt) | Süddeutsche Brückengassen. Heller Putz, vorspringendes Fachwerk und rote Ziegel. Erker, Blumen, Efeu, Wäsche und duftende Backstube. Mühle am Wasser als Wegmarke. |
| [Falkenfels](https://eichenwacht.klue.de/ortschaften.html?lang=de#ort-falkenfels) | Terrassierte Bergfestung aus Granit mit dunklem Schiefer und schmalen Scharten. Flankenturm, eisenbeschlagene Läden, rote und schwarze Banner, Schilde und Falken über dem Wehrhof. |
| [Frostwacht](https://eichenwacht.klue.de/ortschaften.html?lang=de#ort-frostwacht) | Wehrhafte Bergbaustadt mit schweren Steinsockeln, dunklen Balken und Eisenbändern. Erzloren und Schmiedeglut zwischen Eiszapfen, Schnee und Dampf. |
| [Weidenbrück](https://eichenwacht.klue.de/ortschaften.html?lang=de#ort-weidenbrueck) | Schwarzwälder Holzfällerhöfe mit moosigen Schindeln, Veranden, Schuppen und Reisigzäunen unter alten Bäumen. Sägewerk mit den drei Kerben auf dem Holz. |
| [Hochquell](https://eichenwacht.klue.de/ortschaften.html?lang=de#ort-hochquell) | Tiroler Passdorf. Weißer Sockel, bemalte Rahmen, geschnitzte Balkone, Hausaltar und weit ausladende Schneefänger. Quellwasser im Holztrog, Laternen und Holzstapel. |
| [Eisbucht](https://eichenwacht.klue.de/ortschaften.html?lang=de#ort-eisbucht) | Fischerdorf auf Pfählen. Rote, blaue und ockerfarbene Hütten mit weißen Rahmen. Holzstege, Trockenfisch, Netze, Boote und ein kleines Leuchtfeuer zwischen Eisschollen. |
| [Südkap](https://eichenwacht.klue.de/ortschaften.html?lang=de#ort-suedkap) | Maurische Küste mit Kalkputz, Hufeisenbögen und Mosaiken. Dachterrassen, türkise Läden und flatternde Stoffe über Gewürzen und Amphoren. Palmen und gefliester Brunnen. Seit 1.3.112 wachsen eigene 3D-Palmen auch am Küstensaum nördlich und südlich des Hafens. Sie sind reine Dekoration und versperren keine Wege. |
| [Nordlicht](https://eichenwacht.klue.de/ortschaften.html?lang=de#ort-nordlicht) | Nordischer Langhaushafen. Verschneite Grasdächer, gekreuzte Drachenköpfe, Runen und Rundschilde. Felle, Feuerstelle, Langschiff und nachts Polarlicht. |

Die Tabelle beschreibt die gestalterische Richtung. Die folgende Übersicht benennt die tatsächlich angeschlossenen Betriebe. Die ursprünglichen Studien aus 1.3.85 bleiben unter „Bauentwürfe“ in der Galerie erreichbar.

### Übernahme in die Spielwelt mit 1.3.86

Alle 172 Wohnhäuser, die 74 weiteren Ortsgebäude und die bisherigen drei Sonderplätze für Brunnen, Marktstand und Windmühle behalten ihre Kennungen und Standorte. Freistehende Häuser und geschlossene Zeilen nutzen dieselben Ortsfarben und Dachformen. Geschlossene Seiten bekommen Brandwände. Die sieben Rathäuser behalten ihre funktionierenden Turmuhren. Die regionalen Werkstätten nutzen die vorhandenen Zunftzeichen. Die hohen Türrahmen und die Treppe am Fischersteg passen in die begehbaren Zugänge. Die Räume, Dienste und Inventare der Betriebe bleiben erhalten.

Die Säulen am Juwelier in Goldhain bilden zusammen mit der zurückgesetzten Wand die Hindernisse für Bewegung und Schüsse. Der Gang verläuft quer vor der Tür. Die Karte zeigt wie bisher die Dachfläche. Die Spielwelt legt Pflaster und Platzmosaike auf das Gelände. Die Ortsansicht legt beides auf den ebenen Sockel.

### Abnahme je Ort

- [x] Goldhain · Juwelier · Hoffahnen
  - [x] Stil freigegeben
  - [x] Ortsvarianten eingebaut, Eingänge und Modellgrenzen geprüft
- [x] Dornhafen · Hafenamt · Pendelnde Speicherlast
  - [x] Stil freigegeben
  - [x] Ortsvarianten eingebaut, Eingänge und Modellgrenzen geprüft
- [x] Lichtfurt · Holzwerkstatt · Wasserrad
  - [x] Stil freigegeben
  - [x] Ortsvarianten eingebaut, Eingänge und Modellgrenzen geprüft
- [x] Falkenfels · Wirtshaus · Kreisender Falke und Banner
  - [x] Stil freigegeben
  - [x] Ortsvarianten eingebaut, Eingänge und Modellgrenzen geprüft
- [x] Frostwacht · Schmiede · Glut und Funken
  - [x] Stil freigegeben
  - [x] Ortsvarianten eingebaut, Eingänge und Modellgrenzen geprüft
- [x] Weidenbrück · Holzwerkstatt · Bügelsäge
  - [x] Stil freigegeben
  - [x] Ortsvarianten eingebaut, Eingänge und Modellgrenzen geprüft
- [x] Hochquell · Wirtshaus · Quellwasser
  - [x] Stil freigegeben
  - [x] Ortsvarianten eingebaut, Eingänge und Modellgrenzen geprüft
- [x] Eisbucht · Fischhandel · Drehendes Leuchtfeuer
  - [x] Stil freigegeben
  - [x] Ortsvarianten eingebaut, Eingänge und Modellgrenzen geprüft
- [x] Südkap · Hafenamt · Markisen im Wind
  - [x] Stil freigegeben
  - [x] Ortsvarianten eingebaut, Eingänge und Modellgrenzen geprüft
- [x] Nordlicht · Hafenamt · Feuerschalen
  - [x] Stil freigegeben
  - [x] Ortsvarianten eingebaut, Eingänge und Modellgrenzen geprüft

### Messwerte der zweiten Ausbauphase

Die Geometrie eines ursprünglichen Entwurfs umfasst höchstens 10.000 Dreiecke und fünf gemeinsam gezeichnete Teilgruppen einschließlich bewegter Teile, ohne Figur, Sockel und Schatten. Das ist die Obergrenze im Modelltest, keine Vorgabe für einzelne Wohnhäuser im Spiel. Die Einstellung für reduzierte Bewegung hält die Animationen in der Galerie an. Die Uhrzeit lässt sich weiterhin ändern.

Alle 246 Spielmodelle wurden im lokalen Test aufgebaut. Im Mittel haben sie 3.222 Dreiecke, das größte 7.008. Alle eindeutigen Geometriepuffer zusammen belegen rund 34,4 MB, einschließlich Türen und Beschlägen, ohne Texturen und Treiberkosten. Die Gebäude teilen sich Profile und das Material für Fenster und Mauerwerk. Bewegte Teile haben eigene Drehpunkte. Die kleinen Verzierungen und Bewegungen entfallen in der Ferne. Die Türmodelle laufen über die gemeinsame Instanzdarstellung. Diese Werte beschreiben die Modelle und ersetzen keine Bildzeitmessung. Für die bisherigen Orte wurden auf dem iPad gute Leistung und vereinzelte kurze Hänger gemeldet. Die Prüfung der neuen Bebauung auf dem Gerät bleibt unter H05 offen.

## Was an einem Haus stimmen muss

Die Ortsplanung bestimmt, welcher Haustyp auf ein Grundstück passt. Ein zu enger Bauplatz bekommt ein anderes Haus. Breite und Tiefe folgen gemeinsam dem Grundriss. Türen, Fenster, Balken und Treppen erhalten zum Geschoss passende Maße. Für eine geschlossene Zeile enden Dachüberstand und Seitenwände an der gemeinsamen Brandwand. Fenster zur Nachbarwand entfallen. Sichtbare Giebel, Dachfarben, Traufen und Eingangslagen dürfen wechseln.

| Typ | Außenmaße als Richtwert | Höhe |
| --- | --- | --- |
| Hütte | 5,5 × 5 m | 5–6 m |
| Kleines Wohnhaus | 6,5 × 5,7 m | 7–8 m |
| Zweistöckiges Haus | 7,5 × 7 m | 9–10 m |
| Stadthaus mit zwei Obergeschossen | 7,5 × 7,1 m freistehend, in Zeilen ohne seitlichen Dachüberstand | 12–13 m |
| Backstube, Schmiede, Post | 8,5–10 × 7,5–9 m | 7–12 m |
| Wirtshaus | 11,5 × 9 m | 11–13 m |
| Rathaus mit Turm | 12 × 11 m | 15–19 m |
| Bauernhaus und Scheune | 10–12 × 8–9 m | 8–11 m |

Das Erdgeschoss erhält 3,5–3,8 m, die übrigen Geschosse etwa 3–3,3 m. Wohnhaustüren bleiben etwa 2,8 m hoch. Die Innenräume dürfen größer sein. Die sieben bestehenden Gaststuben und ihre internen Wege bleiben bestehen. Referenz ist Haus o8337 am Mühlenweg. Vor dem Umbau maß es 3,69 × 3,51 × 10,05 m, zwei Obergeschosse teilten sich etwa 3,4 m. Der Entwurf für ein freistehendes Stadthaus misst 7,50 × 7,13 × 12,75 m.

## Vom Markt bis zur Feldgrenze

* Am Markt stehen Handwerk, Post, Rathaus und Gasthaus. Geschlossene Häuserzeilen beiderseits schmaler Gassen geben der Altstadt ihre Form. Kleine Durchgänge zwischen ganzen Blöcken machen Abkürzungen möglich. Zwischen direkt angebauten Häusern bleiben keine begehbaren Spalten.
* Zum Rand hin wechselt die Bebauung. Einzelne Häuser erhalten einen Vorgarten, andere einen seitlichen Nutzgarten mit Blumen, Gemüse, Baum oder Sitzplatz. Die Zäune folgen dem Grundstück. Offene Torflügel stehen neben dem Durchgang. Von der Straße führt ein Weg durch das Tor zur Tür und auf demselben Weg wieder hinaus.
* Stadtmauern können abschnittsweise die Rückwand einer Häuserzeile bilden. Wehrgänge, Stützpfeiler und Torhäuser sollen die Fernsilhouette gliedern. Am Fluss und in offenen Dörfern darf die Mauer auslaufen. Keine Pflichtschleuse, keine Wartezeit, kein Schlüssel. Jeder bisherige Hauptweg bleibt durchgängig. An den übrigen Seiten gibt es zusätzliche Fußpforten und Ausgänge an den Ufern. Der Weg zum Nachbarviertel darf keinen Umweg über den Marktplatz erzwingen.
* Zielbreiten sind 2,5–3 m für Gassen, 4–5 m für Wohnstraßen, 6–8 m für Hauptstraßen und mindestens 5 m lichte Breite für Kutschentore. Der Marktplatz soll etwa 20–28 m messen. Gärten und Tore werden anhand der echten Durchgänge auf Sackgassen getestet. Blick und Kamera müssen auch bei hohen Fassaden frei bleiben.

## Fläche und Bestand

Die erste Stellprobe der Außenrechtecke ergab bei unveränderten Standorten Konflikte für 108 von 172 Wohnhäusern. Die untersuchten Gebäudeflächen würden zusammen grob 77 % zulegen. Als Planungsreserve pro Richtung 30–45 % lokal prüfen. Die Weltgröße bleibt gleich. Keine pauschale Vergrößerung von Schutz- oder PvP-Zonen.

Fluss, Bäche, Seen, Brücken, Hauptwege, Dungeons und Spielereigentum sind feste Vorgaben. Die lokalen Straßen und Quartiere passen sich daran an. Verdrängte Ressourcen in derselben Gegend neu verteilen, Kennungen, Mengen und Nachwuchszeiten erhalten. Bauplätze gegen Gelände und vorhandene Spielergrundstücke prüfen. Vor der Übernahme in die Spielwelt an echten Sicherungskopien auf Positionskonflikte prüfen. Keine Neuvergabe von Gebäude-, Raum-, Quest- oder Objektkennungen. Anmeldungen, Portalrückwege und Rückkehr vor Haustüren brauchen sichere Standorte.

Lichtfurt erhält Fachwerk, Gartenwege und Brückengassen. Frostwacht bekommt steile Dächer und Steinsockel, Dornhafen Lagerhöfe und Kais, Goldhain Arkaden und Schlossgärten, Falkenfels Terrassen und Stützmauern, Weidenbrück Holzlager und Hofgrundstücke, Hochquell Berghäuser mit breiten Dachüberständen. Eisbucht, Südkap und Nordlicht behalten zugängliche Häfen.

## Lichtfurt in der Vorschau 1.3.80

[Den Rundgang starten](https://eichenwacht.klue.de/lichtfurt.html). Die sechs Stationen zeigen Gasse, Gärten, Westtor, Markt, Brücke und Mauer. Die Übersicht markiert den eigenen Standort. Auf Touchgeräten links unten steuern und daneben zum Umsehen ziehen. Am Rechner funktionieren WASD und die Pfeiltasten. Tag und Abend lassen sich umschalten.

Für H02 stehen je zwei Reihen mit je drei Häusern an beiden Ufern. Anfangs schlossen sechs Rückseiten an die Stadtmauer an. Seit 1.3.83 sind es drei am äußeren Rand. Die äußeren Giebelseiten behalten den Dachüberstand. Vier freistehende Häuser haben Gärten mit offenen Doppeltoren. H03 verwendet die Werkstätten, das Rathaus, die Mühle und die Gasthäuser als erste Stellprobe. Die vier Haupttore messen 7,2 bis 9,5 m zwischen den Mauerenden, die sieben Pforten 3,2 bis 4 m. Der Fluss folgt dem Verlauf in der Welt, die Brücke liegt bei Z 3.

Die Stadtmauer besteht aus räumlich ausgeformten Quadern mit abgeschrägten Kanten. Einzelne Verblendsteine fehlen und geben den Blick auf tiefer liegendes Bruchsteinmauerwerk frei. Die Krone zeigt abgebrochene und fehlende Zinnen. Das Moos wächst in zusammenhängenden Flecken über die Fugen hinweg, bevorzugt am Sockel, an der Nordseite und zum Fluss hin. Diese Schadstellen sind zu klein für einen Durchgang. Die Formvarianten werden über die ganze Stadt wiederverwendet.

Die ebene Modellfläche dient dem Größenvergleich mit einer Spielfigur. Häuser, Tore und Zäune haben vereinfachte Hindernisse. Die eigentliche Spielwelt ergänzt die realen Höhen, Kutschen, Innenräume und Begegnungen. Für die Abnahme den Blick am Gasseneingang, die Wege vom Gartentor zur Tür, die Durchfahrt am Fluss und die Abkürzungen durch die Mauer prüfen.

## Übernahme in die Spielwelt mit 1.3.81

| Ort | Bauplätze | Häuser in Reihen | Gärten |
| --- | ---: | ---: | ---: |
| Lichtfurt | 31 | 12 | 4 |
| Frostwacht | 30 | 12 | 3 |
| Dornhafen | 38 | 15 | 3 |
| Goldhain | 67 | 36 | 3 |
| Falkenfels | 27 | 9 | 3 |
| Weidenbrück | 21 | 0 | 5 |
| Hochquell | 17 | 0 | 5 |
| Eisbucht, Südkap und Nordlicht | je 6 | je 2 | je 1 |

Lichtfurt teilt den Plan mit dem Rundgang. Am westlichen Seeauslauf trägt ein steinerner Kai die Häuserzeile. Der Fluss behält seine Brücke. Die anderen vier Städte erhielten zunächst Mauerstücke hinter allen Zeilen. Seit 1.3.83 gilt die unten beschriebene Außenregel. In den Dörfern dominieren freistehende Häuser. Die drei zusätzlichen Häfen erhalten je ein Doppelhaus. Die ortstypischen Sonderbauten und Dachformen oben bleiben gestalterische Ziele.

Vom Markt durch das Nordtor nach links führt der Weg zu Garrik bei X −13, Z −22. Die 12 m lange Bahn verläuft nach Westen. Hinter dem Platz führt der Weg nach Norden zu Elara bei X −18,5, Z −54. Ihre Zielscheibe steht bei X −14,5, Z −65. Der Platz bietet 30 m freie Sicht, mit Marken unter anderem bei 22 und 24 m. Reichweiten und Trefferregeln gelten weiterhin. Stroh begrenzt beide Bahnen. Östlich der Ausfahrt steht Sivra bei X 8, Z −21 mit ihrer magischen Puppe. Tharion behält seine eigene Übungsfläche in Goldhain.

Die Grundrisse greifen erst nach der bisherigen Welterzeugung. Gebäude, Ressourcen und Verliese behalten ihre Kennungen. Das Spiel prüft beim Laden versperrte Positionen. Nur verdrängte Spawnpunkte werden in der Nähe im gleichen Biom neu gesucht. Die Umgebung des Sonnenhofs bleibt für die Belagerung frei. Die 3D-Karte, Bewegung und die Fernkampfdeckung verwenden dieselben Grundstücke. Die Mauern und Gartenteile verwenden wiederholte Modelle und laden bei Annäherung. Nach einer Änderung der Standorte mit den vorhandenen Werkzeugen terrain.mjs, outlands.mjs und chart.mjs auch die Bodenschatten und die Weltkarte neu erzeugen.

## Sonderbauten und Spielerhäuser mit 1.3.82

In der [Ortschaftengalerie](https://eichenwacht.klue.de/ortschaften.html?lang=de#house1) steht auf Wunsch eine Spielfigur neben dem Modell. **Größenvergleich** blendet sie ein oder aus. Die Auswahl bleibt beim Wechsel des Modells erhalten. Die Galerie verwendet die Maße eines echten freistehenden Gebäudes. Beim Rathaus gehören der Uhrturm und bei den Mühlen die Flügel zum Modell.

- Sechs Scheunen und der Sonnenhof messen einschließlich Dach etwa 10,2 × 8,6 m. Die Wand endet vor der ersten Getreidereihe. Boden, Laufwege und Geschossdeckung richten sich nach dem Grundriss. An beiden Mühlen treffen die Flügel die Achse, obwohl die Türme unterschiedlich breit sind.
- Bei den Orkhütten folgt die Tür dem Radius des jeweiligen Bauplatzes. Im Aschenzirkel steht der westliche Stein weiter innen. Die Dunkelelfenhäuser, Türme, das Schloss, die Leuchtfeuer und die beiden großen Tore behalten ihre jeweiligen Standorte. Unter den Torbögen bleiben vier Meter Durchfahrt in Breite und Höhe.
- Die Versunkene Kapelle ist rund 7,26 m hoch. Die Sternwarte, das Haus der Flößer und die Kapelle bekommen eigene ebene Standflächen. Die fünf Runenruinen geben an der sichtbaren Steinwand Deckung.
- Die Waldhütte misst über das Dach 6,35 m, das Landhaus 7,15 m und das Gutshaus 7,40 m. Die dreidimensionalen Hausmodelle teilen sich pro Grundriss eine Geometrie. Türhöhe und Treppe bleiben von der Dachbreite unabhängig. Grundstücke, Inneneinrichtung, Truhen, Eigentümer, Schlüssel und Zustand bleiben gespeichert wie bisher.

Orkpatrouillen prüfen am Ortsrand auch die neuen Schutzflächen. Die Wegprüfung umfasst alle 29 Straßen in beiden Richtungen, insbesondere die Gärten von Goldhain.

Die Prüfung gegen 1.3.81 ergab dieselben 19.362 Objektkennungen und einen versetzten Stein. Der neue Grundriss versperrte bei der Ladeprobe keinen der 684 Monsterstartpunkte. Beim nächsten Durchgang auf dem iPad die Bildzeiten am Markt und im dichten Häuserzug mit Blick durch das Tor prüfen.

## Fassaden, Stadtgrenzen und Wetter mit 1.3.83

### Wohnhäuser und Handwerk

Die 172 Wohnhäuser verwenden sechs kleine und sechs große Grundvarianten. Dachgauben, Fensterläden, Blumenkästen, Balkone, Lastenaufzüge und Wetterfahnen geben den Gassen von beiden Seiten ein Gesicht. Die Farbfolge wird je Ort festgelegt. Bei den 74 Betrieben und öffentlichen Gebäuden geben Auslagen und Schilder Hinweise auf die Nutzung. Nur die sieben bespielbaren Wirtshäuser tragen das Krugschild. Die beiden alten Herbergen erhalten Blumenschmuck. Bäckerei, Schneiderei und Post haben höhere Obergeschosse. Die Türen, Grundstücke und der Zugang zu den Innenräumen bleiben erhalten.

* [Südkap](https://eichenwacht.klue.de/ortschaften.html?lang=de#cape-house-tall) bekommt helle Kalkfassaden, Ziegeldächer, rot abgesetzte Hufeisenbögen und blau-goldene Friese. Vorbild sind maurische Küstenstädte am Mittelmeer.
* [Nordlicht](https://eichenwacht.klue.de/ortschaften.html?lang=de#northern-house-small) erhält dunkles Holz, gekreuzte Giebel mit geschnitzten Tierköpfen und bemalte Rundschilde. Beide Stile gelten jeweils für die vier Häuser, die Fischerei und das Hafenamt. Die Galerie zeigt pro Hafen beide Hausgrößen und beide Betriebe.
* [Frostwacht](https://eichenwacht.klue.de/ortschaften.html?lang=de#town1), Hochquell, Eisbucht und Nordlicht tragen Schnee auf geneigten Dächern und an gepflasterten Wegrändern. Die Mitte der Wege bleibt gut erkennbar. Diese Schneedecke gehört zur Landschaft und bleibt bei Sonne bestehen.

### Welche Rückwand darf Teil der Stadtmauer sein?

Nur eine Häuserzeile am tatsächlichen Außenrand darf Zinnen tragen. In Richtung der Mauer darf hinter keinem Haus der Zeile noch ein weiteres Grundstück liegen. Bei jeder Planänderung auch Deckung und Begehbarkeit prüfen. Die Darstellung, die Hindernisse und die Karte müssen übereinstimmen.

Von 90 Reihenhäusern liegen 21 direkt an der Mauer. Lichtfurt, Dornhafen und Falkenfels haben je eine befestigte Dreierreihe, Frostwacht und Goldhain je zwei. Die übrigen 69 Rückseiten sind frei. Dörfer und die drei zusätzlichen Häfen haben keine befestigten Zeilen. In Lichtfurt liegen die Osttore jetzt jenseits der Gärten bei X 65,5. Der nordöstliche Mauerzug verläuft hinter den Werkstätten bei Z −28,35. Vier große Tore, sieben Fußdurchgänge und die Flussbrücke bleiben nutzbar.

Die Welt hat jetzt 53 Mauerhindernisse und 19.309 statische Objekte. Die 18.942 Kennungen außerhalb der nachträglich ergänzten Barrieren bleiben erhalten. Die drei Kartenbilder wurden neu erzeugt. Die Ladeprobe mit dem vorherigen Stand erhält alle 684 Monsterstartpunkte und die Spielerhäuser.

### Darstellung und Wettersteuerung

* Die Fassadendetails teilen sich je Ausführung eine vorberechnete Geometrie. Ein zusätzliches Objekt je sichtbarem Gebäude, keine eigenen Schatten und höchstens 1.800 Dreiecke pro Detailgruppe. Beim Annähern erscheinen sie ab 23 m auf niedriger und 36 m auf hoher Stufe. Beim Entfernen bleiben sie jeweils drei Meter länger sichtbar. Die Oberflächen der Häuser bleiben in der Ferne erhalten.
* Die Wetterautomatik hat 20 Phasen. Der Adminbereich bietet 0, 10, 20, 35 oder 50 Prozent Niederschlag und Phasen von 1, 2, 4, 6 oder 10 Minuten. Die bisherige Abfolge mit 20 Prozent und zwei Minuten bleibt die Vorgabe. Manuell festgelegtes Wetter hat Vorrang.
* Regen und Schnee bewegen sich im Raum. Der Tiefentest verdeckt Partikel hinter Wänden. Ein gemeinsamer Zeichenaufruf reicht für 1.300 Tropfen oder Flocken auf niedriger und 3.400 auf hoher Stufe, im Sturm 2.100 bzw. 5.200. In Innenräumen und bei Trockenheit entfällt dieser Aufruf. Schnee unterdrückt Regenrauschen und Gewitterblitze.
* Für die Geräteprüfung auf dem iPad in Frostwacht und Lichtfurt am gleichen Ort zwischen Sonne und Gewitter wechseln. Bildzeiten und längste Aussetzer mit und ohne Kampf vergleichen.

## Prüfung der Ortschaften mit 1.3.84

### Landschaft und Sammelstellen

Vergleich der gemeinsam erzeugten Spielwelt vor dem Ortsumbau (1.3.80, Stand 68b09e2) mit dem aktuellen Stand. Die letzte Spalte gibt die größte Verschiebung in der Kartenebene an. Die Truhen in den Dungeons sind bei den Zahlen der offenen Welt ausgenommen.

| Quelle | Vorher | Jetzt | Versetzt | Weiteste Versetzung |
| --- | ---: | ---: | ---: | ---: |
| Baum | 7.586 | 7.586 | 150 | 11,9 m |
| Erz | 5.452 | 5.452 | 147 | 11,8 m |
| Kraut | 3.944 | 3.944 | 89 | 11,7 m |
| Weizen | 54 | 54 | 0 | – |
| Truhe im Freien | 308 | 308 | 5 | 4,4 m |

Die Kennungen, Typen, Pflanzenarten und Größen stimmen mit dem Ausgangsstand überein. Das gilt auch für die 55 Truhen unter Tage. Die Wiederkehrzeiten und der Bezug zu bereits geleerten oder abgeernteten Stellen bleiben erhalten. Elf versetzte Vorkommen liegen knapp auf der anderen Seite einer Biomgrenze. Die bisherige Verteilung bleibt bestehen. Für 1.3.84 musste keine weitere Sammelstelle versetzt werden.

Der Test `tests/townAudit.test.js` prüft für jede Quelle in der offenen Welt trockenen Boden, Abstand von Pflaster und Übungsbahnen, Überschneidungen mit festen Bauten und mindestens einen freien Standplatz in Griffweite. Die vier Ecken der festen Grundfläche aller 249 Bauplätze liegen auf der Höhe der jeweiligen Mitte.

### Wege, Karten und Handbuch

* Alle 29 Gartentore lassen sich von außen bis zur Hausfront passieren. In Lichtfurt sind vier breite Stadttore und sieben kleine Durchgänge offen. Auf der Südseite verläuft die Kutschenspur versetzt am Eingang der Aschengruft vorbei. Der Wegtest prüft die tatsächliche Durchfahrtsbreite. Die bisherigen Tests für alle elf Flussbrücken, Straßen, die Wege vom Marktplatz zu den Häusern und die Rückkehr aus Geschäften bleiben aktiv.
* `client/townMap.js` leitet die Umrisse aus den festen Grundflächen ab. Die Papierkarte, die Minikarte und die 3D-Karte zeigen Mauern mit freien Durchgängen. Die Papierkarte enthält außerdem den Kai am westlichen Seeauslauf und die Übungsbahnen mit rotem Zielpunkt. In 3D werden die niedrigen Gartenzäune ab Zoomstufe 2 eingeblendet. Bei Grundrissänderungen die Karte mit `node tools/chart.mjs` neu erzeugen.
* Das [Handbuch](../HANDBUCH.md#stadttore-in-lichtfurt) bezieht die Koordinaten der Tore, Lehrkräfte und Ziele sowie die Bahnlängen direkt aus der Spielwelt. Nach Änderungen mit `npm run handbuch` aktualisieren.

### Sichtprüfung und Messung

Für die Mauern, Tore, Gärten und Übungsbahnen werden die Bauteile beim Aufbau in zehn Meter breite Felder sortiert. Entscheidend für die Sichtbarkeit ist die gesamte Ausdehnung aller Bauteile eines Feldes, auch bei langen Mauern. Die Kamera und die Sonne verwenden eigene Sichtbereiche. So kann ein Turm außerhalb des Bildes weiterhin Schatten werfen. Bei gleichbleibender Auswahl werden die Daten auf der Grafikkarte wiederverwendet.

Messung mit 1.180 × 755 Bildpunkten, Zoom 1, Blick nach Norden, 48 m Tagesreichweite. Verglichen sind die an die Grafikkarte übergebenen Dreiecke dieser Ortsdetails im Farbdurchgang mit 1.3.83. Die übrige Spielwelt und der getrennte Schattendurchgang sind ausgeklammert.

| Standort X / Z | Neigung | 1.3.83 | 1.3.84 |
| --- | ---: | ---: | ---: |
| Lichtfurt, Markt 0 / 0 | 15° | 161.256 | 24.216 |
| Lichtfurt, vor dem Nordtor 0 / −12 | 45° | 161.256 | 15.600 |
| Lichtfurt, westliche Gasse −45 / −0,65 | 45° | 161.256 | 29.664 |
| Frostwacht, Markt −64 / −263 | 15° | 44.076 | 8.664 |
| Goldhain, Markt −122 / 212 | 15° | 31.020 | 1.284 |

Der automatisierte Test betrachtet alle zehn Ortsmitten bei 15°, 45° und 70°. Eine weitere Vereinfachung der sichtbaren Steine und Pflanzen bleibt vorerst aus. Der Gewinn hängt von der Blickrichtung ab. Die Zahlen erlauben keine direkte Hochrechnung der Bildrate auf dem iPad.

**Noch zu messen** · Auf dem iPad bei hoher Grafikstufe zuerst die Version festhalten. In Lichtfurt und Frostwacht jeweils mindestens 30 Sekunden bei gleichbleibender Blickrichtung messen. Beim Laufen und im Kampf auf die längste Bildzeit achten. Sonne und Sturm getrennt auswerten. Messungen bis 1.3.83 als Ausgangswert aufheben.

## Arbeitspakete

- [x] H01 Maßstab, Zeilen, Gärten, Mauern und Schutz des vorhandenen Bestands festlegen.
- [x] H02 Zwölf Wohnhausvarianten für Gassen und freistehende Häuser, regionale Oberflächen und zwei eigene Hafenstile.
- [x] H03 Betriebe und Sonderbauten mit angepassten Geschossen, Türen und erkennbaren Gewerken. Rathaus, Werkhöfe und Mühlen in der Galerie geprüft.
- [x] H04 Lichtfurt als getrennte, begehbare Vorschau mit Gassen, Gärten, Toren und Brücke.
- [x] H05 Abnahme und Übernahme in die Welt mit Deckung, Geländehöhen, Türen und Kutschenwegen.
- [x] H05 Weitere Detailstufen prüfen und den Zeichenaufwand in allen zehn Ortszentren messen.
- [ ] H05 Bildzeiten und längste Aussetzer auf einem echten iPad nachmessen.
- [x] H06 Die sechs weiteren Orte und drei zusätzlichen Häfen einzeln umbauen.
- [x] H07 Bauernhöfe, Lager, Türme, Mühlen, Ruinen, Kapellen, Leuchttürme, Schloss und Tore angleichen.
- [x] H08 Spielerhäuser samt Eigentum, Möbeln und Lagerbestand sicher übernehmen.
- [x] H09 Landschaft, Ressourcenzählung, Wegeprüfung, Karten, Handbuch und Abschlussmessung der Ortsdetails. Die Gerätemessung ist unter H05 erfasst.
- [x] H10 Zweite Ausbauphase mit zehn freigegebenen Ortsstilen und gemeinsamem Einbau in 1.3.86.
