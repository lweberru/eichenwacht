import { masterySummary } from './heroProfiles.js'
import { refreshSkill } from '../client/recovery.js'
import { runeNames } from '../client/runeLore.js'
import { skills, names, zone } from '../client/world.js'
import { t } from '../client/i18n.js'
import { attributes, maxima } from '../client/progression.js'
import { gear, prepare } from '../client/equipment.js'
import { combatTime } from '../client/survival.js'
import { hasSteed, mounts, rideables } from '../client/mounts.js'
import {
  choices,
  looks,
  values,
  bounds,
  titles,
  spellNames,
  pets,
  supplies,
  itemLabel,
  normalized,
} from '../client/gmData.js'
import { testProfile, endTest, normalizeCharacter, freeCombat } from './testProfile.js'
import { betaStart } from './beta.js'
import { teleport, destinations, visits } from './teleport.js'
import { linesOf, listError } from '../client/commands.js'

// Both languages resolve to the original operations before any permission
// checks, validation or auditing. A display label never becomes a property path.
const aliases = {
  help: 'hilfe',
  stat: 'wert',
  value: 'wert',
  heal: 'heilen',
  spell: 'zauber',
  mount: 'reittier',
  pet: 'tier',
  kit: 'paket',
  equip: 'ausrusten',
  repair: 'reparieren',
  costs: 'verbrauch',
}
const allKeys = (name) => /^(alle|all)$/i.test(name)
const enabled = (arg) => /^(an|on)$/i.test(arg)
const disabled = (arg) => /^(aus|off)$/i.test(arg)
function lookup(table, name) {
  const matchKey = table === runeNames || table === names ? label => normalized(itemLabel(label)) : normalized
  const value = matchKey(name)
  const keys = Object.keys(table)
  return (
    keys.find((k) => normalized(k) === value) ??
    keys.find((k) => matchKey(table[k]) === value) ??
    keys.find((k) => matchKey(t(table[k], 'en')) === value)
  )
}

// Field and option can each contain spaces, e.g. /look Hair color Chestnut.
function appearanceChoice(arg) {
  const input = normalized(arg)
  for (const [k, field] of Object.entries(looks)) {
    for (const label of [k, field, t(field, 'en')]) {
      const prefix = normalized(label) + ' '
      if (!input.startsWith(prefix)) continue
      const choice = input.slice(prefix.length)
      const i = choices[k].findIndex((name) =>
        normalized(name) === choice || normalized(t(name, 'en')) === choice,
      )
      if (i !== -1) return [k, i]
    }
  }
}
const inRange = (n, min, max) => Number.isInteger(n) && n >= min && n <= max
function count(p, k, n) {
  if (n) p.bag[k] = n
  else delete p.bag[k]
}
function alter(g, p, op, arg) {
  const last = arg.match(/^(.+) (-?\d+)$/)
  const n = last ? Number(last[2]) : NaN
  const key = last?.[1] || ''
  if (op === 'skill') {
    const all = allKeys(key)
    const k = lookup(skills, key)
    if ((!k && !all) || !inRange(n, 0, 100)) return 'Nutze /skill Magie 80 oder /skill alle 100.'
    for (const id of all ? Object.keys(skills) : [k]) {
      p.skills[id] = n
      if (p.practice) delete p.practice[id]
      refreshSkill(p, id)
    }
  } else if (op === 'wert') {
    const k = lookup(values, key)
    if (!k) return 'Unbekannter Wert. Beispiel /wert Stärke 90'
    const [lo, hi] = bounds(k, p)
    if (!inRange(n, lo, hi)) return values[k] + ' muss zwischen ' + lo + ' und ' + hi + ' liegen.'
    if (Object.hasOwn(attributes, k)) {
      p.stats[k] = n
      p.training[k] = 0
    } else if (k === 'gold') count(p, k, n)
    else p[k] = n
  } else if (op === 'heilen' && !arg) {
    Object.assign(p, maxima(p))
  } else if (op === 'zauber' || op === 'reittier') {
    const m = arg.match(/^(.+) (an|aus|on|off)$/i)
    const magic = op === 'zauber'
    if (!m) return 'Gib den Namen und an oder aus an.'
    const table = magic ? spellNames : titles(rideables)
    const k = lookup(table, m[1])
    const keys = allKeys(m[1]) ? Object.keys(magic || !enabled(m[2]) ? table : mounts) : k ? [k] : []
    if (!keys.length) return 'Unbekannter Name.'
    const owned = new Set(magic ? p.book : p.steeds)
    for (const id of keys)
      if (enabled(m[2])) owned.add(id)
      else owned.delete(id)
    if (magic) p.book = [...owned]
    else {
      p.steeds = [...owned]
      if (p.mount && !hasSteed(p, p.mount)) p.mount = null
      if (!hasSteed(p, p.favorite)) delete p.favorite
    }
  } else if (op === 'tier') {
    const k = lookup(pets, key)
    if (!k || !inRange(n, 0, 6)) return 'Nutze /tier Waldwolf 1. Höchstens sechs Begleiter.'
    const previous = p.petProgress || []
    const others = p.pets.filter((id) => id !== k)
    if (others.length + n > 6) return 'Höchstens sechs Begleiter.'
    p.pets = [...Array(n).fill(k), ...others]
    const remaining = [...previous]
    p.petProgress = p.pets.map((type) => {
      const index = remaining.findIndex((v) => v.type === type)
      return index < 0 ? { type, xp: 0 } : remaining.splice(index, 1)[0]
    })
  } else if (op === 'item') {
    const k = lookup(names, key) || (g.runecraft && lookup(runeNames, key))
    if (!k || !inRange(n, 0, 1000000)) return 'Nutze /item Holz 30. Erlaubt sind 0 bis 1.000.000.'
    if (!n && gear[k]?.damage && p.equipment?.[gear[k].place] === k && combatTime(p, g.now))
      return 'Waffenwechsel erst nach Kampfende möglich.'
    count(p, k, n)
  } else if (op === 'paket' && !arg) {
    for (const id of supplies) count(p, id, Math.max(p.bag[id] || 0, gear[id] ? 1 : 50))
  } else if (op === 'ausrusten') {
    const k = lookup(titles(gear), arg)
    if (gear[k]?.damage && combatTime(p, g.now)) return 'Waffenwechsel erst nach Kampfende möglich.'
    if (!k || !prepare(p, gear[k], true)) return 'Gegenstand fehlt oder Fertigkeit zu niedrig.'
  } else if (op === 'reparieren' && !arg) {
    delete p.wear
  } else if (op === 'look') {
    const choice = appearanceChoice(arg)
    if (!choice) return 'Unbekannter Stil. Beispiel /look Volk Waldelf'
    const [k, i] = choice
    if (k === 'outfit') {
      if (!p.clothes.includes(i)) p.clothes.push(i)
      p.outfit = i
    } else if (k === 'color') p.color = i
    else p.look[k] = i
  } else if (op === 'name') {
    if (!/^[\p{L}][\p{L}0-9 -]{2,17}$/u.test(arg)) return 'Figurennamen haben 3–18 Zeichen.'
    if (Object.values(g.db.players).some((q) => q !== p && q.name.toLowerCase() === arg.toLowerCase()))
      return 'Name bereits vergeben.'
    p.name = arg
    for (const o of g.db.offers) if (o.owner === p.id) o.name = arg
  } else return 'Unbekannter Befehl. /hilfe zeigt Beispiele.'
}

