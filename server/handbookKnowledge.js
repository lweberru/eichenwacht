import { t as translate } from './language.js'
import { spells } from '../client/world.js'
import { techniques, effectText, techniqueRange, thresholds } from '../client/combat.js'
import { weapons } from '../client/progression.js'
import { runeItems, sockets, runeKinds, words, wordDetail } from '../client/runeLore.js'
import { species } from '../client/depths.js'
import { regions } from '../client/bestiary.js'
import { residents } from '../client/quests.js'
import { affinitySummary, monsterAffinities } from '../client/affinity.js'

const fold = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

// Nine overlapping bestiary domains so no single NPC knows all 46 creatures,
// every creature is known by multiple overlapping residents, and unknown creatures
// trigger concrete referrals to the residents who actually know them.
export const bestiaryDomains = {
  wald: ['wolf', 'bear', 'fox', 'stag', 'starstag', 'moonhorn', 'pinto', 'boar', 'hare', 'orc', 'lich'],
  frost: ['troll', 'mammoth', 'wyrm', 'drake', 'bat', 'owl', 'mistfox', 'frostmare', 'golem', 'beetle'],
  kueste: ['crab', 'cobra', 'shark', 'serpent', 'croc', 'harpy'],
  steppe: ['scorpion', 'harpy', 'manticore', 'embermane', 'dun', 'boar', 'hare', 'obsidianGolem', 'orc', 'orcChief', 'dragon'],
  moor: ['toad', 'treant', 'croc', 'hydra', 'wraith', 'slime', 'spider', 'bear'],
  gruft: ['skeleton', 'spider', 'slime', 'mimic', 'wraith', 'warden', 'golem', 'beetle', 'lich'],
  tiefen: ['colossus', 'astralLord', 'drake', 'dragon', 'lich', 'warden', 'obsidianGolem', 'wraith'],
  bastionen: ['dreadKnight', 'drowScout', 'drowBlade', 'drowMage', 'cultist', 'orc', 'orcChief', 'skeleton'],
  weltgefahr: ['dragon', 'mammoth', 'hydra', 'manticore', 'obsidianGolem', 'lich', 'orcChief', 'colossus', 'astralLord'],
}

export const npcBestiaryDomains = {
  adelheid: ['wald'],
  torben: ['frost', 'bastionen'],
  jette: ['kueste', 'moor'],
  eckart: ['steppe', 'weltgefahr'],
  ragna: ['bastionen', 'tiefen'],
  wilm: ['wald', 'moor'],
  selma: ['frost', 'gruft'],
  mira: ['wald'],
  hanne: ['wald', 'steppe'],
  tilda: ['gruft', 'bastionen'],
  alrik: ['tiefen', 'gruft'],
  jorik: ['frost', 'bastionen'],
  arvo: ['frost', 'gruft'],
  oda: ['frost', 'tiefen'],
  nele: ['kueste', 'steppe'],
  senn: ['kueste', 'moor'],
  tamo: ['kueste', 'wald'],
  ida: ['wald', 'moor'],
  lene: ['steppe', 'wald'],
  pera: ['steppe', 'kueste'],
  aldren: ['weltgefahr', 'bastionen'],
  siva: ['tiefen', 'weltgefahr'],
  ruen: ['bastionen', 'steppe'],
  brann: ['moor', 'gruft'],
  kuno: ['moor', 'frost'],
  ilka: ['wald', 'moor'],
  bent: ['frost', 'steppe'],
  vale: ['gruft', 'bastionen'],
}

