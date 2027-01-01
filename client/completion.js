import { runeNames } from './runeLore.js'
import { choices, looks, values, itemLabel, normalized, pets, spellNames, titles } from './gmData.js'
import { gear } from './equipment.js'
import { rideables as mounts } from './mounts.js'
import { names, skills } from './world.js'
import { t } from './i18n.js'

const commands = [
  'admin', 'für', 'hilfe', 'item', 'skill', 'wert', 'heilen', 'zauber', 'reittier', 'tier', 'paket',
  'ausrüsten', 'reparieren', 'look', 'name', 'tp', 'beta', 'test', 'verbrauch',
  'for', 'fuer', 'help', 'stat', 'value', 'heal', 'spell', 'mount', 'pet', 'kit', 'equip', 'repair', 'teleport', 'costs',
]
const personal = new Set(['test', 'tp', 'teleport', 'verbrauch', 'costs', 'für', 'fuer', 'for', 'admin', 'hilfe', 'help'])
const all = { all: 'alle' }
const table = {
  item: { ...names, ...runeNames }, skill: { ...skills, ...all }, wert: values, stat: values, value: values, tier: pets, pet: pets,
  zauber: { ...spellNames, ...all }, reittier: { ...titles(mounts), ...all }, ausrusten: titles(gear), look: looks,
}
table.mount = table.reittier
table.spell = table.zauber
table.equip = table.ausrusten
const options = new WeakMap()
function labels(data) {
  if (!options.has(data)) {
    const rows = Object.entries(data).map(([key, name]) => {
      const english = t(name, 'en')
      return data === table.item ? [itemLabel(name), itemLabel(english), key] : [name, english, key]
    })
    options.set(data, rows)
  }
  return options.get(data)
}

// Only replace the argument under the caret. Never guess a quantity, new name or coordinate.
export function completions(text, cursor, roster = {}, lang = 'de') {
  const start = text.lastIndexOf('\n', cursor - 1) + 1
  const head = text.slice(start, cursor)
  const rest = text.slice(cursor).split('\n')[0]
  if (!/^\s*\//.test(head) || (rest && !/^\s/.test(rest))) return []
  const nested = head.match(/^\s*\/(?:für|fuer|for)\s+.+?\s+(?=\/)/i)
  const line = head.slice(nested?.[0].length || 0).trimStart()
  const match = line.match(/^\/(\S+)\s+(.*)$/)
  const op = match && normalized(match[1])
  let typed = match ? match[2] : line
  const prefixOf = input => normalized(op === 'item' ? itemLabel(input) : input)
  const en = lang === 'en'
  let entries, suffix = rest ? '' : ' '
  const toggle = en ? ['on', 'off', 'an', 'aus'] : ['an', 'aus', 'on', 'off']
  if (!match) {
    entries = commands.filter(c => !nested || !personal.has(c)).map(c => '/' + c)
  } else if (['fur', 'fuer', 'for', 'admin'].includes(op)) {
    entries = roster.names || []
    if (op !== 'admin' && !rest) suffix = ' /'
  } else if (op === 'tp' || op === 'teleport') {
    entries = [...(roster.places || []).map(q => t(q, lang)), ...(roster.online || []).map(q => '@' + q)]
    if (typed && !typed.startsWith('@'))
      entries.push(...(roster.online || []).filter(q => normalized(q).startsWith(normalized(typed))))
  } else if (op === 'beta') entries = ['50', '75']
  else if (op === 'test') entries = ['25', '50', '75', '100', 'aus', 'off']
  else if (op === 'verbrauch' || op === 'costs') entries = toggle
  else if (Object.hasOwn(table, op)) {
    const rows = labels(table[op])
    if (['zauber', 'spell', 'mount', 'reittier', 'look'].includes(op)) {
      for (const row of rows) {
        const part = row.find(s => normalized(typed.slice(0, s.length)) === normalized(s) && typed[s.length] === ' ')
        if (!part) continue
        typed = typed.slice(part.length + 1)
        entries = op === 'look' ? choices[row[2]].map(s => t(s, lang)) : toggle
        break
      }
    }
    const prefix = prefixOf(typed)
    entries ??= rows.map(([de, english, key]) => {
      return [en ? english : de, en ? de : english, key].find(v => normalized(v).startsWith(prefix))
    }).filter(Boolean)
  } else return []
  const prefix = prefixOf(typed)
  const seen = new Set(), matches = []
  for (const value of entries) {
    const key = normalized(value)
    if (!key.startsWith(prefix) || seen.has(key)) continue
    seen.add(key)
    matches.push({ value, start: cursor - typed.length, end: cursor, insert: value + suffix })
  }
  return matches.sort((a, b) => Number(normalized(b.value) === prefix) - Number(normalized(a.value) === prefix))
}
