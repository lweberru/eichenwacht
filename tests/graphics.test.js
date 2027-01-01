import { forestFlight } from '../client/songbirds.js'
import { ground } from '../client/relief.js'
import { isElder, treeForm, obscuresPlayer, fellTree } from '../client/treeGrowth.js'
import { weatherMagic } from '../client/weatherMagic.js'
import { road, woods, woodAt } from '../client/land.js'
import { pavingAt } from '../client/streets.js'
import { sorcery } from '../client/sorcery.js'
import { trails } from '../client/trails.js'
import { flightPoint } from '../client/weaponFX.js'
import { playback, stride, rigLeg, jumpGesture } from '../client/locomotion.js'
import { orientation, framing } from '../client/camera.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { objects, dist, town } from '../client/world.js'
import { animal, hero, meadow, model } from '../client/models.js'
import { species } from '../client/depths.js'
import { grain } from '../client/surfaces.js'
import * as T from '../client/vendor/three.module.min.js'

function check(root) {
  let count = 0
  root.updateMatrixWorld(true)
  root.traverse((part) => {
    assert.ok(part.matrixWorld.elements.every(Number.isFinite))
    if (!part.geometry) return
    const { position, normal, surface, color, uv } = part.geometry.attributes
    // Three.js billboards face the camera. Their glow comes from the texture,
    // and their interleaved quad has positions and UVs only.
    if (part.isSprite) {
      assert.equal(position.count, 4)
      assert.equal(uv.count, position.count)
      assert.ok(part.material.isSpriteMaterial && part.material.map?.isTexture)
      assert.ok(position.array.every(Number.isFinite) && uv.array.every(Number.isFinite))
      return
    }
    for (const attr of [normal, color, surface ?? uv, position]) {
      assert.equal(attr.count, position.count)
      assert.ok(attr.array.every(Number.isFinite))
    }
    const n = new T.Vector3()
    for (let i = 0; i < normal.count; i++)
      assert.ok(Math.abs(n.fromBufferAttribute(normal, i).length() - 1) < 0.002)
    count += position.count / 3
  })
  return count
}

test('Nine species and their elder variants share buffers but move and hide independently', () => {
  const trees = new Map()
  for (const o of objects.filter((o) => o.type === 'tree')) {
    const tree = model(o)
    const form = treeForm(o)
    const previous = trees.get(form.key)
    if (previous) {
      assert.equal(previous.geometry, tree.geometry)
      assert.equal(previous.leaves.geometry, tree.leaves.geometry)
      continue
    }
    trees.set(form.key, tree)
    assert.equal(tree.elder, isElder(o))
    assert.ok(Math.abs(tree.treeHeight - form.height * o.s) < 0.025)
    assert.ok(tree.crownBase > 0 && tree.crownBase < tree.treeHeight)
    assert.ok(form.width >= 1.1 && form.width <= 1.2)
    assert.equal(tree.scale.x, o.s)
    assert.equal(tree.scale.z, o.s)
    const other = model(o)
    assert.equal(other.leaves.geometry, tree.leaves.geometry)
    assert.notEqual(other.leaves, tree.leaves)
    assert.equal(tree.leaves.parent, tree)
    tree.rotation.set(1.29, 0.3, 0, 'YXZ')
    tree.leaves.visible = false
    assert.ok(other.leaves.visible)
    const triangles = check(tree)
    assert.ok(triangles > 0 && triangles < 3500)
  }
  const regular = [...trees.values()].filter(m => !m.elder)
  assert.equal(regular.length, 9)
  assert.equal(new Set(regular.map(m => m.geometry)).size, 9)
  assert.equal(new Set(regular.map(m => m.leaves.geometry)).size, 9)
  const factors = [1.9, 1.9, 1.4, 1.4, 2, 1.9, 2.2, 2.2, 1.7]
  const original = [6.91, 7.02, 6.81, 6.29, 7.64, 7.07, 7.47, 7.24, 6.87]
  for (const [k, h] of original.entries()) {
    const m = trees.get(String(k))
    assert.ok(Math.abs(m.treeHeight / m.scale.y / h - factors[k]) < 0.005)
  }
})

test('Jeder Wald hat zwei feste, voneinander entfernte alte Bäume außerhalb der Ortschaften', () => {
  const elders = objects.filter(o => o.type === 'tree' && isElder(o))
  assert.equal(elders.length, woods.length * 2)
  for (const wood of woods) {
    const pair = elders.filter(o => woodAt(o) === wood)
    assert.equal(pair.length, 2)
    assert.ok(dist(...pair) >= wood.r * 0.9)
    for (const o of pair) {
      assert.ok(!town(o) && road(o.x, o.z) >= 4.25)
      const before = { ...o }
      const m = model(o)
      const younger = model({ ...o, id: 'o' + (Number(o.id.slice(1)) % 6) })
      assert.ok(Math.abs(m.treeHeight / younger.treeHeight - 1.32) < 0.005)
      assert.equal(model({ ...o }).geometry, m.geometry)
      assert.deepEqual(o, before)
    }
  }
})

test('Kamera blickt unter der Krone hindurch und blendet störende Äste oder Stämme aus', () => {
  const tree = model(objects.find(o => o.type === 'tree' && isElder(o) && treeForm(o).kind === 0))
  assert.ok(obscuresPlayer(tree, 0, 3, 0, 8, 3))
  assert.ok(!obscuresPlayer(tree, 2, 3, 0, 8, 3))
  assert.ok(obscuresPlayer(tree, 2, 15, 0, 48, 48))
  assert.ok(!obscuresPlayer(tree, 2, 36, 0, 48, 48))
  assert.ok(!obscuresPlayer(tree, 0, -9, 0, 48, 48))
  assert.ok(!obscuresPlayer(tree, 0, 22, 0, 8, 3))
})

test('Hohe Tannen fallen langsamer und verschwinden vollständig vor dem Stumpfwechsel', () => {
  const fir = objects.find(o => o.type === 'tree' && isElder(o) && treeForm(o).fir)
  const tall = model(fir), small = model({ ...fir, s: 0.73, id: 'o1' })
  for (const m of [tall, small]) {
    fellTree(m, 0.8, 1.3, 2)
    assert.equal(m.position.y, 2)
    assert.equal(m.rotation.y, 0.8)
    assert.equal(m.position.x, fir.x)
    assert.equal(m.position.z, fir.z)
  }
  assert.ok(tall.rotation.x < small.rotation.x)
  for (const m of [tall, small]) {
    fellTree(m, 0.8, 3.2, 2)
    assert.ok(new T.Box3().setFromObject(m, true).max.y < 2)
  }
  const stump = model({ ...fir, type: 'stump' })
  assert.ok(new T.Box3().setFromObject(stump, true).max.y < 1)
})

test('Rauch steigt bei alten und jungen Bäumen aus der aktuellen Krone', () => {
  const scene = new T.Scene()
  const render = weatherMagic(scene)
  for (const elder of [false, true]) {
    const o = objects.find(o => o.type === 'tree' && isElder(o) === elder)
    render({ ice: [], blazes: [o] }, o, 0)
    const smoke = scene.children.find(m => m.isInstancedMesh && m.count === 11)
    const matrix = new T.Matrix4()
    smoke.getMatrixAt(0, matrix)
    assert.ok(Math.abs(matrix.elements[13] - ground(o.x, o.z) - model(o).treeHeight) < 0.025)
  }
})

test('Surface detail is shared, with independent channels for grain, timber, stone and water', () => {
  const map = grain()
  assert.equal(grain(), map)
  assert.equal(map.wrapS, T.RepeatWrapping)
  assert.equal(map.wrapT, T.RepeatWrapping)
  assert.ok(map.generateMipmaps)
  const { data, width, height } = map.image
  assert.equal(data.length, width * height * 4)
  const channels = Array.from({ length: 4 }, () => new Set())
  for (let i = 0; i < data.length; i++) channels[i % 4].add(data[i])
  for (const channel of channels) assert.ok(channel.size > 100)
  const inn = model(objects.find((o) => o.type === 'inn'))
  const { surface } = inn.geometry.attributes
  const materials = new Set()
  for (let i = 0; i < surface.count; i++) materials.add(surface.getZ(i))
  assert.deepEqual(materials, new Set([0, 1, 2, 3]))
  assert.ok(check(inn) < 16000)
})

