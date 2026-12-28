import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../client/vendor/three.module.min.js'
import { meadow } from '../client/models.js'
import { meadowLod } from '../client/meadowLod.js'
import { meadowDetail, plantGeometry } from '../client/undergrowth.js'

function terrain() {
  const scene = new T.Scene()
  const chunks = new Map()
  const builds = [], removed = [], streets = []
  function create(x, z, lite) {
    const m = new T.Group()
    builds.push({ x, z, lite })
    m.disposeMeadow = () => removed.push(m)
    return m
  }
  const fields = meadowLod(scene, chunks, create, p => streets.push(p))
  return { scene, chunks, fields, builds, removed, streets }
}

test('Foreground is complete on arrival, surrounding cells stream in nearest first', () => {
  const { fields, chunks, streets, builds } = terrain()
  const p = { x: -6, z: 6 }
  fields.update(p, false)
  assert.equal(builds.length, 9)
  for (let x = -2; x <= 0; x++)
    for (let z = -1; z <= 1; z++)
      assert.equal(chunks.get(x + ',' + z).farMeadow, false)
  for (let i = 10; i <= 25; i++) {
    fields.update(p, false)
    assert.equal(builds.length, i)
  }
  const distances = builds.slice(9).map(({ x, z }) => Math.hypot(
    Math.max(0, Math.abs(x + 6 - p.x) - 6),
    Math.max(0, Math.abs(z + 6 - p.z) - 6),
  ))
  assert.deepEqual(distances, distances.toSorted((a, b) => a - b))
  fields.update({ x: 0.1, z: 6 }, false)
  assert.equal(builds.length, 26)
  assert.equal(chunks.size, 21)
  assert.equal(streets.length, 2)
})

test('Fast travel and a quality switch discard stale queued cells and dispose each mesh once', () => {
  const { fields, chunks, builds, removed, scene } = terrain()
  fields.update({ x: 1, z: 1 }, false)
  const first = chunks.size
  const p = { x: -80, z: 185 }
  fields.update(p, false)
  assert.equal(removed.length, first)
  assert.equal(chunks.size, scene.children.length)
  assert.ok(builds.slice(first).every(({ x, z }) => x < 0 && z > 150))
  const changedAt = builds.length
  for (let i = 0; i < 30; i++) fields.update(p, true)
  assert.equal(removed.length, changedAt)
  assert.equal(chunks.size, 25)
  assert.ok(builds.slice(changedAt).every(({ x, z, lite }) => lite && x < 0 && z > 150))
  fields.clear()
  fields.clear()
  assert.equal(scene.children.length, 0)
  assert.equal(chunks.size, 0)
  assert.equal(new Set(removed).size, builds.length)
  assert.equal(removed.length, builds.length)
})

test('Distant meadows thin out and restore all original models, colours and shadows nearby', () => {
  for (const lite of [false, true]) {
    const root = meadow(-72, -72, lite)
    const original = meadow(-72, -72, lite)
    const grass = root.getObjectByName('grass')
    const count = grass.count
    meadowDetail(root, lite, 23)
    assert.ok(grass.count < count / 2)
    assert.ok(grass.boundingSphere)
    assert.equal(root.getObjectByName('bramble').castShadow, false)
    if (!lite) for (const part of root.children) {
      assert.ok(part.geometry.index.count < original.getObjectByName(part.name).geometry.index.count)
    }
    meadowDetail(root, lite, 12)
    assert.equal(root.farMeadow, true)
    meadowDetail(root, lite, 10.1)
    assert.equal(root.farMeadow, false)
    for (const obj of root.children) {
      const expected = original.getObjectByName(obj.name)
      assert.equal(obj.count, expected.count)
      assert.equal(obj.geometry, expected.geometry)
      assert.equal(obj.castShadow, expected.castShadow)
      assert.deepEqual(obj.instanceMatrix.array, expected.instanceMatrix.array)
      assert.deepEqual(obj.instanceColor.array, expected.instanceColor.array)
    }
    meadowDetail(root, lite, 12)
    assert.equal(root.farMeadow, false)
    root.disposeMeadow()
    original.disposeMeadow()
  }
})

import { wildPlant, wildPlants } from '../client/wildPlants.js'
import { bank, coast, road, woodAt } from '../client/land.js'
import { objects, localObjects, dist } from '../client/world.js'

