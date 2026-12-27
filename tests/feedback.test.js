import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { feedbackStore } from '../server/feedback.js'

function setup(t) {
  const dir = fs.mkdtempSync(join(tmpdir(), 'ew-feedback-'))
  t.after(() => fs.rmSync(dir,{ recursive:true, force:true }))
  const file = join(dir,'ratings'), output = file+'.mcp'
  let time = Date.parse('2026-03-29T22:30:00Z')
  const store = (version='1.0.0') => feedbackStore({ file,output,version,clock:()=>time })
  return { store, file, output, advance:days=>{time+=days*86400000} }
}
const guest = { ratings:{ overall:5, difficulty:3 }, improve:'<img onerror=alert()> private' }
const player = { id:'test-account' }
test('Gastfeedback, Rate-Limit, Einwilligung und Löschung ohne Kontodaten',t=>{
  const {store,file,output} = setup(t)
  const f = store()
  for (const ratings of [{}, {overall:0}, {sound:'5'}, {overall:6}, {unknown:1}, {constructor:4}])
    assert.throws(()=>f.submit({ ratings },'invalid'))
  assert.throws(()=>f.submit({...guest, liked:'a'.repeat(801)},'invalid'))
  const {code} = f.submit(guest,'192.0.2.1')
  assert.ok(code)
  assert.doesNotMatch(fs.readFileSync(file,'utf8'), /192\.0\.2\.1|test-account|privateKey/)
  assert.ok(!fs.readFileSync(file,'utf8').includes(code))
  assert.doesNotMatch(fs.readFileSync(output,'utf8'), /private|receipt|owner/)
  assert.equal(f.report({}).items[0].date,'2026-03-30')
  assert.equal(f.report({}).scores.difficulty.mean,null)
  assert.deepEqual(f.report({}).scores.difficulty.bins,[0,0,1,0,0])
  assert.throws(()=>f.submit({remove:'incorrect'},'guest'))
  f.submit({remove:code},'guest')
  assert.equal(store().report({}).count,0)
  for(let i=0;i<3;i++)f.submit(guest,'guest')
  assert.throws(()=>f.submit(guest,'guest'),/limit/)
})
test('Konto aktualisiert je Version, Status, Zeiträume, Export und Ablauf',t=>{
  const {store,output,advance} = setup(t)
  let f=store()
  f.submit({...guest,share:true},'a',player)
  assert.match(fs.readFileSync(output,'utf8'),/private/)
  f.submit({ratings:{overall:2},liked:'new'},'a',player)
  assert.doesNotMatch(fs.readFileSync(output,'utf8'), /private|new|owner|test-account/)
  assert.equal(f.mine(player.id).liked,'new')
  assert.equal(f.mine('other'),null)
  const r=f.report({})
  assert.equal(r.count,1)
  assert.equal(r.scores.overall.mean,2)
  assert.equal(r.scores.sound.n,0)
  assert.equal(f.report({mark:'done',id:r.items[0].id}).unread,0)
  assert.equal(f.report({state:'new'}).count,0)
  advance(8)
  f=store('1.0.1')
  f.submit(guest,'a',player)
  assert.equal(f.report({days:7}).previous.overall.mean,2)
  assert.equal(f.report({}).releases.length,2)
  assert.equal(f.report({version:'1.0.1'}).count,1)
  assert.equal(f.report({kind:'guest'}).count,0)
  assert.equal(f.report({topic:'difficulty'}).count,1)
  assert.equal(f.report({csv:true}).items[0].owner,undefined)
  advance(173)
  f.prune()
  assert.equal(JSON.parse(fs.readFileSync(output)).rows.length,1)
  f.forget(player.id)
  assert.equal(f.report({days:180}).count,0)
})
