import { language } from './i18n.js'
import { profileLink } from './heroLinks.js'
import { singleReach } from './arcana.js'
import { clearShot } from './cover.js'
import {sigils} from './specializations.js'
const symbols=q=>q.specialties?.length?' '+q.specialties.map(k=>sigils[k]).join(''):''
import { lastSeconds } from './battleReview.js'
import { recoveryOffer } from './recovery.js'
import { showBadges } from './effectBadges.js'
import { duelKey } from './duels.js'
import { memberLink } from './partyMap.js'
import { dist, revivalPoint, safe } from './world.js'
import { sight } from './depths.js'

const mates = (state) => state.party?.members || []
export const teammate = (state, id) => !!id && mates(state).some((q) => q.id === id)
export const friendly = (state, id) =>
  !!id &&
  (mates(state).some((q) => q.id === id) || !!state.entities?.some((q) => q.id === id && q.guildmate))
// Hostility is personal and temporary. Karma may be hidden by a disguise.
// In a duel, sides alone decide the colour.
export const redPlayer = (state, player) => state.duel ? !!player.hostile :
  !player.teamTruce && !teammate(state, player.id) && (!!player.hostile || player.karma < 0)
export const teamProtected = (state, id) =>
  teammate(state, id) || !!state.entities?.some(o => o.id === id && o.teamTruce)
export const playerTag = (state, player) => redPlayer(state, player) ? 'outlaw' :
  state.duel || friendly(state, player.id) ? 'deliver' : 'other'
const teamButton = (text, action, id = '') =>
  '<button data-op="team" data-action="' + action + '" data-item="' + id + '">' + text + '</button>'
