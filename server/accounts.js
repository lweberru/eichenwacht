import { updateEligibility } from './dragonLoans.js'
import { heroProfile } from './heroProfiles.js'
import { editBalance } from '../client/spellBalance.js'
import { precipitationRates, weatherMinutes } from '../client/climate.js'
import { population } from './infoFeed.js'
import { gameDirectory } from '../client/gameDirectories.js'
import { deleteOwned, deletionRoster } from './deletion.js'
import { gameMaster } from './gm.js'
import { preferences, validLanguage, localPacket, prepareQuests } from './language.js'
import { hasCommand, isWhisper } from '../client/commands.js'
import { endTest } from './testProfile.js'
import { sleep } from './survival.js'
import { editSpawn } from './spawns.js'
import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import fs from 'node:fs'
import nacl from './vendor/nacl.cjs'
import { zone } from '../client/world.js'
import { accessories, equipped } from '../client/gear.js'
const kdf = promisify(scrypt)
const decode = (s) => new Uint8Array(Buffer.from(s, 'base64'))
const validLogin = /^[a-zA-Z0-9][a-zA-Z0-9_.-]{2,23}$/
const hash = async (p, s) => kdf(p, s, 64, { N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 })
const LIMIT = 6
const REMEMBER_TTL_MS = 30 * 24 * 60 * 60 * 1000
const REMEMBER_MAX_DEVICES = 6
const hashRememberToken = (token) => createHash('sha256').update(token).digest('hex')
const validRememberToken = (token) => typeof token === 'string' && /^[a-f0-9]{64}$/.test(token)
const RECOVERY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const normalizeRecovery = (code) =>
  typeof code === 'string' ? code.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^EW/, '') : ''
