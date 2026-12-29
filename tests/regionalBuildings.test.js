import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../client/vendor/three.module.min.js'
import { objects, nearby, clear, move } from '../client/world.js'
import { realisticPropKey, realisticProp } from '../client/realisticWorld.js'
import { isRegional } from '../client/regionalBuildings.js'
import { regions, featureFit } from '../client/regionalPlans.js'
import { studies } from '../client/architectureCatalogue.js'
import { settlements, ports } from '../client/provinces.js'
import { clearShot } from '../client/cover.js'

const buildings = objects.filter(isRegional)
function make(o) {
  const key = realisticPropKey(o)
  assert.ok(key, o.id)
  return realisticProp(key, { ...o, x: 0, z: 0, a: 0 })
}

test('All ten towns have their own houses and one animated business each, with shared immutable meshes', () => {
  const names = [...settlements, ...ports.slice(1)].map((p) => p.name)
  const animated = new Set(),
    styles = new Set(),
    materials = new Set(),
    storage = new Set()
  assert.equal(buildings.length, 246)
  const p = new T.Vector3()
  for (const o of buildings) {
    const { parcel: lot } = o
    const m = make(o),
      other = make(o)
    const expected = studies.find(([, town]) => town === names[lot.city])[0]
    assert.equal(m.region, expected)
    const body = m.getObjectByName(expected)
    const main = body.children.at(-1)
    if (lot.variant !== undefined) styles.add(m.region)
    assert.equal(main.geometry, other.getObjectByName(expected).children.at(-1).geometry)
    materials.add(main.material)
    if (m.updateTown) {
      assert.ok(!animated.has(expected))
      animated.add(expected)
      assert.equal(o.kind, regions[lot.city].trade)
      const transforms = (g) => {
        g.updateMatrixWorld(true)
        return g.children[0].children.map((c) => c.matrix.toArray())
      }
      const rest = transforms(other)
      m.updateTown(1.11)
      assert.notDeepEqual(transforms(m), rest)
      assert.deepEqual(transforms(other), rest)
    }
    let tris = 0,
      draws = 0
    m.updateMatrixWorld(true)
    const hx = lot.width * (lot.row ? 0.5 : 0.44),
      hz = lot.depth * 0.42
    m.traverse((c) => {
      if (!c.isMesh) return
      draws++
      const g = c.geometry,
        a = g.attributes.position
      for (const field of Object.values(g.attributes)) storage.add(field.array)
      if (g.index) storage.add(g.index.array)
      tris += (g.index ?? a).count / 3
      for (let i = 0; i < a.count; i++) {
        p.fromBufferAttribute(a, i).applyMatrix4(c.matrixWorld)
        if (
          Math.abs(p.x) > lot.width / 2 + 0.001 ||
          (p.y >= 0 && p.y < 2.35 && (Math.abs(p.x) > hx + 0.001 || Math.abs(p.z) > hz + 0.001))
        )
          assert.fail(o.id + ' exceeds parcel at ' + p.toArray())
      }
    })
    assert.ok(draws <= 6 && tris <= 9000, o.id + ' ' + draws + '/' + tris)
    assert.ok(m.structureHeight > 4 && m.structureHeight <= 16.5)
    const x = m.door?.position.x || 0,
      z = hz + 0.5
    const approach = { x: o.x + Math.cos(o.a) * x + Math.sin(o.a) * z, z: o.z + Math.cos(o.a) * z - Math.sin(o.a) * x }
    assert.ok(clear(approach, nearby(approach)), o.id + ' blocked entry')
  }
  assert.equal(animated.size, 10)
  assert.equal(styles.size, 10)
  assert.equal(materials.size, 1)
  assert.ok([...storage].reduce((n, a) => n + a.byteLength, 0) < 40 * 1024 * 1024)
})

