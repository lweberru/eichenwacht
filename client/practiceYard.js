import * as T from './vendor/three.module.min.js'
import { model } from './models.js'
import { practiceModel } from './martialGrounds3d.js'
import { practiceTargets } from './martialGrounds.js'

// An independent set around (0,0), the flat part of Lichtfurt. Leave the
// entire 14 m prayer footprint open even when viewing it from above.
export function yard(scene) {
  scene.background = new T.Color(0xf0d4ae)
  scene.fog = new T.FogExp2(0xf1d6b1, 0.024)
  const sun = new T.DirectionalLight(0xffe6bc, 2.45)
  sun.position.set(-5, 6, 3)
  scene.add(sun, new T.HemisphereLight(0xe4efff, 0xc49985, 1.65))
  const floor = document.createElement('canvas')
  floor.width = floor.height = 1024
  const g = floor.getContext('2d')
  let seed = 127
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  g.fillStyle = '#584f46'
  g.fillRect(0, 0, 1024, 1024)
  for (let y = 0; y < 1024; y += 64)
    for (let x = -(y % 128); x < 1024; x += 128) {
      const light = 40 + rand() * 9
      g.fillStyle = 'hsl(32 13% ' + light + '%)'
      g.beginPath()
      g.roundRect(x + 1, y + 1, 126, 62, 3 + rand() * 5)
      g.fill()
      g.strokeStyle = '#d5c6a960'
      g.stroke()
      for (let i = 0; i < 350; i++) {
        g.fillStyle = rand() > 0.5 ? '#29181120' : '#f6e1bb1c'
        g.fillRect(x + rand() * 128, y + rand() * 64, 2 + rand() * 6, rand() * 3)
      }
    }
  const map = new T.CanvasTexture(floor)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(6, 6)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const ground = new T.Mesh(new T.CircleGeometry(16.2, 96), new T.MeshLambertMaterial({ map }))
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.018
  scene.add(ground)
  const meadow = new T.Mesh(new T.PlaneGeometry(200, 200), new T.MeshLambertMaterial({ color: 0x648042 }))
  meadow.rotation.x = -Math.PI / 2
  meadow.position.y = -0.045
  scene.add(meadow)
  const hill = new T.IcosahedronGeometry(1, 1)
  for (let i = 0; i < 16; i++) {
    const ridge = new T.Mesh(
      hill,
      new T.MeshLambertMaterial({ color: i % 2 ? 0x36554b : 0x586952, flatShading: true }),
    )
    ridge.scale.set(15, 4 + rand() * 12, 13)
    ridge.position.set(40 * Math.sin((i * Math.PI) / 8), -2, 40 * Math.cos((i * Math.PI) / 8))
    scene.add(ridge)
  }
  function ring(radius, width, color) {
    const m = new T.Mesh(new T.RingGeometry(radius - width, radius, 128), new T.MeshLambertMaterial({ color }))
    m.rotation.x = -Math.PI / 2
    m.position.y = -0.009
    scene.add(m)
  }
  for (const r of [6.9, 14.4]) {
    ring(r, 0.25, 0x444443)
    ring(r + 0.045, 0.045, 0xdaaa58)
    ring(r - 0.25, 0.045, 0xdaaa58)
  }
  // Batch the fence, gilt post caps and pennants in a single draw.
  const props = []
  const posts = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshLambertMaterial(), 256)
  const pose = new T.Object3D()
  let n = 0
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16,
      b = a + Math.PI / 32
    function box(angle, r, y, w, h, d, color) {
      pose.position.set(Math.sin(angle) * r, y, Math.cos(angle) * r)
      pose.rotation.y = angle
      pose.scale.set(w, h, d)
      pose.updateMatrix()
      posts.setMatrixAt(n, pose.matrix)
      posts.setColorAt(n++, new T.Color(color))
    }
    for (const y of [0.42, 0.96]) box(b, 15.92, y, 3.2, 0.18, 0.13, 0x593426)
    const high = !(i % 4)
    box(a, 16, high ? 2.45 : 0.66, 0.25, high ? 4.9 : 1.32, 0.25, 0x45231a)
    box(a, 16, high ? 4.96 : 1.38, 0.29, 0.12, 0.29, 0xd39844)
    if (high) {
      box(a, 16, 4.7, 1.9, 0.09, 0.13, 0xefbc66)
      box(a, 15.85, 3.38, 1.4, 2.58, 0.04, 0x14505a)
      box(a, 15.81, 2.27, 1.4, 0.09, 0.04, 0xfac870)
      box(a, 15.81, 3.62, 0.15, 1.12, 0.04, 0xfac870)
      box(a, 15.8, 3.62, 0.71, 0.12, 0.04, 0xfac870)
    }
    if (i % 4 === 0 || i % 8 === 2) {
      const tree = model({ type: 'tree', id: 't' + i / 2, x: 0, z: 0, s: 1 })
      tree.position.set(19 * Math.sin(b), 0, 19 * Math.cos(b))
      props.push(tree)
      scene.add(tree)
    }
    if (i % 8 === 1) {
      const hall = model({ type: 'hall', x: 0, z: 0, style: 0, s: 1 })
      hall.position.set(24 * Math.sin(a), 0, 24 * Math.cos(a))
      hall.rotation.y = a + Math.PI
      props.push(hall)
      scene.add(hall)
    }
    if (i % 4 === 2) {
      const dummy = practiceModel({ ...practiceTargets[(i >> 2) % 2], a: a + Math.PI })
      dummy.position.set(15 * Math.sin(a), 0, 15 * Math.cos(a))
      props.push(dummy)
      scene.add(dummy)
    }
  }
  posts.count = n
  scene.add(posts)
  return (yaw, wide) => {
    scene.fog.density = wide ? 0.009 : 0.022
    for (const obj of props) {
      const { x, z } = obj.position
      obj.visible = !wide || x * Math.sin(yaw) + z * Math.cos(yaw) < 4
    }
  }
}
