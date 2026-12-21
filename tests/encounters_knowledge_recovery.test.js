import test from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import nacl from '../server/vendor/nacl.cjs'
import { Game } from '../server/game.js'
import { accounts } from '../server/accounts.js'
import { lookupHandbook } from '../server/handbookKnowledge.js'
import { parseReply } from '../server/agentSocial.js'
import { windUp } from '../server/techniques.js'
import { animal } from '../client/models.js'
import { dist } from '../client/world.js'

test('Ecosystem includes small swarms, medium groups, five new solo giants and combined leader+retinue packs', () => {
  const g = new Game()
  assert.equal(g.db.encounterVersion, 1)

  const swarms = g.db.spawns.filter((p) => p.id.startsWith('swarm-') && p.count >= 4)
  const packs = g.db.spawns.filter((p) => p.id.startsWith('pack-') && p.count >= 2 && p.count <= 3)
  const giants = g.db.spawns.filter((p) => p.id.startsWith('giant-') && p.count === 1)
  const combos = g.db.spawns.filter((p) => p.id.startsWith('combo-'))
  assert.ok(swarms.length >= 20, 'expected >= 20 small monster swarm spots, got ' + swarms.length)
  assert.ok(packs.length >= 10, 'expected >= 10 medium group spots, got ' + packs.length)
  assert.ok(giants.length >= 12, 'expected >= 12 solo giant territories, got ' + giants.length)
  assert.ok(combos.length >= 12, 'expected >= 6 combined leader+escort pairs, got ' + combos.length)

  // Swarm members spread out around their center instead of stacking on one point.
  const firstSwarm = swarms[0]
  const members = g.mobs.filter((m) => m.point === firstSwarm.id)
  assert.equal(members.length, firstSwarm.count)
  assert.ok(
    members.some((m) => dist(m, members[0]) > 0.8),
    'expected swarm members to spread out organically',
  )

  // All five new giant solo creatures exist, animate cleanly, and use tactical telegraphs.
  const hero = g.create('tok_eco', 'Jäger')
  hero.x = 60
  hero.z = 60
  for (const [type, expectedShape] of [
    ['mammoth', 'line'],
    ['hydra', 'cone'],
    ['manticore', 'cone'],
    ['obsidianGolem', 'circle'],
    ['lich', 'circle'],
  ]) {
    assert.ok(g.mobs.some((m) => m.type === type), 'missing giant creature ' + type)
    const mesh = animal(type)
    mesh.animate(1.2, 0.5, 0.8)
    mesh.updateMatrixWorld(true)
    mesh.traverse((node) => {
      assert.ok(node.matrixWorld.elements.every(Number.isFinite), type)
    })
    const testMob = { id: 'test_' + type, type, x: 60, z: 63, base: { x: 60, z: 63 }, hp: 400, max: 400, a: 0, attacks: 1 }
    g.mobs.push(testMob)
    assert.equal(windUp(g, testMob, hero, 24), true, type + ' should telegraph big attacks')
    const z = g.hazards.zones.find((o) => o.source === testMob.id)
    assert.equal(z.shape, expectedShape, type + ' expected shape ' + expectedShape)
  }

  // Migration is idempotent and empty hand-authored worlds remain empty.
  const countBefore = g.db.spawns.length
  const reloaded = new Game(structuredClone(g.db))
  assert.equal(reloaded.db.spawns.length, countBefore)
  assert.equal(new Game({ spawns: [] }).mobs.length, 0)
})

