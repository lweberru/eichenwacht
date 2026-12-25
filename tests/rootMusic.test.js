import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { bossMusic, bossStage } from '../client/rootMusic.js'
import { bossScores, scoreFor } from '../client/bossScores.js'
import { bosses } from '../client/finds.js'
import { compose } from '../tools/audio/bosses.mjs'
import { Game } from '../server/game.js'
import { overtures } from '../client/recordings.js'

const ready = () => new Promise(resolve => setImmediate(resolve))
const title = 'Der Wurzelkönig'
const king = scoreFor(title)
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
  return { ctx, fetched, sources, music:bossMusic(ctx, host, null, gain, () => {}) }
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
  for (const theme of bossScores) {
    Object.assign(boss,{type:theme.type,title:theme.title})
    for (const [hp,expected] of [[1000,1],[999,2],[651,2],[650,3],[301,3],[300,4],[0,0]]) {
      boss.hp = hp
      for (const p of group) assert.equal(bossStage(p,g.snapshot(g.online.get(p.id))),expected)
    }
  }
  const p = group[0]
  boss.hp = 100
  const state = {boss:g.hunts.snapshot(p),me:p,now:g.now}
  assert.equal(bossStage({...p,x:p.x+49},state),0)
  assert.equal(bossStage({...p,room:{}},state),0)
  assert.equal(bossStage(p,{...state,me:{death:true}}),0)
  assert.equal(bossStage(p,{...state,now:boss.until}),0)
  assert.equal(bossStage(p,{...state,boss:{...boss,title:'Unbekannt'}}),0)
  assert.equal(bossStage(null),0)
})

test('Ten simulated minutes on one clock, threshold jumps and return to the region', async () => {
  const {music,ctx,sources,fetched} = setup()
  assert.equal(music.schedule(king, 0),false)
  assert.equal(fetched.length,0)
  assert.equal(music.schedule(king, 1),false)
  await ready()
  for (let i=0;i<5000;i++) {
    ctx.currentTime = i*.12
    assert.ok(music.schedule(king, i<5 ? 1 : i<8 ? 2 : 4))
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
  assert.equal(music.schedule(king, 0),false)
  assert.equal(music.regional.gain.value,1)
  assert.ok(sources.every(s=>s.stopAt>ctx.currentTime))
  assert.equal(music.win(king),false)
  music.schedule(king, 4)
  await ready()
  assert.ok(music.schedule(king, 4))
  assert.equal(sources.length,8)
  assert.ok(music.win(king))
  assert.equal(music.win(king),false)
  assert.equal(sources.length,9)
  assert.equal(sources[8].loop,false)
  assert.ok(music.schedule(king, 0))
  ctx.currentTime = sources[8].at+12
  assert.equal(music.schedule(king, 0),false)
})

test('Cancelled loads, interrupted victories and offline fallback cannot silence the old band', async () => {
  const {music,sources} = setup()
  music.schedule(king, 2)
  music.reset()
  await ready()
  assert.equal(music.schedule(king, 0),false)
  assert.equal(sources.length,0)
  music.schedule(king, 2)
  await ready()
  music.schedule(king, 2)
  assert.ok(music.win(king))
  assert.equal(music.schedule(king, 0,true),false)
  assert.ok(sources.at(-1).stopAt)
  const broken = setup(false)
  broken.music.schedule(king, 3)
  await ready()
  assert.equal(broken.music.schedule(king, 3),false)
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

test('Every world boss has an exclusive score, complete recordings and a victory', () => {
  assert.deepEqual(Object.fromEntries(bossScores.map(s=>[s.type,s.title])),bosses)
  for (const key of ['title','en','victory','victoryEn','folder'])
    assert.equal(new Set(bossScores.map(s=>s[key])).size,bossScores.length)
  for (const score of bossScores) {
    assert.equal(scoreFor(score.title),score)
    const parts = ['grove','pulse','drums','crown','return']
    for (const name of parts) {
      const file = new URL('../client/'+score.folder+'/'+name+'.mp3',import.meta.url)
      assert.ok(readFileSync(file).length>200000)
    }
    if (score === king) continue
    const written = compose(score)
    assert.deepEqual(written.map(p=>p.name),parts)
    for (const part of written) {
      assert.equal(part.bars,part.name==='return' ? score.ending : score.bars)
      assert.equal(part.bpm,score.bpm)
      assert.equal(part.meter,score.meter)
      assert.ok(part.events.length)
      for (const e of part.events) {
        assert.ok(e.start>=0 && e.start<part.bars*part.meter && e.length>0)
        assert.ok(Number.isInteger(e.midi) && e.midi>=0 && e.midi<=127)
        assert.ok(e.velocity>0 && e.velocity<=127)
      }
    }
  }
})

test('Each score uses its own loop length, downbeat, victory and return time', async () => {
  for (const score of bossScores) {
    const {music,ctx,sources,fetched} = setup()
    music.schedule(score,1)
    await ready()
    assert.ok(music.schedule(score,1))
    assert.equal(fetched.length,5)
    assert.ok(fetched.every(url=>url.pathname.includes('/'+score.folder+'/')))
    assert.equal(music.title('en'),score.en)
    ctx.currentTime=.5
    for (const stage of [2,3,4]) assert.ok(music.schedule(score,stage))
    assert.equal(sources.length,4)
    for (const s of sources) {
      assert.equal(s.loopEnd-s.loopStart,score.length)
      assert.equal(s.volume.at,s.at+score.bar)
    }
    ctx.currentTime=score.length*12+.5
    assert.equal(music.win(bossScores.find(other=>other!==score)),false)
    assert.ok(music.win(score))
    assert.equal(music.title(),score.victory)
    assert.ok(music.schedule(undefined,0))
    assert.equal(sources[4].at,.06+(score.bars*12+1)*score.bar)
    ctx.currentTime=sources[4].at+score.ending*score.bar
    assert.equal(music.schedule(undefined,0),false)
    assert.equal(music.active,false)
  }
})

test('Changing the selected boss discards stale downloads and cancels pending victories', async () => {
  const {music,sources} = setup()
  const [,dragon,golem] = bossScores
  music.schedule(king,1)
  music.schedule(dragon,2)
  await ready()
  assert.ok(music.schedule(dragon,2))
  assert.equal(sources.length,4)
  assert.equal(music.title(),dragon.title)
  assert.ok(music.win(dragon))
  assert.equal(music.schedule(golem,3),false)
  assert.ok(sources.every(s=>s.stopAt))
  await ready()
  assert.ok(music.schedule(golem,3))
  assert.equal(music.title(),golem.title)
})
