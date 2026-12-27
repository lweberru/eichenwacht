import { words, runeKinds, wordDetail } from '../client/runeLore.js'
import { t } from './language.js'
import { spells } from '../client/world.js'
import { attributes, catalog as skills, weapons } from '../client/progression.js'
import { costText, recoverySeconds, techniques, techniqueInfo } from '../client/combat.js'
import { catalog } from '../client/martialEconomy.js'
import { schoolIds, schools } from '../client/martialRack.js'

// Render once per language and world configuration. All entries remain usable without JS.
export function reference(lang, guide, esc) {
  const en = lang === 'en'
  const label = (s) => t(s, lang)
  const { names, recipes } = catalog(!!guide)
  const rank = en ? 'Rank ' : label('Rang')+' '
  const costs = (cost) =>
    Object.entries(cost || {})
      .map(([key, n]) => n + ' × ' + label(names[key]))
      .join(', ')
  const html = []
  function section(key, title, items, lesson = '') {
    html.push('<details id="' + key + '"><summary>' + esc(title) + ' (' + items.length + ')</summary>')
    if (lesson) html.push('<p>' + esc(lesson) + '</p>')
    html.push('<ul>')
    for (const [name, stats, description, query] of items) {
      html.push('<li><strong>' + esc(name) + '</strong> · ' + esc(stats.filter(Boolean).join(' · ')))
      if (description) html.push('<br>' + esc(description))
      if (query)
        html.push(
          ' <a href="/angriffe.html?lang=' +
            lang +
            '&amp;' +
            esc(query) +
            '">' +
            (en ? 'View in 3D' : label('In 3D ansehen')) +
            ' →</a>'
        )
      html.push('</li>')
    }
    html.push('</ul></details>')
  }
  section(
    'training',
    en ? 'Skills' : label('Fertigkeiten'),
    Object.values(skills).map(([name, attr, how]) => [label(name), [label(attributes[attr])], label(how)])
  )
  section(
    'waffen',
    en ? 'Weapon attacks' : label('Waffenangriffe'),
    Object.entries(weapons).flatMap(([id, w]) => [
      [label(w.name), [en ? 'Basic attack' : label('Standardangriff'), label(costText(id))], '', 'waffe=' + id + '&angriff=0'],
      ...techniques[id].map((_, i) => [
        label(w.name),
        [label(techniqueInfo(id, i))],
        '',
        'waffe=' + id + '&angriff=' + (i + 1),
      ]),
    ])
  )
  section(
    'magie',
    label(schools.magic),
    schoolIds.magic.map((id) => {
      const s = spells[id]
      const source = s.scroll
        ? (en ? 'Scroll · ' : label('Rolle')+' · ') + label(s.source)
        : s.fee
          ? s.fee + ' ' + label('Gold')
          : en
            ? 'At start'
            : label('Spielbeginn')
      return [
        label(s.name),
        [
          rank + s.level,
          source,
          s.mana + ' Mana',
          costs(s.cost),
          (en ? 'Cooldown ' : label('Pause')+' ') + recoverySeconds[id] + ' s',
          s.range && s.range + ' m',
          s.shortcut !== '–' && s.shortcut,
        ],
        label(s.desc),
        'zauber=' + id,
      ]
    })
  )
  if (guide) section('runenwoerter', en ? 'Rune words' : label('Runenwörter'),
    words.map(w=>[en ? w.en : label(w.name), w.kinds.map(k=>en?runeKinds[k].en:label(runeKinds[k].name)),
      en ? wordDetail(w,undefined,true) : label(wordDetail(w,undefined,false))]),
    en ? 'Effects in order of grade, rare / epic / legendary.' : label('Werte in der Reihenfolge Selten / Episch / Legendär.'))
  if (guide)
    for (const { group, intro, lesson, rows } of guide.books) {
      const headers = guide.headers
      section(
        group,
        intro,
        rows.map(([name, chapter, level, source, stamina, supplies, cooldown, effect], i) => [
          name,
          [chapter, rank + level, source, stamina + ' ' + headers[4], supplies, headers[6] + ' ' + cooldown],
          effect,
          'kunst=' + schoolIds[group][i],
        ]),
        lesson
      )
    }
  section(
    'rezepte',
    en ? 'Crafting recipes' : label('Handwerksrezepte'),
    Object.entries(recipes).map(([key, r]) => [
      (r.qty || 1) + ' × ' + label(names[key]),
      [label(skills[r.skill][0]), rank + (r.level || 0)],
      costs(r.cost),
    ])
  )
  return html.join('')
}
