import { appearance } from '../client/appearance.js'
import { equipmentView, worn, places } from '../client/gear.js'
import { weapons, catalog } from '../client/skillCatalog.js'
import { rankedPaths } from '../client/specializations.js'
import { budget } from '../client/masteries.js'
import { shownKarma } from './karma.js'

const scopes = ['everyone', 'team', 'guild']
const level = n => [0, 1, 2].includes(n) ? n : 0
const exception = (p, id) => p.sharing?.people?.find(row => row.id === id)

export function profileLevel(owner, viewer) {
  if (owner.id === viewer.id) return 2
  const rules = owner.sharing
  if (!rules) return 0
  const person = exception(owner, viewer.id)
  if (person) return level(person.level)
  return Math.max(level(rules.everyone),
    owner.team && owner.team === viewer.team ? level(rules.team) : 0,
    owner.guild && owner.guild === viewer.guild ? level(rules.guild) : 0)
}

function preferences(roster, p) {
  const people = []
  for (const row of p.sharing?.people || []) {
    const other = roster.get(row.id)
    if (other) people.push({ id: other.id, name: other.name, level: level(row.level) })
  }
  return { ...Object.fromEntries(scopes.map(key => [key, level(p.sharing?.[key])])), people }
}

// A patch always edits the signed-in character, including from another hero's card.
function change(roster, p, patch) {
  if (!patch || typeof patch !== 'object') return false
  const { scope, id, value } = patch
  const next = preferences(roster, p)
  if (scope === 'person') {
    if (typeof id !== 'string' || id === p.id || !roster.has(id)) return false
    next.people = next.people.filter(person => person.id !== id)
    if (value !== null) {
      if (value !== level(value) || next.people.length >= 128) return false
      next.people.push({ id, level:value })
    }
  } else {
    if (!scopes.includes(scope) || level(value) !== value) return false
    next[scope] = value
  }
  next.people = next.people.map(({ id, level }) => ({ id, level }))
  if (next.people.length || scopes.some(key => next[key])) p.sharing = next
  else delete p.sharing
  return true
}

export function masterySummary(p) {
  const plan = Object.fromEntries(rankedPaths(p.mastery?.plan).map(k => [k, p.mastery.plan[k]]))
  return { plan, budget:budget(p) }
}

function card(game, q, access, admin) {
  // Never publish temporary trial values or a duel copy.
  const real = game.db.testProfiles?.[q.id]
  const p = real ? { ...q, ...real } : q
  const result = {
    id:q.id, name:q.name, automated:!!q.automated, look:appearance(p.look),
    color:p.color, outfit:p.outfit, weapon:p.weapon, karma:shownKarma(p, game.now), access,
  }
  if (access >= 1) result.mastery = masterySummary(p)
  if (access >= 2) {
    const user = p.death ? { ...p, bag:p.death.bag || {} } : p
    const active = weapons[p.weapon]?.group
    const equipped = []
    for (const slot of Object.keys(places)) {
      if (['magic','melee','ranged'].includes(slot) && slot !== active) continue
      const item = worn(user, slot)
      if (item && (slot !== active || item.slot === p.weapon)) equipped.push(item.id)
    }
    result.equipped = equipped
    result.model = equipmentView(user)
  }
  if (admin) {
    result.private = {
      bag:{ ...(p.death?.bag || p.bag) },
      skills:Object.fromEntries(Object.keys(catalog).map(k => [k, p.skills[k] || 0])),
      book:[...p.book],
    }
  }
  return result
}

// Called only on the authenticated account socket. Never forward profile data to chat or snapshots.
export function heroProfile(game, account, session, m, save) {
  const roster = game.teams.characters
  const p = session?.p
  if (!p || session.away || game.online.get(p.id) !== session ||
      !account || account.blocked || game.db.accounts?.[account.id] !== account ||
      !account.chars.some(key => game.db.players[key] === p)) return { error:'missing' }
  const q = roster.get(m.id)
  if (!q) return { error:'missing' }
  if (m.change !== undefined) {
    if (!change(roster, p, m.change)) return { error:'invalid' }
    save()
  }
  const admin = account.admin === true
  const access = admin ? 2 : profileLevel(q, p)
  const result = card(game, q, access, admin)
  if (p === q) result.settings = preferences(roster, p)
  else result.grant = exception(p, q.id)?.level ?? null
  return result
}
