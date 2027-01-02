import * as T from './vendor/three.module.min.js'
import { firstPerson } from './firstPerson.js'
import { preloadAvatar, realisticHero } from './realisticHero.js'
import { hero, animal } from './models.js'
import { preloadFoe, realisticFoe } from './foes.js'
import { preloadBeast, realisticBeast } from './beasts.js'
import { martialFX } from './martialFX.js'
import { cadence } from './locomotion.js'
import { auraTexture, sorcery } from './sorcery.js'
import { prayerRadius } from './arcana.js'
import { yard } from './practiceYard.js'

export function practiceScene(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(1.75, devicePixelRatio))
  renderer.toneMapping = T.ACESFilmicToneMapping
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(36, 1, 0.04, 100)
  const backdrop = yard(scene)
  const actors = new Map(),
    glow = auraTexture()
  const magic = sorcery(scene, glow, id => actors.get(id)?.position, actors)
  const martial = martialFX(scene, actors, glow, camera)
  const shadows = [0, 1].map(() => {
    const shadow = new T.Mesh(
      new T.PlaneGeometry(2.8, 1.8),
      new T.MeshBasicMaterial({ map: glow, transparent: true, color: 0x100b09, opacity: 0.93, depthWrite: false }),
    )
    shadow.rotation.x = -Math.PI / 2
    scene.add(shadow)
    return shadow
  })
  let zoom = false,
    demo,
    hands,
    yaw = -1.84,
    drag,
    eyes,
    dirty = true,
    previous = -1
  const keys = new Map()
  // Asynchronous model loads may complete after a new tab has been selected.
  function show(id, weapon, creature) {
    const shield = id === 'hero' && demo.path === 'guard'
    const key = creature || (shield ? 'guard' : weapon)
    if (keys.get(id) === key) return
    keys.set(id, key)
    const kit = {
      weapon,
      shieldTier: shield ? 2 : undefined,
      outfit: 2,
      weaponTier: 2,
      armorTier: weapon === 'magic' ? undefined : 2,
      accessories: 'cloak',
      look: { race: 0, gender: +(weapon === 'magic'), cut: 3, hair: 0, skin: 1 },
    }
    const replace = next => {
      const old = actors.get(id)
      if (old) {
        scene.remove(old)
        old.disposeFoe?.()
        old.disposeAvatar?.()
        old.traverse(part => part.skeleton?.dispose())
      }
      actors.set(id, next)
      scene.add(next)
      next.kit = kit
      next.rotation.y = id === 'hero' ? 0 : Math.PI
      dirty = true
    }
    const fallback = creature ? animal(creature) : hero('armor', 2, weapon, '', kit)
    replace(fallback)
    const wolf = creature === 'wolf'
    const ready = creature
      ? wolf
        ? preloadBeast(creature)
        : preloadFoe(creature)
      : preloadAvatar('hero', kit, weapon)
    Promise.resolve(ready).then(() => {
      if (actors.get(id) !== fallback) return
      const next = creature
        ? wolf
          ? realisticBeast(creature)
          : realisticFoe(creature)
        : realisticHero('hero', 2, weapon, '', kit)
      if (next) replace(next)
    })
  }
  canvas.onpointerdown = e => {
    if (eyes) return
    drag = e.clientX
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = e => {
    if (drag == null) return
    yaw -= (e.clientX - drag) * 0.014
    drag = e.clientX
    dirty = true
  }
  canvas.onlostpointercapture = () => {
    drag = undefined
  }
  new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    dirty = true
  }).observe(canvas)
  function select(d) {
    demo = d
    show('hero', d.weapon, d.gait?.type)
    if (d.enemy || d.ally) show('other', 'blade', d.enemy ? 'orc' : null)
    if (d.gait) d.ms = (2000 * Math.PI) / cadence(d.gait.speed, actors.get('hero').scale.y)
    dirty = true
  }
  function frame(time, first) {
    if (!dirty && previous === time && eyes === first) return
    dirty = false
    previous = time
    eyes = first
    const {
      id,
      p,
      art,
      spell,
      weapon,
      field,
      enemy,
      ally,
      gait,
      release,
      last,
      impact,
      ms,
      stun,
      frost,
      fx,
      distance,
    } = demo
    const actor = actors.get('hero'),
      target = actors.get('other')
    const t = time / 1000,
      age = time - release
    const trap = demo.trap
    const contact = impact
    const step = art?.interval ? Math.floor(Math.max(0, Math.min(time, last) - release) / art.interval) : 0
    const start = release + step * (art?.interval || 0)
    const since = time - start
    const hit = time - contact - step * (art?.interval || 0)
    const stunned = hit >= 0 && hit < stun
    const inField = field && age >= 0 && age < demo.duration && (id !== 'trap' || hit < 690)
    const preparing = age < 0
    const projectile = demo.projectile
    const progress = T.MathUtils.clamp((time - (art?.windup || 0)) / (art?.travel || 1), 0, 1)
    actor.position.z =
      id === 'F04'
        ? -1.6 * T.MathUtils.clamp(age / 1000, 0, 1)
        : art?.travel
          ? progress * (id === 'F09' ? -1.5 : distance - 1.45)
          : 0
    actor.firstPerson = eyes
    actor.visible = !eyes
    actor.preparing = preparing && art ? id : undefined
    actor.charge = preparing ? time / release : 0
    actor.stance = art?.target === 'self' && !preparing ? id : undefined
    const offset = trap ? T.MathUtils.clamp(1 - age / 1800, 0, 1) * 3 : 0
    const z = distance + offset
    const other = { id: 'other', type: ally ? 'player' : 'monster', x: 0, z }
    if (target) {
      target.visible = !!(ally || enemy)
      target.position.z = z
      target.hurt = enemy && hit >= 0 && hit < 330 ? 1 - hit / 330 : 0
      target.exposed = stunned
      if (stunned && id === 'ice') other.iceLockUntil = contact + stun
      target.inBattle = enemy
      target.animate(t, offset ? Math.sin(t * 7) : 0, 0)
      if (frost && hit >= 0) other.frostUntil = inField ? time + frost : contact + frost
    }
    const viewers = [{ ...p, z: actor.position.z }]
    if (ally || enemy) viewers.push(other)
    const until = id === 'trap' && hit >= 0 ? contact + 690 : release + demo.duration
    if (age >= 0) {
      if (id === 'spring') viewers[0].prayerUntil = until
      if (id === 'lifeflow') other.lifeflowUntil = until
      if (id === 'ward') other.ward = until
      if (id === 'veil') viewers[0].ward = until
      if (id === 'aegis') for (const q of viewers) q.aegis = until
    }
    shadows[0].position.z = actor.position.z
    shadows[1].visible = !!(ally || enemy)
    shadows[1].position.z = z
    const radius =
      id === 'spring' ? prayerRadius : field?.r || spell?.radius || demo.skill?.area?.radius || demo.radius || 0
    const focus = id === 'spring' ? 0 : (distance + (trap ? 3 : 0)) * 0.5
    camera.fov = eyes ? 65 : 36
    camera.updateProjectionMatrix()
    if (eyes) {
      hands ??= firstPerson(glow)
      camera.position.set(0, 1.97, actor.position.z - 0.08)
      camera.lookAt(0, 1.41, actor.position.z + 3)
    } else {
      const reach = Math.max(2.8, distance + (trap ? 3 : 0) + 2.55, radius * 2.15)
      const length = zoom ? 5.2 : Math.max(5.5, (reach * 1.6) / camera.aspect, reach * 1.16)
      const rise = radius > 3 && !zoom ? 0.6 : 0.29
      camera.position.set(
        length * Math.sin(yaw),
        1.2 + length * rise,
        (zoom ? actor.position.z : focus) + length * Math.cos(yaw),
      )
      camera.lookAt(0, radius > 3 && !zoom ? 0.55 : 1.24, zoom ? actor.position.z : focus)
    }
    backdrop(yaw, !eyes && !zoom && (radius >= 6.5 || camera.position.y > 10))
    const fields = inField
      ? [
          {
            ...field,
            key: id,
            x: 0,
            z: distance,
            a: 0,
            start: release,
            until,
            blast: trap && hit >= 0 ? contact : undefined,
          },
        ]
      : []
    const portal = id === 'portal' && age >= 0 ? { anchor: { x: 0, z: 0, facing: 0 }, until } : undefined
    const event = {
      id,
      from: 'hero',
      to: art?.target === 'self' ? 'hero' : 'other',
      x: 0,
      z: distance,
      at: preparing ? 0 : trap && hit >= 0 ? contact : start,
      until: preparing ? release : ms,
      active: !preparing,
      armed: trap && hit < 0,
      radius: demo.radius,
      step: step + 1,
      stun: stunned,
    }
    const motion = { ...demo.motion, step: step + 1, began: start / 1000 }
    let pose = motion
    if (!motion.ms && art) pose = { ...motion, ms: 540, began: motion.began - 0.58 * 0.54 }
    if (preparing || !projectile || gait) pose = null
    if (preparing && art?.group === 'ranged' && projectile)
      pose = {
        weapon,
        slot: -1,
        ms: 1000,
        aiming: true,
        began: t - 0.57 * Math.min(1, time / Math.min(art.windup, 580)),
      }
    const phase = gait ? (2 * Math.PI * time) / ms : 0,
      walk = gait ? Math.min(1, gait.speed / 3.6) : 0
    if (gait) actor.travel = gait.speed / cadence(gait.speed, actor.scale.y)
    function animate(s) {
      actor.motion = pose
      actor.animate(s, Math.sin(phase) * walk, 0, 0, 0, walk, phase)
      if (eyes) hands.pose(actor.kit, s, camera.aspect, pose, walk, phase)
    }
    // Reconstruct from the playhead, including after a backward seek. Only
    // resample the moving tip for the short weapon trail, never a whole field.
    magic.clear()
    if (!gait && projectile && since >= 0 && since < 2050) {
      animate(start / 1000)
      magic.cast(
        {
          id: 'hero',
          fx,
          x: 0,
          z: distance,
          to: enemy || ally ? 'other' : 'hero',
          value: 1,
          flight: demo.flight,
          motion: spell ? undefined : motion,
        },
        actor,
        start / 1000,
      )
      if (!spell && since < pose.ms)
        for (let i = 8; i > 0; i--) {
          const s = t - i * 0.012
          if (s < start / 1000) continue
          animate(s)
          magic.paint(s, false, [], time, p)
        }
    }
    animate(t)
    martial(art ? [event] : [], time)
    magic.paint(t, false, fields, time, p, viewers, eyes ? 'hero' : undefined, portal)
    renderer.render(scene, camera)
    if (eyes) hands.render(renderer)
  }
  return {
    select,
    frame,
    close(on) {
      zoom = on
      dirty = true
    },
  }
}
