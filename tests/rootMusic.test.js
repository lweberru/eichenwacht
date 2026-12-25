import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { rootMusic, rootStage } from '../client/rootMusic.js'
import { Game } from '../server/game.js'
import { overtures } from '../client/recordings.js'

const ready = () => new Promise(resolve => setImmediate(resolve))
const title = 'Der Wurzelkönig'
function setup(ok = true) {
  const sources = [], fetched = []
  const ctx = {
    currentTime: 0,
    decodeAudioData: async () => ({ duration:49, sampleRate:1000, getChannelData: () => new Float32Array(200).fill(.8,50) }),
    createBufferSource() {
      const node = {
        connect(out) { this.volume = out.gain },
        start(at,offset) { Object.assign(this,{at,offset}) },
        stop(time) { this.stopAt = time },
      }
      sources.push(node)
      return node
    },
  }
  const host = { fetch: async url => {
    fetched.push(url)
    return { ok, arrayBuffer() {} }
  }}
  const gain = (_,value) => ({gain:{ value, cancelScheduledValues() {}, setTargetAtTime(v,t) { this.value=v; this.at=t } }})
  return { ctx, fetched, sources, music:rootMusic(ctx, host, null, gain, () => {}) }
}

test('Four nearby players hear the same stages from real world boss snapshots', () => {
  const g = new Game({spawns:[]}, {weather:'sun',martial:true})
  const base = {x:142,z:-306}
  const boss = { ...base, base, title, type:'treant', elite:'boss', hp:1000, max:1000, until:g.now+600000, id:'king' }
  g.hunts.data.roster.push(boss)
  g.mobs.push(boss)
  const group = ['Alva','Hans','Lena','Bert'].map((name,i) => {
    const p = g.create(name,name)
    g.login(name,()=>{})
    Object.assign(p,base,{x:base.x+i+1,team:'test'})
    ;(g.teams.groups.test ??= []).push(p.id)
    return p
  })
  for (const [hp,expected] of [[1000,1],[999,2],[651,2],[650,3],[301,3],[300,4],[0,0]]) {
    boss.hp = hp
    for (const p of group) assert.equal(rootStage(p,g.snapshot(g.online.get(p.id))),expected)
  }
  const p = group[0]
  boss.hp = 100
  const state = {boss:g.hunts.snapshot(p),me:p,now:g.now}
  assert.equal(rootStage({...p,x:p.x+49},state),0)
  assert.equal(rootStage({...p,room:{}},state),0)
  assert.equal(rootStage(p,{...state,me:{death:true}}),0)
  assert.equal(rootStage(p,{...state,now:boss.until}),0)
  assert.equal(rootStage(p,{...state,boss:{...boss,title:'Frostklaue'}}),0)
  assert.equal(rootStage(null),0)
})

test('Ten simulated minutes on one clock, threshold jumps and return to the region', async () => {
  const {music,ctx,sources,fetched} = setup()
  assert.equal(music.schedule(0),false)
  assert.equal(fetched.length,0)
  assert.equal(music.schedule(1),false)
  await ready()
  for (let i=0;i<5000;i++) {
    ctx.currentTime = i*.12
    assert.ok(music.schedule(i<5 ? 1 : i<8 ? 2 : 4))
  }
  assert.equal(fetched.length,5)
  assert.equal(sources.length,4)
  for(const s of sources) {
    assert.equal(s.at,.06)
    assert.equal(s.loopEnd-s.loopStart,48)
    assert.equal(s.offset,.35)
    assert.equal(s.volume.at,2.06)
    assert.equal(s.volume.value,1)
  }
  assert.equal(music.schedule(0),false)
  assert.equal(music.regional.gain.value,1)
  assert.ok(sources.every(s=>s.stopAt>ctx.currentTime))
  assert.equal(music.win(),false)
  music.schedule(4)
  await ready()
  assert.ok(music.schedule(4))
  assert.equal(sources.length,8)
  assert.ok(music.win())
  assert.equal(music.win(),false)
  assert.equal(sources.length,9)
  assert.equal(sources[8].loop,false)
  assert.ok(music.schedule(0))
  ctx.currentTime = sources[8].at+12
  assert.equal(music.schedule(0),false)
})

test('Cancelled loads, interrupted victories and offline fallback cannot silence the old band', async () => {
  const {music,sources} = setup()
  music.schedule(2)
  music.reset()
  await ready()
  assert.equal(music.schedule(0),false)
  assert.equal(sources.length,0)
  music.schedule(2)
  await ready()
  music.schedule(2)
  assert.ok(music.win())
  assert.equal(music.schedule(0,true),false)
  assert.ok(sources.at(-1).stopAt)
  const broken = setup(false)
  broken.music.schedule(3)
  await ready()
  assert.equal(broken.music.schedule(3),false)
  assert.equal(broken.music.regional.gain.value,1)
  assert.ok(broken.music.failed)
  assert.equal(broken.fetched.length,5)
})

test('Listening room and character selection share the same opening track and files', () => {
  assert.equal(overtures[0].de,'Der Eid unter der Eiche')
  for(const song of overtures) {
    assert.ok(song.en)
    assert.ok(readFileSync(new URL('../client/'+song.path,import.meta.url)).length>1e6)
  }
})
