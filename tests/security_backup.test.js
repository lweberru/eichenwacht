import test from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { randomBytes } from 'node:crypto'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import nacl from '../server/vendor/nacl.cjs'
import { Game } from '../server/game.js'
import { accounts, generateRecoveryCode } from '../server/accounts.js'
import {
  decryptBackup,
  encryptBackup,
  parseListXml,
  runBackup,
  selectExpiredBackups,
  signS3Request,
} from '../server/backup-s3.mjs'

const enc = (bytes) => Buffer.from(bytes).toString('base64')
const dec = (str) => new Uint8Array(Buffer.from(str, 'base64'))

function makeClient(attach, ip = '198.51.100.1') {
  const sock = Object.assign(new EventEmitter(), { readyState: 1 })
  const inbox = []
  let challenge = null
  const handle = attach(
    sock,
    (msg) => {
      if (msg.challenge) challenge = dec(msg.challenge)
      inbox.push(msg)
      return true
    },
    ip,
  )
  const sendSecret = async (payload) => {
    const start = inbox.length
    const pair = nacl.box.keyPair()
    const nonce = nacl.randomBytes(nacl.box.nonceLength)
    const box = nacl.box(Buffer.from(JSON.stringify(payload)), nonce, challenge, pair.secretKey)
    await handle({ op: 'secret', box: enc(box), nonce: enc(nonce), pub: enc(pair.publicKey) })
    return inbox.slice(start)
  }
  const send = (msg) => {
    const start = inbox.length
    handle(msg)
    return inbox.slice(start)
  }
  return { sock, inbox, send, sendSecret }
}

test('Character selection sends only equipped and wearable accessories, not the inventory', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'ew-roster-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const game = new Game()
  const client = makeClient(accounts({
    game, file: join(dir, 'world.json'), save() {},
    release: { build: 'a'.repeat(64) }, handoff: { revoke() {}, take() {} },
  }))
  await client.sendSecret({ op: 'register', name: 'Sternfeld', password: 'NurImTest!123456' })
  client.send({ op: 'create', name: 'Fiana' })
  const account = Object.values(game.db.accounts)[0]
  const p = game.db.players[account.chars[0]]
  Object.assign(p.bag, { helm: 1, ring: 1, cloak: 1 })
  p.equipment = { helm: 'helm', ring: 'ring' }
  const portrait = () => client.send({ op: 'roster' }).find((m) => m.roster).chars[0]
  assert.equal(portrait().accessories, 'helm,ring')
  assert.equal(portrait().bag, undefined)
  delete p.bag.helm
  assert.equal(portrait().accessories, 'ring')
})

test('Recovery code issuance on register, one-time password reset, code rotation and registration rate limit', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'ew-sec-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const file = join(dir, 'world.json')
  const game = new Game()
  const attach = accounts({
    game,
    file,
    save: () => {},
    release: { version: '0.44.0', build: 'a'.repeat(64) },
    handoff: { revoke() {}, take() {} },
  })

  // Registration yields a valid one-time recovery code (never stored in plaintext).
  const c1 = makeClient(attach, '203.0.113.20')
  const regMsgs = await c1.sendSecret({ op: 'register', name: 'Heldin', password: 'FirstPassword123!' })
  const roster = regMsgs.find((m) => m.roster)
  assert.ok(roster)
  assert.match(roster.recoveryCode, /^EW-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/)
  assert.equal(roster.hasRecovery, true)
  const acc = Object.values(game.db.accounts)[0]
  assert.ok(acc.recoveryHash && acc.recoverySalt)
  assert.ok(!JSON.stringify(acc).includes(roster.recoveryCode))

  // Rotate recovery code while logged in (rejects wrong password, accepts right password).
  const badRot = await c1.sendSecret({ op: 'newRecovery', password: 'WrongPassword123!' })
  assert.ok(badRot.some((m) => m.accountError))
  const okRot = await c1.sendSecret({ op: 'newRecovery', password: 'FirstPassword123!' })
  const rotRoster = okRot.find((m) => m.roster)
  assert.ok(rotRoster?.recoveryCode && rotRoster.recoveryCode !== roster.recoveryCode)

  // Old code must now fail on resetPassword.
  const c2 = makeClient(attach, '203.0.113.21')
  const badReset = await c2.sendSecret({
    op: 'resetPassword',
    name: 'Heldin',
    code: roster.recoveryCode,
    password: 'SecondPassword123!',
  })
  assert.ok(badReset.some((m) => m.accountError))

  // Valid rotated code resets password, signs in, and issues a fresh third recovery code.
  const okReset = await c2.sendSecret({
    op: 'resetPassword',
    name: 'Heldin',
    code: rotRoster.recoveryCode,
    password: 'SecondPassword123!',
  })
  const resetRoster = okReset.find((m) => m.roster)
  assert.ok(resetRoster?.recoveryCode && resetRoster.recoveryCode !== rotRoster.recoveryCode)

  // Login works with the new password and fails with the old password.
  const c3 = makeClient(attach, '203.0.113.22')
  const oldLogin = await c3.sendSecret({ op: 'login', name: 'Heldin', password: 'FirstPassword123!' })
  assert.ok(oldLogin.some((m) => m.accountError))
  const newLogin = await c3.sendSecret({ op: 'login', name: 'Heldin', password: 'SecondPassword123!' })
  assert.ok(newLogin.some((m) => m.roster))

  // Registration IP rate-limit blocks the 7th registration from the same IP.
  const spamIp = '203.0.113.99'
  for (let i = 1; i <= 6; i++) {
    const cli = makeClient(attach, spamIp)
    const out = await cli.sendSecret({ op: 'register', name: 'User' + i, password: 'ValidPassword123!' })
    assert.ok(out.some((m) => m.roster), 'reg ' + i)
  }
  const blockedCli = makeClient(attach, spamIp)
  const blockedOut = await blockedCli.sendSecret({
    op: 'register',
    name: 'User7',
    password: 'ValidPassword123!',
  })
  assert.ok(blockedOut.some((m) => m.accountError?.includes('Registrierungen')))
  assert.match(generateRecoveryCode(), /^EW-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/)
})

