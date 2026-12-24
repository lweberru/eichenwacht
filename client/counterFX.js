import * as T from './vendor/three.module.min.js'
import { applyDetail } from './creatureDetail.js'
import { ground } from './relief.js'
import { batch } from './martialFX.js'
import { preloadFoe, foeWeapon, realisticFoe } from './foes.js'

const { sin, cos, PI } = Math
const clamp = u => Math.max(0, Math.min(1, u))
export const counterColors = {
  flame: 0xff4a16, rock: 0xed843e, charge: 0xff2e12, burrow: 0xcd75ff,
  leap: 0xff6224, volley: 0xffc42c, frost: 0x00bfff, pounce: 0xff2659, roots: 0x8bc72e,
}

// Only a matching, announced landing moves the rendered model. Keep the
// authoritative origin separate so the next stride does not inherit the jump.
export function maneuver(actor, id, windup, zones, u) {
  const move = windup.maneuver
  const charging = move === 'charge'
  if (!charging && move !== 'burrow' && move !== 'leap' && move !== 'pounce') return
  const to = zones?.find(z => z.source === id && z.counter === move && z.until === windup.until)
  if (!to) return
  const p = actor.position
  actor.departureX = p.x
  actor.departureZ = p.z
  const underground = move === 'burrow'
  const t = clamp((u - (underground ? 0.14 : 0.46)) / (underground ? 0.86 : 0.54))
  const height = charging ? 0 : underground ? -7 * Math.min(1, t * 5, (1 - t) * 5) :
    (move === 'pounce' ? 1.65 : 3.2) * 4 * t * (1 - t)
  if (charging) {
    p.x = to.x + sin(to.a) * to.length * t
    p.z = to.z + cos(to.a) * to.length * t
  } else {
    p.x += (to.x - p.x) * t
    p.z += (to.z - p.z) * t
  }
  p.y = ground(p.x, p.z) + height
  actor.shadow.position.y = (0.044 - height) / actor.scale.y
  actor.telegraph.position.y = (0.11 - height) / actor.scale.y
}

