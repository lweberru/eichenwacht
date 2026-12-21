import { spells } from '../client/world.js'
import { techniques, effectText, techniqueRange, thresholds } from '../client/combat.js'
import { weapons } from '../client/progression.js'
import { runes } from '../client/enchanting.js'
import { species } from '../client/depths.js'
import { regions } from '../client/bestiary.js'
import { affinitySummary, monsterAffinities } from '../client/affinity.js'

const fold = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

const topics = [
  {
    id: 'controls',
    keys: ['taste', 'steuerung', 'bedien', 'beleg', 'hotkey', 'schnelltast', 'ipad', 'touch', 'laufen', 'spring', 'sprint', 'kamera', 'shortcut', 'handbuch', 'hilfe', 'anfang', 'startpfad'],
    text: 'Steuerung & Tasten: Bewegen mit WASD/Pfeilen, Sprint mit Shift, Sprung mit Leertaste, Interagieren/Sammeln/Sprechen mit E. Angriff & Spezialmanöver auf Taste 1 (und 2/3 je nach Belegung). Menüs: I Rucksack, C Handwerk, B Zauberbuch, M Weltkarte, J Auftragsbuch, K Fertigkeiten, H Heim & Boote, F3 Gilden, O Optionen & Spracheingabe. Unter Schnelltasten lassen sich die 8 Felder frei belegen. Auf dem iPad steuert man per Touch-Steuerknüppel und Aktionsknöpfen.',
  },
  {
    id: 'elements',
    keys: ['element', 'feuer', 'eis', 'frost', 'erde', 'luft', 'brenn', 'blut', 'taumel', 'windstoss', 'resistenz', 'schwache', 'empfindlich', 'schutz'],
    text: 'Vier-Elemente-System (Feuer, Eis, Erde, Luft): Feuerwesen (z. B. Drache, Obsidiankoloss, Glutspinne) sind gegen Feuer geschützt (−20 %), aber empfindlich gegen Eis (+20 %); Eiswesen (z. B. Eiswyvern, Frosttroll, Frostmammut, Erzlich) gegen Eis geschützt und gegen Feuer empfindlich. Erdwesen (Golem, Kristallkoloss, Bär, Moorhydra) haben Luftschutz, nehmen aber gegen wuchtigen Nahkampf/Erde mehr Schaden (+10 %/+20 %); Luftwesen (Harpyie, Mantikor, Astralweber, Fledermaus) haben Erdschutz, nehmen aber gegen Bogen/Armbrust/Luft mehr Schaden (+10 %/+20 %). Statuseffekte im PvE: Feuer kann Brennen auslösen (4 s Schaden über Zeit), Eis verlangsamt, Erde kann Bluten auslösen (4 s Schaden über Zeit) und Luft löst Taumeln/Windstoß aus (verzögert den nächsten Monsterangriff um 0,65 s und gibt 3 s lang +8 Trefferchance). Mit Glut- und Frostrunen erhalten auch Waffen vollen Feuer- oder Eisschaden.',
  },
  {
    id: 'combat',
    keys: ['kampf', 'kampfen', 'ausweich', 'konter', 'unterbrech', 'telegraph', 'aushol', 'kegel', 'ansturm', 'schockwell', 'schwarm', 'scharme', 'monster', 'angriff', 'taktik', 'schwer', 'schaden', 'flachenzauber', 'einzel'],
    text: 'Taktischer Kampf: Mittlere und große Monster kündigen starke Angriffe 1,4–2 s sichtbar an (Aufbäumen/Ducken + rote/blaue/gelbe Kegel, Ansturm-Linien oder Kreise). Wer sauber ausweicht, öffnet ein 3-s-Konterfenster (goldener Ring: +25 % Grundschaden, +35 % Spezial-/Zauberschaden). Normale ausholende Monster lassen sich mit wuchtigen Spezialtechniken (Wuchthieb, Spalter, Brecher, Erdbeben, Fesselpfeil, Eisblüte) oder Frost-/Blitzzaubern unterbrechen (Bosse nicht). Kleine Monster-Schwärme (4–6 Stück) bekämpft man ideal mit Flächenzaubern oder Wirbel/Spalter/Salve; große Einzelwesen wie Frostmammut, Moorhydra, Steppenmantikor, Obsidiankoloss oder Erzlich verlangen Ausweichen und Konter.',
  },
  {
    id: 'weapons',
    keys: ['waffe', 'schwert', 'klinge', 'schild', 'wuchthieb', 'klingenwall', 'wirbel', 'bogen', 'armbrust', 'axt', 'kolben', 'rapier', 'stab', 'reparier', 'stumpf', 'schmied', 'ausrust', 'anleg'],
    text: 'Waffen & Schild: Waffen legt man im Rucksack (I) an; jede Waffe hat drei Spezialmanöver (freigeschaltet bei Rang 10/25/50). Klinge: Wuchthieb macht einen Ausfallschritt bis 4,6 m auf das Ziel zu; Klingenwall blockt 4 s, löst Verlangsamung sofort auf und halbiert neue Bremsen; Wirbel trifft rundum. Ein Schild zusammen mit einer Nahkampfwaffe schwächt feindliche Geschosse im PvE um 15 % (PvP 4 %). Standardschüsse mit Bogen/Armbrust kosten keine Pfeile, Spezialschüsse je 1 Pfeil. Nach 60 Spezialhieben nutzt sich eine Nahkampfwaffe ab – der Schmied am Marktstand repariert sie.',
  },
  {
    id: 'magic',
    keys: ['magie', 'zauber', 'spruch', 'spruche', 'mana', 'alrik', 'schriftrolle', 'zauberbuch', 'zauberleiste', 'heil', 'heilung', 'lebensstrom', 'teamportal', 'laternenlicht', 'sternenfall', 'feuer', 'frost', 'eis', 'blitz', 'reagenz'],
    text: 'Magie & Zauber: Zum Zaubern im Zauberbuch (B) oder Rucksack (I) einen Zauberstab anlegen (Grundstab kostenlos). Die Zauberleiste rechts fasst bis zu 16 Sprüche in drei Bereichen (Kampf, Heilung & Schutz, Rest) und lässt sich außerhalb des Kampfes per Ziehen ordnen. Neue Sprüche lehrt Alrik am Brunnen in Lichtfurt gegen Gold oder gefundene Schriftrollen. Echte Zauber sind im PvE deutlich stärker als der Stab-Grundangriff. Einzelheilung/Schutz (Heilung, Lebensstrom, Mondschutz) wirken auf dich oder ein gewähltes Teammitglied; Gruppenzauber (Quellsegen, Chor des Lebens, Sternenwall) auf Team und nahe Gildenmitglieder.',
  },
  {
    id: 'crafting',
    keys: ['handwerk', 'herstell', 'craft', 'schmied', 'alchemie', 'inschriften', 'schreiner', 'schneider', 'feinwerk', 'trank', 'tranke', 'meisterstuck', 'rune', 'runen', 'gravier', 'verzauber', 'glutrune', 'frostrune', 'schutzrune', 'fokusrune'],
    text: 'Handwerk, Meisterstücke & Runen: Öffne das Handwerk mit C (Schmiedekunst, Schreinerei, Alchemie, Inschriftenkunde, Schneiderei, Feinwerk). Wer ab Handwerksrang 25 Ausrüstung fertigt, signiert sie automatisch als Meisterstück. Ab Inschriftenkunde 15 oder Alchemie 15 lassen sich im Rucksack (I → Rune gravieren) vier Elementar-Runen eingravieren: Glutrune (Waffen: +6 % Schaden & Feuerschlag), Frostrune (Waffen: +4 % Schaden & Monster-Slow), Schutzrune (Rüstung/Schild: +2 Schutz & −3 % Schaden), Fokusrune (Stäbe/Ringe: +6 % Zauber/Heilung & −1 Mana).',
  },
  {
    id: 'trade',
    keys: ['handel', 'tausch', 'tauschen', 'spielerhandel', 'fluster', 'flustern', 'whisper', 'privat', 'nachricht', 'chat', 'gold geben', 'gegenstand geben'],
    text: 'Spielertausch & Flüstern: Klicke eine Figur in bis zu 6 m Sichtweite an und wähle „Handeln“, um Gold, Rohstoffe, Tränke oder Ausrüstung sicher zu tauschen (beide müssen bestätigen; jede Änderung setzt die Bestätigung zurück; Weltboss-Reliktringe sind seelengebunden). Privat flüstern geht per Klick auf eine Figur oder im Chat mit /w Name Nachricht, /f Name Nachricht und /r Antwort.',
  },
  {
    id: 'guilds',
    keys: ['gilde', 'gilden', 'gildenstein', 'gildentruhe', 'gildenkasse', 'truhe', 'kasse', 'wappen', 'vogt', 'bewerb'],
    text: 'Gilden, Truhe & Kasse: Unter F3 (Aktionen → Gilden) kannst du Gilden durchsuchen, dich bewerben oder eine gründen. Ein Gildenstein mit Wappen kostet 30 Eisenerz, 8 Mondsplitter und 200 Gold und wird im eigenen Haus aufgestellt. Im Gildenhaus gibt es unter F3 → Gilden → Truhe & Kasse eine gemeinsame 40-Fächer-Gildentruhe und Gildenkasse (Einlagern ab Rang 1, Entnehmen ab Rang 2, mit 30-Einträge-Protokoll). Gildenmitglieder können einander nicht angreifen oder bestehlen.',
  },
  {
    id: 'housing',
    keys: ['haus', 'heim', 'bauen', 'bausatz', 'waldhutte', 'schlussel', 'mobel', 'bett', 'ofen', 'wohn'],
    text: 'Eigenheime & Bauen: Jede Figur darf bis zu zwei Häuser auf ebenem, trockenem Grund außerhalb von Städten/Straßen/Portalen bauen (H → Heim & Tiere). Ein Bausatz kostet 8 Holz und 2 Eisenerz im Handwerk (C). Die Waldhütte erfordert Schreinerei 70, Holzfällen 50, Schmiedekunst 45, 12 Bausätze, 220 Holz, 95 Erz, 900 Gold und 2 Wächterkerne. Häuser lassen sich in drei Größen ausbauen, einrichten, mit bis zu 20 Gästeschlüsseln teilen und reparieren.',
  },
  {
    id: 'boats',
    keys: ['boot', 'boote', 'schiff', 'segel', 'meer', 'fluss', 'schwimm', 'hafen', 'pier', 'steg', 'fahrplan', 'kutsche', 'reis'],
    text: 'Boote & Reisen: Unter H → Private Boote kannst du bis zu zwei eigene Boote in drei Größen bauen (Segelkahn, Flussjacht, Hochseesegler), Segelfarbe & Muster wählen, Teammitglieder mitnehmen und mit Holz reparieren. Brennende Boote löscht man mit E oder Frostzauber. Auf Booten ist Nahkampf gesperrt; Schwimmer können nur heilen. Kutschen fahren ab Lichtfurt (−11 / −9) und zwischen Städten; Linienschiffe verkehren zwischen Nordlicht, Eisbucht, Dornhafen und Südkap.',
  },
  {
    id: 'dungeons',
    keys: ['dungeon', 'gruft', 'aschengruft', 'eisenschlund', 'smaragdkaverne', 'sternenriss', 'portal', 'instanz', 'siegel', 'kronenschatz', 'bastion', 'nebelfeste', 'nachtschatten', 'aschenzirkel', 'weltboss', 'boss', 'kristallkoloss', 'astralweber', 'drache'],
    text: 'Dungeons, Bastionen & Weltbosse: Vier Dungeons mit Team-Instanzen (Teams landen automatisch zusammen; Teamportal bringt Nachzügler hinein): Aschengruft (0 / 30, Einsteiger, 2 Ebenen), Eisenschlund (−64 / −236, 3 Ebenen), Smaragdkaverne (236 / −30, Endboss Kristallkoloss) und Sternenriss (−480 / −308, Endboss Astralweber). Siegel pro Ebene aktivieren, Fallen meiden, für den Kronenschatz unten braucht man einen Dietrich. Feindliche Bastionen: Nebelfeste (−400 / −160), Nachtschatten (−430 / 220), Aschenzirkel (−240 / 160). Weltbosse sind allein oder im Team bekämpfbar und wechseln bei 65 % und 30 % Leben in angekündigte 2-Wellen-Phasen.',
  },
  {
    id: 'gathering',
    keys: ['sammel', 'holz', 'baum', 'erz', 'stein', 'kraut', 'krauter', 'pfluck', 'angel', 'fisch', 'koch', 'kochen', 'essen', 'zahm', 'tier', 'pferd', 'reit', 'begleiter'],
    text: 'Sammeln, Angeln & Zähmen: Außerhalb des Kampfes wechselt die Aktionstaste automatisch zum passenden Werkzeug. Kräuter erst prüfen, dann pflücken (ab Kräuterkunde 80 immer sicher). Am Ufer mit der integrierten Angel auswerfen und beim Biss einholen. Zähmbare Wildtiere bei wenig Leben mit passendem Futter zähmen; Reittiere unter H → Heim & Tiere aufsitzen.',
  },
  {
    id: 'voice',
    keys: ['stimme', 'sprach', 'mikro', 'diktier', 'zuruf', 'stt', 'tts', 'ansprech', 'ki'],
    text: 'Spracheingabe & Gespräche: Unter O → Spracheingabe lässt sich Freihand-Spracheingabe (Mac, PC, iPad) samt Pegelbalken und Sprachschwelle aktivieren; das Mikrofonsymbol am Chat schaltet stumm. Du kannst Zauber auf Zuruf wirken, „Schlafen“/„Rasten“/„Abmelden“ sagen, Bewohner im Umkreis von 6 m beim Namen ansprechen („Hallo Tilda“) und mit KI-Abenteurern in 12 m Sichtweite (oder per @Name) frei sprechen.',
  },
  {
    id: 'rules',
    keys: ['karma', 'ruf', 'wache', 'haft', 'knast', 'pvp', 'duell', 'tod', 'sterb', 'beutel', 'rast', 'schlaf', 'lagerfeuer', 'auslogg', 'abmeld', 'konto', 'passwort', 'wiederherstell', 'code', 'team', 'gruppe'],
    text: 'Karma, Rast, Tod & Konto: Bei negativem Karma verfolgen Stadtwachen Geächtete (3 Min. Haft oder 60 Gold). PvP gilt nur außerhalb von Städten. Beim Tod wählt man zwischen Gepäck fallenlassen (von Hand bergen) oder 5 % Verlust auf die drei höchsten Fertigkeiten. Sicher rasten & abmelden geht in Städten oder draußen am Lagerfeuer (2 Holz, bis 3 m) nach 12 s ohne Kampf. Teams (bis 5 Spieler) lädt man bis 18 m ein. In der Figurenauswahl unter Kontoschutz gibt es einen einmaligen Wiederherstellungscode (EW-…) zum Passwort-Zurücksetzen ohne E-Mail.',
  },
  {
    id: 'world',
    keys: ['welt', 'karte', 'rand', 'gebirge', 'berge', 'grenze', 'hauptgeschichte', 'glocke', 'konig', 'aldren', 'schloss', 'stadt', 'stadte', 'ort', 'orte'],
    text: 'Welt & Hauptgeschichte: Eichenwacht wird im Osten und Süden vom offenen Meer und im Westen und Norden von einem unpassierbaren Hochgebirge eingerahmt. Die sieben Orte sind Lichtfurt, Frostwacht, Dornhafen, Goldhain, Falkenfels, Weidenbrück und Hochquell. Die Hauptgeschichte „Die achte Glocke“ beginnt bei König Aldren in Schloss Abendrot nordwestlich von Goldhain (−140 / 194); das Auftragsbuch (J) zeigt immer den aktuellen Schritt.',
  },
]