const nearby = state => state.nearbyPlayers || []
function canReturn(state, pack) {
  const q = state.entities.find((o) => o.id === pack.ownerId)
  return !!q && !q.away && dist(q, state.me) <= 3 && sight(state.me, q)
}
export function partyKey(state) {
  return [
    duelKey(state),
    state.party?.invite,
    state.party?.requests,
    state.nearbyTeams,
    state.party?.portal?.id,
    state.party?.portal && Math.ceil((state.party.portal.until - state.now) / 1000),
    state.me.rescued?.map((pack) => [pack.id, canReturn(state, pack)]),
    mates(state).map(({ id, name, online, away, position, specialties }) => [id, name, online, away, !!position, specialties]),
    nearby(state).map((o) => [o.id, o.name, o.invited]),
  ]
}
function joinPanel(state, lead) {
  const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const name = q => profileLink(q.person || q.local?.[0]?.id || q.id,q.name) + (q.automated ? ' (KI)' : '')
  const requests = state.party?.requests
  if (lead && requests?.length)
    return '<section class="team-requests"><h3>Beitrittsanfragen</h3>' +
      requests.map(q => '<div class="row"><div><strong>' + name(q) + '</strong>' +
        (q.reason ? '<small>' + escape(q.reason) + '</small>' : '') + '</div>' +
        teamButton('Annehmen', 'approveJoin', q.id) +
        teamButton('Ablehnen', 'rejectJoin', q.id) + '</div>').join('') + '</section>'
  const teams = state.nearbyTeams
  if (mates(state).length || !teams?.length) return ''
  const waiting = teams.some(q => q.pending)
  return '<section class="team-requests"><h3>Teams in der Nähe · 40 m</h3>' +
    teams.map(q => {
      const action = q.pending ? teamButton('Zurückziehen', 'withdrawJoin', q.pending)
        : waiting ? '' : teamButton('Beitritt anfragen', 'requestJoin', q.id)
      return '<div class="row"><div><strong>' + name(q) + '</strong>' +
        (q.local?.length > 1 ? '<small>' + q.local.slice(1).map(name).join(', ') + '</small>' : '') + '<small>' +
        (q.leader ? 'Leitung' : 'Mitglied') + ' · ' + q.size + ' / 5' +
        (q.pending ? ' · Anfrage offen' : '') + '</small></div>' + action + '</div>'
    }).join('') + '<p>Die Teamleitung entscheidet. Bleibe bis zur Antwort in der Nähe. Nach 45 Sekunden endet die Anfrage.</p></section>'
}
export function partyPanel(state) {
  const team = mates(state),
    lead = team[0]?.id === state.me.id,
    invite = state.party?.invite
  const button = teamButton
  let html = ''
  if (state.me.rescued?.length) {
    html +=
      '<h3>Geborgenes Gepäck</h3><p>Gehe bis auf 3 m an die Person heran. Das Gepäck bleibt versiegelt und geht spätestens nach zehn Minuten automatisch zurück.</p>'
    for (const pack of state.me.rescued) {
      html +=
        '<div class="row"><div>' +
        pack.name +
        '</div>' +
        (canReturn(state, pack)
          ? button('Zurückgeben', 'returnPack', pack.id)
          : '<small>Außer Reichweite</small>') +
        '</div>'
    }
  }
  if (invite)
    html +=
      '<section class="loadout"><strong>' +
      profileLink(invite.owner,invite.name) +
      (invite.automated ? ' (KI)' : '') +
      ' lädt dich ein' +
      (invite.reason ? ' · ' + invite.reason : '') +
      '</strong><p>Die Einladung gilt 45 Sekunden.</p><div class="options">' +
      button('Annehmen', 'accept', invite.id) +
      button('Ablehnen', 'decline', invite.id) +
      '</div></section>'
  html += joinPanel(state, lead)
  if (state.party?.portal && state.party.portal.until > state.now) {
    const portal = state.party.portal
    const left = Math.max(1, Math.ceil((portal.until - state.now) / 1000))
    html +=
      '<section class="loadout"><strong>◎ Teamportal · ' +
      portal.place +
      '</strong><p>Geöffnet von ' +
      profileLink(portal.owner,portal.ownerName) +
      ' · noch ' +
      left +
      ' s.</p><div class="options">' +
      button('Durch Teamportal reisen', 'portal', portal.id) +
      '</div></section>'
  }
  if (!team.length)
    html +=
      '<p>Wähle eine Figur im Umkreis des Regionschats (40 m). Deine erste Einladung gründet ein Team für bis zu fünf Personen.</p>'
  else {
    html += '<h3>Dein Team · ' + team.length + ' / 5</h3>' + team.map(memberLink).join('')
    for (const [i, q] of team.entries()) {
      html +=
        '<div class="row"><div><strong>' +
        profileLink(q.id,q.name) + symbols(q) +
        '</strong><small>' +
        (i ? 'Mitglied' : 'Leitung') +
        ' · ' +
        (q.away ? 'Offline · unbewacht' : q.online ? 'Online' : 'Offline') +
        '</small></div>' +
        (lead && i
          ? (q.online && !q.away ? button('Leitung', 'transfer', q.id) : '') +
            button('Entfernen', 'remove', q.id)
          : '') +
        '</div>'
    }
  }
  if ((!team.length || lead) && team.length < 5) {
    const people = nearby(state)
    html +=
      '<h3>Freie Figuren · 40 m</h3>' +
      (people
        .map(
          (q) =>
            '<div class="row"><div>' +
            profileLink(q.id,q.name) + (q.automated ? ' (KI)' : '') +
            '</div>' +
            (q.invited ? '<small>Eingeladen</small>' : button('Einladen', 'invite', q.id)) +
            '</div>',
        )
        .join('') || '<p>Keine freien Figuren in der Region.</p>')
  }
  html +=
    '<p>' + (team.length ? button('Team verlassen', 'leave') : button('Team gründen', 'create')) + '</p>'
  return (
    html +
    '<h3>Gemeinsam kämpfen</h3><p>Unabhängig vom Karma bleibt ihr nach dem Verlassen des Teams noch 10 Sekunden voreinander geschützt.</p><p>Ihr könnt einander weder angreifen noch bestehlen. Lege den Zauberstab an, wähle ein Teammitglied in der Leiste links oben oder auf der Karte und wirke Heilung, Lebensstrom oder Mondschutz (32 m, freie Sicht). Das Lichtgebet reicht 14 m. Chor des Lebens und Sternenwall erreichen dein Team und Gildenmitglieder bis 36 m auch hinter Deckung. Sobald du ein Monster angreifst oder dich selbst wählst, wird das Teammitglied wieder abgewählt.</p><p>In Dungeons spielt ihr automatisch in derselben Instanz. Monsterbeute und Gold kommen direkt in den Rucksack. Für deinen Anteil zählen ausgeteilter und erlittener Schaden sowie wirksame Heilung anderer. Beim Abmelden oder Figurenwechsel verlässt du das Team. Nach einem Verbindungsabbruch hast du 60 Sekunden Zeit, zurückzukehren.</p>'
  )
}

