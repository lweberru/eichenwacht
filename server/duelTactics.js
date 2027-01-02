import { prayerRadius } from '../client/arcana.js'
import { prayerUntil, inGroupReach } from './combat.js'
import {mastery,paths} from '../client/masteries.js'
import { dist } from '../client/world.js'
import { maxima, weapons } from '../client/progression.js'
import { needsFocus } from '../client/combat.js'
import { arts } from '../client/martial.js'
import { artCost } from '../client/gear.js'
import { clearShot } from '../client/cover.js'
import { battleOptions } from './battleObservation.js'
import { canMeditate } from './fieldObservation.js'
import { invisible, concealed, detects } from './karma.js'
import { duelWeights } from './duelWeights.js'

const health = (q) => q.hp / maxima(q).hp
const school = (q) => weapons[q.weapon].group

// Scores express priorities, never permission. Only the server's available
// commands compete. A zero is a veto even after training.
function magicScores(c) {
  const { p, now, d, hp, group, melee, pinned, clustered, low, weights, enemy, open } = c
  const { guard, control } = weights
  const hurt = group.filter((q) => health(q) < 0.81)
  const shields = group.filter((q) => !(q.aegis > now))
  const threatened = melee && d < 8
  const space = !open || d > 22
  const flowing = (q) => q.lifeflow?.until > now
  const covered = (q) => q.ward > now || q.aegis > now
  const field = pinned || clustered
  const archer = school(enemy) === 'ranged' && !c.zone
  const unseen = invisible(p, now)
  return {
    heal: (q) => (health(q) < 0.78 ? 67 + (1 - health(q)) * 68 + guard + (q !== p ? 5 : 0) : 0),
    lifeflow: (q) =>
      !flowing(q) && (health(q) < 0.88 || (d <= 23 && (q === p || school(q) === 'melee')))
        ? 89 + guard + (1 - health(q)) * 35
        : 0,
    ward: (q) => (!covered(q) && d < 24 ? 84 + guard + (1 - health(q)) * 38 : 0),
    aegis: shields.length >= 2 && d <= 24 ? 109 + guard : 0,
    chorus: hurt.length >= 2 ? 103 + hurt.length * 6 + guard : 0,
    spring:
      c.prayerReady && (hurt.filter(q => dist(p,q) <= prayerRadius).length >= 2 || hp < 0.48)
        ? 122 + guard + hurt.length * 5
        : 0,
    invisible:
      !unseen && c.pressure && hp < 0.78
        ? 144
        : !unseen && (hp < 0.42 || (p.mp < 48 && hp < 0.75)) && !space
          ? 100 + guard
          : 0,
    fire: low || enemy.hp < 19 ? 93 : 52,
    ice: melee && !pinned && c.pressure ? 121 : melee && !pinned ? 88 + control : 47,
    arcspark: p.gustUntil>now||p.mp<16 ? 88 : 62, ray: hp<0.82&&!(p.lightSparkUntil>now)?90:63,
    sting:hp>0.6?64:0, bloodmark:hp<0.92 && !(p.bloodMark?.until>now)?91:0,
    bloodreap:p.bloodMark?.until>now ? 106:62, veil:hp<0.5 && !covered(p)?94:0,
    gust:threatened && !pinned?90:0, splinter:pinned?96:40,
    bolt: c.focus ? 147 : 87,
    drain: hp < 0.84 ? 94 + guard : 60,
    meteor: clustered ? 107 : 83,
    chain: clustered ? 102 : 68,
    burst: clustered && !low ? 108 : 55,
    blizzard: !pinned && (clustered || melee) ? 95 + control : 61,
    meteors: archer && p.mp >= 76 ? 92 + control : field ? 96 + control : 49,
    hail: archer && p.mp >= 64 ? 89 + control : field ? 83 + control : 45,
    firewall: field || threatened ? 78 + control : 46,
    frostfield: !pinned && (clustered || melee) ? (threatened ? 117 : 83) + control : 0,
    trap: pinned || threatened ? 80 + control : 0,
    vortex: threatened || clustered ? 86 + control : 0,
    meditation: p.mp < 12 ? 119 : p.mp < 50 && (space || unseen || (covered(p) && d > 8)) ? 99 : 0,
  }
}

