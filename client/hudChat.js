import { hasCommand, linesOf, listError } from './commands.js'
import { completions } from './completion.js'
import { t, language } from './i18n.js'

const placeholders = {
  world: 'Nachricht an die Welt',
  region: 'Region · Umkreis 40 m',
  team: 'Nur an dein Team',
  guild: 'Nur an die Gilde',
  admin: '/ Befehl · privat',
}

// Explicit scope for every private destination. Never fall back to a public message.
// A spoken prefix addresses one message. Only an explicit channel switch
// changes the destination of subsequent dictation.
const voiceChannels = {
  groupe:'team', équipe:'team', equipe:'team', grupo:'team', equipo:'team', guilde:'guild', gremio:'guild',
  région:'region', región:'region', monde:'world', mundo:'world', mundial:'world',
  team:'team', gruppe:'team', party:'team', gilde:'guild', gilden:'guild', guild:'guild',
  region:'region', regions:'region', regional:'region', welt:'world', world:'world',
}
export function spokenChat(text) {
  const match = /^(?:(?:canal|chat de|chat du|chat de la|chat del|chat|discussion de|canal de|canal du|canal del|kanal|channel|wechsel zu|switch to|an das|an die|an den|an|in den)[\s,:]+)?((?:ki|ai)[ -]?team|team|groupe|équipe|equipe|grupo|equipo|guilde|gremio|région|región|monde|mundo|mundial|gruppe|party|gilden?|guild|region(?:s|al)?|welt|world)(?:[ -]?chat)?(?=$|[\s,.:;!?–—-])([\s,.:;!?–—-]*)(.*)$/iu.exec(text.trim())
  if (!match) {
    // Ambiguous channel names heard by Whisper must not fall through to
    // the previously selected audience, especially when that is World.
    if (/^(?:canal|chat|discussion|kanal|channel|switch to|wechsel zu|[a-z]-team|tima|welse|weltchar\w*)(?:[\s,.:;!?]|$)/i.test(text.trim()))
      return { invalid:true }
    return
  }
  const key = match[1].toLowerCase(), message = match[3].trim()
  const ai = /^(ki|ai)/.test(key)
  const channel = ai ? 'team' : voiceChannels[key]
  // Keep the existing spell and menu vocabulary intact.
  if (/^team portal(?: öffnen)?[.!?]?$/i.test(text) || /^gilde öffnen[.!?]?$/i.test(text)) return
  if (!message) return { channel, switchOnly:true }
  return { channel, text:message }
}

export function chatPacket(channel, text, player) {
  if (channel === 'guild' && player?.guild) return { op: 'guildChat', guild: player.guild, text }
  if (channel === 'team' && player?.team) return { op: 'chat', channel, team: player.team, text }
  if (channel === 'region') return { op: 'chat', channel, text }
  if (channel === 'world' || (channel === 'admin' && hasCommand(text))) return { op: 'chat', text }
}

// Safari shrinks and sometimes pans the visual viewport without resizing the
// fixed HUD. Convert the visible slice back into the HUD's unscaled CSS pixels.
export function chatViewport(hud, height, viewport) {
  if (!height || !hud.height || !viewport?.height) return null
  const top = Math.max(hud.top, viewport.offsetTop)
  const bottom = Math.min(hud.bottom, viewport.offsetTop + viewport.height)
  if (bottom <= top || (hud.bottom - bottom < 2 && top - hud.top < 2)) return null
  const scale = height / hud.height
  return {
    bottom: Math.ceil((hud.bottom - bottom) * scale) + 10,
    height: Math.max(0, Math.floor((bottom - top) * scale) - 20),
  }
}

// The first messages often arrive while the HUD is still hidden. A change in
// width or height can wrap old lines without the user having scrolled up.
export function chatHistory(box, win = window) {
  let reading = false, previous = 0
  function bottom() {
    if (reading) return
    box.scrollTop = box.scrollHeight
    previous = box.scrollTop
  }
  box.addEventListener('scroll', () => {
    const top = box.scrollTop
    if (box.scrollHeight - box.clientHeight - top <= 3) reading = false
    else if (top < previous) reading = true
    previous = top
  })
  new win.ResizeObserver(bottom).observe(box)
  return {
    append(line) {
      if (!box.childElementCount) reading = false
      box.append(line)
      if (box.childElementCount > 100) box.firstChild.remove()
      bottom()
    },
    sent() {
      reading = false
      bottom()
      // The quest column can itself scroll on shorter tablets.
      win.requestAnimationFrame(() => {
        if (reading) return
        const column = box.parentElement
        const bounds = column.getBoundingClientRect()
        const delta = box.getBoundingClientRect().bottom - bounds.bottom
        if (delta > 0 && bounds.height) column.scrollTop += delta * column.offsetHeight / bounds.height
      })
    },
  }
}