test('Goldhain arcade admits movement and fire across the portico but not through the pillars and back wall', () => {
  const shop = buildings.find((o) => o.parcel.city === 3 && o.kind === 'jewels')
  const { sx, sz, z } = featureFit(shop.parcel)
  const point = (x, depth) => ({ x: shop.x + x * sx, z: shop.z - z - depth * sz })
  const a = point(-3, 2.67),
    b = point(3, 2.67),
    p = { ...a }
  assert.ok(clear(p, nearby(p)))
  move(p, b.x - a.x, 0, nearby(p))
  assert.ok(Math.abs(p.x - b.x) < 0.01)
  assert.ok(clearShot({}, a, b))
  assert.ok(!clearShot({}, point(-3, 3.45), point(3, 3.45)))
  assert.ok(!clearShot({}, point(0, 5), point(0, 0)))
  assert.ok(clearShot({}, point(0, 5), point(0, 2.67)))
  for (const x of [-4.5, -1.5, 1.5, 4.5]) {
    const at = point(x, 3.45)
    assert.ok(!clear(at, nearby(at)))
  }
  const entry = point(0, 5)
  move(entry, 0, 3.1 * sz, nearby(entry))
  assert.ok(Math.abs(entry.z - point(0, 2.56).z) < 0.03)
})

test('Falkenfels paving follows the mountain in play and the flat plinth in the town viewer', async () => {
  const { pavement, blockSize } = await import('../client/pavement.js')
  const { ground } = await import('../client/relief.js')
  const city = settlements[4]
  const x = Math.floor(city.x / blockSize) * blockSize,
    z = Math.floor(city.z / blockSize) * blockSize
  for (const tabletop of [true, false]) {
    const mesh = pavement(x, z, tabletop ? { ...city, r: 27 } : undefined)
    const p = mesh.geometry.attributes.position
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) - (tabletop ? 0 : ground(p.getX(i), p.getZ(i)))
      assert.ok(y >= -0.01 && y < 0.16)
    }
    mesh.geometry.dispose()
  }
})

test('Zunftschilder tragen die sieben richtigen Wirtsnamen und teilen sich die Beschriftung je Beruf', async () => {
  const { taverns, trades } = await import('../client/provinces.js')
  const inns=new Set()
  let count=0
  for(const o of buildings) {
    const trade=o.type==='tailor'?'tailor':o.kind
    if(!trade || trade==='council') continue
    const building = make(o)
    const trim=building.fittings
    const b=trim.board
    assert.ok(b, o.id)
    const lintel = new T.Box3().setFromObject(building.door).max.y
    // Include the frame and a conservative allowance for the full wind swing.
    const bottom = b.y + trim.position.y - b.h/2 - .055 - (b.hinge ? .07 : 0)
    assert.ok(bottom > lintel + .35, o.id)
    assert.ok(b.w <= (trade === 'inn' ? 2.7 : 2.1))
    if (trade === 'inn') {
      assert.ok(b.hinge && b.hinge.y > b.y)
      assert.ok(trim.geometry.attributes.swing.array.some(v => v < -.5))
    }
    if(trade==='inn') inns.add(b.label)
    assert.equal(b.label,trade==='inn'?taverns[o.parcel.city]:trade==='tailor'?'Schneiderei':trades[trade][0])
    count++
  }
  assert.deepEqual(inns,new Set(taverns))
  assert.ok(count>=60)
})
test('Ortsschilder schauen Ankommenden entgegen und stehen neben trockenen Kutschwegen',async()=>{
  const {approaches}=await import('../client/woodSigns.js')
  const {bank,road}=await import('../client/land.js')
  const towns=[...settlements,...ports.slice(1)]
  assert.equal(approaches.length,towns.length)
  for(const [i,town] of towns.entries()){
    assert.ok(approaches[i].length)
    for(const [x,z,a] of approaches[i]){
      assert.ok(Math.sin(a)*(x-town.x)+Math.cos(a)*(z-town.z)>0,town.name)
      for(const d of [-1.71,0,1.71]){
        const u=x+d*Math.cos(a),v=z-d*Math.sin(a)
        assert.ok(bank(u,v)>0 && road(u,v)>0,town.name)
      }
    }
  }
})