test('Animated shoulders, mantle and bow keep valid transforms in water and on land', () => {
  const archer = hero('hero', 0, 'archery', '', {
    look: { gender: 1, race: 1, skin: 0, cut: 2, hair: 2 },
    outfit: 2,
  })
  for (const water of [0, 0.5, 1]) {
    archer.animate(1, 0.4, 0.7, water, 1.3, 0.52)
    assert.ok(check(archer) < 23000)
  }
  for (const type of Object.keys(species)) check(animal(type))
})

test('Grass and river banks have complete normals in both quality levels', () => {
  const normal = meadow(12, -29),
    lite = meadow(12, -29, true)
  const vertices = check(lite)
  assert.ok(vertices > 0 && vertices < check(normal))
  assert.deepEqual(
    meadow(12, -29, true).geometry.attributes.position.array,
    lite.geometry.attributes.position.array,
  )
})

test('All species can walk and strike, and no new joint has a non-finite transform', () => {
  for (const name of Object.keys(species)) {
    const model = animal(name)
    for (const k of [-0.92, 0, 0.92]) {
      model.animate(1, k, 0.67, 0, 0, Math.abs(k), 0.73)
      model.updateMatrixWorld(true)
      model.traverse((part) => assert.ok(part.matrixWorld.elements.every(Number.isFinite), name))
    }
    const bounds = new T.Box3().setFromObject(model, true)
    assert.ok(!bounds.isEmpty() && bounds.max.y > 0.2, name)
  }
})

test('Ground companions float nose up, paddle while idle and recover their dry stride', () => {
  for (const [type, info] of Object.entries(species)) {
    if (!info.companion) continue
    const m = animal(type)
    if (type === 'owl' || type === 'wyrm') {
      assert.ok(!m.paddles)
      continue
    }
    assert.ok(m.paddles)
    const [body] = m.children
    const [head, , , left, , right] = body.children
    m.animate(1, 0.7, 0)
    const dry = new T.Box3().setFromObject(m, true)
    for (const effort of [0, 1]) {
      const reach = []
      for (let i = 0; i < 32; i++) {
        const stroke = (i * Math.PI) / 16
        m.animate(1, effort, 1, 1, stroke, effort)
        const nose = head.localToWorld(new T.Vector3(0, -0.094, 0.434))
        assert.ok(nose.y > 0.026, type)
        assert.ok(body.position.y < 0.06, type)
        reach.push(left.rotation.x - right.rotation.x)
      }
      assert.ok(Math.max(...reach) > 0.6 && Math.min(...reach) < -0.6, type)
    }
    m.animate(1, 0.7, 0)
    m.updateMatrixWorld(true)
    assert.deepEqual(new T.Box3().setFromObject(m, true), dry)
  }
})

test('Mounted, walking and swimming poses keep independent joints and equipment', () => {
  for (const mount of [undefined, 'pinto']) {
    const figure = hero('armor', 2, 'blade', '', {
      mount,
      lit: true,
      armorTier: 3,
      shieldTier: 1,
      outfit: 6,
      look: { race: 2, skin: 3, hair: 0, gender: 0, cut: 3 },
    })
    const knees = figure.children[0].children
      .filter((p) => p.isMesh && Math.abs(p.position.y - 1.16) < 0.001)
      .map((p) => p.children[0])
    assert.equal(knees.length, 2)
    figure.animate(0.4, 0.55, 0.3, 0, 0, 0.86, 0.3)
    if (!mount) assert.notEqual(knees[0].rotation.x, knees[1].rotation.x)
    else assert.equal(knees[0].rotation.x, knees[1].rotation.x)
    check(figure)
  }
})
test('Screen projection, picking and Three.js agree from overhead to eye level', () => {
  const p = { x: -19, z: 17 }
  for (const angle of [0, 78, 180, -153])
    for (const [tilt, eyes] of [
      [80, false],
      [30, false],
      [29.99, false],
      [22, false],
      [3, false],
      [0, false],
      [-22, false],
      [0, true],
      [45, true],
      [-16, true],
    ]) {
      for (const zoom of [0.68, 1, 2.65]) {
        const axes = orientation(angle, tilt, eyes)
        const frame = framing(axes, p, 1200, 820, zoom, 2.18, 48)
        const lens = frame.perspective
          ? new T.PerspectiveCamera(
              (Math.atan(410 / frame.focal) * 360) / Math.PI,
              1200 / 820,
              frame.near,
              frame.far,
            )
          : new T.OrthographicCamera(
              -600 / frame.scale,
              600 / frame.scale,
              410 / frame.scale,
              -410 / frame.scale,
              0.1,
              180,
            )
        lens.position.set(frame.x, frame.y, frame.z)
        lens.rotation.set((-tilt * Math.PI) / 180, (angle * Math.PI) / 180, 0, 'YXZ')
        lens.updateMatrixWorld()
        for (const depth of [2, 6, 12]) {
          const { dx, dz } = axes.ground(1, -depth)
          const x = p.x + dx,
            z = p.z + dz
          const pt = frame.project(x, z)
          const ndc = new T.Vector3(x, 0, z).project(lens)
          assert.ok(Math.abs((ndc.x + 1) * 600 - pt.x) < 1e-6)
          assert.ok(Math.abs((1 - ndc.y) * 410 - pt.y) < 1e-6)
          const ground = frame.world(pt.x, pt.y)
          assert.ok(Math.hypot(ground.x - x, ground.z - z) < 1e-6)
        }
        if (eyes && tilt === 0) {
          assert.equal(frame.world(600, 150), null)
          assert.equal(frame.world(600, 410), null)
          const behind = axes.ground(0, 8)
          assert.equal(frame.project(p.x + behind.dx, p.z + behind.dz, 2).scale, 0)
        }
      }
    }
})
test('Each weapon has four distinct articulated poses and returns to a neutral stance', () => {
  for (const weapon of ['blade', 'mace', 'archery', 'fencing', 'wrestle', 'crossbow', 'magic', 'axe']) {
    const figure = hero('hero', 0, weapon)
    const pose = () => {
      const data = []
      figure.updateMatrixWorld(true)
      figure.traverse((o) => data.push(...o.matrixWorld.elements))
      assert.ok(data.every(Number.isFinite))
      return data.map((n) => n.toFixed(5)).join(',')
    }
    figure.animate(1, 0, 0)
    const rest = pose()
    const moves = new Set()
    for (const slot of [-1, 0, 1, 2]) {
      figure.motion = { weapon, slot, began: 0, ms: 1000 }
      let sequence = ''
      for (const t of [0.2, 0.41, 0.53, 0.78, 0.92]) {
        figure.animate(t, 0, 0)
        sequence += pose()
        assert.deepEqual(figure.position.toArray(), [0, 0, 0])
        if (weapon === 'blade' && slot === 2 && t === 0.53)
          assert.ok(Math.abs(figure.children[0].rotation.y) > 2.6)
      }
      moves.add(sequence)
      figure.animate(1, 0, 0)
      assert.equal(pose() === rest, true, weapon + ' ' + slot)
    }
    assert.equal(moves.size, 4, weapon)
  }
})

