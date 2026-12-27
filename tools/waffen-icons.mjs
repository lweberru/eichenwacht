// Offline only: node tools/waffen-icons.mjs (Playwright with Chromium installed).
// PLAYWRIGHT_MODULE may point to a shared installation's index.mjs.
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage()
  // Resolve the game's own ES modules and GLBs without starting a game server.
  await page.route('**/*', (route) => {
    const { origin, pathname } = new URL(route.request().url())
    if (origin !== 'http://localhost') return route.abort()
    if (pathname === '/') return route.fulfill({ contentType: 'text/html', body: '<!DOCTYPE html><body>' })
    return route.fulfill({ path: fileURLToPath(new URL('../client' + pathname, import.meta.url)) })
  })
  await page.goto('http://localhost/')
  const atlases = await page.evaluate(async () => {
    const T = await import('/vendor/three.module.min.js')
    const { catalog } = await import('/martialEconomy.js')
    const { treasure } = await import('/inventoryProps.js')
    const { gear } = await import('/gear.js')
    const { regaliaItem } = await import('/regaliaItem.js')
    // Row order follows weaponAtlasRows and armorAtlasRows in itemArt.js. Pitch each towards its
    // signature detail and keep the lower left and upper right free for badges.
    const weaponPoses = [
      ['sword', -45, 8, 43],
      ['axe', 56, 8, 43],
      ['mace', 57, 8, 43],
      ['rapier', -45, 8, 43],
      ['bow', 50, 8, 43],
      ['crossbow', 46, 8, 43],
      ['wand', 60, 80, 43],
      ['shield', 2, 22, 10],
    ]
    const ringPose = [52, 15, 215, 6]
    const armorPoses = [
      ['armor', 13, 27, 0],
      ['helm', 12, 21, 0],
      ['shoulders', 12, 24, 0],
      ['cloak', 9, -12, 6],
      ['legs', 8, 24, 0],
      ['boots', 12, 31, 0],
      ['gorget', 17, 15, 0],
      ['bracers', 16, 15, 20],
      ['ring', ...ringPose],
      ['amulet', 12, 18, 12],
    ]
    // The equipment finish and UI badge identify rarity on a neutral backdrop.
    const backdrop = '#39434d'
    const grades = 5
    const size = 128
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    function start(columns, rows, pixels = size) {
      canvas.width = pixels * columns
      canvas.height = pixels * rows
      ctx.scale(pixels / size, pixels / size)
      ctx.imageSmoothingQuality = 'high'
    }
    const renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
    renderer.setSize(3 * size, 3 * size)
    const scene = new T.Scene()
    const camera = new T.PerspectiveCamera(42, 1)
    const key = new T.DirectionalLight(0xffedcd)
    const rim = new T.DirectionalLight(0xa6e4ff, 3.8)
    key.position.set(1, 3, 2)
    rim.position.set(-2, 1, -1)
    const stage = new T.Group()
    scene.add(stage, key, rim, new T.HemisphereLight(0xf6faff, 0xd3c2b9, 2.6))

    async function render(piece, pitch, yaw, roll, distance = 2.7) {
      const model = typeof piece === 'string' ? treasure(piece) : await regaliaItem(piece)
      if (!model) throw new Error('Missing 3D model for ' + (piece.id || piece))
      key.intensity = piece.slot === 'ring' ? 2.45 : 4.3
      // Frame by projected vertices. A rotated bounding box would leave a
      // large unused border around e.g. a curved bow or the staff's crystal.
      const bounds = new T.Box3().setFromObject(model, true)
      model.position.sub(bounds.getCenter(new T.Vector3()))
      const extent = bounds.getSize(new T.Vector3())
      camera.position.z = Math.max(extent.x, extent.y, extent.z) * distance
      camera.near = camera.position.z * 0.01
      camera.far = camera.position.z * 2
      camera.updateMatrixWorld()
      camera.zoom = 1
      camera.clearViewOffset()
      const d = Math.PI / 180
      stage.rotation.set(pitch * d, yaw * d, roll * d, 'ZXY')
      stage.add(model)
      stage.updateMatrixWorld()
      const point = new T.Vector3(),
        rect = new T.Box3()
      model.traverseVisible((mesh) => {
        if (!mesh.isMesh) return
        // Cap metallic response under the studio lights without a reflection map.
        mesh.material = mesh.material.clone()
        mesh.material.metalness = Math.min(0.46, mesh.material.metalness)
        const pos = mesh.geometry.attributes.position
        for (let n = 0; n < pos.count; n++) {
          point.fromBufferAttribute(pos, n).applyMatrix4(mesh.matrixWorld).project(camera)
          rect.expandByPoint(point)
        }
      })
      const span = rect.getSize(new T.Vector3()),
        center = rect.getCenter(new T.Vector3())
      camera.zoom = 1.81 / Math.max(span.x, span.y)
      camera.setViewOffset(2, 2, center.x * camera.zoom, -center.y * camera.zoom, 2, 2)
      renderer.render(scene, camera)
      stage.remove(model)
    }

    function tile(row, column, tier = column, accent) {
      ctx.save()
      ctx.translate(column * size, row * size)
      ctx.beginPath()
      ctx.rect(0, 0, size, size)
      ctx.clip()
      const bg = ctx.createRadialGradient(57, 48, 0, 64, 64, 84)
      bg.addColorStop(0, accent ?? backdrop)
      bg.addColorStop(1, '#080e16')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, size, size)
      // Deterministic dust in the light, increasingly dense at higher grades.
      for (let n = 0; n < 8 + tier * 4; n++) {
        const a = n * 2.4 + row,
          r = 22 + ((n * 17) % 42)
        ctx.fillStyle = n % 5 ? '#fff5df42' : '#fff5dfa6'
        ctx.beginPath()
        ctx.arc(64 + r * Math.cos(a), 64 + r * Math.sin(a), 0.5 + (n % 4) * 0.18, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.shadowColor = '#02060eff'
      ctx.shadowBlur = 6
      ctx.shadowOffsetY = 3
      ctx.drawImage(renderer.domElement, 0, 0, size, size)
      ctx.shadowColor = accent ? '#ffffdcb0' : '#ecf5ff99'
      ctx.shadowBlur = 2
      ctx.shadowOffsetY = -1
      ctx.drawImage(renderer.domElement, 0, 0, size, size)
      ctx.restore()
    }

    const encode = () => canvas.toDataURL('image/webp', 0.91)
    async function families(poses, distance) {
      start(grades, poses.length)
      for (const [row, [base, pitch, yaw, roll, range]] of poses.entries()) {
        for (let tier = 0; tier < grades; tier++) {
          await render(gear[base + (tier || '')], pitch, yaw, roll, range ?? distance)
          tile(row, tier)
        }
      }
      return encode()
    }

    const waffen = await families(weaponPoses, 1.52)
    const ruestung = await families(armorPoses)
    start(4, 2)
    const relics = Object.values(gear).filter((v) => v.boss)
    if (relics.length !== 8) throw new Error('Review mythic atlas layout')
    for (const [index, relic] of relics.entries()) {
      await render(relic, ...ringPose)
      tile(Math.floor(index / 4), index % 4, relic.tier)
    }
    const reliquien = encode()

    // Props ship with a display tilt of their own. Keep the seal and the
    // embossed cover facing the viewer even for long, diagonal silhouettes.
    const propPoses = {
      arrow: [24, 19, -10],
      lockpick: [30, 18, -8],
      flute: [18, 8, -8],
      fireTip: [18, 12, -9],
      masterTip: [18, 12, -9],
      torch: [22, 24, -10],
      fish: [10, 17, -33],
      lute: [12, 15, -36],
      chest: [17, 26, 0],
      bread: [3, 22, -16],
      loaf: [11, -16, 11],
      meat: [18, 30, -32],
      roast: [18, 30, -32],
      ruby: [-8, 24, -5],
      shard: [18, 21, -19],
      core: [-7, 17, -6],
      gold: [5, 23, 0],
      resin: [13, 30, 0],
      ore: [16, 24, 0],
      wood: [26, -18, 43],
      leather: [14, -18, 18],
      bandage: [22, -9, 12],
      leatherWrap: [16, -16, 19],
      huntingCord: [19, -9, 18],
      rune: [12, 22, 12],
      runeSteel: [15, -32, -22],
    }
    const ids = Object.keys(catalog(true).names)
      .filter((id) => !gear[id] && !id.startsWith('glyph_'))
      .sort()
    if (ids.length !== 87) throw new Error('Review supplies atlas layout')
    start(10, 9, 112)
    for (const [index, id] of ids.entries()) {
      let pose = propPoses[id] || [11, 9, 0],
        accent = '#42576b'
      if (id.startsWith('scroll_') || id === 'parchment') {
        pose = [35, 4, -41, 1.75]
        accent = '#4b416d'
      } else if (id.startsWith('manual') || id === 'masterManual') {
        pose = [25, 30, -12]
        const rank = id === 'masterManual' ? 12 : Number(id.slice(-2))
        const tones = id.startsWith('manualN')
          ? ['#904f38', '#8e3855', '#68458c']
          : ['#327069', '#28698b', '#72418c']
        accent = tones[rank === 25 ? 2 : rank >= 20 ? 1 : 0]
      } else if (
        ['bell', 'ember', 'grain', 'herb', 'lily', 'lotus', 'nettle', 'root', 'rose', 'sunleaf'].includes(id)
      ) {
        pose = [29, 6, -34, 1.65]
        accent = '#23584b'
      }
      await render(id, ...pose)
      tile(Math.floor(index / 10), index % 10, 0, accent)
    }
    return { waffen, ruestung, reliquien, vorrat: encode() }
  })
  for (const [family, atlas] of Object.entries(atlases)) {
    if (process.argv.includes('--supplies') && family !== 'vorrat') continue
    if (!atlas.startsWith('data:image/webp;base64,')) throw new Error('Chromium WebP encoder unavailable')
    const output = new URL('../client/art/' + family + '-3d.webp', import.meta.url)
    await writeFile(output, Buffer.from(atlas.split(',')[1], 'base64'))
  }
} finally {
  await browser.close()
}
