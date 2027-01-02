import { clearShot } from '../client/cover.js'
import { available } from './practice.js'
import { reveal } from './karma.js'
import { perform } from './performance.js'
import { petStats, roster } from '../client/companions.js'
import { arrival, trailStart } from './herds.js'
import { mounts, trackable } from '../client/mounts.js'
import { species, sight, depthAt } from '../client/depths.js'
import { dist, localObjects, safe } from '../client/world.js'
import { rank, maxima, train, decimal, skillValue, weapons } from '../client/progression.js'
import { canHide, combatTime } from '../client/survival.js'
import { meditation, meditationGain, musicRecovery } from '../client/vitals.js'
import { remaining, taunt } from '../client/combat.js'
import { recharge } from './combat.js'
import { samePlane } from './instances.js'
import { taunted } from './pursuit.js'
const sleightTricks = [
  [
    'Du lässt eine Münze über deine Fingerknöchel wandern – sie kippt fast, doch deine Hand wird sicherer.',
    'Du übst das blitzschnelle Verschwindenlassen einer Münze im Ärmel.',
    'Du tauschst unauffällig zwei Kiesel zwischen den Händen – das richtige Timing kommt langsam.',
  ],
  [
    'Flinke Finger: Die Münze verschwindet spurlos zwischen Daumen und Zeigefinger und taucht hinter deinem Ohr auf.',
    'Du lässt einen kleinen Beutel im Handumdrehen von einer Hand in die andere gleiten.',
    'Ein geschmeidiger Taschenspielertrick – kaum ein Auge hätte dieser Bewegung folgen können.',
  ],
  [
    'Meisterhafte Fingerfertigkeit: Die Münze tanzt lautlos über alle Finger und verschwindet im Nichts.',
    'Makelloser Taschenspielertrick – wie aus dem Nichts ziehst du die verborgene Münze wieder aus der Luft.',
    'Deine Hände sind schneller als jeder Blick – reine Gauklerkunst.',
  ],
]
function direction(p, q) {
  const oct = Math.round((Math.atan2(q.x - p.x, p.z - q.z) * 4) / Math.PI)
  return Math.round(dist(p, q)) + ' m ' + ['N', 'NO', 'O', 'SO', 'S', 'SW', 'W', 'NW'][(oct + 8) % 8]
}
function challenge(game, s, nearby, err) {
  const { p } = s, now = game.now
  if (game.arena || safe(p) || p.room || p.trip) return err('Verspotten ist nur außerhalb von Schutzzonen gegen Monster möglich.')
  if (weapons[p.weapon]?.group !== 'melee') return err('Wechsle für Verspotten in den Nahkampf.')
  const wait = remaining(p, taunt.key, now)
  if (wait) return err('Verspotten ist in ' + Math.ceil(wait) + ' s wieder bereit.')
  if (p.sp < taunt.cost) return err(taunt.cost + ' Ausdauer benötigt.')
  const targets = nearby.filter((m) =>
    species[m.type]?.dmg && !m.homeward?.locked && dist(p, m) <= taunt.radius && clearShot(game, p, m) &&
    !safe(m) && !(m.peace > now) && !(m.tauntReady > now) &&
    game.hunts.canHit(p, m) && (!m.eventId || game.events.inRange(m, p))
  ).slice(0, taunt.limit)
  if (!targets.length) return err('Kein verspottbarer Gegner im Umkreis von ' + taunt.radius + ' m.')
  p.sp -= taunt.cost
  p.hidden = 0
  reveal(game, p)
  game.engage(p)
  recharge(p, taunt.key, now, taunt.cooldown)
  for (const m of targets) {
    const seconds = m.elite || species[m.type].dungeonBoss ? taunt.eliteSeconds : taunt.seconds
    delete m.anger
    m.chase = m.homeward = null
    m.target = p.id
    m.a = Math.atan2(p.x - m.x, p.z - m.z)
    m.retaliation = { id: p.id, until: now + seconds * 1000, taunt: true }
    m.focusUntil = m.retaliation.until
    m.tauntReady = now + taunt.immunity * 1000
  }
  train(p, { key:'tactics', points:4 })
  game.event(p, 'taunt', p, undefined, { activity: 'tactics' })
  game.note(p, 'Verspotten · ' + targets.length + ' Gegner auf dich gezogen.')
  s.next = now + 650
}
export function ability(game, s, k, pay, wanted) {
  if (k === 'meditate') k = 'meditation'
  const p = s.p,
    max = maxima(p),
    now = game.now
  const err = (msg) => game.note(p, msg, 'bad')
  if (k === 'meditation') {
    const wait = remaining(p, meditation.key, now)
    if (wait) return err('Meditation · ' + Math.ceil(wait) + ' s')
    if (p.mp >= max.mp) return err('Mana ist bereits voll.')
  }
  const playing = ['music', 'peace', 'discord'].includes(k)
  const instrument =
    p.bag[p.instrument] && ['flute', 'lute'].includes(p.instrument) ? p.instrument : 'voice'
  const radius = instrument === 'flute' ? 13 : 9
  if (playing && p.songUntil > now) return err('Deine Melodie klingt noch nach.')
  const nearby = game.mobs
    .filter((o) => o.hp > 0 && samePlane(p, o) && dist(p, o) < 30 + rank(p, 'track'))
    .sort((a, b) => dist(p, a) - dist(p, b))
  if (k === 'tactics') return challenge(game, s, nearby, err)
  if (!['meditation', 'vet', 'track', 'map', 'hide', 'music', 'peace', 'discord', 'steal'].includes(k)) return
  if (k === 'hide' && !canHide(p, now)) {
    if (p.invisibleUntil > now || p.hideBlockedUntil > now) return err('Nach der Aufdeckung 8 s warten.')
    return err('Verbergen nur unentdeckt und 6 s nach dem letzten Treffer. Im Ort nur zu Fuß mit negativem Karma.')
  }
  const bonus = rank(p, k)
  let lesson = k
  p.hidden = 0
  if (k === 'meditation') {
    if (max.mp - p.mp < 10) lesson = { key:k, points:1 }
    const record = s.demonstrate?.(s,'meditation')
    p.mp = Math.min(max.mp, p.mp + meditationGain(p, max))
    recharge(p, meditation.key, now, meditation.cooldown)
    record?.()
  } else if (k === 'vet') {
    if (!p.pets.length || p.stabled) return err('Rufe zuerst ein Tier unter Heim & Tiere.')
    const data = roster(p)[0]
    if (data.until > now) return err('Dein Begleiter ist noch satt.')
    if (!pay(p, { fish: 1 })) return err('Eine Forelle benötigt.')
    lesson = { key:k, points:12 }
    data.until = now + 60000
    const xp = Math.min(1000 - data.xp, 6 + Math.floor(bonus / 10))
    data.xp += xp
    const stats = petStats(p)
    game.note(
      p,
      species[data.type].name +
        ' · +' +
        xp +
        ' EP · Stufe ' +
        stats.level +
        ' · dauerhaft +' +
        stats.bond +
        ' Schaden · 1 Minute satt',
    )
  } else if (k === 'track') {
    const aimed = typeof wanted === 'string' && wanted !== ''
    if (aimed && (!Object.hasOwn(trackable,wanted) || game.arena || depthAt(p) || p.room || p.trip)) return
    if (aimed && bonus < trackable[wanted].track)
      return err('Fährtenlesen · ' + bonus + '/' + trackable[wanted].track)
    const wild = game.mobs.filter(o => o.hp>0 && trackable[o.type] && samePlane(p,o) &&
      (aimed ? o.type===wanted : bonus>=trackable[o.type].track && mounts[o.type] && !p.steeds.includes(o.type)) &&
      dist(p,o)<50+bonus*1.5).sort((a,b) => dist(p,a)-dist(p,b))[0]
    const carrier = nearby.find(o=>o.role==='carrier' && o.eventId)
    const prey = aimed ? wild : carrier || wild || nearby.find(o => !trackable[o.type] || bonus>=trackable[o.type].track)
    if (!prey) {
      if (aimed) delete s.trail
      return err('Keine Spuren in Reichweite.')
    }
    if (p.lastTrack?.id === prey.id && dist(p,p.lastTrack) < 30) lesson = { key:k, points:1 }
    else p.lastTrack = { id:prey.id, x:p.x, z:p.z }
    const name = prey.title || species[prey.type].name
    s.trail = { id: prey.id, name, until: now + 45000 + bonus * 450, zone: depthAt(p)?.x }
    if (trackable[prey.type] && !depthAt(p)) {
      const chance = Math.min(1, .64 + (bonus-trackable[prey.type].track)*.012)
      const path = prey.pathPrints ??= arrival(game,prey)
      const start = trailStart(prey,bonus)
      if (!start) {
        delete s.trail
        game.note(p, name + ' · Die Spur endet hier. Sieh dich um.')
      } else if (Math.random() >= chance) {
        delete s.trail
        game.note(p, 'Die Fährte ist verwischt. Versuche es erneut.', 'bad')
      } else {
        Object.assign(s.trail, { path, skill:bonus })
        const hint = dist(p,start)<10 ? 'Suche hier am Boden.' :
          'Spurbeginn' + ' · ' + direction(p,start)
        game.note(p, name + ' · ' + hint + ' · Die letzten Meter selbst absuchen.')
      }
    } else game.note(p, name + ' · ' + direction(p, prey) + ' · Folge den leuchtenden Spuren.')
  } else if (k === 'map') {
    const tile = Math.floor(p.x / 40) + ',' + Math.floor(p.z / 40)
    const cache = localObjects(p, 50 + bonus)
      .filter((o) => o.type === 'cache' && depthAt(o) === depthAt(p) &&
        !game.instances.isSpent(p, o) && dist(p, o) <= 50 + bonus)
      .sort((a, b) => dist(p, a) - dist(p, b))[0]
    game.note(
      p,
      cache ? 'Truhe · ' + direction(p, cache) : 'Keine Truhe im Umkreis von ' + (50 + bonus) + ' m.',
    )
    if (!cache && s.trail?.cache) delete s.trail
    if (cache)
      s.trail = {
        id: cache.id,
        cache: true,
        x: cache.x,
        z: cache.z,
        name: 'Truhe',
        until: now + 60000,
        zone: depthAt(p)?.x,
      }
    if (p.explored.includes(tile)) {
      perform(game, p, 'map')
      return game.note(p, 'Bereits vermessen. Gehe in ein anderes 40-m-Gebiet.')
    }
    // A finite map must still allow training after every district has been surveyed.
    p.explored.push(tile)
    if (p.explored.length > 32) p.explored = p.explored.slice(-32)
  } else if (k === 'hide') {
    p.hidden = now + 10000 + bonus * 250
    p.sneak = 0
    p.hidePractice = { at:now+8000, until:p.hidden }
    lesson = { key:k, points:1, deferred:p.hidePractice }
    game.note(
      p,
      'Verborgen · Schleiche bis zu ' +
        Math.floor(4 + rank(p, 'stealth') * 0.23) +
        ' m ohne zu sprinten.',
    )
  } else if (k === 'music') {
    let restored = false
    for (const q of game.players) {
      if (
        dist(p, q) >= radius + 1 ||
        !samePlane(p, q) ||
        !sight(p, q) ||
        game.online.get(q.id)?.away ||
        (game.arena && q !== p && (!p.team || p.team !== q.team))
      )
        continue
      const limit = maxima(q).sp
      // A second musician may keep playing but cannot bypass a listener's recovery.
      if (q.sp >= limit || remaining(q, 'musicRecovery', now)) continue
      recharge(q, 'musicRecovery', now, musicRecovery)
      restored = true
      q.sp = Math.min(
        limit,
        q.sp +
          (instrument === 'lute' ? 15 : 10) +
          Math.floor(bonus / 3) +
          Math.round((limit - 100) * 0.1),
      )
    }
    if (!restored || !available(p,k,now,6000)) lesson = { key:k, points:1 }
  } else if (k === 'steal') {
    if (combatTime(p, now)) return err('Im Kampf fehlt dir die Ruhe für Taschenspielertricks.')
    const wait = remaining(p, 'trick', now)
    if (wait > 0) return err('Hände noch in Bewegung · in ' + Math.ceil(wait) + ' s erneut.')
    recharge(p, 'trick', now, 4)
    train(p, 'steal')
    const tier = bonus >= 60 ? 2 : bonus >= 25 ? 1 : 0
    const lines = sleightTricks[tier]
    const line = lines[Math.floor((p.practice?.steal || 0) + rank(p, 'steal')) % lines.length]
    game.note(p, line + ' · Diebeskunst ' + decimal(skillValue(p, 'steal')))
    game.event(p, 'steal', p, undefined, { activity: 'steal' })
    s.next = now + 1250
    return
  } else if (k === 'peace' || k === 'discord') {
    const extra = 4 + Math.floor(bonus / 6)
    const foes = nearby.filter((o) => {
      if (o.elite || species[o.type]?.dungeonBoss || !species[o.type]?.dmg ||
          dist(p, o) >= radius || !clearShot(game, p, o)) return false
      if (k === 'peace') return !taunted(o, now)
      return !(o.weak > now) || o.extra < extra || (o.weakBy === p.id && o.extra === extra)
    })
    if (!foes.length) return err('Kein geeigneter gewöhnlicher Gegner innerhalb von ' + radius + ' m.')
    if (p.sp < 12) return err('12 Ausdauer benötigt.')
    if (k === 'discord') {
      reveal(game, p)
      game.engage(p)
    }
    p.sp -= 12
    if (!foes.some(f => !(f[k === 'peace' ? 'peace' : 'weak'] > now))) lesson = { key:k, points:1 }
    for (const f of foes) {
      if (k === 'peace') {
        f.peace = now + (instrument === 'lute' ? 6000 : 4000) + bonus * 100
        f.target = null
        delete f.retaliation
      } else {
        f.weak = now + (instrument === 'lute' ? 14000 : 11000)
        f.extra = extra
        f.weakBy = p.id
      }
    }
  } else return
  train(p, lesson)
  if (playing) {
    p.songUntil = now + 2400
    game.event(p, k, p, undefined, { instrument })
  } else game.event(p, k, p, undefined, { activity: k })
  s.next = now + (k === 'meditation' ? 2400 : 1250)
}
