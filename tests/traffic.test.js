import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { traffic } from '../server/traffic.js'
import { trafficPanel } from '../client/traffic.js'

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
  assert.deepEqual(report.days['2026-03-28'], {page_home:2,src_youtube:1,src_other:1})
  assert.equal(report.days['2026-03-29'].clicks,1)
  assert.match(trafficPanel(report,7,false), /YouTube/)
  assert.doesNotMatch(trafficPanel(report,1,true), /YouTube/)
  now += 59 * 86400000
  next.flush()
  assert.equal(next.report().days['2026-03-28'], undefined)
})