test('Chat spam/duplicate limits and admin mute/unmute protect world and guild chat', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'ew-mod-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const file = join(dir, 'world.json')
  const game = new Game()
  const attach = accounts({
    game,
    file,
    save: () => {},
    release: { version: '0.44.0', build: 'b'.repeat(64) },
    handoff: { revoke() {}, take() {} },
  })

  // Create admin and regular player.
  const adm = makeClient(attach, '198.51.100.10')
  await adm.sendSecret({ op: 'register', name: 'Verwalter', password: 'AdminPassword123!' })
  const admAcc = Object.values(game.db.accounts).find((a) => a.name === 'Verwalter')
  admAcc.admin = true
  game.db.founder = admAcc.id

  const ply = makeClient(attach, '198.51.100.11')
  await ply.sendSecret({ op: 'register', name: 'Plauderer', password: 'PlayerPassword123!' })
  const plyAcc = Object.values(game.db.accounts).find((a) => a.name === 'Plauderer')
  ply.send({ op: 'create', name: 'LukasTest' })
  const charId = game.db.players[plyAcc.chars[0]].id
  ply.send({ op: 'select', id: charId })

  // Duplicate message within 6s is blocked.
  const baseNow = game.now
  const first = ply.send({ op: 'chat', text: 'Hallo Welt' })
  assert.ok(first.some((m) => m.chat === 'Hallo Welt'))
  game.now = baseNow + 1000
  const dup = ply.send({ op: 'chat', text: 'Hallo Welt' })
  assert.ok(!dup.some((m) => m.chat === 'Hallo Welt'))

  // Burst spam (> 6 messages within 12s) is blocked.
  for (let i = 1; i <= 5; i++) {
    game.now = baseNow + 1000 + i * 1000
    const out = ply.send({ op: 'chat', text: 'Nachricht ' + i })
    assert.ok(out.some((m) => m.chat === 'Nachricht ' + i), 'msg ' + i)
  }
  game.now = baseNow + 7000
  const burst = ply.send({ op: 'chat', text: 'Nachricht 6' })
  assert.ok(!burst.some((m) => m.chat === 'Nachricht 6'))

  // Advance clock past spam window and have admin mute the player for 60 minutes.
  game.now = baseNow + 30_000
  const muteOut = adm.send({ op: 'admin', action: 'mute', id: plyAcc.id, minutes: 60 })
  assert.ok(muteOut.some((m) => m.adminOK))
  assert.ok(plyAcc.mutedUntil > Date.now())

  const mutedChat = ply.send({ op: 'chat', text: 'Bin ich stumm?' })
  assert.ok(!mutedChat.some((m) => m.chat))

  // Admins cannot be muted.
  const badMute = adm.send({ op: 'admin', action: 'mute', id: admAcc.id, minutes: 60 })
  assert.ok(badMute.some((m) => m.accountError))

  // Unmute restores chat immediately.
  const unmuteOut = adm.send({ op: 'admin', action: 'unmute', id: plyAcc.id })
  assert.ok(unmuteOut.some((m) => m.adminOK))
  game.now += 1000
  const restored = ply.send({ op: 'chat', text: 'Wieder da!' })
  assert.ok(restored.some((m) => m.chat === 'Wieder da!'))
})