function meleeScores(c) {
  const { p, now, d, hp, group, enemy, pinned, clustered, melee, open, weights } = c
  const { guard, control } = weights
  const near = open && d <= 5
  const canStun = c.canStun
  return {
    N01: 69,
    N02: d < 17 ? (!melee && d > 5 && !(p.avatarUntil > now) ? 107 : 78) + guard : 0,
    N03: c.focus ? 148 : !melee ? 118 + control : 103 + control,
    N04: p.sp < 32 && (d > 4 || hp > 0.55) ? 93 : 0,
    N05: 66,
    N06: 79,
    N07: c.focus ? 146 : !melee ? 54 : 73 + control,
    N08: (q) => (health(q) < 0.66 ? 96 + guard : 0),
    N09: p.rootUntil > now || (p.slow > now && d > 3) ? 122 : 0,
    N10: !canStun ? 0 : c.casting ? 154 : !melee ? 113 + control : pinned ? 72 : 93 + control,
    N11: enemy.lifeflow?.until > now || enemy.weapon === 'magic' ? 107 : 70,
    N12: hp > 0.55 && (melee || pinned) ? 81 : 0,
    N13: group.length > 1 && d < 25 ? 81 + guard : 0,
    N14: !melee && d < 22 ? (d > 10 ? 111 : 87) + guard : 0,
    N15: (q) => (health(q) < 0.45 && dist(p, q) > 4 ? 106 + guard : 0),
    N16: open && d <= 3 ? (clustered || pinned ? 91 : 68) : 0,
    N17: d > 3 ? (melee ? 94 : 114) + control : 0,
    N18: hp < 0.24 && group.length > 1 ? 90 + guard : 0,
    N19: open && d <= 8 && !pinned ? 74 + control : 0,
    N20: hp < 0.78 ? 95 + guard : 63,
    N21: hp < 0.32 ? 116 : 0,
    N22: near && canStun && c.casting ? 150 : near && (canStun || clustered) ? (clustered ? 112 : !melee ? 101 : 90 + control) : 0,
    N23: health(enemy) < 0.25 ? 130 : 84,
    N24: group.length > 1 && d < 10 ? 86 + guard : 0,
    N25: !melee && d > 10 && d < 17 && p.sp > 70 ? 116 : d < 13 ? 88 : 0,
  }
}

function rangedScores(c) {
  const { p, now, d, hp, enemy, melee, pinned, clustered, weights, casting } = c
  const { guard, control } = weights
  const closing = melee && d < 10
  const trapper = mastery(p, 'trapper')
  // Put pressure on a caster between interrupts, even when they leave the cloud.
  const huntCaster = trapper >= 10 && enemy.weapon === 'magic'
  // Only spend the cloak when an actual shot, its ammunition and both
  // stamina costs are available. Avoid long stationary aim under pressure.
  const hidden = p.cloakUntil > now
  const cost = (id) => artCost(p, arts[id]).sp
  const ambush =
    !hidden &&
    !closing &&
    d >= 10 &&
    c.ready.has('F12') &&
    c.ready.has('F19') &&
    p.sp >= cost('F12') + cost('F19')
  return {
    F01: c.focus ? 150 : 47,
    F02: closing ? 77 + guard : 0,
    F03: 73,
    F04: closing && !pinned ? (trapper >= 25 && c.canStun ? 113 : 76) + control : 0,
    F05: ambush && p.sp >= cost('F05') + cost('F12') + cost('F19') ? 125 : d > 12 ? 78 : 57,
    F06: 74,
    F07: huntCaster ? 114 : 71,
    F08: melee && !pinned ? 91 + control : 58,
    F09: closing && d < 4 ? 103 + guard : 0,
    F10: pinned ? 83 : 61,
    F11: melee ? 81 : 70,
    F12: hidden && (!closing || pinned) ? 138 : d >= 16 ? 85 : 0,
    F13: c.focus ? 142 : closing ? 96 + control : 60,
    // Save the silence for visible preparations, especially healing.
    F14: c.focus ? 154 : casting ? 90 : 0,
    F15: !(p.scoutUntil > now) && c.lost ? 94 : 0,
    F16: clustered ? 108 : 76,
    F17: !melee && hp < 0.72 ? 79 + guard : 0,
    F18: clustered ? 88 + control : 49,
    F19: ambush ? 121 : hp < 0.38 && !invisible(p, now) ? 97 + guard : 0,
    F20: 92,
    F21: enemy.weapon === 'magic' ? 119 : clustered || enemy.lifeflow?.until > now ? 103 : 62,
    F22: pinned ? 0 : huntCaster ? 113 : melee ? (trapper >= 50 && d >= 7 && d <= 17 ? 112 : 82) + control : 0,
    F23: closing ? 69 : 90,
    F24: clustered || pinned ? 99 + control : 51,
    F25: d < 23 ? 91 : 0,
  }
}