test('A 20 Hz stream renders continuously at 60 and 120 Hz, with jitter and no local input delay', () => {
  for (const fps of [60, 120]) {
    const stream = playback()
    let packet = 0,
      previous,
      lastClock
    const arrivals = [0, 5, -4, 15, -9, 6, -5]
    for (let frame = 0; frame < fps * 3; frame++) {
      const now = (frame * 1000) / fps
      while (packet * 50 + arrivals[packet % arrivals.length] <= now) {
        const t = packet * 50
        stream.push(
          {
            now: t,
            me: { id: 'self' },
            entities: [
              { id: 'self', x: t },
              { id: 'wolf', type: 'wolf', x: t * 0.004, z: 1, a: 0, hp: packet },
            ],
          },
          t + arrivals[packet % arrivals.length],
        )
        packet++
      }
      const {
        clock,
        entities: [me, wolf],
      } = stream.sample(now)
      assert.equal(me.x, (packet - 1) * 50)
      assert.equal(wolf.hp, packet - 1)
      if (now > 160) {
        assert.ok(clock > lastClock)
        assert.ok(Math.abs((wolf.x - previous) * fps - 4) < 0.25)
      }
      lastClock = clock
      previous = wolf.x
    }
  }
})
test('Turning crosses the angle seam and actors do not skate through respawns, lost packets or hiding', () => {
  const stream = playback()
  const send = (t, x, a = 0, id = 'me') =>
    stream.push({ now: t, me: { id }, entities: x == null ? [] : [{ id: 'orc', x, z: 4, a }] }, t)
  send(0, 0, Math.PI - 0.1)
  send(50, 1, -Math.PI + 0.1)
  send(100, 2)
  const mid = stream.sample(115).entities[0]
  assert.ok(Math.abs(mid.a - Math.PI) < 1e-8)
  assert.equal(mid.x, 0.5)
  send(150, 35)
  assert.equal(stream.sample(150).entities[0].x, 35)
  send(200, null)
  assert.equal(stream.sample(200).entities.length, 0)
  send(250, 34)
  assert.equal(stream.sample(250).entities[0].x, 34)
  send(550, 35)
  assert.equal(stream.sample(550).entities[0].x, 35)
  send(600, 36, 0, 'someoneElse')
  assert.equal(stream.sample(600).entities[0].x, 36)
  assert.equal(stream.sample(1800).entities[0].x, 36)
})
test('The stride blends into a run and back to rest independently of frame rate', () => {
  const animate = (fps) => {
    const actor = { pace: 0, walk: 0, step: 0, scale: { y: 1 } }
    for (const speed of [5.6, 8.7, 0]) {
      const before = actor.walk
      stride(actor, speed / fps, 1 / fps)
      assert.ok(Math.abs(before - actor.walk) < 0.13)
      for (let i = 1; i < fps; i++) stride(actor, speed / fps, 1 / fps)
      assert.ok(speed ? actor.walk > 0.99 : actor.walk === 0)
    }
    const rest = actor.step
    stride(actor, 10, 1 / fps)
    assert.equal(actor.step, rest)
    assert.equal(actor.walk, 0)
    return rest
  }
  assert.ok(Math.abs(animate(60) - animate(120)) < 0.16)
})
test('Boot remains planted through midstance as knee, shoulder and elbow articulate', () => {
  const actor = hero(),
    body = actor.children[0]
  const leg = body.children[1],
    knee = leg.children[0],
    boot = knee.children[0]
  const arm = body.children[2].children.at(-1),
    elbow = arm.children[0]
  const foot = new T.Vector3(),
    samples = []
  for (let i = -6; i <= 6; i++) {
    const phase = i / 10
    actor.position.z = (phase * 5.6) / (4.3 + 1.12 * 5.6)
    actor.animate(i / 120, Math.sin(phase), 0, 0, 0, 1, phase)
    boot.getWorldPosition(foot)
    assert.ok(Math.abs(foot.z) < 0.01)
    assert.ok(Math.abs(foot.y - 0.134) < 0.018)
    samples.push([leg, knee, boot, arm, elbow].map((j) => j.rotation.x))
  }
  for (let i = 0; i < 5; i++) {
    const values = samples.map((v) => v[i])
    assert.ok(Math.max(...values) - Math.min(...values) > 0.02)
    for (let j = 1; j < values.length; j++) assert.ok(Math.abs(values[j] - values[j - 1]) < 0.17)
  }
})

test('Bow and crossbow arcs use their actual origin and endpoint and reach the specified height above the midpoint', () => {
  const a = new T.Vector3(-3, 4, -2),
    b = new T.Vector3(8, 2, 0)
  for (const height of [0.77, 0.18]) {
    assert.deepEqual(flightPoint(a, b, 0, height), a)
    assert.deepEqual(flightPoint(a, b, 1, height), b)
    assert.equal(flightPoint(a, b, 0.5, height).y, 3 + height)
    assert.ok(flightPoint(a, b, 0.4, height).y > 3.2)
  }
  assert.equal(a.y, 4)
  assert.equal(b.y, 2)
})

test('Blade trails have bounded geometry and fade out instead of following the recovery or a new attack', () => {
  const scene = new T.Scene(),
    brush = trails(scene, 1)
  const mesh = scene.getObjectByName('Klingenspur')
  const trace = [],
    grip = new T.Vector3(0, 1, 0)
  for (let n = 0; n < 11; n++) {
    const phase = { u: 0.3 + n * 0.022, end: 0, weapon: 'blade', slot: -1 }
    const tip = new T.Vector3(Math.sin(n * 0.2), 2, Math.cos(n * 0.2))
    brush.blade(trace, 'blade', phase, n * 0.01, tip, grip)
    brush.flush()
  }
  assert.ok(mesh.visible)
  const { position, color } = mesh.geometry.attributes
  assert.ok(position.array.every(Number.isFinite))
  assert.ok(color.array.every(Number.isFinite))
  assert.ok(color.array.some((v, i) => i % 4 === 3 && v > 0.5))
  assert.ok(mesh.geometry.drawRange.count <= mesh.geometry.index.count)
  brush.blade(trace, 'blade', undefined, 0.6, grip, grip)
  brush.flush()
  assert.equal(trace.length, 0)
  assert.equal(mesh.visible, false)
})

test('Every standard attack renders at multiple frame rates with no abandoned meshes', async () => {
  const { readFile } = await import('node:fs/promises')
  const { loadEffects } = await import('../client/effectModels.js')
  const data = await readFile(new URL('../client/art/weapons/effects.glb', import.meta.url))
  await loadEffects(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength))
  const scene = new T.Scene(),
    fx = sorcery(scene, null)
  const count = scene.children.length
  for (const fps of [20, 60]) {
    for (const weapon of [
      'axe',
      'fencing',
      'blade',
      'wrestle',
      'mace',
      'archery',
      'crossbow',
      'magic',
    ]) {
      const actor = hero('hero', 0, weapon)
      const motion = (actor.motion = { weapon, slot: -1, began: 0, ms: 540 })
      const kind =
        weapon === 'magic' ? 'spark' : ['archery', 'crossbow'].includes(weapon) ? 'arrow' : 'swing'
      fx.cast({ fx: kind, x: 0, z: 3, to: 'dummy', value: 1, motion }, actor, 0)
      let visible = false
      for (let i = 0; i < fps; i++) {
        actor.animate(i / fps, 0, 0)
        fx.paint(i / fps, fps === 20)
        for (const mesh of scene.children) {
          if (!mesh.visible || !mesh.isInstancedMesh || !mesh.count) continue
          visible = true
          assert.ok(mesh.instanceMatrix.array.subarray(0, mesh.count * 16).every(Number.isFinite))
        }
      }
      assert.ok(visible, weapon)
      fx.paint(3, false)
      assert.equal(scene.children.length, count)
      assert.ok(!scene.getObjectByName('Klingenspur').visible)
    }
  }
})

