# Eichenwacht in vier Sprachen

Stand 27. Dezember 2026 · 1.3.74 live · einschließlich Spielerfeedback aus 1.3.73

## Ziel und Grenzen

Französisch und Spanisch bieten denselben Spielumfang wie Deutsch und Englisch. Alle spielen gemeinsam. Nur die Darstellung ändert sich. Figuren, Weltdaten, Aufgaben-IDs, Belohnungen, Teamrollen und Berechtigungen bleiben sprachunabhängig. Keine Freischaltung einzelner Zwischenstände. Die bestehenden Filme dürfen ihre Originaltonspur behalten. Die technische Tonprüfung ist Voraussetzung für das Einspielen. Qualitatives Feedback zur Aussprache sammeln wir danach im Betrieb.

## Arbeitsplan und Abnahme

- [x] L01a Umfang und Freigabe definiert. Sechs bestehende Wörterbücher enthalten zusammen rund 6.900 unterschiedliche Schlüssel. Zusätzliche direkt im Code gebildete Sätze separat erfassen.
- [x] L01b Sprachregister und Auswahl per URL, Cookie, Browser und Konto. Alte Spielstände weiterladen. Statische Texte lokal verarbeiten. Unveröffentlichte Geschichten bleiben auf dem Server. Fehlende Schlüssel automatisch melden.
- [x] L02 Französische und spanische Stimmen mit stabiler Rollenzuordnung. Nutzungsbedingungen und technische Synthese prüfen. CHiAKi für beide Gesangssprachen erproben.
- [x] L03 Anmeldung, Figurenerstellung, Spieloberfläche, Einstellungen, Administration und Fehlermeldungen. Auch lange Texte auf Touchgeräten prüfen.
- [x] L04 Inventar, Gegenstände, Fertigkeiten, Zauber, Kampfkünste, Runen und Herstellung samt Mengen und Beschreibungen.
- [x] L05 Startpfad, Geschichte, Aufträge und NPCs. Erzeugte Texte je Zielsprache speichern, frühere Übersetzungen erhalten.
- [x] L06 Chat in zwölf Sprachrichtungen mit Original und abschaltbarer Übersetzung. KI versteht Absprachen in Team, Region und Gilde einschließlich Rollen, Einladungen und Bandwünschen. Auch ohne Sprachmodell sinnvolle Antworten.
- [x] L07 Spracheingabe, Kanalwahl, Sprachbefehle und flüssiges Vorlesen für alle vier Sprachen. Getrennte Zwischenspeicher für Stimme und Sprache.
- [x] L08 Sieben Gaststätten mit je vier exklusiven Liedern. 56 zusätzliche gesungene Fassungen mit zeitlich passenden Texten. Gemeinsame Spieluhr, Musikwünsche, Sprachwahl und Hörraum prüfen. Alle Audiodateien auf Dekodierung, Pegel, Länge und zeitliche Zuordnung testen.
- [x] L09 Homepage einschließlich Hilfe, Handbuch, Serverübersicht, Datenschutz, Presse, Galerie und Hörraum lokalisieren. Originalsprache der Filme kennzeichnen.
- [x] L10 Getrennte Testwelt mit vier Sprachen, Wiederanmeldung, gemischten Teams, Sprachwechsel, Stimmen und Band. Bestehende Tests und Vollständigkeitsprüfung müssen bestehen. Erst dann versionieren, sichern, per OpenTofu einspielen und Live-Stand prüfen.

## Prüfstand 1.3.74

1.536 Spieltests bestanden. Zusätzlich alle zwölf Richtungen im Team einer isolierten Spielwelt mit kurzen Zurufen geprüft. Wechsel von Französisch zu Spanisch und erneute Anmeldung an einem zweiten Gerät erfolgreich. Die Prüfung langer freier Antworten mit dem Sprachmodell bleibt von der technischen Abnahme getrennt.

Die 56 neuen Fassungen wurden vollständig dekodiert und auf Pegel, Dauer und Zuordnung geprüft. Sieben Stimmentests mit den installierten Modellen bestanden. Anmeldung, Handbuch, Statistik und Feedback in beiden neuen Sprachen auch im Live-Browser bei 1.180 × 755 geprüft. Die Übersetzungen sind nicht muttersprachlich lektoriert. Rückmeldungen zu Aussprache und Gesang über das Feedbackformular sammeln.

## Herstellung

Die deutschen Originalschlüssel sind die gemeinsame Grundlage. Die französischen und spanischen Kataloge wurden aus den vorhandenen englischen Fassungen mit lokal ausgeführten Übersetzungsmodellen und manueller Terminologiearbeit erstellt. Die technische Prüfung ersetzt kein Lektorat. Neue Handlungstexte bleiben im privaten Serverkatalog. Dynamische Chats und generierte Aufträge verwenden die bestehende Übersetzung mit getrennten Zielsprachen. Die Lieder sind neu getextet und mit CHiAKi über OpenUtau eingesungen. Siehe [Texte](WIRTSHAUS-FR-ES.md) und [Stimmen](../THIRD_PARTY.md).

## Pflege

Neue Begriffe mit Kontext pflegen. Orts- und Personennamen bleiben erkennbar. Formatparameter, Tasten, Zahlen und Verweise müssen erhalten bleiben. Keine Übersetzung von Spielbefehlen auf dem Transportweg. Keine privaten Chats oder Spielstände für die Erstellung der Sprachdateien verwenden. Modelle, Rohspuren und lokale Zwischendateien bleiben außerhalb des Repositories.
