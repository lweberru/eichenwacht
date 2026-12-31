// Offline contact sheets and repeatable GPU resource counts. Run from the
// checkout being measured. No account, server or external assets required.
import { writeFileSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import assert from 'node:assert/strict'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
const name = process.argv[2] || 'bench'
assert.ok(['front', 'back', 'bow', 'sprint', 'bench', 'runes', 'mounted', 'portraits'].includes(name))
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
try {
  const p = await browser.newPage()
  const errors = []
  p.on('pageerror', (err) => errors.push(err.message))
  p.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  await p.route('**/*', (route) => {
    const { origin, pathname } = new URL(route.request().url())
    if (origin !== 'http://localhost') return route.abort()
    if (pathname === '/')
      return route.fulfill({ contentType: 'text/html', body: '<!doctype html><canvas></canvas>' })
    const path = resolve('client', '.' + pathname)
    if (!path.startsWith(resolve('client') + sep)) return route.abort()
    return route.fulfill({ path })
  })
  await p.goto('http://localhost/')
  const result = await p.evaluate(async (name) => {
    const T = await import('/vendor/three.module.min.js')
    const { preloadAvatar, realisticHero } = await import('/realisticHero.js')
    if (name === 'portraits') {
      document.body.innerHTML = '<div id="small"></div><div id="main"><div data-hero-name></div><div class="kit-model"></div></div>'
      const small = document.querySelector('#small'), main = document.querySelector('#main')
      let gl
      const get = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function(type, ...args) {
        const ctx = get.call(this, type, ...args)
        if (type === 'webgl2') gl = ctx
        return ctx
      }
      const { portrait } = await import('/wardrobe.js')
      const { showFigure } = await import('/character.js')
      const actor = { name: 'Test', look: { race: 1, gender: 1, hair: 4 }, color: 0, outfit: 3, weapon: 'magic', bag: {} }
      const view = { angle: -0.42 }
      await preloadAvatar('female', actor, actor.weapon)
      const show = () => {
        portrait(small, actor)
        showFigure(main, actor, view)
      }
      const visible = () => {
        const frames = [...document.querySelectorAll('canvas')]
        if (frames.length !== 2) throw Error('Missing frame')
        for (const canvas of frames) {
          const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height)
          if (!data.some((v, i) => i % 4 === 3 && v > 32)) throw Error('Empty frame')
        }
      }
      const event = type => new Promise(resolve => gl.canvas.addEventListener(type, () => resolve(), { once: true }))
      show()
      visible()
      const original = small.firstChild
      const ext = gl.getExtension('WEBGL_lose_context')
      const lost = event('webglcontextlost')
      ext.loseContext()
      await lost
      actor.color++
      view.angle += 1
      show()
      visible()
      if (small.firstChild !== original) throw Error('Replaced a valid portrait while GL was unavailable')
      // Reopen the sheet during context loss, with no previous cached pose.
      main.querySelector('.kit-model').replaceWith(main.querySelector('.kit-model').cloneNode(false))
      showFigure(main, actor, { angle: 0 })
      const restored = event('webglcontextrestored')
      await new Promise(resolve => setTimeout(resolve, 120))
      ext.restoreContext()
      await restored
      visible()
      const recovered = small.firstChild
      if (recovered === original) throw Error('Stale portrait')
      const copy = CanvasRenderingContext2D.prototype.drawImage
      CanvasRenderingContext2D.prototype.drawImage = () => {}
      actor.color++
      portrait(small, actor)
      if (small.firstChild !== recovered) throw Error('Cached a blank frame')
      await new Promise(resolve => setTimeout(resolve, 500))
      CanvasRenderingContext2D.prototype.drawImage = copy
      if (small.firstChild === recovered) throw Error('No retry after blank copy')
      visible()
      return { restored: true, retry: true }
    }
    const mounted = name === 'mounted'
    if (mounted) {
      const { preloadBeast } = await import('/beasts.js')
      if (!(await preloadBeast('pinto'))) throw Error('Mount not loaded')
    }
    const bench = name === 'bench'
    const scene = new T.Scene(),
      camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 20)
    const light = new T.DirectionalLight(0xffefd2, 2.4)
    light.position.set(1, 3, 3)
    scene.add(light, new T.HemisphereLight(0xfff6de, 0xd3bcc5, 1.9))
    const renderer = new T.WebGLRenderer({
      canvas: document.querySelector('canvas'),
      antialias: !bench,
      preserveDrawingBuffer: true,
    })
    renderer.setClearColor(0x152536)
    const W = 224,
      H = 334
    renderer.setSize(bench ? 720 : W * 8, bench ? 360 : H * 3)
    const heroes = []
    const make = async (i) => {
      const race = (i >> 1) & 3,
        gender = i & 1,
        role = i >> 3
      const kit = {
        look: { race, gender },
        ...(mounted ? { mount: 'pinto', realisticMount: true } : {}),
        poseWeapon: role === 2 ? 'magic' : 'blade',
        weapon: name === 'bow' ? 'archery' : role === 2 ? 'magic' : 'blade',
        ...(!role ? { armorTier: 4, shieldTier: 4 } : {}),
        weaponTier: 4,
        accessories: 'helm4,bracers4,boots4,amulet4,cloak4,ring4,legs4,shoulders4,gorget4',
        ...(name === 'runes'
          ? {
              weaponRune: 'glyph_blood_4',
              armorRune: role ? null : 'glyph_guardian_4',
              bracersRune: 'glyph_precision_4',
              bootsRune: 'glyph_wind_4',
              amuletRune: 'glyph_healing_4',
            }
          : {}),
      }
      await preloadAvatar(gender ? 'female' : 'male', kit, kit.weapon)
      const hero = realisticHero('armor', 0, kit.weapon, '', kit)
      hero.animate(0.7, 0, 0)
      hero.runeEffect?.show(0.5)
      return hero
    }
    if (!bench) {
      camera.position.set(0, mounted ? 1.6 : 1.32, 5)
      camera.top = mounted ? 1.92 : 1.43
      camera.bottom = -camera.top
      camera.right = (camera.top * W) / H
      camera.left = -camera.right
      camera.updateProjectionMatrix()
      renderer.setScissorTest(true)
      for (let i = 0; i < 24; i++) {
        const h = await make(i)
        scene.add(h)
        if (name === 'bow') {
          h.motion = { weapon: 'archery', slot: 0, ms: 1000, began: 0 }
          h.animate(0.58, 0, 0)
        }
        h.rotation.y = name === 'back' ? Math.PI : name === 'bow' ? -0.8 : -0.15
        if (mounted) h.rotation.y = Math.PI - 0.53
        if (mounted || name === 'sprint') h.animate(0.8, 1, 0.4, 0, 0, 1, 1.3, 1, 0, false, 1)
        renderer.setViewport((i % 8) * W, (2 - (i >> 3)) * H, W, H)
        renderer.setScissor((i % 8) * W, (2 - (i >> 3)) * H, W, H)
        renderer.render(scene, camera)
        scene.remove(h)
      }
      return renderer.domElement.toDataURL()
    }
    camera.position.set(0, 1.35, 6)
    camera.top = 2.98
    camera.bottom = -2.98
    camera.right = 5.96
    camera.left = -5.96
    camera.updateProjectionMatrix()
    for (let i = 0; i < 10; i++) {
      const h = await make(i)
      h.position.set(((i % 5) - 2) * 2.18, i < 5 ? -2.76 : 0.17, 0)
      scene.add(h)
      heroes.push(h)
    }
    const gl = renderer.getContext(),
      pixel = new Uint8Array(4)
    function frame(i) {
      const t0 = performance.now()
      heroes.forEach((h, j) => h.animate(i * 0.03, 1, 0.1, 0, 0, 1, j + i * 0.19, 1, 0, false, 1))
      renderer.render(scene, camera)
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
      return performance.now() - t0
    }
    const runs = []
    for (let i = 0; i < 5; i++) frame(i)
    for (let r = 0; r < 3; r++) {
      const times = []
      for (let i = 0; i < 100; i++) times.push(frame(i))
      times.sort((a, b) => a - b)
      runs.push({ median: times[49], p95: times[94], p99: times[98] })
    }
    const stats = () => ({
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      ...renderer.info.memory,
      programs: renderer.info.programs.length,
    })
    const out = { initial: stats(), runs, swaps: [] }
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 20; i++) {
        const slot = i % 10,
          old = heroes[slot]
        scene.remove(old)
        old.disposeAvatar?.()
        old.traverse((p) => p.skeleton?.dispose())
        const h = await make(slot)
        h.position.copy(old.position)
        heroes[slot] = h
        scene.add(h)
        frame(i)
      }
      out.swaps.push(stats())
    }
    return out
  }, name)
  assert.deepEqual(errors, [])
  if (typeof result === 'string')
    writeFileSync(process.argv[3] || 'avatar-' + name + '.png', Buffer.from(result.split(',')[1], 'base64'))
  else console.log(JSON.stringify(result))
} finally {
  await browser.close()
}