test('Taunt draws two expanding rings at both detail levels and releases them after the call', () => {
  for (const low of [false, true]) {
    const scene = new T.Scene()
    const fx = sorcery(scene, null)
    const actor = hero('hero', 0, 'blade')
    fx.cast({ fx: 'taunt', x: 1, z: 2, to: 'hero' }, actor, 0)
    const rings = scene.children.find((m) => m.isInstancedMesh && m.geometry.type === 'TorusGeometry')
    fx.paint(0.3, low)
    assert.equal(rings.count, 2)
    const scale = rings.instanceMatrix.array[0]
    fx.paint(0.6, low)
    assert.ok(rings.instanceMatrix.array[0] > scale)
    fx.paint(1.7, low)
    assert.equal(rings.count, 0)
  }
})

test('Sustained shields and healing follow the visible actor without a cast event and end independently', () => {
  const scene = new T.Scene()
  const at = new T.Vector3(2, 0, 1)
  const fx = sorcery(scene, null, () => at)
  const person = { type: 'player', id: 'Ada', ward: 38000, aegis: 12000, lifeflowUntil: 10000 }
  const paint = (ms, people = [person], eyes) => fx.paint(ms / 1000, false, [], ms, {}, people, eyes)
  const shells = scene.children.find(
    (m) => m.isInstancedMesh && m.material.isShaderMaterial && m.geometry.type === 'SphereGeometry',
  )
  const loops = scene.children.find((m) => m.isInstancedMesh && m.geometry.type === 'TorusGeometry')
  paint(3200)
  assert.equal(shells.count, 2)
  assert.equal(loops.count, 3)
  at.x = 8
  paint(7400)
  assert.equal(shells.instanceMatrix.array[12], 8)
  assert.equal(at.y, 0)
  paint(7500, [person], person.id)
  assert.equal(shells.count + loops.count, 0)
  paint(8200, [])
  assert.equal(shells.count + loops.count, 0)
  paint(10000)
  assert.equal(loops.count, 2)
  paint(12000)
  assert.equal(shells.count, 1)
  paint(38000)
  assert.equal(shells.count + loops.count, 0)
})

import { duration, activityTime } from '../client/activity.js'
import { activityPose } from '../client/activityPose.js'
import { firstPerson } from '../client/firstPerson.js'
import { recipes } from '../client/world.js'
import { catalog, skillMode } from '../client/progression.js'

test('Every active skill and recipe has a gesture, instrument or existing gathering tool', () => {
  const existing = ['wood', 'ore', 'fish', 'herb', 'music', 'peace', 'discord']
  for (const name of Object.keys(catalog)) {
    if (skillMode(name) === 'Aktiv' && !existing.includes(name)) assert.ok(duration[name], name)
  }
  for (const [id, recipe] of Object.entries(recipes)) assert.ok(duration[recipe.skill], id)
  for (const kind of ['lute', 'flute', 'voice']) assert.ok(duration[kind])
  assert.equal(activityTime({ kind: 'constructor', start: 0 }, 120), undefined)
})
test('Poses share a clock, use finite transforms in both cameras and release equipment cleanly', () => {
  const h = hero('hero', 0, 'blade', '', { shieldTier: 0 }),
    hands = firstPerson()
  const basis = () => {
    h.updateMatrixWorld(true)
    const list = []
    h.traverseVisible((o) => list.push(...o.matrixWorld.elements))
    return list
  }
  h.animate(0.5, 0, 0)
  const idle = basis()
  const outfit = { weapon: 'blade', shieldTier: 0 }
  for (const [kind, d] of Object.entries(duration)) {
    const action = { kind, start: 123, angle: 1.9 }
    assert.equal(activityPose(action, 122), undefined)
    for (const u of [0.05, 0.31, 0.52, 0.76, 0.98]) {
      const pose = activityPose(action, 123 + u * d)
      assert.ok(pose, kind)
      h.activity = pose
      h.animate(0.5, 0, 0)
      hands.pose(outfit, 0.5, 1.52, null, 0, 0, 0, 0, pose)
      hands.scene.updateMatrixWorld(true)
      assert.ok(basis().every(Number.isFinite), kind)
      hands.scene.traverseVisible((o) => assert.ok(o.matrixWorld.elements.every(Number.isFinite), kind))
      if (u === 0.52) {
        assert.notDeepEqual(basis(), idle, kind)
        assert.equal(hands.kit.weapon.visible, kind === 'draw', kind)
      }
    }
    h.activity = activityPose(action, 123 + d)
    assert.equal(h.activity, undefined)
    h.animate(0.5, 0, 0)
    assert.deepEqual(basis(), idle, kind)
    hands.pose(outfit, 0.5, 1.52)
    assert.ok(hands.kit.weapon.visible && hands.kit.shield.visible)
  }
})
test('Hands use different grips and workpieces as a task progresses', () => {
  const at = (kind, u) => activityPose({ kind, start: 0 }, u * duration[kind])
  for (const [kind, prop] of Object.entries({
    vet: 'trout',
    lute: 'lute',
    flute: 'flute',
    map: 'compass',
    inscription: 'quill',
    smith: 'hammer',
    locks: 'pick',
    alchemy: 'pestle',
  })) {
    assert.ok(at(kind, 0.43).items.some(([key]) => key === prop))
  }
  assert.ok(at('track', 0.3).squat > at('track', 0.8).squat)
  const visible = (u, key) =>
    at('cooking', u).items.some(([name, , , scale]) => name === key && scale > 0)
  assert.ok(visible(0.25, 'dough') && !visible(0.25, 'loaf'))
  assert.ok(!visible(0.75, 'dough') && visible(0.75, 'loaf'))
  assert.notDeepEqual(at('lute', 0.29).r, at('lute', 0.44).r)
})

test('Running on foot, horse galloping and horse jumping produce distinct athletic poses with finite transforms', () => {
  const sample = (m) => {
    m.updateMatrixWorld(true)
    const out = []
    m.traverseVisible((o) => out.push(...o.matrixWorld.elements))
    return out
  }
  // 1) Foot running differs distinctly from walking (forward torso lean, bent pumping elbows, flight bounce).
  const runner = hero('hero', 0, 'blade', '', { shieldTier: 0 })
  runner.animate(1, Math.sin(1.2), 0, 0, 0, 1, 1.2, 1, 0, false, 0, 0)
  const walkPose = sample(runner)
  runner.animate(1, Math.sin(1.2), 0, 0, 0, 1, 1.2, 1, 0, false, 1, 0)
  const runPose = sample(runner)
  assert.ok(runPose.every(Number.isFinite))
  assert.notDeepEqual(runPose, walkPose)

  // 2) Mounted horse galloping differs from trotting, and jumping differs from both (takeoff vs descent).
  const mounted = hero('hero', 0, 'blade', '', { mount: 'pinto', shieldTier: 0 })
  mounted.animate(1, Math.sin(1.0), 0, 0, 0, 1, 1.0, 1, 0, false, 0, 0)
  const trotPose = sample(mounted)
  mounted.animate(1, Math.sin(1.0), 0, 0, 0, 1, 1.0, 1, 0, false, 1, 0)
  const gallopPose = sample(mounted)
  mounted.animate(1, Math.sin(1.0), 0, 0, 0, 1, 1.0, 1, 1.3, false, 1, 0.25)
  const takeoffPose = sample(mounted)
  mounted.animate(1, Math.sin(1.0), 0, 0, 0, 1, 1.0, 1, 1.1, false, 1, 0.78)
  const landingPose = sample(mounted)
  for (const pose of [trotPose, gallopPose, takeoffPose, landingPose])
    assert.ok(pose.every(Number.isFinite))
  assert.notDeepEqual(gallopPose, trotPose)
  assert.notDeepEqual(takeoffPose, gallopPose)
  assert.notDeepEqual(landingPose, takeoffPose)
})

