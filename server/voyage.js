// Spoilerwarnung. Authoritative routes, personal progress and consequences for book II.
import { book } from './secondBook.js'
import { stops, paragraphs, trials, extraLines } from './passage.js'
import { chapters } from '../client/crown.js'
import { traders } from '../client/quests.js'
import { company } from '../client/tavern.js'
import { dist, river, landmarks } from '../client/world.js'
import { depthAt, floors } from '../client/depths.js'
import { objective } from '../client/questTargets.js'
import { gear } from '../client/gear.js'
import { maxima } from '../client/progression.js'
import { perform } from './performance.js'
import { grant } from './rewards.js'
import { samePlane } from './instances.js'

const titles = ['', 'Brückenhüter', 'Heimholer', 'Wegbereiter des Silberhangs']
const sites = {
  oak: 'Schrein der alten Eiche',
  stone: 'Steinkreis von Silberhang',
  marsh: 'Sumpflaterne von Schilfgrund',
}
const hunts = {
  wreck: ['Schiffswrack am Südkap', 3, ['crab'], 'Krabben'],
  weather: ['Alte Wetterwarte', 3, ['wyrm', 'bat', 'troll'], 'Lindwürmer, Frostflatterer oder Trolle'],
  road: [
    sites.marsh,
    4,
    ['toad', 'treant', 'serpent', 'croc', 'spider'],
    'Kröten, Baumwesen, Schlangen, Krokodile oder Spinnen',
  ],
}
const underground = {
  mine: [1500],
  dome: [1700, 1, 'colossus'],
  rift: [1900],
  sanctum: [2100],
  lord: [2100, 1, 'astralLord'],
}
const here = (p, point, label, r) => ({ point, label, ready: !p.room && !depthAt(p) && dist(p, point) <= r })
const available = (p) => p.crown?.stage === chapters.length && [0, 1].includes(p.crown.ending)
const atInn = (p) => p.room?.kind === 'inn' && p.room.name.includes('stillen Hirsch')
const start = (p) => ({
  origin: p.crown?.ending ? 'bund' : 'krone',
  id: available(p) ? (p.crown.ending ? 'bund' : 'krone') : 'gast',
  index: 0,
  turn: 0,
  choices: {},
  log: p.spoon ? [['gast', 0]] : [],
  kills: 0,
})
const current = (p) =>
  (p.voyage?.id === 'gast' && available(p) ? null : p.voyage) ||
  (available(p) ||
  (!p.spoon &&
    (atInn(p) ||
      (!p.crown?.stage && !p.onboarding?.delivery && p.onboarding?.steps?.talk && !p.onboarding.steps.inn && !p.onboarding.skipped?.inn && !p.onboarding.dismissed)))
    ? start(p)
    : null)