function specificFacts(q) {
  const out = []
  for (const s of Object.values(spells)) {
    if (q.includes(fold(s.name))) {
      out.push(
        `Zauber ${s.name}: ${s.mana} Mana, ab Magie ${s.level || 0}${s.range ? ', Reichweite ' + s.range + ' m' : ''}${s.fee ? ', Lerngebühr ' + s.fee + ' Gold bei Alrik' : s.source ? ', Schriftrolle aus ' + s.source : ''}. ${s.desc || ''}`.trim(),
      )
    }
  }
  for (const [mode, list] of Object.entries(techniques)) {
    for (let i = 0; i < list.length; i++) {
      const t = list[i]
      if (q.includes(fold(t.name))) {
        out.push(
          `Technik ${t.name} (${weapons[mode].name}, ab Rang ${thresholds[i]}): ${t.sp} ${mode === 'magic' ? 'Mana' : 'Ausdauer'}, Abklingzeit ${t.seconds} s, Reichweite ${techniqueRange(mode, t)} m – ${effectText[t.effect]}.`,
        )
      }
    }
  }
  for (const r of Object.values(runes)) {
    if (q.includes(fold(r.name))) {
      out.push(`Rune ${r.name}: ab Inschriftenkunde/Alchemie ${r.level}, ${r.desc}`)
    }
  }
  for (const [k, m] of Object.entries(species)) {
    if (m.name && m.name.length >= 4 && q.includes(fold(m.name))) {
      const place = regions[m.habitat] || m.habitat || 'Wildnis'
      const aff = monsterAffinities[k] ? ' · ' + affinitySummary(k) : ''
      out.push(
        `Kreatur ${m.name}: ${m.hp} Leben, ${m.dmg ? m.dmg + ' Grundschaden' : 'friedlich'}, Lebensraum ${place}${m.giant ? ' (mächtiges Großwesen)' : m.dungeonBoss ? ' (Dungeon-Endboss)' : ''}${aff}.`,
      )
    }
  }
  return out.slice(0, 3)
}

// Return concise, relevant handbook & game-rule facts for a player's spoken/typed question.
// Returns undefined when the message isn't asking about game rules, keeping casual prompts compact.
export function lookupHandbook(text, limit = 3) {
  const q = fold(text)
  if (!q || q.length < 3) return undefined
  const hits = specificFacts(q)
  const scored = []
  for (const t of topics) {
    let score = 0
    for (const k of t.keys) if (q.includes(k)) score++
    if (score > 0) scored.push({ score, text: t.text })
  }
  scored.sort((a, b) => b.score - a.score)
  for (const item of scored) {
    if (hits.length >= limit) break
    hits.push(item.text)
  }
  return hits.length ? hits : undefined
}
