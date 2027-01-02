import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createDirectory, normalizeServerUrl, startHeartbeat } from '../server/directory.js'
import { exchangeFooter } from '../server/trafficExchange.js'
import { createPages } from '../server/pages.js'

test('Server directory validates URLs, protects tokens, expires stale entries and lists online servers', () => {
  let clock = 1_000_000
  const game = { onlineCount: 4, rules: { pvp: true } }
  const release = { version: '0.43.0', build: 'a'.repeat(64) }
  const dir = createDirectory({
    game,
    release,
    env: {
      PUBLIC_URL: 'https://eichenwacht.klue.de',
      SERVER_NAME: 'Eichenwacht · Hauptwelt',
    },
    now: () => clock,
  })

  // Initial listing has the local official server.
  const initial = dir.list('https://eichenwacht.klue.de')
  assert.equal(initial.totalServers, 1)
  assert.equal(initial.totalOnline, 4)
  assert.equal(initial.servers[0].playUrl, '/spielen')
  assert.equal(initial.servers[0].official, true)

  // Reject private/HTTP/malformed URLs.
  assert.equal(normalizeServerUrl('http://example.com'), null)
  assert.equal(normalizeServerUrl('https://127.0.0.1:8080'), null)
  assert.equal(normalizeServerUrl('https://192.168.1.5'), null)
  assert.equal(normalizeServerUrl('https://localhost'), null)
  assert.equal(normalizeServerUrl('https://user:pass@welt.example.de'), null)
  assert.ok(normalizeServerUrl('https://welt.example.de'))

  const badUrl = dir.register({ url: 'http://welt2.example.de', token: 'a'.repeat(24), name: 'Welt 2' }, '1.2.3.4')
  assert.equal(badUrl.status, 400)

  const selfDup = dir.register(
    { url: 'https://eichenwacht.klue.de', token: 'a'.repeat(24), name: 'Duplikat' },
    '1.2.3.4',
  )
  assert.equal(selfDup.status, 400)

  // Register a valid community server.
  const reg = dir.register(
    {
      url: 'https://nordmark.example.de',
      playUrl: '/spielen',
      token: 'secret-token-for-nordmark-01',
      name: 'Nordmark Rollenspiel',
      description: 'Friedlicher Community-Server',
      region: 'Österreich (EU)',
      language: 'Deutsch',
      version: '0.43.0',
      online: 9,
      capacity: 50,
      pvp: false,
    },
    '203.0.113.10',
  )
  assert.equal(reg.status, 200)
  assert.equal(reg.ok, true)

  const listed = dir.list('https://eichenwacht.klue.de')
  assert.equal(listed.totalServers, 2)
  assert.equal(listed.totalOnline, 13)
  assert.equal(listed.servers[1].name, 'Nordmark Rollenspiel')
  assert.equal(listed.servers[1].playUrl, 'https://nordmark.example.de/spielen')
  assert.equal(listed.servers[1].official, false)
  assert.equal(listed.servers[1].pvp, false)
  assert.equal(listed.servers[1].tokenHash, undefined)

  // Reject cross-origin playUrl.
  const badPlay = dir.register(
    {
      url: 'https://suedmark.example.de',
      playUrl: 'https://evil.example.org/phish',
      token: 'secret-token-for-suedmark-01',
      name: 'Südmark',
    },
    '203.0.113.11',
  )
  assert.equal(badPlay.status, 400)

  // Reject hijack with a different token while active.
  const hijack = dir.register(
    {
      url: 'https://nordmark.example.de',
      token: 'attacker-token-00000000000',
      name: 'Gehijackt',
      online: 999,
    },
    '198.51.100.7',
  )
  assert.equal(hijack.status, 403)

  // Updating with matching token works.
  clock += 30_000
  const upd = dir.register(
    {
      url: 'https://nordmark.example.de',
      token: 'secret-token-for-nordmark-01',
      name: 'Nordmark Rollenspiel',
      online: 12,
    },
    '203.0.113.10',
  )
  assert.equal(upd.status, 200)
  assert.equal(dir.list().totalOnline, 16)

  // Stale entry expires cleanly after TTL.
  clock += dir.ttlMs + 1000
  assert.equal(dir.list().totalServers, 1)

  // Re-register and cleanly sign off via status: 'offline'.
  dir.register(
    {
      url: 'https://nordmark.example.de',
      token: 'secret-token-for-nordmark-02',
      name: 'Nordmark',
      online: 2,
    },
    '203.0.113.10',
  )
  assert.equal(dir.list().totalServers, 2)
  const bye = dir.register(
    {
      url: 'https://nordmark.example.de',
      token: 'secret-token-for-nordmark-02',
      status: 'offline',
    },
    '203.0.113.10',
  )
  assert.equal(bye.status, 200)
  assert.equal(bye.removed, true)
  assert.equal(dir.list().totalServers, 1)
})

