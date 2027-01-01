// Account keys are private. Only badges may leave the server.
export function rankRoles(db) {
  const roles = new Map()
  for (const account of Object.values(db.accounts || {})) {
    for (const key of account.chars || []) {
      const p = db.players[key]
      if (p && !p.automated)
        roles.set(p.id, account.admin ? 'admin' : account.blocked ? 'blocked' : 'player')
    }
  }
  return roles
}

export function badges(p, roles) {
  if (!p) return {}
  if (p.automated) return {automated:true}
  if (roles.get(p.id) === 'admin') return {admin:true}
  return p.dragonLoan ? {dragonLoan:p.dragonLoan} : {}
}
