import { transferDetails } from './gearTransfer.js'
// Never use a caller-supplied player key. A roster belongs to one authenticated
// connection and records exactly which figures the account confirmation covered.
export function deletionRoster(db, account) {
  return JSON.stringify([
    account.id,
    db.founder === account.id,
    account.chars.map((key) => {
      const p = db.players[key]
      return [p.id, p.name]
    }),
  ])
}

export function deletionProblem(game, account, input) {
  const { db } = game
  if (!['deleteAccount', 'deleteCharacter'].includes(input.op) || db.accounts[account.id] !== account)
    return 'Ungültiges Löschziel.'
  const whole = input.op === 'deleteAccount'
  const own = account.chars.map((key) => db.players[key])
  const targets = whole ? own : own.filter((p) => p.id === input.id)
  if (whole ? input.id !== undefined : targets.length !== 1) return 'Ungültiges Löschziel.'
  if (input.confirmation !== (whole ? account.name : targets[0].name)) return 'Gib den angezeigten Namen genau ein.'
  if (whole && db.founder === account.id) {
    const next = typeof input.successor === 'string' && db.accounts[input.successor]
    if (!next?.admin || next === account || next.blocked)
      return 'Wähle zuerst einen anderen aktiven Admin für die Serverleitung.'
  }
  for (const p of targets) {
    if (p.automated || game.teams.characters.get(p.id) !== p) return 'Ungültiges Löschziel.'
    if (game.connected(p.id)) return 'Wechsle mit allen betroffenen Figuren zuerst zur Figurenauswahl.'
    if (p.guildRank === 4 && game.guilds.find(p.guild))
      return 'Übergib zuerst die Gildenleitung oder löse deine Gilde auf.'
    if (game.cups.find(p.id)) return 'Warte zuerst auf das Ende der Würfelrunde.'
    if (game.boats.of(p).some((b) => game.boats.inUse(b))) return 'Warte, bis alle Gäste dein Boot verlassen haben.'
  }
}

// Save synchronously through the normal atomic world save. Roll back the changed
// fields on a write failure, keeping live object identities and sessions intact.
export function deleteOwned(game, account, input, save) {
  const problem = deletionProblem(game, account, input)
  if (problem) return problem
  const whole = input.op === 'deleteAccount'
  const { db, teams } = game
  const keys = account.chars.filter((k) => whole || db.players[k].id === input.id)
  const removed = keys.map((k) => db.players[k])
  const ids = new Set(removed.map((p) => p.id))
  const houses = new Set(db.homes.filter((h) => ids.has(h.owner)).map((h) => h.id))
  const boats = new Set(db.boats.filter((b) => ids.has(b.owner)).map((b) => b.id))
  const displaced = new Set()
  const undo = []
  function set(obj, key, value) {
    const had = Object.hasOwn(obj, key),
      old = obj[key]
    if (old === value) return
    undo.push(() => {
      if (had) obj[key] = old
      else delete obj[key]
    })
    if (value === undefined) delete obj[key]
    else obj[key] = value
  }
  function exclude(obj, key, match) {
    if (!obj?.[key]?.some(match)) return
    set(
      obj,
      key,
      obj[key].filter((x) => !match(x))
    )
  }
  const gone = (id) => ids.has(id)
  try {
    // Return rescued packs to their actual owners before removing the carrier.
    for (const p of removed) {
      for (const pack of p.rescued || []) {
        const owner = teams.characters.get(pack.ownerId)
        if (!owner || gone(owner.id)) continue
        const restored = {bag: owner.bag}
        for (const field of ['wear','makers','runeMakers','gearCopies']) restored[field] = structuredClone(owner[field])
        const copy = structuredClone(pack)
        for (const [k, n] of Object.entries(pack.bag)) {
          set(owner.bag, k, (owner.bag[k] || 0) + n)
          transferDetails(copy, restored, k, n)
        }
        for (const field of ['wear','makers','runeMakers','gearCopies']) set(owner,field,restored[field])
      }
      for (const map of [db.atlases, db.visits, db.dialogues, db.memories, db.personalNotes, db.testProfiles, db.returnWindows]) if (map) set(map, p.id)
    }
    for (const p of teams.characters.values()) {
      if (gone(p.id)) continue
      if(p.contacts) for(const key of ['pending','sent','friends','blocked']) exclude(p.contacts,key,gone)
      exclude(p, 'rescued', (pack) => gone(pack.ownerId))
      if (p.rescued?.length === 0) set(p, 'rescued')
      if (houses.has(p.room?.id) || boats.has(p.boat)) {
        displaced.add(p)
        set(p, 'room')
        set(p, 'boat')
        set(p, 'x', 0)
        set(p, 'z', 0)
        set(p, 'exposed')
      }
    }
    for (const home of db.homes) {
      exclude(home, 'sleepers', gone)
      exclude(home, 'guests', gone)
      exclude(home, 'visits', v=>gone(v.id))
    }
    for (const boat of db.boats) {
      exclude(boat, 'crew', gone)
      if (gone(boat.helm)) set(boat, 'helm', boat.crew[0] || null)
    }
    for (const group of db.guilds) exclude(group, 'requests', (r) => gone(r.player) || gone(r.by))
    for (const key of Object.keys(db.teams)) {
      exclude(db.teams, key, gone)
      if (!db.teams[key].length) set(db.teams, key)
    }
    for (const a of Object.values(db.agents || {})) exclude(a, 'bonds', b => gone(b.id))
    exclude(db.events?.active, 'participants', gone)
    const recap = db.events?.active?.recap
    if (recap) for (const id of ids) if (Object.hasOwn(recap, id)) set(recap, id)
    for (const mob of game.mobs) if (gone(mob.target)) set(mob, 'target')
    for (const bag of db.loot) exclude(bag.claim, 'ids', gone)
    exclude(db, 'loot', (o) => gone(o.ownerId))
    for (const key of ['offers', 'homes', 'boats', 'contracts']) exclude(db, key, (o) => gone(o.owner))
    for (const key of keys) set(db.players, key)
    exclude(account, 'chars', (key) => keys.includes(key))
    if (whole) {
      if (db.founder === account.id) set(db, 'founder', input.successor)
      set(db.accounts, account.id)
    }
    save()
  } catch (e) {
    for (const rollback of undo.reverse()) rollback()
    throw e
  }
  for (const p of removed) {
    game.online.delete(p.id)
    teams.characters.delete(p.id)
    teams.waiting.delete(p)
    teams.carriers.delete(p)
    for (const rows of teams.contributions.fights.values()) rows.delete(p.id)
  }
  for (const p of teams.carriers) if (!p.rescued) teams.carriers.delete(p)
  for (const [key, portal] of teams.portals) if (gone(portal.owner)) teams.portals.delete(key)
  for (const s of game.online.values()) if (gone(s.invite?.owner)) delete s.invite
  game.rankedAt = 0
  game.presence++
  for (const p of displaced) game.housing.leave(p, undefined, true)
  for (const guild of db.guilds) if (removed.some((p) => p.guild === guild.id)) game.guilds.refresh(guild)
}