test('Encrypted object storage backup: AES-256-GCM round-trip, SigV4 signing and 14-day retention', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'ew-bkp-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const key = randomBytes(32).toString('hex')
  const wrongKey = randomBytes(32).toString('hex')
  const sample = Buffer.from(JSON.stringify({ accounts: { a: { name: 'Hero' } }, players: {} }))

  const encData = encryptBackup(sample, key)
  assert.ok(encData.subarray(0, 5).equals(Buffer.from('EWBK1')))
  assert.ok(!encData.includes(Buffer.from('Hero')))
  assert.deepEqual(decryptBackup(encData, key), sample)
  assert.throws(() => decryptBackup(encData, wrongKey))

  // Tampering fails authentication tag verification.
  const tampered = Buffer.from(encData)
  tampered[tampered.length - 1] ^= 0xff
  assert.throws(() => decryptBackup(tampered, key))

  // SigV4 headers include required AWS4 authorization & payload digest.
  const headers = signS3Request({
    method: 'PUT',
    url: 'https://storage.example.test/eichenwacht-backups-test-1/world-20261220T031500Z.json.gz.enc',
    region: 'test-1',
    accessKey: 'AKTEST',
    secretKey: 'SKTEST',
    body: encData,
    contentType: 'application/octet-stream',
    now: new Date('2026-12-20T03:15:00Z'),
  })
  assert.match(headers.Authorization, /^AWS4-HMAC-SHA256 Credential=AKTEST\/20261220\/test-1\/s3\/aws4_request/)
  assert.equal(headers['x-amz-date'], '20261220T031500Z')

  // Retention selects only >14-day objects while preserving at least the 3 newest snapshots.
  const nowMs = Date.parse('2026-12-20T12:00:00Z')
  const xml = `<ListBucketResult>
    <Contents><Key>world-20261220T031500Z.json.gz.enc</Key><LastModified>2026-12-20T03:15:00.000Z</LastModified></Contents>
    <Contents><Key>world-20261219T031500Z.json.gz.enc</Key><LastModified>2026-12-19T03:15:00.000Z</LastModified></Contents>
    <Contents><Key>world-20261201T031500Z.json.gz.enc</Key><LastModified>2026-12-01T03:15:00.000Z</LastModified></Contents>
    <Contents><Key>world-20261125T031500Z.json.gz.enc</Key><LastModified>2026-11-25T03:15:00.000Z</LastModified></Contents>
  </ListBucketResult>`
  const parsed = parseListXml(xml)
  const expired = selectExpiredBackups(parsed, { retainDays: 14, minKeep: 3, nowMs })
  assert.deepEqual(
    expired.map((i) => i.key),
    ['world-20261125T031500Z.json.gz.enc'],
  )

  // End-to-end mocked runBackup uploads encrypted world.json and deletes expired object.
  const worldFile = join(dir, 'world.json')
  writeFileSync(worldFile, sample)
  const calls = []
  const res = await runBackup(
    {
      SAVE_FILE: worldFile,
      BACKUP_ENDPOINT: 'https://storage.example.test',
      BACKUP_REGION: 'test-1',
      BACKUP_BUCKET: 'eichenwacht-backups-test-1',
      BACKUP_ACCESS_KEY: 'AKTEST',
      BACKUP_SECRET_KEY: 'SKTEST',
      BACKUP_ENCRYPTION_KEY: key,
    },
    async (url, init) => {
      calls.push({ method: init.method, url })
      if (init.method === 'PUT') return { ok: true, status: 200, text: async () => '' }
      if (init.method === 'GET') return { ok: true, status: 200, text: async () => xml }
      if (init.method === 'DELETE') return { ok: true, status: 204, text: async () => '' }
      return { ok: false, status: 500, text: async () => 'err' }
    },
  )
  assert.ok(calls.every(({ url }) => new URL(url).hostname === 'storage.example.test'))
  await assert.rejects(runBackup({ SAVE_FILE: worldFile }), /BACKUP_ENDPOINT/)
  assert.equal(res.deleted, 1)
  assert.equal(calls.map((c) => c.method).join(','), 'PUT,GET,DELETE')
})

