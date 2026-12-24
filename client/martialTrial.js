import { comboBadge, currentArt, activeSchool, artLayout, artCooldown as cooldownFor, schools as books } from './martialRack.js'
import { hasSource } from './i18n.js'
import { art as illustration } from './itemArt.js'
import { courses, teacherFor, inClass, manualSource } from './academy.js'
import { instructors, practiceTargets } from './martialGrounds.js'
import { direction } from './routes.js'
import { catalog } from './martialEconomy.js'
import { arts, martialItems, schoolRank, availableSupply } from './martial.js'
import { names, dist, skills } from './world.js'
import { rank, weapons } from './progression.js'
import { remaining, castBufferMs } from './combat.js'

const sections = {
  Kampfkunst: 'M3 3l5 1 11 12-3 3L4 8zM14 20l6-6m-2 4 3 3M14 7l2-3 5-1-1 5-3 2M8 13l-4 4 3 3 4-4M3 14l7 7M3 21l3-3',
  Verteidigung: 'M12 2l9 4v5q0 7-9 11Q3 18 3 11V6zM12 5v13M6 9h12',
  Beherrschung: 'M9 10l5-6a4 4 0 0 1 6 6l-5 5M15 14l-5 6a4 4 0 0 1-6-6l5-5M8 16l8-8',
  Kriegskunst: 'M5 22V2m0 3c6-5 9 2 15-1l-2 5 2 5c-6 3-9-4-15 1',
  Schießkunst: 'M12 2v5m0 10v5M2 12h5m10 0h5M5 9a8 8 0 1 1 0 6M8 16 21 3m-6 1 6-1-1 6',
  Spezialmunition: 'M3 21 19 5M14 5l7-2-2 7zM3 21l1-6 4-4v5h5l-4 4z',
  Jagdtechnik: 'M3 7l4 4 5-6 5 6 4-4M3 7v9l9 5 9-5V7M12 17v4M7 15l5 2 5-2',
  Waldläufer: 'M3 14Q3 4 21 3q0 18-14 16M2 22 16 8m-7 7V9m0 6h6',
}
const targetNames = { ally: 'Teammitglied', self: 'Selbst', enemy: 'Gegner', area: 'Umkreis', ground: 'Boden' }
const ids = Object.keys(arts).sort()
const sectionOf = id => arts[id].section
const sectionGroup = Object.fromEntries(ids.map(id => [sectionOf(id), arts[id].group]))
const seconds = ms => +(Math.max(0, ms) / 1000).toFixed(2) + ' s'
const timer = ms => (Math.max(0, ms) / 1000).toFixed(1).replace('.', ',') + ' s'
const icon = path => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>'
function text(el, value) {
  if (el.textContent !== value && !hasSource(el, value)) el.textContent = value
}

