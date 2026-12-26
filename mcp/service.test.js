import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import http from 'node:http'
import { createHash, randomBytes } from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import { service } from './service.js'

const sha = (s) => createHash('sha256').update(s)
for (const role of ['mcp_player', 'mcp_reader'])
  test('OAuth, PKCE, tools and revocation for ' + role, async (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ew-oauth-'))
    const file = path.join(dir, 'summary.json')
    const pair = randomBytes(18).toString('base64url')
    const data = {
      schema: 1,
      at: Date.now(),
      grants: [{ id: 'secretReader', hash: sha(pair).digest('hex'), role, until: Date.now() + 60000 }],
      today: '2026-12-26',
      days: {
        '2026-12-26': {
          samples: 2,
          sumPlaying: 7,
          peakSignedIn: 5,
          page_home: 7,
          src_instagram: 4,
          account: 'hiddenName',
        },
      },
      players: { inWorld: 3, registered: 40, active5m: 2, signedIn: 5, name: 'hiddenName' },
      servers: [{ online: 3, token: 'hiddenName' }],
      world: { event: { title: 'Orkbande', private: 'hiddenName' } },
    }
    const save = () => fs.writeFileSync(file, JSON.stringify(data))
    save()
    const server = http.createServer()
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    const origin = 'http://127.0.0.1:' + server.address().port
    const resource = origin + '/mcp'
    let votes = 0
    const operator = {
      reader: 'secretReader',
      client: 'unbound',
      query: async (op, args) => {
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
            },
          ],
          ereignisse: [],
          stand: 5,
          anfrage: 'request',
          dienst: 'Test',
          befund: '<script>test</script>',
          vorschlag: 'MCP starten',
          frist: new Date(Date.now() + 900000).toISOString(),
        }
      },
    }
    const instance = service({ origin, file, operator, db: path.join(dir, 'state.sqlite') })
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
    assert.equal(tools.length, role === 'mcp_reader' ? 8 : 3)
    if (role === 'mcp_player') {
      assert.deepEqual(tools.map((t) => t.name).sort(), ['gegenstaende', 'gegenstand_details', 'spielregeln'])
      for (const name of [
        'spieler_online',
        'spieler_verlauf',
        'homepage_statistik',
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
      if (tool.name === 'gegenstand_details') assert.match(JSON.stringify(result), /Sternkraut/)
      if (tool.name === 'gegenstaende') assert.ok(result.structuredContent.gesamt >= 300)
      if (tool.name === 'spieler_verlauf')
        assert.equal(result.structuredContent.daily[0].values.averagePlaying, 3.5)
    }
    if (role === 'mcp_reader')
      assert.ok((await client.callTool({ name: 'spieler_verlauf', arguments: { days: 61 } })).isError)
    let preview
    operator.client = client_id
    const expanded = (await client.listTools()).tools
    assert.equal(expanded.length, role === 'mcp_reader' ? 12 : 3)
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
      const html = await (await fetch(url)).text()
      assert.doesNotMatch(html, /<script>/)
      const proof = html.match(/name="proof" value="([^"]+)"/)[1]
      const submit = (src) =>
        fetch(origin + '/mcp-consent/turmwache', {
          method: 'POST',
          headers: { origin: src },
          body: new URLSearchParams({ wahl: 'ja', proof }),
        })
      assert.equal((await submit('https://example.com')).status, 403)
      assert.equal(votes, 0)
      assert.equal((await submit(origin)).status, 200)
      assert.equal((await submit(origin)).status, 403)
      assert.equal(votes, 1)
      preview = await link()
      operator.reader = 'someoneElse'
      assert.equal((await client.listTools()).tools.length, 8)
      assert.ok((await call('betrieb_updates')).isError)
      operator.reader = 'secretReader'
    } else assert.ok((await call('betrieb_updates')).isError)
    await client.close()
    const refresh = { grant_type: 'refresh_token', refresh_token: tokens.refresh_token }
    const renewed = await (await exchange(refresh)).json()
    assert.ok(renewed.refresh_token)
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