// Called only for an authenticated account, after checking the current role on every request.
export function gameMaster(g, account, s, m, save) {
  const bad = (error) => ({ gm: { error } })
  if (!account?.admin || account.blocked) return bad('Nur für Administratoren.')
  if (s && (s.away || g.online.get(s.p.id) !== s)) return bad('Bitte melde deine Figur neu an.')
  if (m.op === 'gm' && m.complete === true) {
    if (!s) return bad('Bitte zuerst eine Figur auswählen.')
    return { gm: { completions: {
      self: s.p.id,
      names: Object.values(g.db.players).map(q => q.name),
      online: [...g.online.values()].filter(q => q !== s && !q.away && !q.p.death && !q.p.trip && !q.p.jail).map(q => q.p.name),
      places: s.match?.preview ? ['arena aus', ...visits.map(q=>q[0])] : [...visits,...destinations(g)].map(([name]) => name),
    } } }
  }
  if (s && ['chat', 'guildChat'].includes(m.op) && typeof m.text === 'string') {
    const lines = linesOf(m.text)
    if (lines.length > 1) {
      const error = listError(lines)
      if (error) return bad(error)
      // One synchronous pass with the same checks and audit entries as individual
      // commands. Save the successful prefix once, including on a later error.
      let dirty = false,
        result
      for (const [i, text] of lines.entries()) {
        result = singleCommand(g, account, s, { op: m.op, text }, () => {
          dirty = true
        }).gm
        if (result.error) {
          result.error =
            'Zeile ' +
            (i + 1) +
            ' · ' +
            result.error +
            ' · ' +
            i +
            ' von ' +
            lines.length +
            ' ausgeführt.'
          result.remaining = lines.slice(i).join('\n')
          result.channel = m.op === 'guildChat' ? 'guild' : 'world'
          break
        }
      }
      if (dirty) save()
      if (!result.error) result.message = lines.length + ' Befehle ausgeführt.'
      return { gm: result }
    }
  }
  return singleCommand(g, account, s, m, save)
}

