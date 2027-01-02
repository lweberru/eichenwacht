import { randomUUID } from 'node:crypto'
import { paths } from '../client/masteries.js'
import { grades } from '../client/drills.js'
import { weapons } from '../client/progression.js'

const names = ['Neris', 'Torven', 'Silra', 'Keld', 'Yara', 'Odrin', 'Lyra']
const allowed = (path) => typeof path === 'string' && Object.hasOwn(paths, path)

// Lobby slots are descriptions only. No account, world character or AI schedule.
export function editGuests(lobby, message) {
  const { entries, mode } = lobby
  const { action, level, path, target } = message
  if (action === 'removeGuest') {
    for (const [member, entry] of entries)
      if (entry.guest && member.p.id === target) return entries.delete(member)
    return false
  }
  if (!Number.isInteger(level) || !grades[level] || entries.size >= 8) return false
  const team = (side) => [...entries].filter(([, entry]) => entry.side === side)
  function add(side, key) {
    const index = names.findIndex((_, i) => ![...entries.values()].some((e) => e.guest?.index === i))
    const p = { id: 'guest-' + randomUUID(), name: names[index], automated: true }
    entries.set({ p, send() {} }, { side, ok: true, guest: { path: key, level, index } })
  }
  if (action === 'addGuest') {
    const side = mode === 'solo' ? null : message.side
    if (!allowed(path) || (mode !== 'solo' && (![0, 1].includes(side) || team(side).length >= 4)))
      return false
    add(side, path)
    return true
  }
  const n = message.size
  if (
    action !== 'fillGuests' ||
    mode !== 'sides' ||
    ![1, 2, 4].includes(n) ||
    team(0).length > n ||
    team(1).length > n ||
    entries.size === n * 2
  )
    return false
  // Prefer one support, then cover missing combat roles. Never replace a chosen fighter.
  const pick = (list) => list[Math.floor(Math.random() * list.length)]
  for (const side of [0, 1]) {
    const members = team(side)
    const hunter = pick(['sniper', 'trapper'])
    const mage = pick(['flame', 'storm', 'blood', 'frost'])
    const order =
      n === 4
        ? ['guard', hunter, mage, 'assault']
        : n === 2
          ? [pick(['assault', hunter, mage])]
          : [pick(Object.keys(paths))]
    const taken = members.map(
      ([q, e]) =>
        e.guest?.path ||
        Object.keys(q === lobby.host ? q.p.mastery?.plan || {} : {})
          .filter((id) => allowed(id) && paths[id][1] === weapons[q.p.weapon]?.group)
          .sort((a, b) => q.p.mastery.plan[b] - q.p.mastery.plan[a])[0] ||
        { melee: 'assault', magic: 'flame', ranged: 'sniper' }[weapons[q.p.weapon]?.group],
    )
    while (taken.length < n) {
      const key =
        (n > 1 && !taken.includes('light') && 'light') ||
        order.find((id) => !taken.includes(id) && !taken.some((k) => paths[k]?.[1] === paths[id][1])) ||
        order.find((id) => !taken.includes(id)) ||
        'assault'
      add(side, key)
      taken.push(key)
    }
  }
  return true
}
