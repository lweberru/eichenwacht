import { blocked } from './contacts.js'
import { relationship } from './agentBonds.js'
import { perform } from './performance.js'
import { hearChannel } from './agentChat.js'
import { sendChat } from './translation.js'
import { guildLevel } from '../client/guildOrders.js'
import { orderView, manageOrder } from './guildOrders.js'
import { randomUUID } from 'node:crypto'
import { charges, tinctures, guildRanks, stoneCost } from '../client/heraldry.js'
import { combatTime } from '../client/survival.js'
import { catalog } from '../client/martialEconomy.js'
import { gear, reconcile } from '../client/equipment.js'
import { isTradeable } from '../client/tradeRules.js'

const MAX_VAULT_SLOTS = 40
const MAX_VAULT_LOG = 30
function ensureVault(g) {
  g.vault ??= { gold: 0, items: {}, log: [] }
  g.vault.gold = Math.max(0, Math.floor(Number(g.vault.gold) || 0))
  g.vault.items ??= {}
  g.vault.log ??= []
  return g.vault
}

const clean = (value) =>
  typeof value === 'string' ? value.normalize('NFC').replace(/\s+/gu, ' ').trim() : ''
const fold = (name) => name.toLocaleLowerCase('de')
const plain = (name) => name.normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ß', 'ss')
const expanded = (name) =>
  name.replaceAll('ä', 'ae').replaceAll('ö', 'oe').replaceAll('ü', 'ue').replaceAll('ß', 'ss')
const week = 7 * 86400000
export const guildmates = (a, b) => !!a?.guild && a.guild === b?.guild

