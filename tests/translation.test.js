import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { gameMaster } from '../server/gm.js'
import { chatTranslator, questTranslator } from '../server/translation.js'
import { isWhisper } from '../client/commands.js'
import { englishHelp } from '../client/gmData.js'
import { t } from '../client/i18n.js'
import { biases } from '../client/agents.js'

const model = {
  OPENAI_API_KEY: 'test',
  OPENAI_MODEL: 'test-model',
  OPENAI_BASE_URL: 'https://example.invalid/v1/',
}
const answer = (translation) =>
  Response.json({ choices: [{ message: { content: JSON.stringify({ translation }) } }] })
const settle = () => new Promise((resolve) => setImmediate(resolve))

function setup(request) {
  const game = new Game({ spawns: [] })
  game.translate = chatTranslator(request ? model : {}, request)
  const join = (name, lang) => {
    if (!game.db.players[name]) game.create(name, name)
    const inbox = []
    return Object.assign(game.login(name, (m) => {
      if (m.chat || m.whisper || m.guildChat) inbox.push(m)
    }), { lang, inbox })
  }
  const de = join('Hanna', 'de')
  const en = join('Winter Rose', 'en')
  const other = join('Aurel', 'en')
  const say = (s, text, channel = {}) => {
    game.now += 1400
    game.handle(s, { op: 'chat', text, ...channel })
  }
  return { game, de, en, other, say, join }
}

test('Kurze Zurufe werden auch ohne Modell in beide Richtungen übersetzt. Namen und Original bleiben erhalten.', () => {
  const { game, de, en, other, say } = setup()
  other.translateChat = false
  say(de, 'Hallo Winter Rose!')
  assert.deepEqual(en.inbox[0], {
    id: de.p.id, name: 'Hanna', chat: 'Hello Winter Rose!', original: 'Hallo Winter Rose!', translatedFrom: 'de',
  })
  assert.deepEqual(de.inbox, other.inbox)
  assert.equal(de.inbox[0].original, undefined)
  say(en, 'Where is Lichtfurt?')
  assert.equal(de.inbox.at(-1).chat, 'Wo ist Lichtfurt?')
  assert.equal(de.inbox.at(-1).translatedFrom, 'en')
  say(en, 'Ich brauche Hilfe!')
  assert.equal(de.inbox.at(-1).original, undefined)
  say(de, 'Schwerer Nebel zieht durchs Tal.')
  assert.equal(en.inbox.at(-1).chat, 'Schwerer Nebel zieht durchs Tal.')
  assert.doesNotMatch(JSON.stringify(game.db), /Hallo Winter Rose/)
})

test('Die Übersetzung im Weltchat wird geteilt, maskiert Namen und Zahlen und wahrt die Reihenfolge.', async () => {
  const pending = Promise.withResolvers()
  const calls = []
  const { de, en, other, say } = setup((url, options) => {
    calls.push({ url, options })
    return pending.promise
  })
  const text = 'Winter Rose wartet mit 25 Pfeilen bei Nele in Dornhafen.'
  say(de, text)
  say(de, 'Folge mir!')
  assert.equal(de.inbox.length, 2)
  assert.equal(en.inbox.length, 0)
  assert.equal(calls.length, 1)
  const { url, options } = calls[0]
  assert.equal(url, 'https://example.invalid/v1/chat/completions')
  assert.equal(options.redirect, 'error')
  assert.ok(options.signal instanceof AbortSignal)
  const { model: selected, messages } = JSON.parse(options.body)
  assert.equal(selected, model.OPENAI_MODEL)
  assert.deepEqual(JSON.parse(messages[1].content), { text: '[0] wartet mit [1] Pfeilen bei [2] in [3].' })
  assert.doesNotMatch(options.body, /Hanna|Winter Rose|Aurel|Nele|Dornhafen/)
  pending.resolve(answer('[0] is waiting with [1] arrows by [2] in [3].'))
  await settle()
  assert.deepEqual(en.inbox, other.inbox)
  assert.deepEqual(en.inbox.map((m) => m.chat), [
    'Winter Rose is waiting with 25 arrows by Nele in Dornhafen.', 'Follow me!',
  ])
  say(de, 'Aurel wartet mit 12 Pfeilen bei Kuno in Falkenfels.')
  assert.equal(calls.length, 1)
  assert.equal(en.inbox.at(-1).chat, 'Aurel is waiting with 12 arrows by Kuno in Falkenfels.')
})

