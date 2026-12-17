import { bake } from './bake.mjs'
// Render the actual creatures from the game. One small atlas serves the whole bestiary.
await bake('wesen.webp', async () => {
  const T = await import('/vendor/three.module.min.js')
  const { animal } = await import('/models.js')
  const { species } = await import('/depths.js')
  const atlas = document.createElement('canvas'),
    size = 144,
    types = Object.keys(species)
  atlas.width = size * 6
  atlas.height = size * Math.ceil(types.length / 6)
  const g = atlas.getContext('2d')
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
  r.setSize(size, size)
  const world = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 80)
  const sun = new T.DirectionalLight(0xffefd0, 2.4)
  sun.position.set(-5, 9, 6)
  world.add(sun, new T.HemisphereLight(0xfde9ff, 0xd1d2eb, 1.93))
  for (const [i, type] of types.entries()) {
    const m = animal(type)
    m.animate(1, 0.25, 0)
    m.rotation.y = 0.62
    m.rotation.x = 0.22
    const bounds = new T.Box3().setFromObject(m, true)
    const center = bounds.getCenter(new T.Vector3()),
      extent = bounds.getSize(new T.Vector3())
    camera.position.set(center.x, center.y, 10)
    camera.zoom = 1.86 / Math.max(extent.x, extent.y)
    camera.updateProjectionMatrix()
    world.add(m)
    r.render(world, camera)
    g.drawImage(r.domElement, (i % 6) * size, Math.floor(i / 6) * size)
    world.remove(m)
  }
  r.dispose()
  return atlas.toDataURL('image/webp', 0.94).split(',')[1]
})