const domainOrder = Object.keys(bestiaryDomains)
const attackStyleHint = {
  boar: 'Ansturm-Linie (seitlich ausweichen)',
  bear: 'Ansturm-Linie (seitlich ausweichen)',
  beetle: 'Ansturm-Linie (seitlich ausweichen)',
  shark: 'Ansturm-Linie im Wasser (seitlich ausweichen)',
  croc: 'Ansturm-Linie (seitlich ausweichen)',
  dreadKnight: 'Ansturm-Linie (seitlich ausweichen)',
  drowBlade: 'Ansturm-Linie (seitlich ausweichen)',
  mammoth: 'Stoßzahn-Ansturm-Linie (seitlich ausweichen, dann Konterfenster nutzen)',
  skeleton: 'Front-Kegel (hinter oder neben ihn treten)',
  scorpion: 'Giftstich-Kegel (seitlich ausweichen)',
  mimic: 'Schnapp-Kegel (seitlich ausweichen)',
  orcChief: 'Spalthieb-Kegel (seitlich/hinter ihn treten)',
  drowScout: 'Pfeil-Fächer-Kegel',
  drake: 'Frost-Atem-Kegel (seitlich ausweichen)',
  wyrm: 'Glut-Atem-Kegel (seitlich ausweichen)',
  dragon: 'Drachenfeuer-Kegel & 2-Wellen-Phasen bei 65 %/30 % Leben',
  serpent: 'Giftschwall-Kegel',
  hydra: 'Dreiköpfiger Gift-Kegel (seitlich ausweichen, dann Konter nutzen)',
  manticore: 'Flügel- & Stachel-Kegel (seitlich ausweichen)',
  treant: 'Wurzelbeben-Schockwelle (aus dem Kreis treten)',
  troll: 'Keulen-Bodenbeben (aus dem Kreis treten)',
  golem: 'Eisen-Schockwelle (aus dem Kreis treten)',
  obsidianGolem: 'Vulkan-Bodenbeben (aus dem Kreis treten, dann Konter nutzen)',
  colossus: 'Kristallbeben & 2-Wellen-Phasen bei 65 %/30 % Leben',
  warden: 'Wächter-Bodenbeben',
  harpy: 'Sturmböen-Zielkreis (aus der Markierung laufen)',
  cultist: 'Feuer-Zielkreis (aus der Markierung laufen)',
  drowMage: 'Schatten-Zielkreis (aus der Markierung laufen)',
  lich: 'Eisige Flächenzauber-Zonen (aus den Kreisen laufen, unterbrechen oder kontern)',
  astralLord: 'Rissfeld-Zonen & 2-Wellen-Phasen bei 65 %/30 % Leben',
}

function domainsFor(viewerId) {
  if (!viewerId) return domainOrder
  if (npcBestiaryDomains[viewerId]) return npcBestiaryDomains[viewerId]
  // Deterministic 2-domain overlap for AI adventurers based on their stable ID.
  let h = 0
  for (const ch of String(viewerId)) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  const a = domainOrder[h % domainOrder.length]
  const b = domainOrder[(h + 1 + (h % 3)) % domainOrder.length]
  return a === b ? [a] : [a, b]
}

export function npcKnowsMonster(viewerId, mobType) {
  return domainsFor(viewerId).some((d) => bestiaryDomains[d]?.includes(mobType))
}

export function monsterExperts(mobType, excludeId = '') {
  return residents.filter((r) => r.id !== excludeId && npcKnowsMonster(r.id, mobType))
}

export function describeMonster(mobType) {
  const m = species[mobType]
  if (!m) return ''
  const place = regions[m.habitat] || m.habitat || 'Wildnis'
  const aff = monsterAffinities[mobType] ? affinitySummary(mobType) : 'Elementar neutral'
  const style = attackStyleHint[mobType]
  const parts = [
    `${m.name} (${m.hp} LP, ${m.dmg ? m.dmg + ' Grundschaden' : 'friedlich'}, Lebensraum: ${place})`,
    m.giant ? 'Mächtiges Großwesen' : m.dungeonBoss ? 'Dungeon-Endboss' : '',
    aff,
    style ? 'Taktik: ' + style : '',
  ].filter(Boolean)
  return parts.join(' · ')
}

function matchMonsters(q) {
  const found = []
  for (const [k, m] of Object.entries(species)) {
    if (!m.name) continue
    const full = fold(m.name)
    const stem = full.length > 6 ? full.slice(0, -1) : full
    const parts = full.split(/[-\s]+/).filter((w) => w.length >= 5)
    const hit =
      q.includes(full) || localizedMatch(q,m.name) ||
      (stem.length >= 5 && q.includes(stem)) ||
      parts.some((w) => q.includes(w) || (w.length >= 6 && q.includes(w.slice(0, -1))))
    if (hit) found.push(k)
  }
  return found
}