test('Flüstern und Antworten bleiben privat. Erst die zugestellte Nachricht setzt das Antwortziel.', async () => {
  const pending = Promise.withResolvers()
  const { game, de, en, other, say, join } = setup(() => pending.promise)
  for (const prefix of ['/w', '/f', '/flüstern', '/r', '/whisper', '/reply']) {
    assert.ok(isWhisper(prefix + ' Aurel Hallo'))
    assert.ok(!isWhisper(prefix + ' Aurel Hallo\n/item Holz 2'))
  }
  assert.ok(!isWhisper('/wert Stärke 90'))
  say(de, '/whisper "Winter Rose" Wo bist du?')
  assert.equal(en.inbox[0].whisper, 'Where are you?')
  assert.equal(en.inbox[0].dir, 'in')
  assert.equal(de.inbox[0].whisper, 'Wo bist du?')
  say(en, '/reply On my way!')
  assert.equal(de.inbox.at(-1).whisper, 'Bin unterwegs!')
  say(de, '/w Aurel Im Turm wartet ein Troll.')
  assert.equal(other.lastWhisper, undefined)
  game.leave(other)
  const fresh = join(other.p.name, 'en')
  pending.resolve(answer('A troll is waiting in the tower.'))
  await settle()
  assert.equal(other.inbox.length + fresh.inbox.length, 0)
  assert.equal(en.inbox.length, 2)
  assert.doesNotMatch(JSON.stringify(game.db), /Troll|Where are you\?/)
})

test('Berechtigung für Gildenchat wird bei Eingang und nach der Übersetzung geprüft. Keine privaten Cachetreffer.', async () => {
  const pending = Promise.withResolvers()
  let requests = 0
  const { game, de, en, other, say } = setup(() => {
    requests++
    return requests === 1 ? pending.promise : answer('We attack at midnight.')
  })
  game.db.guilds.push({ id: 'guild' })
  de.p.guild = en.p.guild = 'guild'
  const channel = { op: 'guildChat', guild: 'guild' }
  const text = 'Um Mitternacht greifen wir an.'
  say(de, text, channel)
  delete en.p.guild
  other.p.guild = 'guild'
  pending.resolve(answer('We attack at midnight.'))
  await settle()
  assert.equal(en.inbox.length + other.inbox.length, 0)
  assert.ok(!en.chatAuthors?.has(de.p.id) && !other.chatAuthors?.has(de.p.id))
  say(de, text, channel)
  await settle()
  assert.equal(requests, 2)
  assert.equal(en.inbox.length, 0)
  assert.ok(other.chatAuthors.has(de.p.id))
  assert.deepEqual(other.inbox, [{
    guildChat: 'We attack at midnight.', guild: 'guild', name: 'Hanna', id: de.p.id, original: text, translatedFrom: 'de',
  }])
})

test('Eine umbenannte Figur bleibt das Antwortziel, auch wenn der alte Name neu vergeben wurde.', () => {
  const { de, en, other, say } = setup()
  say(de, '/w "Winter Rose" Hallo!')
  de.p.name = 'Falk'
  other.p.name = 'Hanna'
  say(en, '/r Hello!')
  assert.equal(de.inbox.at(-1).whisper, 'Hallo!')
  assert.equal(other.inbox.length, 0)
})

test('Eine unbrauchbare Modellantwort lässt das Original unverändert und sperrt die Chatzeile nicht.', async () => {
  const { de, en, say } = setup(async () => Response.json({
    choices: [{ message: { content: 'Ungültiges Format' } }],
  }))
  const text = 'Komm bitte an die Brücke bei −32,5.'
  say(de, text)
  say(de, 'Warte!')
  await settle()
  assert.deepEqual(en.inbox.map((m) => m.chat), [text, 'Wait!'])
  assert.equal(en.inbox[0].original, undefined)
})