export function chatAuthor(packet, me, send) {
  const outgoing = packet.dir === 'out'
  const name = outgoing ? packet.to : packet.name ?? packet.from
  const id = outgoing ? packet.recipient : packet.id
  if (!me || !name || !id || id === me.id) return
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'chat-author'
  button.textContent = name
  button.title = t('Charakterprofil')
  button.setAttribute('aria-label', name + ' · ' + button.title)
  if (packet.channel === 'team' || outgoing) {
    button.dataset.heroProfile = id
    return button
  }
  button.onclick = () => {
    const dialog = document.createElement('dialog')
    dialog.className = 'chat-invitation'
    dialog.translate = false
    dialog.setAttribute('aria-label', button.getAttribute('aria-label'))
    const title = document.createElement('strong')
    title.textContent = name
    title.translate = false
    const invite = document.createElement('button'), cancel = document.createElement('button')
    invite.textContent = t('Ins Team einladen')
    cancel.textContent = t('Abbrechen')
    invite.onclick = () => {
      dialog.close()
      if (button.isConnected) send({ op: 'team', action: 'chatInvite', id })
    }
    cancel.onclick = () => dialog.close()
    dialog.onkeydown = e => e.stopPropagation()
    dialog.onclick = e => { if (e.target === dialog) dialog.close() }
    dialog.onclose = () => dialog.remove()
    const profile = document.createElement('button')
    profile.dataset.heroProfile = id
    profile.textContent = t('Charakterprofil')
    dialog.append(title, profile, invite, cancel)
    document.body.append(dialog)
    dialog.showModal()
  }
  return button
}