test('Remember-me device tokens re-authenticate without storing raw secrets and revoke cleanly on logout or password reset', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'ew-remember-'))
  try {
    const game = new Game()
    let saved = 0
    const attach = accounts({
      game,
      file: join(dir, 'world.json'),
      save: () => saved++,
      release: 'test',
      handoff: { take: () => null, revoke: () => {} },
    })

    // 1. Register with remember: true -> server returns 64-hex token and stores ONLY SHA-256 hash
    const c1 = makeClient(attach, '198.51.100.41')
    await c1.sendSecret({ op: 'register', name: 'Merker', password: 'StarkesPasswort123!', remember: true })
    const r1 = c1.inbox.find((m) => m.roster)
    assert.ok(r1, 'registration must send roster')
    assert.match(r1.rememberToken, /^[a-f0-9]{64}$/, 'must issue 64-hex remember token')
    const acc = Object.values(game.db.accounts).find((a) => a.name === 'Merker')
    assert.equal(acc.rememberTokens.length, 1)
    assert.notEqual(acc.rememberTokens[0].hash, r1.rememberToken, 'must never store raw token in world save')
    assert.ok(saved > 0)

    // 2. Fresh connection re-authenticates seamlessly using only the device token
    const c2 = makeClient(attach, '198.51.100.42')
    await c2.sendSecret({ op: 'remember', token: r1.rememberToken })
    const r2 = c2.inbox.find((m) => m.roster)
    assert.equal(r2?.account, 'Merker')

    // 3. Explicit logout revokes that device token so it can no longer sign in
    await c2.send({ op: 'logout', token: r1.rememberToken })
    assert.equal(acc.rememberTokens.length, 0)
    const c3 = makeClient(attach, '198.51.100.43')
    await c3.sendSecret({ op: 'remember', token: r1.rememberToken })
    assert.ok(c3.inbox.some((m) => m.rememberInvalid === true), 'revoked token must silently fail with rememberInvalid')
    assert.equal(c3.inbox.some((m) => m.roster), false)

    // 4. Password reset invalidates all existing device tokens
    const c4 = makeClient(attach, '198.51.100.44')
    await c4.sendSecret({ op: 'login', name: 'Merker', password: 'StarkesPasswort123!', remember: true })
    const t2 = c4.inbox.find((m) => m.roster)?.rememberToken
    assert.match(t2, /^[a-f0-9]{64}$/)
    const c5 = makeClient(attach, '198.51.100.45')
    await c5.sendSecret({ op: 'resetPassword', name: 'Merker', code: r1.recoveryCode, password: 'NeuesPasswort456!' })
    const c6 = makeClient(attach, '198.51.100.46')
    await c6.sendSecret({ op: 'remember', token: t2 })
    assert.ok(c6.inbox.some((m) => m.rememberInvalid === true), 'password reset must revoke all old device tokens')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('Gerätewechsel übernimmt nur die bestätigte eigene Figur und trennt den alten Eingang', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'ew-device-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const game = new Game()
  const attach = accounts({
    game, file: join(dir, 'world.json'), save() {},
    release: { build: 'a'.repeat(64) }, handoff: { revoke() {}, take() {} },
  })
  const a = makeClient(attach), b = makeClient(attach), stale = makeClient(attach), foreign = makeClient(attach)
  const login = { name:'ZweiWelten', password:'NurImTest!123456' }
  await a.sendSecret({ ...login, op:'register' })
  const { id } = a.send({op:'create',name:'Merida'}).find(m=>m.roster).chars[0]
  const select = { op:'select',id }
  a.send({ ...select, proof: enc(randomBytes(64)) })
  const active = game.online.get(id)
  const first = active.send
  for(const client of [b,stale]){
    const roster = (await client.sendSecret({ ...login, op:'login' })).find(m=>m.roster)
    assert.equal(roster.chars[0].online,true)
  }
  await foreign.sendSecret({...login,op:'register',name:'AndereWelt'})
  assert.ok(foreign.send({...select,takeover:true}).some(m=>m.accountError))
  assert.ok(b.send(select).some(m=>m.accountError))
  assert.equal(active.send,first)
  active.next = game.now + 1800
  a.send({op:'move',dx:1,dz:0,run:true})
  const proof=enc(randomBytes(64))
  const state=b.send({...select,takeover:true,proof}).find(m=>m.state)
  assert.ok(state.survey?.mask)
  assert.equal(state.me.id,id)
  assert.ok(a.inbox.some(m=>m.logout && m.reason.includes('anderen Gerät')))
  assert.equal(active.transfer.proof,proof)
  assert.equal(active.next,game.now+1800)
  assert.equal(active.dx,0)
  assert.equal(active.run,false)
  assert.notEqual(active.send,first)
  assert.equal(game.onlineCount,1)
  assert.ok(stale.send({...select,takeover:true}).some(m=>m.accountError))
  b.send({op:'move',dx:-1,dz:0})
  a.send({op:'move',dx:1,dz:0})
  a.sock.emit('close')
  assert.equal(active.dx,-1)
  assert.equal(game.online.get(id),active)
  assert.equal(game.connected(id),true)
  b.sock.emit('close')
  assert.equal(game.connected(id),false)
})