test('Heartbeat reporter posts live status to central directory when configured', async () => {
  const calls = []
  const reporter = startHeartbeat({
    game: { onlineCount: 7, rules: { pvp: true } },
    release: { version: '0.43.0' },
    env: {
      PUBLIC_URL: 'https://community.example.de',
      DIRECTORY_URL: 'https://eichenwacht.klue.de/api/servers/heartbeat',
      DIRECTORY_TOKEN: 'fixed-community-token-1234',
      SERVER_NAME: 'Eichenhain',
    },
    fetchImpl: async (url, init) => {
      calls.push({ url, body: JSON.parse(init.body) })
      return { ok: true }
    },
  })
  await reporter.beat('online')
  reporter.stop()
  assert.equal(calls.length, 1)
  assert.equal(calls[0].url, 'https://eichenwacht.klue.de/api/servers/heartbeat')
  assert.equal(calls[0].body.url, 'https://community.example.de')
  assert.equal(calls[0].body.playUrl, 'https://community.example.de/spielen')
  assert.equal(calls[0].body.online, 7)
  assert.equal(calls[0].body.name, 'Eichenhain')
})

test('Legal pages inject escaped operator details when IMPRESSUM_* env vars are set', () => {
  const pages = createPages({
    root: join(process.cwd(), 'client'),
    release: { version: '0.43.0' },
    env: {
      PUBLIC_URL: 'https://eichenwacht.klue.de',
      IMPRESSUM_NAME: 'Max <Mustermann>',
      IMPRESSUM_ADDRESS: 'Eichenweg 1; 12345 Musterstadt',
      IMPRESSUM_EMAIL: 'kontakt@example.de',
    },
  })
  const impressum = pages.render('impressum').toString('utf8')
  assert.ok(impressum.includes('Max &lt;Mustermann&gt;'))
  assert.ok(impressum.includes('Eichenweg 1<br />12345 Musterstadt'))
  assert.ok(impressum.includes('mailto:kontakt@example.de'))
  assert.ok(!impressum.includes('Max <Mustermann>'))
})