test('No creature in creatures.js falls through into the slime/toad fallback branch', () => {
  const checked = [
    'shark',
    'serpent',
    'croc',
    'colossus',
    'astralLord',
    'dreadKnight',
    'drowScout',
    'drowBlade',
    'drowMage',
    'cultist',
    'mammoth',
    'hydra',
    'manticore',
    'obsidianGolem',
    'lich',
  ]
  for (const type of checked) {
    const m = animal(type)
    assert.ok(m.children.length >= 1, type + ' must build geometry')
    assert.equal(
      m.children.filter((c) => Math.abs(c.position.y - 0.413) < 0.001).length,
      0,
      type + ' must not inherit the slime/toad body at y=0.413',
    )
  }
  for (const type of ['slime', 'toad']) {
    const m = animal(type)
    assert.equal(m.children.length, 1, type + ' keeps its own single body')
  }
})

test('Engraved runes appear visually on 2D item artwork and on 3D weapon and shield meshes', async () => {
  const { art } = await import('../client/itemArt.js')
  const plainIcon = art('sword')
  const emberIcon = art('sword', 'ember')
  const frostIcon = art('bow', 'frost')
  const wardIcon = art('shield', 'ward')
  const focusIcon = art('wand', 'focus')
  assert.ok(!plainIcon.includes('rune-mark'))
  for (const [html, id] of [
    [emberIcon, 'ember'],
    [frostIcon, 'frost'],
    [wardIcon, 'ward'],
    [focusIcon, 'focus'],
  ]) {
    assert.ok(html.includes('rune-etched rune-' + id), id)
    assert.ok(html.includes('data-rune-id="' + id + '"'), id)
    assert.ok(html.includes('<svg viewBox="0 0 16 16">'), id)
  }

  // 3D models: runed weapons & shields include distinct engraved rune geometry.
  const vertexCount = (m) => {
    let n = 0
    m.traverse((o) => {
      if (o.geometry?.attributes?.position) n += o.geometry.attributes.position.count
    })
    return n
  }
  for (const weapon of ['blade', 'axe', 'mace', 'fencing', 'archery', 'crossbow', 'magic']) {
    const base = hero('hero', 0, weapon, '', { weaponTier: 2, shieldTier: 2 })
    const runed = hero('hero', 0, weapon, '', {
      weaponTier: 2,
      shieldTier: 2,
      weaponRune: weapon === 'magic' ? 'focus' : 'ember',
      shieldRune: 'ward',
    })
    assert.ok(vertexCount(runed) > vertexCount(base), weapon + ' must add 3D rune geometry')
  }
})