test('Befehle, Opt-out auf beiden Seiten und fehlende berechtigte Lesende lösen keine Modellanfragen aus.', () => {
  let requests = 0
  const { game, de, en, other, say } = setup(() => { requests++ })
  say(de, '/item Holz 1', { op: 'whisper', to: en.p.name })
  say(de, 'https://example.invalid')
  de.translateChat = false
  say(de, 'Neue Waffen im Norden')
  de.translateChat = true
  other.translateChat = en.translateChat = false
  say(de, 'Gute Ausrüstung im Süden')
  en.translateChat = true
  game.db.guilds.push({ id: 'guild' })
  de.p.guild = 'guild'
  say(de, 'Wir suchen Verstärkung', { op: 'guildChat', guild: 'guild' })
  assert.equal(requests, 0)
  assert.ok(en.inbox.every((m) => !m.original))
})

test('Auch KI-Antworten an eine einzelne Person und in Hörweite nutzen deren Sprache und behalten ihre Stimme.', async () => {
  const { game, de, en, other, say } = setup()
  game.agents.manage({
    action: 'agentSave', name: 'Merle Bach', profile: 'hunter', ethic: 'good',
    story: 'Merle hütet die Wälder nördlich von Dornhafen. '.repeat(9).trim(),
    play: 20, sleep: 15, weights: { ...biases('hunter'), steal: 1 },
  })
  const id = game.agents.report()[0].id
  game.agents.manage({ action: 'agentOn', id })
  game.agents.converse = async () => 'Folge mir!'
  say(en, '@Merle Bach Can you show me the way?')
  await settle()
  assert.equal(en.inbox.at(-1).chat, 'Follow me!')
  assert.equal(en.inbox.at(-1).voiceId, 'agent:' + id)
  assert.equal(other.inbox.length + de.inbox.length, 0)
  game.now += 30000
  say(en, 'Merle Bach, can you show me the way?')
  await settle()
  assert.equal(other.inbox.at(-1).chat, 'Follow me!')
  assert.equal(de.inbox.at(-1).chat, 'Folge mir!')
})

test('Falsche Platzhalter, Befehle und ungültige Antworten werden verworfen. Aufträge haben ein eigenes Sprachpaar.', async () => {
  for (const invalid of ['[0] [0]', '[1]', 'Leave out the name', '/item [0]', '<b>[0]</b>', 123, null]) {
    const translate = questTranslator(model, async () => answer(invalid))
    assert.equal(await translate('Befrage Alrik.', 'de', 'en'), undefined)
  }
  const translate = questTranslator(model, async (_, { body }) => {
    const { messages } = JSON.parse(body)
    return answer(messages[0].content.includes('German') ? 'Befrage [0].' : 'Question [0].')
  })
  assert.equal(await translate('Befrage Alrik.', 'de', 'en'), 'Question Alrik.')
  assert.equal(await translate('Question Alrik.', 'en', 'de'), 'Befrage Alrik.')
  assert.equal(await questTranslator({})('Befrage Alrik.', 'de', 'en'), undefined)
})

test('Englische Adminbefehle teilen sich Rechte, Werte und Prüfungen mit den deutschen Befehlen.', () => {
  const { game, de, en } = setup()
  const account = { admin: true, chars: ['Winter Rose'], id: 'test-owner' }
  const send = (text) => gameMaster(game, account, en, { op: 'chat', text }, () => {}).gm
  assert.ok(send('/help').help)
  assert.ok(send('/for Hanna /skill all 65').message)
  assert.equal(de.p.skills.magic, 65)
  assert.ok(send('/for Hanna /skill ' + t('Holzfällen', 'en') + ' 81').message)
  assert.equal(de.p.skills.wood, 81)
  assert.ok(send('/spell ' + t('Feuerwand', 'en') + ' on').message)
  assert.ok(en.p.book.includes('firewall'))
  assert.ok(send('/spell all off').message)
  assert.deepEqual(en.p.book, [])
  assert.ok(send('/item ' + t('Glutharz', 'en') + ' 40').message)
  assert.equal(en.p.bag.resin, 40)
  assert.ok(send('/look Hair color ' + t('Silber', 'en')).message)
  assert.equal(en.p.look.hair, 3)
  assert.ok(send('/stat Strength 99').message)
  assert.equal(en.p.stats.str, 99)
  assert.equal(game.db.audit.at(-1).action, 'gm.wert')
  assert.ok(send('/stat Strength 101').error)
  assert.ok(send('/for Hanna /teleport Lichtfurt').error)
  assert.ok(send('/teleport @Hanna').teleported)
  account.admin = false
  assert.ok(send('/heal').error)
  assert.ok(send('/help').error)
  assert.ok(send('/for Hanna /spell all on').error)
  assert.equal(de.inbox.length, 0)
})