export function generateRecoveryCode() {
  const bytes = randomBytes(16)
  let raw = ''
  for (let i = 0; i < 16; i++) raw += RECOVERY_ALPHABET[bytes[i] % RECOVERY_ALPHABET.length]
  return 'EW-' + raw.match(/.{4}/g).join('-')
}
export function accounts({ learning, rewards, feedback, pulse, feed, stats, game, file, save, voices, stt, release, handoff, author }) {
  const drafting = new Set()
  const db = game.db
  function dashboard(period) {
    const traffic = stats.report()
    return { ...traffic, combat:game.combatStats.report(traffic.today,period) }
  }
  db.accounts ??= {}
  db.founder ??= Object.values(db.accounts).find((a) => a.admin)?.id
  const adminFile = file + '.admin-code'
  if (!Object.values(db.accounts).some((a) => a.admin) && !fs.existsSync(adminFile))
    fs.writeFileSync(adminFile, randomBytes(20).toString('hex') + '\n', { mode: 0o600, flag: 'wx' })
  // A roster may only replace the exact controller it advertised. These marks
  // are local to the server and never part of a save or a client request.
  const controllers = new WeakMap()
  const connections = new Set(),
    attempts = new Map(),
    registrations = new Map()
  const regLimit = Math.max(1, parseInt(process.env.REGISTER_LIMIT || '6', 10) || 6)
  let jobs = 0
  function rate(ip) {
    const now = Date.now()
    if (attempts.size > 256) for (const [k, v] of attempts) if (v.until < now) attempts.delete(k)
    if (!attempts.has(ip) || attempts.get(ip).until < now)
      attempts.set(ip, { count: 0, until: now + 60000 })
    return ++attempts.get(ip).count <= 24
  }
  function canRegister(ip) {
    const now = Date.now()
    if (registrations.size > 256) for (const [k, v] of registrations) if (v.until < now) registrations.delete(k)
    if (!registrations.has(ip) || registrations.get(ip).until < now)
      registrations.set(ip, { count: 0, until: now + 3_600_000 })
    return registrations.get(ip).count < regLimit
  }
  function noteRegistration(ip) {
    const entry = registrations.get(ip)
    if (entry) entry.count += 1
  }
  const list = () => Object.values(db.accounts)
  function status(a) {
    const now = Date.now()
    return {
      adminState: true,
      agents: game.agents.report(),
      planner: !!game.agents.planner,
      canDraft: !!author,
      worldEvent: game.events.snapshot(),
      worldBoss: game.hunts.snapshot(),
      leagueEnabled: db.league?.enabled!==false,
      leagueAgents: game.duels.league.agents.report(),
      leagueWaiting: game.duels.league.queue.size,
      leagueActive: [...game.duels.active].filter(m=>m.league).length,
      automaticEvents: game.events.data.enabled,
      founder: db.founder,
      canPromote: db.founder === a.id,
      rules: game.rules,
      climate: game.climate?.report(),
      combatAI: game.combatAI?.status(),
      worldExperience: game.experience?.status(),
      modelStore: game.modelStore?.status(),
      monsterAI: game.monsterAI?.status(),
      weather: game.weather,
      users: list().map((u) => ({
        id: u.id,
        name: u.name,
        admin: u.admin,
        blocked: u.blocked,
        mutedUntil: u.mutedUntil === -1 ? -1 : u.mutedUntil > now ? u.mutedUntil : 0,
        names: u.chars.map((k) => db.players[k].name),
        heroIds: u.chars.map((k) => db.players[k].id),
        online: u.chars.filter((k) => game.connected(db.players[k].id)).map((k) => db.players[k].name),
      })),
    }
  }
  game.onRest = p => {
    for(const c of connections) if(c.acc?.chars.some(k=>db.players[k]===p)) c.send({rested:p.id})
  }
  function refresh() {
    for (const c of connections) if (c.adminView && c.acc?.admin) c.send(status(c.acc))
  }
  function notifyFeedback() {
    const unread = feedback.unread()
    for (const peer of connections)
      if (peer.dashboard && peer.acc?.admin && !peer.acc.blocked && db.accounts[peer.acc.id] === peer.acc)
        peer.send({ unread })
  }
  function attach(sock, transmit, ip, noStats=false) {
    const send = (m) => {
      m = localPacket(m, session?.lang)
      session?.voice?.hear(m)
      return transmit(m)
    }
    const c = { send, sock }
    function syncPreferences() {
      if (c.browserLang && (c.explicit || !validLanguage(c.acc.lang))) {
        c.acc.lang = c.browserLang
        c.explicit = false
        save()
      }
      const current = preferences(c.acc, c.browserLang)
      if (session) {
        Object.assign(session, current)
        void prepareQuests(game, session)
      }
      return current
    }
    connections.add(c)
    let session,
      keys,
      busy = false,
      legacy = []
    c.communitySession = () => session
    c.inWorld = () => !!session && !session.away && !session.p.automated && game.online.get(session.p.id) === session
    function issue() {
      keys = nacl.box.keyPair()
      send({
        build: release.build,
        challenge: Buffer.from(keys.publicKey).toString('base64'),
        total: game.onlineCount,
        registration: game.rules.registration,
      })
    }
    function fail(error) {
      send({ accountError: error })
    }
    function issueRemember(a) {
      const now = Date.now()
      const raw = randomBytes(32).toString('hex')
      const h = hashRememberToken(raw)
      const active = (a.rememberTokens || []).filter((t) => t && t.until > now && typeof t.hash === 'string')
      active.push({ hash: h, until: now + REMEMBER_TTL_MS })
      a.rememberTokens = active.slice(-REMEMBER_MAX_DEVICES)
      c.rememberHash = h
      save()
      return raw
    }
    function revokeRemember(a, raw) {
      if (!a || !Array.isArray(a.rememberTokens)) return
      const targetHash = validRememberToken(raw) ? hashRememberToken(raw) : c.rememberHash
      if (!targetHash) return
      const next = a.rememberTokens.filter((t) => t && t.hash !== targetHash)
      if (next.length !== a.rememberTokens.length) {
        a.rememberTokens = next
        save()
      }
      if (c.rememberHash === targetHash) c.rememberHash = null
    }
    const offered = new Map()
    let deletion
    c.refreshRoster = () => {
      if (!session && !busy && !c.adminView && !c.feedbackOnly && !c.dashboard) roster()
    }
    function roster(asleep = false, recoveryCode, rememberToken, resuming = false) {
      const a = c.acc
      offered.clear()
      for (const key of a.chars) {
        const id = db.players[key].id
        const current = controllers.get(game.online.get(id))
        if (current) offered.set(id, current.mark)
      }
      deletion = { ticket: randomUUID(), roster: deletionRoster(db, a) }
      send({
        roster: true,
        learning: resuming ? undefined : learning?.view(a,noStats),
        community: rewards?.view(a),
        knowledgeEnabled: !!feed,
        deletionTicket: deletion.ticket,
        successors: db.founder === a.id
          ? list().filter(u => u !== a && u.admin && !u.blocked).map(({ id, name }) => ({ id, name }))
          : undefined,
        preferences: syncPreferences(),
        asleep: asleep === true || undefined,
        recoveryCode: recoveryCode || undefined,
        rememberToken: rememberToken || undefined,
        hasRecovery: !!a.recoveryHash,
        account: a.name,
        admin: !!a.admin,
        bootstrap: !list().some((u) => u.admin),
        limit: LIMIT,
        online: game.onlineCount,
        chars: a.chars
          .map((k) => db.players[k])
          .map((p) => ({
            id: p.id,
            name: p.name,
            communityTitle: p.communityTitle,
            color: p.color || 0,
            look: p.look,
            outfit: p.outfit,
            weapon: p.weapon,
            armorTier: equipped(p, 'armor')?.tier,
            accessories: accessories(p) || undefined,
            zone: zone(p),
            hp: Math.ceil(p.hp),
            gold: (p.death?.bag || p.bag).gold || 0,
            online: game.online.has(p.id) && !game.online.get(p.id).away,
            away: !!game.online.get(p.id)?.away,
            fallen: !!p.death,
          })),
        old: legacy
          .filter((k) => db.players[k])
          .map((k) => ({ name: db.players[k].name, id: db.players[k].id })),
      })
    }
    function leave(rest = false, disconnected = false) {
      if (session) {
        c.adminView = false
        session.voice?.close()
        session.stt?.close()
        game.leave(session, rest, disconnected)
        session = null
        save()
        refresh()
      }
    }
    function logout(reason, deleted = false) {
      c.adminView = false
      leave()
      c.directory = undefined
      c.previous = c.acc
      c.acc = null
      legacy = []
      deletion = undefined
      send({ logout: true, reason, deleted: deleted || undefined })
    }
    c.logout = logout
    c.stopTest = () => {
      if (session) endTest(game, session.p)
    }
    issue()
    sock.once('close', () => {
      connections.delete(c)
      leave(false, true)
    })
    function detach(active) {
      if (session !== active || busy) return false
      session.voice?.close()
      session.stt?.close()
      delete session.voice
      delete session.stt
      delete session.transfer
      // Do not call game.leave. The same player, party, duel and timers stay live.
      session = null
      logout('Die Figur wird jetzt auf einem anderen Gerät gespielt.')
      return true
    }
    function select(id, proof, takeover = false, resumed = false) {
      const a = c.acc
      const k = a.chars.find((t) => db.players[t].id === id)
      if (!k) return fail('Keine Berechtigung für diese Figur.')
      const active = game.online.get(id)
      const switching = active && !active.away
      if (switching) {
        const previous = controllers.get(active)
        if (
          !takeover ||
          !previous ||
          previous.account !== a.id ||
          offered.get(id) !== previous.mark ||
          !previous.detach(active)
        ) {
          roster()
          return fail('Diese Figur ist bereits online. Bitte prüfe die Auswahl und bestätige die Übernahme.')
        }
        session = active
        const fighter = session.match?.players.get(session)?.fighter
        for (const s of [session, fighter]) {
          if (!s) continue
          Object.assign(s, { send, dx: 0, dz: 0, run: false, goal: null })
          if (s.chart) s.chart.refresh = 0
        }
      } else {
        session = game.login(k, send)
        if (!session) return fail('Figur nicht verfügbar.')
        stats?.count('entries')
        if (c.directory) stats?.count('entries_' + c.directory)
      }
      const prefs = syncPreferences()
      if (c.browserLang) send({ preferences: prefs })
      session.demonstrate = noStats ? undefined : learning?.observer(a)
      game.adventureStats?.entry(session, noStats, resumed || switching)
      c.inputAt = Date.now()
      controllers.set(session, { mark: Symbol(), account: a.id, detach })
      offered.clear()
      handoff.revoke(a.id, id)
      if (typeof proof === 'string' && /^[A-Za-z0-9+/]{86}==$/.test(proof))
        session.transfer = { account: a.id, proof }
      c.adminView = false
      deletion = undefined
      if (voices) {
        session.voice = voices(session.p, transmit)
        send({ narration: true })
      }
      if (stt) {
        session.stt = stt(session.p, transmit)
        send({ dictation: true })
      }
      game.sendSnapshot(session)
      if (switching) {
        const trade = game.trading.activeFor(id)
        if (trade) send({ tradeState: game.trading.view(trade, id) })
        const invite = game.trading.inviteFor(id)
        if (invite)
          send({ tradeInvite: { id: invite.id, from: invite.from, name: invite.fromName, until: invite.until } })
        if (game.events.data.active) game.events.announce('join', send)
        if (game.hunts.boss) game.hunts.announce(game.hunts.boss, 'join', send)
      }
      refresh()
      return
    }
    function invalidateLogins(owner) {
      owner.rememberTokens = []
      handoff.revoke(owner.id)
      for (const peer of connections)
        if (peer !== c && peer.acc === owner) peer.logout('Passwort geändert. Bitte erneut anmelden.')
    }
    async function changePassword(input) {
      const owner = c.acc
      const valid = () => c.acc === owner && db.accounts[owner.id] === owner && !owner.blocked && !session
      if (!valid()) return fail('Bitte erneut anmelden.')
      const { currentPassword, password } = input
      if (typeof currentPassword !== 'string' || currentPassword.length < 12 || currentPassword.length > 128)
        return fail('Gib dein aktuelles Passwort ein.')
      if (typeof password !== 'string' || password.length < 12 || password.length > 128 || password === currentPassword)
        return fail('Wähle ein anderes Passwort mit 12–128 Zeichen.')
      const stored = owner.hash
      jobs++
      try {
        const check = await hash(currentPassword, owner.salt)
        if (!timingSafeEqual(check, Buffer.from(stored, 'hex'))) return fail('Aktuelles Passwort ungültig.')
        const salt = randomBytes(24).toString('hex')
        const next = await hash(password, salt)
        if (sock.readyState !== 1) return
        if (!valid() || owner.hash !== stored) return fail('Bitte erneut anmelden.')
        owner.salt = salt
        owner.hash = next.toString('hex')
        invalidateLogins(owner)
        save()
        send({ passwordChanged: true })
      } finally {
        jobs--
      }
    }
    async function erase(input) {
      const owner = c.acc
      const valid = () => owner && c.acc === owner && db.accounts[owner.id] === owner &&
        !owner.blocked && !session && deletion && input.ticket === deletion.ticket &&
        deletion.roster === deletionRoster(db, owner)
      const stale = 'Die Auswahl hat sich geändert. Öffne die Figurenauswahl erneut.'
      if (!valid()) return fail(stale)
      if (typeof input.password !== 'string' || input.password.length < 12 || input.password.length > 128)
        return fail('Gib dein aktuelles Passwort ein.')
      const stored = owner.hash
      jobs++
      let check
      try {
        check = await hash(input.password, owner.salt)
      } finally {
        jobs--
      }
      // A second device can log in, change a password, or alter the roster during scrypt.
      if (sock.readyState !== 1) return
      if (!valid() || owner.hash !== stored) return fail(stale)
      if (!timingSafeEqual(check, Buffer.from(stored, 'hex'))) return fail('Aktuelles Passwort ungültig.')
      const problem = deleteOwned(game, owner, input, save)
      if (problem) return fail(problem)
      learning?.forget(owner, input.op === 'deleteAccount')
      deletion = undefined
      if (input.op === 'deleteAccount') {
        rewards?.forget(owner)
        try { feedback?.forget(owner.id) } catch { console.warn('Feedback-Löschung ausstehend.') }
        handoff.revoke(owner.id)
        for (const peer of connections)
          if (peer.acc === owner) peer.logout('Dein Konto wurde gelöscht.', true)
      } else {
        handoff.revoke(owner.id, input.id)
        roster()
        for (const peer of connections) if (peer !== c && peer.acc === owner) peer.refreshRoster()
      }
      refresh()
    }
    async function secret(m, attempt) {
      if (!rate(ip) || jobs >= 2) return fail('Bitte warte einen Moment und versuche es erneut.')
      let input
      try {
        const raw = nacl.box.open(decode(m.box), decode(m.nonce), decode(m.pub), keys.secretKey)
        if (!raw) throw Error()
        input = JSON.parse(Buffer.from(raw).toString('utf8'))
      } catch {
        return fail('Anmeldung ungültig. Bitte erneut versuchen.')
      } finally {
        issue()
      }
      if (!input || typeof input !== 'object') return fail('Ungültige Eingabe.')
      if (!c.acc) c.directory = gameDirectory(input.directory)
      if (!c.acc && input.op === 'login') { attempt.login = true; pulse?.add('logins') }
      if (!c.acc && validLanguage(input.lang)) {
        c.browserLang = input.lang
        c.explicit = input.explicitLang === true
      }
      if (c.acc) {
        if (input.op === 'changePassword') return changePassword(input)
        if (input.op === 'deleteCharacter' || input.op === 'deleteAccount') return erase(input)
        if (input.op === 'newRecovery') {
          const owner = c.acc
          const replyErr = (msg) =>
            session ? send({ recoveryResult: { error: msg } }) : fail(msg)
          if (typeof input.password !== 'string' || input.password.length < 12 || input.password.length > 128)
            return replyErr('Gib dein aktuelles Passwort ein.')
          jobs++
          let checkKey, recSalt, recHash, newCode
          try {
            checkKey = await hash(input.password, owner.salt)
            if (c.acc !== owner || db.accounts[owner.id] !== owner) return
            if (!timingSafeEqual(checkKey, Buffer.from(owner.hash, 'hex')))
              return replyErr('Aktuelles Passwort ungültig.')
            newCode = generateRecoveryCode()
            recSalt = randomBytes(24).toString('hex')
            recHash = (await hash(normalizeRecovery(newCode), recSalt)).toString('hex')
          } finally {
            jobs--
          }
          if (sock.readyState !== 1 || c.acc !== owner || db.accounts[owner.id] !== owner) return
          c.acc.recoverySalt = recSalt
          c.acc.recoveryHash = recHash
          save()
          if (session) send({ recoveryResult: { code: newCode, hasRecovery: true } })
          else roster(false, newCode)
          return
        }
        if (
          session ||
          input.op !== 'activate' ||
          list().some((a) => a.admin) ||
          !fs.existsSync(adminFile)
        )
          return fail('Einrichtung bereits abgeschlossen.')
        const code = fs.readFileSync(adminFile, 'utf8').trim()
        if (typeof input.code !== 'string' || input.code !== code)
          return fail('Einrichtungscode ungültig.')
        db.founder = c.acc.id
        c.acc.admin = true
        updateEligibility(game, c.acc)
        save()
        fs.unlinkSync(adminFile)
        roster()
        for (const peer of connections) if (peer !== c && peer.acc) peer.send({ role: peer.acc.admin })
        return
      }
      if (input.op === 'remember') {
        if (!validRememberToken(input.token)) return send({ rememberInvalid: true })
        const h = hashRememberToken(input.token)
        const now = Date.now()
        const owner = list().find(
          (u) => !u.blocked && Array.isArray(u.rememberTokens) && u.rememberTokens.some((t) => t?.hash === h && t.until > now),
        )
        if (!owner) return send({ rememberInvalid: true })
        // Refresh sliding 30-day device window & prune expired entries
        owner.rememberTokens = owner.rememberTokens
          .filter((t) => t && t.until > now)
          .map((t) => (t.hash === h ? { hash: h, until: now + REMEMBER_TTL_MS } : t))
        c.acc = owner
        c.rememberHash = h
        if (Array.isArray(input.legacy))
          legacy = [
            ...new Set(
              input.legacy.filter(
                (k) => typeof k === 'string' && /^[a-f0-9]{64}$/.test(k) && db.players[k],
              ),
            ),
          ]
        save()
        roster()
        refresh()
        return
      }
      if (input.op === 'resume') {
        const ticket = handoff.take(input.token)
        const owner = ticket && db.accounts[ticket.account]
        if (!owner || owner.blocked || !owner.chars.some((k) => db.players[k]?.id === ticket.character))
          return fail('Der Server wurde aktualisiert. Bitte melde dich erneut an.')
        c.acc = owner
        roster(false, undefined, undefined, true)
        return select(ticket.character, input.proof, false, true)
      }
      if (input.op === 'resetPassword') {
        const { name, code, password } = input
        const normCode = normalizeRecovery(code)
        if (
          typeof name !== 'string' ||
          !validLogin.test(name) ||
          normCode.length < 16 ||
          typeof password !== 'string' ||
          password.length < 12 ||
          password.length > 128
        )
          return fail('Kontoname, gültiger Wiederherstellungscode und neues Passwort (12–128 Zeichen) erforderlich.')
        const target = list().find((u) => u.name.toLowerCase() === name.toLowerCase())
        const previousPassword = target?.hash
        const previousRecovery = target?.recoveryHash
        const recSalt = target?.recoverySalt || randomBytes(24).toString('hex')
        jobs++
        let checkRec, nextSalt, nextHash, nextCode, nextRecSalt, nextRecHash
        try {
          checkRec = await hash(normCode, recSalt)
          if (!target || !target.recoveryHash || !timingSafeEqual(checkRec, Buffer.from(target.recoveryHash, 'hex')))
            return fail('Konto oder Wiederherstellungscode ungültig.')
          if (target.blocked) return fail('Dieses Konto wurde gesperrt.')
          nextSalt = randomBytes(24).toString('hex')
          nextHash = (await hash(password, nextSalt)).toString('hex')
          nextCode = generateRecoveryCode()
          nextRecSalt = randomBytes(24).toString('hex')
          nextRecHash = (await hash(normalizeRecovery(nextCode), nextRecSalt)).toString('hex')
        } finally {
          jobs--
        }
        if (sock.readyState !== 1) return
        if (db.accounts[target.id] !== target || target.blocked || target.hash !== previousPassword || target.recoveryHash !== previousRecovery)
          return fail('Konto oder Wiederherstellungscode ungültig.')
        target.salt = nextSalt
        target.hash = nextHash
        target.recoverySalt = nextRecSalt
        target.recoveryHash = nextRecHash
        invalidateLogins(target)
        save()
        c.acc = target
        roster(false, nextCode)
        refresh()
        return
      }
      const { name, password, op } = input
      if (
        typeof name !== 'string' ||
        !validLogin.test(name) ||
        typeof password !== 'string' ||
        password.length < 12 ||
        password.length > 128
      )
        return fail('Kontoname mit 3–24 Zeichen und Passwort mit 12–128 Zeichen erforderlich.')
      const find = () => list().find((u) => u.name.toLowerCase() === name.toLowerCase())
      let a = find()
      const salt = a?.salt || randomBytes(24).toString('hex')
      let issuedRecovery
      if (op === 'register') {
        if (!game.rules.registration) return fail('Die Registrierung ist geschlossen.')
        if (!canRegister(ip)) return fail('Zu viele Registrierungen von dieser Verbindung. Bitte versuche es später erneut.')
        if (a) return fail('Kontoname bereits vergeben.')
      }
      jobs++
      let key, recSalt, recHash
      try {
        key = await hash(password, salt)
        if (op === 'register') {
          issuedRecovery = generateRecoveryCode()
          recSalt = randomBytes(24).toString('hex')
          recHash = (await hash(normalizeRecovery(issuedRecovery), recSalt)).toString('hex')
        }
      } finally {
        jobs--
      }
      if (sock.readyState !== 1) return
      if (op === 'register') {
        if (!game.rules.registration) return fail('Die Registrierung ist geschlossen.')
        if (find()) return fail('Kontoname bereits vergeben.')
        a = {
          id: randomUUID(),
          name,
          salt,
          hash: key.toString('hex'),
          recoverySalt: recSalt,
          recoveryHash: recHash,
          chars: [],
          admin: false,
          blocked: false,
        }
        if (rewards && !rewards.register(a, input.invite, ip, c.previous)) return send({ inviteError: true })
        db.accounts[a.id] = a
        noteRegistration(ip)
        stats?.count('registrations')
        if (c.directory) stats?.count('registrations_' + c.directory)
        save()
      } else if (op !== 'login' || !a || db.accounts[a.id] !== a || !timingSafeEqual(key, Buffer.from(a.hash, 'hex')))
        return fail('Konto oder Passwort ungültig.')
      if (a.blocked) return fail('Dieses Konto wurde gesperrt.')
      if (input.feedback === true && op === 'login' && feedback) {
        c.feedbackOnly = true
        c.acc = a
        return send({ feedbackLogin: true, mine: feedback.mine(a.id) })
      }
      if (input.dashboard === true && op === 'login') {
        if (!a.admin) return fail('Nur für Administratoren.')
        if (input.turmwache !== undefined) {
          // A fresh dashboard login, without a persistent dashboard session.
          const code = feed?.operatorLogin(a, input.turmwache)
          if (!code) return fail('Nur für die Administration des verbundenen Betriebszugangs.')
          return send({ turmwache: code })
        }
        c.dashboard = true
        c.acc = a
        return send({ traffic: dashboard(7), readers: feed?.list(), unread: feedback?.unread() })
      }
      c.acc = a
      if (Array.isArray(input.legacy))
        legacy = [
          ...new Set(
            input.legacy.filter(
              (k) => typeof k === 'string' && /^[a-f0-9]{64}$/.test(k) && db.players[k],
            ),
          ),
        ]
      roster(false, issuedRecovery, input.remember === true ? issueRemember(a) : undefined)
      refresh()
    }
    async function draft(m) {
      const owner = c.acc, active = session,
        request = m.request
      if (!Number.isSafeInteger(request)) return fail('Ungültige Entwurfsanfrage.')
      const answer = (data) => {
        if (
          connections.has(c) &&
          c.acc === owner &&
          owner.admin &&
          !owner.blocked &&
          c.adminView &&
          session === active
        )
          send({ agentDraft: { request, ...data } })
      }
      if (!author) return answer({ error: 'Für KI-Entwürfe ist kein Modell eingerichtet.' })
      if (drafting.has(owner.id)) return answer({ error: 'Ein Entwurf wird bereits erstellt.' })
      drafting.add(owner.id)
      try {
        const { name, hint, profile, ethic } = m
        answer(await author({ name, hint, profile, ethic }))
      } catch {
        answer({ error: 'Der Entwurf ist fehlgeschlagen. Versuche es erneut.' })
      } finally {
        drafting.delete(owner.id)
      }
    }
    function admin(m) {
      if (!c.acc?.admin) return fail('Verwaltung nur für Administratoren.')
      if (m.action === 'close') {
        c.adminView = false
        return
      }
      if (session && (session.match || session.away || game.online.get(session.p.id) !== session))
        return fail('Verwaltung gerade nicht verfügbar.')
      c.adminView = !['spawns', 'spawn', 'removeSpawn'].includes(m.action)
      const target =
        typeof m.id === 'string' && Object.hasOwn(db.accounts, m.id) ? db.accounts[m.id] : null
      if (m.action === 'agentDraft') return draft(m)
      if (m.action === 'spawns') return send({ spawnState: db.spawns })
      if (['agentSave', 'agentOn', 'agentOff', 'agentWake', 'agentSleep'].includes(m.action)) {
        const problem = game.agents.manage(m)
        if (problem) return fail(problem)
      } else if (m.action === 'spawn' || m.action === 'removeSpawn') {
        const problem = editSpawn(game, m)
        if (problem) return fail(problem)
      } else if (['promote', 'demote'].includes(m.action)) {
        if (
          c.acc.id !== db.founder ||
          !target ||
          target.id === db.founder ||
          target.blocked ||
          target.admin === (m.action === 'promote')
        )
          return fail('Nur der erste Admin kann andere aktive Konten ernennen oder abberufen.')
        target.admin = m.action === 'promote'
        updateEligibility(game, target)
        for (const peer of connections)
          if (peer.acc === target) {
            peer.adminView = false
            if (!target.admin) peer.stopTest()
            peer.send({ role: target.admin })
          }
      } else if (m.action === 'startBoss') {
        const problem = game.hunts.startBoss(m.id)
        if (problem) return fail(problem)
      } else if (m.action === 'startEvent') {
        const problem = game.events.start(m.id, m.grade, m.elite === true)
        if (problem) return fail(problem)
      } else if (m.action === 'stopEvent') {
        if (!game.events.data.active || m.id !== game.events.data.active.id)
          return fail('Dieses Ereignis ist bereits beendet. Bitte aktualisieren.')
        game.events.finish('stopped')
      } else if (m.action === 'modelSelect' || m.action === 'modelFreeze') {
        if (!game.modelStore) return fail('Modellverwaltung nicht verfügbar.')
        try {
          game.modelStore.change(m.action, m.id, m.revision)
        } catch {
          return fail('Wechsel nicht möglich. Auswahl und Sperre prüfen und Ansicht aktualisieren.')
        }
      } else if (m.action === 'worldLearning') {
        if (!game.experience?.switch(m.id)) return fail('Ungültige Einstellung.')
      } else if (m.action === 'monsterMode') {
        if (!game.monsterAI || !game.combatAI?.status().enabled || !['on', 'off'].includes(m.id))
          return fail('Ungültige Einstellung.')
        game.monsterAI.switch(m.id === 'on')
      } else if (m.action === 'combatMode') {
        if (!game.combatAI || !['on', 'off'].includes(m.id)) return fail('Ungültige Einstellung.')
        game.combatAI.switch(m.id === 'on')
      } else if (m.action === 'leagueActivity') {
        if(!game.duels.league.agents.configure(m.settings))return fail('Ungültige Einstellung.')
      } else if (m.action === 'leagueTry') {
        if(!['1','2','4'].includes(m.id))return fail('Ungültige Einstellung.')
        if(!game.duels.league.agents.attempt(Number(m.id)))
          return fail('Keine freie, passende Paarung. Prüfe Liga, Warteschlange und verfügbare KI.')
      } else if (m.action === 'leagueMode') {
        if (!['on','off'].includes(m.id)) return fail('Ungültige Einstellung.')
        game.duels.league.setEnabled(m.id==='on')
      } else if (m.action === 'automaticEvents') {
        if (!['on', 'off'].includes(m.id)) return fail('Ungültige Einstellung.')
        game.events.data.enabled = m.id === 'on'
      } else if (m.action === 'announce') {
        if (typeof m.text !== 'string' || !m.text.trim()) return fail('Text fehlt.')
        game.broadcast({ log: 'Weltmeldung · ' + m.text.trim().slice(0, 170), tone: 'gold' })
      } else if (m.action === 'spellBalance') {
        if(!editBalance(game.rules,m))return fail('Ungültige oder veraltete Zauberwerte. Bitte neu laden.')
        db.settings = { ...game.rules }
      } else if (m.action === 'climate') {
        if (!game.climate?.change(m,session?.p)) return fail('Ungültige Wetterwahl oder kein Standort im Freien.')
      } else if (m.action === 'rules') {
        // Older admin tabs do not send the two optional controls.
        const { precipitation = game.rules.precipitation, weatherInterval = game.rules.weatherInterval } = m
        if (
          typeof m.pvp !== 'boolean' ||
          typeof m.registration !== 'boolean' ||
          !Number.isInteger(m.harvest) ||
          m.harvest < 1 ||
          m.harvest > 5 ||
          !precipitationRates.includes(precipitation) ||
          !weatherMinutes.includes(weatherInterval) ||
          !['auto', 'sun', 'wind', 'rain', 'storm'].includes(m.weather)
        )
          return fail('Ungültige Weltregeln.')
        Object.assign(game.rules, {
          pvp: m.pvp,
          harvest: m.harvest,
          weather: m.weather,
          precipitation,
          weatherInterval,
          registration: m.registration,
        })
        db.settings = { ...game.rules }
        game.climate?.invalidate()
        game.broadcast({
          log: 'Weltregeln aktualisiert · PvP ' + (m.pvp ? 'an' : 'aus') + ' · Ertrag ×' + m.harvest,
          tone: 'gold',
        })
      } else if (m.action === 'mute' || m.action === 'unmute') {
        if (!target || target.admin) return fail('Konto nicht verfügbar.')
        if (m.action === 'unmute') {
          delete target.mutedUntil
          for (const k of target.chars) {
            const p = db.players[k]
            if (p) game.note(p, 'Deine Chat-Stummschaltung wurde aufgehoben.', 'gold')
          }
        } else {
          const mins = m.minutes === 0 ? 0 : Math.max(1, Math.min(43200, parseInt(m.minutes, 10) || 60))
          target.mutedUntil = mins === 0 ? -1 : Date.now() + mins * 60_000
          const note =
            mins === 0
              ? 'Dein Konto wurde dauerhaft für den Chat stummgeschaltet.'
              : `Dein Konto wurde für ${mins} Minuten für den Chat stummgeschaltet.`
          for (const k of target.chars) {
            const p = db.players[k]
            if (p) game.note(p, note, 'bad')
          }
        }
      } else if (['kick', 'block', 'unblock'].includes(m.action)) {
        if (!target || target.admin) return fail('Konto nicht verfügbar.')
        if (m.action !== 'unblock') handoff.revoke(target.id)
        if (m.action !== 'kick') {
          target.blocked = m.action === 'block'
          updateEligibility(game, target)
          if (target.blocked) target.rememberTokens = []
        }
        if (m.action !== 'unblock')
          for (const peer of connections)
            if (peer.acc === target)
              peer.logout(target.blocked ? 'Konto gesperrt.' : 'Vom Server abgemeldet.')
        if (m.action !== 'unblock')
          for (const k of target.chars) {
            const session = game.online.get(db.players[k].id)
            if (session?.away) game.leave(session, true)
          }
      } else if (m.action === 'backup') {
        fs.writeFileSync(file + '.backup.tmp', JSON.stringify(db), { mode: 0o600 })
        fs.renameSync(file + '.backup.tmp', file + '.backup')
      } else if (m.action !== 'list') return fail('Unbekannter Befehl.')
      if (m.action !== 'list') {
        db.audit ??= []
        db.audit.push({
          at: Date.now(),
          by: c.acc.id,
          action: m.action,
          target:
            target?.id ||
            (!c.adminView ||
            ['agentSave', 'agentOn', 'agentOff', 'agentWake', 'agentSleep', 'startBoss', 'startEvent', 'stopEvent', 'leagueMode', 'leagueTry', 'automaticEvents', 'combatMode', 'monsterMode', 'modelSelect', 'modelFreeze', 'worldLearning'].includes(
              m.action,
            )
              ? m.id
              : undefined),
        })
        db.audit = db.audit.slice(-100)
        save()
        if (!c.adminView) return send({ spawnState: db.spawns, changed: m.id })
        send({ adminOK: true })
      }
      refresh()
    }
    return async (m) => {
      if (!m || typeof m !== 'object' || busy) return
      try {
        // A dashboard connection may read aggregates and manage reader access, never enter or manage the game.
        if (c.dashboard) {
          if (!c.acc?.admin || c.acc.blocked || db.accounts[c.acc.id] !== c.acc)
            return fail('Nur für Administratoren.')
          if (m.op === 'recommendations' && rewards) return send({ recommendations: rewards.report(true) })
          if (m.op === 'feedbackReport' && feedback) {
            try {
              const report = feedback.report(m)
              if (m.mark) notifyFeedback()
              return send({ feedbackReport: report })
            } catch { return send({ feedbackError: 'report' }) }
          }
          if (m.op === 'reader' && feed) {
            try { return send(feed.change(c.acc, m.action, m.name)) }
            catch { return send({ readerError: true }) }
          }
          if (m.op !== 'traffic') return fail('Nur für Administratoren.')
          return send({ traffic: dashboard(m.period), readers: feed?.list() })
        }
        if (m.op === 'feedbackReport' || m.op === 'recommendations') return fail('Nur für Administratoren.')
        if (m.op === 'feedbackSubmit' && feedback) {
          if (c.acc && (!c.feedbackOnly || c.acc.blocked || db.accounts[c.acc.id] !== c.acc))
            return fail('Bitte erneut anmelden.')
          if (Boolean(c.acc) !== (m.account === true)) return fail('Bitte erneut anmelden.')
          try {
            const result = feedback.submit(m, ip, c.acc)
            if (c.acc && result.saved && rewards) {
              rewards.rate(c.acc)
              save()
            }
            notifyFeedback()
            return send({ feedbackResult: result })
          } catch (e) {
            return send({ feedbackError: e.message === 'limit' ? 'limit' : 'invalid' })
          }
        }
        if (c.feedbackOnly) return fail('Nur für Feedback.')
        if (m.op === 'secret') {
          busy = true
          const attempt = {}
          try { await secret(m, attempt) } catch (e) {
            if (attempt.login) pulse?.add('errors')
            throw e
          }
          return
        }
        const a = c.acc
        if (!a || a.blocked) return fail('Bitte zuerst anmelden.')
        if (m.op === 'learning' && learning && !session && db.accounts[a.id] === a) {
          const saved = learning.choose(a,m,noStats)
          roster()
          if (!saved) return fail('Bitte versuche es erneut.')
          return
        }
        if (m.op === 'community' && rewards && !session && db.accounts[a.id] === a) {
          if (m.action === 'claim' || m.action === 'title') {
            const title = m.action === 'title' ? (typeof m.title === 'string' ? m.title : null) : undefined
            if (!rewards.claim(a, m.id, title)) return send({ communityError: true })
            save()
          }
          return roster()
        }
        if (m.op === 'knowledge' && feed && !session && db.accounts[a.id] === a) {
          if (c.lastPair && Date.now() - c.lastPair < 1000 && m.action === 'issue') return fail('Bitte kurz warten.')
          c.lastPair = Date.now()
          try { return send(feed.personal(a, m.action)) }
          catch { return fail('Freigabe nicht verfügbar.') }
        }
        if (m.op === 'heroProfile') {
          if (!Number.isSafeInteger(m.serial) || typeof m.id !== 'string' || m.id.length > 100) return
          if (!c.inWorld() || controllers.get(session)?.detach !== detach) return
          return send({ heroProfile:heroProfile(game, a, session, m, save), serial:m.serial, owner:session.p.id })
        }
        if (m.op === 'preferences') {
          if (validLanguage(m.lang)) a.lang = m.lang
          if (typeof m.translateChat === 'boolean') a.translateChat = m.translateChat
          const current = syncPreferences()
          save()
          return send({ preferences: current })
        }
        if (session?.match && ['sleep', 'gm', 'read'].includes(m.op) && !(session.match.preview && m.op==='gm' && m.complete===true))
          return fail('Beende zuerst das Duell.')
        if ((m.op === 'sleep' || (m.op === 'logout' && m.sleep===true && !session?.match)) && session) {
          if (sleep(game, session)) {
            game.completeOnboarding(session.p, 'sleep')
            leave(true)
            if(m.op==='logout'){
              revokeRemember(a,m.token)
              logout('Abgemeldet.')
            }else roster(true)
          }
          return
        }
        if (m.op === 'logout') {
          revokeRemember(a, m.token)
          logout('Abgemeldet.')
          return
        }
        if (m.op === 'roster') {
          c.adminView = false
          leave()
          roster()
          return
        }
        if (m.op === 'gm' || (['chat', 'guildChat'].includes(m.op) && hasCommand(m.text) &&
          !(m.op === 'chat' && isWhisper(m.text)))) {
          if (!a.admin) return send({ gm: { error: 'Nur für Administratoren.' } })
          if (m.op !== 'gm' && !session) return fail('Bitte zuerst eine Figur auswählen.')
          const response = gameMaster(game, a, session, m, save)
          send(response)
          if (response.gm.message && !session) refresh()
          return
        }
        if (m.op === 'admin') {
          return admin(m)
        }
        if (session) {
          if (m.op === 'read') return session.voice?.read(m, session.lang)
          if (m.op === 'stt') return session.stt?.hear(m, session.lang)
          if ((m.op === 'move' && (m.dx || m.dz || m.stop)) ||
              ['act', 'chat', 'cast', 'attack', 'interact'].includes(m.op)) c.inputAt = Date.now()
          if(m.op==='move' && !session.noStats){
            if(m.menu===true) session.menuAt??=game.now
            else delete session.menuAt
          }
          game.handle(session, m)
          return
        }
        if (m.op === 'import' || m.op === 'create') {
          if (a.chars.length >= LIMIT) return fail('Alle Plätze sind belegt.')
          const k = randomUUID()
          if (m.op === 'import') {
            const old = legacy.find((t) => db.players[t]?.id === m.id)
            if (!old) return fail('Diese Figur steht nicht zur Übernahme bereit.')
            db.players[k] = db.players[old]
            delete db.players[old]
          } else {
            const name = typeof m.name === 'string' ? m.name.trim().replace(/ +/g, ' ') : ''
            if (!/^[\p{L}][\p{L}0-9 -]{2,17}$/u.test(name))
              return fail('Figurenname mit 3–18 Zeichen wählen.')
            if (Object.values(db.players).some((p) => p.name.toLowerCase() === name.toLowerCase()))
              return fail('Figurenname bereits vergeben.')
            game.create(
              k,
              name,
              Number.isInteger(m.color) && m.color >= 0 && m.color < 5 ? m.color : 0,
              m.look,
            )
          }
          a.chars.push(k)
          if (m.op === 'create' && !noStats) game.adventureStats?.start(db.players[k])
          if (m.op === 'create') rewards?.start(a, db.players[k])
          rewards?.ensureCode(a)
          save()
          roster()
          refresh()
          return
        }
        if (m.op === 'select') return select(m.id, m.proof, m.takeover === true)
      } catch (e) {
        console.error('Kontovorgang fehlgeschlagen:', e.name)
        fail('Vorgang fehlgeschlagen.')
      } finally {
        busy = false
      }
    }
  }
  attach.sampleRewards = () => rewards.sample(connections)
  attach.population = () => population(connections, db.accounts, Date.now())
  return attach
}