function singleCommand(g, account, s, m, save) {
  const bad = (error) => ({ gm: { error } })
  if (typeof m.text !== 'string' || m.text.length > 160) return bad('Befehl fehlt oder ist zu lang.')
  const text = m.text.trim().replace(/\s+/g, ' ')
  const panel = m.op === 'gm'
  const remote = text.match(/^\/(?:für|fuer|for) (.+?) (\/.+)$/i)
  const cmd = (remote?.[2] || text).match(/^\/([a-zäöü]+)(?: (.+))?$/i)
  if (!cmd) return bad('Unbekannter Befehl. /hilfe zeigt Beispiele.')
  const verb = normalized(cmd[1]),
    op = Object.hasOwn(aliases, verb) ? aliases[verb] : verb,
    arg = cmd[2] || ''
  if (s?.match && !(s.match.preview && (op==='tp'||op==='teleport') && /^arena(?: |$)/i.test(arg)))
    return bad(s.match.preview ? '/tp arena aus' : 'Beende zuerst das Duell.')
  const all = Object.values(g.db.players)
  const inspect = op === 'admin' || op === 'hilfe'
  const name = remote?.[1] || (op === 'admin' ? arg : '')
  const p = name
    ? all.find((q) => q.name.toLowerCase() === name.toLowerCase())
    : panel && Object.hasOwn(m, 'target')
      ? all.find((q) => q.id === m.target)
      : (s?.p ?? (inspect ? (g.db.players[account.chars[0]] ?? all[0]) : null))
  if (!p) return bad(all.length ? 'Figur nicht gefunden.' : 'Erstelle zuerst eine Figur.')
  const online = g.online.get(p.id)
  const testing = () => !!g.db.testProfiles?.[p.id]
  let message
  if (!inspect) {
    if (p.flight) return bad('Bitte zuerst landen.')
    if (p.death || p.jail || p.trip) return bad('Erst nach Wiederkehr, Haft oder Fahrt bearbeiten.')
    if (testing() && p !== s?.p) return bad('Die Figur testet gerade ein Profil.')
    if (op === 'tp' || op === 'teleport' || op === 'test' || op === 'verbrauch') {
      if (!s || p !== s.p) return bad('Nur für die eigene aktive Figur.')
      if (op === 'verbrauch') {
        if (!testing()) return bad('Starte zuerst mit /test 100 ein Testprofil.')
        if (!enabled(arg) && !disabled(arg)) return bad('Nutze /verbrauch an oder /verbrauch aus.')
        g.db.testProfiles[p.id].freeCombat = disabled(arg)
        message = freeCombat(g, p)
          ? 'Test ohne Zutaten, Pfeile und Waffenverschleiß. Mana und Ausdauer zählen weiter.'
          : 'Im Test gelten die normalen Materialkosten und der Waffenverschleiß.'
      } else if (op === 'test') {
        if (disabled(arg)) {
          if (!endTest(g, p)) return bad('Kein Testprofil aktiv.')
          message = 'Ursprüngliche Werte und Zauber wiederhergestellt.'
        } else {
          if (!/^\d{2,3}$/.test(arg) || !inRange(+arg, 25, 100))
            return bad('Nutze /test 25 bis /test 100 oder /test aus.')
          testProfile(g, p, +arg)
          message =
            'Testprofil ' +
            arg +
            (freeCombat(g, p)
              ? ' · Ohne Materialverbrauch im Kampf · /verbrauch an für normale Kosten.'
              : ' · Mit Materialverbrauch im Kampf.') +
            ' Ende mit /test aus. Gepäck und Welt bleiben echt.'
        }
      } else {
        if (!arg) return bad('Gib ein Ziel an, etwa /tp Dornhafen.')
        const issue = teleport(g, s, arg)
        if (issue) return bad(issue)
      }
    } else {
      const issue = op === 'beta' ? betaStart(g, p, arg) : alter(g, p, op, arg)
      if (issue) return bad(issue)
      message = p.name + ' · ' + cmd[1] + (arg ? ' ' + arg : '') + ' ✓'
      if (online && op === 'tier') delete online.pet
      if (online && online !== s) g.note(p, 'Administration · ' + message, 'gold')
    }
    normalizeCharacter(p)
    g.rankedAt = 0
    ;(g.db.audit ??= []).push({
      at: Date.now(),
      by: account.id,
      target: p.id,
      action: 'gm.' + op,
      value: arg,
    })
    g.db.audit = g.db.audit.slice(-100)
    save()
  }
  if (op === 'tp' || op === 'teleport') return { gm: { teleported: true } }
  if (!panel && !inspect) return { gm: { message } }
  const rows = all.map((q) => ({
    id: q.id,
    name: q.name,
    active: g.online.has(q.id) && !g.online.get(q.id).away,
  }))
  rows.sort((a, b) => a.name.localeCompare(b.name, 'de'))
  const data = {}
  for (const key of [
    'id',
    'name',
    'hp',
    'mp',
    'sp',
    'stats',
    'skills',
    'karma',
    'bounty',
    'book',
    'weapon',
    'bag',
    'equipment',
    'pets',
    'steeds',
    'look',
    'color',
    'outfit',
  ])
    data[key] = p[key]
  return {
    gm: {
      message,
      fromChat: !panel,
      help: op === 'hilfe',
      self: s?.p.id,
      rows,
      hero: {
        ...data,
        mastery: masterySummary(p),
        automated: !!p.automated,
        zone: zone(p),
        betaLevel: g.martial ? (p.betaLevel || 0) : undefined,
        testing: testing(),
        freeCombat: freeCombat(g, p),
        locked: !!(p.death || p.jail || p.trip),
      },
      places: [...visits,...destinations(g)].map(([name, group]) => [name, group]),
    },
  }
}