test('Kaminrauch und Funken teilen eine begrenzte Gruppe, auch auf der kleinen Grafikstufe', async () => {
  const { townAir } = await import('../client/townAir.js')
  const { townWind } = await import('../client/townMotion.js')
  const scene = new T.Scene(), air = townAir(scene)
  const [batch] = scene.children
  assert.ok(townWind(.3, 'storm') > townWind(.3, 'sun'))
  const forges = buildings.filter(o => o.kind === 'forge').map(make)
  assert.ok(forges.length > 1 && forges.every(m => m.hearth))
  const forge = forges.find(m => m.region === 'frostwacht')
  const g = batch.geometry
  for (const lite of [true,false]) {
    air.begin(lite)
    for (let i=12; i>0; i--) air.add(forge, i*i)
    air.finish(.34, .6)
    assert.equal(scene.children.length, 1)
    assert.equal(g.instanceCount, lite ? 19 : 70)
    assert.ok(batch.visible && g.attributes.plume.array.every(Number.isFinite))
    air.begin(lite)
    air.add(forge, 10000)
    air.finish(.9, .3)
    assert.equal(batch.visible, false)
  }
  const bakery = make(buildings.find(o => o.kind==='baker'))
  assert.ok(bakery.fittings.geometry.attributes.swing.array.some(v => v > .5))
})

test('Alle 74 Ortsbetriebe haben eine belebte Fassade, einschließlich der Sonderbauten', () => {
  const lots = buildings.filter(o => o.parcel.variant === undefined)
  assert.equal(lots.length, 74)
  const modes = {post:3, port:3, herbs:1, wood:1, lodging:1, tailor:2, fish:2, inn:2, council:2, jewels:4}
  for (const o of lots) {
    const m = make(o)
    const trade = o.type === 'inn' ? 'lodging' : o.kind || o.type
    if (m.updateTown) continue
    if (trade === 'forge') assert.ok(m.hearth, o.id)
    else if (trade === 'baker') assert.ok(m.vent && m.bread, o.id)
    else {
      const a = m.fittings.geometry.attributes.swing
      assert.equal(a.itemSize, 3)
      assert.ok(a.array.every(Number.isFinite))
      assert.ok(a.array.some((v,i) => i%3 === 2 && v === modes[trade] && a.array[i-2] > 0), o.id)
    }
  }
})

test('Kalter Kaminrauch steigt höher, Brotdampf teilt sich das Partikellimit und endet auf Abstand', async () => {
  const { townAir } = await import('../client/townAir.js')
  const scene = new T.Scene(), air = townAir(scene)
  const g = scene.children[0].geometry
  const bakery = city => make(buildings.find(o => o.kind === 'baker' && o.parcel.city === city))
  const cold = bakery(1), warm = bakery(0)
  for (const low of [false,true]) {
    function sample(m,d) {
      air.begin(low)
      air.add(m,d*d)
      air.finish(.71,.55)
      assert.equal(g.instanceCount, low ? 5 : 9)
      return g.attributes.plume.getY(0) - m.vent.y
    }
    assert.ok(sample(cold,17) > sample(warm,17))
    assert.ok(sample(cold,3) < 0)
    cold.fittings.visible = false
    assert.ok(sample(cold,3) > 0)
    cold.fittings.visible = true
  }
})

test('Alle Anleger teilen ein vertäutes Boot, Bojen und Leinen folgen der Welle', async () => {
  const { harbourMotion } = await import('../client/harbourMotion.js')
  const { piers } = await import('../client/land.js')
  const { fishingBoat, harbourBuoy } = await import('../client/models.js')
  const scene = new T.Scene(), boat = fishingBoat()
  const run = harbourMotion(scene, piers, boat, harbourBuoy())
  const [berth] = scene.children, [,ropes,buoy,second] = berth.children
  for (const p of piers) {
    run(p,true,1,'sun',false)
    assert.ok(berth.visible && second.visible)
    assert.equal(berth.position.z,p.z)
    const a=boat.position.y, b=buoy.position.y
    const line=ropes.geometry.attributes.position
    const c=line.getY(3)
    run(p,true,2,'wind',true)
    assert.notEqual(a,boat.position.y)
    assert.notEqual(b,buoy.position.y)
    assert.notEqual(c,line.getY(3))
    assert.ok(!second.visible)
    run(p,false,3,'sun',true)
    assert.ok(!berth.visible)
  }
  run({x:0,z:0},true,4,'sun',false)
  assert.ok(!berth.visible)
})