test('Alle kopierbaren Befehle der englischen Hilfe sind ausführbar.', () => {
  const { game, en, join } = setup()
  join('Ada', 'de')
  const account = { admin: true, chars: ['Winter Rose'], id: 'test-owner' }
  for (const [text] of englishHelp) {
    const { gm } = gameMaster(game, account, en, { op: 'chat', text }, () => {})
    assert.equal(gm.error, undefined, text + ' · ' + gm.error)
  }
})

test('Region grenzt den Umkreis bei 40 m ein und trennt Räume und Instanzen', () => {
  const { game, de, en, other, say } = setup()
  const region = { channel: 'region' }
  Object.assign(de.p, { x: 0, z: 0 })
  Object.assign(en.p, { x: 40, z: 0 })
  Object.assign(other.p, { x: 40.1, z: 0 })
  say(de, 'Hallo', region)
  assert.equal(en.inbox[0].channel, 'region')
  assert.equal(other.inbox.length, 0)
  assert.equal(de.inbox[0].channel, 'region')
  de.p.room = { venue: 'inn' }
  other.p.room = { venue: 'post' }
  other.p.x = 0
  say(de, 'Ein Tisch ist frei', region)
  assert.equal(en.inbox.length, 1)
  assert.equal(other.inbox.length, 0)
  en.p.room = { venue: 'inn' }
  say(de, 'Noch ein Platz', region)
  assert.equal(en.inbox.length, 2)
  for (const { p } of [de, en, other]) {
    delete p.room
    Object.assign(p, { x: 520, z: 12, instance: 'a' })
  }
  en.p.instance = 'b'
  say(de, 'Hinter dem Tor', region)
  assert.equal(en.inbox.length, 2)
  assert.equal(other.inbox.length, 1)
  assert.equal(game.db.players.Hanna.team, undefined)
})

test('Team reicht über die Region hinaus und sendet bei Wechsel oder fehlendem Ziel niemals öffentlich', () => {
  const { de, en, other, say } = setup()
  const scoped = { channel: 'team', team: 'old' }
  de.p.team = en.p.team = 'old'
  en.p.x += 300
  say(de, 'Hallo', scoped)
  assert.equal(en.inbox[0].channel, 'team')
  assert.equal(en.inbox[0].team, 'old')
  assert.equal(other.inbox.length, 0)
  de.p.team = 'new'
  say(de, 'Privat', scoped)
  say(de, 'Privat', { channel: 'team' })
  say(de, 'Privat', { channel: 'unknown' })
  say(de, 'Privat', { team: 'old' })
  say(de, '/test 100', { channel: 'region' })
  assert.deepEqual([de,en,other].map(s => s.inbox.length), [1,1,0])
})

test('Team und Region prüfen den Empfängerkreis erneut nach einer verzögerten Übersetzung', async () => {
  for (const channel of ['team', 'region']) {
    const pending = Promise.withResolvers()
    const { de, en, other, say } = setup(() => pending.promise)
    de.p.team = en.p.team = 'blue'
    other.p.x += 300
    say(de, 'Um Mitternacht greifen wir an.', { channel, team: 'blue' })
    en.p.team = 'red'
    en.p.x += 300
    other.p.team = 'blue'
    other.p.x = de.p.x
    pending.resolve(answer('We attack at midnight.'))
    await settle()
    assert.equal(en.inbox.length + other.inbox.length, 0)
  }
})