// The card follows a chosen character by ID. An invitation never changes the combat target.
export function actionsForPlayer(state, q) {
  const members = mates(state),
    mate = friendly(state, q.id)
  const d = dist(q, state.me)
  const canSee = sight(state.me, q)
  const canFight = state.rules.pvp && !state.bossTruce && !q.bossTruce && !q.teamTruce && !mate && !safe(q) && !safe(state.me) && canSee
  const pack = state.me.rescued?.find((p) => p.ownerId === q.id && canReturn(state, p))
  let reason = ''
  if (q.away) reason = 'Abwesend'
  else if (members.some((m) => m.id === q.id)) reason = 'Im Team'
  else if (q.invited) reason = 'Eingeladen'
  else if (q.grouped) reason = 'In einem Team'
  else if (members.length && members[0].id !== state.me.id) reason = 'Nur die Leitung lädt ein'
  else if (members.length >= 5) reason = 'Team voll'
  else if (!nearby(state).some(o => o.id === q.id)) reason = 'Außerhalb der Region oder nicht verfügbar'
  return {
    reason,
    mate,
    pack,
    canFight,
    canTalk: !!q.automated && !state.duel && !q.away && canSee && d <= 12,
    canTrade: !q.automated && !state.duel && !q.away && canSee && d <= 6,
    canWhisper: !q.automated && !q.away,
    canSteal: canFight && !state.duel && !q.away && d <= 2.3,
  }
}
export function playerCard(state, q, risk = false) {
  const { reason, mate, pack, canFight, canSteal, canTalk, canTrade, canWhisper } = actionsForPlayer(state, q)
  const button = (name, action, style = '') =>
    '<button class="' +
    style +
    '" data-person="' +
    q.id +
    '" data-choice="' +
    action +
    '">' +
    name +
    '</button>'
  let options = ''
  if (state.duel && canFight) options = button('Angriff', 'attack', 'danger')
  else if (risk && canFight)
    options =
      button('Angriff', 'attack', 'danger') +
      (canSteal ? button('Stehlen', 'steal', 'danger') : '') +
      button('Zurück', 'back')
  else {
    const localTeam = state.nearbyTeams?.find(t => t.local?.some(m => m.id === q.id))
    if (!reason) options = teamButton('Ins Team einladen', 'invite', q.id)
    else if (localTeam && !state.nearbyTeams.some(t => t.pending))
      options = teamButton('Beitritt anfragen', 'requestJoin', localTeam.id)
    if (state.me.guildRank >= 3 && !q.guilded && !q.away)
      options += '<button data-guild="invite" data-item="' + q.id + '">In Gilde einladen</button>'
    if (pack) options = teamButton('Zurückgeben', 'returnPack', pack.id)
    if (teammate(state, q.id) && !q.away && q.hp > 0) {
      options += button('Heilen', 'heal')
      if (state.me.book.includes('lifeflow'))
        options += button('Lebensstrom', 'lifeflow')
      if (state.me.book.includes('ward') && !(q.ward > state.now))
        options += button('Mondschutz', 'ward')
    }
    if (canTrade) options += button('Handeln', 'trade')
    if (canWhisper) options += button('Flüstern', 'whisper')
    if (canTalk) options += button('Ansprechen', 'talk') + button('Erinnerungen', 'memory')
    if (!options) options = '<button data-go="team">Team</button>'
    if (canFight) options += button('PvP', 'risk', 'danger')
  }
  return (
    '<div><strong>' +
    profileLink(q.id,q.name) +
    (q.guildmate ? ' · Gilde' : '') +
    (q.teamTruce ? ' · <span>Teamschutz</span>' : '') +
    ' · ⚖ ' +
    q.karma +
    '</strong><small><span></span> · ' +
    (state.duel
      ? mate
        ? 'Verbündet'
        : 'Duellgegner'
      : risk && canFight
        ? 'PvP'
        : q.automated
          ? canTalk
            ? 'KI · Privates Gespräch'
            : 'KI · Gespräch bis 12 m'
          : reason || 'In Sichtweite') +
    '</small></div>' +
    options +
    '<button data-choice="clear" aria-label="Ziel lösen">×</button>'
  )
}
export function cooperation(send, select, action) {
  const dock = document.querySelector('#crew'),
    gate = document.querySelector('#team-portal'),
    menu = document.querySelector('#team-toggle'),
    card = document.querySelector('#encounter'),
    request = document.querySelector('#invitation'),
    modal = document.querySelector('#fallen')
  let key = '',
    deathId = ''
  let risk,
    previous = ''
  card.onclick = (e) => {
    const b = e.target.closest('[data-choice]')
    if (!b) return
    const { choice, person } = b.dataset
    risk = choice === 'risk' ? person : null
    if (choice !== 'risk' && choice !== 'back') action(choice, person)
  }
  function contact(state, focus) {
    const invite = state.party?.invite
    request.hidden = !invite
    if (invite) {
      if (request.dataset.id !== invite.id) {
        request.dataset.id = invite.id
        request.innerHTML =
          '<div><strong>' +
          profileLink(invite.owner,invite.name) +
          (invite.automated ? ' (KI)' : '') +
          '</strong><small>' +
          (invite.reason || 'Teameinladung') +
          ' · <time></time></small></div>' +
          teamButton('Annehmen', 'accept', invite.id) +
          teamButton('Ablehnen', 'decline', invite.id)
      }
      request.querySelector('time').textContent =
        Math.max(0, Math.ceil((invite.until - state.now) / 1000)) + ' s'
    }
    const q =
      focus && state.entities.find((o) => o.id === focus && o.type === 'player' && o.id !== state.me.id)
    card.hidden = !q || !!invite
    if (!q || risk !== q.id || !actionsForPlayer(state, q).canFight || invite) risk = null
    if (card.hidden) return
    const next = playerCard(state, q, risk === q.id)
    // Keep button nodes stable between pointerdown and pointerup, also while running.
    if (previous !== next) card.innerHTML = previous = next
    const distance = Math.ceil(dist(q, state.me))
    const support = teammate(state, q.id) && state.me.weapon === 'magic'
    const problem = !support ? '' : distance > singleReach ? 'Zu weit entfernt'
      : !clearShot(state, state.me, q) ? 'Sichtlinie blockiert' : ''
    const meter = card.querySelector('small span')
    meter.style.color = problem ? '#ffb68a' : ''
    meter.textContent = distance + (support ? ' / ' + singleReach : '') + ' m' +
      (problem ? ' · ' + problem : '') +
      (q.lifeflowUntil > state.now
        ? ' · ✚ ' + Math.ceil((q.lifeflowUntil - state.now) / 1000) + ' s'
        : '')
  }
  gate.onclick = () => send({ op: 'team', action: 'portal', id: gate.dataset.portal })
  dock.onclick = (e) => {
    const button = e.target.closest('button')
    if (!button) return
    if (button.dataset.member) select(button.dataset.member)
  }
  modal.oncancel = (e) => e.preventDefault()
  modal.onclick = (e) => {
    const action = e.target.closest('button')?.dataset.choice
    if (!action) return
    if (action === 'keep' || action === 'drop') send({
      op: 'revive', choice: action, id: deathId,
      ...(modal.querySelector('.return-options [value=near]:checked') ? {near:true} : {})
    })
  }
  function returnOptions(state) {
    const d = state.me.death
    if (!d.battle) return
    const box = modal.querySelector('.return-options')
    const near = box.querySelector('[value=near]')
    const [boss,event,ended,blocked,ready] = {
      de:['Beim Weltboss','Beim Weltereignis','Kampf beendet','Platz belegt · erneut in','Bereit'],
      en:['Near the world boss','Near the event','Fight over','Blocked · retry in','Ready'],
      fr:['Près du boss mondial','Près de l’événement','Combat terminé','Occupé · réessayer dans','Prêt'],
      es:['Cerca del jefe mundial','Cerca del evento','Fin del combate','Ocupado · reintentar en','Listo'],
    }[language()]
    const seconds = Math.max(0,Math.ceil((state.nearRevival-state.now)/1000))
    const status = !state.nearRevival ? ended : !seconds ? ready :
      (d.battle.blocked ? blocked+' ' : '') + seconds + ' s'
    const text = (d.battle.kind === 'boss' ? boss : event) + ' · ' + status
    const label = box.querySelector('span')
    if (label.textContent !== text) label.textContent = text
    near.disabled = !state.nearRevival
    // Never silently switch a selected destination as the encounter ends.
    for (const b of modal.querySelectorAll('.fates button'))
      b.disabled = near.checked && (near.disabled || seconds > 0)
  }
  function death(state) {
    const p = state?.me
    const d = p?.death
    if (!d) {
      deathId = ''
      if (modal.onchange) modal.onchange = null
      if (modal.open) modal.close()
      return
    }
    if (deathId === d.id) return returnOptions(state)
    deathId = d.id
    const { fee, duration, remaining } = recoveryOffer(p)
    modal.innerHTML =
      '<div class="soul-mark">✦</div><h2>Du bist gefallen</h2><p>' +
      d.by +
      ' · ' +
      d.place +
      ' · ' +
      Math.round(d.x) +
      ' / ' +
      Math.round(d.z) +
      '</p><div class="fates"><section><h3>Selbst bergen</h3><p>Deine gesamte Ausrüstung, Vorräte und Gold bleiben 10 Minuten am Todesort. Andere können den Beutel plündern. Team- und Gildenmitglieder können ihn für dich bergen.</p>' +
      (remaining ? '<div class="losses">Erholung läuft weiter · ' + Math.ceil(remaining / 60000) + ' Min.</div>' : '') +
      '<button data-choice="drop">Gepäck fallen lassen</button></section><section><h3>Gepäck bewahren</h3><p>' +
      (duration
        ? 'Während der Erholung erhältst du 25 % weniger Übungspunkte. Nur aktive Spielzeit zählt. Deine Kampfkraft bleibt gleich.'
        : 'In den ersten 5 aktiven Stunden behältst du alles ohne Gebühr und ohne Lernabzug.') +
      '</p><div class="losses"><span>Bergungsgebühr <b>' + fee + ' Gold</b></span><span>' +
      (remaining ? 'Erholung erneut' : 'Erholung') + ' <b>' + duration / 60000 + ' Min.</b></span>' +
      '</div><button data-choice="keep">Gepäck behalten</button></section></div><small>' +
      (d.battle ? '' : 'Wiederbelebung · <b>' + revivalPoint(d).name + '</b><br>') +
      'Alle Ränge, Grundwerte, Zauber und die Karte bleiben erhalten.</small>' + lastSeconds(p.defeatReview)
    if (d.battle) {
      const field = document.createElement('fieldset')
      field.className = 'return-options'
      field.innerHTML = '<legend>Wiederbelebung</legend>' +
        '<label><input type="radio" name="revival" value="town" checked>' + revivalPoint(d).name + '</label>' +
        '<label><input type="radio" name="revival" value="near"><span translate="no"></span></label>'
      modal.querySelector('.fates').before(field)
      returnOptions(state)
    }
    modal.showModal()
    modal.focus()
  }
  function update(state, focus) {
    death(state)
    if (state.me?.death?.battle) modal.onchange = () => returnOptions(state)
    contact(state, focus)
    const invite = state.party?.invite
    const duel = state.duel,
      request = state.lobby?.entries.some((q) => q.id === state.me.id && !q.ok)
    const joins = state.party?.requests?.length
    menu.classList.toggle('invited', !!invite || !!request || !!joins)
    menu.querySelector('span').textContent = duel?.preview ? 'Team' : duel
      ? (duel.start > state.now
          ? 'Start ' + Math.ceil((duel.start - state.now) / 1000)
          : duel.mode === 'solo'
            ? 'Duell'
            : duel.side) +
        ' · ' +
        duel.count
      : request
        ? 'Duellanfrage'
        : state.lobby
          ? 'Zum Duell'
          : invite
            ? 'Einladung'
            : joins ? 'Team · ' + joins : 'Team'
    const members = mates(state).filter((q) => q.id !== state.me.id)
    const portal = state.party?.portal && state.party.portal.until > state.now ? state.party.portal : null
    gate.hidden = !portal
    if (portal) {
      if (gate.dataset.portal !== portal.id) {
        gate.dataset.portal = portal.id
        gate.querySelector('.portal-place').textContent = portal.place
      }
      const countdown = Math.ceil((portal.until - state.now) / 1000) + ' s'
      const timer = gate.querySelector('b')
      if (timer.textContent !== countdown) timer.textContent = countdown
      gate.disabled = state.combat > 0
    }
    const sig = JSON.stringify(mates(state).map((q) => [q.id, q.name]))
    if (sig !== key) {
      key = sig
      dock.innerHTML =
        members
          .map(
            (q) =>
              '<div class="friend"><button data-member="' +
              q.id +
              '"><strong>' +
              (mates(state).indexOf(q) + 1) +
              ' · ' +
              q.name +
              '</strong><span></span><i></i></button><div class="ally-effects"></div></div>',
          )
          .join('')
    }
    const rows = dock.querySelectorAll('.friend')
    members.forEach((q, i) => {
      const row = rows[i],
        btn = row?.firstElementChild
      if (!btn) return
      const active = q.online && q.hp > 0
      showBadges(row.lastElementChild, active ? q.effects : undefined, state.now)
      const aimed = focus === q.id
      btn.disabled = !active
      btn.classList.toggle('aimed', aimed)
      btn.setAttribute('aria-pressed', String(aimed))
      const num = mates(state).indexOf(q) + 1
      btn.querySelector('strong').textContent = (aimed ? '◆ ' : '') + num + ' · ' + symbols(q) + ' ' + q.name
      btn.querySelector('span').textContent = !q.online
        ? 'Offline'
        : !q.hp
          ? 'Gefallen'
          : q.hp + ' / ' + q.max
      btn.querySelector('i').style.setProperty('--life', (active ? (100 * q.hp) / q.max : 0) + '%')
    })
  }
  return {
    update,
    clear() {
      key = ''
      gate.hidden = true
      dock.replaceChildren()
      request.hidden = card.hidden = true
      risk = null
      death(null)
    },
  }
}