test('HTTP server serves player homepage, /spielen, manual, legal pages, SEO, Range video and server API', { timeout: 20000 }, async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'eichenwacht-home-'))
  let child
  t.after(async () => {
    // SIGTERM writes the final save. Keep the fixture directory until that write is done.
    if (child?.exitCode === null && child.signalCode === null) {
      child.kill('SIGTERM')
      await once(child, 'exit')
    }
    rmSync(dir, { recursive: true, force: true })
  })

  child = spawn(process.execPath, ['server/main.js'], {
    env: {
      ...process.env,
      PORT: '0',
      HOST: '127.0.0.1',
      SAVE_FILE: join(dir, 'world.json'),
      OPENAI_API_KEY: '',
      PUBLIC_URL: 'https://eichenwacht.klue.de',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  })

  const base = await new Promise((resolve, reject) => {
    let err = ''
    child.stderr.on('data', (d) => (err += d))
    child.stdout.on('data', (d) => {
      const m = d.toString().match(/http:\/\/127\.0\.0\.1:\d+/)
      if (m) resolve(m[0])
    })
    child.on('exit', (code) => reject(new Error(err || 'exit ' + code)))
  })

  // Homepage at /
  const homeRes = await fetch(base + '/')
  assert.equal(homeRes.status, 200)
  const homeHtml = await homeRes.text()
  const slot = homeHtml.match(/<template id="exchange-slot">(.+?)<\/template>/)
  assert.ok(slot)
  const buffer = Buffer.from(homeHtml)
  assert.equal(exchangeFooter(buffer, null), buffer)
  const target = 'https://browsergamestop.com/test/fixture'
  const active = exchangeFooter(buffer, {url:target}).toString()
  assert.equal(active.split(target).length, 2)
  assert.ok(active.includes('href="' + target + '" data-exchange target="_blank" rel="noopener" referrerpolicy="origin"'))
  assert.doesNotMatch(active, /id="exchange-slot"/)
  assert.doesNotMatch(slot[1], /href=|src=|https?:/)
  assert.match(slot[1], /rel="noopener" referrerpolicy="origin"/)
  assert.doesNotMatch(homeHtml.replace(slot[0], ''), /data-exchange|referrerpolicy="origin"/)
  const footer = homeHtml.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/)?.[0]
  assert.ok(footer?.includes('<a href="https://browsermmorpg.com/vote.php?id=2141" target="_blank" rel="noopener noreferrer">Auf BrowserMMORPG abstimmen</a>'))
  assert.equal(homeHtml.match(/browsermmorpg\.com/gi)?.length, 1)
  assert.doesNotMatch(homeHtml, /rating_card\.js|browsermmorpg\.com\/img\//i)
  assert.ok(homeHtml.includes('<h1>Betritt die Welt von Eichenwacht</h1>'))
  assert.ok(homeHtml.includes('href="/spielen"'))
  assert.ok(homeHtml.includes('href="/handbuch"'))
  assert.ok(homeHtml.includes('href="/impressum"'))
  assert.ok(homeHtml.includes('href="/datenschutz"'))
  assert.ok(homeHtml.includes('"@type": "VideoGame"'))
  for (const gallery of ['/voelker.html', '/ortschaften.html', '/tiere.html', '/gegner.html', '/kreaturen.html']) {
    assert.ok(homeHtml.includes('href="' + gallery + '"'))
    const res = await fetch(base + gallery)
    assert.equal(res.status, 200)
    assert.ok((await res.text()).includes('<canvas'))
  }
  assert.doesNotMatch(homeHtml, /vergleich\/(vorher|nachher)-/)
  assert.match(homeHtml, /href="\/hirsch.html"/)
  assert.match(homeHtml, /href="\/handbuch#nachschlagen"/)
  assert.equal(homeHtml.match(/class="showroom"/g).length, 9)
  const comparison = await (await fetch(base + '/vergleich.html')).text()
  assert.doesNotMatch(comparison, /0\.1[24]\.|(vorher|nachher)-/)
  const scenes = new Set([...comparison.matchAll(/<option value="([a-z0-9]+)">/g)].map(m => m[1]))
  assert.equal(scenes.size, 10)
  for (const scene of scenes) {
    for (const phase of ['tag', 'nacht']) {
      const file = '/vergleich/' + phase + '-' + scene + '.jpg'
      const res = await fetch(base + file)
      assert.ok(res.ok, file)
      assert.equal(Buffer.from(await res.arrayBuffer()).readUInt16BE(), 0xffd8, file)
    }
  }
  const stills = new Set([...homeHtml.matchAll(/(?:src|poster)="(\/home\/[a-z]+\.jpg)"/g)].map((m) => m[1]))
  assert.ok(homeHtml.includes('href="/ortschaften.html#gardens"'))
  assert.ok(homeHtml.includes('href="/ortschaften.html#observatory"'))
  assert.ok(homeHtml.includes('href="/ortschaften.html#shop-inn"'))
  assert.equal(stills.size, 14)
  for (const still of stills) {
    const res = await fetch(base + still)
    assert.equal(res.status, 200, still)
    assert.match(res.headers.get('content-type'), /^image\/jpeg/, still)
    assert.equal(Buffer.from(await res.arrayBuffer()).readUInt16BE(), 0xffd8, still)
  }
  const preview = homeHtml.match(/<video\b[^>]*id="preview-video"[\s\S]*?<\/video>/)?.[0]
  assert.match(preview, /preload="none"/)
  assert.equal(homeHtml.match(/<video\b/g).length, 1)
  for (const path of ['/filmGallery.js', 'https://www.instagram.com/lukasweberruss/', 'https://www.youtube.com/channel/UCgdICkbGKIAgHizNaJ1MHdw']) assert.ok(homeHtml.includes(path))
  assert.ok(preview?.includes('src="/art/vorschau.mp4?v=110"'))
  assert.ok(preview.includes('src="/art/vorschau.webm?v=110"'))
  assert.match(preview, /\bmuted\b/)
  assert.match(preview, /\bcontrols\b/)
  assert.doesNotMatch(preview, /\bautoplay\b/)
  assert.match(homeHtml, /"duration": "PT27S"/)
  // The listening room has no autoplay or eager downloads.
  assert.ok(homeHtml.includes('id="rune-lab"'))
  assert.ok(homeHtml.includes('href="#runen"'))
  assert.match(homeHtml, /href="#hoerraum"/)
  assert.match(homeHtml, /<audio preload="none" controls hidden><\/audio>/)
  assert.ok(!homeHtml.includes('.mp3'))
  // Homepage must NOT load the game engine or audio scripts.
  assert.ok(!homeHtml.includes('client.js'))
  assert.ok(!homeHtml.includes('sound.js'))
  assert.ok(!homeHtml.includes('orchestra.mp3'))

  // Story text belongs to the game server. The public tour is safe before either ending.
  for (const route of ['/secondBook.js','/server/secondBook.js','/passage.js','/voyage.js'])
    assert.equal((await fetch(base + route)).status,404)
  const { book } = await import('../server/secondBook.js')
  for (const page of [homeHtml, await (await fetch(base+'/handbuch')).text(), await (await fetch(base+'/ortschaften.html')).text()]) {
    for (const part of Object.values(book)) {
      assert.ok(!page.includes(part.title))
      for (const line of part.lines) if(line.length > 30) assert.ok(!page.includes(line))
    }
  }

  // Game & Login at /spielen + redirect from /spielen/
  const gameRes = await fetch(base + '/spielen')
  assert.equal(gameRes.status, 200)
  assert.equal(gameRes.headers.get('cache-control'), 'no-store')
  const gameHtml = await gameRes.text()
  assert.ok(gameHtml.includes('name="eichenwacht-build"'))
  assert.ok(gameHtml.includes('src="client.js"'))

  const redir = await fetch(base + '/spielen/', { redirect: 'manual' })
  assert.equal(redir.status, 308)
  assert.equal(redir.headers.get('location'), '/spielen')

  // Manual & Legal pages
  for (const [route, snippet] of [
    ['/handbuch', '<h1>Benutzerhandbuch</h1>'],
    ['/impressum', '<h1>Impressum</h1>'],
    ['/datenschutz', '<h1>Datenschutzerklärung</h1>'],
  ]) {
    const r = await fetch(base + route)
    assert.equal(r.status, 200, route)
    const html = await r.text()
    assert.ok(html.includes(snippet), route)
    assert.ok(html.includes(`rel="canonical" href="https://eichenwacht.klue.de${route}"`), route)
  }

  assert.ok((await fetch(base + '/guide.js')).ok)
  // SEO endpoints
  const robots = await (await fetch(base + '/robots.txt')).text()
  assert.ok(robots.includes('Sitemap: https://eichenwacht.klue.de/sitemap.xml'))
  assert.ok(robots.includes('Disallow: /api/'))

  const sitemap = await (await fetch(base + '/sitemap.xml')).text()
  assert.ok(sitemap.includes('<loc>https://eichenwacht.klue.de/</loc>'))
  assert.ok(sitemap.includes('<loc>https://eichenwacht.klue.de/spielen</loc>'))
  assert.ok(sitemap.includes('<loc>https://eichenwacht.klue.de/gegner.html</loc>'))
  assert.ok(sitemap.includes('<loc>https://eichenwacht.klue.de/handbuch</loc>'))
  assert.ok(sitemap.includes('<loc>https://eichenwacht.klue.de/medien</loc>'))
  assert.ok(sitemap.includes('<loc>https://eichenwacht.klue.de/hirsch.html</loc>'))
  for (const lang of ['de', 'en']) {
    const media = await fetch(base + '/medien/?lang=' + lang)
    assert.equal(media.headers.get('content-language'), lang)
    const html = await media.text()
    assert.ok(!html.includes('__AUDIO__'))
    assert.equal(html.match(/<video /g).length, 15)
    assert.equal(html.match(/preload="none"/g).length, 15)
    assert.equal(html.match(new RegExp('-' + lang.toUpperCase() + '.mp4" controls','g')).length, 6)
    const files = [...html.matchAll(/href="([^"]+)" download/g)].map(m => m[1])
    assert.ok(files.includes('/filme/frostspiel.mp4?v=1372'))
    assert.ok(files.includes('/filme/frostspiel.jpg?v=1372'))
    assert.match(html,/0:27 · 16∶9 · DE/)
    assert.equal(files.filter(path => path.split('?')[0].endsWith('.mp4')).length, 21)
    assert.equal(files.filter(path => path.startsWith('/filme/') && path.split('?')[0].endsWith('.jpg')).length, 8)
    assert.ok(html.includes(lang === 'en' ? 'In-game footage' : 'Direkt aus dem Spiel'))
    assert.ok(html.includes(lang === 'en' ? 'Four against the frost troll' : 'Vier gegen den Frosttroll'))
    assert.ok(html.includes('instagram.com/lukasweberruss/') && html.includes('youtube.com/channel/UCgdICkbGKIAgHizNaJ1MHdw'))
    for (const file of files) {
      const reply = await fetch(base + file, {method:'HEAD'})
      assert.equal(reply.status,200,file)
      if (file.endsWith('.zip')) assert.equal(reply.headers.get('content-type'),'application/zip')
    }
    const partial = await fetch(base + files.find(path => path.endsWith('.mp4')), {headers:{Range:'bytes=0-31'}})
    assert.equal(partial.status,206)
    assert.equal((await partial.arrayBuffer()).byteLength,32)
  }

  const verify = await fetch(base + '/google169ec90d0b2f5bdc.html')
  assert.equal(verify.status, 200)
  assert.equal((await verify.text()).trim(), 'google-site-verification: google169ec90d0b2f5bdc.html')

  // Video Range streaming (206 Partial Content for Safari/iPad compatibility)
  for (const [asset, expectedType] of [
    ['/recordings/oath.mp3', 'audio/mpeg'],
    ['/rootKing/crown.mp3', 'audio/mpeg'],
    ['/hirsch.html', 'text/html; charset=utf-8'],
    ['/hirsch/hirsch.glb', 'model/gltf-binary'],
    ['/hirsch/sudkessel.glb', 'model/gltf-binary'],
    ['/hirsch/paving.webp', 'image/webp'],
    ['/bossMusic/orcChief/crown.mp3', 'audio/mpeg'],
    ['/foley/wing.mp3', 'audio/mpeg'],
    ...['weltspiel', 'merlespiel', 'frostspiel', 'einstieg', 'merle', 'frost', 'streifzug', 'krug'].flatMap(key => [
      ['/filme/' + key + '.mp4', 'video/mp4'], ['/filme/' + key + '.jpg', 'image/jpeg'],
    ]),
    ['/art/vorschau.webm?v=110', 'video/webm'],
    ['/art/vorschau.mp4?v=110', 'video/mp4'],
  ]) {
    const videoRange = await fetch(base + asset, { headers: { Range: 'bytes=0-1023' } })
    assert.equal(videoRange.status, 206, asset)
    assert.equal(videoRange.headers.get('content-type'), expectedType, asset)
    assert.equal(videoRange.headers.get('accept-ranges'), 'bytes', asset)
    assert.match(videoRange.headers.get('content-range'), /^bytes 0-1023\/\d+$/)
    assert.equal((await videoRange.arrayBuffer()).byteLength, 1024)
  }

  // Live server directory API + external heartbeat
  const postRes = await fetch(base + '/api/servers/heartbeat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      url: 'https://ostmark.example.de',
      token: 'ostmark-heartbeat-token-99',
      name: 'Ostmark RP',
      description: 'Rollenspiel-Server Ostmark',
      region: 'Schweiz (EU)',
      online: 5,
      version: '0.43.0',
    }),
  })
  assert.equal(postRes.status, 200)
  const visitors = await fetch(base + '/api/adventurers?lang=en')
  assert.equal(visitors.status,200)
  assert.deepEqual((await visitors.json()).list,[])
  assert.equal((await fetch(base + '/api/adventurers',{method:'POST'})).status,405)
  const listRes = await fetch(base + '/api/servers')
  assert.equal(listRes.status, 200)
  const listData = await listRes.json()
  assert.equal(listData.totalServers, 2)
  assert.equal(listData.totalOnline, 5)
  assert.equal(listData.servers[0].playUrl, '/spielen')
  assert.equal(listData.servers[1].name, 'Ostmark RP')
  assert.equal(listData.servers[1].playUrl, 'https://ostmark.example.de/spielen')
})