test('Die Chat-Eingabe trennt Welt, Region, Team, Gilde und private Befehle', async () => {
  const { chatPacket } = await import('../client/hudChat.js')
  const me = { guild: 'red', team: 'blue' }
  assert.deepEqual(chatPacket('world','Hi',me), { op:'chat', text:'Hi' })
  assert.deepEqual(chatPacket('region','Hi',me), { op:'chat', channel:'region', text:'Hi' })
  assert.deepEqual(chatPacket('team','Hi',me), { op:'chat', channel:'team', team:'blue', text:'Hi' })
  assert.deepEqual(chatPacket('guild','Hi',me), { op:'guildChat', guild:'red', text:'Hi' })
  assert.equal(chatPacket('admin','Hi',me), undefined)
  assert.equal(chatPacket('team','Hi',{}), undefined)
  assert.equal(chatPacket('guild','Hi',{}), undefined)
  assert.deepEqual(chatPacket('admin','/admin',me), { op:'chat', text:'/admin' })
})

test('Chat folgt nach Einblenden und Umbruch, bewahrt die Leseposition bis zum eigenen Senden', async () => {
  const { chatHistory } = await import('../client/hudChat.js')
  let resize, scroll
  const win = {
    ResizeObserver: class {
      constructor(fn) { resize = fn }
      observe() {}
    },
    requestAnimationFrame: fn => fn(),
  }
  const box = {
    visible: false, childElementCount: 0, top: 0, clientHeight: 95,
    parentElement: { scrollTop: 0, offsetHeight: 150, getBoundingClientRect: () => ({ height: 150, bottom: 220 }) },
    getBoundingClientRect: () => ({ bottom: 250 }),
    addEventListener(event, fn) { if (event === 'scroll') scroll = fn },
    get scrollHeight() { return this.visible ? this.childElementCount * 38 : 0 },
    get scrollTop() { return this.top },
    set scrollTop(y) { this.top = Math.max(0, Math.min(this.scrollHeight - this.clientHeight, y)) },
    append() { this.childElementCount++ },
  }
  const history = chatHistory(box, win)
  for (let i = 0; i < 6; i++) history.append('Start')
  box.visible = true
  resize()
  assert.equal(box.scrollTop, 133)
  box.clientHeight = 76
  resize()
  assert.equal(box.scrollTop, 152)
  box.scrollTop = 34
  scroll()
  history.append('Incoming')
  assert.equal(box.scrollTop, 34)
  history.sent()
  history.append('Echo')
  history.append('Answer')
  assert.equal(box.scrollTop, box.scrollHeight - box.clientHeight)
  assert.equal(box.parentElement.scrollTop, 30)
})

test('Nur eine zugestellte Chatzeile ermöglicht eine Ferneinladung. Sperren und Teamregeln gelten weiterhin.', () => {
  const { game, de, en, other, say } = setup()
  en.p.x += 200
  const invite = (id, action = 'chatInvite') => game.handle(en, { op: 'team', action, id })
  say(de, 'Hallo', { channel: 'region' })
  invite(de.p.id)
  assert.ok(!en.p.team && !de.invite)
  say(de, 'Folge mir!')
  assert.equal(en.inbox.at(-1).original, 'Folge mir!')
  invite(other.p.id)
  invite(de.p.id, 'invite')
  assert.ok(!en.p.team && !de.invite && !other.invite)
  de.p.contacts = { blocked: [en.p.id] }
  invite(de.p.id)
  assert.ok(!en.p.team)
  delete de.p.contacts
  de.p.hidden = game.now + 8000
  invite(de.p.id)
  assert.ok(!en.p.team)
  de.p.hidden = 0
  invite(de.p.id)
  assert.equal(de.invite.owner, en.p.id)
  assert.ok(!de.p.team)
  game.handle(de, { op: 'team', action: 'accept', id: de.invite.id })
  assert.equal(de.p.team, en.p.team)
  assert.ok(!JSON.stringify(game.db).includes('chatAuthors'))
})

test('Flüstern setzt das Einladungsziel nur beim Empfänger. Der Name im Text ist kein Ziel.', () => {
  const { game, de, en, other, say } = setup()
  en.p.x += 180
  say(de, '/w "Winter Rose" Hallo Aurel!')
  assert.equal(en.inbox.at(-1).id, de.p.id)
  assert.equal(other.chatAuthors, undefined)
  assert.equal(de.chatAuthors, undefined)
  game.handle(en, { op: 'team', action: 'chatInvite', id: other.p.id })
  assert.ok(!en.p.team)
  game.handle(en, { op: 'team', action: 'chatInvite', id: de.p.id })
  assert.equal(de.invite.owner, en.p.id)
})
