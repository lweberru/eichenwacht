import * as T from './client/vendor/three.module.min.js'
import { animal, model } from './client/models.js'
import { preloadAvatar, realisticHero } from './client/realisticHero.js'
import { preloadFoe } from './client/foes.js'
import { auraTexture } from './client/sorcery.js'

const button = document.querySelector('button'), status = document.querySelector('span')
const low = new URLSearchParams(location.search).get('quality') === 'low'
const baseline = location.pathname === '/basis/'
const frame = () => new Promise(resolve => requestAnimationFrame(() => resolve(performance.now())))
const rate = x => Math.round(x * 100) / 100
const p95 = values => values.length ? rate(values.sort((a, b) => a - b)[Math.ceil(values.length * 0.95) - 1]) : null

async function setup() {
  const { martialFX } = baseline ? {} : await import('./client/martialFX.js')
  const renderer = new T.WebGLRenderer({ antialias: !low, powerPreference: 'high-performance' })
  renderer.setPixelRatio(low ? Math.min(1, 1024 / innerWidth) : Math.min(devicePixelRatio, 2))
  renderer.setSize(innerWidth, innerHeight)
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.09
  document.body.append(renderer.domElement)
  const gl = renderer.getContext()
  const debug = gl.getExtension('WEBGL_debug_renderer_info')
  const timer = gl.getExtension('EXT_disjoint_timer_query_webgl2')
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(54, innerWidth / innerHeight, 0.1, 100)
  scene.background = new T.Color(0xcedfe8)
  const sun = new T.DirectionalLight(0xffefd7, 2.2)
  sun.position.set(6, 12, 4)
  scene.add(sun, new T.HemisphereLight(0xcaedff, 0xf3d9b8, 1.6))
  const floor = new T.Mesh(new T.PlaneGeometry(80, 80), new T.MeshStandardMaterial({ color: 0xc3d1db }))
  floor.rotation.x = -Math.PI / 2
  // The relief module guarantees a flat plot outside the playable map.
  floor.position.x = 700
  scene.add(floor)
  camera.position.set(701, 8, 14)
  camera.lookAt(700, 1, 0)
  await Promise.all([preloadFoe('orc'), preloadFoe('orcChief'),
    preloadAvatar('hero', {}, 'archery'), preloadAvatar('hero', {}, 'blade')])
  const actors = new Map()
  for (let i = 0; i < 10; i++) {
    const m = i < 5 ? realisticHero('hero', i % 3, i % 2 ? 'archery' : 'blade') : animal(i === 9 ? 'orcChief' : 'orc')
    if (!m || (i >= 5 && !m.isRealisticFoe)) throw Error('Figurenmodell fehlt')
    m.position.set(700 + (i % 5 - 2) * 2.8, 0, i < 5 ? 2 : -2)
    m.rotation.y = i < 5 ? Math.PI : 0
    m.markHeight = 2.5
    actors.set(i + 1, m)
    scene.add(m)
    const type = i < 5 ? 'tree' : 'rock'
    const prop = model({ id: 'q' + i, type, s: 1, a: 0, x: i * 4, z: -45 })
    prop.position.set(700 + (i % 5 - 2) * 4.5, 0, i < 5 ? -9 : -5)
    scene.add(prop)
  }
  const firstBatch = scene.children.length
  const paint = martialFX?.(scene, actors, auraTexture(), camera)
  const a = (id, from, to = from, data = {}) => ({ id, from, to, at: 0, until: 1000, active: true, ...data })
  const pilot = [a('N03', 1, 6, { active: false }), a('F12', 2, 7, { active: false })]
  const mixed = [
    a('N06', 1, 6, { step: 2 }), a('N18', 3), a('N17', 5, 10, { active: false }),
    a('N24', 3, 3, { x: 700, z: 2 }), a('N25', 1),
    a('F04', 2, 2, { x: 696, z: -2, armed: true }), a('F17', 4, 4, { x: 703, z: -2 }),
    a('F22', 4, 4, { x: 700, z: -2 }), a('F24', 2, 2, { x: 697, z: -1 }), a('F25', 4),
  ]
  function draw(actions, phase) {
    for (const m of actors.values()) m.animate(phase, 0, Math.sin(Math.PI * phase) * 0.4, 0, 0, 0)
    paint?.(actions, phase * 1000)
    renderer.render(scene, camera)
    return renderer.info.render
  }
  // The nocked arrows themselves toggle mesh visibility as attack poses
  // change. Subtract the matching animation frame, not the resting pose.
  const reference = []
  async function measure(label, actions, count, cleanCalls) {
    const gaps = [], cpu = [], gpu = [], pending = []
    let maxCalls = 0, maxTriangles = 0, extraCalls = 0, extraTriangles = 0
    status.textContent = label
    // Warm up shader compilation and buffer allocation outside the sample.
    for (let i = 0; i < 8; i++) {
      await frame()
      draw(actions, i / 8)
    }
    function collect() {
      if (!timer) return
      const invalid = gl.getParameter(timer.GPU_DISJOINT_EXT)
      while (pending.length && (invalid || gl.getQueryParameter(pending[0], gl.QUERY_RESULT_AVAILABLE))) {
        const query = pending.shift()
        if (!invalid) gpu.push(gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6)
        gl.deleteQuery(query)
      }
    }
    let previous = await frame()
    for (let i = 0; i < count; i++) {
      if (document.hidden || gl.isContextLost()) throw Error('Probe abgebrochen. Tab sichtbar lassen.')
      const query = timer && gl.createQuery()
      if (query) gl.beginQuery(timer.TIME_ELAPSED_EXT, query)
      const before = performance.now()
      const info = draw(actions, i / count)
      cpu.push(performance.now() - before)
      if (query) {
        gl.endQuery(timer.TIME_ELAPSED_EXT)
        pending.push(query)
        collect()
      }
      if (!actions.length) reference[i] = { calls: info.calls, triangles: info.triangles }
      extraCalls = Math.max(extraCalls, info.calls - reference[i].calls)
      extraTriangles = Math.max(extraTriangles, info.triangles - reference[i].triangles)
      maxCalls = Math.max(maxCalls, info.calls)
      maxTriangles = Math.max(maxTriangles, info.triangles)
      const now = await frame()
      gaps.push(now - previous)
      previous = now
    }
    for (let i = 0; i < 6 && pending.length; i++) { await frame(); collect() }
    for (const query of pending) gl.deleteQuery(query)
    const calls = draw([], 0).calls
    if (calls !== cleanCalls || scene.children.slice(firstBatch).some(m => m.visible))
      throw Error('Restgeometrie nach Abbruch · ' + label)
    return { label, count, fps: rate(count * 1000 / gaps.reduce((a, b) => a + b)),
      frameP95: p95(gaps), over100: gaps.filter(n => n > 100).length,
      drawP95: p95(cpu), gpuP95: p95(gpu), gpuSamples: gpu.length,
      maxCalls, extraCalls, maxTriangles, extraTriangles, cancelCalls: calls - cleanCalls }
  }
  const clean = draw([], 0).calls
  window.run = async (count = 240) => {
    button.disabled = true
    document.querySelector('textarea')?.remove()
    const samples = []
    const scenarios = baseline ? [['Grundszene', []]] : [
      ['Grundszene', []], ['N03 + F12', pilot], ['Zehn Effekte', mixed],
    ]
    for (const [label, actions] of scenarios) samples.push(await measure(label, actions, count, clean))
    const result = { quality: low ? 'Sparsam' : 'Hoch', width: gl.drawingBufferWidth, height: gl.drawingBufferHeight,
      renderer: debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL), browser: navigator.userAgent, samples }
    const report = document.createElement('textarea')
    report.readOnly = true
    report.value = JSON.stringify(result, null, 2)
    button.parentNode.append(report)
    status.textContent = 'Messung fertig'
    button.disabled = false
    return result
  }
  button.disabled = false
  button.onclick = () => window.run().catch(fail)
  status.textContent = low ? 'Sparsam' : 'Hoch'
}

function fail(error) {
  status.textContent = window.failure = error.message
}
setup().catch(fail)
