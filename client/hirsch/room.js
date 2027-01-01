import * as T from '../vendor/three.module.min.js'
import { inns } from '../tavern.js'
import { houses, character } from './houses.js'
import { workshop } from './workshop.js'
import { atmosphere } from './atmosphere.js'
import { hall } from './hall.js'
import { furniture } from './furniture.js'
import { details } from './details.js'
import { company } from './company.js'

// Preview and multiplayer share the same local scene. Only the game offsets
// it into the world and cuts away walls between the camera and the player.
export async function buildInn(station, venue, keepsake = false) {
  const plan = inns[station],
    root = new T.Group(),
    preview = !venue
  root.name = 'inn'
  root.scale.x = plan.sign
  const tools = await workshop(root, plan, houses[station])
  const air = atmosphere(root, tools, preview)
  hall(tools)
  furniture(tools)
  if (keepsake) {
    tools.lantern(-1.42 * plan.sign, 2.25, 8.86, 5)
    for (const s of [-1, 1])
      tools.part(
        'loop',
        'metal',
        s === 1 ? 0x33b8ae : 0xc79532,
        -1.42 * plan.sign,
        2.25 + s * 0.14,
        8.65,
        0.092,
        0.092,
        0.092
      )
  }
  const fire = details(root, tools)
  const local = character(root, tools)
  tools.finish()
  const actors = new T.Group()
  root.add(actors)
  const [perform] = await Promise.all([company(actors, tools.footfalls, plan, venue), air.ready])
  root.patrons = actors.patrons
  const cutaways = []
  root.traverse((n) => {
    if (n.userData.zone) cutaways.push(n)
  })
  const eye = new T.Vector3()
  const player = new T.Vector3()
  let previous,
    claps = 0,
    lastTrack
  root.updateRoom = (camera, t, low, beat, day = 1, applause = 0, visitor) => {
    eye.set((camera.x - root.position.x) * plan.sign, camera.y, camera.z)
    const show = [
      true,
      eye.z > -9.55,
      eye.x > -12.55,
      eye.z < 9.55,
      eye.x < 12.55,
      eye.y < 4.4 && Math.abs(eye.x) < 12.9 && Math.abs(eye.z) < 9.91,
    ]
    for (const n of cutaways) n.visible = show[n.userData.zone]
    const dt = Math.max(0, Math.min(0.12, t - (previous ?? t)))
    previous = t
    air.tick(t, day, low)
    fire(t)
    local(t)
    if (visitor) {
      player.set((visitor.x - root.position.x) * plan.sign, 0, visitor.z)
      tools.sightline(eye, player)
    }
    const track = beat?.song || beat?.track
    if (track) {
      if (lastTrack && lastTrack !== track) claps = t + 2.45
      lastTrack = track
    }
    perform(t, beat, Math.max(applause, (claps - t) / 2.45, 0), eye, dt, visitor ? player : eye)
  }
  root.release = () => {
    // Instruments and the actors' body maps are shared with the overworld.
    actors.removeFromParent()
    actors.traverse((n) => {
      n.skeleton?.dispose()
      if (n.isSkinnedMesh || n.userData.disposable) n.material.dispose()
      if (n.userData.disposable) n.geometry.dispose()
    })
    const owned = new Set([tools.illum, tools.contacts])
    root.traverse((n) => {
      if (n.isInstancedMesh || n.isLight) n.dispose()
      if (!n.isSprite) owned.add(n.geometry)
      if (n.material) {
        owned.add(n.material)
        owned.add(n.material.map)
        owned.add(n.material.envMap)
      }
    })
    for (const item of owned) item?.dispose()
  }
  return root
}