// Role-aware bestiary lookup: returns full monster details if this NPC knows the creature,
// or an explicit referral to 2-3 residents who DO know it if this NPC does not.
export function lookupBestiary(text, viewerId) {
  const q = fold(text)
  if (!q || q.length < 3) return []
  const matched = matchMonsters(q)
  const out = []
  for (const mobType of matched.slice(0, 3)) {
    const m = species[mobType]
    if (!viewerId || npcKnowsMonster(viewerId, mobType)) {
      out.push('Bestiarium (aus eigener Erfahrung bekannt): ' + describeMonster(mobType) + '.')
    } else {
      const experts = monsterExperts(mobType, viewerId)
        .slice(0, 3)
        .map((r) => `${r.name} (${r.job} in ${r.city})`)
        .join(', ')
      out.push(
        `Bestiarium (${m.name} – dir NICHT aus eigener Erfahrung bekannt): Du kennst die Stärken und Schwächen von „${m.name}“ nicht selbst. Rate nichts und erfinde keine Werte, sondern verweise den Reisenden freundlich an: ${experts}.`,
      )
    }
  }
  if (!out.length && viewerId && /(bestiarium|welche monster|monster kennst|kreaturen kennst|schwachen kennst|woher weiss|wer kennt)/.test(q)) {
    const known = [...new Set(domainsFor(viewerId).flatMap((d) => bestiaryDomains[d] || []))]
      .map((k) => species[k]?.name)
      .filter(Boolean)
      .slice(0, 8)
    out.push(
      'Dein eigenes Bestiarium-Wissen umfasst vor allem Kreaturen deiner Gegend und deines Fachs (z. B. ' +
        known.join(', ') +
        '). Für Kreaturen aus fernen Regionen verweist du an kundige Bewohner anderer Städte.',
    )
  }
  return out
}

