import { copyItemFrame, recoverAvatar } from '../client/wardrobe.js'
import { fitting } from '../client/itemViewer.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../client/vendor/three.module.min.js'
import { gear } from '../client/gear.js'
import { art } from '../client/itemArt.js'
import { catalog } from '../client/martialEconomy.js'
import { runeItems } from '../client/runeLore.js'
import { runeStone } from '../client/runeStone.js'
import { regaliaItem } from '../client/regaliaItem.js'
import { avatarDyes } from '../client/avatarColors.js'

function dimensions(model, id) {
  const box = new T.Box3().setFromObject(model, true)
  const lengths = box.getSize(new T.Vector3()).toArray()
  assert.ok(
    lengths.every((n) => n > 0 && Number.isFinite(n)),
    id,
  )
}

test('All 98 equipment icons resolve to their own baked cell and all 133 stones have 3D geometry', async () => {
  const icons = new Set()
  assert.equal(Object.keys(catalog(true).names).length, 318)
  for (const [id, v] of Object.entries(gear)) {
    const icon = art(id)
    assert.match(icon, /-3d\.webp/)
    icons.add(icon.match(/background-image:[^"]+?background-position:[^;"]+/)[0])
    if (v.damage || ['shield', 'cloak'].includes(v.place)) continue
    const a = await regaliaItem(v)
    const b = await regaliaItem(v)
    dimensions(a, id)
    assert.notEqual(a, b)
    assert.equal(a.children[0].geometry, b.children[0].geometry)
  }
  assert.equal(icons.size, 98)
  for (const id of Object.keys(catalog(true).names)) {
    if (gear[id] || runeItems[id]) continue
    const icon = art(id)
    assert.match(icon, /vorrat-3d\.webp/)
    icons.add(icon.match(/background-image:[^"]+?background-position:[^;"]+/)[0])
  }
  assert.equal(icons.size, 185)
  for (const [id, rune] of Object.entries(runeItems)) dimensions(runeStone(rune), id)
})

test('Six separate garment zones share the existing skinned surface and shader program across grades', () => {
  const body = new T.Mesh(new T.BoxGeometry(), new T.MeshStandardMaterial({ map: new T.Texture() }))
  const slots = ['boots', 'legs', 'shoulders', 'bracers', 'gorget', 'armor']
  const programs = new Set()
  for (const [i, slot] of slots.entries())
    for (let tier = 0; tier < 5; tier++) {
      avatarDyes(body, null, 'elf-knight', undefined, { [slot]: tier })
      programs.add(body.material.customProgramCacheKey())
      const shader = {
        uniforms: {},
        vertexShader: '#include <uv_vertex>\n#include <begin_vertex>',
        fragmentShader: '#include <map_fragment>',
      }
      body.material.onBeforeCompile(shader)
      const palette = shader.uniforms.plateDyes.value
      assert.deepEqual(
        palette.map((c) => c.w),
        slots.map((_, j) => (i === j ? tier + 1 : 0)),
      )
      assert.ok(shader.vertexShader.includes('transformed.z') && shader.fragmentShader.includes('vPlate.rgb'))
    }
  assert.equal(programs.size, 1)
  assert.equal(body.children.length, 0)
})

test('Trying on all qualities changes only the preview and replaces the same slot once', () => {
  const p = {
    bag: { ring: 1, boots: 1, wand: 1 },
    equipment: { ring: 'ring', boots: 'boots', magic: 'wand' },
    weapon: 'magic',
    look: { race: 1, gender: 1 },
    skills: {},
  }
  const before = structuredClone(p)
  assert.equal(fitting(p, gear.ring4).accessories, 'boots,ring4')
  assert.equal(fitting(p, gear.sword4).weapon, 'blade')
  assert.equal(fitting(p, gear.armor4).armorTier, 4)
  assert.equal(fitting(p, gear.shield4).shieldTier, 4)
  assert.deepEqual(p, before)
})

test('Drehen leert auch die transparenten Bereiche vor jedem neuen Bild', () => {
  const ops = []
  const ctx = {
    clearRect: (...args) => ops.push(['clear', ...args]),
    drawImage: (...args) => ops.push(['draw', ...args]),
  }
  const canvas = { width: 900, height: 812, getContext: () => ctx }
  copyItemFrame(canvas, 'front')
  copyItemFrame(canvas, 'side')
  assert.deepEqual(ops, [
    ['clear', 0, 0, 900, 812],
    ['draw', 'front', 0, 0],
    ['clear', 0, 0, 900, 812],
    ['draw', 'side', 0, 0],
  ])
})

test('Porträt verwirft leere, schwarze und verlorene Bilder, bevor sie die letzte Ansicht ersetzen', () => {
  const data = new Uint8ClampedArray(16).fill(42)
  const image = { width: 2, height: 2, data }
  const pixels = new Uint8Array(16)
  let lost = false
  const gl = {
    readPixels: (x, y, w, h, format, type, out) => out.set(pixels),
    isContextLost: () => lost,
  }
  for (const alpha of [0, 255]) {
    pixels[3] = alpha
    assert.equal(recoverAvatar(gl, image), false)
  }
  pixels.set([40, 20, 10, 85])
  pixels.set([12, 45, 80, 255], 8)
  lost = true
  assert.equal(recoverAvatar(gl, image), false)
  assert.ok(data.every(v => v === 42))
  lost = false
  assert.equal(recoverAvatar(gl, image), true)
  assert.deepEqual([...data], [12, 45, 80, 255, 0, 0, 0, 0, 120, 60, 30, 85, 0, 0, 0, 0])
})
