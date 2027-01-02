import { dist, safe, town, localObjects, names, markets } from './world.js'
import { species, sight, depthAt } from './depths.js'
import { meditation, meditationGain } from './vitals.js'
import { maxima, weapons } from './progression.js'
import { actionsForPlayer } from './cooperation.js'
import { restProblem, atFire, combatTime, canHide } from './survival.js'
import { remaining, cooldownDial, taunt } from './combat.js'
import { commandKey } from './abilityKeys.js'
import { adventuring, fieldKeys } from './keyProfiles.js'
import { fishing } from './land.js'

// Mirror the sleep destinations accepted by the server, including guest beds.
// Being able to cook at a nearby fire does not grant permission to sleep there.
export function canSleep({ me: p, now, homes, duel, combat }) {
  if (p.trip || p.death || p.jail || duel) return false
  if (p.room?.royal || p.room?.venue) return true
  if (p.room) {
    const home = homes?.find(h => h.id === p.room.id)
    return !!(home?.key && !home.visiting && home.wear !== 4 && home.items?.stove && home.free > 0)
  }
  return !!town(p) || (atFire(p, now) && !combat && !restProblem(p, now))
}

export function opportunities(s) {
  const p = s.me,
    now = s.now,
    items = []
  const add = (name, image, op, item, id) => items.push({ name, image, op, item, id })
  if (p.trip || p.death || p.jail) return items
  if (canSleep(s)) {
    const hint = !p.room && town(p) ? 'Hier ohne Feuer möglich' : ''
    items.push({ name: 'Schlafen & Figur wechseln', image: 'moon', op: 'sleep', hint })
  }
  // Keep the action in a stable place even while mounted or short on wood.
  if (!p.room && !s.duel && !town(p) && !atFire(p, now)) {
    const wood = Math.min(2, p.bag.wood || 0)
    const issue = s.combat || combatTime(p, now) ? 'Im Kampf'
      : restProblem(p, now) || (s.saddle || s.cool > 0 ? 'Noch nicht bereit' : '')
    items.push({ name: 'Feuer machen', image: 'torch', op: 'camp', wood, issue,
      disabled: !!issue || wood < 2 })
  }
  if (s.canCook && p.bag.grain >= 2) add('Landbrot backen', 'loaf', 'craft', 'loaf')
  if (s.canCook && p.bag.meat && p.bag.herb) add('Braten zubereiten', 'roast', 'craft', 'roast')
  if (s.canCook && p.bag.fish && p.bag.herb) add('Brot backen', 'bread', 'craft', 'bread')
  if (!p.room && !s.duel) {
    const around = s.entities
      .filter((o) => !o.pet && o.id !== p.id && sight(p, o))
      .sort((a, b) => dist(p, a) - dist(p, b))
    if (weapons[p.weapon]?.group === 'melee' && !safe(p) &&
        around.some((o) => species[o.type]?.dmg && !o.pacified && !safe(o) &&
          dist(p, o) <= taunt.radius && (!(o.tauntReady > now) || remaining(p, taunt.key, now))))
      items.unshift({ name: 'Verspotten', image: 'shield', op: 'skill', item: 'tactics',
        disabled: p.sp < taunt.cost || remaining(p, taunt.key, now) > 0 })
    const victim = around.find((o) => o.type === 'player' && actionsForPlayer(s, o).canSteal)
    if (victim && !(p.stealAt > now))
      add('Stehlen · −12 Karma · ' + victim.name, 'gold', 'theft', null, victim.id)
    const reach = (o) => dist(p, o) <= 2.3 + (o.r || 0)
    if (!p.mount) {
      if (p.bag.lockpick && !(p.lockLesson > now) && markets.some((o) => dist(o, p) <= 3.8 + (o.r || 0)))
        add('Übungsschloss · 1 Dietrich', 'lockpick', 'skill', 'locks')
      const nodes = localObjects(p, 5).filter((o) => reach(o) && !s.spent?.includes(o.id))
      for (const [type, title, art] of [
        ['wheat', 'Getreide ernten · −12 Karma', 'grain'],
        ['tree', 'Holz fällen', 'wood'],
        ['rock', 'Erz abbauen', 'ore'],
        ['herb', 'Kraut prüfen', 'herb'],
        ['cache', 'Schloss öffnen', 'lockpick'],
      ]) {
        const o =
          nodes.find((o) => o.type === type && o.id === s.work?.id) || nodes.find((o) => o.type === type)
        if (o && (type !== 'cache' || p.bag.lockpick)) add(title, art, 'act', 0, o.id)
      }
      if (fishing(p)) add(s.work?.kind === 'fish' ? 'Einholen' : 'Angeln', 'fish', 'act', 6)
    }
    const pet = around.find((o) => species[o.type]?.tame && !o.elite && !o.eventId && dist(p, o) < 3.1)
    if (pet) add('Zähmen · ' + species[pet.type].name, 'tame', 'act', 7, pet.id)
    if (!(p.songUntil > now) && p.sp >= 12) {
      const audible = around.filter((o) => species[o.type]?.dmg && !o.elite &&
        !species[o.type].dungeonBoss && dist(p, o) < (p.instrument === 'flute' && p.bag.flute ? 13 : 9))
      if (audible.some((o) => !(o.tauntedUntil > now))) add('Besänftigen', 'spring', 'skill', 'peace')
      if (audible.length) add('Missklang', 'chain', 'skill', 'discord')
    }
    if (canHide(p, now))
      add('Verbergen & schleichen', 'invisible', 'skill', 'hide')
    if (!depthAt(p)) add('Tierfährte lesen', 'tame', 'tracking')
    add('Kräuter aufspüren', 'herb', 'herbal')
    if (s.canTrack) add('Spuren suchen', 'tame', 'skill', 'track')
    add('Vermessen', 'rune', 'skill', 'map')
    if (p.pets.length && !p.stabled && p.bag.fish && !(p.petProgress?.[0]?.until > now))
      add('Begleiter füttern', 'fish', 'skill', 'vet')
  }
  if (!p.room) {
    const max = maxima(p)
    const wait = Math.ceil(remaining(p, meditation.key, now))
    if (wait || p.mp < max.mp) items.push({
      name: 'Meditieren', image: 'mana', op: 'skill', item: 'meditation', disabled: wait > 0,
      hint: wait ? wait + ' s' : '+' + meditationGain(p, max) + ' MP · ' + meditation.cooldown + ' s',
    })
  }
  if (!p.leagueFighter && !p.room && !(p.songUntil > now))
    add('Musizieren', p.bag[p.instrument] ? p.instrument : 'chorus', 'skill', 'music')
  if (!p.room && !s.duel && !combatTime(p, now) && !remaining(p, 'trick', now))
    add('Taschenspielertrick', 'gold', 'skill', 'steal')
  if (!s.duel && p.bag.shard && p.bag.herb) add('Rune schreiben', 'rune', 'craft', 'rune')
  if (!p.leagueFighter && !p.room && p.hp < maxima(p).hp && p.bag.bandage) add('Verbinden', 'bandage', 'bandage')
  return items
}