const topics = [
  {
    id: 'controls',
    keys: ['key', 'control', 'camera', 'shortcut', 'mouse', 'taste', 'steuerung', 'bedien', 'beleg', 'hotkey', 'schnelltast', 'ipad', 'touch', 'laufen', 'spring', 'sprint', 'kamera', 'shortcut', 'handbuch', 'hilfe', 'anfang', 'startpfad'],
    text: 'Steuerung & Tasten: Bewegen mit WASD/Pfeilen, Sprint mit Shift, Sprung mit Leertaste, Interagieren/Sammeln/Sprechen mit E. Angriff & Spezialmanöver auf Taste 1 (und 2/3 je nach Belegung). Menüs: I Rucksack, C Handwerk, B Zauberbuch, M Weltkarte, J Auftragsbuch, K Fertigkeiten, H Heim & Boote, F3 Gilden, O Optionen & Spracheingabe. Unter Schnelltasten lassen sich die 8 Felder frei belegen. Auf dem iPad steuert man per Touch-Steuerknüppel und Aktionsknöpfen.',
  },
  {
    id: 'elements',
    keys: ['elemental', 'fire', 'ice', 'wind', 'earth', 'burn', 'element', 'feuer', 'eis', 'frost', 'erde', 'luft', 'brenn', 'blut', 'taumel', 'windstoss', 'resistenz', 'schwache', 'empfindlich', 'schutz'],
    text: 'Vier-Elemente-System (Feuer, Eis, Erde, Luft): Feuerwesen (z. B. Drache, Obsidiankoloss, Glutspinne) sind gegen Feuer geschützt (−20 %), aber empfindlich gegen Eis (+20 %); Eiswesen (z. B. Eiswyvern, Frosttroll, Frostmammut, Erzlich) gegen Eis geschützt und gegen Feuer empfindlich. Erdwesen (Golem, Kristallkoloss, Bär, Moorhydra) haben Luftschutz, nehmen aber gegen wuchtigen Nahkampf/Erde mehr Schaden (+10 %/+20 %); Luftwesen (Harpyie, Mantikor, Astralweber, Fledermaus) haben Erdschutz, nehmen aber gegen Bogen/Armbrust/Luft mehr Schaden (+10 %/+20 %). Statuseffekte im PvE: Feuer kann Brennen auslösen (4 s Schaden über Zeit), Eis verlangsamt, Erde kann Bluten auslösen (4 s Schaden über Zeit) und Luft löst Taumeln/Windstoß aus (verzögert den nächsten Monsterangriff um 0,65 s und gibt 3 s lang +8 Trefferchance). Mit Glut- und Frostrunen erhalten auch Waffen vollen Feuer- oder Eisschaden.',
  },
  {
    id: 'combat',
    keys: ['combat', 'attack', 'counter', 'dodge', 'damage', 'fight', 'kampf', 'kampfen', 'ausweich', 'konter', 'unterbrech', 'telegraph', 'aushol', 'kegel', 'ansturm', 'schockwell', 'schwarm', 'scharme', 'monster', 'angriff', 'taktik', 'schwer', 'schaden', 'flachenzauber', 'einzel'],
    text: 'Taktischer Kampf: Angriffe und Schadenszauber treffen innerhalb einer natürlichen Schadensspanne (±14 %) und können kritisch treffen (5–35 % Krit-Chance, skaliert mit Geschick & Anatomie bzw. Intelligenz & Weisheit sowie Waffen-Güte; ×1,6 Schaden im PvE, ×1,35 im PvP). Mittlere und große Monster kündigen starke Angriffe 1,4–2 s sichtbar an (Aufbäumen/Ducken + rote/blaue/gelbe Kegel, Ansturm-Linien oder Kreise). Wer sauber ausweicht, öffnet ein 3-s-Konterfenster (goldener Ring: +25 % Grundschaden, +35 % Spezial-/Zauberschaden). Normale ausholende Monster lassen sich mit wuchtigen Spezialtechniken (Wuchthieb, Spalter, Brecher, Erdbeben, Fesselpfeil, Eisblüte) oder Frost-/Blitzzaubern unterbrechen (Bosse nicht). Kleine Monster-Schwärme (4–6 Stück) bekämpft man ideal mit Flächenzaubern oder Wirbel/Spalter/Salve; große Einzelwesen wie Frostmammut, Moorhydra, Steppenmantikor, Obsidiankoloss oder Erzlich verlangen Ausweichen und Konter. Achtung bei Dunkelheit: Wer nachts oder im Dungeon ohne Fackel, Laternenlicht oder nahes Lagerfeuer kämpft, verliert 18 % Angriffs-/Zauberkraft, 10 Punkte Trefferchance und erleidet 18 % mehr Schaden.',
  },
  {
    id: 'weapons',
    keys: ['weapon', 'sword', 'shield', 'bow', 'wand', 'arrow', 'waffe', 'schwert', 'klinge', 'schild', 'wuchthieb', 'klingenwall', 'wirbel', 'bogen', 'armbrust', 'axt', 'kolben', 'rapier', 'stab', 'reparier', 'stumpf', 'schmied', 'ausrust', 'anleg'],
    text: 'Waffen & Schild: Waffen legt man im Rucksack (I) an; jede Waffe hat drei Spezialmanöver (freigeschaltet bei Rang 10/25/50). Klinge: Wuchthieb macht einen Ausfallschritt bis 4,6 m auf das Ziel zu; Klingenwall blockt 4 s, löst Verlangsamung sofort auf und halbiert neue Bremsen; Wirbel trifft rundum. Ein Schild zusammen mit einer Nahkampfwaffe schwächt feindliche Geschosse im PvE um 15 % (PvP 4 %). Standardschüsse mit Bogen/Armbrust kosten keine Pfeile, Spezialschüsse je 1 Pfeil. Nach 60 Spezialhieben nutzt sich eine Nahkampfwaffe ab – der Schmied am Marktstand repariert sie.',
  },
  {
    id: 'magic',
    keys: ['magic', 'spell', 'scroll', 'cast', 'heal', 'magie', 'zauber', 'spruch', 'spruche', 'mana', 'alrik', 'schriftrolle', 'zauberbuch', 'zauberleiste', 'heil', 'heilung', 'lebensstrom', 'teamportal', 'laternenlicht', 'sternenfall', 'feuer', 'frost', 'eis', 'blitz', 'reagenz'],
    text: 'Magie & Zauber: Zum Zaubern im Zauberbuch (B) oder Rucksack (I) einen Zauberstab anlegen (Grundstab kostenlos). Die Zauberleiste rechts fasst bis zu 16 Sprüche in drei Bereichen (Kampf, Heilung & Schutz, Rest) und lässt sich außerhalb des Kampfes per Ziehen ordnen. Neue Sprüche lehrt Alrik am Brunnen in Lichtfurt gegen Gold oder gefundene Schriftrollen. Echte Zauber sind im PvE deutlich stärker als der Stab-Grundangriff. Einzelheilung/Schutz (Heilung, Lebensstrom, Mondschutz) wirken auf dich oder ein gewähltes Teammitglied; Chor des Lebens heilt einmalig bis 36 m, Sternenwall schützt bis 36 m. Lichtgebet (früher Quellsegen) folgt dem Heiler. Es schützt und heilt Team und Gilde innerhalb von 14 m sofort und jede Sekunde für 10 s. 120 s Abklingzeit.',
  },
  {
    id: 'crafting',
    keys: ['kampfvorrat', 'vorrat', 'glutsalz', 'sturmsalz', 'frostsalz', 'lebensessenz', 'restock', 'supplies', 'craft', 'smith', 'alchemy', 'inscription', 'handwerk', 'herstell', 'craft', 'schmied', 'alchemie', 'inschriften', 'schreiner', 'schneider', 'feinwerk', 'trank', 'tranke', 'meisterstuck', 'rune', 'runen', 'gravier', 'verzauber', 'glutrune', 'frostrune', 'schutzrune', 'fokusrune'],
    text: 'Handwerk, Meisterstücke & Runen: Öffne das Handwerk mit C (Schmiedekunst, Schreinerei, Alchemie, Inschriftenkunde, Schneiderei, Feinwerk). Unter C → Kampfvorrat auffüllen für 10, 20 oder 30 Minuten planen. Zu Fuß stehen bleiben. Jeder Ansatz dauert 0,6 Sekunden und gibt Übung. Die Zahl am Zauber zählt ganze Anwendungen aus Beutel und Rucksack. Wer ab Handwerksrang 25 Ausrüstung fertigt, signiert sie automatisch als Meisterstück. Sivra in Lichtfurt und Tharion in Goldhain setzen gefundene Runen ein und entnehmen sie gegen Gold und Runenstaub. Öffne im Rucksack die Runenwerkstatt. Ab Inschriftenkunde 25 kostet das Einsetzen weniger Gold. Tharion erklärt die Runen in fünf Schritten. Drei passende angelegte Runen ab Selten bilden ein Runenwort. Im Runenbuch ist ein Wort aktiv. Je eine Rune wirkt auf aktiver Waffe, Brustschutz, Armschienen, Stiefeln und Amulett.',
  },
  {
    id: 'trade',
    keys: ['trade', 'sell', 'merchant', 'buy', 'exchange', 'handel', 'tausch', 'tauschen', 'spielerhandel', 'fluster', 'flustern', 'whisper', 'privat', 'nachricht', 'chat', 'gold geben', 'gegenstand geben'],
    text: 'Spielertausch & Flüstern: Klicke eine Figur in bis zu 6 m Sichtweite an und wähle „Handeln“, um Gold, Rohstoffe, Tränke oder Ausrüstung sicher zu tauschen (beide müssen bestätigen; jede Änderung setzt die Bestätigung zurück; Weltboss-Reliktringe sind seelengebunden). Privat flüstern geht per Klick auf eine Figur oder im Chat mit /w Name Nachricht, /f Name Nachricht und /r Antwort.',
  },
  {
    id: 'guilds',
    keys: ['guild', 'crest', 'vault', 'gilde', 'gilden', 'gildenstein', 'gildentruhe', 'gildenkasse', 'truhe', 'kasse', 'wappen', 'vogt', 'bewerb'],
    text: 'Gilden, Truhe & Kasse: Unter F3 (Team → Gilden) kannst du Gilden durchsuchen, dich bewerben oder eine gründen. Ein Gildenstein mit Wappen kostet 30 Eisenerz, 8 Mondsplitter und 200 Gold und wird im eigenen Haus aufgestellt. Im Gildenhaus gibt es unter F3 → Gilden → Truhe & Kasse eine gemeinsame 40-Fächer-Gildentruhe und Gildenkasse (Einlagern ab Rang 1, Entnehmen ab Rang 2, mit 30-Einträge-Protokoll). Gildenmitglieder können einander nicht angreifen oder bestehlen.',
  },
  {
    id: 'housing',
    keys: ['house', 'build', 'key', 'furniture', 'bed', 'oven', 'haus', 'heim', 'bauen', 'bausatz', 'waldhutte', 'schlussel', 'mobel', 'bett', 'ofen', 'wohn'],
    text: 'Eigenheime & Bauen: Jede Figur darf bis zu zwei Häuser auf ebenem, trockenem Grund außerhalb von Städten/Straßen/Portalen bauen (H → Heim & Tiere). Ein Bausatz kostet 8 Holz und 2 Eisenerz im Handwerk (C). Die Waldhütte erfordert Schreinerei 70, Holzfällen 50, Schmiedekunst 45, 12 Bausätze, 220 Holz, 95 Erz, 900 Gold und 2 Wächterkerne. Häuser lassen sich in drei Größen ausbauen, einrichten, mit bis zu 20 Gästeschlüsseln teilen und reparieren.',
  },
  {
    id: 'boats',
    keys: ['boat', 'sailing', 'sea', 'river', 'swim', 'port', 'sail', 'boot', 'boote', 'schiff', 'segel', 'meer', 'fluss', 'schwimm', 'hafen', 'pier', 'steg', 'fahrplan', 'kutsche', 'reis'],
    text: 'Boote & Reisen: Unter H → Private Boote kannst du bis zu zwei eigene Boote in drei Größen bauen (Segelkahn, Flussjacht, Hochseesegler), Segelfarbe & Muster wählen, Teammitglieder mitnehmen und mit Holz reparieren. Brennende Boote löscht man mit E oder Frostzauber. Auf Booten ist Nahkampf gesperrt; Schwimmer können nur heilen. Kutschen fahren ab Lichtfurt (−11 / −9) und zwischen Städten; Linienschiffe verkehren zwischen Nordlicht, Eisbucht, Dornhafen und Südkap. Reiserunen (ab Inschriftenkunde 25, teuer) erlauben alle 25 Minuten eine Schnellreise aus einer Schutzzone in eine bereits selbst entdeckte Stadt; zum Üben von Inschriftenkunde ab Rang 0 dient Pergament (1 Holz, 1 Sternkraut).',
  },
  {
    id: 'dungeons',
    keys: ['crypt', 'seal', 'depths', 'dungeon', 'zellentor', 'zelle', 'rettungsauftrag', 'dietrich', 'gruft', 'aschengruft', 'eisenschlund', 'smaragdkaverne', 'sternenriss', 'portal', 'instanz', 'siegel', 'kronenschatz', 'bastion', 'nebelfeste', 'nachtschatten', 'aschenzirkel', 'weltboss', 'boss', 'kristallkoloss', 'astralweber', 'drache'],
    text: 'Dungeons, Bastionen & Weltbosse: Vier Dungeons mit Team-Instanzen (Teams landen automatisch zusammen; Teamportal bringt Nachzügler hinein): Aschengruft (0 / 30, Einsteiger, 2 Ebenen), Eisenschlund (−64 / −236, 3 Ebenen), Smaragdkaverne (236 / −30, Endboss Kristallkoloss) und Sternenriss (−480 / −308, Endboss Astralweber). Siegel pro Ebene aktivieren, Fallen meiden, für den Kronenschatz unten braucht man einen Dietrich. Je Ebene gibt es acht Zellen. E am Tor kostet einen Dietrich für die Gruppe. Hinter dem Tor warten Schätze, Gegner oder Gefangene. Rettungsauftrag am Aushang im Vorraum oder beim Gefangenen annehmen und in der Zelle abschließen. Feindliche Bastionen: Nebelfeste (−400 / −160), Nachtschatten (−430 / 220), Aschenzirkel (−240 / 160). Weltbosse sind allein oder im Team bekämpfbar und wechseln bei 65 % und 30 % Leben in angekündigte 2-Wellen-Phasen.',
  },
  {
    id: 'gathering',
    keys: ['gather', 'wood', 'tree', 'forest', 'ore', 'stone', 'climb', 'jump', 'fishing', 'sammel', 'holz', 'baum', 'wald', 'walder', 'erz', 'stein', 'berg', 'berge', 'hugel', 'kraut', 'krauter', 'blume', 'blumen', 'wiese', 'wiesen', 'pfluck', 'angel', 'fisch', 'koch', 'kochen', 'essen', 'zahm', 'tier', 'pferd', 'reit', 'begleiter'],
    text: 'Sammeln, Wälder, Berge, Wiesen & Zähmen: Bäume stehen vor allem dicht in den benannten Wäldern (z. B. Königsforst, Bernsteinwald, Nebeltannen, Farnhain, Frostforst, Eisbirkenhain, Mooswald, Abendwald, Dornenholz, Nordforst); Erz findest du vermehrt an Bergen, Graten und Hügeln (z. B. Weißgrat, Kupferkamm, Hirschrücken, Zinnen der Nacht, Rabenklamm, Sichelberge, Roter Wall, Westkamm, Nordmauer); Blumen und Kräuter blühen reichlich auf den benannten Wiesen (z. B. Sonnenwiese, Sternenanger, Honigmatte, Lindenanger, Kleeaue, Glutwiese, Schleierwiese, Tauwiese, Eisblütenmatte, Silberwiese, Dünenwiese, Rosenstrand). Einzelne Bäume, Steine und Blumen wachsen auch dazwischen. Außerhalb des Kampfes wechselt die Aktionstaste automatisch zum passenden Werkzeug. Kräuter erst prüfen, dann pflücken (ab Kräuterkunde 80 immer sicher). Am Ufer mit der integrierten Angel auswerfen und beim Biss einholen. Schwäche aggressive Tiere vor dem Zähmen. Gib dem Tier sein Lieblingsfutter und bleib fünf Sekunden in Sichtweite bis 4 m. Ein abgeschlossener Versuch gibt 20 Punkte (2 beim selben Tier innerhalb einer Minute), auch wenn er scheitert. Auf Reittiere steigst du unter H → Heim & Tiere.',
  },
  {
    id: 'voice',
    keys: ['voice', 'speech', 'microphone', 'speak', 'stimme', 'sprach', 'mikro', 'diktier', 'zuruf', 'stt', 'tts', 'ansprech', 'ki'],
    text: 'Spracheingabe & Gespräche: Unter O → Spracheingabe lässt sich Freihand-Spracheingabe (Mac, PC, iPad) samt Pegelbalken und Sprachschwelle aktivieren; das Mikrofonsymbol am Chat schaltet stumm. Du kannst Zauber auf Zuruf wirken, „Schlafen“/„Rasten“/„Abmelden“ sagen, Bewohner im Umkreis von 6 m beim Namen ansprechen („Hallo Tilda“) und mit KI-Abenteurern in 12 m Sichtweite (oder per @Name) frei sprechen.',
  },
  {
    id: 'rules',
    keys: ['guard', 'jail', 'theft', 'steal', 'prison', 'reputation', 'duel', 'karma', 'ruf', 'wache', 'haft', 'knast', 'pvp', 'duell', 'tod', 'sterb', 'beutel', 'rast', 'schlaf', 'lagerfeuer', 'auslogg', 'abmeld', 'konto', 'passwort', 'wiederherstell', 'code', 'team', 'gruppe', 'dieb', 'diebeskunst', 'stehl', 'taschenspieler'],
    text: 'Karma, Diebeskunst, Rast, Tod & Konto: Bei negativem Karma verfolgen Stadtwachen Geächtete (3 Min. Haft oder 60 Gold). PvP und echter Diebstahl gelten nur außerhalb von Städten; Diebeskunst lässt sich aber jederzeit und ohne Karma- oder Kopfgeldverlust mit Taschenspielertricks üben (unter K → Fertigkeiten, im Skills-Menü oder per Sprache). Beim Tod Gepäck zehn Minuten frei zugänglich zurücklassen oder behalten. Nach fünf aktiven Stunden Anfängerschutz kostet das Behalten 2 % des mitgeführten Goldes über 250, abgerundet bis höchstens 150 Gold, und 20 aktive Minuten lang 25 % weniger Übungspunkte. Während der Erholung wird nur die Zeit erneuert. Alle Ränge bleiben erhalten. Nach 40 aktiven Stunden Pause auf Rang 25–99 halbe Punkte für die ersten fünf Übungen, höchstens fünf aktive Minuten ab dem ersten Einsatz. Nur der stärkere Abzug gilt. Sicher rasten & abmelden geht in Städten oder draußen am Lagerfeuer (2 Holz, bis 3 m) nach 12 s ohne Kampf. Teams (bis 5 Spieler) lädt man bis 18 m ein. In der Figurenauswahl unter Kontoschutz gibt es einen einmaligen Wiederherstellungscode (EW-…) zum Passwort-Zurücksetzen ohne E-Mail.',
  },
  {
    id: 'world',
    keys: ['world', 'map', 'travel', 'mountain', 'route', 'welt', 'karte', 'rand', 'gebirge', 'berge', 'grenze', 'hauptgeschichte', 'glocke', 'konig', 'aldren', 'schloss', 'stadt', 'stadte', 'ort', 'orte'],
    text: 'Welt & Hauptgeschichte: Eichenwacht wird im Osten und Süden vom offenen Meer und im Westen und Norden von einem unpassierbaren Hochgebirge eingerahmt. Die sieben Orte sind Lichtfurt, Frostwacht, Dornhafen, Goldhain, Falkenfels, Weidenbrück und Hochquell. Die Hauptgeschichte „Die achte Glocke“ beginnt bei König Aldren in Schloss Abendrot nordwestlich von Goldhain (−140 / 194); das Auftragsbuch (J) zeigt immer den aktuellen Schritt.',
  },
]

