import { hasCommand, linesOf, listError } from './commands.js'
import { t } from './i18n.js'

const placeholders = {
  world: 'Nachricht an die Welt',
  region: 'Region · Umkreis 40 m',
  team: 'Nur an dein Team',
  guild: 'Nur an die Gilde',
  admin: '/ Befehl · privat',
}

// Explicit scope for every private destination. Never fall back to a public message.
export function chatPacket(channel, text, player) {
  if (channel === 'guild' && player?.guild) return { op: 'guildChat', guild: player.guild, text }
  if (channel === 'team' && player?.team) return { op: 'chat', channel, team: player.team, text }
  if (channel === 'region') return { op: 'chat', channel, text }
  if (channel === 'world' || (channel === 'admin' && hasCommand(text))) return { op: 'chat', text }
}

export function setupChat($, send, notice, icon) {
  const panel = $('#chat'), toggle = $('#chat-toggle')
  const tabs = [...panel.querySelectorAll('[data-channel]')]
  const drafts = new Map()
  let player, channel = 'world'
  const input = $('#line'),
    hint = $('#command-note')
  function previewCommands() {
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
    toggle.setAttribute('aria-expanded', 'false')
  }
  function choose(next) {
    drafts.set(channel, input.value)
    channel = next
    input.value = drafts.get(channel) || ''
    if (channel === 'admin' && !input.value) input.value = '/'
    input.placeholder = t(placeholders[channel])
    for (const b of tabs) {
      const active = b.dataset.channel === channel
      b.classList.toggle('on', active)
      b.setAttribute('aria-pressed', active)
    }
    previewCommands()
  }
  function sync(me) {
    const changed = player?.id !== me?.id
    if (changed || !me) {
      close()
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
  }
  function chat(next = channel, recipient) {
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
    input.focus({ preventScroll: true })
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
  toggle.innerHTML = icon('chat') + '<span>Chat</span>'
  toggle.onclick = () => panel.hidden ? chat() : close()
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
      send(packet)
    }
    input.value = ''
    close()
  }
  function transcript(text, talking) {
    const packet = chatPacket(talking ? 'world' : channel, text, player)
    if (packet) send(packet)
  }
  return { chat, whisper, sync, restoreCommands, transcript, close }
}