// One batch for flying projectiles, rising roots and approach markers.
// Only Grimmfaust uses the two extra animated rigs, never targetable actors.
export function counterFX(scene) {
  const pieces = batch(scene, new T.OctahedronGeometry(0.65), new T.MeshBasicMaterial(), 512)
  const archers = []
  const tip = new T.Vector3()
  let used, bow, loading, retry = 0

  function prepareArchers(now) {
    if (!bow && !loading && now >= retry && typeof window !== 'undefined') {
      loading = true
      Promise.all([preloadFoe('orc'), foeWeapon('bow-ranger')])
        .then(([ready, weapon]) => { if (ready) bow = weapon })
        .catch(() => {}) // The lane and the projectile still work without the model.
        .finally(() => { loading = false; retry = now + 15000 })
    }
  }

  function summon(o, t, now, me) {
    const a = o.a || 0, dx = sin(a), dz = cos(a)
    const archer = bow && used < 2 && (archers[used] ??= realisticFoe('orc', bow))
    if (archer) {
      if (!archer.parent) scene.add(archer)
      used++
      archer.visible = archer.inBattle = archer.earlyVolley = true
      archer.windupKind = 'cleave'
      archer.windup = t
      archer.rotation.y = a
      archer.position.set(o.x, ground(o.x, o.z) - 2.4 * (1 - clamp(t * 6)), o.z)
      archer.role = 'orc'
      applyDetail(archer, Math.hypot(me.x - o.x, me.z - o.z), false)
      archer.animate(now / 1000)
    }
    if (t < 0.88) return
    if (archer) tip.copy(archer.weaponTip())
    else tip.set(o.x, ground(o.x, o.z) + 1.65, o.z)
    const u = (t - 0.88) / 0.12
    const x = o.x + o.length * dx, z = o.z + o.length * dz
    tip.x += (x - tip.x) * u
    tip.z += (z - tip.z) * u
    tip.y += (ground(x, z) + 1 - tip.y) * u + 2.8 * u * (1 - u)
    pieces.segment(tip.x - dx, tip.y, tip.z - dz, tip.x, tip.y, tip.z, 0.063, 0xffc330)
    pieces.segment(tip.x, tip.y, tip.z, tip.x + dx * 0.18, tip.y, tip.z + dz * 0.18, 0.105, 0xfff8d5)
  }

  // A long flat warning plane may cut through a hillside. Continue its
  // edges at ground height where the surface deviates from the origin.
  function edges(o) {
    const lane = o.shape === 'line'
    const range = lane ? o.length : o.r
    const base = ground(o.x, o.z)
    for (let side = -1; side <= 1; side += 2) {
      const a = lane ? o.a : o.a + side * o.arc * 0.5
      const dx = sin(a), dz = cos(a)
      const width = lane ? o.width * side * 0.5 : 0
      const x = o.x + width * dz, z = o.z - width * dx
      let py = ground(x, z)
      for (let i = 0; i < range; i++) {
        const d = Math.min(range, i + 1)
        const ex = x + d * dx, ez = z + d * dz, ey = ground(ex, ez)
        if (Math.abs(py - base) > 0.075 || Math.abs(ey - base) > 0.075)
          pieces.segment(x + i * dx, py + 0.1, z + i * dz, ex, ey + 0.1, ez, 0.13, counterColors[o.counter])
        py = ey
      }
    }
  }

  function draw(o, t, state, now) {
    const { x, z, counter, linger } = o
    if (o.shape === 'line' || o.shape === 'cone') edges(o)
    // The chief's first leap gives the cached body and bow time to load.
    if (counter === 'leap' || counter === 'volley') prepareArchers(now)
    if (counter === 'volley') return summon(o, t, now, state.me)
    if (counter === 'charge') {
      const dx = sin(o.a), dz = cos(o.a)
      for (let d = 2; d < o.length; d += 2) {
        const px = x + d * dx, pz = z + d * dz
        for (let sign = -1; sign <= 1; sign += 2) {
          const ax = px - dx + dz * sign * 0.72, az = pz - dz - dx * sign * 0.72
          pieces.segment(ax, ground(ax, az) + 0.11, az, px, ground(px, pz) + 0.11, pz,
            0.12, d < o.length * t ? 0xffdf85 : 0xff5426)
        }
      }
      return
    }
    if (counter === 'rock' && !linger) {
      const source = state.entities?.find(m => m.id === o.source)
      if (!source) return
      const u = clamp((t - 0.34) / 0.66)
      const px = source.x + (x - source.x) * u, pz = source.z + (z - source.z) * u
      const h = ground(px, pz) + (2.8 + 17 * u) * (1 - u)
      pieces.segment(px, h - 0.65, pz, px + 0.36, h + 0.54, pz, 1.25, 0x624436)
      pieces.segment(px - 0.33, h + 0.38, pz, px + 0.56, h - 0.34, pz, 0.94, 0xa57954)
      return
    }
    const cone = o.shape === 'cone'
    for (let i = 0; i < 10; i++) {
      const a = cone ? o.a + o.arc * (i / 9 - 0.5) : i * PI / 5
      const r = o.r * (cone ? t : (linger ? 0.45 + 0.35 * (i % 2) : 0.9))
      const dx = sin(a), dz = cos(a), px = x + r * dx, pz = z + r * dz
      const h = ground(px, pz) + 0.08
      const pulse = 0.5 + 0.5 * sin(i * 7.6 + now / 91)
      if (counter === 'roots') {
        const reach = (0.32 + 0.85 * t) * (0.87 + 0.13 * sin(i * 5 + t))
        const bx = px - dx * reach, bz = pz - dz * reach
        pieces.segment(px, h, pz, bx, h + reach * 0.67, bz, 0.21, 0x734224)
        pieces.segment(bx, h + reach * 0.58, bz, bx + dx * 0.22, h + reach, bz + dz * 0.22, 0.15, 0xd5ea52)
        pieces.segment(bx, h + reach * 0.66, bz, bx + dz * 0.33, h + reach * 0.84, bz - dx * 0.33, 0.09, 0x7ec443)
      } else if (counter === 'flame' || counter === 'frost') {
        const hot = counter === 'flame'
        pieces.segment(px, h, pz, px + dx * 0.22, h + 0.36 + pulse * 0.67, pz + dz * 0.22,
          0.22 + 0.13 * t, hot ? (i % 2 ? 0xff6a00 : 0xffd139) : (i % 2 ? 0xc3ffff : 0x3bdffc))
      } else {
        const height = 0.15 + pulse * t * 0.68
        pieces.segment(px, h, pz, px + dx * 0.18, h + height, pz + dz * 0.18, 0.21,
          i % 2 ? counterColors[counter] : 0x5f4637)
      }
    }
  }

  return {
    begin() {
      used = 0
      pieces.begin()
    },
    draw,
    end() {
      for (let i = used; i < archers.length; i++) if (archers[i]) archers[i].visible = false
      pieces.end()
    },
  }
}