export class Guilds {
  constructor(game) {
    this.game = game
    this.groups = game.db.guilds ??= []
    this.characters = game.teams.characters
  }
  find(id) {
    return this.groups.find((g) => g.id === id)
  }
  hall(g) {
    return this.game.db.homes.find((h) => h.stone?.id === g.id)
  }
  members(g) {
    return [...this.characters.values()].filter((q) => q.guild === g.id)
  }
  officers(g) {
    return this.members(g).filter((q) => q.guildRank >= 3)
  }
  // Only return a short list for this guild. An offline character can still accept later.
  suggestions(g, query) {
    const text = fold(clean(query))
    if (!text || text.length > 18) return []
    const term = plain(text)
    if (!term) return []
    const pending = new Set(g.requests.map((r) => r.player))
    const hits = []
    for (const q of this.characters.values()) {
      if (q.guild || pending.has(q.id)) continue
      const name = fold(q.name)
      const parts = [plain(name), expanded(name)]
      if (!parts.some((s) => s.includes(term))) continue
      const priority = name === text ? 0 : parts.some((s) => s.startsWith(term)) ? 1 : 2
      hits.push({ id: q.id, name: q.name, priority })
    }
    hits.sort((a, b) => a.priority - b.priority || a.name.localeCompare(b.name, 'de'))
    return hits.slice(0, 5).map(({ id, name }) => ({ id, name }))
  }
  prune() {
    for (const g of this.groups)
      g.requests = g.requests.filter((r) => {
        const q = this.characters.get(r.player)
        const sender = this.characters.get(r.by)
        return (
          r.until > this.game.now &&
          q &&
          !q.guild &&
          (!r.by || (sender?.guild === g.id && sender.guildRank >= 3))
        )
      })
  }
  remind(p) {
    this.prune()
    if (this.groups.some((g) => g.requests.some((r) => r.by && r.player === p.id)))
      this.game.note(p, 'Eine Gildeneinladung wartet unter Team → Gilden.')
    if (p.guildRank >= 3 && this.find(p.guild)?.requests.some((r) => !r.by))
      this.game.note(p, 'Offene Bewerbungen unter Team → Gilden.')
  }
  // Only send the directory on demand. No rosters or correspondence in public snapshots.
  book(p) {
    this.prune()
    const directory = [],
      inbox = []
    let mine
    const byGroup = new Map()
    for (const q of this.characters.values()) {
      if (!q.guild) continue
      if (!byGroup.has(q.guild)) byGroup.set(q.guild, [])
      byGroup.get(q.guild).push(q)
    }
    for (const g of this.groups) {
      const members = byGroup.get(g.id) || []
      const summary = {
        id: g.id,
        name: g.name,
        crest: g.crest,
        count: members.length,
        level: guildLevel(g.renown),
        master: members.find((q) => q.guildRank === 4)?.name,
        masterId: members.find((q) => q.guildRank === 4)?.id,
      }
      directory.push(summary)
      for (const r of g.requests) {
        if (r.player === p.id)
          inbox.push({
            id: r.id,
            until: r.until,
            group: g.id,
            name: g.name,
            byId: r.by, by: this.characters.get(r.by)?.name,
          })
      }
      if (p.guild !== g.id) continue
      const hall = this.hall(g)
      const vault = ensureVault(g)
      mine = {
        ...summary,
        ...orderView(g, p),
        notice: g.notice,
        hall: hall?.id,
        vault: {
          gold: vault.gold,
          items: { ...vault.items },
          log: vault.log.slice(-MAX_VAULT_LOG).reverse(),
          insideHall: Boolean(hall && p.room?.id === hall.id),
          canWithdraw: p.guildRank >= 2,
        },
        members: members
          .map((q) => ({
            id: q.id,
            name: q.name,
            rank: q.guildRank,
            online: this.game.online.has(q.id) && !this.game.online.get(q.id).away,
          }))
          .sort((a, b) => b.rank - a.rank || a.name.localeCompare(b.name, 'de')),
      }
      if (p.guildRank >= 3)
        mine.requests = g.requests.map((r) => ({
          id: r.id,
          until: r.until,
          person: r.player, name: this.characters.get(r.player).name,
          byId: r.by, by: this.characters.get(r.by)?.name,
        }))
    }
    directory.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'de'))
    return { directory, inbox, mine }
  }
  refresh(g, others = []) {
    this.prune()
    const affected = new Set([...this.members(g), ...others])
    for (const q of affected) this.game.online.get(q.id)?.send({ guildChanged: true })
  }
  chat(s, m) {
    const { p } = s,
      g = this.find(p.guild)
    if (!g?.id || m.guild !== g.id || this.game.now < s.chatAt) return
    const text = clean(m.text).slice(0, 160)
    if (!text) return
    if (!this.game.checkChat(s, text, { duplicate: false })) {
      s.chatAt = this.game.now + 650
      return
    }
    s.chatAt = this.game.now + 650
    // Distinct packet, never a world chat, speech bubble or voice request.
    sendChat(
      this.game,
      s,
      this.game.online.values(),
      { guildChat: text, guild: g.id, name: p.name },
      (other) => other.p.guild === g.id,
    )
    void hearChannel(this.game, s, 'guild', text)
  }
  join(p, g, rank = 1) {
    p.guild = g.id
    p.guildRank = rank
    for (const q of this.members(g)) this.game.note(q, p.name + ' gehört jetzt zu ' + g.name + '.')
    this.refresh(g)
  }
  place(g, h) {
    h.stone = { id: g.id, name: g.name, crest: g.crest }
    this.game.housing.refresh(h)
  }
  detach(g) {
    const h = this.hall(g)
    if (!h) return
    delete h.stone
    for (const q of this.members(g)) this.game.housing.checkAccess(q, h)
    this.game.housing.refresh(h)
  }
  handle(s, m, pay) {
    const game = this.game,
      { names } = catalog(game.martial),
      { p } = s,
      { action, id } = m
    const fail = (text) => game.note(p, text, 'bad')
    if (action === 'list') return s.send({ guildBook: this.book(p) })
    if (p.death || p.trip) return fail('Warte, bis du wieder handeln kannst.')
    this.prune()
    const inside = p.room ? game.housing.find(p.room.id) : null
    const home = inside?.owner === p.id ? inside : game.home(p)
    const canBuild =
      home && p.room?.id === home.id && !home.stone && home.wear < 4 && !combatTime(p, game.now)
    if (action === 'create') {
      if (p.guild || !canBuild)
        return fail('Betritt dein eigenes Haus, um einen Gildenstein zu errichten.')
      const name = clean(m.name)
      if (!/^[\p{L}][\p{L}0-9 -]{2,27}$/u.test(name))
        return fail('Gildenname mit 3 bis 28 Zeichen nötig.')
      if (this.groups.some((other) => fold(other.name) === fold(name)))
        return fail('Dieser Gildenname ist schon vergeben.')
      if (!Number.isInteger(m.crest) || m.crest < 0 || m.crest >= charges.length * tinctures.length)
        return fail('Wähle ein Wappen.')
      if (!pay(p, stoneCost)) return fail('Dir fehlt Material für den Gildenstein.')
      const g = { id: randomUUID(), name, crest: m.crest, requests: [] }
      this.groups.push(g)
      this.place(g, home)
      perform(game, p, 'craft')
      return this.join(p, g, 4)
    }
    const g = this.find(m.guild)
    if (!g) return fail('Diese Gilde existiert nicht mehr.')
    if ((action === 'suggest' || action === 'invite') && !(p.guild === g.id && p.guildRank >= 3))
      return fail('Nur Vogt und Gildenmeister dürfen einladen.')
    if (action === 'suggest') {
      if (!Number.isSafeInteger(m.search)) return
      return s.send({ guildSuggestions: { search: m.search, matches: this.suggestions(g, m.query) } })
    }
    const request = g.requests.find((r) => r.id === id)
    if (action === 'apply' || action === 'invite') {
      const invite = action === 'invite'
      const name = fold(clean(m.name))
      const target = invite
        ? id
          ? this.characters.get(id)
          : [...this.characters.values()].find((q) => fold(q.name) === name)
        : p
      if (!target || target.guild || (invite && blocked(p,target))) return fail('Wähle eine Figur ohne Gilde.')
      if (g.requests.some((r) => r.player === target.id)) return fail('Eine Anfrage ist bereits offen.')
      if (s.guildAt > game.now) return fail('Warte kurz vor der nächsten Anfrage.')
      s.guildAt = game.now + 1500
      perform(game, p, 'inscription')
      g.requests.push({
        id: randomUUID(),
        player: target.id,
        by: invite ? p.id : undefined,
        until: game.now + week,
      })
      if (invite)
        game.note(target, p.name + ' lädt dich zu „' + g.name + '“ ein. Öffne Team → Gilden.')
      else for (const q of this.officers(g)) game.note(q, p.name + ' bewirbt sich bei deiner Gilde.')
      game.note(
        p,
        invite ? 'Einladung an ' + target.name + ' versandt.' : 'Bewerbung an ' + g.name + ' versandt.',
      )
      // A new invitation from a current teammate uses the normal acceptance checks.
      const agent = invite && game.agents.active.get(target.id)
      if (agent && ((p.team && target.team === p.team) ||
          relationship(agent.profile,p.id,game.now)?.status==='Freundschaft'))
        game.handle(agent.s, { op: 'guild', action: 'accept', guild: g.id, id: g.requests.at(-1).id })
      return this.refresh(g, [target])
    }
    if (['accept', 'decline', 'approve', 'reject', 'cancel'].includes(action)) {
      if (!request) return fail('Diese Anfrage gilt nicht mehr.')
      const recipient = request.by ? p.id === request.player : p.guild === g.id && p.guildRank >= 3
      const sender = request.by ? p.guild === g.id && p.guildRank >= 3 : p.id === request.player
      if (
        action === 'cancel'
          ? !sender
          : !recipient || !!request.by !== ['accept', 'decline'].includes(action)
      )
        return fail('Du darfst diese Anfrage nicht entscheiden.')
      const q = this.characters.get(request.player)
      g.requests.splice(g.requests.indexOf(request), 1)
      if (action === 'approve' || action === 'accept') return this.join(q, g)
      game.note(q, g.name + ' · Anfrage ' + (action === 'cancel' ? 'zurückgezogen.' : 'abgelehnt.'))
      return this.refresh(g, [q])
    }
    if (p.guild !== g.id) return fail('Du gehörst dieser Gilde nicht an.')
    if (action === 'startOrder' || action === 'stopOrder') return manageOrder(this, g, p, m)
    if (action === 'notice' && p.guildRank >= 2 && typeof m.text === 'string') {
      g.notice = clean(m.text).slice(0, 200)
      perform(game, p, 'inscription')
      game.note(p, 'Anschlagbrett aktualisiert.')
      return this.refresh(g)
    }
    if (action === 'vaultPut' || action === 'vaultTake') {
      const hall = this.hall(g)
      if (!hall || p.room?.id !== hall.id)
        return fail('Betritt das Gildenhaus, um die Gildentruhe und Kasse zu nutzen.')
      const item = m.item
      const amount = Math.floor(Number(m.amount))
      if (!Number.isFinite(amount) || amount < 1 || amount > 1_000_000) return fail('Ungültige Menge.')
      const vault = ensureVault(g)
      if (action === 'vaultPut') {
        if (!isTradeable(item, names)) return fail('Dieser Gegenstand kann nicht in die Gildentruhe gelegt werden.')
        const owned = p.bag[item] || 0
        if (amount > owned) return fail('Nicht genug im Rucksack.')
        if (amount === owned && gear[item]?.damage && p.equipment?.[gear[item].place] === item &&
            combatTime(p, game.now)) return fail('Waffenwechsel erst nach Kampfende möglich.')
        if (item === 'gold') {
          p.bag.gold = owned - amount
          vault.gold += amount
        } else {
          if (!Object.hasOwn(vault.items, item) && Object.keys(vault.items).length >= MAX_VAULT_SLOTS)
            return fail('Die Gildentruhe ist voll (max. ' + MAX_VAULT_SLOTS + ' Fächer).')
          p.bag[item] = owned - amount
          if (p.bag[item] <= 0) delete p.bag[item]
          vault.items[item] = (vault.items[item] || 0) + amount
          reconcile(p)
        }
        vault.log.push({ at: game.now, by: p.name, dir: '+', item, amount })
        vault.log = vault.log.slice(-MAX_VAULT_LOG)
        game.note(p, amount + ' × ' + (item === 'gold' ? 'Gold' : names[item] || item) + ' in die Gildentruhe gelegt.')
        return this.refresh(g)
      }
      if (p.guildRank < 2) return fail('Entnahmen aus der Gildentruhe sind erst ab Rang 2 (Herold) erlaubt.')
      if (item === 'gold') {
        if (amount > vault.gold) return fail('Nicht genug Gold in der Gildenkasse.')
        vault.gold -= amount
        p.bag.gold = (p.bag.gold || 0) + amount
      } else {
        const stored = vault.items[item] || 0
        if (amount > stored) return fail('Nicht genug in der Gildentruhe.')
        vault.items[item] = stored - amount
        if (vault.items[item] <= 0) delete vault.items[item]
        p.bag[item] = (p.bag[item] || 0) + amount
      }
      vault.log.push({ at: game.now, by: p.name, dir: '-', item, amount })
      vault.log = vault.log.slice(-MAX_VAULT_LOG)
      game.note(p, amount + ' × ' + (item === 'gold' ? 'Gold' : names[item] || item) + ' aus der Gildentruhe genommen.')
      return this.refresh(g)
    }
    const master = p.guildRank === 4
    if (action === 'leave' || action === 'remove') {
      const q = action === 'leave' ? p : this.characters.get(id)
      if (!q || q.guild !== g.id || (q !== p && !master))
        return fail('Nur die Gildenleitung kann Mitglieder ausschließen.')
      if (q.guildRank === 4) return fail('Übergib zuerst die Leitung oder löse die Gilde auf.')
      const hall = this.hall(g)
      if (hall?.owner === q.id) this.detach(g)
      delete q.guild
      delete q.guildRank
      if (hall) game.housing.checkAccess(q, hall)
      game.teams.returnDue()
      game.note(q, 'Du hast ' + g.name + ' verlassen.')
      for (const member of this.members(g)) game.note(member, q.name + ' verlässt die Gilde.')
      return this.refresh(g, [q])
    }
    if (!master) return fail('Nur der Gildenmeister darf das.')
    if (action === 'move') {
      if (!canBuild) return fail('Betritt dein eigenes Haus, um den Stein zu versetzen.')
      this.detach(g)
      this.place(g, home)
      perform(game, p, 'craft')
      return this.refresh(g)
    }
    if (action === 'disband') {
      if (m.name !== g.name) return fail('Gib zur Bestätigung den genauen Gildennamen ein.')
      const vault = ensureVault(g)
      if (vault.gold > 0) p.bag.gold = (p.bag.gold || 0) + vault.gold
      for (const [k, n] of Object.entries(vault.items)) if (n > 0) p.bag[k] = (p.bag[k] || 0) + n
      const recipients = [...this.members(g), ...g.requests.map((r) => this.characters.get(r.player))]
      this.detach(g)
      for (const q of this.members(g)) {
        delete q.guild
        delete q.guildRank
        game.note(q, g.name + ' wurde aufgelöst.')
      }
      this.groups.splice(this.groups.indexOf(g), 1)
      game.teams.returnDue()
      return this.refresh(g, recipients)
    }
    const q = this.characters.get(id)
    if (!q || q === p || q.guild !== g.id) return fail('Wähle ein anderes Gildenmitglied.')
    if (action === 'transfer') {
      p.guildRank = 3
      q.guildRank = 4
      for (const member of this.members(g)) game.note(member, q.name + ' führt jetzt die Gilde.')
    } else if (action === 'rank' && Number.isInteger(m.rank) && m.rank >= 1 && m.rank <= 3) {
      q.guildRank = m.rank
      game.note(q, 'Dein neuer Rang · ' + guildRanks[q.guildRank])
    } else return fail('Ungültiger Rang.')
    this.refresh(g)
  }
}
