// Render the same avatar in front of a black background and behind an
// opaque wall. A normal character must be entirely obscured as a control.
import { render } from './bake.mjs'
console.table(
  await render(async () => {
    const T = await import('/vendor/three.module.min.js'),
      { hero } = await import('/models.js'),
      { figureMaterial } = await import('/surfaces.js')
    const r = new T.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true })
    r.setSize(300, 300)
    document.body.appendChild(r.domElement)
    const scene = new T.Scene(),
      camera = new T.OrthographicCamera(-2.2, 2.2, 2.2, -2.2, 0.1, 180)
    const sky = new T.HemisphereLight(0xfff9ff, 0xd4bac8, 2.3)
    const wall = new T.Mesh(new T.PlaneGeometry(9, 9), new T.MeshBasicMaterial({ color: 0x000000 }))
    const avatar = hero('armor', 1, 'archery', '', {
      look: { gender: 1, race: 1, hair: 2, cut: 2, skin: 0 },
      outfit: 2,
      shieldTier: 1,
      armorTier: 3,
    })
    const fg = figureMaterial(true),
      bg = figureMaterial()
    const set = (m) =>
      avatar.traverse((o) => {
        if (o.isMesh) o.material = m
      })
    scene.add(sky, wall, avatar)
    function pixels() {
      const gl = r.getContext()
      r.render(scene, camera)
      const arr = new Uint8Array(300 * 300 * 4)
      gl.readPixels(0, 0, 300, 300, gl.RGBA, gl.UNSIGNED_BYTE, arr)
      let n = 0
      for (let i = 0; i < arr.length; i += 4) if (arr[i] + arr[i + 1] + arr[i + 2] > 0) n++
      return n
    }
    const result = []
    for (const [a, tilt] of [
      [0, 30],
      [93, 45],
      [214, 80],
      [327, 66],
    ]) {
      const angle = (a * Math.PI) / 180,
        rad = (tilt * Math.PI) / 180
      camera.position.set(
        70 * Math.cos(rad) * Math.sin(angle),
        1.2 + 70 * Math.sin(rad),
        70 * Math.cos(rad) * Math.cos(angle),
      )
      camera.lookAt(0, 1.2, 0)
      wall.position.copy(camera.position).lerp(new T.Vector3(0, 1.2, 0), 0.9)
      wall.lookAt(camera.position)
      avatar.animate(2, 0.33, 0.2)
      wall.visible = false
      set(fg)
      const without = pixels()
      wall.visible = true
      const withWall = pixels()
      set(bg)
      const other = pixels()
      if (without < 800 || withWall !== without || other > 0)
        throw Error(
          'Visibility test failed at ' +
            a +
            '° / ' +
            tilt +
            '° with ' +
            [without, withWall, other].join(' / ') +
            ' pixels',
        )
      result.push({ azimuth: a, tilt, without, withWall, other })
    }
    r.dispose()
    return result
  }),
)