export function trialPanel(send, getTarget, aimArt, cancelAim, openPage, notice, aim) {
  Object.assign(names, martialItems)
  const box = document.createElement('section')
  box.id = 'martial-trial'
  box.innerHTML = `
    <button data-book aria-expanded="false" aria-controls="trial-pages">
      ${icon('M2 4q6-2 10 2 4-4 10-2v15q-6-2-10 2-4-4-10-2zM12 6v15M5 8l4 1M5 12l4 1M15 9l4-1M15 13l4-1')}
      <strong></strong><small>Alt+K</small>
    </button>
    <div id="trial-pages" hidden>
      <div class="schools"></div>
      <button data-mentor aria-expanded="false"></button>
      <section class="lesson" hidden>
        <div class="teacher-face"></div><strong></strong><p></p>
        <div class="steps"></div>
        <small></small>
        <select data-tuition aria-label="Unterricht auswählen"></select>
      </section>
      <div class="chapters"></div>
      <div class="techniques"></div>
      <div class="entry">
        <strong></strong>
        <p></p>
        <div class="timing"></div>
        <div class="supplies"></div>
        <div class="source"></div>
        <div class="book-tools">
          <button data-favorite></button>
          <button data-bind-art>Belegen</button>
        </div>
        <button data-tree hidden>Baum entzünden · Karmaverlust</button>
        <select aria-label="Teammitglied wählen" hidden></select>
      </div>
    </div>
    <output hidden></output>
    <div class="commands">
      <button data-art><span></span><small></small></button>
      <button data-will title="Willenskraft · Betäubung, Fesselung und Verlangsamung lösen. 2 s Schutz, 90 s Pause.">
        ${illustration('will')}<small>Willenskraft</small>
      </button>
    </div>`
  document.querySelector('#hud').append(box)
  const find = selector => box.querySelector(selector)
  const book = find('[data-book]'), pages = find('#trial-pages'), heading = find('[data-book] strong')
  const use = find('[data-art]'), will = find('[data-will]'), status = find('output')
  const title = find('.entry strong'), info = find('.entry p'), timing = find('.timing')
  const supplies = find('.supplies'), team = find('.entry select'), tree = find('[data-tree]')
  const schools = {}, tabs = {}, choices = {}, remembered = { melee: 'N01', ranged: 'F01' }
  const favorite = find('[data-favorite]'), bind = find('[data-bind-art]')
  const face = find('.teacher-face')
  favorite.onclick = () => {
    const group = arts[selected].group
    send({ op: 'favorites', action: favorite.getAttribute('aria-pressed') === 'true' ? 'remove' : 'add', group, art: selected })
  }
  const tuition = find('[data-tuition]')
  const mentor = find('[data-mentor]'), lesson = find('.lesson'), source = find('.source')
  const speech = find('.lesson p'), guide = find('.lesson strong'), stats = find('.lesson small')
  let current, lastGroup, selected, membersKey, lastFocus, visiting
  const steps = [0, 1, 2].map(n => {
    const b = document.createElement('button')
    b.onclick = () => select(courses[visiting].steps[n][0])
    find('.steps').append(b)
    return b
  })
  mentor.onclick = () => {
    const teacher = teacherFor(arts[selected].group)
    if (!visiting && inClass(current.me, teacher)) return send({ op: 'act', key: 0, id: teacher.id })
    visiting = visiting ? null : teacher.group
    update(current)
  }

  tuition.onchange = () => {
    if (!tuition.value) return
    select(tuition.value)
    tuition.blur()
    pages.scrollTop = pages.scrollHeight
  }
  function showTeacher(p, group) {
    const teacher = teacherFor(group)
    const course = courses[group]
    const nearby = inClass(p, teacher)
    if (visiting !== group) visiting = null
    const location = p.room || p.instance ? 'Lichtfurt' : direction(p, teacher) + ' · ' + Math.ceil(dist(p, teacher)) + ' m'
    text(mentor, (visiting ? '▴ ' : '▾ ') + teacher.name + ' · ' + course.site + ' · ' + (nearby ? 'Unterricht' : location))
    lesson.hidden = !visiting
    mentor.setAttribute('aria-expanded', String(!!visiting))
    if (!visiting) return
    if (tuition.dataset.schoolList !== group) {
      face.innerHTML = illustration(teacher.id)
      tuition.dataset.schoolList = group
      tuition.replaceChildren(new Option('Alle 13 Unterrichtseinheiten', ''))
      for (const id of ids) {
        const a = arts[id]
        if (a.group === group && a.learn.gold) tuition.add(new Option('', id))
      }
    }
    for (const option of tuition.options) {
      const id = option.value, a = arts[id]
      if (a) text(option, (p.arts.includes(id) ? '✓ ' : '') + a.name + ' · Rang ' + a.rank + ' · ' + a.learn.gold + ' Gold')
    }
    tuition.value = arts[selected].learn.gold ? selected : ''
    const target = practiceTargets.find(o => o.group === group)
    const log = p.artPractice?.[target.id]
    const next = course.steps.find(([id]) => !log?.[id])
    text(guide, course.intro + ' · Lichtfurt')
    text(speech, (course.steps.find(([id]) => id === selected) || next)?.[1] || course.done)
    course.steps.forEach(([id], i) => {
      text(steps[i], (log?.[id] ? '✓ ' : '') + arts[id].name)
      steps[i].setAttribute('aria-pressed', String(id === selected))
    })
    text(stats, target.name + ' · ' + (log?.hits || 0) + '/' + (log?.tries || 0) + ' Treffer · ' +
      (log?.crits || 0) + ' kritisch · ' + (log?.total || 0) + ' Schaden direkt. Nur die ersten 5 Treffer zählen fürs Training.')
  }


  function open(on) {
    pages.hidden = !on
    book.setAttribute('aria-expanded', String(on))
    box.classList.toggle('open', on)
    if (on) {
      openPage('')
      cancelAim()
      update(current)
    }
  }
  function select(id) {
    selected = id
    remembered[arts[id].group] = id
    update(current)
  }
  for (const [group, name] of Object.entries(books)) {
    const b = document.createElement('button')
    b.dataset.school = group
    b.textContent = name
    b.onclick = () => group === 'magic' ? openPage('magic') : select(remembered[group])
    find('.schools').append(b)
    schools[group] = b
  }
  for (const [section, path] of Object.entries(sections)) {
    const b = document.createElement('button')
    b.dataset.section = section
    b.innerHTML = icon(path) + section
    b.onclick = () => select(ids.find(id => sectionOf(id) === section))
    find('.chapters').append(b)
    tabs[section] = b
  }
  for (const id of ids) {
    const b = document.createElement('button')
    b.dataset.pick = id
    b.innerHTML = illustration(id) + '<span>' + arts[id].name + '</span><small></small>'
    b.onclick = () => select(id)
    find('.techniques').append(b)
    choices[id] = b
  }
  book.onclick = () => {
    if (pages.hidden && activeSchool(current.me)) select(remembered[activeSchool(current.me)])
    open(pages.hidden)
  }
  will.onclick = () => send({ op: 'will' })
  team.onchange = () => {
    team.blur()
    update(current)
  }
  tree.onclick = () => {
    open(false)
    aimArt('F03')
  }
  use.onclick = () => {
    cancelAim()
    if (!current.me.arts?.includes(selected)) return send({ op: 'learnArt', art: selected })
    const { target } = arts[selected]
    if (target === 'ground') {
      open(false)
      return aimArt(selected)
    }
    let info = {}
    if (target === 'enemy') info = aim(getTarget(), arts[selected].range ?? weapons[current.me.weapon].range)
    else if (target === 'ally') info = team.value ? { id: team.value } : aim()
    else if (target === 'area' || selected === 'F04') info = { id: getTarget() }
    send({ op: 'art', art: selected, ...info })
    open(false)
  }

  function pickTeam(state, art) {
    const members = state.entities.filter(q => q.type === 'player' && q.id !== state.me.id && !q.away &&
      (state.party?.members.some(m => m.id === q.id) || (q.side && q.side === state.duel?.side)))
    const key = members.map(m => m.id).join(',')
    const focus = getTarget()
    if (key !== membersKey) {
      const previous = team.value
      team.replaceChildren(new Option('Ohne Ziel', ''), ...members.map(m => new Option(m.name, m.id)))
      team.value = members.some(m => m.id === previous) ? previous : ''
      membersKey = key
    }
    if (lastFocus !== focus && members.some(m => m.id === focus)) team.value = focus
    lastFocus = focus
    const chosen = members.find(m => m.id === team.value)
    if (!chosen) return { name: 'Ohne Ziel' }
    if (dist(state.me, chosen) > art.range) return { error: 'Zu weit entfernt · ' + art.range + ' m' }
    return { name: chosen.name }
  }

  function update(state) {
    current = state
    const { me: p, artActions, now } = state
    box.hidden = !!(p.death || p.jail || p.trip)
    if (box.hidden) {
      if (!pages.hidden) open(false)
      return
    }
    const group = weapons[p.weapon]?.group
    box.classList.toggle('staff', !activeSchool(p))
    if (!selected || lastGroup !== group) selected = remembered[group] || remembered.melee
    lastGroup = group
    const art = currentArt(state, selected, getTarget()), learned = p.arts?.includes(selected)
    const section = sectionOf(selected)
    const ranged = art.group === 'ranged'
    const count = p.arts?.filter(id => arts[id]?.group === art.group).length || 0
    const have = learned ? rank(p, p.weapon) : schoolRank(p, art)
    const cost = Object.entries(learned ? art.cost : art.learn)
    const short = cost.find(([k, n]) => availableSupply(p, k) < n)
    const cooldown = cooldownFor(p, selected, now)
    const own = artActions.find(a => !a.active && a.from === p.id && arts[a.id])
    const shot = artActions.find(a => a.to === p.id && a.id === 'F12')
    const stunned = p.stunnedUntil > now
    const warning = []
    if (shot) warning.push('Im Visier! Deckung · ' + timer(shot.until - now))
    if (stunned) warning.push('Betäubt · ' + timer(p.stunnedUntil - now))
    if (p.rootUntil > now) warning.push('Gefesselt · ' + timer(p.rootUntil - now))
    if (p.silencedUntil > now) warning.push('Verstummt · ' + timer(p.silencedUntil - now))
    const effects = []
    if (p.fortressUntil > now) effects.push('Schildfestung · ' + timer(p.fortressUntil - now))
    if (p.cloakUntil > now) effects.push('Getarnt · ' + timer(p.cloakUntil - now))
    if (p.scoutUntil > now) effects.push('Späherblick · ' + timer(p.scoutUntil - now))
    if (p.falconUntil > now) effects.push('Falkengeist · ' + timer(p.falconUntil - now))
    if (own) effects.unshift(arts[own.id].name + ' · ' + timer(own.until - now))
    status.hidden = !warning.length && !effects.length
    status.classList.toggle('positive', !warning.length)
    text(status, [...warning, ...effects].join(' · '))
    const delay = remaining(p, 'will', now)
    will.disabled = !!delay
    will.classList.toggle('needed', stunned || p.rootUntil > now || p.slow > now)
    text(will.lastElementChild, delay ? timer(delay * 1000) : 'Willenskraft')
    text(heading, books[art.group] + ' · ' + count + '/25')

    team.hidden = art.target !== 'ally'
    const ally = !team.hidden && pickTeam(state, art)
    if (!pages.hidden) {
      showTeacher(p, art.group)
      const favorites = Object.values(artLayout(p, art.group)).flat()
      const pinned = favorites.includes(selected)
      favorite.hidden = !learned
      favorite.disabled = !!state.combat
      favorite.setAttribute('aria-pressed', String(pinned))
      text(favorite, pinned ? '★ Favorit' : '☆ Favorit')
      favorite.title = pinned ? 'Aus Favoriten entfernen' : 'Als Favorit hinzufügen'
      bind.hidden = !learned || group !== art.group
      if (bind.hidden) delete bind.dataset.pin
      else bind.dataset.pin = selected
      for (const [key, b] of Object.entries(schools)) b.setAttribute('aria-pressed', String(key === art.group))
      for (const [name, tab] of Object.entries(tabs)) {
        tab.hidden = sectionGroup[name] !== art.group
        tab.setAttribute('aria-pressed', String(name === section))
      }
      for (const [id, b] of Object.entries(choices)) {
        b.hidden = sectionOf(id) !== section
        if (b.hidden) continue
        comboBadge(b, id, state, getTarget())
        const wait = cooldownFor(p, id, now)
        const known = p.arts?.includes(id)
        b.setAttribute('aria-pressed', String(selected === id))
        b.classList.toggle('known', !!known)
        b.classList.toggle('favorite', favorites.includes(id))
        if (known && group === art.group) b.dataset.drag = id
        else delete b.dataset.drag
        text(b.lastElementChild, wait ? timer(wait * 1000) : known ? '✓' : 'R' + arts[id].rank)
      }
      const range = art.range ?? (art.target === 'enemy' && group === art.group ? weapons[p.weapon].range : null)
      const radius = art.radius ? ' · Radius ' + art.radius + ' m' : ''
      const duration = art.windup + (art.travel || 0) + (art.interval || 0) * ((art.hits || 1) - 1)
      const reach = range ? ' · ' + (art.min ? art.min + '–' : '') + range + ' m' : ''
      text(title, art.name + ' · Rang ' + art.rank)
      text(info, art.description)
      text(timing, [targetNames[art.target] + reach + radius, art.sp + ' AU', art.cooldown + ' s Pause',
        seconds(duration) + ' + ' + seconds(art.recovery) + ' Erholung'].join(' · ').replaceAll('.', ','))
      const items = learned ? cost : [...cost, ...Object.entries(art.cost)]
      text(supplies, items.map(([k, n]) => names[k] + ' ' + availableSupply(p, k) + '/' + n +
        (p.artSupplies?.[k] ? ' (' + p.artSupplies[k] + ' gebunden)' : '')).join(' · '))
      const sources = Object.keys(art.cost).map(key => {
        const r = catalog(true).recipes[key]
        return r ? skills[r.skill] + ' · Rang ' + (r.level || 0) : ''
      }).filter(Boolean)
      text(source, !learned ? (art.learn.gold ? 'Unterricht bei ' + teacherFor(art.group).name + ' in Lichtfurt' :
        manualSource(art)) : sources.length ? 'Markt oder ' + [...new Set(sources)].join(' / ') : '')
    }

    let reason
    if (stunned) reason = 'Betäubt'
    else if (learned && p.silencedUntil > now) reason = 'Verstummt'
    else if (learned && art.travel && p.rootUntil > now) reason = 'Gefesselt'
    else if (learned && group !== art.group) reason = ranged ? 'Fernwaffe wählen' : 'Nahkampfwaffe wählen'
    else if (have < art.rank) reason = 'Rang ' + have + '/' + art.rank
    else if (!learned && art.learn.gold && !inClass(p, teacherFor(art.group)))
      reason = 'Zu ' + teacherFor(art.group).name + ' gehen'
    else if (short) reason = names[short[0]] + ' fehlt'
    else if (learned && own) reason = (own.id === selected && art.stationary ? 'Stillhalten' : arts[own.id].name) + ' · ' + timer(own.until - now)
    else if (learned && p.fortressUntil > now && ['enemy', 'area', 'ground'].includes(art.target)) reason = 'Angriff gesperrt'
    else if (learned && cooldown) reason = timer(cooldown * 1000)
    else if (learned && p.sp < art.sp) reason = 'Ausdauer ' + Math.floor(p.sp) + '/' + art.sp
    else if (learned && ally?.error) reason = ally.error
    else if (learned && state.cool > castBufferMs) reason = timer(state.cool)
    tree.hidden = selected !== 'F03' || !learned
    tree.disabled = use.disabled = !!reason
    if (use.dataset.art !== selected) use.dataset.art = selected
    comboBadge(use, selected, state, getTarget())
    use.classList.toggle('aiming', own?.id === selected)
    if (own?.id === selected)
      use.style.setProperty('--progress', 100 * (now - own.at) / Math.max(1, own.until - own.at) + '%')
    const action = learned ? (ally?.name || art.sp + ' AU · ' + targetNames[art.target]) :
      art.learn.gold ? 'Lernen · ' + art.learn.gold + ' Gold' : 'Lehrbuch lesen'
    text(use.firstElementChild, art.name)
    text(use.lastElementChild, reason || action)
  }

  return {
    target: getTarget,
    show(group) {
      select(remembered[group])
      open(true)
      pages.scrollTop = 0
    },
    activate(id) {
      if (box.hidden || arts[id]?.group !== activeSchool(current.me) || !current.me.arts.includes(id)) return
      select(id)
      if (!use.disabled) return use.click()
      if (arts[id].target === 'ally') {
        open(true)
        pages.scrollTop = pages.scrollHeight
      }
      notice(arts[id].name + ' · ' + use.lastElementChild.textContent, 'bad')
    },
    teach(id) {
      const teacher = instructors.find(o => o.id === id)
      if (!teacher || !current) return
      visiting = teacher.group
      const log = current.me.artPractice?.[practiceTargets.find(o => o.group === visiting).id]
      const next = courses[visiting].steps.find(([key]) => !log?.[key])
      select(next?.[0] || remembered[visiting])
      open(true)
      pages.scrollTop = 0
    },
    remove() {
      box.remove()
      for (const key of Object.keys(martialItems)) delete names[key]
    },
    use: () => { if (!box.hidden && !cancelAim()) use.click() },
    close() {
      if (pages.hidden) return false
      open(false)
      return true
    },
    update,
  }
}
