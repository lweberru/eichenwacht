import { socketLink } from './runeDesk.js'
import { comparison } from './comparison.js'
import { wordClue, runeItems, runeNames, sockets } from './runeLore.js'
import { language, t } from './i18n.js'
import { art } from './itemArt.js'
import { potionText } from './vitalText.js'
import { pin } from './shortcuts.js'
import { herbs, elixirs } from './arcana.js'
import {
  gear,
  usable,
  requirements,
  statText,
  places,
  bonusText,
  equipped,
  armament,
  qualities,
} from './equipment.js'
import { costText, wears, thresholdWear, weaponKey, damageRange, critChance } from './combat.js'
import { runes, runeFits, ENCHANT_SKILL } from './enchanting.js'
import { weapons, decimal, skillValue } from './progression.js'
import { catalog, manuals } from './martialEconomy.js'
import { arts, availableSupply, martialItems } from './martial.js'
import { names, travelSpeed } from './world.js'
import { animalPortrait } from './companions.js'
import { hasSteed, mounts, rideables, ridingLimit } from './mounts.js'
import { regions } from './bestiary.js'
import { burning } from './exploration.js'

export function gearName(item) {
  const v = gear[item]
  if (!v) return runeNames[item] || martialItems[item] || names[item]
  return '<b style="color:' + qualities[v.tier].color + '">' + v.name + '</b>'
}
export function properties(v) {
  return [
    qualities[v.tier].name,
    places[v.place],
    statText(v),
    requirements(v),
    v.set && v.set.name + ' · ' + v.set.ids.length + ' Teile für ' + bonusText(v.set.stat, v.set.value),
  ]
    .filter(Boolean)
    .join(' · ')
}
export function duration(p, now) {
  const left = Math.ceil((burning(p, now) ? p.litUntil - now : p.torchLeft || 0) / 1000)
  return Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0')
}
const sections = ['Alle', 'Neu', 'Waffen', 'Schutz', 'Vorräte', 'Kräuter', 'Rohstoffe', 'Rollen', 'Sonstiges']
const trialSections = [...sections.slice(0, -1), 'Kampfmittel', 'Lehrbücher', 'Runen', 'Sonstiges']
function section(k) {
  if (runeItems[k]) return 'Runen'
  if (k === 'leather') return 'Rohstoffe'
  if (manuals[k]) return 'Lehrbücher'
  if (Object.hasOwn(martialItems, k)) return 'Kampfmittel'
  if (gear[k]) return gear[k].damage ? 'Waffen' : 'Schutz'
  if (k.startsWith('scroll_')) return 'Rollen'
  if (herbs[k]) return 'Kräuter'
  if (elixirs[k] || ['grain', 'meat', 'loaf', 'roast', 'bread', 'potion', 'bandage', 'fish'].includes(k))
    return 'Vorräte'
  if (['wood', 'ore', 'resin', 'shard', 'core', 'ruby', 'dew'].includes(k)) return 'Rohstoffe'
  return 'Sonstiges'
}
const fold = (text) =>
  text
    .toLowerCase()
    .replaceAll('ß', 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
const active = (p, k) => gear[k] && equipped(p, gear[k].slot)?.id === k
export function contents(p, now, { group = 'Alle', search = '', sort = 'Gruppe' } = {}, tags = {}) {
  const { names } = catalog(p.arts)
  const words = fold(search).trim().split(/\s+/)
  const keys = Object.keys(p.bag).filter((k) => names[k] && p.bag[k] > 0)
  if ((p.torchLeft || burning(p, now)) && !keys.includes('torch')) keys.push('torch')
  const result = keys.filter((k) => {
    if (group === 'Neu' ? !p.newLoot?.[k] : group !== 'Alle' && section(k) !== group && !(group === 'Runen' && gear[k]?.stone)) return false
    const text = fold(
      [
        names[k],
        section(k),
        tags[k],
        runeItems[gear[k]?.stone || k]?.effect,
        elixirs[k]?.desc,
        gear[k] && properties(gear[k]),
        gear[k] && weapons[gear[k].slot]?.name,
      ].map(value=> language()!=='de' && value ? value + ' ' + t(value) : value).join(' '),
    )
    return words.every((w) => text.includes(w))
  })
  const tier = (k) => gear[k]?.tier ?? runeItems[k]?.tier ?? -1
  const byTier = (a, b) => tier(b) - tier(a)
  return result.sort((a, b) => {
    if (group === 'Neu' && sort === 'Gruppe')
      return p.newLoot[b].rev - p.newLoot[a].rev
    const delta =
      sort === 'Menge'
        ? (p.bag[b] || 0) - (p.bag[a] || 0)
        : sort === 'Seltenheit'
          ? byTier(a, b)
          : sort === 'Name'
            ? 0
            : trialSections.indexOf(section(a)) - trialSections.indexOf(section(b)) || byTier(a, b)
    return delta || t(names[a]).localeCompare(t(names[b]), language())
  })
}
function dragBinding(k) {
  return runeItems[k] || Object.hasOwn(martialItems, k) ? '' : ' data-drag="' + (k === 'potion' ? 'act8' : k) + '"'
}
function description(p, now, k, { button, tags }) {
  if (!k) return '<div class="pack-empty">Andere Kategorie wählen oder Suche löschen.</div>'
  const v = gear[k]
  const maker = v && p.makers?.[k] ? ' · Meisterstück von ' + p.makers[k] : ''
  const activeRune = v && p.enchants?.[k] && runes[p.enchants[k]]
  const runeTag = activeRune ? ' · ✦ ' + activeRune.name : ''
  const fittingRunes = v ? Object.values(runes).filter((r) => runeFits(k, r.id)) : []
  const enchantBox =
    v && !p.runeVersion && fittingRunes.length
      ? '<details class="enchant-box"><summary>Rune gravieren' +
        (activeRune ? ' (' + activeRune.name + ')' : '') +
        '</summary>' +
        fittingRunes
          .map(
            (r) =>
              '<div class="row"><div><strong>' +
              r.name +
              '</strong><small>' +
              r.desc +
              ' · ' +
              Object.entries(r.cost)
                .map(([ik, n]) => n + ' × ' + (names[ik] || ik))
                .join(', ') +
              '</small></div><button data-op="enchant" data-item="' +
              k +
              '" data-rune="' +
              r.id +
              '">Gravieren</button></div>',
          )
          .join('') +
        '<small>Benötigt Inschriftenkunde ' +
        ENCHANT_SKILL +
        ' oder Alchemie ' +
        ENCHANT_SKILL +
        '.</small></details>'
      : ''
  let detail = v
    ? properties(v) +
      (v.damage && wears(v.slot)
        ? ' · Schärfe ' + (thresholdWear - (p.wear?.[k] || 0)) + '/' + thresholdWear
        : '') +
      runeTag +
      maker +
      enchantBox
    : k === 'torch'
      ? (burning(p, now) ? 'Brennt' : p.torchLeft ? 'Restzeit' : '6 Minuten je Fackel') +
        ' <span id="fuel">' +
        duration(p, now) +
        '</span>'
      : elixirs[k] || k === 'potion'
        ? potionText(p, k)
        : k.startsWith('scroll_')
          ? 'Bei Alrik in Lichtfurt lernen'
          : tags[k] || herbs[k]?.[2] || (k === 'gold' ? 'Zahlungsmittel' : 'Rohstoff')
  let use = v
    ? active(p, k)
      ? '<b class="sys">Angelegt</b>'
      : button(usable(p, v) ? 'Anlegen' : 'Gesperrt', 'equip', k, !usable(p, v))
    : k === 'torch'
      ? button(burning(p, now) ? 'Löschen' : 'Anzünden', 'torch')
      : elixirs[k]
        ? button('Trinken', 'drink', k, p[k] > now)
        : k === 'bandage'
          ? button('Verbinden', 'bandage')
          : k === 'potion'
            ? '<button data-act="8">Trinken</button>'
            : ['bread', 'roast', 'loaf'].includes(k)
              ? button('Essen', 'eat', k)
              : k.startsWith('scroll_')
                ? '<button data-go="magic">Zauberbuch</button>'
                : k === 'rune'
                  ? '<button data-go="map">Karte</button>'
                  : k === 'chest'
                    ? '<button data-go="home" data-section="house">Hausbau</button>'
                    : '<button data-use="' + k + '">Verwendung</button>'
  if (p.runeVersion && k.startsWith('scroll_')) detail += '<br>' + t(wordClue(k).de)
  if (v?.stone) {
    detail += ' · ' + runeItems[v.stone].effect + (p.runeMakers?.[k] ? ' · ✦ ' + p.runeMakers[k] : '')
  }
  use += socketLink(p,k)
  const id = manuals[k]
  const lesson = arts[id]
  if (runeItems[k]) {
    const r = runeItems[k]
    detail = sockets[r.slot] + ' · ' + r.effect
    use = '<button data-go="runeForge" data-stone="' + k + '">Runenwerkstatt</button>'
  } else if (lesson) {
    const studied = p.arts?.includes(id)
    const school = lesson.group === 'melee' ? 'Kriegerbuch' : 'Jägerbuch'
    detail = school + ' · Rang ' + lesson.rank + ' · ' + lesson.description
    use = button(studied ? 'Erlernt' : school, 'readArt', id, studied)
  } else if (k === 'leather') detail = 'Für Lederwickel und Jagdschnüre. Von Wildtieren oder vom Markt.'
  else if (Object.hasOwn(martialItems, k)) detail = 'Kampfmittel · Für deine erlernten Fähigkeiten'
  return (
    '<div class="pack-detail"' + dragBinding(k) + '>' +
    art(k, p.enchants?.[k]) +
    '<div><strong>' +
    gearName(k) +
    ' × ' +
    (p.bag[k] || 0) +
    '</strong><small>' +
    detail +
    '</small>' + (v && p.equipment?.[v.place]!==k ? comparison(p,v,now) : '') +
    '</div><div class="pack-ops">' +
    use +
    '<button data-look="' + k + '">3D</button>' +
    (v ? '<button data-inspect="' + k + '">Details</button>' : '') +
    (runeItems[k] || Object.hasOwn(martialItems, k) ? '' : pin(p, k)) +
    '</div></div>'
  )
}
export function fillPack(main, p, now, filters, ui, reset = false) {
  const { names } = catalog(p.arts)
  const grid = main.querySelector('.pack-grid')
  const items = contents(p, now, filters, ui.tags)
  const fresh = filters.group === 'Neu'
  const firstSort = main.querySelector('#pack-sort option')
  if (firstSort) firstSort.textContent = fresh ? 'Neueste zuerst' : 'Gruppe'
  // Reading removes a card from this filter. Keep its details and actions
  // open until the user chooses another item, changes filter or uses it up.
  if (!items.includes(filters.selected) && !(fresh && p.bag[filters.selected] > 0))
    filters.selected = fresh ? undefined : items[0]
  main.querySelector('#pack-number').textContent = items.length + ' Treffer'
  const top = reset ? 0 : grid.scrollTop
  grid.innerHTML =
    items
      .map((k) => {
        const v = gear[k] || runeItems[k],
          color = v ? qualities[v.tier].color : '#806744'
        const count = p.bag[k] || 0
        return (
          '<button data-pack="' +
          k +
          '"' + dragBinding(k) +
          ' aria-pressed="' +
          (k === filters.selected) +
          '" title="' +
          names[k] +
          ' · ' +
          count +
          '" style="--quality:' +
          color +
          '">' +
          art(k, p.enchants?.[k]) +
          (p.newLoot?.[k] ? '<em class="loot-new"><span>Neu</span> +' + p.newLoot[k].added + '</em>' : '') +
          (active(p, k) ? '<b>✓</b>' : '') +
          (count > 1 ? '<i>' + count + '</i>' : '') +
          '<span>' +
          names[k] +
          '</span></button>'
        )
      })
      .join('') || (fresh && !p.newLoot
        ? '<span>Keine ungesehene Beute</span>' : '<span>Keine passenden Gegenstände</span>')
  grid.scrollTop = top
  const preview = main.querySelector('#pack-preview')
  preview.hidden = fresh && !filters.selected && !items.length
  preview.innerHTML = fresh && !filters.selected
    ? '<div class="pack-empty">Tippe einen Fund an, um ihn anzusehen und als gesehen zu markieren.</div>'
    : description(p, now, filters.selected, ui)
  for (const btn of main.querySelectorAll('[data-group]'))
    btn.setAttribute('aria-pressed', btn.dataset.group === filters.group)
}
export function inventory(p, now, filters) {
  const set = armament(p, now)
  const mode = p.weapon
  const usage = p.freeCombat
    ? 'Test · Ohne Materialverbrauch im Kampf'
    : wears(mode)
      ? 'Schärfe ' +
        (thresholdWear - (p.wear?.[weaponKey(p)] || 0)) +
        '/' +
        thresholdWear +
        ' · Reparatur beim Schmied'
      : mode === 'magic'
        ? 'Spezialangriff · 1 Sternkraut (' + (p.bag.herb || 0) + ' im Gepäck)'
        : weapons[mode].group === 'ranged'
          ? 'Spezialschuss · 1 Pfeil (' +
            availableSupply(p, 'arrow') +
            ' im Gepäck). Im PvP bremst dich das Schießen kurz. Für volle Wirkung vor dem Schuss 0,25 s stillstehen.'
          : 'Ringen braucht nur Ausdauer'
  const range = damageRange(set.damage)
  const critPct = Math.round(critChance(p, mode) * 100)
  const reserve = Object.entries(p.artSupplies || {}).filter(([, n]) => n > 0)
  return (
    '<div class="pack-top"><strong>' +
    (set.weapon ? gearName(set.weapon.id) : set.name) +
    '</strong><span>' +
    range.min +
    '–' +
    range.max +
    ' Schaden · ' +
    critPct +
    ' % Krit · ' +
    set.guard +
    ' Schutz</span><b>' +
    art('gold') +
    (p.bag.gold || 0) +
    '</b></div>' +
    '<div class="pack-links"><button class="equip-link" data-go="armory">Charakter &amp; Ausrüstung ›</button><button data-loot-guide="true">Beutechancen ›</button></div>' +
    (p.arts ? '<button data-go="runeForge">Runenwerkstatt · ' + (p.runeDust || 0) + ' Runenstaub</button>' : '') +
    (p.bossMarks != null
      ? '<small>Bossmarken · ' + p.bossMarks + ' · Taron vor Schloss Abendrot in Goldhain</small>'
      : '') +
    (reserve.length
      ? '<details class="ui-fold"><summary>Kampfvorrat · an diese Figur gebunden</summary><p>' +
        reserve.map(([k, n]) => catalog(true).names[k] + ' × ' + n).join(' · ') +
        '</p><small>Wird zuerst verbraucht. Verkaufen oder weitergeben kannst du nur den Inhalt des Rucksacks.</small></details>'
      : '') +
    '<div class="pack-filter"><input type="search" id="pack-search" placeholder="Gegenstand oder Wirkung suchen" aria-label="Rucksack durchsuchen" autocomplete="off"><select id="pack-sort" aria-label="Sortierung">' +
    ['Gruppe', 'Name', 'Menge', 'Seltenheit']
      .map((k) => '<option value="' + k + '" ' + (filters.sort === k ? 'selected' : '') + '>' + k + '</option>')
      .join('') +
    '</select><span id="pack-number"></span></div>' +
    '<div class="pack-tabs">' +
    (p.arts ? trialSections : sections).map((k) => '<button data-group="' + k + '">' +
      (k === 'Neu' ? '<span>Neu</span> <b>' + Object.keys(p.newLoot || {}).length + '</b>' : k) +
      '</button>').join('') +
    '</div>' +
    '<div class="pack-grid" data-scroll></div><div id="pack-preview"></div>' +
    '<div class="pack-foot"><span>Symbole auf die Leiste ziehen</span><button data-go="shortcuts">Belegung</button><button data-go="craft">Handwerk</button><button data-go="wardrobe">Kleidung</button></div>' +
    '<details><summary>Ausrüstung · ' +
    weapons[mode].range +
    ' m · ' +
    (set.delay / 1000).toFixed(2).replace('.', ',') +
    ' s je Angriff</summary><p>' +
    [set.armor?.name || 'Ohne Rüstung', set.shield?.name || 'Ohne Schild'].join(' · ') +
    '<br>Standard · ' +
    costText(mode, undefined, p.freeCombat, p) +
    '<br>' +
    usage +
    '</p>' +
    qualities.map((q) => '<b style="color:' + q.color + '">' + q.name + '</b>').join(' · ') +
    '<p>Wähle ein Stück im Raster und tippe auf Details für den Vergleich. In der Charakteransicht bereitest du drei Waffen vor. Du ziehst sie über die untere Leiste. Beim Tod behältst du Werkzeuge und eine einfache Klinge. Die Bergung schützt dein Gepäck. Das Todesfenster zeigt die Gebühr und die Erholungszeit.</p></details>'
  )
}
export function stables(p, button) {
  const stable = hasSteed(p,'skywing') ? rideables : mounts
  let html =
    '<h3>Reittiere · ' +
    (p.steeds.length + Number(!!p.dragonLoan && !p.steeds.includes('skywing'))) +
    ' / ' + Object.keys(stable).length + '</h3><p>Tierzähmung ' +
    decimal(skillValue(p, 'tame')) +
    ' · Reiten ' +
    decimal(skillValue(p, 'ride')) +
    '<span class="key-hint"> · V zum Auf- und Absteigen</span>. Pferde haben eigene Plätze. Du brauchst kein Haus.</p>'
  for (const [k, v] of Object.entries(stable)) {
    const owned = hasSteed(p,k),
      limit = ridingLimit(p, v)
    const speed = travelSpeed({ ...p, slow: 0, mount: k }, false, false, 0)
    html +=
      '<div class="row">' + animalPortrait(k) + '<div><strong>' +
      v.name +
      '</strong> · ' +
      speed.toFixed(1).replace('.', ',') +
      ' m/s<small>' +
      (k === 'skywing' && p.dragonLoan ? t('Leihgabe bis Mitternacht') + ' · ' + t({world:'Weltrang', arena:'Arena', both:'Weltrang und Arena'}[p.dragonLoan]) + '<br>' : '') +
      (k === 'skywing' ? t('Belohnung · Flug 17 m/s · Start nur außerhalb des Kampfes') + '<br>' : '') +
      (v.sprint ? '−' + Math.round(100 * (1 - v.sprint)) + ' % ' + t('Ausdauer beim Sprinten') + '<br>' : '') +
      (owned
        ? limit
          ? limit + ' benötigt'
          : p.mount === k
            ? 'Im Sattel'
            : 'Im Stall'
        : regions[v.habitat] +
          ' · ' +
          v.amount +
          ' × ' +
          names[v.food] +
          '<br>Zähmen ' +
          v.need +
          ' · Reiten ' +
          v.ride) +
      '</small></div>' +
      (owned
        ? button(
            p.mount === k ? 'Absteigen' : 'Aufsteigen',
            'ride',
            k,
            !!limit || (!!p.mount && p.mount !== k),
          )
        : '') +
      '</div>'
  }
  return (
    html +
    '<p>Finde Pferde mit Fährtenlesen und zähme sie über Aktionen oder die große Aktionstaste. Je 60 m im Sattel übst du Reiten. Nutze die Pferdetaste zum Auf- und Absteigen. Zum Sammeln und Wechseln des Pferdes musst du absteigen. An Flüssen und beim Betreten eines Dungeons steigst du ab.</p>' +
    button('Spuren suchen', 'skill', 'track')
  )
}