export function duelAction(g, r, enemy, foes, party) {
  const { s } = r,
    { p } = s,
    { now } = g
  if (s.next > now || s.pendingCast || s.art || p.stunnedUntil > now) return
  const type = school(p),
    weights = r.weights ?? duelWeights[type]
  const friends = party.filter((q) => q !== p && clearShot(g, p, q)).sort((a, b) => health(a) - health(b))
  const { commands, full, d } = battleOptions(g, s, enemy, friends, undefined,true)
  const hp = p.hp / full.hp,
    low = p.mp < 32
  const open = clearShot(g, p, enemy)
  const group = type === 'magic' ? party.filter((q) => inGroupReach(g, p, q))
    : [p, ...friends.filter((q) => dist(p, q) <= 18)]
  const clustered =
    open &&
    foes.some((q) => q !== enemy && dist(enemy, q) <= 4 && clearShot(g, p, q) && clearShot(g, enemy, q))
  const preparation = open && (!concealed(g, enemy) || detects(g, p, enemy)) && g.online.get(enemy.id)?.art
  const casting = !!preparation && !preparation.paid && preparation.release > now
  const c = {
    pressure:
      type === 'magic' &&
      open &&
      !invisible(p, now) &&
      (s.spellInterruptedAt + 2100 > now ||
        (school(enemy) === 'melee' && d < 4 && !(enemy.stunnedUntil > now))),
    ready: type === 'ranged' ? new Set(commands.filter(Boolean).map((cmd) => cmd.art)) : undefined,
    lost: r.lostUntil > now,
    p,
    enemy,
    now,
    group,
    prayerReady: type === 'magic' && !prayerUntil(g, p),
    hp,
    d,
    low,
    open,
    weights,
    clustered,
    melee: school(enemy) === 'melee',
    zone:
      type === 'magic' &&
      g.fields.active.some((f) => f.owner === p && f.area.until > now && f.area.key !== 'trap'),
    canStun: !(enemy.stunImmune > now || enemy.willUntil > now || enemy.stunnedUntil > now),
    pinned: enemy.rootUntil > now || enemy.stunnedUntil > now || enemy.slow > now,
    casting,
    focus: casting && needsFocus(preparation.id) && !(enemy.willUntil > now),
  }
  const scores = type === 'magic' ? magicScores(c) : type === 'melee' ? meleeScores(c) : rangedScores(c)
  const combos = g.martial && type !== 'magic' ? g.war.comboView(p) : []
  let best,
    high = 0
  function offer(cmd, value) {
    if (value > high) {
      high = value
      best = cmd
    }
  }
  if (commands[35] && hp < 0.55) offer(commands[35], hp < 0.32 ? 129 : 96 + weights.guard)
  if (scores.meditation && canMeditate(g, s)) offer({ op: 'skill', skill: 'meditation' }, scores.meditation)
  for (let i = 1; i < commands.length; i++) {
    if(i>32 && i<43)continue
    const cmd = commands[i]
    if (!cmd) continue
    if (i <= 4) {
      const inArea = type !== 'melee' || d <= 3
      offer(cmd, i === 1 ? 41 : i === 4 && clustered && inArea ? 91 : 62 + i * 2)
      continue
    }
    const key = cmd.art || cmd.spell,
      rule = scores[key]
    const score = typeof rule === 'function' ? rule(g.online.get(cmd.id).p) : rule
    if (!score || (c.pressure && type === 'magic' && needsFocus(key))) continue
    const combo = combos.some((v) => v.id === key && (!v.to || v.to === cmd.id))
    const path=Object.keys(p.mastery?.plan||{}).find(id=>paths[id]?.[2].split(' ').includes(key))
    offer(cmd, score + (combo ? 22 : 0)+(path?mastery(p,path)*0.16:0))
  }
  return best
}