test('Higher weapon tiers grow visually distinct and richer in 2D icons and 3D models, with legendary gleam at tier 4', async () => {
  const { art } = await import('../client/itemArt.js')
  const t0Icon = art('wand')
  const t1Icon = art('wand1')
  const t2Icon = art('wand2')
  const t3Icon = art('wand3')
  const t4Icon = art('wand4')
  assert.ok(t0Icon.includes('tier-0') && !t0Icon.includes('legend-spark'))
  assert.ok(t1Icon.includes('tier-1') && t1Icon.includes('waffen-3d.webp'))
  assert.ok(t2Icon.includes('tier-2') && t2Icon.includes('waffen-3d.webp'))
  assert.notEqual(
    t1Icon.match(/background-position:[^;"]+/)?.[0],
    t2Icon.match(/background-position:[^;"]+/)?.[0],
    'Runenstab and Sternenast must have distinct 2D icon artwork',
  )
  assert.ok(t3Icon.includes('tier-3'))
  assert.ok(t4Icon.includes('tier-4') && t4Icon.includes('legend-spark'))

  const countVerts = (m) => {
    let n = 0
    m.traverse((o) => {
      if (o.geometry?.attributes?.position) n += o.geometry.attributes.position.count
    })
    return n
  }
  // Staffs (Eschenstab -> Runenstab -> Sternenast -> Stab der Gezeiten -> Erstes Licht) all have distinct 3D silhouettes.
  const staffVerts = [0, 1, 2, 3, 4].map((t) => countVerts(hero('hero', 0, 'magic', '', { weaponTier: t })))
  assert.equal(new Set(staffVerts).size, 5, 'all 5 staff tiers must have unique 3D geometry')
  assert.ok(staffVerts[4] > staffVerts[0])

  // All weapon types at legendary tier 4 carry strictly richer 3D geometry + animated golden gleam than tier 0.
  for (const weapon of ['blade', 'axe', 'mace', 'fencing', 'archery', 'crossbow', 'magic']) {
    const low = hero('hero', 0, weapon, '', { weaponTier: 0, shieldTier: 0 })
    const leg = hero('hero', 0, weapon, '', { weaponTier: 4, shieldTier: 4 })
    leg.animate(1.2, 0.3, 0)
    assert.ok(countVerts(leg) > countVerts(low), weapon + ' tier 4 must be richer than tier 0')
  }
})

test('All 10 wearable armor and jewelry slots scale visually across tiers 0-4 in 2D icons and 3D character models', async () => {
  const { art } = await import('../client/itemArt.js')
  for (const base of ['armor', 'helm', 'shoulders', 'cloak', 'legs', 'boots', 'gorget', 'bracers', 'ring', 'amulet']) {
    const positions = [0, 1, 2, 3, 4].map((t) => {
      const html = art(t ? base + t : base)
      assert.ok(html.includes('ruestung-3d.webp'), base + t + ' uses ruestung-3d.webp')
      return html.match(/background-position:[^;"]+/)?.[0]
    })
    assert.equal(new Set(positions).size, 5, base + ' must have 5 distinct tier icons')
  }
  const countVerts = (m) => {
    let n = 0
    m.traverse((o) => {
      if (o.geometry?.attributes?.position) n += o.geometry.attributes.position.count
    })
    return n
  }
  const t0 = hero('armor', 0, 'blade', '', {
    armorTier: 0,
    accessories: 'helm,shoulders,cloak,legs,boots,gorget,bracers,ring,amulet',
  })
  const t4 = hero('armor', 0, 'blade', '', {
    armorTier: 4,
    accessories: 'helm4,shoulders4,cloak4,legs4,boots4,gorget4,bracers4,ring4,amulet4',
  })
  assert.ok(countVerts(t4) > countVerts(t0), 'tier 4 full armor/jewelry must carry richer 3D detail than tier 0')
})

test('Legendary/mythic gear triggers periodic dancing light wisps and engraved rune script plates appear on weapon, armor and shield', () => {
  const m = hero('armor', 0, 'blade', '', {
    armorTier: 4,
    weaponTier: 4,
    shieldTier: 4,
    armorRune: 'ward',
    weaponRune: 'ember',
    shieldRune: 'ward',
    accessories: 'helm4,shoulders4,amulet4,ring4',
  })
  // Collect dancing wisps (userData.trail) and rune planes (PlaneGeometry)
  const wisps = []
  let runePlanes = 0
  m.traverse((o) => {
    if (o.userData?.trail) wisps.push(o)
    if (o.isMesh && o.geometry?.type === 'PlaneGeometry') runePlanes++
  })
  assert.equal(wisps.length, 2, 'legendary weapon + armor should attach both weapon and body dancing wisps')
  assert.equal(runePlanes, 3, 'weapon, armor and shield each carry an engraved rune script plate')

  // During active phase wisps are visible and move; during rest phase they hide cleanly.
  m.animate(1.0, 0, 0)
  assert.ok(wisps[0].visible)
  const posA = wisps[0].userData.core.position.clone()
  m.animate(1.4, 0, 0)
  assert.notDeepEqual(wisps[0].userData.core.position.toArray(), posA.toArray())
  m.animate(3.8, 0, 0)
  assert.equal(wisps[0].visible, false)
})

test('Every people, class and body combination selects its own complete rig with a face material', async () => {
  const { readFileSync } = await import('node:fs')
  const { resolveHeroKey, avatarRevision } = await import('../client/realisticHero.js')
  const { options } = await import('../client/appearance.js')
  const names = new Set()
  for (const race of options.race.keys()) {
    for (const gender of [0, 1]) {
      const kit = { look: { gender, race } }
      const ranger = resolveHeroKey('', kit, 'archery')
      const knight = resolveHeroKey('', { ...kit, armorTier: 0 }, 'blade')
      const mage = resolveHeroKey('', kit, 'magic')
      assert.equal(resolveHeroKey('', { ...kit, outfit: 3 }), mage)
      assert.equal(resolveHeroKey('', { ...kit, armorTier: 0 }, 'magic'), knight)
      assert.equal(avatarRevision({ ...kit, weapon: 'blade' }), avatarRevision({ ...kit, weapon: 'archery' }))
      for (const id of [ranger, knight, mage]) {
        assert.ok(!names.has(id), id)
        names.add(id)
        const buf = readFileSync(new URL('../client/art/avatars/hero-' + id + '.glb', import.meta.url))
        assert.equal(buf.readUInt32LE(8), buf.length)
        const glb = JSON.parse(buf.subarray(20, 20 + buf.readUInt32LE(12)))
        const joints = glb.skins[0].joints.map((i) => glb.nodes[i].name)
        assert.equal(joints.length, 53)
        for (const name of ['head', 'spine_03', 'hand_l', 'hand_r', 'foot_l', 'foot_r'])
          assert.ok(joints.includes(name), id + ' ' + name)
        const pieces = glb.meshes.flatMap((m) => m.primitives)
        const face = pieces.find((m) => glb.materials[m.material].name === 'Mat_Face')
        assert.ok(face, id)
        if (race) {
          assert.ok(Number.isInteger(face.attributes.TEXCOORD_1), id)
          assert.ok(Number.isInteger(face.attributes.TEXCOORD_2), id)
        }
        if (race === 3) assert.ok(pieces.some((m) => glb.materials[m.material].name === 'Mat_Ivory'), id)
        assert.ok(pieces.every((m) => Number.isInteger(m.attributes.WEIGHTS_0)))
        assert.ok(buf.length < 2_500_000, id)
      }
    }
  }
  assert.equal(names.size, 24)
})

test('The game uses the new 3D models without a setting and handles unavailable GLBs', async () => {
  const { readFileSync } = await import('node:fs')
  const { realisticHero } = await import('../client/realisticHero.js')
  const ui = readFileSync(new URL('../client/ui.js', import.meta.url), 'utf8')
  assert.doesNotMatch(ui, /avatarStyle|setAvatarMode/)
  // In headless Node (no loaded GLB), realisticHero cleanly returns null so callers fall back to classic hero().
  assert.equal(realisticHero('armor', 0, 'blade', '', { look: { gender: 1 } }), null)
  for (const rel of [
    'avatars/hero-ranger.glb',
    'avatars/hero-ranger-f.glb',
    'avatars/hero-knight.glb',
    'avatars/hero-knight-f.glb',
    'avatars/hero-mage.glb',
    'avatars/hero-mage-f.glb',
    'weapons/bow-ranger.glb',
    'weapons/sword-knight.glb',
    'weapons/shield-knight.glb',
    'weapons/staff-mage.glb',
    'weapons/cloak.glb',
    'buildings/bakery.glb',
    'buildings/tavern.glb',
    'buildings/smithy.glb',
    'buildings/tailor.glb',
    'buildings/herbalist.glb',
    'buildings/house-small.glb',
    'buildings/house-tall.glb',
    'buildings/stall.glb',
    'buildings/well.glb',
    'buildings/palace.glb',
    'buildings/barn.glb',
    'buildings/streetlamp.glb',
    'buildings/watchtower.glb',
    'buildings/orc-lodge.glb',
    'buildings/post.glb',
    'buildings/woodshop.glb',
    'weapons/battle-axe.glb',
    'weapons/war-mace.glb',
    'weapons/rapier.glb',
    'weapons/crossbow.glb',
    'weapons/wood-axe.glb',
    'weapons/pickaxe.glb',
    'weapons/fishing-rod.glb',
    'buildings/windmill.glb',
    'buildings/drow-house.glb',
    'buildings/rune-ruin.glb',
    'buildings/oak-bridge.glb',
  ]) {
    const buf = readFileSync(new URL('../client/art/' + rel, import.meta.url))
    assert.equal(buf.subarray(0, 4).toString('ascii'), 'glTF', rel + ' must have valid glTF binary header')
    assert.ok(buf.length > 50_000 && buf.length < 2_500_000, rel + ' stays compact for web & iPad')
  }
  const { buildingKeyFor } = await import('../client/realisticWorld.js')
  assert.equal(buildingKeyFor({ type: 'venue', kind: 'baker' }), 'bakery')
  assert.equal(buildingKeyFor({ type: 'venue', kind: 'inn' }), 'tavern')
  assert.equal(buildingKeyFor({ type: 'inn' }), 'tavern')
  assert.equal(buildingKeyFor({ type: 'venue', kind: 'forge' }), 'smithy')
  assert.equal(buildingKeyFor({ type: 'venue', kind: 'herbs' }), 'herbalist')
  assert.equal(buildingKeyFor({ type: 'tailor' }), 'tailor')
  assert.equal(buildingKeyFor({ type: 'stall' }), 'stall')
  assert.equal(buildingKeyFor({ type: 'well' }), 'well')
  assert.equal(buildingKeyFor({ type: 'palace' }), 'palace')
  assert.equal(buildingKeyFor({ type: 'barn' }), 'barn')
  assert.equal(buildingKeyFor({ type: 'farm' }), 'barn')
  assert.equal(buildingKeyFor({ type: 'lodge' }), 'orc-lodge')
  assert.equal(buildingKeyFor({ type: 'mill' }), 'windmill')
  assert.equal(buildingKeyFor({ type: 'drowHouse' }), 'drow-house')
  assert.equal(buildingKeyFor({ type: 'ruin' }), 'rune-ruin')
  assert.equal(buildingKeyFor({ type: 'bridge' }), 'oak-bridge')
  for (const type of ['watch', 'tower', 'keep'])
    assert.equal(buildingKeyFor({ type }), 'watchtower')
  for (const kind of ['wood', 'fish', 'port'])
    assert.equal(buildingKeyFor({ type: 'venue', kind }), 'woodshop')
  for (const kind of ['post', 'jewels'])
    assert.equal(buildingKeyFor({ type: 'venue', kind }), 'post')
  assert.equal(buildingKeyFor({ type: 'lamp' }), 'streetlamp')
  assert.ok(['house-small', 'house-tall'].includes(buildingKeyFor({ type: 'district', id: 'o8277', r: 2.1 })))
})

test('Rigged stride plants the ankle, flexes the returning knee and keeps the foot level in stance', () => {
  const hip = { y: 1.282, z: -0.009 }, knee = { y: 0.694, z: 0.037 }, ankle = { y: 0.099, z: 0.018 }
  const solve = rigLeg(hip, knee, ankle)
  for (const run of [0, 0.5, 1]) {
    let last
    for (let i = 0; i <= 360; i++) {
      const u = (i / 180) * Math.PI
      const drop = -0.084 + 0.049 * Math.sin(u) ** 2 + run * 0.024
      const leg = solve(u, 0.34 + 0.16 * run, run, drop)
      const { thigh, calf, foot } = leg
      const dy = (a, b, angle) => (b.y - a.y) * Math.cos(angle) - (b.z - a.z) * Math.sin(angle)
      const y = hip.y + drop + dy(hip, knee, thigh) + dy(knee, ankle, thigh + calf)
      assert.ok(Number.isFinite(y))
      if (Math.cos(u) > 0.94) {
        assert.ok(Math.abs(y - ankle.y) < 0.01)
        assert.ok(Math.abs(thigh + calf + foot) < 0.001)
      }
      if (i === 180) assert.ok(y > ankle.y + 0.15)
      if (last)
        for (const k of ['thigh', 'calf', 'foot']) assert.ok(Math.abs(leg[k] - last[k]) < 0.09)
      last = leg
    }
  }
})

test('Jump arms wind back, sweep upward and return to the moving pose on landing', () => {
  assert.equal(jumpGesture(0).blend, 0)
  assert.ok(jumpGesture(0.14).pitch > 0.5)
  assert.ok(jumpGesture(0.5).pitch < -Math.PI / 2)
  assert.deepEqual(jumpGesture(1), jumpGesture(0))
  for (let i = 1; i <= 100; i++)
    assert.ok(Math.abs(jumpGesture(i / 100).pitch - jumpGesture((i - 1) / 100).pitch) < 0.14)
})

test('Both hands rise in first person after swimming and the classic arms wind up before takeoff', () => {
  const hands = firstPerson()
  const player = hero()
  const pose = (u) => {
    hands.pose({ weapon: 'blade' }, 1, 1.6, null, 0, 0, 0.0001, 0, null, 0, u)
    player.animate(1, 0, 0, 0, 0, 0, 0, 1, 4.8 * u * (1 - u), false, 0, u)
    return {
      palms: hands.kit.hands.map((hand) => hand.palm.position.y),
      pitch: player.children[0].children[2].children.at(-1).rotation.x,
    }
  }
  const idle = pose(0), wind = pose(0.13), apex = pose(0.5)
  for (const i of [0, 1]) {
    assert.ok(wind.palms[i] < idle.palms[i])
    assert.ok(apex.palms[i] > idle.palms[i] + 0.1)
  }
  assert.ok(wind.pitch > idle.pitch)
  assert.ok(apex.pitch < -Math.PI / 2)
  assert.deepEqual(pose(1), idle)
})

test('All herbs, ore seams and both chests have finite distinct geometry', async () => {
  const { herbs } = await import('../client/arcana.js')
  const plants = Object.keys(herbs).map(plant => model({ type: 'herb', plant, x: 0, z: 0 }))
  assert.equal(new Set(plants.map(m => m.geometry)).size, 10)
  for (const m of plants) assert.ok(check(m) > 10)
  for (const type of ['loot', 'cache']) assert.ok(check(model({ type, x: 0, z: 0 })) > 500)
  for (let i = 0; i < 4; i++) {
    const rock = { type: 'rock', x: 0, z: 0, id: 'o' + i }
    assert.ok(check(model(rock)) > check(model({ ...rock, depleted: true })))
  }
})

test('All private sizes, public venues and throne room respect entry, furniture and wall visibility', async () => {
  const { blueprints, furniture, layout } = await import('../client/estate.js')
  const { trades, venueInterior } = await import('../client/provinces.js')
  const { palace } = await import('../client/crown.js')
  const { houseInterior } = await import('../client/models.js')
  const { buildingKeyFor } = await import('../client/realisticWorld.js')
  assert.equal(new Set(blueprints.map((_, size) => buildingKeyFor({ type: 'house', size }))).size, 3)
  const rooms = [
    palace,
    ...blueprints.map(({ beds }, size) => ({
      x: 217000, size, items: { ...Object.fromEntries(Object.keys(furniture).map(k => [k, 1])), bed: beds },
      positions: { rug: { x: 0.5, z: 0.25, turn: 1 } }, stone: { name: 'Test', crest: 2 },
    })),
    ...Object.keys(trades).map(kind => ({ ...venueInterior(kind), x: 200000, venue: kind, kind })),
  ]
  for (const room of rooms) {
    const group = houseInterior(room)
    group.updateRoom({ x: room.x, z: 23 }, 1, false)
    assert.equal(group.getObjectByName('door').visible, false)
    assert.equal(group.getObjectByName('north').visible, true)
    group.updateRoom({ x: room.x, z: -23 }, 4, true)
    assert.equal(group.getObjectByName('door').visible, true)
    assert.equal(group.getObjectByName('north').visible, false)
    for (const item of layout(room).filter(o => o.key)) {
      const piece = group.pieces.get(item.key)
      assert.equal(piece.position.x, item.x - room.x)
      assert.equal(piece.position.z, item.z)
      assert.equal(piece.rotation.y, -(item.turn || 0) * Math.PI / 2)
    }
    assert.ok(check(group) > 100)
  }
})

test('Stagecoach wheel travel follows measured displacement, including full stops and teleports', async () => {
  const { Group } = await import('../client/vendor/three.module.min.js')
  const { transport } = await import('../client/models.js')
  const root = new Group()
  Object.assign(root, { walk:0, run:0, pace:0, step:0 })
  const drive = transport(root, 'post')
  const wheels = root.getObjectsByProperty('name', 'spokeWheel')
  assert.equal(wheels.length, 4)
  for (const [t, distance] of [[0,0], [1,0.635], [2,0], [3,0], [4,21]]) {
    stride(root, distance, 0.1, false)
    const seat = drive(t, 0, root.walk)
    assert.equal(seat, 0.35 + root.getObjectByName('coachBody').position.y)
    assert.ok(wheels.every(w => w.rotation.x === (t ? 1 : 0)))
  }
})

test('All sail designs are two-sided, independent of neighbouring vessels and wear', async () => {
  const { DoubleSide, Group } = await import('../client/vendor/three.module.min.js')
  const { privateBoat, doorstep } = await import('../client/models.js')
  const { rideDeck, wavePose } = await import('../client/vessels.js')
  const { boatPlans, sailColors, sailPatterns, seatOffset } = await import('../client/boats.js')
  const patterns = new Set()
  for (const [sailPattern] of sailPatterns.entries()) {
    for (const [sailColor, paint] of sailColors.entries()) {
      const sailAccent = (sailColor + 3) % sailColors.length
      const ship = privateBoat({ size: 1, sailPattern, sailColor, sailAccent })
      const sail = ship.children.find(o => Array.isArray(o.material))
      assert.equal(sail.material[0].color.getHex(), paint.color)
      assert.equal(sail.material[1].color.getHex(), sailColors[sailAccent].color)
      assert.ok(sail.material.every(m => m.side === DoubleSide))
      patterns.add(sail.geometry)
    }
  }
  assert.equal(patterns.size, sailPatterns.length)
  for (const [size, plan] of boatPlans.entries()) {
    const boards = new Set()
    for (const [stage, fraction] of [1,0.6,0.4,0.1,0].entries()) {
      boards.add(doorstep({x:0,z:2},size,stage,0).geometry.attributes.position.count)
      for (const a of [0, Math.PI/2, -2.9]) {
        const b = { x:10, z:20, size, a, hp: fraction*plan.hp }
        const ship = privateBoat(b)
        wavePose(ship,b,stage,0.82)
        const heights = new Set()
        for (let seat=0; seat<plan.seats; seat++) {
          const {x,z} = seatOffset(b,seat)
          const actor = new Group()
          actor.position.set(x,0,z)
          actor.rotation.y = a
          rideDeck(actor,ship)
          assert.ok(actor.quaternion.angleTo(ship.quaternion)<1e-6)
          assert.equal(actor.position.x,x)
          assert.equal(actor.position.z,z)
          heights.add(actor.position.y)
        }
        assert.equal(heights.size,plan.seats)
      }
    }
    assert.equal(boards.size,5)
  }
})

test('Body variants preserve shared templates and hairstyles reuse their geometry and colour palette', async () => {
  const { BoxGeometry } = await import('../client/vendor/three.module.min.js')
  const { bodyVariant, hairMaterial, hairpiece } = await import('../client/portrait.js')
  const base = new BoxGeometry(0.35,2,0.25,1,16,1)
  const original = base.attributes.position.array.slice()
  const variant = bodyVariant(base)
  assert.equal(variant,bodyVariant(base))
  assert.deepEqual(original,base.attributes.position.array)
  assert.notDeepEqual(original,variant.attributes.position.array)
  assert.equal(variant.attributes.position.count,base.attributes.position.count)
  const shapes = new Set()
  for (const cut of [1,2,3]) {
    const part = hairpiece(cut, {brow:47,depth:61}, 0.0024, 0, false)
    assert.ok(part.geometry.attributes.position.array.every(Number.isFinite))
    shapes.add(part.geometry)
  }
  assert.equal(shapes.size,3)
  assert.notEqual(hairMaterial(1),hairMaterial(2))
})

test('Folded grass, regional plants and flowers share geometry across deterministic terrain cells', () => {
  const samples = [
    [-96, 0, 'fern'],
    [-204, -276, 'juniper'],
    [180, 24, 'pear'],
    [84, -108, 'sedge'],
    [-72, -72, 'bramble'],
  ]
  for (const [x, z, name] of samples) {
    for (const lite of [true, false]) {
      const root = meadow(x, z, lite),
        copy = meadow(x, z, lite)
      check(root)
      const part = root.getObjectByName(name)
      assert.ok(part?.isInstancedMesh && part.count > 0, name)
      assert.equal(part.geometry, copy.getObjectByName(name).geometry)
      assert.deepEqual(part.instanceMatrix.array, copy.getObjectByName(name).instanceMatrix.array)
      if (name !== 'pear') assert.ok(!root.getObjectByName('pear'))
      if (name === 'juniper') assert.ok(!root.getObjectByName('grass'))
      for (const obj of root.children) {
        const m = new T.Matrix4(),
          position = new T.Vector3()
        for (let i = 0; i < obj.count; i++) {
          obj.getMatrixAt(i, m)
          position.setFromMatrixPosition(m)
          assert.ok(Math.abs(position.y - ground(position.x, position.z)) < 0.001)
          assert.ok(road(position.x, position.z) > 0.34)
          assert.ok(!pavingAt(position.x, position.z, 0.405))
        }
      }
      let disposed = false
      part.addEventListener('dispose', () => (disposed = true))
      root.disposeMeadow()
      assert.equal(disposed, true)
      copy.disposeMeadow()
    }
  }
  const blades = meadow(-96, 0).getObjectByName('grass')
  const { position, uv } = blades.geometry.attributes
  assert.ok(blades.count > 200 && blades.geometry.index.count > 150)
  assert.ok(position.getY(1) > position.getY(0))
  assert.equal(uv.getY(0), 0)
  assert.ok(uv.getY(9) > 0)
})

test('Forest birds flap and glide in named woods, shelter at night and in storms, and stay outside rooms', () => {
  const scene = new T.Scene(),
    fly = forestFlight(scene),
    flock = scene.children[0]
  const p = { x: -86, z: 4 }
  fly(p, 2, false, 'sun', 0, false)
  assert.ok(flock.visible && flock.children.some((b) => b.visible))
  const jay = scene.getObjectByName('jay'),
    wing = jay.children[0]
  const start = jay.position.clone(),
    angle = wing.rotation.z
  fly(p, 2.1, false, 'wind', 0, false)
  assert.ok(start.distanceTo(jay.position) > 0.1)
  assert.notEqual(wing.rotation.z, angle)
  for (const args of [
    [{ x: 0, z: 0 }, 2, false, 'sun', 0],
    [p, 2, true, 'sun', 0],
    [p, 2, false, 'storm', 0],
    [p, 2, false, 'sun', 1],
  ]) {
    fly(...args)
    assert.equal(flock.visible, false)
  }
  fly({ x: -195, z: -265 }, 3, false, 'sun', 0, false)
  assert.equal(flock.visible, true)
  assert.equal(scene.getObjectByName('finch').visible, false)
  fly(p, 2, false, 'sun', 0, true)
  assert.equal(jay.visible, false)
})

import { outdoorLights } from '../client/outdoorLights.js'
test('Lichtfurt · Fackel, Feuer und Laternen teilen eine feste Anzahl von Punktlichtern', () => {
  const scene = new T.Scene()
  const {torch, lamps, hearth, blaze, update} = outdoorLights(scene)
  const p = {x:0,z:0}
  const fire = weatherMagic(scene, null, null, blaze)
  const lights = () => scene.children.filter(o=>o.isPointLight&&o.visible)
  fire({ice:[],blazes:[]},p,0)
  update(p)
  assert.deepEqual(lights().map(o=>o.intensity),[0,0,0])
  torch.intensity=8
  lamps[0].position.x=5
  lamps[1].position.x=12
  lamps[0].intensity=lamps[1].intensity=18
  update(p)
  assert.deepEqual(lights().map(o=>o.intensity),[8,18,18])
  hearth.intensity=6
  update(p)
  assert.deepEqual(lights().map(o=>o.intensity),[8,6,18])
  assert.equal(lights()[2].position.x,5)
  lamps[0].visible=lamps[1].visible=hearth.visible=false
  update(p)
  assert.deepEqual(lights().map(o=>o.intensity),[8,0,0])
})

test('Waldrufe folgen anwesenden Vögeln mit Pausen, Entfernung und Raumklang', async () => {
  const { forestVoices } = await import('../client/birdCalls.js')
  const calls = forestVoices(() => .5)
  let count = 0, pan = {}
  const param = { setValueAtTime(){}, exponentialRampToValueAtTime(){}, linearRampToValueAtTime(){} }
  const ctx = {
    currentTime: 0,
    createGain: () => ({gain:param,connect(){}}),
    createStereoPanner: () => ({pan,connect(){}}),
    createOscillator: () => ({frequency:param,connect(){},start(){count++},stop(){}})
  }
  const p = {x:0,z:0}, b = {position:{x:-7,z:3},name:'tit',visible:true}
  function at(t,birds) {
    ctx.currentTime=t
    calls(ctx,{},p,birds,x=>x)
  }
  at(0,[b])
  at(2,[b])
  assert.equal(count,1)
  assert.ok(pan.value < 0)
  at(2.5,[b])
  at(12,undefined)
  at(14,[b])
  b.visible=false
  at(17,[b])
  b.visible=true
  b.position.z=45
  at(20,[b])
  assert.equal(count,1)
  b.position.z=1
  at(21,[b])
  assert.equal(count,2)
})

test('Looking up keeps the lens above the ground and excludes the sky from picking',()=>{
  const p={x:2,z:5}
  for(const zoom of [.68,1,2.65]) for(const lift of [0,4,24]){
    const f=framing(orientation(23,-22),p,1200,820,zoom,2.18,48,()=>3,lift)
    assert.ok(f.y>=3.34)
    assert.equal(f.world(600,150),null)
    assert.equal(f.world(600,410),null)
    const target=f.project(p.x,p.z,5.18+lift)
    assert.ok(target.scale>0 && target.y>0 && target.y<820)
  }
})

import { flightPose } from '../client/skyDragon.js'

test('Drache und Reiter neigen sich gemeinsam. Schwebedrehung, Winkelübergang und Landung bleiben stabil',()=>{
  const root = hero('hero',0,'blade','',{mount:'skywing'})
  const rig = root.flightRig, [body,dragon] = rig.children[0].children
  assert.ok(dragon.isSkywing && body===root.flightBody)
  root.flightHeight=4
  root.rotation.y=Math.PI-.01
  flightPose(root,0,.05)
  root.rotation.y=-Math.PI+.04
  root.flightHeight+=.3
  flightPose(root,.85,.05)
  assert.ok(rig.rotation.z<0 && rig.rotation.z>-.12 && rig.rotation.x<0)
  assert.equal(root.rotation.z,0)
  for(let i=0;i<6;i++) {
    root.rotation.y-=.1
    root.flightHeight-=.3
    flightPose(root,.85,.05)
  }
  assert.ok(rig.rotation.x>0 && rig.rotation.z>0)
  for(let i=0;i<30;i++) {
    root.rotation.y+=.1
    flightPose(root,0,.05)
  }
  assert.ok(Math.abs(rig.rotation.z)<.001 && Math.abs(rig.rotation.x)<.001)
  root.flightHeight=0
  flightPose(root,.4,.05)
  assert.equal(rig.rotation.x,0)
  assert.equal(rig.rotation.z,0)
})
