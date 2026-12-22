# Eichenwacht · 3D-Ausbauplan & Checkliste

Stückweiser Ausbau von **Eichenwacht** zu einer stimmigen, realistischen Mittelalter-Fantasy-3D-Welt über die automatisierte **Nano Banana 3 → GPU Multi-View-3D (`Hunyuan3D-2mv`) → Blender Auto-Rig → Web/iPad-`.glb`**-Pipeline.

Alle Schritte werden **einzeln getestet und Stück für Stück live eingespielt** – der klassische Avatar bleibt dabei jederzeit als sicherer Rückfall erhalten.

---

## Phase 0 · 3D-Produktionspipeline

- [x] **Nano Banana 3** (`gemini-nano-banana-3`) per lokalem Key (`~/.eichenwacht/gemini.key`) angebunden & getestet
- [x] **GPU-Server (`lukas-work-gpu`, NVIDIA L40S 48 GB VRAM)** per `ssh gpu` angebunden
- [ ] **Hunyuan3D-2mv** (Multi-View Front/Seite/Rücken + Textur-Pipeline) auf `gpu` installiert & verifiziert
- [ ] **Blender Auto-Rigging** (53-Knochen-Skelett, A-Pose → Weight-Transfer → Lauf-/Renn-/Reit-/Kampf-Animation + WebP-Kompression) am ersten Charakter verifiziert
- [ ] **End-to-End-Prototyp** (1 konkreter Charakter + 1 Waffe) lokal geprüft & zum Testen live eingespielt

---

## Phase 1 · Charaktere & modulare Ausrüstung (Stück für Stück)

- [ ] **1. Charakter-Prototyp: Männlicher Waldläufer** (Lederwams, Riemen, Taschen, Kapuze, Stiefel) + **Reisebogen** & Köcher
- [ ] **2. Charakter: Weibliche Waldläuferin** (geschichtetes Leder-/Leinen-Gewand, offene Haare, Gürtel/Taschen, Stiefel)
- [ ] **3. Charakter: Männlicher Nahkämpfer / Ritter** (verzierte Plattenrüstung, Kettenhemd, Schulterplatten, Schwert & Schild)
- [ ] **4. Charakter: Weibliche Kriegerin / Ritterin** (konturierte Platten-/Kettenrüstung, Schulterplatten, Schwert & Schild)
- [ ] **5. Charakter: Magier (männlich & weiblich)** (gestickte Roben, Gürtel, Zauberstab)
- [ ] **Farbe, Aussehen & Ausrüstungs-Anpassung** (Hauttöne, Haarfarben, Kleidungsfarben, an-/ablegbare Umhänge mit echten Falten, Helme/Kronen/Kapuzen, Ringe, Amulette, Runenschrift & tanzende Legendär-Lichter)
- [ ] **Waffen-Set** (Schwerter, Äxte, Streitkolben, Rapiere, Bögen, Armbrüste, Zauberstäbe, Schilde) als modulare 3D-`.glb`-Anbauteile

---

## Phase 2 · Ortschaften & passende mittelalterliche Gebäude

Gebäude teils **einstöckig**, teils **mehrstöckig** (Fachwerk, Stein, Schiefer-/Ziegel-/Strohdächer), jedes Gewerk auf den ersten Blick erkennbar:

- [ ] **Bäckerei** (Steinofen-Schornstein, Auslage/Brotregal, Mehlsäcke, Zunftschild mit Brezel/Brot)
- [ ] **Mittelalterliche Wirtschaft / Taverne** (mehrstöckiges Fachwerk, einladender Eingang, Fässer, Holzbänke, Ausschank-Schild)
- [ ] **Schmiede** (offener Esse-Anbau, Amboss, Schornstein mit Glut, Werkzeugregal, Hufeisen-/Amboss-Schild)
- [ ] **Schneiderei / Gewandhaus** (Stoffballen, Markise, Schaufenster/Auslage, Nadel-/Schere-Schild)
- [ ] **Kräuterladen / Alchemist** (getrocknete Kräuterbündel, Glaskolben, Holzkisten, Mörser-Schild)
- [ ] **Handelshaus / Bank & Gildenhalle** (repräsentativer Stein-/Fachwerkbau, mehrstöckig, Wappenbanner)
- [ ] **Wohnhäuser (einstöckig & mehrstöckig)** in mehreren Varianten für lebendige Straßenzüge
- [ ] **Wachtürme, Stadttore, Brunnen, Marktstände & Brücken**

---

## Phase 3 · Straßenlaternen & Tag-/Nacht-Atmosphäre in den Ortschaften

- [ ] **Mittelalterliche Straßenlaternen** (geschmiedete Eisenlaternen an Holz-/Steinpfosten und Hauswänden) entlang der Ortswege & Plätze
- [ ] **Tag-/Nacht-Automatik**: Laternen schalten sich **nachts automatisch ein** (warmes flackerndes Licht + Lichtkegel/Halo) und **tagsüber automatisch aus**
- [ ] **Warme beleuchtete Gebäudefenster** bei Dämmerung & Nacht (inkl. Taverne, Bäckerei, Schmiede-Glut)

---

## Phase 4 · Kreaturen, Reittiere & Bosse (Ausbau)

- [ ] **Reittiere** (Pferde, Sattel & Zaumzeug passend zum neuen Charakter-Stil)
- [ ] **Ausgewählte Kreaturen & Weltbosse** Schritt für Schritt auf 3D-Qualität anheben

---

*Stand: 22. Dezember 2026 · Wird nach jedem getesteten und eingespielten Baustein abgehakt.*
