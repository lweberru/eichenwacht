import { defaults as spellDefaults } from '../client/spellBalance.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { randomBytes } from 'node:crypto'
import { mkdtempSync, rmSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import nacl from '../server/vendor/nacl.cjs'
import { transfers } from '../server/updates.js'
import { Game } from '../server/game.js'
test(
  'Accounts, protected profiles, legacy import, admin privileges, multiplayer and restart',
  // Two cold server starts, account imports, and persistence checks under parallel test load.
  { timeout: 60000 },
  async (t) => {
    const dir = mkdtempSync(join(tmpdir(), 'eichenwacht-test-'))
    const file = join(dir, 'world.json'),
      adminFile = file + '.admin-code'
    const legacy = randomBytes(32).toString('hex')
    const world = new Game()
    const old = world.create(legacy, 'Altspieler')
    old.bag.gold = 777
    // A distant, already surveyed patch must not depend on the current spawn.
    const marker = world.login(legacy, () => {})
    old.z = -115
    const savedMap = world.snapshot(marker).survey.mask
    old.z = 0
    world.leave(marker)
    const includes = (chart) => Buffer.from(savedMap, 'base64').every((b, i) => (b & chart[i]) === b)
    delete old.arcana
    delete old.stats
    writeFileSync(file, JSON.stringify(world.db))
    let child, url
    const sockets = []
    async function start() {
      child = spawn(process.execPath, ['server/main.js'], {
        env: {
          ...process.env,
          OPENAI_API_KEY: '',
          LEARNING: 'on',
          TLS_CERT: '',
          PORT: '0',
          HOST: '127.0.0.1',
          SAVE_FILE: file,
          MCP_EXPORT: file + '.summary',
          OPS_PULSE: file + '.pulse',
        },
      })
      child.stderr.pipe(process.stderr)
      const [out] = await once(child.stdout, 'data')
      url = out.toString().match(/http:\/\/[^\s]+/)[0]
    }
    async function stop() {
      sockets.forEach((s) => s.close())
      if (child?.exitCode === null) {
        child.kill('SIGTERM')
        await once(child, 'exit')
      }
    }
    t.after(async () => {
      await stop()
      rmSync(dir, { recursive: true, force: true })
    })
    async function client() {
      const ws = new WebSocket(url.replace('http', 'ws') + '/welt')
      sockets.push(ws)
      ws.sent = (m) => ws.send(JSON.stringify(m))
      ws.events = []
      ws.onmessage = (e) => {
        const m = JSON.parse(e.data)
        if (m.challenge) ws.key = m.challenge
        ws.events.push(m)
      }
      ws.wait = async (pred) => {
        for (let i = 0; i < 160; i++) {
          const index = ws.events.findIndex(pred)
          if (index >= 0) return ws.events.splice(0, index + 1).pop()
          await wait(20)
        }
        assert.fail('Message timeout ' + String(pred))
      }
      ws.request = (m, pred) => {
        ws.events = []
        ws.sent(m)
        return ws.wait(pred)
      }
      ws.secret = (payload, pred = (m) => m.roster) => {
        const key = nacl.box.keyPair(),
          nonce = nacl.randomBytes(24)
        const box = nacl.box(
          Buffer.from(JSON.stringify(payload)),
          nonce,
          Buffer.from(ws.key, 'base64'),
          key.secretKey,
        )
        const enc = (data) => Buffer.from(data).toString('base64')
        return ws.request(
          { op: 'secret', box: enc(box), nonce: enc(nonce), pub: enc(key.publicKey) },
          pred,
        )
      }
      await once(ws, 'open')
      ws.build = (await ws.wait((m) => m.challenge)).build
      return ws
    }
    await start()
    const landing = await fetch(url)
    assert.equal(landing.status, 200)
    assert.ok((await landing.text()).includes('href="/spielen"'))
    const home = await fetch(url + '/spielen')
    assert.equal(home.status, 200)
    assert.equal(home.headers.get('cache-control'), 'no-store')
    const html = await home.text()
    const info = await fetch(url + '/version.json')
    assert.equal(info.headers.get('cache-control'), 'no-store')
    const { build, version } = await info.json()
    assert.equal(version, JSON.parse(readFileSync('package.json')).version)
    assert.match(build, /^[a-f0-9]{64}$/)
    assert.ok(html.includes('name="eichenwacht-build" content="' + build + '"'))
    assert.equal(await (await fetch(url + '/index.html?ew-update=' + build)).text(), html)
    const instruments = await fetch(url + '/orchestra.mp3?v=1')
    assert.equal(instruments.headers.get('content-type'), 'audio/mpeg')
    const bank = await instruments.arrayBuffer()
    assert.equal(new Uint8Array(bank)[0], 0xff)
    assert.ok(bank.byteLength > 2_000_000 && bank.byteLength < 3_000_000)
    const manifest = await fetch(url + '/game.webmanifest')
    assert.equal(manifest.headers.get('content-type'), 'application/manifest+json')
    const app = await manifest.json()
    assert.equal(app.display, 'standalone')
    assert.equal(new URL(app.start_url, manifest.url).href, url + '/spielen')
    assert.ok(app.icons.some((i) => i.purpose === 'maskable' && i.sizes === '512x512'))
    const browserIcons = [32, 48, 180].map((n) => ({
      src: 'art/eichenwacht-' + n + '.png',
      sizes: n + 'x' + n,
    }))
    for (const icon of browserIcons) assert.ok(html.includes('href="' + icon.src + '"'))
    for (const icon of [...app.icons, ...browserIcons]) {
      const png = await fetch(url + '/' + icon.src)
      assert.equal(png.headers.get('content-type'), 'image/png')
      const data = new DataView(await png.arrayBuffer())
      assert.equal(data.getUint32(16) + 'x' + data.getUint32(20), icon.sizes)
    }
    const preview = await fetch(url + '/vergleich.html')
    assert.equal(preview.status, 200)
    assert.match(await preview.text(), /type="range"/)
    const photo = await fetch(url + '/vergleich/nachher-hain.jpg')
    assert.equal(photo.headers.get('content-type'), 'image/jpeg')
    assert.equal(new DataView(await photo.arrayBuffer()).getUint16(0), 0xffd8)
    for (const path of ['/server/main.js', '/data/world.json', '/data/world.json.admin-code'])
      assert.equal((await fetch(url + path)).status, 404)
    const name = 'Wanderer',
      password = 'Testkonto #' + randomBytes(16).toString('hex')
    const a = await client(),
      b = await client()
    assert.equal(a.build, build)
    const deny = (m) => m.accountError,
      roster = (m) => m.roster,
      state = (m) => m.state
    await a.secret({ op: 'resume', token: randomBytes(32).toString('base64') }, deny)
    await a.request({ op: 'select', id: old.id }, deny)
    const trafficRequest = { op: 'traffic' }
    const dashboard = await fetch(url + '/statistik')
    assert.equal(dashboard.headers.get('cache-control'), 'no-store')
    assert.match(await dashboard.text(), /statistik.js/)
    const reader = await client()
    const dashboardAccess = { op: 'login', dashboard: true, name: 'Heiler', password }
    await a.request(trafficRequest, deny)
    const first = await a.secret({ op: 'register', name, password, legacy: [legacy], directory:'browsergameindex' })
    assert.equal(first.admin, false)
    assert.equal(first.learning.ask,true)
    assert.equal(first.learning.enabled,false)
    const opt = await a.request({op:'learning', ...first.learning, enabled:true, adult:true}, roster)
    assert.equal(opt.learning.enabled,true)
    assert.equal(opt.learning.ask,false)
    assert.equal(first.old[0].name, old.name)
    const code = readFileSync(adminFile, 'utf8').trim()
    await a.secret({ op: 'activate', code: 'wrong' }, deny)
    let admin = await a.secret({ op: 'activate', code })
    assert.equal(admin.admin, true)
    assert.ok(!existsSync(adminFile))
    const imported = await a.request({ op: 'import', id: old.id }, roster)
    assert.equal(imported.chars[0].gold, 777)
    const second = await a.request({ op: 'create', name: 'Jarla', color: 2 }, roster)
    assert.equal(second.chars.length, 2)
    const referral = await fetch(url+'/einladung/'+second.community.code,{redirect:'manual'})
    assert.equal(referral.headers.get('location'),'/spielen#invite='+second.community.code)
    const other = await b.secret({ op: 'register', directory:'reddit', invite: second.community.code, name: 'Heiler', password, legacy: [legacy] })
    const knowledge = await b.request({ op:'knowledge', action:'issue', role:'mcp_reader' }, m=>m.knowledgeAccess)
    assert.equal(knowledge.code.length,24)
    assert.equal(knowledge.readers,undefined)
    assert.ok((await b.request({op:'knowledge',action:'revoke'}, m=>m.knowledgeAccess)).knowledgeAccess)
    await reader.secret(dashboardAccess, deny)
    const founderReader = await client()
    for (const path of ['/reddit', '/spielen?via=reddit']) {
      const page = await fetch(url + path, {headers:{referer:url + '/'}})
      assert.match(await page.text(), /<meta name="game-directory" content="reddit">/)
    }
    for (const [domain, key] of [['gameballot.com','gameballot'],['browsergamestop.com','browsergamestopcom'],['browsergames.top','browsergamestop']]) {
      const landing = await fetch(url + '/', {headers:{referer:'https://' + domain + '/'}})
      assert.equal(landing.headers.get('referrer-policy'), 'no-referrer')
      assert.ok((await landing.text()).includes('<meta name="game-directory" content="' + key + '">'))
      const game = await fetch(url + '/spielen?via=' + key, {headers:{referer:url + '/'}})
      assert.ok((await game.text()).includes('<meta name="game-directory" content="' + key + '">'))
    }
    await fetch(url + '/api/home-exchange', {method:'POST', headers:{'sec-fetch-site':'same-origin'}})
    const redirect = await fetch(url + '/insta/welt')
    assert.equal(redirect.status, 200)
    const report = (await founderReader.secret({ ...dashboardAccess, name }, m => m.traffic)).traffic
    assert.equal(report.combat.period,7)
    assert.ok(report.combat.since && report.combat.totals)
    const refreshed = await founderReader.request({ ...trafficRequest, period:30 }, m=>m.traffic)
    assert.equal(refreshed.traffic.combat.period,30)
    assert.doesNotMatch(JSON.stringify(refreshed.traffic.combat),/Heiler|password|players|accounts|participants":\[/)
    const survey = await client()
    const feedbackReport = { op:'feedbackReport' }
    await b.request({op:'recommendations'},deny)
    assert.equal(other.community.invited,true)
    await b.request(feedbackReport,deny)
    const page = await fetch(url+'/feedback?lang=en')
    assert.equal(page.headers.get('set-cookie'),null)
    assert.match(await page.text(),/Your opinion matters/)
    const submission = { op:'feedbackSubmit', ratings:{ atmosphere:4 }, liked:'Test feedback' }
    const feedbackSaved = await survey.request(submission,m=>m.feedbackResult)
    assert.ok(feedbackSaved.feedbackResult.code)
    assert.equal((await founderReader.wait(m=>m.unread===1)).unread,1)
    await survey.secret({op:'login',name:'Heiler',password,feedback:true},m=>m.feedbackLogin)
    await survey.request(feedbackReport,deny)
    await survey.request(trafficRequest,deny)
    await survey.request({...submission, account:true},m=>m.feedbackResult)
    assert.equal((await b.request({op:'community'},roster)).community.rated,true)
    const refs = (await founderReader.request({op:'recommendations'},m=>m.recommendations)).recommendations
    assert.equal(refs.invited,1)
    assert.equal(refs.rated,1)
    const inbox = (await founderReader.request(feedbackReport,m=>m.feedbackReport)).feedbackReport
    assert.equal(inbox.count,2)
    assert.equal(inbox.scores.atmosphere.mean,4)
    assert.doesNotMatch(JSON.stringify(inbox),/Heiler|receipt|owner/)
    survey.close()
    await founderReader.request({ op: 'admin', action: 'list' }, deny)
    await a.request({ op: 'admin', action: 'traffic' }, deny)
    const issue = { op: 'reader', action: 'issue', name: 'Dot' }
    const grant = await founderReader.request(issue, m => m.readers)
    assert.equal(grant.code.length, 24)
    assert.deepEqual(grant.readers, ['Dot'])
    for (let i=0; i<80 && !existsSync(file+'.summary'); i++) await wait(100)
    assert.ok(existsSync(file+'.summary'))
    const operator = await client()
    const turmwache = randomBytes(32).toString('base64url')
    const operatorProof = await operator.secret({...dashboardAccess, name, turmwache}, m => m.turmwache)
    assert.equal(operatorProof.turmwache.length,43)
    assert.ok(!readFileSync(file+'.summary','utf8').includes(operatorProof.turmwache))
    await operator.request(trafficRequest,deny)
    operator.close()
    assert.deepEqual((await founderReader.request({ ...issue, action:'revoke' }, m => m.readers)).readers, [])
    const today = report.days[report.today]
    founderReader.close()
    for (const source of ['gameballot','browsergamestopcom','browsergamestop']) {
      assert.equal(today['src_' + source],1)
      assert.equal(today['play_' + source],1)
    }
    assert.equal(today.exchangeClicks,undefined)
    assert.equal(today.registrations, 2)
    assert.equal(today.registrations_browsergameindex,1)
    assert.equal(today.registrations_reddit,1)
    assert.equal(today.src_instagram, 1)
    assert.equal(today.tag_spielwelt, 1)
    assert.equal(other.old.length, 0)
    assert.equal(other.bootstrap, false)
    await b.secret({ op: 'activate', code }, deny)
    await b.request({ op: 'admin', action: 'agentDraft', request: 1 }, deny)
    const draft = await a.request({ op: 'admin', action: 'agentDraft', request: 2 }, (m) => m.agentDraft)
    assert.equal(draft.agentDraft.request, 2)
    assert.match(draft.agentDraft.error, /kein Modell/)
    await b.request({ op: 'admin', action: 'agentSave' }, deny)
    await b.request({ op: 'admin', action: 'agentOn' }, deny)
    await b.request({ op: 'admin', action: 'spawns' }, deny)
    await b.request({ op: 'import', id: old.id }, deny)
    await b.request({ op: 'select', id: old.id }, deny)
    await b.request({ op: 'admin', action: 'list' }, deny)
    const gm = (m) => m.gm
    assert.ok((await b.request({ op: 'gm', text: '/admin', target: old.id }, gm)).gm.error)
    assert.ok(
      (await a.request({ op: 'gm', text: '/skill Magie 81', target: second.chars[1].id }, gm)).gm
        .message,
    )
    const mine = await b.request({ op: 'create', name: 'Nordwind' }, roster)
    const climate = { op:'admin',action:'climate',command:'start',scope:'wood',duration:120,rain:0,snow:0,fog:2,wind:0,angle:90 }
    await b.request(climate, deny)
    await a.request({...climate,scope:'local'}, deny)
    const scene=await a.request(climate, m=>m.adminState)
    assert.equal(scene.climate.status.wood.fog,2)
    const stopped=await a.request({...climate,command:'stop'}, m=>m.adminState)
    assert.equal(stopped.climate.status.wood.source,'pause')
    const automatic=await a.request({...climate,command:'resume',scope:'world'},m=>m.adminState)
    assert.deepEqual(automatic.climate.actions,{})
    const eventRules={op:'admin',action:'climate',command:'events',scope:'world',rules:{ghosts:{chance:70,strength:2}}}
    await b.request(eventRules,deny)
    await a.request({...eventRules,rules:{unknown:{chance:0,strength:2}}},deny)
    const changedWeather=await a.request(eventRules,m=>m.adminState)
    assert.deepEqual(changedWeather.climate.config.eventRules,eventRules.rules)
    const tuning = {op:'admin',action:'spellBalance',id:'firewall',revision:0,values:{...spellDefaults('firewall'),width:2.1}}
    await b.request(tuning,deny)
    await a.request({...tuning,values:{...tuning.values,width:300}},deny)
    const tunedWorld=await a.request(tuning,m=>m.adminState)
    assert.deepEqual(tunedWorld.rules.spellBalance.firewall,{width:2.1})
    await a.request(tuning,deny)
    const weather = { op: 'admin', action: 'rules', weather: 'auto', pvp: true, harvest: 1,
      registration: true, precipitation: 35, weatherInterval: 4 }
    await b.request(weather, deny)
    await a.request({ ...weather, precipitation: 120 }, deny)
    await a.request({ ...weather, weatherInterval: 0 }, deny)
    const weatherState = await a.request(weather, (m) => m.adminState)
    assert.equal(weatherState.rules.precipitation, 35)
    assert.equal(weatherState.rules.spellBalance.firewall.width,2.1)
    assert.equal(weatherState.rules.weatherInterval, 4)
    const stats = await a.request(
      { op: 'admin', action: 'rules', weather: 'rain', pvp: false, harvest: 2, registration: true },
      (m) => m.adminState,
    )
    assert.equal(stats.weather, 'rain')
    assert.ok(!JSON.stringify(stats).includes('hash'))
    const target = stats.users.find((u) => u.name === 'Heiler')
    await a.request({ op: 'admin', action: 'block', id: target.id }, (m) => m.adminState)
    await b.wait((m) => m.logout)
    await b.secret({ op: 'login', directory:'private', name: 'Heiler', password }, deny)
    await a.request({ op: 'admin', action: 'unblock', id: target.id }, (m) => m.adminState)
    await b.secret({ op: 'login', directory:'reddit', name: 'Heiler', password })
    const manage = (s, action, id, success = (m) => m.adminOK) =>
      s.request({ op: 'admin', action, id }, success)
    const activity={...stats.leagueAgents.settings,chance:32,weight2:88,fill:16}
    const request={op:'admin',action:'leagueActivity',settings:activity}
    await b.request(request,deny)
    await manage(b,'leagueTry','2',deny)
    await manage(a,'leagueTry','3',deny)
    await a.request({...request,settings:{...activity,chance:101}},deny)
    const league=await a.request(request,m=>m.adminState && m.leagueAgents.settings.chance===32)
    assert.deepEqual(league.leagueAgents.settings,activity)
    await manage(b, 'startEvent', 'orcs', deny)
    await manage(a, 'startEvent', 'unknown', deny)
    const active = await manage(a, 'startEvent', 'orcs', (m) => m.adminState)
    assert.equal(active.worldEvent.kind, 'orcs')
    await manage(b, 'startBoss', 'dragon', deny)
    await manage(a, 'startBoss', 'constructor', deny)
    const hunt = await manage(a, 'startBoss', 'orcChief', m => m.adminState && m.worldBoss)
    assert.equal(hunt.worldBoss.title, 'Grimmfaust')
    assert.equal(hunt.worldEvent.id, active.worldEvent.id)
    await manage(a, 'startBoss', 'dragon', deny)
    await manage(a, 'startEvent', 'ghosts', deny)
    await manage(a, 'stopEvent', 'wrong', deny)
    await manage(b, 'stopEvent', active.worldEvent.id, deny)
    await manage(a, 'stopEvent', active.worldEvent.id)
    const paused = await manage(a, 'automaticEvents', 'off', (m) => m.adminState)
    assert.equal(paused.automaticEvents, false)
    assert.equal(paused.worldEvent, null)
    await manage(a, 'demote', stats.founder, deny)
    await manage(a, 'promote', target.id)
    assert.equal((await b.wait((m) => m.role)).role, true)
    const role = await manage(b, 'list', '', (m) => m.adminState)
    assert.equal(role.canPromote, false)
    assert.ok((await reader.secret(dashboardAccess, m => m.traffic)).traffic)
    assert.ok((await reader.request(trafficRequest, m => m.traffic)).traffic)
    await manage(b, 'demote', stats.founder, deny)
    await manage(b, 'demote', target.id, deny)
    const point = {
      op: 'admin',
      action: 'spawn',
      type: 'bat',
      id: '',
      x: 500,
      z: 3,
      count: 4,
      seconds: 19,
    }
    const result = (m) => m.spawnState
    const base = await manage(b, 'spawns', '', result)
    await b.request({ ...point, x: 0, z: 0 }, deny)
    await b.request({ ...point, x: 1e90 }, deny)
    await b.request({ ...point, count: 9 }, deny)
    await b.request({ ...point, type: 'unknown-creature' }, deny)
    const add = await b.request(point, result)
    assert.equal(add.spawnState.length, base.spawnState.length + 1)
    const modify = { ...point, id: add.changed, version: 1, z: 5, seconds: 20 }
    const changed = await b.request(modify, result)
    assert.equal(changed.spawnState.find((p) => p.id === add.changed).seconds, 20)
    await b.request(modify, deny)
    const deleted = await b.request({ ...modify, action: 'removeSpawn', version: 2 }, result)
    assert.equal(deleted.spawnState.length, base.spawnState.length)
    const persist = await b.request(point, result)
    await b.request({ op: 'select', id: mine.chars[0].id }, state)
    const afterEntry = (await reader.request(trafficRequest, m => m.traffic)).traffic
    assert.equal(afterEntry.days[afterEntry.today].entries_reddit, 1)
    assert.ok((await b.request({ op: 'chat', text: '/test 100' }, gm)).gm.message)
    const activeTest = await b.wait((m) => m.testing)
    assert.equal(activeTest.me.skills.magic, 100)
    assert.equal(activeTest.me.freeCombat, true)
    assert.equal(activeTest.survey, undefined)
    await manage(a, 'demote', target.id)
    await b.wait((m) => m.role === false)
    await reader.request(issue, deny)
    await reader.request(trafficRequest, deny)
    reader.close()
    await b.request({ op: 'admin', action: 'list' }, deny)
    assert.ok((await b.request({ op: 'gm', complete: true }, gm)).gm.error)
    await b.request(point, deny)
    assert.ok((await b.request({ op: 'guildChat', text: ' /wert Gold 9999' }, gm)).gm.error)
    assert.ok((await b.request({ op: 'chat', text: '/item Holz 60\n/wert Gold 900' }, gm)).gm.error)
    const regular = await b.wait((m) => m.state)
    const basic = await b.request({ op:'heroProfile', id:old.id, serial:123, admin:true }, m=>m.serial===123 && m.heroProfile)
    assert.equal(basic.heroProfile.access,0)
    assert.equal(basic.heroProfile.private,undefined)
    assert.equal(regular.testing, undefined)
    assert.equal(regular.me.freeCombat, undefined)
    assert.equal(regular.me.bag.gold, 35)
    assert.ok(!regular.me.skills.magic)
    await b.request({ op: 'roster' }, roster)
    await manage(a, 'promote', target.id)
    await a.request({ op: 'admin', action: 'backup' }, (m) => m.adminOK)
    assert.ok(existsSync(file + '.backup'))
    const initial = await a.request({ op: 'select', id: old.id }, state)
    const inspected = await a.request({ op:'heroProfile', id:mine.chars[0].id, serial:124 }, m=>m.serial===124 && m.heroProfile)
    assert.ok(inspected.heroProfile.private.bag)
    assert.ok(inspected.heroProfile.mastery)
    assert.ok(includes(Buffer.from(initial.survey.mask, 'base64')))
    await b.request({ op: 'select', id: mine.chars[0].id }, state)
    const both = await a.wait((m) => m.state && m.online === 2)
    assert.equal(both.me.bag.gold, 777)
    const adminView = await manage(a, 'list', '', m => m.adminState)
    assert.equal(adminView.worldEvent, null)
    const inGame = await manage(a, 'startEvent', 'orcs', m => m.adminState && m.worldEvent)
    assert.equal(inGame.worldEvent.kind, 'orcs')
    assert.equal((await a.wait(m => m.state && m.worldEvent?.kind === 'orcs')).me.id, initial.me.id)
    await manage(a, 'stopEvent', inGame.worldEvent.id)
    a.sent({ op: 'admin', action: 'close' })
    assert.equal((await a.wait(m => m.state && !m.worldEvent)).me.id, initial.me.id)
    const adminLog = await a.request({ op: 'chat', text: '/für Nordwind /skill Holzfällen 39' }, gm)
    assert.ok(adminLog.gm.message)
    assert.equal((await b.wait((m) => m.state && m.me.skills.wood === 39)).me.skills.wood, 39)
    assert.ok((await a.request({ op: 'guildChat', text: '/wert Mana 80' }, gm)).gm.message)
    assert.ok((await a.request({ op: 'chat', text: ' /falsch' }, gm)).gm.error)
    assert.ok((await a.request({ op: 'chat', text: 'Titel\n/item Holz 99' }, gm)).gm.error)
    const list = await a.request(
      { op: 'guildChat', text: '/item Holz 26\r\n/item Sternkraut 10\n/item Silbernessel 6' },
      gm,
    )
    assert.equal(list.gm.message, '3 Befehle ausgeführt.')
    await a.wait((m) => m.state && m.me.bag.wood === 26 && m.me.bag.nettle === 6 && m.me.bag.herb === 10)
    assert.ok(!b.events.some((m) => m.gm || m.chat || m.guildChat))
    await a.request({ op: 'team', action: 'create' }, (m) => m.party?.members.length === 1)
    a.sent({ op: 'team', action: 'invite', id: mine.chars[0].id })
    const invite = await b.wait((m) => m.party?.invite)
    await b.request(
      { op: 'team', action: 'accept', id: invite.party.invite.id },
      (m) => m.party?.members.length === 2,
    )
    assert.equal((await a.wait((m) => m.party?.members.length === 2)).party.members[1].name, 'Nordwind')
    assert.ok(!JSON.stringify(both).includes(password))
    a.sent({ op: 'chat', text: 'Grüße aus Lichtfurt' })
    assert.equal((await b.wait((m) => m.chat === 'Grüße aus Lichtfurt')).name, old.name)
    a.sent({ op: 'move', dx: 1, dz: 0 })
    await b.wait((m) => m.entities?.some((o) => o.name === old.name && o.x > 1))
    await a.request({ op: 'roster' }, roster)
    const picked = await a.request({ op: 'select', id: second.chars[1].id }, state)
    assert.equal(picked.me.color, 2)
    assert.deepEqual(picked.me.arts, ['N01', 'N02', 'F01', 'F02'])
    assert.equal(picked.me.bossMarks, 0)
    assert.ok(picked.artActions)
    assert.equal(picked.me.skills.magic, 81)
    assert.ok(!includes(Buffer.from(picked.survey.mask, 'base64')))
    assert.equal(picked.me.bag.gold, 10)
    const boosted = await a.request({ op: 'gm', target: picked.me.id, text: '/beta 50' }, gm)
    assert.equal(boosted.gm.hero.betaLevel, 50)
    assert.equal(boosted.gm.hero.skills.magic, 81)
    await a.request({ op: 'logout' }, (m) => m.logout)
    await a.request({ op: 'act', key: 1 }, deny)
    await stop()
    assert.ok(!readFileSync(file, 'utf8').includes(password))
    assert.ok(!readFileSync(file, 'utf8').includes(legacy))
    await start()
    const c = await client()
    assert.equal(c.build, build)
    await c.secret({ op: 'login', name, password: password + 'x' }, deny)
    const saved = await c.secret({ op: 'login', name, password })
    assert.equal(saved.learning.ask,false)
    assert.equal(saved.learning.enabled,true)
    const withdrawn = await c.request({op:'learning',...saved.learning,enabled:false},roster)
    assert.equal(withdrawn.learning.enabled,false)
    assert.equal(saved.chars.length, 2)
    assert.equal(saved.admin, true)
    const restored = await manage(c, 'spawns', '', result)
    assert.equal(restored.spawnState.find((p) => p.id === persist.changed).count, 4)
    assert.equal(
      restored.spawnState.some((p) => p.id === add.changed),
      false,
    )
    const access = await manage(c, 'list', '', (m) => m.adminState)
    assert.equal(access.canPromote, true)
    assert.equal(access.automaticEvents, false)
    assert.deepEqual(access.rules.spellBalance.firewall,{width:2.1})
    const resetSpell=await c.request({...tuning,revision:1,reset:true},m=>m.adminState)
    assert.deepEqual(resetSpell.rules.spellBalance,{})
    assert.deepEqual(access.leagueAgents.settings,activity)
    assert.deepEqual(access.climate.config.eventRules,eventRules.rules)
    assert.equal(access.users.filter((a) => a.admin).length, 2)
    assert.equal(existsSync(adminFile), false)
    const beta = await c.request({ op: 'gm', target: picked.me.id, text: '/admin' }, gm)
    assert.equal(beta.gm.hero.betaLevel, 50)
    assert.equal(beta.gm.hero.skills.archery, 50)
    const after = await c.request({ op: 'select', id: old.id }, state)
    assert.ok(includes(Buffer.from(after.survey.mask, 'base64')))
    assert.ok(after.me.x > 1)
    const ranking = await c.request({ op: 'ranking' }, (m) => m.ranking)
    assert.equal(ranking.ranking.length, 3)
    assert.equal(ranking.standings.total, 3)
    const own = await c.request({ op:'ranking', mine:true, serial:7 }, m => m.ranking)
    assert.equal(own.standings.serial, 7)
    assert.equal(own.standings.place, own.ranking.find(row => row.name === after.me.name).place)
    const sleeping = await c.request({ op: 'sleep' }, roster)
    assert.equal(sleeping.online, 0)
    assert.equal(after.party, undefined, 'Switching characters leaves the former team')
    assert.equal(after.weather, 'rain')
    assert.equal(after.rules.pvp, false)
    assert.equal(after.rules.precipitation, 35)
    assert.equal(after.rules.weatherInterval, 4)
    assert.equal(after.climate?.config,undefined)
    // Prepare a remote campsite on the isolated save. Exercise the real transport
    // path for an abrupt disconnect, an unattended restart, and a clean sleep.
    await stop()
    const fixture = JSON.parse(readFileSync(file))
    const camping = Object.values(fixture.players).find((p) => p.id === old.id)
    Object.assign(camping, {
      x: 0,
      z: -25,
      bag: { ...camping.bag, wood: 4 },
      skills: { firemaking: 100 },
      onboarding: { active: true, steps: {}, claimed: {} },
    })
    fixture.spawns = []
    fixture.settings.weather = 'sun'
    writeFileSync(file, JSON.stringify(fixture))
    await start()
    const d = await client()
    await d.secret({ op: 'login', name, password })
    await d.request({ op: 'select', id: old.id }, state)
    await d.request({ op: 'sleep' }, (m) => m.tone === 'bad')
    const burning = await d.request({ op: 'camp' }, (m) => m.me?.fire)
    assert.equal(burning.me.onboarding.steps.sleep, undefined)
    assert.equal(burning.me.onboarding.steps.camp, true)
    assert.equal(burning.me.bag.wood, 2)
    assert.deepEqual(burning.fires.find(f => f.id === 'camp' + old.id).shelter, burning.me.fire.shelter)
    d.close()
    await once(d, 'close')
    await stop()
    await start()
    const e = await client()
    const recovered = await e.secret({ op: 'login', name, password })
    assert.equal(recovered.chars.find((q) => q.id === old.id).away, true)
    const back = await e.request({ op: 'select', id: old.id }, state)
    assert.equal(back.online, 1)
    assert.ok(includes(Buffer.from(back.survey.mask, 'base64')))
    assert.equal((await e.request({ op: 'sleep' }, roster)).online, 0)
    assert.equal(
      Object.values(JSON.parse(readFileSync(file)).players).find((q) => q.id === old.id).exposed,
      undefined,
    )
    assert.equal(Object.values(JSON.parse(readFileSync(file)).players).find(q => q.id === old.id).onboarding.steps.sleep, true)
    // Simulate deployment after a graceful stop, leaving the test checkout intact.
    const raw = randomBytes(32)
    const token = raw.toString('base64')
    const proof = Buffer.from(nacl.hash(raw)).toString('base64')
    await e.request({ op: 'select', id: old.id, proof }, state)
    child.kill('SIGTERM')
    await once(child, 'exit')
    const transfer = JSON.parse(readFileSync(file + '.handoff'))
    assert.equal(transfer.build, build)
    assert.equal(transfer.entries.length, 1)
    assert.equal(transfer.entries[0][0], proof)
    assert.ok(!readFileSync(file, 'utf8').includes(proof))
    // Simulate an update spanning midnight. The automatic handoff must
    // preserve eligibility for a later explicit return on the next day.
    const saveBeforeUpdate = JSON.parse(readFileSync(file))
    const localDate = new Intl.DateTimeFormat('sv-SE', { timeZone:'Europe/Berlin' }).format(Date.now())
    const yesterday = new Date(Date.parse(localDate) - 86400000).toISOString().slice(0,10)
    saveBeforeUpdate.returnWindows = { [old.id]: { day:yesterday } }
    writeFileSync(file, JSON.stringify(saveBeforeUpdate))
    writeFileSync(file + '.handoff', JSON.stringify({ ...transfer, build: 'previous' }))
    await start()
    const f = await client()
    const resumed = await f.secret({ op: 'resume', token }, state)
    assert.equal(resumed.me.id, old.id)
    await f.request({ op: 'logout' }, (m) => m.logout)
    await f.secret({ op: 'resume', token }, deny)
    await stop()
    const afterUpdate = JSON.parse(readFileSync(file))
    assert.deepEqual(afterUpdate.returnWindows[old.id], { day:yesterday })
    assert.equal(afterUpdate.returnTotals?.[localDate]?.return1, undefined)
  },
)

test('A release handoff is one-use and carries only active characters with a matching secret', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'eichenwacht-update-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const file = join(dir, 'world.json')
  const raw = randomBytes(32)
  const proof = Buffer.from(nacl.hash(raw)).toString('base64')
  const token = raw.toString('base64')
  const prepare = (away = false) => {
    transfers(file, 'old').prepare([
      { p: { id: 'hero' }, away, transfer: { account: 'owner', proof } },
      { p: { id: 'offline' } },
    ])
  }
  prepare(true)
  assert.ok(!existsSync(file + '.handoff'))
  prepare()
  assert.equal(readFileSync(file + '.handoff', 'utf8').includes(token), false)
  const handoff = transfers(file, 'new')
  assert.ok(!existsSync(file + '.handoff'))
  assert.equal(handoff.take(proof), undefined)
  assert.equal(handoff.take(randomBytes(32).toString('base64')), undefined)
  assert.deepEqual(handoff.take(token), { account: 'owner', character: 'hero' })
  assert.equal(handoff.take(token), undefined)
  prepare()
  const blocked = transfers(file, 'new')
  blocked.revoke('owner')
  assert.equal(blocked.take(token), undefined)
  prepare()
  assert.equal(transfers(file, 'old').take(token), undefined)
  prepare()
  const data = JSON.parse(readFileSync(file + '.handoff'))
  writeFileSync(file + '.handoff', JSON.stringify({ ...data, until: Date.now() - 1 }))
  assert.equal(transfers(file, 'new').take(token), undefined)
})
