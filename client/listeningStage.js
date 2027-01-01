import * as T from './vendor/three.module.min.js'
import { buildInn } from './hirsch/room.js'
import { songBeat } from './innPrograms.js'

// Load a single venue on demand. A late texture load cannot replace a newer venue.
export function createStage(canvas, sound) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true })
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(54, 1.92, .05, 47)
  renderer.setSize(960, 500, false)
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.02
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.type = T.PCFShadowMap
  let room, place, revision = 0, frame, last, song, score, visible = true
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    refresh()
  })
  observer.observe(canvas.parentElement)
  function draw(now) {
    if (!score || !visible || document.hidden) return
    if (!last || now - last >= 40) {
      room.updateRoom(camera.position, now / 1000, false, songBeat(song, score, sound.currentTime), .58)
      renderer.render(scene, camera)
      canvas.hidden = false
      last = now
    }
    if (!sound.paused && !sound.ended) frame = requestAnimationFrame(draw)
  }
  function refresh() {
    cancelAnimationFrame(frame)
    last = 0
    if (score) frame = requestAnimationFrame(draw)
  }
  for (const event of ['playing','pause','seeked']) sound.addEventListener(event, refresh)
  function stop() {
    revision++
    score = undefined
    cancelAnimationFrame(frame)
    canvas.hidden = true
  }
  function release() {
    stop()
    if (room) {
      scene.remove(room)
      room.release()
      room = place = undefined
      renderer.renderLists.dispose()
    }
  }
  async function show(id, timing) {
    stop()
    const station = Math.floor((Number(id) - 1) / 4)
    if (place !== station) {
      release()
      const ticket = revision
      const next = await buildInn(station)
      if (ticket !== revision) { next.release(); return }
      room = next
      place = station
      scene.add(room)
      camera.position.set(5.53 * room.scale.x, 2.13, .91)
      camera.lookAt(5.55 * room.scale.x, 1.48, -3.48)
      renderer.shadowMap.needsUpdate = true
    }
    song = id
    score = timing
    refresh()
  }
  return { show, stop, release }
}
