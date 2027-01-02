import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { traffic } from '../server/traffic.js'
import { trafficPanel } from '../client/traffic.js'
import { gameSource } from '../client/gameDirectories.js'

test('Traffic keeps only fixed daily counts, including across restart and Berlin midnight', t => {
  const dir = mkdtempSync(join(tmpdir(), 'ew-test-'))
  t.after(() => rmSync(dir, { recursive:true, force:true }))
  const file = join(dir, 'traffic')
  let now = Date.parse('2026-03-28T22:59Z')
  const store = traffic(file, () => now)
  const req = { method:'GET', url:'/?utm_source=private&utm_campaign=private', headers:{ referer:'https://m.youtube.com/private' } }
  store.visit(req, 'home')
  store.visit({...req,method:'HEAD'}, 'home')
  store.visit({...req,headers:{'user-agent':'Googlebot'}}, 'home')
  store.visit({...req,headers:{referer:'https://notyoutube.com/private'}}, 'home')
  store.flush()
  assert.doesNotMatch(readFileSync(file, 'utf8'), /private|notyoutube/)
  now += 60000
  const next = traffic(file, () => now)
  next.count('clicks')
  const report = next.report()
  assert.deepEqual(report.days['2026-03-28'], {play_reddit:0,page_home:2,src_youtube:1,src_other:1})
  assert.equal(report.days['2026-03-29'].clicks,1)
  assert.match(trafficPanel(report,7,false), /YouTube/)
  assert.doesNotMatch(trafficPanel(report,1,true), /YouTube/)
  now += 59 * 86400000
  next.flush()
  assert.equal(next.report().days['2026-03-28'], undefined)
})

test('Three game directories use fixed counters for homepage and play page without storing visitor data', () => {
  const stats = traffic('')
  const visit = (ref, page, url = '/', headers = {}) => stats.visit({
    method:'GET', url, headers:{ host:'game.example', referer:ref, ...headers },
  }, page)
  for (const [id, domain] of Object.entries({
    browsergamestop:'browsergames.top', browsergameindex:'browsergame-index.de', browsermmorpg:'browsermmorpg.com',
  })) {
    const ref = 'https://www.' + domain + '/private'
    assert.equal(visit(ref, 'home'), id)
    assert.equal(visit(ref, 'spielen', '/spielen'), id)
    assert.equal(visit('', 'spielen', '/spielen?via=' + id, {'sec-fetch-site':'same-origin'}), id)
    assert.equal(visit('', 'spielen', '/spielen?via=' + id), undefined)
    assert.equal(visit('', 'home', '/?utm_source=' + id), id)
    assert.equal(visit('', 'home', '/?utm_source=' + domain), id)
    assert.equal(visit(ref, 'home', '/', {'user-agent':'Googlebot'}), undefined)
    assert.equal(visit(ref, 'home', '/', {'sec-purpose':'prefetch'}), undefined)
    assert.equal(visit('https://not' + domain, 'home'), undefined)
    assert.equal(visit('https://' + domain + '.example', 'home'), undefined)
    const report = stats.report()
    assert.equal(report.days[report.today]['src_' + id], 3)
    assert.equal(report.days[report.today]['play_' + id], 2)
    assert.ok(trafficPanel(report,1,false).includes(domain))
  }
  assert.equal(visit('', 'spielen', '/spielen?via=private', {'sec-fetch-site':'same-origin'}), undefined)
  assert.doesNotMatch(JSON.stringify(stats.report()), /private|example|https|www/)
})

test('Reddit source survives a local play link without accepting arbitrary visitor data', () => {
  for (const key of ['private', 'constructor', '__proto__', ['reddit']]) assert.equal(gameSource(key), undefined)
  const stats = traffic('')
  const visit = (url, page, referer = '') => stats.visit({
    method:'GET', url, headers:{ host:'game.example', referer },
  }, page)
  assert.equal(visit('/?utm_source=reddit&utm_campaign=vorstellung', 'home'), 'reddit')
  assert.equal(visit('/spielen?via=reddit', 'spielen', 'https://game.example/'), 'reddit')
  assert.equal(visit('/spielen?via=reddit', 'spielen', 'https://example.org/'), undefined)
  assert.equal(visit('/spielen', 'spielen', 'https://old.reddit.com/r/private'), 'reddit')
  assert.equal(visit('/spielen?utm_source=reddit', 'spielen'), 'reddit')
  assert.equal(visit('/', 'home', 'https://redd.it/private'), 'reddit')
  assert.equal(visit('/', 'home', 'https://reddit.com.example.org'), undefined)
  const report = stats.report(), row = report.days[report.today]
  assert.equal(row.src_reddit, 2)
  assert.equal(row.play_reddit, 3)
  assert.equal(row.tag_vorstellung, 1)
  assert.doesNotMatch(JSON.stringify(report), /private|example|https/)
  assert.match(trafficPanel(report,1,false), /<strong>Reddit<\/strong><dl><dt>Startseite<\/dt><dd>2<\/dd><dt>Spielseite<\/dt><dd>3/)
  delete row.play_reddit
  assert.match(trafficPanel(report,1,true), /Play page<\/dt><dd>–/)
})