function fieldAction(item) {
  return item.op === 'skill' ? item.item : item.op === 'act' && item.item === 6 ? 'fish' : item.op
}
const hints = new Map(Object.entries(fieldKeys).map(([k,[op]])=>[op,k]))
export function fieldChoice(s,key,explicit = false) {
  if (!fieldKeys[key] || (!explicit && !adventuring(s.me))) return
  return opportunities(s).find(item => fieldAction(item) === fieldKeys[key][0])
}

export function skillMenu(send, act, open, art, icon) {
  const root = document.querySelector('#local-skills'),
    toggle = root.firstElementChild,
    list = root.lastElementChild
  const pad = document.querySelector('#strikepad'),
    hud = root.parentElement
  toggle.innerHTML = icon('skills') + '<span>Skills</span>'
  let state,
    page = 0,
    who,
    signature = '',
    shown = [],
    layout = ''
  const close = () => {
    list.hidden = true
    toggle.setAttribute('aria-expanded', 'false')
    page = 0
    who = null
  }
  function place() {
    const rect = pad.getBoundingClientRect(),
      base = hud.getBoundingClientRect(),
      scale = base.width / hud.offsetWidth
    if (!scale) return
    if (!rect.width) {
      hud.style.setProperty('--skills-right', '16px')
      hud.style.setProperty('--skills-bottom', '24px')
      root.style.right = '16px'
      root.style.bottom = '24px'
      list.style.maxHeight = Math.max(150, hud.clientHeight - 106) + 'px'
      return
    }
    const ratio = rect.width / pad.offsetWidth / scale
    const right =
      innerWidth <= 620 && innerWidth < innerHeight && document.body.classList.contains('touch')
        ? base.width / 2 / scale - 26 + (innerWidth <= 430 ? 9 : 0)
        : (base.right - rect.left) / scale + 12
    const bar = document.querySelector('#bar').getBoundingClientRect()
    const bottom = Math.max(
      (base.bottom - rect.bottom) / scale + 7 * ratio,
      bar.right > rect.left - 132 * scale ? (base.bottom - bar.top) / scale + 8 : 0,
    )
    hud.style.setProperty('--skills-right', right + 'px')
    hud.style.setProperty('--skills-bottom', bottom + 'px')
    root.style.right = right + 'px'
    root.style.bottom = bottom + 'px'
    // Keep Willpower in the combat pad for multi-touch, anchored above Skills
    // (above Chat as well when the two stack on a portrait phone).
    const stack = matchMedia('(max-width: 620px) and (orientation: portrait)').matches &&
      document.body.classList.contains('touch')
    const lift = stack ? 120 : toggle.offsetHeight + 7
    pad.style.setProperty('--will-right', (right - (base.right - rect.right) / scale) / ratio + 'px')
    pad.style.setProperty('--will-bottom', (bottom + lift - (base.bottom - rect.bottom) / scale) / ratio + 'px')
    list.style.maxHeight = Math.max(150, hud.clientHeight - bottom - 82) + 'px'
  }
  const moon = '<svg class="art sleep-icon" viewBox="0 0 32 32" aria-hidden="true">' +
    '<path fill="#ffe5a2" d="M21 27A13 13 0 0 1 11 3a12 12 0 0 0 15 20 13 13 0 0 1-5 4Z"/>' +
    '<path fill="#cfefff" d="m22 3 1.4 4.6L28 9l-4.6 1.4L22 15l-1.4-4.6L16 9l4.6-1.4Z"/></svg>'
  function paint() {
    const choices = opportunities(state)
    if (who && !choices.some((i) => i.id === who && i.op === 'theft')) who = null
    const rows = who
      ? ['gold', 'wood', 'ore'].map((key) => ({
          name: names[key],
          image: key,
          op: 'steal',
          item: key,
          id: who,
        }))
      : choices
    if (page * 5 >= rows.length) page = 0
    const hint = v => commandKey(state.me,'outdoor.'+hints.get(fieldAction(v)))
    const adventure = rows.map(hint)
    const key = JSON.stringify([rows, page, adventure])
    if (signature === key) return
    signature = key
    shown = rows.slice(page * 5, page * 5 + 5)
    list.innerHTML =
      (who ? '<strong>Beute wählen · +10 Kopfgeld</strong>' : '') +
      shown
        .map(
          (v, i) =>
            '<button data-local="' + i + '"' +
            (v.item === 'tactics' ? ' data-taunt title="8 m · 15 Ausdauer · 24 s Abklingzeit"' : '') +
            (v.item === 'meditation' ? ' data-meditation' : '') +
            (v.disabled ? ' disabled' : '') + '>' + (v.op === 'sleep' ? moon : art(v.image)) + '<span>' + (hint(v) ? '<kbd>' + hint(v) + '</kbd> ' : '') + v.name +
            (v.op === 'camp' ? '<small class="camp-hint"><span>Holz</span> ' + v.wood + '/2' +
              (v.issue ? ' · <span>' + v.issue + '</span>' : '') + '</small>' : '') +
            (v.hint ? '<small class="camp-hint">' + v.hint + '</small>' : '') + '</span></button>',
        )
        .join('') +
      (rows.length > 5
        ? '<button data-more>Weitere · ' +
          (page + 1) +
          ' / ' +
          Math.ceil(rows.length / 5) +
          ' ›</button>'
        : '') +
      '<button data-all>' +
      (who ? 'Zurück' : 'Alle Fertigkeiten') +
      '</button>'
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button')
    if (!b || !state) return
    e.stopPropagation()
    if (b === toggle) {
      if (!list.hidden) return close()
      paint()
      list.hidden = false
      toggle.setAttribute('aria-expanded', 'true')
      return
    }
    if (b.hasAttribute('data-more')) {
      page++
      return paint()
    }
    if (b.hasAttribute('data-all')) {
      if (who) {
        who = null
        return paint()
      }
      close()
      return open('skills')
    }
    execute(shown[+b.dataset.local])
  })
  function execute(action) {
    if (!action || action.disabled) return
    const { op, item, id } = action
    if (op === 'theft') {
      who = id
      page = 0
      return paint()
    }
    close()
    if (op === 'herbal' || op === 'tracking') return open(op)
    if (op === 'sleep') return send({ op })
    if (op === 'act') return act(item, id)
    if (op === 'skill') return send({ op, skill: item })
    send({ op, item, id })
  }
  document.addEventListener('pointerdown', (e) => {
    if (!root.contains(e.target) && !e.target.closest('#stick')) close()
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close()
  })
  function update(next) {
    if (state?.me.id !== next.me.id || state?.duel?.id !== next.duel?.id) close()
    state = next
    const p = state.me
    root.hidden = !!(p.jail || p.death || p.trip)
    const nextLayout = [innerWidth, innerHeight, !!p.room, pad.hidden, pad.dataset.shape, document.body.className].join('/')
    if (layout !== nextLayout) {
      layout = nextLayout
      place()
    }
    if (!list.hidden) {
      paint()
      const dial = list.querySelector('[data-taunt] .art')
      if (dial) cooldownDial(dial, p, taunt.key, state.now)
      const focus = list.querySelector('[data-meditation] .art')
      if (focus) cooldownDial(focus, p, meditation.key, state.now)
    }
  }
  update.execute = execute
  return update
}
