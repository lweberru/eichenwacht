import * as T from '../vendor/three.module.min.js'
import { surfaces } from './finishes.js'
import { grain } from '../surfaces.js'
import { random } from '../world.js'

// Paint contact shadows and indirect pools of light once, in floor coordinates.
function lightMap(base = '#78737a') {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 1024
  const ctx = tile.getContext('2d')
  ctx.scale(32, 32)
  ctx.translate(16, 16)
  ctx.fillStyle = base
  ctx.fillRect(-16, -16, 32, 32)
  function pool(x, z, w, d, color) {
    ctx.save()
    ctx.translate(x, z)
    ctx.scale(w, d)
    const edge = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    edge.addColorStop(0, color)
    edge.addColorStop(1, color.slice(0, 7) + '00')
    ctx.fillStyle = edge
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }
  if (base !== '#ffffff') pool(0, 0, 7, 9, '#cadbf5')
  const map = new T.CanvasTexture(tile)
  map.flipY = false
  return { map, pool }
}

// One instanced draw for each combination of primitive and finish.
export async function workshop(root, plan, theme) {
  const { map, pool } = lightMap()
  const rnd = random(1758),
    groups = new Map(),
    dummy = new T.Object3D()
  const contacts = lightMap('#ffffff')
  const footfalls = Array.from({ length: 3 }, () => new T.Vector3())
  const finishes = await surfaces(map, contacts.map, footfalls, plan.station)
  finishes.light = new T.MeshBasicMaterial({ toneMapped: false })
  finishes.glass = new T.MeshBasicMaterial({ toneMapped: false })
  finishes.glass.onBeforeCompile = (shader) => {
    shader.uniforms.panes = { value: grain() }
    shader.vertexShader =
      'varying vec2 pane;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n pane=uv;')
    shader.fragmentShader =
      'varying vec2 pane;uniform sampler2D panes;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
            float mist=texture2D(panes,pane*.55).a;
            diffuseColor.rgb*=vec3(.35,.44,.55)+vec3(.64,.56,.52)*mist+.86*pane.y;`
      )
  }
  if (plan.station) {
    const vista = await new T.TextureLoader().loadAsync('./hirsch/vista-' + plan.station + '.webp')
    vista.colorSpace = T.SRGBColorSpace
    finishes.vista = new T.MeshBasicMaterial({ map: vista, toneMapped: false })
  }
  let section = 0,
    pillar = null
  const columns = plan.pillars.map(() => ({ visible: true, parts: [] }))
  const hidden = new T.Matrix4().makeTranslation(0, -100, 0)
  function sightline(eye, player) {
    // Hide only the intervening pillar, retaining the shared instanced draws.
    const dx = eye.x - player.x,
      dz = eye.z - player.z
    const lengthSq = dx * dx + dz * dz
    for (const [i, [x, z]] of plan.pillars.entries()) {
      const col = columns[i]
      const f = lengthSq ? ((x - player.x) * dx + (z - player.z) * dz) / lengthSq : 0
      const visible =
        f <= 0 ||
        f > 1.08 ||
        1.15 + f * (eye.y - 1.15) > 3.76 ||
        (player.x + dx * f - x) ** 2 + (player.z + dz * f - z) ** 2 > 0.79 ** 2
      if (visible === col.visible) continue
      col.visible = visible
      for (const [batch, index, matrix] of col.parts) {
        batch.setMatrixAt(index, visible ? matrix : hidden)
        batch.instanceMatrix.needsUpdate = true
      }
    }
  }
  const geo = {
    block: new T.BoxGeometry(),
    post: new T.CylinderGeometry(1, 1, 1, 16),
    round: new T.CylinderGeometry(1, 1, 1, 48),
    cone: new T.CylinderGeometry(0.48, 1, 1, 10),
    orb: new T.SphereGeometry(1, 10, 7),
    loop: new T.TorusGeometry(1, 0.065, 6, 24),
    leaf: new T.OctahedronGeometry(1),
  }
  const dir = new T.Vector3(),
    up = new T.Vector3(0, 1, 0)
  function part(shape, m, c, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) {
    // Keep the roof and high walls out of the skylight shadow pass.
    const cast = y > 0 && y < 3.34 && m !== 'light' && m !== 'glass'
    const zone = section || (y >= 3.15 ? 5 : 0)
    const key = shape + m + cast + (zone.uuid || zone)
    if (!groups.has(key)) groups.set(key, { shape, m, cast, zone, rows: [] })
    dummy.position.set(x, y, z)
    dummy.scale.set(w, h, d)
    if (typeof ry === 'number') dummy.rotation.set(rx, ry, rz, 'YXZ')
    else dummy.quaternion.setFromUnitVectors(up, ry)
    dummy.updateMatrix()
    groups.get(key).rows.push([dummy.matrix.clone(), new T.Color(c), pillar])
  }
  function beam(m, c, x, y, z, X, Y, Z, r, depth = r) {
    dir.set(X - x, Y - y, Z - z)
    const length = dir.length()
    part('block', m, c, (x + X) / 2, (y + Y) / 2, (z + Z) / 2, r, length + 0.007, depth, dir.normalize())
  }
  function finish() {
    for (const { shape, m, cast, zone, rows } of groups.values()) {
      const batch = new T.InstancedMesh(geo[shape], finishes[m], rows.length)
      rows.forEach(([mx, col, column], i) => {
        if (column != null) columns[column].parts.push([batch, i, mx])
        batch.setMatrixAt(i, mx)
        batch.setColorAt(i, col)
      })
      batch.castShadow = cast
      batch.receiveShadow = true
      if (zone.isGroup) zone.add(batch)
      else {
        batch.userData.zone = zone
        root.add(batch)
      }
    }
    groups.clear()
  }
  return {
    columnIndex: (i) => (pillar = i),
    sightline,
    illum: map,
    contacts: contacts.map,
    plan,
    theme,
    section: (id) => (section = id),
    part,
    beam,
    finish,
    pool,
    rnd,
    finishes,
    footfalls,
    box: (...args) => part('block', ...args),
    orb: (...args) => part('orb', ...args),
    cyl: (m, c, x, y, z, r, h, rx = 0) => part('post', m, c, x, y, z, r, h, r, 0, rx),
    contact: (x, z, r) => contacts.pool(x, z, r, r, '#110905fc'),
    shadow: (x, z, w, d = w) => pool(x, z, w, d, '#190f0df5'),
  }
}