export function setupChat($, send, notice, icon, history) {
  const panel = $('#chat'), toggle = $('#chat-toggle')
  const tabs = [...panel.querySelectorAll('[data-channel]')]
  const drafts = new Map()
  let player, channel = 'world'
  history.author = packet => chatAuthor(packet, player, send)
  const input = $('#line'),
    hint = $('#command-note')
  const hud = $('#hud')
  const viewport = window.visualViewport
  let frame, settled
  function place() {
    frame = null
    if (panel.hidden) return
    const box = chatViewport(hud.getBoundingClientRect(), hud.clientHeight, viewport)
    panel.toggleAttribute('data-raised', !!box)
    if (box) {
      panel.style.setProperty('--chat-inset', box.bottom + 'px')
      panel.style.setProperty('--chat-height', box.height + 'px')
    }
  }
  function schedule() {
    if (!panel.hidden && !frame) frame = requestAnimationFrame(place)
  }
  // WebKit can finish its keyboard animation after the last resize event.
  function recheck() {
    schedule()
    clearTimeout(settled)
    settled = setTimeout(schedule, 500)
  }
  for (const event of ['resize', 'scroll', 'scrollend']) viewport?.addEventListener(event, schedule)
  for (const event of ['resize', 'orientationchange', 'pageshow']) window.addEventListener(event, recheck)
  input.addEventListener('focus', recheck)
  input.addEventListener('blur', recheck)
  // Keep the keyboard in place until the channel or send click has fired.
  panel.addEventListener('mousedown', e => {
    if (document.activeElement === input && e.target.closest('button')) e.preventDefault()
  })
  const suggestions = $('#command-choices')
  const admin = panel.querySelector('[data-channel=admin]')
  let roster, matches = [], selected = 0, requestedAt = -Infinity
  function forgetRoster() {
    roster = undefined
    requestedAt = -Infinity
    matches = []
    drawChoices()
    drafts.delete('admin')
    if (channel === 'admin') {
      close()
      input.value = ''
      choose('world')
    }
  }
  function commandRoster(data) {
    if (admin.hidden || data.self !== player?.id) return
    roster = data
    if (!panel.hidden) suggest(matches[selected]?.value)
  }
  function cycle(step) {
    selected = (selected + step + matches.length) % matches.length
    drawChoices()
  }
  function drawChoices() {
    suggestions.replaceChildren()
    suggestions.hidden = !matches.length
    if (!matches.length) return
    const hint = document.createElement('span')
    hint.textContent = matches.length > 1 ? (selected+1) + '/' + matches.length + ' · Tab' : 'Tab ⇥'
    const list = document.createElement('div')
    const arrow = (text, step) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.textContent = text
      button.setAttribute('aria-keyshortcuts', step < 0 ? 'ArrowLeft ArrowUp' : 'ArrowRight ArrowDown')
      button.onclick = () => cycle(step)
      return button
    }
    if (matches.length > 1) suggestions.append(arrow('←', -1))
    suggestions.append(hint, list)
    if (matches.length > 1) suggestions.append(arrow('→', 1))
    for (let i = selected; i < Math.min(matches.length, selected + 4); i++) {
      const button = document.createElement('button')
      button.type = 'button'
      button.setAttribute('aria-current', String(i === selected))
      button.translate = false
      button.textContent = matches[i].value
      button.onclick = () => accept(i)
      list.append(button)
    }
    // Never leave a partial chip at the edge. The arrows reach all results.
    if (list.clientWidth) {
      const shown = [...list.children].filter(button => button.offsetLeft + button.offsetWidth <= list.clientWidth)
      for (const button of [...list.children].slice(Math.max(1, shown.length))) button.remove()
    }
  }
  function suggest(keep) {
    matches = []
    selected = 0
    if (!admin.hidden && player && input.selectionStart === input.selectionEnd &&
        (channel === 'admin' || (channel === 'world' && hasCommand(input.value)))) {
      if (performance.now() - requestedAt > 15000) {
        requestedAt = performance.now()
        send({ op: 'gm', complete: true })
      }
      matches = completions(input.value, input.selectionStart, roster, language())
      if (keep) selected = Math.max(0, matches.findIndex(m => m.value === keep))
    }
    drawChoices()
  }
  function accept(index) {
    const choice = matches[index]
    if (!choice || admin.hidden) return
    input.setRangeText(choice.insert, choice.start, choice.end, 'end')
    input.focus({ preventScroll: true })
    previewCommands()
  }
  input.addEventListener('click', () => suggest())
  input.addEventListener('keyup', e => {
    if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key) &&
        (input.selectionStart !== matches[selected]?.end || input.selectionStart !== input.selectionEnd)) suggest()
  })
  function previewCommands() {
    suggest()
    const lines = hasCommand(input.value) ? linesOf(input.value) : []
    const error = channel === 'admin' && input.value.trim() && !lines.length
      ? 'Beginne jeden Befehl mit /.'
      : lines.length
      ? listError(lines)
      : input.value.length > 160
        ? 'Höchstens 160 Zeichen pro Nachricht.'
        : ''
    input.rows = Math.min(7, input.value.split('\n').length)
    hint.hidden = !error && lines.length < 2
    hint.classList.toggle('bad', !!error)
    hint.textContent = error || lines.length + ' Befehle · Privat · ↵ Ausführen'
    return error
  }
  input.oninput = previewCommands
  input.onpaste = (e) => {
    const pasted = e.clipboardData?.getData('text/plain')
    if (!pasted) return
    // The / shortcut already inserts the first slash.
    if (input.value === '/' && pasted.trimStart().startsWith('/')) input.select()
    if (!/[\r\n\u2028\u2029]/.test(pasted)) return
    e.preventDefault()
    const text = linesOf(pasted).join(hasCommand(pasted) || hasCommand(input.value) ? '\n' : ' ')
    input.setRangeText(text, input.selectionStart, input.selectionEnd, 'end')
    previewCommands()
    input.scrollTop = 0
  }
  input.onkeydown = (e) => {
    if (!e.isComposing && !admin.hidden && matches.length && !e.ctrlKey && !e.altKey && !e.metaKey) {
      if (e.key === 'Tab' && !e.shiftKey) {
        e.preventDefault()
        if (!e.repeat) accept(selected)
        return
      }
      // In the middle of the draft, keep normal horizontal caret movement.
      const horizontal = matches.length > 1 && input.selectionStart === input.value.length &&
        (e.key === 'ArrowRight' || e.key === 'ArrowLeft')
      if (!e.shiftKey && (horizontal || e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        e.preventDefault()
        const step = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1
        cycle(step)
        return
      }
    }
    if (e.key === 'Escape') {
      e.stopPropagation()
      return close()
    }
    if (e.key !== 'Enter' || e.isComposing || e.shiftKey) return
    e.preventDefault()
    if (!e.repeat) $('#send').requestSubmit()
  }

  function close() {
    input.blur()
    panel.hidden = true
    matches = []
    drawChoices()
    clearTimeout(settled)
    panel.removeAttribute('data-raised')
    toggle.setAttribute('aria-expanded', 'false')
  }
  function choose(next) {
    drafts.set(channel, input.value)
    channel = next
    input.value = drafts.get(channel) || ''
    if (channel === 'admin' && !input.value) input.value = '/'
    showAudience()
    for (const b of tabs) {
      const active = b.dataset.channel === channel
      b.classList.toggle('on', active)
      b.setAttribute('aria-pressed', active)
    }
    previewCommands()
  }
  let hasAI = false
  function showAudience() {
    input.placeholder = t(channel === 'team' && hasAI ? 'Team · KI hört mit' : placeholders[channel])
    input.title = channel === 'team' && hasAI ? t('KI-Mitglieder können deine Nachricht mit dem Modelldienst beantworten') : ''
  }
  function sync(me, party) {
    const changed = player?.id !== me?.id
    if (changed || !me) {
      document.querySelector('.chat-invitation[open]')?.close()
      close()
      roster = undefined
      requestedAt = -Infinity
      drafts.clear()
      input.value = ''
      channel = 'world'
      if (player || !me) $('#history').replaceChildren()
    }
    for (const key of ['guild', 'team']) {
      if (player?.[key] === me?.[key] && !changed) continue
      if (channel === key) {
        close()
        choose('world')
      }
      drafts.delete(key)
      for (const line of document.querySelectorAll('#history .' + key)) line.remove()
      panel.querySelector('[data-channel=' + key + ']').hidden = !me?.[key]
    }
    player = me
    const active = !!party?.members?.some(q => q.automated && q.online && !q.away)
    if (active !== hasAI) {
      hasAI = active
      showAudience()
    }
  }
  function chat(next = channel, recipient, focus = true) {
    if (!player) return
    const tab = tabs.find(b => b.dataset.channel === next)
    if (!tab || tab.hidden) return
    choose(next)
    if (recipient) {
      if (!input.value.trim()) input.value = '@' + recipient + ' '
      else if (!input.value.startsWith('@' + recipient + ' '))
        notice('Dein Entwurf ist noch offen. Leere die Chatzeile für das KI-Gespräch.', 'sys')
    }
    panel.hidden = false
    toggle.setAttribute('aria-expanded', 'true')
    schedule()
    if (focus) input.focus({ preventScroll: true })
  }
  function whisper(recipient) {
    chat('world')
    if (recipient) input.value = '/w ' + (/\s/.test(recipient) ? '"' + recipient + '"' : recipient) + ' '
    previewCommands()
  }
  function restoreCommands({ remaining, channel: origin }) {
    if (!remaining || !player) return
    const dest = channel === 'admin' ? 'admin' : origin
    if (dest !== channel) {
      drafts.set(dest, [remaining, drafts.get(dest)].filter(Boolean).join('\n'))
      return
    }
    input.value = [remaining, input.value].filter(Boolean).join('\n')
    chat(dest)
    input.setSelectionRange(0, remaining.split('\n')[0].length)
    input.scrollTop = 0
  }
  toggle.innerHTML = icon('chat') + '<span>Chat</span><kbd translate="no">Enter</kbd>'
  toggle.setAttribute('aria-keyshortcuts', 'Enter')
  toggle.onclick = () => {
    if (!panel.hidden) return close()
    // WebKit can report a synthesized mouse click after a tap. Enter still focuses directly.
    chat(channel, undefined, !document.body.classList.contains('touch'))
  }
  $('#fold').onclick = close
  for (const b of tabs) b.onclick = () => chat(b.dataset.channel)
  document.addEventListener('pointerdown', e => {
    if (!panel.hidden && !panel.contains(e.target) && !toggle.contains(e.target)) close()
  })
  $('#send span').innerHTML = icon('chat')
  $('#send').onsubmit = (e) => {
    e.preventDefault()
    if (previewCommands()) return input.focus()
    if (input.value.trim()) {
      const text = hasCommand(input.value)
        ? linesOf(input.value).join('\n')
        : input.value.replace(/[\r\n]+/g, ' ')
      const packet = chatPacket(channel, text, player)
      if (!packet) return
      if (new TextEncoder().encode(JSON.stringify(packet)).length > 8192)
        return notice('Befehlsliste zu groß. Bitte in zwei Teilen senden.', 'bad')
      history.sent()
      send(packet)
    }
    input.value = ''
    close()
  }
  function transcript(text, talking) {
    const route = spokenChat(text)
    if (route?.invalid) {
      notice('Kanal unklar. Bitte wiederholen.', 'bad')
      return true
    }
    const target = route?.channel || (talking ? 'world' : channel)
    if (route && (target === 'team' || target === 'guild') && !player?.[target]) {
      notice('Dieser Chatkanal ist gerade nicht verfügbar.', 'bad')
      return true
    }
    if (route?.switchOnly) {
      choose(target)
      notice(t('Sprachkanal') + ' · ' + t({ team:'Team', guild:'Gilde', region:'Region', world:'Welt' }[target]))
      return true
    }
    const message = route?.text || text
    if (hasCommand(message) || target === 'admin') return true
    const packet = chatPacket(target, message, player)
    if (packet) {
      history.sent()
      send(packet)
    }
    return !!route
  }
  const voiceRoute = () => JSON.stringify([player?.id,channel,player?.team,player?.guild])
  return { voiceRoute, chat, whisper, sync, restoreCommands, commandRoster, forgetRoster, transcript, close }
}