test('Große Zierpflanzen stehen vereinzelt in passenden Regionen und lassen Kräuter und Wege frei',()=>{
  const counts={palm:0,column:0,hazel:0}
  const objectsBefore=objects.length
  for(let i=-49;i<=26;i++) for(let j=-49;j<=26;j++) {
    const o=wildPlant(i,j)
    if (!o) continue
    const {x,z,kind}=o
    counts[kind]++
    assert.deepEqual(o,wildPlant(i,j))
    assert.ok(road(x,z)>=1.7 && bank(x,z)>=1.9)
    assert.ok(localObjects(o,3).every(n=>n.type!=='herb' || dist(o,n)>=2.4))
    if (kind==='palm') assert.ok(z>154 && coast(x,z)<25)
    if (kind==='hazel') assert.ok(!woodAt(o,3))
  }
  for(const n of Object.values(counts)) assert.ok(n>10 && n<200)
  assert.equal(objects.length,objectsBefore)
})

test('Alle Wuchsformen haben Tiefe und behalten ihre Größe beim Detailwechsel',()=>{
  for(const kind of ['palm','column','hazel','pear']) {
    const forms=new Set()
    for(let i=0;i<3;i++) {
      const high=plantGeometry(kind,false,i), low=plantGeometry(kind,true,i)
      forms.add(high)
      assert.equal(high,plantGeometry(kind,false,i))
      assert.ok(low.index.count < high.index.count)
      for(const geo of [high,low]) {
        geo.computeBoundingBox()
        const size=geo.boundingBox.getSize(new T.Vector3())
        assert.ok(size.x>0.42 && size.z>0.42 && size.y>0.9,kind+i)
        assert.ok(geo.attributes.position.array.every(Number.isFinite))
        assert.ok(geo.index.array.every(v=>v<geo.attributes.position.count))
        if(kind==='column') {
          // A flat pair of arms would vanish from the side.
          assert.ok(Math.min(size.x,size.z)>0.88)
          assert.ok(geo.index.count/3 <= (geo===low?725:2500))
        }
      }
      assert.ok(Math.abs(high.boundingBox.max.y-low.boundingBox.max.y)<0.25)
    }
    assert.equal(forms.size,3)
  }
})

test('Südkap, Steppe und Wiesen bündeln Wuchsformen und behalten Standorte bei niedriger Qualität',()=>{
  const scene=new T.Scene(), update=wildPlants(scene)
  const visible=()=>scene.children.filter(m=>m.visible)
  const instances=()=>visible().flatMap(m=>Array.from({length:m.count},(_,i)=>
    [m.name,m.userData.variant,...m.instanceMatrix.array.slice(16*i,16*i+16)].join(','))).sort()
  for(const [x,z,id] of [[285,248,'palm'],[188,20,'column'],[-19,159,'hazel']]) {
    const p={x,z}
    update(p,true,false,[])
    const mesh=visible().find(m=>m.name===id)
    assert.ok(mesh?.isInstancedMesh)
    const matrix=new T.Matrix4()
    mesh.getMatrixAt(0,matrix)
    const pos=new T.Vector3().setFromMatrixPosition(matrix)
    update(pos,true,false,[])
    const near=visible().find(m=>m.name===id && m.castShadow && m.userData.variant===mesh.userData.variant)
    assert.ok(near)
    const original=instances()
    assert.equal(new Set(original).size,original.length)
    update(pos,true,true,[])
    assert.deepEqual(instances(),original)
    assert.ok(visible().every(m=>!m.castShadow))
    assert.ok(visible().length<=9)
    update(pos,true,false,[pos])
    assert.equal(instances().length,original.length-1)
    update(pos,false,true,[])
    assert.equal(visible().length,0)
  }
  assert.ok(scene.children.length<=18)
})

test('Detailwechsel einer Pflanze bleibt zwischen 20 und 23 Metern stabil, auch über Zellgrenzen',()=>{
  const scene=new T.Scene(), update=wildPlants(scene)
  update({x:188,z:20},true,false,[])
  const batch=scene.children.find(m=>m.name==='column' && m.castShadow)
  const matrix=new T.Matrix4()
  batch.getMatrixAt(0,matrix)
  const {x,z}=new T.Vector3().setFromMatrixPosition(matrix)
  for(const [distance,detailed] of [[19,true],[22,true],[24,false],[21,false],[19,true]]) {
    update({x:x+distance,z},true,false,[])
    const matches=[]
    for(const mesh of scene.children) for(let i=0;i<mesh.count;i++) {
      mesh.getMatrixAt(i,matrix)
      if(matrix.elements[12]===x && matrix.elements[14]===z) matches.push(mesh.castShadow)
    }
    assert.deepEqual(matches,[detailed])
  }
})
