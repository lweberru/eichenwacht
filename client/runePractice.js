import {
  runeStations,
  runeKinds,
  runeItems,
  stoneId,
  grades,
  gradeEN,
  sockets,
  socketEN,
  words,
  wordDetail,
} from './runeLore.js'
import { runeWords } from './runeWords.js'
import { dist } from './world.js'
import { art } from './itemArt.js'
import { language } from './i18n.js'

export const practiceNear = (p) =>
  !p.room && !p.instance && !p.boat && !p.trip && runeStations.find((o) => dist(o, p) <= 2.45)

const metrics = {
  hit: ['Treffer', 'Hit'],
  physical: ['Erlitten · Nahkampf', 'Melee taken'],
  magic: ['Erlitten · Magie', 'Magic taken'],
  heal: ['Heilung', 'Healing'],
  steal: ['Lebensentzug', 'Life steal'],
  burn: ['Brand · 4 s', 'Burn · 4 s'],
  spread: ['Brand am zweiten Ziel', 'Burn on second target'],
  frost: ['Frost · s', 'Frost · s'],
  field: ['Eisfeld · s', 'Ice field · s'],
  extra: ['Fünfte Technik · Bonus', 'Fifth technique bonus'],
  chain: ['Schaden am zweiten Ziel', 'Second target damage'],
  follow: ['Folgetreffer · Bonus', 'Follow-up bonus'],
  energy: ['Ausdauer gewonnen', 'Stamina gained'],
  team: ['Ausdauer für Verbündete', 'Ally stamina'],
  hope: ['Schild für Verbündete', 'Ally shield'],
  refund: ['Mana zurück', 'Mana restored'],
  bound: ['Restdauer der Fessel · s', 'Root remaining · s'],
  reflect: ['Zurückgeworfen', 'Reflected'],
  shield: ['Schild', 'Shield'],
  recovery: ['Nachheilung', 'Recovery'],
  hp: ['Max. Leben', 'Max health'],
  sp: ['Max. Ausdauer', 'Max stamina'],
  mp: ['Max. Mana', 'Max mana'],
  crit: ['Kritische Treffer · %', 'Critical chance · %'],
  regen: ['Leben pro Sekunde', 'Health per second'],
  mana: ['Zauberkosten', 'Spell cost'],
  cost: ['Kunst · Ausdauerkosten', 'Art stamina cost'],
  cooldown: ['Abklingzeit · s', 'Cooldown · s'],
  sprint: ['Sprintkosten', 'Sprint cost'],
  speed: ['Tempo außer Kampf · %', 'Travel speed · %'],
  vision: ['Sichtweite der Monster · %', 'Monster vision · %'],
  buff: ['Teambonus · s', 'Team buff · s'],
  slow: ['Verlangsamt · s', 'Slowed · s'],
}
function scores(rows, en) {
  const values = new Map(rows.map(([key, a, b]) => [key, [a, b]]))
  const fmt = (n) => n.toLocaleString(en ? 'en' : 'de')
  return (
    '<table aria-live="polite"><thead><tr><th>' +
    (en ? 'Trial' : 'Probe') +
    '</th><th>' +
    (en ? 'Without' : 'Ohne') +
    '</th><th>' +
    (en ? 'With runes' : 'Mit Runen') +
    '</th></tr></thead><tbody>' +
    Object.entries(metrics)
      .filter(([key]) => values.has(key))
      .map(([key, title]) => {
        const [a, b] = values.get(key)
        return (
          '<tr><td>' +
          title[+en] +
          '</td><td>' +
          fmt(a) +
          '</td><td>' +
          (a === b ? fmt(b) : '<strong>' + fmt(b) + '</strong>') +
          '</td></tr>'
        )
      })
      .join('') +
    '</tbody></table>'
  )
}

