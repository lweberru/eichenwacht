import { jobFor, jobInstruction } from './adventures.js'
import { language as uiLanguage, t } from './i18n.js'
import { jobRequirements, regionalTitle, reputationPanel } from './regionalJournal.js'
import { questHint } from './finds.js'
import { talkButton } from './dialogue.js'
import { dist, names, recipes } from './world.js'
import { patrons, taskHint, describe, direction, readyForReward } from './quests.js'
import { chapter, delivered, goalName, journeys, journeySpeaker } from './journeys.js'
import { innStories } from './tavern.js'
import { depthAt, floors } from './depths.js'

const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
// Only transport buttons use data-route. A branch is a choice within a quest.
export function journeyRequest({ item, step, branch }) {
  return { op: 'journey', series: item, step: Number(step), route: Number(branch) }
}
// Paid stories are still available to reread. Unclaimed gifts stay in the active book.
export function questHistory({me:p,voyage}) {
  const rows = []
  if (p.crown?.gift) rows.push('<button data-go="chronicle">Hauptgeschichte · Die achte Glocke</button>')
  if (voyage?.ending && voyage.gift) rows.push('<button data-go="voyage">Hauptgeschichte II · Der leere Stuhl</button>')
  for (const [i,story] of innStories.entries())
    if (p.innTales?.[i] >= story.steps.length) rows.push(story.title)
  for (const series of journeys)
    if (p.journeys?.[series.id]?.step >= series.chapters.length) rows.push(series.name)
  for (const d of floors)
    if (p.rescues?.[d.x] === 'done') rows.push('Rettungsauftrag · '+d.rescue.person)
  return rows.length ? '<details class="ui-fold quest-history" data-fame="history"><summary>Abgeschlossene Aufträge · '+
    rows.length+'</summary>'+rows.map(r=>'<div>✓ '+r+'</div>').join('')+'</details>' : ''
}