test('PvP chapter links all three modes, four arena previews and the season board in every language', () => {
  const pages = createPages({root:'client',release:{version:'1.0',build:'test'},env:{},martial:true})
  for(const [lang, heading] of Object.entries({ de:'Spieler gegen Spieler', en:'Player versus player', fr:'Joueur contre joueur', es:'Jugador contra jugador' })) {
    const home = pages.render('home',{},lang).toString()
    assert.match(home, /<nav class="nav"[^>]*>[^]*?href="#pvp"/)
    const chapter = home.split('<section id="pvp"')[1].split('<section id="mcp"')[0]
    assert.ok(chapter.includes(heading))
    assert.equal(chapter.match(/<article>/g).length,3)
    assert.equal(chapter.match(/<img src="\/home\/arena-\d\.webp/g).length,4)
    assert.ok(chapter.includes('id="league"'))
    assert.equal(home.match(/id="league"/g).length,1)
  }
})

test('Startseite zeigt alle aktuellen Klassen, Spezialisierungen und Arenen schon ohne JavaScript', async () => {
  const { paths, potency } = await import('../client/masteries.js')
  const { rooms } = await import('../client/arenaRooms.js')
  const { spells } = await import('../client/world.js')
  const { arts } = await import('../client/martial.js')
  const pages = createPages({ root: 'client', release: { version: '1.0', build: 'test' }, env: {}, martial: true })
  for (const lang of ['de', 'en', 'fr', 'es']) {
    const home = pages.render('home', {}, lang).toString()
    assert.match(home, /<nav class="nav"[^>]*>[^]*?href="#klassen"/)
    const chapter = home.split('<section id="klassen"')[1].split('</section>')[0]
    assert.equal(chapter.match(/<article>/g).length, 3)
    assert.deepEqual([...chapter.matchAll(/data-path="(\w+)"/g)].map(m => m[1]).sort(), Object.keys(paths).sort())
    for (const points of [60, 40]) {
      assert.ok(chapter.includes(points + ' · +' + Math.round(100 * (potency(points) - 1))))
    }
    assert.ok(chapter.includes('· ' + Object.keys(spells).length + ' '))
    for (const school of ['melee','ranged']) {
      const count = Object.values(arts).filter(a => a.group === school).length
      assert.ok(chapter.includes('· ' + count + ' '))
    }
    for (const room of rooms) {
      const src = '/home/arena-' + room.id + '.webp?v=1.0'
      assert.ok(home.includes('<a href="' + src + '"><img src="' + src + '"'))
    }
    assert.match(home, /<ol class="court-steps">[^]*?20 [^]*?15 [^]*?1 vs 1[^]*?2 vs 2[^]*?4 vs 4/)
  }
})

test('Homepage, Handbuch und Vorschauen verwenden die gemeinsamen Kataloge in vier Sprachen', async () => {
  const { siteFacts } = await import('../server/pages.js')
  const { rideables } = await import('../client/mounts.js')
  const { petMoves } = await import('../client/companions.js')
  const { skills } = await import('../client/world.js')
  const { species } = await import('../client/depths.js')
  const { farmAnimals } = await import('../client/fieldguide.js')
  const pages = createPages({ root: 'client', release: { version: 'test' }, env: {} })
  assert.equal(siteFacts.mounts, Object.keys(rideables).length)
  assert.equal(siteFacts.pets, Object.keys(petMoves).length)
  assert.equal(siteFacts.species, Object.keys({ ...species, ...farmAnimals }).length)
  for (const lang of ['de', 'en', 'fr', 'es']) {
    const home = pages.render('home', {}, lang).toString()
    assert.doesNotMatch(home, /\{\{|Drei Klassen|ohne Klassen/)
    assert.ok(home.includes(siteFacts.species + ' '))
    assert.ok(home.includes('node server/main.js --game-only'))
    assert.ok(home.includes('docs/SERVERBETRIEB.md'))
    if (lang === 'de') assert.ok(home.includes('Ein Charakter. Drei Kampfschulen. Neun Spezialisierungen.'))
    assert.ok(pages.render('handbuch', {}, lang).toString().includes(Object.keys(skills).length + ' '))
    assert.ok(home.includes('href="/angriffe.html"'))
  }
})

test('Eine neue Veröffentlichung wechselt Text und Bilder atomar ohne Neustart und behält Betreiberdaten', async t => {
  const { mkdirSync, symlinkSync, renameSync, writeFileSync } = await import('node:fs')
  const { publishedPages } = await import('../server/pageRouter.js')
  const { versioned } = await import('../infra/build-site.mjs')
  const { siteFile } = await import('../infra/site-files.mjs')
  const tmp = mkdtempSync(join(tmpdir(), 'site-swap-'))
  t.after(() => rmSync(tmp, { recursive: true, force: true }))
  const pages = publishedPages(join(tmp, 'current'), { version: '1.0' }, { SERVER_NAME: 'A & B', PUBLIC_URL: 'https://world.example' })
  await assert.rejects(pages.render('home'), { code: 'ENOENT' })
  for (const id of ['one', 'two', 'one']) {
    mkdirSync(join(tmp, id, 'fr'), { recursive: true })
    const html = '<img src="/home/map.jpg"><script src="/home.js"></script> __SERVER_NAME__ __VERSION__ __ORIGIN__'
    writeFileSync(join(tmp, id, 'fr/home.html'), versioned(html, id))
    symlinkSync(id, join(tmp, 'next'))
    renameSync(join(tmp, 'next'), join(tmp, 'current'))
    const body = (await pages.render('home', { url: '/?lang=fr' })).toString()
    assert.equal(body, '<img src="/site/' + id + '/home/map.jpg"><script src="/site/' + id + '/home.js"></script> A &amp; B 1.0 https://world.example')
  }
  assert.equal(versioned('"__ORIGIN__/home/map.jpg"', 'v'), '"__ORIGIN__/site/v/home/map.jpg"')
  assert.equal(versioned("import('./listening.js')", 'v'), "import('/site/v/listening.js')")
  assert.equal(versioned("import './i18n.js'", 'v'), "import '/i18n.js'")
  for (const file of ['client/home.html','client/home/arena-1.webp','client/presse/trailer.mp4','server/siteWords.js']) assert.ok(siteFile(file))
  for (const file of ['server/main.js','client/index.html','client/masteries.js','client/homes3d.js']) assert.ok(!siteFile(file))
})

test('Spielserver ohne Homepage startet direkt im Spiel und behält Sprache und Hilfe', { timeout: 45000 }, async t => {
  const dir = mkdtempSync(join(tmpdir(), 'eichenwacht-only-'))
  const child = spawn(process.execPath, ['server/main.js', '--game-only'], {
    env: { PORT: '0', HOST: '127.0.0.1', SAVE_FILE: join(dir, 'world.json') },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) {
      child.kill('SIGTERM')
      await once(child, 'exit')
    }
    rmSync(dir, { recursive: true, force: true })
  })
  const base = await new Promise((resolve, reject) => {
    child.stdout.on('data', data => {
      const match = data.toString().match(/http:\/\/127\.0\.0\.1:\d+/)
      if (match) resolve(match[0])
    })
    child.on('exit', () => reject(new Error('Game failed to start')))
  })
  const page = await fetch(base + '/?lang=fr&lite')
  assert.equal(page.url, base + '/spielen?lang=fr&lite')
  assert.equal(page.headers.get('content-language'), 'fr')
  assert.match(await page.text(), /name="game-only"/)
  for (const route of ['/medien', '/home.html', '/home/warrior.webp', '/filme/krug.mp4', '/sitemap.xml'])
    assert.equal((await fetch(base + route)).status, 404, route)
  for (const route of ['/spielen', '/handbuch', '/impressum', '/datenschutz', '/feedback', '/version.json', '/api/servers'])
    assert.equal((await fetch(base + route)).status, 200, route)
})

test('Der Übungsplatz verlinkt alle Schulen, neun Wege, Waffen und Bewegungen ohne Anmeldung', async () => {
  const { catalog, fromLink, preview } = await import('../client/practiceCatalog.js')
  const { schoolIds } = await import('../client/martialRack.js')
  const { paths } = await import('../client/masteries.js')
  const { weapons } = await import('../client/progression.js')
  const { martialIcon } = await import('../client/itemArt.js')
  const { pathGlow } = await import('../server/masteries.js')
  for (const tab of ['magic', 'melee', 'ranged']) {
    assert.deepEqual(catalog.filter(c => c.tab === tab).map(c => c.id), schoolIds[tab])
  }
  for (const path in paths) assert.equal(catalog.filter(c => c.path === path).length, 5)
  for (const weapon in weapons) assert.deepEqual(catalog.filter(c => c.weapon === weapon && c.tab === 'weapons' && !c.gait).map(c => c.slot), [-1,0,1,2])
  assert.equal(catalog.filter(c => c.gait).length, 4)
  for (const item of catalog) {
    assert.equal(fromLink(new URLSearchParams(item.query)), item)
    if (item.id) assert.ok(martialIcon(item.id), item.id)
    for (const points of [0, 20, 25, 50, 75, 100]) {
      const d = preview(item, points)
      assert.deepEqual(d.p.pathGlow, pathGlow(d.p))
      assert.ok(d.ms >= d.last && d.ms >= d.impact && Number.isFinite(d.ms), item.query)
    }
  }
  assert.equal(fromLink(new URLSearchParams('bewegung')).gait.title, 'Gehen')
  assert.equal(fromLink(new URLSearchParams('zauber=__proto__')).id,'fire')
})

test('Im Übungsplatz folgen Zauberzeit, Treffer, Schutz und Flächen den Spielwerten', async () => {
  const { fromLink, preview } = await import('../client/practiceCatalog.js')
  const { spells } = await import('../client/world.js')
  const { castTime, impactTime } = await import('../client/combat.js')
  const play = (query, points = 100) => preview(fromLink(new URLSearchParams(query)), points)
  const prayer = play('zauber=spring')
  assert.ok(prayer.ally && !prayer.enemy)
  assert.equal(prayer.release, castTime(prayer.p,'spring'))
  assert.equal(prayer.ms-prayer.release, spells.spring.duration*1000)
  assert.equal(play('zauber=frostfield').field.r, play('zauber=frostfield',0).field.r + 0.3)
  assert.equal(play('zauber=hail').duration, 8000)
  assert.equal(play('kunst=F12',0).release-play('kunst=F12',50).release,150)
  assert.ok(play('kunst=N10').stun && play('kunst=N10').enemy)
  assert.ok(play('kunst=N08').ally)
  assert.ok(play('kunst=F04').stun && !play('kunst=F04',0).stun)
  const bow = play('waffe=archery&angriff=1')
  assert.equal(bow.impact,impactTime('arrow',bow.motion))
  assert.ok(play('waffe=magic&angriff=2').frost)
})

test('Der Übungsplatz wechselt unabhängig vom Spiel und nutzt weiterhin die Originalmodule', async () => {
  const { versioned } = await import('../infra/build-site.mjs')
  const { siteFile } = await import('../infra/site-files.mjs')
  const { readFileSync } = await import('node:fs')
  for (const file of ['angriffe.html','practice.js','practiceCatalog.js','practiceScene.js','practiceYard.js','practice.css']) {
    assert.equal(siteFile('client/'+file),['angriffe.html','practice.js','practice.css'].includes(file))
    const text=versioned(readFileSync('client/'+file,'utf8'),'web')
    if(file==='angriffe.html') assert.match(text,/src="\/site\/web\/practice.js"/)
    if(file==='practice.js') {assert.match(text,/from '\/sound.js'/);assert.match(text,/from '\/practiceScene.js'/)}
    if(file==='practiceScene.js') assert.match(text,/from '\/sorcery.js'/)
  }
})