const route = (p, v) => {
  let [place, task, , test] = stops[v.id][v.index]
  if (place === 'charter') place = p.crown.ending ? 'bank' : 'aldren'
  const floor = underground[place]
  const required = hunts[place]?.[1] || floor?.[1] || (v.id === 'steg' && v.index === 0 ? 3 : 0)
  return { place, task, test, required, floor }
}
function destination(g, p, v) {
  const { place, required, floor, test } = route(p, v)
  if (test === 'light' && !p.room && !depthAt(p)) {
    const points = [
      [-116, -132],
      [-120, -136],
      [-124, -132],
      [-120, -128],
    ]
    const turn = (v.move || 0) % 4
    const [x, z] = points[turn]
    return here(p, { x, z }, 'Leuchtender Pfeiler · ' + ['Ost', 'Nord', 'West', 'Süd'][turn], 2.65)
  }
  if (place === 'tilo' && atInn(p)) {
    const t = company[11],
      point = { x: p.room.x + t.x, z: t.z }
    return { point, label: 'Tilo · Tisch 5', ready: dist(p, point) < 3.15 }
  }
  const gate = floors.find((f) => f.x === 1900).gate
  const hunting = hunts[place]
  const site = hunting?.[0] || sites[place]
  const goal =
    place === 'bank'
      ? here(p, { x: river(188), z: 188 }, 'Brücke östlich von Goldhain', 8)
      : place === 'gate'
        ? here(p, gate, 'Eingang zum Sternenriss', 6)
        : null
  if (goal) {
    if (p.room || depthAt(p)) return { label: 'Ins Freie', ready: false }
    return goal
  }
  const config = floor
    ? { floor: floor[0], count: required }
    : site
      ? { site }
      : place === 'tilo'
        ? { venue: 'inn0' }
        : place === 'aldren'
          ? { who: place }
          : /^(port|post)/.test(place)
            ? { venue: place }
            : ['Bärenpfad', 'Sonnenbogen'].includes(place)
              ? { relic: place }
              : landmarks.some((l) => l.title === place)
                ? { site: place }
                : { person: place }
  const o = objective({ ...p, crown: { ...p.crown, kills: v.kills } }, [...g.quests.people, ...traders], config)
  if (hunting && v.kills < required) {
    o.ready = false
    o.tip = hunting[3] + ' · 110 m Umkreis, danach zurück zum Ziel'
    o.progress = v.kills + ' / ' + required
  }
  if (floor && depthAt(p)?.x === floor[0] && !o.point && v.kills < required) {
    const mob = g.mobs
      .filter((m) => m.hp > 0 && samePlane(p, m) && (!floor[2] || floor[2] === m.type))
      .sort((a, b) => dist(p, a) - dist(p, b))[0]
    o.point = mob || { x: floor[0], z: -19 }
    if (!mob) o.tip = 'Auf die Rückkehr der Gegner warten'
  }
  if (place === 'tilo') o.ready = false
  if (floor && o.ready && ['rift', 'sanctum'].includes(place)) {
    const point = { x: floor[0] + 3, z: 23 }
    return { ...o, point, label: 'Winde am Eingang', ready: dist(p, point) < 4 }
  }
  return o
}
function encounter(p, v) {
  if (p.room) return
  const near = (x, z, actor, prop) => (dist(p, { x, z }) < 30 ? { x, z, actor, prop } : undefined)
  if (v.ending) {
    if (v.ending === 3) return near(-116.6, -130.6, 'oda', 'stairs')
    if (v.ending === 1) return near(-357, 94, 'grete', 'school')
    if (v.ending === 2) return near(-128.4, -19, 'grete', 'school')
    return
  }
  const { place } = route(p, v)
  if (place === 'marsh') return near(-357, 94, 'grete', 'school')
  if (place === 'oak' && v.id === 'ende2') return near(-128.4, -19, 'grete', 'school')
  if (place === 'stone') {
    const stage = near(-116.6, -130.6, 'oda', v.id === 'ende3' ? 'stairs' : 'signal')
    if (stage && v.id === 'kampf3' && !v.read) stage.shadow = true
    return stage
  }
  if (place === 'bank') return near(river(188) - 5, 188, 'maera')
  if (place === 'rift') return near(1903, 23, ['rad', 'probe'].includes(v.id) ? 'marten' : 'jonna', 'winch')
  if (place === 'sanctum' || place === 'lord')
    return near(2103, 23, v.choices.insel === 'probe' ? 'marten' : 'jonna', 'winch')
}
export function voyageView(g, p) {
  const v = current(p)
  if (!v || p.trip) return
  const stage = encounter(p, v)
  if (v.ending) return { stage, ending: v.ending, title: titles[v.ending], gift: v.gift, turn: v.turn }
  const b = book[v.id],
    o = v.read ? { ready: true } : destination(g, p, v)
  const { task } = route(p, v)
  return {
    stage,
    turn: v.turn,
    title: b.title,
    n: b.n,
    part: v.index + 1,
    total: stops[v.id].length,
    task,
    point: o.point && { x: o.point.x, z: o.point.z },
    label: o.label,
    ready: o.ready,
    tip: o.tip,
    progress: o.progress,
    intro: v.id === 'gast' || undefined,
    read: v.read,
  }
}
export function voyageWin(g, p, m) {
  if (!m.id || m.eventId || m.pet || m.type === 'guard') return
  for (const q of g.players) {
    const v = q.voyage
    if (
      !v ||
      g.guiding(q) ||
      v.ending ||
      v.read ||
      q.room ||
      q.trip ||
      q.jail ||
      q.death ||
      g.online.get(q.id)?.away ||
      !samePlane(q, m)
    )
      continue
    if (q !== p && (!p.team || q.team !== p.team || dist(q, m) > 18)) continue
    const { place, required, floor } = route(q, v)
    // A party may meet the guardian while still working on the adjacent switches.
    if (v.id.startsWith('kampf') && m.type === 'astralLord' && depthAt(m)?.x === 2100) v.defeated = true
    if (v.kills >= required) continue
    if (floor) {
      if (depthAt(m)?.x !== floor[0] || (floor[2] && m.type !== floor[2])) continue
    } else {
      const [title, , types] = hunts[place],
        center = landmarks.find((o) => o.title === title)
      if (!types.includes(m.type) || dist(m, center) > 110 || dist(q, center) > 110) continue
    }
    g.note(q, book[v.id].title + ' · ' + ++v.kills + ' / ' + required)
  }
}
function challenge(v) {
  const { test } = routeForTrial(v)
  let turns = trials[test] || []
  const c = v.choices
  if (test === 'aid')
    turns =
      c.hof === 'geleit'
        ? [
            [
              'Gretes Wagen sind frei. Die Kranken können nicht stehen.',
              'Tragen zwischen zwei Stangen spannen',
              'Zu Fuß losschicken',
            ],
          ]
        : [
            [
              'Die Kranken sind versorgt, aber der letzte Weg versinkt im Moor.',
              'Den festen Grund mit Stangen markieren',
              'In die Fahrspuren treten',
            ],
          ]
  const finale = ['guard', 'wheel', 'web', 'light'].includes(test)
  if (finale) {
    turns = [...turns]
    if (c.insel === 'rad')
      turns.splice(1, 0, [
        'Martens Arm ist geschient. Das Rad dreht zurück.',
        'Die Winde selbst sperren',
        'Auf Marten warten',
      ])
    if (c.pfand === 'werkstatt')
      turns.unshift([
        'Das erste Ufer meldet sich. Du hörst die zweite Gruppe durch die Hülsen.',
        'Die Zeichen an beide Gruppen senden',
        'Nur am ersten Ufer rufen',
      ])
  }
  if (!turns.length) return
  const i = v.move || 0,
    [hint, ...answers] = turns[i]
  const right = (v.turn * 7 + i + 1) % answers.length
  answers.splice(right, 0, answers.shift())
  return { hint, answers, right, move: i + 1, total: turns.length, finale }
}
function routeForTrial(v) {
  return { test: stops[v.id][v.index][3] }
}
function alternatives(v) {
  if (v.read && v.index === stops[v.id].length - 1) return book[v.id].options.map(([id, text]) => ({ id, text }))
  if (v.id === 'silber') return book.silber.options.slice(1).map(([id, text]) => ({ id, text }))
  if (['rad', 'probe'].includes(v.id) && !v.read)
    return [book.insel.options.find(([id]) => id !== v.id)].map(([id, text]) => ({
      id,
      text: 'Stattdessen · ' + text,
    }))
  return []
}
function prose(v, id, i) {
  const lines = paragraphs(id, i)
  const c = v.choices
  const say = (key) => ({ voice: 'chronist', text: extraLines[key] })
  if (id === 'ort' && i === 2) return [say(v.origin)]
  if (id === 'ort' && i === 4) lines.splice(-1, 1, say(c.hof), say(c.pfand))
  if (['kampf1', 'kampf2'].includes(id) && i === 1) lines.splice(-1, 1, say(c.tor), say(c.insel))
  if (id === 'kampf3' && i === 4) lines.splice(0, 1, say(c.pfand), say(c.tor), say(c.insel))
  if (id === 'schluss' && !i) lines.splice(v.choices.pfand === 'markt' ? 3 : 2, 1)
  if (id === 'becher' && !i && !v.log.some(([k]) => k === 'gast'))
    lines.unshift(...paragraphs('gast', 0), { voice: 'chronist', text: extraLines.memory })
  if (id === 'ort' && i === 1) lines.push({ voice: 'chronist', text: extraLines.river })
  if (id === 'silber' && i === 2) lines.push({ voice: 'chronist', text: extraLines.glass })
  return lines
}
function folio(s, v, back) {
  const past = Number.isInteger(back) && v.log[back]
  const [id, i] = past || [v.id, v.index]
  const trial = !v.read && !v.ending && !past && challenge(v)
  const options = alternatives(v)
  s.send({
    folio: {
      turn: v.turn,
      back: past ? back : undefined,
      heading: book[id].n + ' · ' + book[id].title,
      where: book[id].where,
      lines: past || v.read ? prose(v, id, i) : [],
      history: v.log.map(([k, j]) => book[k].n + ' · ' + book[k].title + ' · ' + (j + 1)),
      trial: trial && { hint: trial.hint, answers: trial.answers, move: trial.move, total: trial.total },
      hint: v.hint,
      options: options.map((o) => o.text),
      branch: v.id === 'plan' && options.length === 3,
      next: v.read && v.index < stops[v.id].length - 1,
      done: v.ending,
    },
  })
}
function change(v, id, index = 0) {
  Object.assign(v, { id, index, read: false, move: 0, kills: stops[id][index][0] === 'lord' && v.defeated ? 1 : 0 })
  delete v.hint
}
function choose(v, next) {
  if (next === 'rad' || next === 'probe') v.choices.insel = next
  if (v.id === 'silber' && next !== 'kampf3') v.choices.plan = next
  if (book[v.id].options.length > 1) v.choices[v.id] = next
  change(v, next)
}
export function voyage(g, s, m, pay) {
  const p = s.p
  const v = current(p)
  if (!v) return
  if (m.action === 'read') {
    if (!s.pages || s.pages.until <= g.now) s.pages = { until: g.now + 1000, count: 0 }
    if (++s.pages.count > 10) return
    return folio(s, v, m.back)
  }
  if (m.turn !== v.turn) return
  if (v.ending) {
    if (
      m.action !== 'gift' ||
      v.gift ||
      typeof m.item !== 'string' ||
      !Object.hasOwn(gear, m.item) ||
      gear[m.item].tier !== 4
    )
      return
    v.gift = m.item
    grant(g, p, { [m.item]: 1 }, 'Der leere Stuhl')
    g.event(p, 'learn')
    return
  }
  const options = alternatives(v)
  if (m.action === 'choose' && Number.isInteger(m.index) && options[m.index]) {
    choose(v, options[m.index].id)
  } else if (m.action === 'next' && v.read) {
    if (v.index < stops[v.id].length - 1) change(v, v.id, v.index + 1)
    else if (v.id === 'gast') {
      p.spoon = true
      delete p.voyage
      return s.send({ log: 'Ein Teller mehr · Du bist jederzeit willkommen.', reset: true })
    } else if (v.id === 'schluss') {
      v.ending = Number(v.choices.silber === 'kampf3' ? 3 : v.choices.plan === 'ort' ? 2 : 1)
      p.bag.gold = (p.bag.gold || 0) + 1200
      p.honor = [p.honor, titles[v.ending]].filter(Boolean).join(' · ')
      g.note(p, titles[v.ending] + ' · +1.200 Gold · Wähle dein Andenken', 'gold')
      g.event(p, 'learn')
    } else return
  } else if (m.action === 'act' && !v.read && destination(g, p, v).ready) {
    const trial = challenge(v)
    if (trial) {
      if (!Number.isInteger(m.index) || !trial.answers[m.index]) return
      const ok = m.index === trial.right
      if (!ok || trial.move < trial.total) {
        v.move = ok ? trial.move : 0
        v.hint = ok ? 'Gelungen.' : 'Der Versuch scheitert. Setze neu an.'
        if (!ok && trial.finale && !v.rescued) {
          v.rescued = true
          v.move = trial.move - 1
          v.hint =
            v.choices.tor === 'wrack'
              ? 'Senns Unterseil hält. Diesmal verlierst du keinen Boden.'
              : 'Branns Keil verschafft dir einen zweiten Versuch.'
        }
        v.turn++
        perform(g, p, 'read')
        return folio(s, v)
      }
      if (routeForTrial(v).test === 'load' && !pay(p, { wood: 4, ore: 2 }))
        return g.note(p, 'Zur Reparatur fehlen Holz oder Eisenerz. Du kannst zum Fährhaus wechseln.', 'bad')
    }
    if (v.id === 'gast') {
      p.spoon = true
      const max = maxima(p)
      p.hp = max.hp
      p.sp = max.sp
      if (!p.onboarding?.steps?.inn) p.bag.bread = (p.bag.bread || 0) + 1
    }
    v.read = true
    delete v.hint
    if (!v.log.some(([k, i]) => v.id === k && v.index === i)) v.log.push([v.id, v.index])
    perform(g, p, v.id === 'gast' ? 'eat' : 'read')
  } else return
  p.voyage = v
  v.turn++
  folio(s, v)
}
