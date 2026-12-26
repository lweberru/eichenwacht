// Only observed gameplay counts. No names, accounts, coordinates or conversation logs.
const hour = 3600000
const effects = {
  aid: [2, 1, 0, 3, -1, -2],
  rescue: [3, 2, 1, 5, -2, -4],
  victory: [1, 1, 2, 0, -1, -1],
  boss: [2, 2, 4, 0, -2, -2],
  clash: [-3, -2, 0, -2, 2, 3],
}
const axes = ['trust', 'liking', 'respect', 'thanks', 'rivalry', 'hostility']
const labels = {
  aid: 'Im Kampf geheilt', rescue: 'Bei wenig Leben geheilt', victory: 'Gemeinsamer Sieg',
  boss: 'Gemeinsamer Weltboss-Sieg', clash: 'PvP-Treffer',
}

export function relationship(a, id, now) {
  const b = a.bonds?.find(o => o.id === id)
  if (!b) return
  const days = Math.max(0, (now - b.at) / (24 * hour))
  const fade = Math.floor(days * 3 / a.traits.grudge)
  const scores = {}
  for (const k of axes) {
    const n = b[k]
    const loss = k === 'hostility' || k === 'rivalry' || n < 0 ? fade : Math.floor(days / 7)
    scores[k] = Math.sign(n) * Math.max(0, Math.abs(n) - loss) || 0
  }
  const value = scores.trust + scores.liking + scores.thanks + scores.respect - scores.hostility - scores.rivalry
  const status = value <= -9 ? 'Feindschaft' : value < 0 ? 'Misstrauen' : value >= 16 ? 'Freundschaft'
    : value > 0 ? 'Vertraut' : 'Bekannt'
  return { ...scores, value, status, last: labels[b.kind] }
}

export function experience(g, p, other, kind) {
  if (!p.automated || g.arena || other === p || !other?.id) return
  const a = g.agents.active.get(p.id)?.profile
  if (!a || g.teams.characters.get(other.id) !== other) return
  const bonds = a.bonds ??= []
  const i = bonds.findIndex(o => o.id === other.id)
  const b = bonds[i] || { id: other.id }
  const stamp = kind === 'rescue' ? 'aid' : kind
  if (b[stamp] !== undefined && g.now - b[stamp] < (stamp === 'clash' ? 120000 : 300000)) return
  const current = relationship(a, other.id, g.now)
  axes.forEach((key, j) => {
    const floor = key === 'trust' || key === 'liking' ? -12 : 0
    b[key] = Math.max(floor, Math.min(12, (current?.[key] || 0) + effects[kind][j]))
  })
  b.kind = kind
  b.at = b[stamp] = g.now
  if (i >= 0) bonds.splice(i, 1)
  bonds.unshift(b)
  if (bonds.length > 32) bonds.pop()
}

export function bondReport(g, a) {
  return (a.bonds || []).flatMap(({id}) => {
    const q = g.teams.characters.get(id)
    return q ? [{ name: q.name, ...relationship(a, id, g.now) }] : []
  })
}

export function greeting(a, id, now, en) {
  const b = relationship(a, id, now)
  if (!b?.value) return
  if (b.value < 0) return en ? 'I still have my doubts about you.' : 'Ich traue dir noch nicht ganz.'
  if (b.thanks > 0) return en ? 'Good to see you again. Thanks for healing me!' : 'Schön, dich wiederzusehen. Danke fürs Heilen!'
  if (b.last === labels.boss || b.last === labels.victory) return en ? 'Ready for another victory together?' : 'Bereit für unseren nächsten gemeinsamen Sieg?'
}