test('Handbook knowledge helper answers rules, controls, spells, runes, maneuvers and creatures cleanly', () => {
  assert.equal(lookupHandbook('Schönes Wetter heute, oder?'), undefined)

  const runeInfo = lookupHandbook('Wie graviere ich eine Glutrune?')
  assert.ok(runeInfo && runeInfo.some((s) => s.includes('Glutrune')))
  assert.ok(runeInfo.some((s) => s.includes('Inschriftenkunde')))

  const tradeInfo = lookupHandbook('Wie kann ich mit einem anderen Spieler handeln oder flüstern?')
  assert.ok(tradeInfo && tradeInfo.some((s) => s.includes('/w') && s.includes('6 m')))

  const combatInfo = lookupHandbook('Wie funktionieren Ausweichen, Konter und Wuchthieb?')
  assert.ok(combatInfo && combatInfo.some((s) => s.includes('Wuchthieb')))
  assert.ok(combatInfo.some((s) => s.includes('Konterfenster')))

  const spellInfo = lookupHandbook('Was macht Sternenfall und wie lerne ich neue Zauber?')
  assert.ok(spellInfo && spellInfo.some((s) => s.includes('Sternenfall')))
  assert.ok(spellInfo.some((s) => s.includes('Alrik')))

  const giantInfo = lookupHandbook('Wo finde ich ein Frostmammut?')
  assert.ok(giantInfo && giantInfo.some((s) => s.includes('Frostmammut')))

  // AI adventurer parseReply accepts detailed rule explanations up to 260 chars.
  const longHelp =
    '{"say":"Öffne mit I deinen Rucksack und wähle Rune gravieren – ab Inschriftenkunde oder Alchemie 15 kannst du Glut-, Frost-, Schutz- oder Fokusrunen direkt auf deine Ausrüstung setzen!","action":"none"}'
  const parsed = parseReply(longHelp)
  assert.ok(parsed.say.includes('Rune gravieren') && parsed.say.length > 140)
  assert.equal(parsed.action, 'none')
})

test('Existing legacy accounts without recovery code can generate one while logged in-game with their password', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'ew-rec-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const g = new Game({ spawns: [] })
  const attach = accounts({
    game: g,
    file: join(dir, 'world.json'),
    save: () => {},
    release: { version: '0.51.0', build: 'b'.repeat(64) },
    handoff: { revoke() {}, take() {} },
  })
  const sock = Object.assign(new EventEmitter(), { readyState: 1 })
  const msgs = []
  let challenge = null
  const handle = attach(
    sock,
    (m) => {
      if (m.challenge) challenge = new Uint8Array(Buffer.from(m.challenge, 'base64'))
      msgs.push(m)
      return true
    },
    '198.51.100.77',
  )
  const sendSecret = async (payload) => {
    const start = msgs.length
    const pair = nacl.box.keyPair()
    const nonce = nacl.randomBytes(nacl.box.nonceLength)
    const box = nacl.box(Buffer.from(JSON.stringify(payload)), nonce, challenge, pair.secretKey)
    await handle({
      op: 'secret',
      box: Buffer.from(box).toString('base64'),
      nonce: Buffer.from(nonce).toString('base64'),
      pub: Buffer.from(pair.publicKey).toString('base64'),
    })
    return msgs.slice(start)
  }

  // Register account, then strip recoveryHash to simulate a legacy pre-0.44 account.
  await sendSecret({ op: 'register', name: 'Altheld', password: 'MeinAltesPasswort123' })
  const acc = Object.values(g.db.accounts).find((a) => a.name === 'Altheld')
  delete acc.recoverySalt
  delete acc.recoveryHash

  // Create a character and enter the world.
  await handle({ op: 'create', name: 'Altheld', color: 0 })
  const charId = Object.values(g.db.players)[0].id
  await handle({ op: 'select', id: charId })

  // Wrong password while in-game returns an error in recoveryResult.
  const errMsgs = await sendSecret({ op: 'newRecovery', password: 'FalschesPasswort999' })
  const errMsg = errMsgs.find((m) => m.recoveryResult)
  assert.match(errMsg.recoveryResult.error, /ungültig/i)

  // Correct password while in-game generates a fresh EW-... recovery code without logging out!
  const okMsgs = await sendSecret({ op: 'newRecovery', password: 'MeinAltesPasswort123' })
  const okMsg = okMsgs.find((m) => m.recoveryResult)
  assert.equal(okMsg.recoveryResult.hasRecovery, true)
  assert.match(okMsg.recoveryResult.code, /^EW-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/)
  assert.ok(acc.recoveryHash)
})