function localizedMatch(q,name) {
  return ['en','fr','es'].some(lang=>q.includes(fold(translate(name,lang))))
}
const topicsByTerm = {
  runes:'rune',runas:'rune',runa:'rune',hechizos:'magie',hechizo:'magie',sorts:'magie',sort:'magie',
  magie:'magie',magia:'magie',habilidades:'skills',competences:'skills',equipo:'team',equipe:'team',
  groupe:'team',grupo:'team',combate:'combat',combattre:'combat',soigner:'heal',curar:'heal',
  carte:'map',mapa:'map',ciudad:'stadt',ville:'stadt',auberge:'inn',taverne:'inn',taberna:'inn',
  cheval:'horse',caballo:'horse',peche:'fish',pescar:'fish',morir:'death',mort:'death',
  donjon:'dungeon',mazmorra:'dungeon',fabricar:'craft',artisanat:'craft',maison:'house',casa:'house',
  oro:'gold',coffre:'chest',cofre:'chest',quetes:'quest',missions:'quest',misiones:'quest',
}
function specificFacts(q, viewerId) {
  const out = lookupBestiary(q, viewerId)
  for (const s of Object.values(spells)) {
    if (q.includes(fold(s.name)) || localizedMatch(q,s.name)) {
      out.push(
        `Zauber ${s.name}: ${s.mana} Mana, ab Magie ${s.level || 0}${s.range ? ', Reichweite ' + s.range + ' m' : ''}${s.fee ? ', Lerngebühr ' + s.fee + ' Gold bei Alrik' : s.source ? ', Schriftrolle aus ' + s.source : ''}. ${s.desc || ''}`.trim(),
      )
    }
  }
  for (const [mode, list] of Object.entries(techniques)) {
    for (let i = 0; i < list.length; i++) {
      const t = list[i]
      if (q.includes(fold(t.name)) || localizedMatch(q,t.name)) {
        out.push(
          `Technik ${t.name} (${weapons[mode].name}, ab Rang ${thresholds[i]}): ${t.sp} ${mode === 'magic' ? 'Mana' : 'Ausdauer'}, Abklingzeit ${t.seconds} s, Reichweite ${techniqueRange(mode, t)} m – ${effectText[t.effect]}.`,
        )
      }
    }
  }
  for (const w of words) {
    if (q.includes(fold(w.name)) || q.includes(fold(w.en)) || localizedMatch(q,w.name))
      out.push(w.name + ' · ' + w.kinds.map(k=>runeKinds[k].name).join(' + ') + ' · ab Selten · ' + wordDetail(w,2))
  }
  for (const r of Object.values(runeItems)) {
    if (r.tier !== 4) continue
    if (q.includes(fold(r.name)) || localizedMatch(q,r.name)) {
      out.push(`Rune ${r.name}: ${sockets[r.slot]} · Legendär · ${r.effect}`)
    }
  }
  return out.slice(0, 4)
}

// Return concise, relevant handbook & game-rule facts for a player's spoken/typed question.
// When viewerId is passed (an NPC or AI adventurer ID), bestiary answers are filtered to what
// that character actually knows and refer the player to knowledgeable residents otherwise.
export function lookupHandbook(text, limit = 3, viewerId = '') {
  const q = fold(text)
  if (!q || q.length < 3) return undefined
  const hits = specificFacts(q, viewerId)
  const terms = q+' '+q.split(' ').map(word=>Object.hasOwn(topicsByTerm,word)?topicsByTerm[word]:'').join(' ')
  const scored = []
  for (const t of topics) {
    let score = 0
    for (const k of t.keys) if (terms.includes(k)) score++
    if (score > 0) scored.push({ score, text: t.text })
  }
  scored.sort((a, b) => b.score - a.score)
  for (const item of scored) {
    if (hits.length >= limit) break
    hits.push(item.text)
  }
  return hits.length ? hits : undefined
}