export function practicePanel() {
  let loadout,
    slot,
    tier,
    tab,
    report,
    pending,
    sequence = 0,
    lastHit = 0
  function reset() {
    loadout = report = pending = undefined
    lastHit = 0
  }
  function preset(w) {
    tier = Math.max(2, tier)
    loadout = { runeTrial: {}, trialWord: w.id }
    for (const kind of w.kinds) loadout.runeTrial[runeKinds[kind].slot] = stoneId(kind, tier)
    slot = runeKinds[w.kinds[0]].slot
  }
  function open(id) {
    reset()
    tab = 'words'
    tier = 2
    preset(words.find((w) => w.id === id) || words.find((w) => w.id === 'winter'))
  }
  function click(op, item, send) {
    const stones = loadout.runeTrial
    if (op === 'forgeHome') return reset()
    if (op === 'echoTab') {
      tab = item
      return
    }
    if (op === 'echoSlot') {
      slot = +item
      tab = 'stones'
      return
    }
    if (op === 'echoHit') {
      if (!Object.keys(stones).length || Date.now() - lastHit < 300) return
      lastHit = Date.now()
      pending = ++sequence
      send({
        op: 'forge',
        action: 'practice',
        requestId: pending,
        stones: Object.values(stones),
        word: runeWords(loadout).active?.id,
      })
      return
    }
    pending = report = undefined
    if (op === 'echoPreset') preset(words.find((w) => w.id === item))
    if (op === 'echoChoose') loadout.trialWord = item
    if (op === 'echoClear') {
      loadout = { runeTrial: {} }
      tab = 'stones'
    }
    if (op === 'echoTier') {
      tier = +item
      for (const [k, id] of Object.entries(stones)) {
        const r = runeItems[id]
        if (!r.boss) stones[k] = stoneId(r.kind, tier)
      }
    }
    if (op === 'echoStone') {
      const r = runeItems[item]
      slot = r.slot
      if (stones[slot] === item) delete stones[slot]
      else {
        if (r.boss) for (const [k, id] of Object.entries(stones)) if (runeItems[id].boss) delete stones[k]
        stones[slot] = item
      }
    }
  }
  function result(data) {
    if (!loadout || pending === undefined || data.requestId !== pending) return false
    pending = undefined
    report = data.rows
    return true
  }
  function render(button) {
    const en = language() === 'en'
    const text = (de, eng) => (en ? eng : de)
    const name = (o) => text(o.name, o.en)
    const slots = text(sockets, socketEN),
      levels = text(grades, gradeEN)
    const { ids, active, ready } = runeWords(loadout)
    const selected = ids.filter(Boolean).map((id) => runeItems[id])
    const stoneButton = (r) => button('echoStone', r.id, art(r.id) + name(r), false, ids.includes(r.id))
    let html =
      '<div class="rune-shop rune-echo"><div class="echo-head"><canvas width="180" height="224" ' +
      (report && Date.now() - lastHit < 1000 ? 'data-struck' : '') +
      '></canvas><div><h3>' +
      text('Magische Übungspuppe', 'Magic training dummy') +
      '</h3><small>' +
      text(
        'Kostenlos mit Leihsteinen. Ausrüstung und Fortschritt bleiben unverändert.',
        'Free practice with borrowed runes. Your gear and progress stay unchanged.',
      ) +
      '</small></div></div>'
    html +=
      '<div class="echo-slots">' +
      slots
        .map((label, i) =>
          button(
            'echoSlot',
            i,
            (ids[i] ? art(ids[i]) : '＋') + '<small>' + label + '</small>',
            false,
            tab === 'stones' && i === slot,
          ),
        )
        .join('') +
      '</div>'
    if (active)
      html +=
        '<p><strong>✦ ' +
        name(active) +
        ' · ' +
        levels[active.tier] +
        '</strong><br>' +
        wordDetail(active, active.tier, en) +
        '</p>'
    else if (selected.length)
      html +=
        '<small>' +
        text(
          'Runenwörter benötigen drei passende Runen ab Selten.',
          'Rune words need three matching runes of Rare grade or better.',
        ) +
        '</small>'
    if (ready.length > 1)
      html += ready.map((w) => button('echoChoose', w.id, name(w), false, active.id === w.id)).join('')
    html +=
      '<div class="echo-actions">' +
      button('echoHit', '', text('Probekampf', 'Test in combat'), !selected.length) +
      button('echoClear', '', text('Leeren', 'Clear'), !selected.length) +
      '</div>'
    if (report)
      html +=
        scores(report, en) +
        '<p><small>' +
        text(
          'Einzelproben mit 100 Grundschaden, 30 % Leben und einem verwundeten Golem (20 %). Die Puppe stellt die Auslöser nach. Zufallseffekte gelingen hier immer. Im Kampf gelten die Chancen der einzelnen Runen.',
          'Separate tests with 100 base damage, 30% health and a wounded golem (20%). The dummy sets up each trigger. Chance effects always fire here. In combat each rune uses its listed chance.',
        ) +
        '</small></p>'
    html += selected
      .map((r) => '<small><b>' + name(r) + '</b> · ' + text(r.effect, r.effectEN) + '</small>')
      .join('')
    html +=
      '<div class="echo-tabs">' +
      [
        ['words', 'Runenwörter', 'Rune words'],
        ['stones', 'Runen', 'Runes'],
        ['myth', 'Mythisch', 'Mythic'],
      ]
        .map(([id, de, eng]) => button('echoTab', id, text(de, eng), false, tab === id))
        .join('') +
      '</div>'
    if (tab !== 'myth')
      html +=
        '<small>' +
        text('Güte aller regulären Leihsteine', 'Grade of all regular practice runes') +
        '</small><div class="echo-tabs">' +
        levels
          .slice(0, 5)
          .map((label, i) => button('echoTier', i, label, tab === 'words' && i < 2, i === tier))
          .join('') +
        '</div>'
    html +=
      '<p>' +
      (tab === 'words'
        ? text('Wähle ein Wort, um seine drei Runen einzusetzen.', 'Choose a word to load its three runes.')
        : tab === 'myth'
          ? text('Eine Bosskraft pro Probe.', 'One boss power per trial.')
          : slots[slot] +
            ' · ' +
            text(
              'Oben den Platz wählen. Erneutes Antippen entfernt eine Rune.',
              'Pick a slot above. Tap a rune again to remove it.',
            )) +
      '</p><div class="rune-list">'
    if (tab === 'words')
      html += words.map((w) => button('echoPreset', w.id, name(w), false, active?.id === w.id)).join('')
    else
      html += Object.values(runeItems)
        .filter((r) => (tab === 'myth' ? r.boss : r.slot === slot && r.tier === tier))
        .map(stoneButton)
        .join('')
    return html + '</div>' + button('forgeHome', '', 'Zur Werkstatt') + '</div>'
  }
  return {
    open,
    reset,
    click,
    result,
    render,
    get active() {
      return !!loadout
    },
  }
}