export function journal(s, dialog, art, stories, read, advanced) {
  const p = s.me
  if (s.guided) {
    const n = dialog && patrons.find(n => n.id === dialog.conversation)
    if (!n) return ''
    return talkButton(n) + (n.id === 'alrik'
      ? '<button class="meet" data-go="magic">Zauber lernen · Schriftrollen lesen</button>' : '')
  }
  const quests = p.quests || []
  const at = (n) => s.entities.find((o) => o.id === n.id) || n
  const close = (n) => dist(p, at(n)) <= 2.6
  const guide = (o) =>
    depthAt(p) ? 'An der Oberfläche · ' + Math.round(o.x) + ' / ' + Math.round(o.z) : direction(p, o)
  function detail(n, q, active) {
    if (!q) return '<p class="story">' + n.name + ' denkt nach …</p>'
    const done = active && readyForReward(q, p.bag)
    const control = (action, title, disabled = false) =>
      '<button data-op="quest" data-item="' +
      q.id +
      '" data-npc="' +
      n.id +
      '" data-action="' +
      action +
      '" ' +
      (disabled ? 'disabled' : '') +
      '>' +
      title +
      '</button>'
    return (
      '<article class="order" data-job-for="'+n.id+'" tabindex="-1"><div class="eyebrow">' +
      n.name +
      ' · ' +
      n.job +
      '　 /　 ' +
      (q.ai ? 'KI' : 'Lokal') +
      '</div><h3>' +
      escape(q.title) +
      '</h3>' +
      '<blockquote>„' +
      escape(q.speech) +
      '“</blockquote>' +
      read(n.id, q.speech, !!dialog) +
      '<div class="row">' +
      art(q.item) +
      '<div><strong>' +
      ({en:recipes[q.item]?'Craft ':'Gather ',fr:recipes[q.item]?'Fabriquer ':'Récolter ',es:recipes[q.item]?'Fabricar ':'Recoger '}[uiLanguage()] || '') +
      q.count +
      ' × ' +
      names[q.item] +
      '</strong> ' +
      (uiLanguage()!=='de' ? '' : recipes[q.item] ? 'herstellen' : 'sammeln') +
      (active ? ' · ' + q.done + '/' + q.count : '') +
      '<small>' +
      taskHint(q.item) +
      '</small></div></div>' +
      (q.hunt
        ? '<div class="row">' +
          art('sword') +
          '<div><strong>Jagd · ' +
          q.hunt.name +
          ' ' +
          q.hunt.kills +
          '/' +
          q.hunt.count +
          '</strong><small>Im markierten Revier besiegen · Radius ' +
          q.hunt.r +
          ' m · ' +
          guide(q.hunt) +
          '</small></div></div>'
        : '') +
      (q.visit
        ? '<div class="row">' +
          art('rune') +
          '<div>' +
          (q.hunt
            ? '<div class="row">' +
              art('sword') +
              '<div><strong>Jagd · ' +
              q.hunt.name +
              ' ' +
              q.hunt.kills +
              '/' +
              q.hunt.count +
              '</strong><small>Im markierten Revier besiegen · Radius ' +
              q.hunt.r +
              ' m · ' +
              guide(q.hunt) +
              '</small></div></div>'
            : '') +
          (q.visited ? '✓ ' : '') +
          (q.site || n.site).title +
          ' erkunden<small>Bis auf 6 m nähern · ' +
          guide(q.site || n.site) +
          '</small></div></div>'
        : '') +
      '<div class="row">' +
      art('gold') +
      '<div><strong>' +
      describe(q.reward) +
      '</strong><small>' +
      questHint('order') + (q.fame ? ' · +' + q.fame + ' ★ ' + n.city : '') +
      '<br>Lieferung an ' +
      n.name +
      ' · ' +
      n.city +
      '<br>' +
      guide(at(n)) +
      '</small></div></div>' +
      (active && q.done >= q.count && (p.bag[q.item] || 0) < q.count
        ? '<p>Für die Übergabe fehlt Ware im Rucksack.</p>'
        : '') +
      '<div class="orderActions">' +
      (active
        ? control('turnIn', done && !close(n) ? 'Zurück zu ' + n.name : 'Abgeben', !close(n) || !done) +
          control('cancel', 'Aufgeben')
        : control('accept', 'Auftrag annehmen', !close(n))) +
      '</div></article>'
    )
  }
  function seriesCard(series, speaker) {
    const progress = p.journeys?.[series.id]
    const ch = chapter(series, progress)
    const step = progress?.step ?? -1
    if (!ch) return ''
    const contact = patrons.find((n) => n.id === (progress ? ch.npc : series.start))
    if (speaker && contact.id !== speaker) return ''
    const available = close(contact)
    const ready = !!progress && delivered(ch, progress, p.bag)
    const receiving = speaker && progress
    const author = receiving ? contact : patrons.find((n) => n.id === journeySpeaker(series, progress))
    const line = receiving ? (ready ? ch.ready : ch.waiting) : ch.story
    const paths = series.chapters[step + 1]?.paths
    const action = (name, branch = 0) =>
      '<button data-op="journey" data-item="' +
      series.id +
      '" data-step="' +
      step +
      '" data-branch="' +
      branch +
      '" ' +
      (!available || (progress && !ready) ? 'disabled' : '') +
      '>' +
      name +
      '</button>'
    const chapters = series.chapters
      .map((_, i) => '<i class="' + (i < step ? 'past' : i === step ? 'present' : '') + '"></i>')
      .join('')
    const location = contact.name + ' · ' + contact.city + ' · ' + guide(at(contact))
    let body =
      '<article class="order journey"><div class="eyebrow">' +
      series.name +
      ' · ' +
      (progress
        ? 'Kapitel ' + (step + 1) + ' / ' + series.chapters.length
        : series.chapters.length + ' Kapitel') +
      '</div><div class="stages">' +
      chapters +
      '</div><h3>' +
      ch.title +
      '</h3><p><strong>' +
      author.name +
      '</strong> · ' +
      line +
      '</p>' +
      read(author.id, line, !!speaker || (advanced?.id === series.id && advanced.step === step))
    if (progress) {
      ch.goals.forEach((g, i) => {
        const value = progress.counts[i]
        let hint = ''
        if (g.type === 'visit') {
          const dungeon = depthAt(g.point)
          if (dungeon)
            hint =
              dungeon.name +
              ' · ' +
              (depthAt(p) === dungeon ? direction(p, g.point) : 'Eingang · ' + guide(dungeon.gate))
          else hint = guide(g.point)
        }
        if (g.type === 'goods') {
          hint = recipes[g.item] ? 'C · ' + describe(recipes[g.item].cost) : taskHint(g.item)
          hint += ' · Im Rucksack ' + (p.bag[g.item] || 0) + ' / ' + g.count
        }
        if (g.type === 'order' && value<g.count) hint = t(jobInstruction(s,g.npc))
        if (g.type === 'swim') hint = 'Abseits der Brücke ins Wasser gehen'
        const count =
          value >= g.count
            ? '✓'
            : (g.type === 'swim' ? (Math.floor(value * 10) / 10).toLocaleString(uiLanguage()) : value) +
              ' / ' +
              g.count
        body +=
          '<div class="row"><div>' +
          (g.type==='order' ? t('Persönlicher Auftrag')+' · '+contact.name : goalName(g)) +
          '<small>' +
          hint +
          '</small></div><strong>' +
          count +
          '</strong></div>'
      })
      if (ch.bonus !== undefined)
        body +=
          '<p>' +
          (progress.bonus ? '✓ ' : 'Optional · ') +
          'Ein Monster im Dungeon besiegen für ein Feuerherz</p>'
    }
    body +=
      '<div class="row">' +
      art('gold') +
      '<div><strong>' +
      describe(ch.reward) +
      '</strong><small>' +
      questHint(Math.max(step, 0) + 1 === series.chapters.length ? 'series' : 'journey') +
      '<br>' +
      (progress ? 'Übergabe' : 'Beginn') +
      ' bei ' +
      location +
      '</small></div></div>'
    const prerequisite = progress && ch.goals.find((g,i)=>g.type==='order' && progress.counts[i]<g.count)
    let controls
    if (prerequisite) {
      const job = jobFor(p,prerequisite.npc)
      const title = job?.region ? regionalTitle(job) : job?.title
      const why = job ? 'Für dieses Kapitel fehlt noch die Abgabe des persönlichen Auftrags.'
        : 'Zuerst den persönlichen Auftrag annehmen, erledigen und abgeben.'
      body += '<p translate="no">'+t(why)+'</p>'
      if (title) body += '<strong translate="no">'+escape(title)+'</strong>'
      if (job) body += jobRequirements(p,job,s.now)
      const show = job || speaker && dialog?.quest
      controls = show || available && jobInstruction(s,contact.id)==='Auftrag annehmen'
        ? '<button data-op="chapterJob" data-item="'+contact.id+'" translate="no">'+t('Persönlichen Auftrag anzeigen')+' · '+contact.name+'</button>'
        : '<button data-go="map">'+contact.name+' · '+guide(at(contact))+'</button>'
    } else if (!progress) {
      controls = action('Reihe beginnen')
    } else if (ready && !available) {
      const where = depthAt(p) ? 'Oberfläche' : direction(p, at(contact), false)
      controls = action('Zurück zu ' + contact.name + ' · ' + where)
    } else if (paths && ready) {
      body += '<p>Wähle deinen weiteren Weg. Diese Wahl bleibt bestehen.</p>'
      controls = paths.map((path, i) => action(path.choice, i)).join('')
    } else {
      controls = action(
        step + 1 === series.chapters.length ? 'Reihe abschließen' : 'Kapitel abschließen',
      )
    }
    body += '<div class="pathChoice">' + controls + '</div></article>'
    return body
  }
  const tabs =
    '<div class="bookTabs"><button data-op="journal" class="' +
    (!stories ? 'on' : '') +
    '">Einzelaufträge</button><button data-op="stories" class="' +
    (stories ? 'on' : '') +
    '">Auftragsreihen</button></div>'
  if (!dialog && stories)
    return (
      tabs +
      journeys.map((series) => seriesCard(series)).join('') +
      '<p>Helle Rauten markieren Ziele oder Dungeon-Eingänge auf der Karte.</p><button data-go="map">Weltkarte<span class="key-hint"> · M</span></button>'
    )
  if (dialog) {
    const n = patrons.find((n) => n.id === dialog.conversation)
    const q = quests.find((q) => q.npc === n.id)
    let handIns = '', chain = ''
    for (const series of journeys) {
      const card = seriesCard(series,n.id)
      if (!card) continue
      const j = p.journeys?.[series.id]
      if (j && delivered(chapter(series,j),j,p.bag)) handIns += card
      else chain += card
    }
    return (
      talkButton(n) +
      (n.id === 'alrik'
        ? '<button class="meet" data-go="magic">Zauber lernen · Schriftrollen lesen</button>'
        : '') +
      handIns + reputationPanel(s,n,dialog.quest,read) +
      chain +
      (q || !s.adventures ? detail(n,q||dialog.quest,!!q) : '') +
      '<button data-op="journal">Alle Aufträge</button>'
    )
  }
  let html =
    tabs +
    '<div class="eyebrow">' +
    quests.length +
    ' aktiv　 /　 ' +
    (p.ordersDone || 0) +
    ' abgeschlossen</div>'
  if (!quests.length)
    html +=
      '<p>Sprich mit einer Person mit goldenem Ausrufezeichen. Klicke sie an oder drücke in ihrer Nähe E. Erst ab Annahme zählt dein Fortschritt.</p>'
  for (const q of quests)
    if (!q.region) html += detail(
      patrons.find((n) => n.id === q.npc),
      q,
      true,
    )
  for (const d of floors) {
    const status = p.rescues?.[d.x]
    if (!status || status === 'done') continue
    const en = uiLanguage() === 'en'
    const { person, x, z } = d.rescue
    html += '<h3>' + (en ? 'Rescue' : 'Rettungsauftrag') +
      ' · ' + person + '</h3><p>' + d.hall + ' · X ' + x + ' / Z ' + z + '</p>'
    if (status === 'active')
      html += '<p>' + (en ? 'Use a lockpick on the gate, then speak to the prisoner.' :
        'Öffne das Tor mit einem Dietrich und sprich mit der gefangenen Person.') + '</p><small>' +
        (40 + 10 * d.grade) + (en ? ' gold · 2 lockpicks · 1 Heart of Fire' : ' Gold · 2 Dietriche · 1 Feuerherz') + '</small>'
  }
  html += '<h3>In den Städten</h3>'
  for (const n of [...patrons].sort((a, b) => dist(p, a) - dist(p, b))) {
    html +=
      '<div class="row"><div><strong>' +
      n.name +
      '</strong> · ' +
      n.city +
      '<small>' +
      n.job +
      ' · ' +
      guide(at(n)) +
      '</small></div>' +
      (close(n)
        ? '<button data-op="dialogue" data-item="' +
          n.id +
          '">Reden</button><button data-op="talk" data-item="' +
          n.id +
          '">Auftrag</button>'
        : '') +
      '</div>'
  }
  return (
    html +
    '<p>Gold markiert Kontaktpersonen, Türkis zeigt offene Erkundungsziele.</p><button data-go="map">Weltkarte<span class="key-hint"> · M</span></button>'
  )
}
