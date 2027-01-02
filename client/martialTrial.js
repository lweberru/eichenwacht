import { activeBonuses, pathForAction, themes } from './specializations.js'
import { paths } from './masteries.js'
import { abilityKey, bindAbility, defaultAction, keyChoices } from './abilityKeys.js'
import { pages, commandInfo } from './bindings.js'
import { runeNames } from './runeLore.js'
import {
  chapterOf, schoolOf, schools, schoolIds, learnedIn, rackCategories, comboBadge, currentArt,
  activeSchool, artLayout, favoriteLimit, artCooldown as cooldownFor, artStatus,
} from './martialRack.js'
import { hasSource, language, t } from './i18n.js'
import { art as illustration } from './itemArt.js'
import { courses, teacherFor, inClass, manualSource } from './academy.js'
import { instructors, practiceTargets } from './martialGrounds.js'
import { direction } from './routes.js'
import { catalog } from './martialEconomy.js'
import { arts, martialItems, schoolRank, availableSupply } from './martial.js'
import { names, dist, skills, spells } from './world.js'
import { rank, weapons } from './progression.js'
import { castBufferMs, remaining } from './combat.js'
import { atMaster, herbList, lessonCost, mageStats, spellEntry, counterHint } from './grimoire.js'

const sections = {
  Kampf: 'M12 2l2 7 6-2-4 6 5 3-7 1-2 5-2-5-7-1 5-3-4-6 6 2z',
  'Heilung & Schutz': 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  Rest: 'M12 2l8 6-8 14L4 8zM4 8h16M9 8l3 14 3-14',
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
const ids = Object.values(schoolIds).flat()
const entries = { ...arts, ...spells }
const pathLabel = id => paths[pathForAction(id)]?.[0] || 'Universell'
const magicChapters = Object.fromEntries(rackCategories)
const sectionOf = id => arts[id]?.section ?? magicChapters[chapterOf(id)]
const sectionGroup = Object.fromEntries(ids.map(id => [sectionOf(id), schoolOf(id)]))
const seconds = ms => +(Math.max(0, ms) / 1000).toFixed(2) + ' s'
const timer = ms => (Math.max(0, ms) / 1000).toFixed(1).replace('.', ',') + ' s'
const icon = path => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>'
function text(el, value) {
  if (el.textContent !== value && !hasSource(el, value)) el.textContent = value
}

export function trialPanel(send, getTarget, aimArt, cancelAim, openPage, notice, aim, cast, martial = true) {
  if (martial) Object.assign(names, martialItems, runeNames)
  const box = document.createElement('section')
  box.id = 'martial-book'
  box.innerHTML = `
      <button data-mentor aria-expanded="false"></button>
      <section class="lesson" hidden>
        <div class="teacher-face"></div><strong></strong><p></p>
        <div class="steps"></div>
        <small></small>
        <select data-tuition aria-label="Unterricht auswählen"></select>
      </section>
      <section data-alrik class="lesson" hidden>
        <strong></strong><p></p>
        <select aria-label="Unterricht auswählen"></select>
        <details class="ui-fold"><summary>Regeln · Treffer, Gelände & Zutaten</summary>
          <p>Grundangriff mit Stab kostet 5 Mana. Angriffszauber wirken auf das Ziel oder in Blickrichtung. Feuer schmilzt Eis und entzündet Bäume. Frost löscht Brände und friert Wasser.</p>
          <p>Bäume liefern Glutharz, Eisenadern Mondsplitter, Angeln Flusstau.</p>
          ${herbList()}
        </details>
      </section>
      <div class="chapters"></div>
      <div class="book-count"></div>
      <div class="techniques"></div>
      <div class="entry">
        <strong></strong>
        <button class="book-path" data-go="mastery" hidden></button>
        <div class="book-neutral" hidden>Keiner Spezialisierung zugeordnet</div>
        <p></p>
        <div class="spell-values" translate="no" hidden></div>
        <div class="timing"></div>
        <div class="supplies"></div>
        <div class="source"></div>
        <div class="book-tools">
          <button data-favorite></button>
          <select data-replace-favorite hidden aria-label="Favorit ersetzen"></select>
          <button data-bind-art>Belegen</button>
          <select data-ability-key translate="no" aria-label="Direkttaste" title="Direkttaste"></select>
          <div data-key-change hidden>
            <span data-key-message role="status" translate="no"></span>
            <button type="button" data-key-cancel>Abbrechen</button>
            <button type="button" data-key-accept>Taste übernehmen</button>
          </div>
        </div>
        <button data-drill="lesson-">Vorführen & üben</button>
        <button data-staff hidden>Zauberstab anlegen</button>
        <button data-tree hidden>Baum entzünden · Karmaverlust</button>
        <select data-art-team aria-label="Teammitglied wählen" hidden></select>
      </div>
      <div class="commands">
        <button data-art><span></span><small></small></button>
      </div>`
  const find = selector => box.querySelector(selector)
  const pathLink = find('.book-path'), neutral = find('.book-neutral')
  const use = find('[data-art]'), heading = find('.book-count')
  const title = find('.entry strong'), info = find('.entry p'), timing = find('.timing')
  const supplies = find('.supplies'), team = find('[data-art-team]'), tree = find('[data-tree]')
  const tabs = {}, choices = {}, remembered = { magic: 'fire', melee: 'N01', ranged: 'F01' }
  const favorite = find('[data-favorite]'), bind = find('[data-bind-art]')
  const direct = find('[data-ability-key]'), change = find('[data-key-change]')
  const commands = { ...pages, interact: 'Interagieren', torch: 'Fackel', ride: 'Reittier', steal: 'Diebstahl' }
  const ownerName = owner => t(entries[owner]?.name || (owner === 'magic' ? schools[schoolOf(selected)] : commands[owner] || commandInfo(owner)?.title))
  let shown, shownLanguage, pending
  function cancelChange() {
    pending = null
    change.hidden = true
    direct.value = abilityKey(current.me,selected,true)
  }
  function save(key,owner) {
    if (!bindAbility(current.me,selected,key,owner))
      notice('Taste konnte nicht dauerhaft gespeichert werden.', 'bad')
    cancelChange()
    update(current)
  }
  direct.onchange = () => {
    const key = direct.value
    direct.blur()
    if (!shown) return
    const conflict = shown.taken.find(row => row.key === key)
    if (!conflict) return save(key)
    pending = conflict
    change.hidden = false
    const hint = entries[conflict.owner]
      ? 'Die bisherige Fähigkeit kannst du im Buch neu belegen.'
      : 'Taste entfernen stellt die Standardfunktion wieder her.'
    find('[data-key-message]').textContent = key + ' · ' + ownerName(conflict.owner) + ' → ' + ownerName(selected) + '. ' + t(hint)
    find('[data-key-cancel]').focus({ preventScroll: true })
    change.scrollIntoView({ block: 'nearest' })
  }
  find('[data-key-accept]').onclick = () => {
    if (pending) save(pending.key,pending.owner)
  }
  find('[data-key-cancel]').onclick = cancelChange
  change.onkeydown = e => {
    if (e.key === 'Escape') cancelChange()
    if (['Escape','Enter',' '].includes(e.key)) e.stopPropagation()
  }
  function showKeys(p, learned) {
    direct.hidden = !learned
    if (!learned) {
      shown = null
      if (pending) cancelChange()
      return
    }
    const options = keyChoices(p,selected)
    if (shown === options && shownLanguage === language()) return
    shown = options
    shownLanguage = language()
    cancelChange()
    direct.title = t('Direkttaste')
    direct.setAttribute('aria-label',direct.title)
    const key = abilityKey(p,selected,true)
    const restore = key && defaultAction(key)
    direct.replaceChildren(new Option(key ? t('Taste entfernen') + (restore ? ' → ' + ownerName(restore) : '') : t('Taste wählen'), ''))
    if (key) direct.add(new Option(t('Taste') + ' · ' + key, key))
    function group(name, style) {
      const row = document.createElement('optgroup')
      row.label = t(name)
      row.className = style
      direct.append(row)
      return row
    }
    const free = group('Frei','free')
    for (const k of options.free) free.append(new Option(k,k))
    const taken = group('Belegt','taken')
    for (const {key:k,owner} of options.taken) taken.append(new Option(k + ' · ' + ownerName(owner),k))
    const locked = group('Gesperrt','locked')
    locked.disabled = true
    for (const [k,name] of [
      ['WASD','Bewegung'], [t('Leertaste'),'Angriff'], ['⇧','Laufen & Sprinten'],
      ['← ↑ ↓ →','Kamera'], ['1–8','Schnellplätze und Spezialangriffe'],
      ['0','Schnelltasten'], ['9','Team'], ['Enter','Chat'], ['Esc','Schließen'],
      ...(options.voice ? [['X','Push-to-Talk']] : []),
    ]) {
      const option = new Option(k + ' · ' + t(name), k)
      option.disabled = true
      locked.append(option)
    }
    direct.value = key
  }
  const replace = find('[data-replace-favorite]')
  replace.onchange = () => {
    const to = replace.value
    replace.value = ''
    replace.blur()
    if (to) send({ op: 'favorites', action: 'replace', group: schoolOf(selected), art: selected, to })
  }
  const face = find('.teacher-face')
  favorite.onclick = () => {
    const group = schoolOf(selected)
    send({ op: 'favorites', action: favorite.getAttribute('aria-pressed') === 'true' ? 'remove' : 'add', group, art: selected })
  }
  const tuition = find('[data-tuition]')
  const mentor = find('[data-mentor]'), lesson = find('.lesson'), source = find('.source')
  const speech = find('.lesson p'), guide = find('.lesson strong'), stats = find('.lesson small')
  let current, selected, visiting, membersKey, lastFocus
  const alrik = find('[data-alrik]'), lessons = find('[data-alrik] select')
  const staff = find('[data-staff]')
  const magicSkills = schoolIds.magic
  lessons.add(new Option('Alriks Unterricht', ''))
  for (const id of magicSkills) lessons.add(new Option('', id))
  lessons.onchange = () => {
    if (lessons.value) select(lessons.value)
    lessons.blur()
    use.scrollIntoView({ block: 'nearest' })
  }
  staff.onclick = () => send({ op: 'weapon', item: 'magic', group: 'magic' })
  const steps = [0, 1, 2].map(n => {
    const b = document.createElement('button')
    b.onclick = () => select(courses[visiting].steps[n][0])
    find('.steps').append(b)
    return b
  })
  mentor.onclick = () => {
    if (schoolOf(selected) === 'magic') {
      visiting = visiting ? null : 'magic'
      return update(current)
    }
    const teacher = teacherFor(arts[selected].group)
    if (!visiting && inClass(current.me, teacher)) return send({ op: 'act', key: 0, id: teacher.id })
    visiting = visiting ? null : teacher.group
    update(current)
  }

  tuition.onchange = () => {
    if (!tuition.value) return
    select(tuition.value)
    tuition.blur()
    use.scrollIntoView({ block: 'nearest' })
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
      for (const id of schoolIds[group]) {
        if (arts[id].learn.gold) tuition.add(new Option('', id))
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


  function select(id) {
    shown = null
    selected = id
    const lessonButton=find('[data-drill]')
    lessonButton.dataset.drill='lesson-'+id
    lessonButton.hidden=!!current.duel
    const school = schoolOf(id)
    if (learnedIn(current.me, school).includes(id)) remembered[school] = id
    update(current)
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
    const path = pathForAction(id)
    if (path) b.style.setProperty('--path', themes[path][0])
    const label = martial ? '<em class="book-way">' + pathLabel(id) + '</em>' : ''
    b.innerHTML = illustration(id) + '<span>' + entries[id].name + label + '</span><small></small>'
    b.onclick = () => {
      select(id)
      // A long chapter can push the action below the fold on a tablet.
      use.scrollIntoView({ block: 'nearest' })
    }
    find('.techniques').append(b)
    choices[id] = b
  }
  team.onchange = () => {
    team.blur()
    update(current)
  }
  tree.onclick = () => aimArt('F03')
  use.onclick = () => {
    if (schoolOf(selected) === 'magic') {
      if (!current.me.book.includes(selected)) return send({ op: 'learn', spell: selected })
      openPage('')
      return cast(selected)
    }
    if (!current.me.arts.includes(selected)) return send({ op: 'learnArt', art: selected })
    activate(selected, true)
  }

  // The rack, hotbar and keyboard never open the book or trigger a purchase.
  function activate(id, fromBook = false) {
    const { me: p, now, artActions } = current
    if (p.death || p.jail || p.trip || !p.arts?.includes(id)) return
    const focus = getTarget()
    const art = currentArt(current, id, focus)
    const reason = artStatus(p, id, now, art).reason
    const own = artActions.find(a => !a.active && a.from === p.id && arts[a.id])
    const problem = reason || (own && arts[own.id].name) || (!current.autoRecovery && current.cool > castBufferMs && timer(current.cool))
    if (problem) return notice(art.name + ' · ' + problem, 'bad')
    remembered[art.group] = id
    cancelAim()
    if (box.isConnected) openPage('')
    if (art.target === 'ground') return aimArt(id)
    let info = {}
    if (art.target === 'enemy') info = aim(focus, art.range ?? weapons[p.weapon].range)
    else if (art.target === 'ally') {
      const mate = fromBook ? team.value : allies(current).find(q => q.id === focus)?.id
      info = mate ? { id: mate } : aim()
    } else if (art.target === 'area' || id === 'F04') info = { id: focus }
    send({ op: 'art', art: id, ...info })
  }

  function allies(state) {
    return state.entities.filter(q => q.type === 'player' && q.id !== state.me.id && !q.away &&
      (state.party?.members.some(m => m.id === q.id) || (q.side && q.side === state.duel?.side)))
  }

  function pickTeam(state, art) {
    const members = allies(state)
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

  function updateBook(state, school) {
    const { me: p, now } = state
    const section = sectionOf(selected)
    const path = martial && pathForAction(selected)
    pathLink.hidden = !path
    neutral.hidden = !martial || !!path
    if (path) {
      const sectionKey = 'inspect.' + selected
      if (pathLink.dataset.section !== sectionKey) {
        pathLink.dataset.section = sectionKey
        pathLink.style.setProperty('--path', themes[path][0])
      }
      text(pathLink, t('Spezialisierung') + ' · ' + t(pathLabel(selected)) + ' ›')
    }
    const learnedIds = learnedIn(p, school)
    const learned = learnedIds.includes(selected)
    const count = schoolIds[school].filter(id => learnedIds.includes(id)).length
    const equipped = weapons[p.weapon]?.group === school
    const favorites = Object.values(artLayout(p, school)).flat()
    const pinned = favorites.includes(selected)
    text(heading, section + ' · ✓ ' + count + '/' + schoolIds[school].length + ' erlernt · ★ ' + favorites.length + '/' + favoriteLimit + ' Favoriten')
    replace.hidden = !learned || pinned || favorites.length < favoriteLimit
    replace.disabled = !!state.combat
    if (!replace.hidden && replace.dataset.ids !== favorites.join(',')) {
      replace.dataset.ids = favorites.join(',')
      replace.replaceChildren(new Option('★ Favorit ersetzen …', ''),
        ...favorites.map(id => new Option(entries[id].name, id)))
    }
    favorite.hidden = !learned || !replace.hidden
    favorite.disabled = !!state.combat
    favorite.setAttribute('aria-pressed', String(pinned))
    text(favorite, pinned ? '★ Favorit' : '☆ Favorit')
    favorite.title = pinned ? 'Aus Favoriten entfernen' : 'Als Favorit hinzufügen'
    showKeys(p,learned)
    bind.hidden = !learned || !equipped
    if (bind.hidden) delete bind.dataset.pin
    else bind.dataset.pin = selected
    for (const [name, tab] of Object.entries(tabs)) {
      tab.hidden = sectionGroup[name] !== school
      tab.setAttribute('aria-pressed', String(name === section))
    }
    for (const [id, b] of Object.entries(choices)) {
      b.hidden = sectionOf(id) !== section
      if (b.hidden) continue
      if (school !== 'magic') comboBadge(b, id, state, getTarget())
      const wait = school === 'magic' ? remaining(p, id, now) : cooldownFor(p, id, now)
      const known = learnedIds.includes(id)
      b.setAttribute('aria-pressed', String(selected === id))
      b.classList.toggle('known', !!known)
      b.classList.toggle('favorite', favorites.includes(id))
      if (known && equipped) b.dataset.drag = id
      else delete b.dataset.drag
      const bonus = known ? activeBonuses(p, id, language()) : []
      b.classList.toggle('path-boost', !!bonus.length)
      const hint = martial ? [t(pathLabel(id)), ...bonus.map(v => t(v))].join(' · ') : ''
      if (b.title !== hint) b.title = hint
      const marker = !known ? 'R' + (entries[id].rank ?? entries[id].level) : favorites.includes(id) ? '★' : '✓'
      const key = known && abilityKey(p,id)
      text(b.lastElementChild, known && wait ? timer(wait * 1000) : key ? marker + ' ' + key : marker)
    }
  }

  const values = find('.spell-values')
  function describe(p, description, learned, details = '') {
    const bonus = learned ? activeBonuses(p, selected, language()) : []
    text(info, description)
    text(values, [details, ...bonus.map(v => '✦ ' + t(v))].filter(Boolean).join(' · '))
    values.hidden = !values.textContent
  }

  function showSpell(state) {
    const p = state.me
    lesson.hidden = team.hidden = tree.hidden = true
    alrik.hidden = visiting !== 'magic'
    mentor.setAttribute('aria-expanded', String(!alrik.hidden))
    text(mentor, (alrik.hidden ? '▾ ' : '▴ ') + 'Alrik · Lichtfurt · ' + (atMaster(state) ? 'Unterricht' : 'Magie ' + rank(p, 'magic')))
    if (!alrik.hidden) {
      text(find('[data-alrik] strong'), mageStats(p))
      text(find('[data-alrik] p'), atMaster(state) ? 'Alriks Unterricht · ' + (p.bag.gold || 0) + ' Gold'
        : 'Alrik lehrt neue Sprüche südlich des Brunnens in Lichtfurt.')
      for (const option of lessons.options) {
        const id = option.value
        if (!id) continue
        const s = spells[id], known = p.book.includes(id)
        text(option, (known ? '✓ ' : '') + s.name + ' · Rang ' + s.level + (known ? '' : ' · ' + lessonCost(p, s)))
      }
      lessons.value = selected
    }
    const entry = spellEntry(state, selected, document.body.classList.contains('touch'))
    text(title, entry.title)
    describe(p, entry.description, p.book.includes(selected), entry.details)
    text(timing, entry.timing)
    text(supplies, entry.supplies)
    text(source, entry.source)
    staff.hidden = p.weapon === 'magic'
    staff.disabled = !!state.combat
    use.disabled = entry.disabled
    if (use.dataset.art !== selected) use.dataset.art = selected
    use.classList.remove('aiming')
    if (use.dataset.combo) use.dataset.combo = ''
    text(use.firstElementChild, entry.action)
    text(use.lastElementChild, entry.hint)
  }

  function update(state) {
    current = state
    const { me: p, artActions, now } = state
    if (!box.isConnected) return
    if (p.death || p.jail || p.trip) return openPage('')
    const school = schoolOf(selected)
    updateBook(state, school)
    if (school === 'magic') return showSpell(state)
    alrik.hidden = staff.hidden = true
    const group = weapons[p.weapon]?.group
    const art = currentArt(state, selected, getTarget()), learned = p.arts.includes(selected)
    const ranged = art.group === 'ranged'
    const have = learned ? rank(p, p.weapon) : schoolRank(p, art)
    const cost = Object.entries(learned ? art.cost : art.learn)
    const short = cost.find(([k, n]) => availableSupply(p, k) < n)
    const cooldown = cooldownFor(p, selected, now)
    const own = artActions.find(a => !a.active && a.from === p.id && arts[a.id])
    const stunned = p.stunnedUntil > now
    team.hidden = art.target !== 'ally'
    const ally = !team.hidden && pickTeam(state, art)
    showTeacher(p, art.group)
    const range = art.range ?? (art.target === 'enemy' && group === art.group ? weapons[p.weapon].range : null)
    const radius = art.radius ? ' · Radius ' + art.radius + ' m' : ''
    const duration = art.windup + (art.travel || 0) + (art.interval || 0) * ((art.hits || 1) - 1)
    const reach = range ? ' · ' + (art.min ? art.min + '–' : '') + range + ' m' : ''
    text(title, art.name + ' · Rang ' + art.rank)
    describe(p, art.description, learned)
    text(timing, [targetNames[art.target] + reach + radius, art.sp + ' AU', art.cooldown + ' s Pause',
      (duration ? seconds(duration) : 'Sofort') + ' + ' + seconds(art.recovery) + ' Erholung',
      counterHint(selected, art.windup)].filter(Boolean).join(' · ').replaceAll('.', ','))
    const items = learned ? cost : [...cost, ...Object.entries(art.cost)]
    text(supplies, items.map(([k, n]) => names[k] + ' ' + availableSupply(p, k) + '/' + n +
      (p.artSupplies?.[k] ? ' (' + p.artSupplies[k] + ' gebunden)' : '')).join(' · '))
    const sources = Object.keys(art.cost).map(key => {
      const r = catalog(true).recipes[key]
      return r ? skills[r.skill] + ' · Rang ' + (r.level || 0) : ''
    }).filter(Boolean)
    text(source, !learned ? (art.learn.gold ? 'Unterricht bei ' + teacherFor(art.group).name + ' in Lichtfurt' :
      manualSource(art)) : sources.length ? 'Markt oder ' + [...new Set(sources)].join(' / ') : '')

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
    else if (learned && !state.autoRecovery && state.cool > castBufferMs) reason = timer(state.cool)
    tree.hidden = selected !== 'F03' || !learned
    tree.disabled = use.disabled = !!reason
    if (use.dataset.art !== selected) use.dataset.art = selected
    comboBadge(use, selected, state, getTarget())
    use.classList.toggle('aiming', own?.id === selected)
    if (own?.id === selected)
      use.style.setProperty('--progress', 100 * (now - own.at) / Math.max(1, own.until - own.at) + '%')
    const action = learned ? (ally?.name || art.sp + ' AU · ' + targetNames[art.target]) :
      art.learn.gold ? 'Lernen · ' + art.learn.gold + ' Gold' : 'Lehrbuch lesen'
    text(use.firstElementChild, learned ? 'Ausführen · ' + art.name : art.name)
    text(use.lastElementChild, reason || action)
  }

  return {
    target: getTarget,
    show(main, group, instructor, lessonId) {
      cancelAim()
      visiting = instructor ? group : null
      let id = lessonId || remembered[group]
      if (instructor && group === 'magic') {
        id = magicSkills.find(key => !current.me.book.includes(key)) || id
      } else if (instructor) {
        const target = practiceTargets.find(o => o.group === group)
        const log = current.me.artPractice?.[target.id]
        id = courses[group].steps.find(([key]) => !log?.[key])?.[0] || id
      }
      main.append(box)
      select(id)
      if (lessonId) use.scrollIntoView({ block: 'nearest' })
    },
    activate,
    teach(id) {
      const teacher = instructors.find(o => o.id === id)
      if (teacher) openPage('magic', undefined, null, { school: teacher.group, instructor: id })
    },
    remove() {
      box.remove()
      if (martial) for (const key of Object.keys({ ...martialItems, ...runeNames })) delete names[key]
    },
    use() {
      const school = activeSchool(current.me)
      if (school && !cancelAim()) activate(remembered[school])
    },
    close: () => box.remove(),
    update,
  }
}
