import { journal } from '../turmwache/journal.mjs'
import { subscriptions } from '../turmwache/push.mjs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import http from 'node:http'
import { createHash, randomBytes, generateKeyPairSync, verify } from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import { pack } from './bundle.js'
import { service } from './service.js'

const sha = (s) => createHash('sha256').update(s)
for (const role of ['mcp_player', 'mcp_reader'])
  test('OAuth, PKCE, tools and revocation for ' + role, async (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ew-oauth-'))
    const file = path.join(dir, 'summary.json')
    const pair = randomBytes(18).toString('base64url')
    const data = {
      schema: 1,
      feedbackRevision: 'test',
      community: { stage2: 2, review: ['hiddenName'], history: { '2026-12-26': { gold: 100, id:'hiddenName' } } },
      at: Date.now(),
      grants: [{ id: 'secretReader', hash: sha(pair).digest('hex'), role, until: Date.now() + 60000 }],
      today: '2026-12-27',
      days: {
        '2026-12-26': { page_home: 1 },
        '2026-12-27': {
          src_gameballot: 6, play_gameballot: 4, registrations_gameballot: 3, entries_gameballot: 2,
          src_browsergamestopcom: 7, play_browsergamestopcom: 5, registrations_browsergamestopcom: 1, entries_browsergamestopcom: 4,
          exchangeDay: 7, exchangeClicks: 9, src_browsergamestop_exchange: 3, play_browsergamestop_exchange: 1,
          src_reddit: 8, play_reddit: 4, registrations_reddit: 2, entries_reddit: 1,
          src_browsermmorpg: 3, play_browsermmorpg: 2, registrations_browsermmorpg: 1, entries_browsermmorpg: 4,
          play_browsergamestop: 2, registrations_browsergameindex: 1, entries_private: 'hiddenName',
          samples: 2,
          sumPlaying: 7,
          peakSignedIn: 5,
          page_home: 7,
          src_instagram: 4,
          account: 'hiddenName',
        },
      },
      players: { inWorld: 3, registered: 40, active5m: 2, signedIn: 5, name: 'hiddenName' },
      servers: [{ local: false, version: '0.0.1' }, { local: true, version: '1.2.3', online: 3, token: 'hiddenName' }],
      world: { event: { title: 'Orkbande', private: 'hiddenName' } },
    }
    fs.writeFileSync(file + '.feedback', JSON.stringify({ revision:'test', rows:[
      { at:data.at, date:new Date(data.at).toISOString().slice(0,10), version:'1.3.73', kind:'guest',
        ratings:{sound:4}, liked:'Gute Musik', owner:'hiddenName' },
    ] }))
    const save = () => fs.writeFileSync(file, JSON.stringify(data))
    save()
    const server = http.createServer()
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    const origin = 'http://127.0.0.1:' + server.address().port
    const resource = origin + '/mcp'
    const watch = journal(':memory:')
    const delivered = []
    const push = subscriptions(':memory:', watch, {
      send: async (_, req) => {
        const body = JSON.parse(req.body)
        if (body.type === 'verification')
          return { status: 200, text: JSON.stringify({ challenge: body.challenge }) }
        delivered.push(body.data)
        return { status: 204 }
      },
    })
    t.after(() => {
      push.close()
      watch.close()
    })
    let votes = 0
    let manual = false
    const keys = generateKeyPairSync('ed25519')
    let executable
    let decision
    const deadline = new Date(Date.now() + 900000).toISOString()
    const plan = {
      revision: 3,
      status: 'offen',
      umsetzung: 'manuell',
      frist: deadline,
      inhalt: {
        ziel: '<script>privat</script>',
        voraussetzung: 'Beleg',
        schritte: ['Erste Prüfung', 'Bedingte Korrektur'],
        risiko: 'Folgeschaden',
        abbruch: 'Bei Abweichung',
        rueckweg: 'Sicherung',
        erfolg: 'Zehn Minuten stabil',
      },
    }
    const details = () =>
      executable ??
      (manual ? { aktion: 'plan-manuell-v1', anfrage: 'request-plan', frist: deadline, plan } : {})
    const operator = {
      signingKey: keys.privateKey,
      reader: 'secretReader',
      client: 'unbound',
      query: async (op, args) => {
        if (op.startsWith('push-')) return push.handle(op, args)
        if (op === 'planentscheidung') {
          decision = args
          return { angenommen: true }
        }
        if (op === 'entscheidung') {
          votes++
          return { angenommen: true }
        }
        return {
          fall: 42,
          modus: 'Beobachtung',
          ausfuehrung: false,
          offen: [
            {
              fall: 42,
              anfrage: 'request',
              dienst: 'Test',
              befund: '<script>test</script>',
              vorschlag: 'MCP starten',
              frist: new Date(Date.now() + 900000).toISOString(),
              ...details(),
            },
          ],
          ereignisse: [],
          stand: 5,
          anfrage: 'request',
          dienst: 'Test',
          befund: '<script>test</script>',
          vorschlag: 'MCP starten',
          frist: new Date(Date.now() + 900000).toISOString(),
          ...details(),
        }
      },
    }
    const build = 'd'.repeat(64)
    const { names, rows } = JSON.parse(fs.readFileSync(new URL('./knowledge.json', import.meta.url)))
    fs.mkdirSync(path.join(dir, 'knowledge'))
    fs.symlinkSync(build, path.join(dir, 'current'))
    fs.writeFileSync(path.join(dir, 'knowledge', build + '.json'), JSON.stringify(pack(build, '1.2.3', names, rows)))
    const instance = service({ origin, file, operator, gameRoot: dir, db: path.join(dir, 'state.sqlite') })
    server.on('request', instance.app)
    t.after(() => {
      server.close()
      instance.close()
      fs.rmSync(dir, { recursive: true, force: true })
    })
    const unauth = await fetch(resource)
    assert.equal(unauth.status, 401)
    assert.match(unauth.headers.get('www-authenticate'), /oauth-protected-resource\/mcp/)
    const md = await (await fetch(origin + '/.well-known/oauth-authorization-server')).json()
    const prm = await (await fetch(origin + '/.well-known/oauth-protected-resource/mcp')).json()
    assert.equal(prm.resource, resource)
    assert.equal(prm.resource_name, 'Eichenwacht')
    assert.equal(prm.resource_documentation, 'https://eichenwacht.klue.de/#mcp')
    const redirect_uri = 'https://client.example/callback'
    const register = (uri) =>
      fetch(md.registration_endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          redirect_uris: [uri],
          client_name: 'Dot',
          token_endpoint_auth_method: 'none',
        }),
      })
    assert.equal((await register('http://external.example/cb')).status, 400)
    const { client_id } = await (await register(redirect_uri)).json()
    assert.ok(client_id)
    const code_verifier = randomBytes(32).toString('base64url')
    const authorize = (overrides = {}) =>
      fetch(
        md.authorization_endpoint +
          '?' +
          new URLSearchParams({
            response_type: 'code',
            client_id,
            redirect_uri,
            scope: 'mcp:read',
            state: 'test-state',
            resource,
            code_challenge_method: 'S256',
            code_challenge: sha(code_verifier).digest('base64url'),
            ...overrides,
          }),
        { redirect: 'manual' },
      )
    assert.equal((await authorize({ redirect_uri: 'https://other.example/' })).status, 400)
    assert.match((await authorize({ scope: 'write' })).headers.get('location'), /error=invalid_scope/)
    async function consent() {
      const page = await authorize()
      assert.equal(page.status, 200)
      assert.equal(page.headers.get('referrer-policy'), 'strict-origin')
      const cookie = page.headers.get('set-cookie').split(';')[0]
      const request = (await page.text()).match(/name="request" value="([^"]+)"/)[1]
      const other = (await authorize()).headers.get('set-cookie').split(';')[0]
      assert.notEqual(cookie.split('=')[0], other.split('=')[0])
      const approve = (cookie, extended, source = origin, form = request, code = pair) =>
        fetch(origin + '/mcp-consent', {
          method: 'POST',
          headers: { cookie, origin: source },
          body: new URLSearchParams({ pair: code, request: form, choice: 'allow', extended }),
          redirect: 'manual',
        })
      const validRole = role === 'mcp_reader' ? 'yes' : 'no'
      async function denied(response, id, status = 403) {
        assert.equal(response.status, status)
        const message = await response.text()
        assert.ok(message.includes(id))
        for (const secret of [pair, request, cookie]) assert.ok(!message.includes(secret))
      }
      await denied(await approve(cookie, validRole, origin, 'stale'), 'MCP-01')
      for (const source of ['null', 'https://other.example'])
        await denied(await approve(cookie, validRole, source), 'MCP-02')
      for (const missing of ['', other]) await denied(await approve(missing, validRole), 'MCP-03')
      await denied(await approve(cookie, validRole, origin, request, 'short'), 'MCP-04', 400)
      await denied(await approve(cookie, role === 'mcp_reader' ? 'no' : 'yes'), 'MCP-05')
      const result = await approve(other + '; ' + cookie, validRole)
      if (result.status === 303) {
        assert.ok(result.headers.get('set-cookie').startsWith(cookie.split('=')[0] + '=;'))
        await denied(await approve(cookie, validRole), 'MCP-01')
      } else await denied(result, 'MCP-06')
      return result
    }
    const redirect = await consent()
    assert.equal(redirect.status, 303)
    assert.equal((await consent()).status, 403)
    const params = new URL(redirect.headers.get('location')).searchParams
    assert.equal(params.get('state'), 'test-state')
    const code = params.get('code')
    const exchange = (payload) =>
      fetch(md.token_endpoint, {
        method: 'POST',
        body: new URLSearchParams({ client_id, resource, ...payload }),
      })
    const grant = { grant_type: 'authorization_code', code, code_verifier, redirect_uri }
    assert.equal((await exchange({ ...grant, code_verifier: 'bad' })).status, 400)
    assert.equal((await exchange({ ...grant, resource: 'https://other.example/' })).status, 400)
    const tokens = await (await exchange(grant)).json()
    assert.ok(tokens.access_token)
    assert.equal((await exchange(grant)).status, 400)
    const headers = { Authorization: 'Bearer ' + tokens.access_token }
    assert.equal(
      (await fetch(resource, { headers: { ...headers, origin: 'https://other.example' } })).status,
      403,
    )
    const client = new Client({ name: 'test', version: '1' })
    await client.connect(new StreamableHTTPClientTransport(new URL(resource), { requestInit: { headers } }))
    const info = client.getServerVersion()
    assert.equal(info.name, 'eichenwacht-info')
    assert.equal(info.title, 'Eichenwacht')
    assert.equal(info.websiteUrl, 'https://eichenwacht.klue.de')
    assert.match(info.description, /Spielwissen.*Admin-Freigabe/)
    assert.deepEqual(
      info.icons,
      [192, 32, 48, 180, 512].map((size) => ({
        src: `${info.websiteUrl}/art/eichenwacht-${size}.png`,
        mimeType: 'image/png',
        sizes: [`${size}x${size}`],
      })),
    )
    const { tools } = await client.listTools()
    assert.equal(tools.length, role === 'mcp_reader' ? 14 : 4)
    if (role === 'mcp_player') {
      assert.deepEqual(tools.map((t) => t.name).sort(), ['gegenstaende', 'gegenstand_details', 'spielregeln', 'wissensstand'])
      for (const name of [
        'spieler_online',
        'spieler_verlauf',
        'empfehlungen_uebersicht', 'homepage_statistik', 'feedback_uebersicht', 'feedback_kommentare', 'feedback_entwicklung', 'feedback_neu',
        'welt_status',
        'server_status',
      ]) {
        const denied = await client
          .callTool({ name, arguments: {} })
          .catch((e) => ({ isError: true, message: e.message }))
        assert.ok(denied.isError)
        assert.doesNotMatch(JSON.stringify(denied), /Orkbande|peakPlaying|src_instagram|registered/)
      }
    }
    for (const tool of tools) {
      assert.equal(tool.annotations.readOnlyHint, true)
      const result = await client.callTool({
        name: tool.name,
        arguments: ['spielregeln', 'gegenstand_details'].includes(tool.name) ? { suche: 'Heiltrank' } : {},
      })
      assert.ok(result.structuredContent)
      assert.doesNotMatch(JSON.stringify(result), /hiddenName|secretReader|grants/)
      if (['spielregeln', 'gegenstaende', 'gegenstand_details', 'wissensstand'].includes(tool.name)) {
        const { aktuell, spielversion, serverversion } = result.structuredContent
        assert.deepEqual([aktuell, spielversion, serverversion], [true, '1.2.3', '1.2.3'])
        assert.doesNotMatch(JSON.stringify(result), /0\.0\.1|online|checksum|build/)
      }
      if (tool.name === 'empfehlungen_uebersicht') assert.equal(result.structuredContent.stage2,2)
      if (tool.name === 'homepage_statistik') {
        const [today, previous] = result.structuredContent.daily
        const portals = today.values.directories
        assert.equal(previous.values.reddit, null)
        assert.deepEqual(today.values.reddit, {
          homepageViews: 8, playPageViews: 4, registrations: 2, worldEntries: 1,
        })
        assert.equal(previous.values.directories, null)
        assert.deepEqual(portals['browsermmorpg.com'], {
          homepageViews: 3, playPageViews: 2, registrations: 1, worldEntries: 4,
        })
        assert.equal(portals['browsergames.top'].playPageViews, 2)
        assert.equal(portals['browsergame-index.de'].registrations, 1)
        assert.equal(Object.keys(portals).length, 5)
        assert.deepEqual(portals['gameballot.com'], { homepageViews:6, playPageViews:4, registrations:3, worldEntries:2 })
        assert.deepEqual(portals['browsergamestop.com'], { homepageViews:7, playPageViews:5, registrations:1, worldEntries:4 })
        assert.equal(previous.values.browsergamestop_exchange, null)
        assert.deepEqual(today.values.browsergamestop_exchange, {
          day:7, outboundClicks:9, incoming:{ homepageViews:3, playPageViews:1, registrations:0, worldEntries:0 },
        })
      }
      if (tool.name === 'feedback_uebersicht') assert.equal(result.structuredContent.scores.sound.mean,4)
      if (tool.name === 'feedback_kommentare') assert.equal(result.structuredContent.entries[0].liked,'Gute Musik')
      if (tool.name === 'feedback_neu') assert.equal(result.structuredContent.total,1)
      if (tool.name === 'gegenstand_details') assert.match(JSON.stringify(result), /Sternkraut/)
      if (tool.name === 'gegenstaende') assert.ok(result.structuredContent.gesamt >= 300)
      if (tool.name === 'spieler_verlauf')
        assert.equal(result.structuredContent.daily[0].values.averagePlaying, 3.5)
    }
    if (role === 'mcp_reader')
      assert.ok((await client.callTool({ name: 'spieler_verlauf', arguments: { days: 61 } })).isError)
    const rpc = async (method, params = {}) => {
      const response = await fetch(resource, {
        method: 'POST',
        headers: {
          ...headers,
          accept: 'application/json, text/event-stream',
          'content-type': 'application/json',
        },
        body: JSON.stringify({ jsonrpc: '2.0', id: 10, method, params }),
      })
      assert.equal(response.status, 200)
      return response.json()
    }
    const init = async () =>
      (
        await rpc('initialize', {
          protocolVersion: '2025-03-26',
          capabilities: {},
          clientInfo: { name: 'probe', version: '1' },
        })
      ).result.capabilities
    assert.equal((await init()).events, undefined)
    assert.equal((await rpc('events/list')).error.code, -32601)
    let preview
    operator.client = client_id
    const sub = {
      name: 'betrieb.freigabe_noetig',
      arguments: {},
      cursor: null,
      delivery: {
        mode: 'webhook',
        url: 'https://chatgpt.com/test',
        secret: 'whsec_' + randomBytes(32).toString('base64'),
      },
    }
    if (role === 'mcp_reader') {
      assert.deepEqual((await init()).events, {})
      const list = await rpc('events/list')
      assert.equal(list.result.events.length, 5)
      const subscribed = await rpc('events/subscribe', sub)
      assert.ok(subscribed.result?.id, JSON.stringify(subscribed.error))
      watch.check('Spiel', true, 'test')
      await push.tick()
      assert.deepEqual(delivered, [{ fall: 1, status: 'freigabe_noetig' }])
      const end = { name: sub.name, arguments: {}, delivery: { mode: 'webhook', url: sub.delivery.url } }
      assert.deepEqual((await rpc('events/unsubscribe', end)).result, {})
      watch.check('Backup', true, 'test')
      await push.tick()
      assert.equal(delivered.length, 1)
    } else {
      assert.equal((await init()).events, undefined)
      for (const op of ['list', 'subscribe', 'unsubscribe'])
        assert.equal((await rpc('events/' + op, sub)).error.code, -32601)
    }
    const expanded = (await client.listTools()).tools
    assert.equal(expanded.length, role === 'mcp_reader' ? 18 : 4)
    const call = (name, args = {}) =>
      client.callTool({ name, arguments: args }).catch(() => ({ isError: true }))
    if (role === 'mcp_reader') {
      assert.equal((await call('server_status')).structuredContent.turmwache.stand, 5)
      assert.equal((await call('betrieb_updates', { seit: 0 })).structuredContent.ausfuehrung, false)
      assert.ok((await call('betrieb_vorfall', { fall: -1 })).isError)
      const link = async () =>
        (await call('betrieb_entscheiden', { fall: 42 })).structuredContent.bestaetigung
      const url = await link()
      const compact = (await call('server_status')).structuredContent.turmwache.offen[0]
      assert.equal(compact.bestaetigung, url)
      assert.equal(compact.anfrage, undefined)
      assert.equal((await fetch(origin + '/mcp-consent/turmwache')).status, 403)
      const page = await fetch(url)
      const cookie = page.headers.get('set-cookie').split(';')[0]
      const html = await page.text()
      assert.doesNotMatch(html, /EW-42|MCP starten|name="proof"/)
      const challenge = html.match(/"([\w-]{43})",sealAccountRequest/)[1]
      const code = randomBytes(32).toString('base64url')
      const login = () =>
        fetch(origin + '/mcp-consent/turmwache', {
          method: 'POST',
          headers: { origin, cookie },
          body: new URLSearchParams({ code }),
        })
      assert.equal((await login()).status, 403)
      data.grants[0].operator = {
        hash: sha(challenge + '.' + code).digest('hex'),
        until: Date.now() + 120000,
      }
      save()
      const consent = await (await login()).text()
      assert.doesNotMatch(consent, /<script>/)
      const proof = consent.match(/name="proof" value="([^"]+)"/)[1]
      const submit = (src) =>
        fetch(origin + '/mcp-consent/turmwache', {
          method: 'POST',
          headers: { origin: src, cookie },
          body: new URLSearchParams({ wahl: 'ja', proof }),
        })
      assert.equal((await submit('https://example.com')).status, 403)
      data.grants[0].operator.until = Date.now() - 1
      save()
      assert.equal((await submit(origin)).status, 403)
      data.grants[0].operator.until = Date.now() + 60000
      save()
      assert.equal(votes, 0)
      assert.equal((await submit(origin)).status, 200)
      assert.equal((await submit(origin)).status, 403)
      assert.equal(votes, 1)
      manual = true
      const p = (await call('betrieb_entscheiden', { fall: 42 })).structuredContent
      assert.deepEqual(p.plan, plan)
      const incident = (await call('betrieb_vorfall', { fall: 42 })).structuredContent
      assert.equal(incident.anfrage, undefined)
      assert.equal(incident.bestaetigung, p.bestaetigung)
      assert.equal(
        (await call('server_status')).structuredContent.turmwache.offen[0].bestaetigung,
        p.bestaetigung,
      )
      const ask = await fetch(p.bestaetigung)
      const planCookie = ask.headers.get('set-cookie').split(';')[0]
      const first = await ask.text()
      assert.doesNotMatch(first, /Erste Prüfung|Folgeschaden|EW-42/)
      const token = first.match(/"([\w-]{43})",sealAccountRequest/)[1]
      data.grants[0].operator = { hash: sha(token + '.' + code).digest('hex'), until: Date.now() + 60000 }
      save()
      const postPlan = (body) =>
        fetch(origin + '/mcp-consent/turmwache', {
          method: 'POST',
          headers: { origin, cookie: planCookie },
          body: new URLSearchParams(body),
        })
      const view = await (await postPlan({ code })).text()
      assert.match(view, /Fassung 3/)
      assert.match(
        view,
        /Erste Prüfung.*Bedingte Korrektur.*Folgeschaden.*Bei Abweichung.*Sicherung.*Zehn Minuten stabil/,
      )
      assert.doesNotMatch(view, /<script>|Backup einmal hochladen|Probeweise zustimmen/)
      assert.equal(decision, undefined)
      const confirm = {
        proof: view.match(/name="proof" value="([^"]+)"/)[1],
        wahl: 'ja',
        revision: 4,
        aktion: 'backup-upload-v1',
      }
      assert.match(await (await postPlan(confirm)).text(), /Planfassung 3 freigegeben/)
      assert.deepEqual(decision, {
        fall: 42,
        anfrage: 'request-plan',
        aktion: 'plan-manuell-v1',
        revision: 3,
        wahl: 'ja',
      })
      assert.equal((await postPlan(confirm)).status, 403)
      assert.equal(votes, 1)
      manual = false
      const order = {
        typ: 'plan-befehle-v1',
        fall: 42,
        revision: 4,
        frist: deadline,
        ziel: 'Spielserver',
        befehle: [
          '/usr/bin/systemctl is-active --quiet nginx.service',
          '/usr/bin/systemctl --no-ask-password --job-mode=fail reload nginx.service',
          '/usr/bin/systemctl is-active --quiet nginx.service',
        ],
      }
      const hash = sha(JSON.stringify(order)).digest('hex')
      executable = {
        aktion: order.typ,
        anfrage: 'request-job',
        frist: deadline,
        plan: {
          ...plan,
          revision: 4,
          umsetzung: 'einmalig',
          auftrag: order,
          ausfuehrungsstatus: 'offen',
          pruefsumme: hash,
        },
      }
      const job = (await call('betrieb_entscheiden', { fall: 42 })).structuredContent
      assert.equal(job.dotText.split('\n').slice(1, -1).join('\n'), order.befehle.join('\n'))
      assert.ok(job.dotText.includes(hash))
      assert.equal((await call('server_status')).structuredContent.turmwache.offen[0].dotText, job.dotText)
      assert.equal((await call('betrieb_vorfall', { fall: 42 })).structuredContent.dotText, job.dotText)
      const secretPage = await fetch(job.bestaetigung)
      const jobCookie = secretPage.headers.get('set-cookie').split(';')[0]
      const locked = await secretPage.text()
      assert.doesNotMatch(locked, /systemctl|nginx|EW-42/)
      const jobChallenge = locked.match(/"([\w-]{43})",sealAccountRequest/)[1]
      data.grants[0].operator = {
        hash: sha(jobChallenge + '.' + code).digest('hex'),
        until: Date.now() + 60000,
      }
      save()
      const postJob = (body) =>
        fetch(origin + '/mcp-consent/turmwache', {
          method: 'POST',
          headers: { origin, cookie: jobCookie },
          body: new URLSearchParams(body),
        })
      const content = await (await postJob({ code })).text()
      assert.ok(content.includes(job.dotText))
      assert.match(content, /Genau diese Befehle einmal ausführen/)
      const proofJob = content.match(/name="proof" value="([^"]+)"/)[1]
      assert.equal(decision.signatur, undefined)
      assert.equal(
        (await postJob({ proof: proofJob, wahl: 'ja', befehle: 'fremd', pruefsumme: 'falsch' })).status,
        200,
      )
      assert.equal(decision.pruefsumme, hash)
      assert.ok(
        verify(
          null,
          Buffer.from(JSON.stringify(order)),
          keys.publicKey,
          Buffer.from(decision.signatur, 'base64url'),
        ),
      )
      assert.equal((await postJob({ proof: proofJob, wahl: 'ja' })).status, 403)
      executable.plan.pruefsumme = 'falsch'
      assert.ok((await call('betrieb_entscheiden', { fall: 42 })).isError)
      executable = undefined
      preview = await link()
      operator.reader = 'someoneElse'
      assert.equal((await client.listTools()).tools.length, 14)
      assert.ok((await call('betrieb_updates')).isError)
      operator.reader = 'secretReader'
    } else assert.ok((await call('betrieb_updates')).isError)
    await client.close()
    const refresh = { grant_type: 'refresh_token', refresh_token: tokens.refresh_token }
    const renewed = await (await exchange(refresh)).json()
    assert.ok(renewed.refresh_token)
    headers.Authorization = 'Bearer ' + renewed.access_token
    if (role === 'mcp_reader') assert.equal((await rpc('events/list')).result.events.length, 5)
    data.at -= 40000
    save()
    assert.notEqual((await fetch(resource, { headers })).status, 405)
    data.at = Date.now()
    const grants = data.grants
    data.grants = []
    save()
    assert.equal((await fetch(resource, { headers })).status, 401)
    if (preview) assert.equal((await fetch(preview)).status, 403)
    data.grants = grants
    save()
    assert.equal((await exchange(refresh)).status, 400)
    assert.equal((await exchange({ ...refresh, refresh_token: renewed.refresh_token })).status, 400)
  })
