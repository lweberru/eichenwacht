import { flightControls } from './flightControls.js'
import { flightStep, flightSpeed, flightPitch, flying } from './flight.js'
import { cancelConfirmation } from './confirmDialog.js'
import { bridgeNotice } from './bridgeNotice.js'
import { profileViewer } from './heroProfile.js'
import { silentBeat } from './innPrograms.js'
import { arenaResult } from './arenaResult.js'
import { prizes } from './arenaRooms.js'
import { boardHit } from './wayfinding.js'
import { memoryBook } from './personalMemory.js'
import { clearShot } from './cover.js'
import { profileToggle } from './keyProfiles.js'
import { activeKeys, allowed, deskBinding, commandKey, reserveSpeechKey, eventLetter, defaultHint } from './abilityKeys.js'
import { lastWords } from './lastWords.js'
import { bindDoors, cellVisible } from './cells.js'
import { arts } from './martial.js'
import { trialPanel } from './martialTrial.js'
let trial
import { festivalMinutes } from './impacts.js'
import { requiredJobs } from './journeys.js'
let requiredJobIds = new Set()
import { turnInCheck, npcTag } from './markers.js'
let isTurnIn = () => false
import { wordsFor, symbols } from './encounters.js'
import { petMoves } from './companions.js'
import { initLanguages, receivePreferences, t, language } from './i18n.js'
import { mayors } from './council.js'
import { tavernTarget } from './visits.js'
import { lootFeed } from './loot.js'
import { numberKey, shiftControl, classicAttack } from './keyboard.js'
import { gmPanel } from './gm.js'
import { playback, correctionFactor } from './locomotion.js'
import { slope, leap, ground } from './relief.js'
import { contact, techniqueRange, eliteScale, bossAimScale, preparing, castEnd, needsFocus, techniques, weaponReach, thresholds } from './combat.js'
import { boatPlans, boatSpeed, seatOffset, steerHull, sailingFrame } from './boats.js'
import { requiresFooting } from './mounts.js'
import { layout } from './estate.js'
import { stickPosition } from './stickPosition.js'
import { roomEditor } from './arrange.js'
import { chapters } from './crown.js'
import { guardNotice, prison } from './justice.js'
import { pageKeys } from './actions.js'
import { friendly, playerTag, teammate, teamProtected, cooperation, actionsForPlayer } from './cooperation.js'
import { restProblem, atFire } from './survival.js'
import { speech } from './speech.js'
import { speechInput } from './stt.js'
import { gameGestures } from './gestures.js'
import { combatStride, inFront, travelYaw, turnsToAim } from './facing.js'
import { autoAttack } from './autoAttack.js'
import { cameraControls, keyboardLook } from './camera.js'
import { updateAffinity } from './affinityLabel.js'
import { fieldMagic, groundArea } from './elements.js'
import { binding, shortcut } from './bindings.js'
import { odds } from './taming.js'
import { lines, journey } from './routes.js'
import { interactionRange, touchControls, worldAction } from './touch.js'
import { depthAt, species, sight } from './depths.js'
import { weapons, strokes, strokeCost, rank, herbChance } from './progression.js'
import { interactionIcon, primaryButton } from './strikepad.js'
import { traders, nearbyAction } from './quests.js'
import { shoreHeight } from './shorePose.js'
import { fishing, swimming } from './land.js'
import { gate } from './gate.js'
import { soundscape, skyEffects } from './sound.js'
import { names, spells, localObjects } from './world.js'
import { dist, move, nearby, label, travelSpeed, safe } from './world.js'
import { createView } from './view.js'
import { diagnostics, stalls } from './performanceMeter.js'
import { announce, setup, log, notice, icon, $, setText } from './ui.js'

const canvas = $('#scene'),
  load = $('#load')
let view
try {
  view = createView(canvas)
} catch (e) {
  $('#load p').textContent = /^Error creating WebGL context/.test(e?.message)
    ? t('WebGL 2 konnte nicht gestartet werden. Prüfe die Hardwarebeschleunigung im Browser.')
    : t('Die 3D-Ansicht konnte nicht geladen werden. Bitte melde den Fehler, falls er nach dem Neuladen bleibt.')
  throw e
}
let state,
  player,
  ws,
  goal,
  focus,
  hover,
  pointer,
  held = false,
  ready = false,
  ctx,
  anchor,
  dir = { dx: 0, dz: 0, run: false },
  lastSend = 0
let keys = new Set(),
  last = performance.now(),
  labels = new Map(),
  effects = [],
  interactable,
  pressAt = 0
// Use the latest world snapshot between packets, including while a song loads.
const audio = soundscape(window, () => state ? state.now + (performance.now() - anchor) : Date.now()),
  sky = skyEffects(audio)
audio.listen()
if (diagnostics) diagnostics.effects = audio.effectStats
function transmit(m) {
  if (aiming?.art && ['weapon', 'equip', 'unequip', 'act', 'art', 'will'].includes(m.op)) cancelAim()
  if (ws?.readyState === 1) ws.send(JSON.stringify(m))
}
const profiles = profileViewer(transmit, () => state?.me.id, release)
const memories = memoryBook(send, log)
const finds = lootFeed(log)
const motion = playback()
function leave() {
  cancelConfirmation()
  profiles.close()
  memories.reset()
  stalls.reset()
  diagnostics?.reset()
  editor.close()
  stickEditor.close()
  gm.role(false)
  motion.clear()
  release()
  ui.open('')
  ui.resetGuildChat()
  speech.connect()
  stt.connect()
  stt.setPlaying(false)
  setTalkNpc(null)
  group.clear()
  jail()
  gestures.setPlaying(false)
  ready = false
  arenaResult(null)
  state = null
  camera.flight(false)
  updateFlight(null)
  ui.setTrial(null)
  trial?.remove()
  trial = undefined
  player = null
  hover = null
  focus = null
  effects = []
  view.magic.clear()
  for (const el of labels.values()) el.remove()
  labels.clear()
  $('#history').replaceChildren()
  finds.clear()
  $('#notices').replaceChildren()
  $('#herald').hidden = true
  $('#world-event').hidden = true
  sky(null)
  audio.arenaPrompt(null)
  audio.follow(null, 'sun')
}
let aiming
function cancelAim() {
  const active = !!aiming
  aiming = null
  $('#aim').hidden = true
  canvas.classList.remove('aiming')
  return active
}
$('#aim').onclick = cancelAim
function aimArt(art) {
  const range = art === 'F03' ? 18 : arts[art].range
  const target = art === 'F03' ? 'Baum zum Entzünden' : 'Boden'
  ui.open('')
  aiming = { art, range, weapon: state.me.weapon }
  $('#aim').textContent = arts[art].name + ' · ' + target + ' wählen · ' + range + ' m   ×'
  $('#aim').hidden = false
  canvas.classList.add('aiming')
}
// Use the very same heading for the target hint, selection and the opening hit.
function aimYaw() {
  return state.combat || (!dir.dx && !dir.dz) ? camera.forward : player.a
}
function aim(id, range) {
  const target = id && state.entities.find((o) => o.id === id && !o.pet)
  if (target && !inFront(player, target, aimYaw())) return { heading: camera.heading }
  if (target?.type === 'player' || target?.type === 'dummy' || ['pig', 'cow'].includes(target?.type)) return { id }
  if (target?.type === 'guard' && target.hostile) return { id }
  if (target && (species[target.type]?.dmg || target.hostile)) {
    if (dist(player, target) <= range) return { id }
    return { heading: Math.atan2(target.x - player.x, target.z - player.z) }
  }
  return { heading: camera.heading }
}
function steering() {
  return !!(touch.axis.x || touch.axis.z) || keys.size > (keys.has('shift') ? 1 : 0)
}
function cast(spell) {
  if (trial && Object.hasOwn(arts, spell)) return trial.activate(spell)
  if (state?.me.weapon !== 'magic') {
    return notice('Lege zuerst deinen Zauberstab an.')
  }
  const isMate = teammate(state, focus)
  const ally = friendly(state, focus)
  const terrain = fieldMagic[spell]
  cancelAim()
  const singleSupport = spell === 'heal' || spell === 'lifeflow' || spell === 'ward'
  const offensive = !!(spells[spell].power || spell === 'bloodmark' || terrain?.duration)
  if (offensive && teamProtected(state, focus)) {
    // Automatically deselect a chosen teammate as soon as you cast an offensive spell.
    if (groundArea(spell)) notice(t('Teamziel abgewählt'))
    focus = null
  } else if (offensive && ally) {
    return notice('Dieses Ziel gehört zu deiner Gilde.')
  }
  const activeTarget = state?.entities.find((o) => o.id === focus && !o.pet)
  // Keep the manual lock even outside reach or behind us. The server can
  // explain why it changed targets and still use the real camera direction.
  const target = groundArea(spell)
    ? { id: activeTarget && activeTarget.hp == null ? undefined : focus || undefined, heading: camera.forward }
    : offensive && aim(activeTarget?.id, spells[spell].range)
  // Keep the hostile focus for the next attack. Only an explicit teammate redirects support.
  send({
    op: 'cast',
    spell,
    ...(offensive ? target : { id: singleSupport && isMate ? focus : undefined }),
  })
}
const updateFlight = flightControls(send)
function send(data) {
  if (!ready) return
  if (state && player && !state.me.boat && !flying(state.me) &&
      turnsToAim(data, state.combat, dir) && dir.facing !== camera.forward)
    steer(dir.dx, dir.dz, dir.run, true)
  transmit(data)
}
function practiceHint(o) {
  const { weapon, mount, boat } = state.me
  if (mount || boat) return 'Nur zu Fuß auf festem Boden möglich.'
  if (weapons[weapon].group !== o.group)
    return o.group === 'ranged' ? 'Rüste einen Bogen oder eine Armbrust aus.' : 'Wähle eine Nahkampfwaffe.'
  if (dist(player, o) > weapons[weapon].range) return 'Geh näher heran. · ' + weapons[weapon].range + ' m'
  if (!clearShot(state, player, o)) return 'Der Weg ist versperrt.'
}
function act(key, id, special) {
  if (!state) return
  const isMate = teammate(state, focus)
  if (!id && [1, 2].includes(key) && teamProtected(state, focus)) {
    // Deselect teammate automatically when starting a combat attack.
    focus = null
  } else if (!id && [1, 2].includes(key) && friendly(state, focus)) {
    return notice('Dieses Ziel gehört zu deiner Gilde.')
  }
  const target = state.entities.find((o) => o.id === focus && !o.pet)
  if (key === 3 && isMate) id = focus
  if (!id && [1, 2, 7].includes(key) && target) id = target.id
  if (!key && !id && interactable?.type === 'player') {
    const pack = state.me.rescued?.find((o) => o.ownerId === interactable.id)
    if (pack) return send({ op: 'team', action: 'returnPack', id: pack.id })
    return ui.open('team')
  }
  if (!key && !id && interactable?.type === 'fish') key = 6
  if (!key && !id && interactable) id = interactable.id
  if (!key && id && state.entities.some(o => o.id === id && o.type === 'dummy')) {
    focus = id
    return act(1, id)
  }
  if (key === 1 && target?.type === 'dummy' && id === target.id) {
    const hint = practiceHint(target)
    if (hint) return notice(hint, 'bad')
    if (special !== undefined) return notice('Grundangriff oder Übung im Buch wählen.')
  }
  const weapon = state.me.weapon
  const shot =
    key === 1
      ? techniques[weapon][special]?.area?.shape === 'circle' && id && target?.id === id &&
          dist(player, target) <= techniqueRange(weapon, techniques[weapon][special])
        ? { id } : aim(id, techniqueRange(weapon, techniques[weapon][special]))
      : key === 2
        ? aim(id, spells.fire.range)
        : { id }
  send({ op: 'act', key, special, ...shot })
}
function quick(i, command) {
  if (!state) return
  const p = state.me,
    v = shortcut(p, command || binding(p, i), state.now)
  if (!v) return
  if (v.active && (v.switchTo || (v.item && p.equipment?.[weapons[p.weapon].group] === v.item))) return
  if (v.locked && !v.art) return notice(v.title + ' · ' + v.reason, 'bad')
  if (v.field) return ui.fieldKey(v.field)
  if (v.key === 'page.magic' && trial) return ui.book()
  if (v.key === 'steal') {
    if (!friendly(state, focus) && !teamProtected(state, focus)) send({ op:'steal', id:focus })
    return
  }
  if (v.art) trial?.activate(v.art)
  else if (v.spell) cast(v.spell)
  else if (v.special !== undefined) act(1, undefined, v.special)
  else if (v.skill) send({ op: 'skill', skill: v.skill })
  else if (v.craft) send({ op: 'craft', item: v.craft })
  else if (v.op) send({ op: v.op, item: ['eat', 'drink'].includes(v.op) ? v.key : undefined })
  else if (v.key.startsWith('scroll_')) ui.openScroll(v.key.slice(7))
  else if (v.page) ui.open(v.page, v.page === 'material' ? v.key : undefined)
  else if (v.switchTo) send({ op: 'weapon', item: v.switchTo, group: v.family })
  else if (v.item) send({ op: 'equip', item: v.item, activate: true })
  else act(v.action)
  if (!i) return
  const el = $('#bar').children[i - 1]
  el.classList.add('flash')
  setTimeout(() => el.classList.remove('flash'), 230)
}
const shift = shiftControl()
const camera = cameraControls(view.orient, notice, () => player?.a, view.resetZoom)
const arrows = keyboardLook((yaw, pitch) => {
  camera.rotate(yaw, pitch)
  hover = null
})
let activeTalkNpc = null
function setTalkNpc(info) {
  activeTalkNpc = info || null
  const banner = $('#talk-banner')
  if (!banner) return
  banner.hidden = !activeTalkNpc
  if (activeTalkNpc)
    banner.querySelector('span').textContent =
      '💬 Im Gespräch mit ' + activeTalkNpc.name + ' · „Tschüss“ zum Beenden'
}
$('#talk-end')?.addEventListener('click', () => {
  if (!activeTalkNpc) return
  transmit({ op: 'dialogue', action: 'close' })
  setTalkNpc(null)
})
const stt = speechInput(window, {
  getWeapon: () => state?.me?.weapon,
  isTalking: () => !!activeTalkNpc || ui.inBand(),
  voiceRoute: () => ui.voiceRoute() + ':' + (activeTalkNpc || ''),
  isSpeaking: () => speech.isSpeaking(),
  onMicDuck: (mode) => audio.setMicDuck(mode),
  onTranscript({ text, command }) {
    if (!ready || !state || state.me.death || state.me.jail) return
    const msg = text.trim().slice(0, 160)
    if (msg && (ui.inBand() || !activeTalkNpc) && ui.bandVoiceInput(msg)) return
    if (msg && ui.transcript(msg, !!activeTalkNpc)) return
    if (!command) return
    if (activeTalkNpc && command.type !== 'stop') return
    if (state.combat && (command.type === 'weapon' || (command.type === 'cast' && state.me.weapon !== 'magic')))
      return notice('Waffenwechsel erst nach Kampfende.', 'bad')
    if (command.type === 'cast') {
      if (state.me.weapon !== 'magic') transmit({ op: 'weapon', item: 'magic', group: 'magic' })
      cast(command.spell)
    } else if (command.type === 'skill') {
      transmit({ op: 'skill', skill: command.skill })
    } else if (command.type === 'maneuver') {
      act(1, undefined, command.index)
    } else if (command.type === 'act') {
      act(command.key)
    } else if (command.type === 'boatLeave') {
      transmit({ op: 'boat', action: 'leave' })
    } else if (command.type === 'stop') {
      goal = null
      focus = null
      steer(0, 0, false)
    } else if (command.type === 'sleep') {
      if (town(state.me)) {
        transmit({ op: 'sleep' })
      } else {
        const issue = restProblem(state.me, state.now)
        if (issue) notice(issue, 'bad')
        else if (!atFire(state.me, state.now))
          notice('Entzünde zuerst ein Lagerfeuer (sag „Lagerfeuer“) und bleibe innerhalb von 3 m.', 'bad')
        else transmit({ op: 'sleep' })
      }
    } else if (command.type === 'weapon') {
      transmit({ op: 'weapon', item: command.weapon, group: command.weapon })
    } else if (command.type === 'panel') {
      ui.open(command.page,undefined,null,{section:command.section})
    } else if (command.type === 'op') {
      transmit({ op: command.op, item: command.item })
    }
  },
})
speech.setBusyHandler((busy) => stt.setEchoBlock(busy))
stt.bindButton($('#mic'), $('#stt-preview'))
stt.bindIntro($('#stt-intro'))
const ui = setup(
  send,
  act,
  (v) => view.quality(v),
  audio,
  cast,
  quick,
  camera,
  (id, length) => view.speak(id, length),
  stt,
  selectMate,
  { controls: (el) => lobby?.recoveryControls(el) },
  () => {
    view.toggleMeter()
    if (diagnostics) diagnostics.effects = audio.effectStats
  },
)
$('#profile')?.addEventListener('click', () => {
  if (teammate(state, focus)) focus = null
})
const editor = roomEditor(() => state, send)
document.addEventListener('click', (e) => {
  if (!ready || !e.target.closest('[data-arrange]')) return
  release()
  ui.open('')
  editor.open()
})
function selectMate(id) {
  cancelAim()
  goal = null
  held = false
  if (!teammate(state, id)) {
    focus = null
    return
  }
  focus = focus === id ? null : id
  notice(
    focus
      ? 'Teamziel · ' +
          (state.entities.find((q) => q.id === id)?.name ||
            state.party?.members.find((q) => q.id === id)?.name) +
          ' · Einzel-Heil- & Schutzzauber wirken auf dieses Mitglied'
      : 'Teamziel abgewählt',
  )
}
const group = cooperation(send, selectMate, (choice, id) => {
  if (choice === 'clear') {
    focus = null
    return
  }
  const q = state?.entities.find((o) => o.id === id && o.id === focus && o.type === 'player')
  if (!q) return
  const { canFight, canSteal, canTalk, canTrade, canWhisper } = actionsForPlayer(state, q)
  if (choice === 'memory' && canTalk) return memories.open()
  if (choice === 'talk' && canTalk) return ui.chat('world', q.name)
  if (choice === 'trade' && canTrade) return send({ op: 'trade', action: 'invite', id })
  if (choice === 'whisper' && canWhisper) return ui.whisper(q.name)
  if (teammate(state, q.id) && ['heal', 'lifeflow', 'ward'].includes(choice)) cast(choice)
  if (choice === 'attack' && canFight) act(1, id)
  if (choice === 'steal' && canSteal) send({ op: 'steal', id })
})
const jail = prison(send)
const gm = gmPanel(transmit, (text, tone) => {
  log(text, tone)
  notice(text, tone)
})
initLanguages(transmit)
const lobby = gate(transmit, leave, audio, gm, icon)
document.addEventListener('click', e => {
  if (!e.target.closest('[data-world-admin]') || !ready || !gm.allowed) return
  release()
  ui.open('')
  ui.closeChat()
  lobby.openWorld()
})
function connect() {
  ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/welt')
  ws.onclose = () => {
    cancelConfirmation()
    profiles.close()
    arenaResult(null)
    memories.reset()
    document.getElementById('gear-viewer')?.close()
    lobby.disconnect()
    setTimeout(connect, 1800)
  }
  ws.onmessage = (e) => {
    const received = performance.now()
    const m = JSON.parse(e.data)
    if (m.heroProfile) return profiles.receive(m)
    if (m.roster || m.role !== undefined || (m.state && state?.me.id !== m.me.id)) {
      cancelConfirmation()
      profiles.close()
    }
    if (m.probe !== undefined) return diagnostics?.echo(performance.now(), m)
    if (m.noteAvailable) return memories.offer()
    if (m.personalNotes && m.owner === state?.me.id) return memories.show(m.personalNotes)
    if (m.preferences) {
      receivePreferences(m.preferences)
      if (!m.roster) return
    }
    if (m.narration) return speech.connect(transmit, audio.playSpeech)
    if (m.clip !== undefined) return speech.receive(m)
    if (m.dictation) return stt.connect(transmit)
    if (m.sttResult) return stt.receive(m.sttResult)
    if (m.talkNpc) return setTalkNpc(m.talkNpc)
    if (m.talkEnd) return setTalkNpc(null)
    if (lobby.handle(m)) {
      if (m.roster) gm.role(m.admin)
      if (Object.hasOwn(m, 'role')) {
        gm.role(m.role)
        if (!m.role) ui.forgetRoster()
      }
      return
    }
    if (m.gm) {
      if (m.gm.completions) {
        if (gm.allowed) ui.commandRoster(m.gm.completions)
        return
      }
      if (m.gm.remaining && gm.allowed) ui.restoreCommands(m.gm)
      if (m.gm.fromChat && gm.allowed) {
        release()
        ui.open('')
        ui.closeChat()
        lobby.openWorld('figures',true)
      }
      if (m.gm.teleported) lobby.closeWorld()
      return gm.receive(m.gm)
    }
    if (m.guildBook || m.guildChanged || m.guildChat || m.guildSuggestions) return ui.guildUpdate(m)
    if (Object.hasOwn(m, 'tradeState') || Object.hasOwn(m, 'tradeInvite')) return ui.tradeUpdate(m)
    if (m.whisper) return ui.whisperUpdate(m)
    if (m.state) {
      if (!document.hidden) stalls.packet(received, m.now)
      diagnostics?.world(received, transmit)
      diagnostics?.hitches.packet(received, m.now)
      if (!ready) {
        speech.identify(m.me.id)
        stt.setPlaying(true)
        gestures.setPlaying(true)
        log('Willkommen in Eichenwacht!', 'gold')
        if (!m.guided && !m.me.crown?.stage)
          log('Einladung des Königs · Tippe links auf die goldene Auftragszeile.', 'gold')
        log(
          document.body.classList.contains('touch')
            ? 'Tippe auf eine Figur zum Einladen. Chat und Skills findest du rechts unten.'
            : ['WASD · Laufen', 'Pfeiltasten · Kamera', 'E · Interagieren', 'B · Zauberbuch',
                'J · Auftragsbuch', 'K · Fertigkeiten', 'M · Weltkarte']
                .map(row => {
                  const key = defaultHint(m.me,row.split(' ')[0])
                  return key && key + row.slice(row.indexOf(' '))
                }).filter(Boolean).join('   '),
        )
      }
      if (
        state?.duel?.id !== m.duel?.id ||
        (m.duel?.outcome && !state?.duel?.outcome) ||
        (m.me.death && !state?.me.death) ||
        (m.me.jail && !state?.me.jail)
      ) {
        cancelConfirmation()
        release()
        ui.open('')
        focus = null
        gm.close()
        lobby.closeWorld()
        speech.stop()
      }
      const vessel=m.me.boat && m.boats?.find(b=>b.id===m.me.boat)
      const helm=vessel?.helm===m.me.id
      const changedBoat=state?.me.boat!==m.me.boat || !!player?.hull!==helm
      const displaced=ready && (helm && player.hull ? dist(player.hull,vessel) : dist(player,m.me))>3
      if (!ready || changedBoat || state?.innSeat !== m.innSeat || (state?.me.death && !m.me.death) || displaced) {
        interactable = null
        motion.clear()
        if (ready && player && !state.me.death && !m.me.death && !state.me.trip && !m.me.trip &&
            state.innSeat === m.innSeat && state.me.room?.id === m.me.room?.id && state.me.instance === m.me.instance)
          diagnostics?.hitches.correction(received, dist(player, m.me))
        player = { ...m.me }
        if(helm) player.hull={id:vessel.id,size:vessel.size,x:vessel.x,z:vessel.z,a:vessel.a||0}
        goal = null
        ready = true
        stt.setPlaying(true)
      }
      player.trip = m.me.trip
      player.room = m.me.room
      if (m.me.instance || player.instance) {
        const doors = new Set(m.spent)
        bindDoors(player, doors)
        bindDoors(m.me, doors)
        player.instance = m.me.instance
      }
      if (!!m.testing !== !!state?.testing || !!m.me.freeCombat !== !!state?.me.freeCombat) {
        const admin = $('#admin-menu')
        admin.textContent = m.testing ? (m.me.freeCombat ? 'Test ∞' : 'Test aktiv') : 'Admin'
        admin.title = m.testing
          ? 'Test · Karte ohne Nebel · ' +
            (m.me.freeCombat ? 'Ohne Materialverbrauch im Kampf' : 'Normale Kampfkosten')
          : 'Welt verwalten'
      }
      if (aiming?.art && (aiming.weapon !== m.me.weapon || !m.artActions || m.me.death || m.me.trip ||
        m.me.jail || m.me.stunnedUntil > m.now || m.me.silencedUntil > m.now)) cancelAim()
      if (m.me.death || m.me.jail) document.getElementById('gear-viewer')?.close()
      if (state?.me.team && state.me.team !== m.me.team) speech.leaveTeam()
      if(state?.duel?.court!==m.duel?.court) camera.court(m.duel?.court!=null?m.me.a:undefined)
      if(m.duel?.court!=null){
        const seconds=Math.ceil((m.duel.start-m.now)/1000)
        if(seconds>=0 && seconds<=3 && seconds!==Math.ceil((m.duel.start-state?.now)/1000))
          audio.effect(seconds?'nibble':'crit',0)
      }
      if (m.duel?.outcome && !state?.duel?.outcome) {
        ui.closeChat()
        document.getElementById('gear-viewer')?.close()
        goal = null
      }
      audio.arenaPrompt(m.league, m.now)
      arenaResult(m.duel, m.now)
      bridgeNotice(m)
      if (m.me.flight && !state?.me.flight) {
        goal = null
        notice(t('Im Vorwärtsflug steuert dein Blick die Höhe. Zum Landen auf freien Boden zusteuern.'))
      }
      camera.flight(!!m.me.flight)
      state = m
      updateFlight(m)
      isTurnIn = turnInCheck(m)
      requiredJobIds = requiredJobs(m.me)
      if (!trial) {
        trial = trialPanel(send, () => focus || undefined, aimArt, cancelAim, ui.open, notice, aim, cast, !!m.artActions)
        ui.setTrial(trial)
      }
      reserveSpeechKey(stt.ptt && stt.enabled)
      trial.update(m)
      editor.update(m)
      anchor = performance.now()
      motion.push(m, anchor)
      if (!dir.dx && !dir.dz && !m.combat && (m.innSeat || m.me.boat || m.me.room)) player.a = m.me.a
      ui.update(m)
      group.update(m, focus)
      jail(m)
      diagnostics?.hitches.packetWork(performance.now() - received)
    } else if (m.recap) {
      ui.recap(m)
    } else if (m.battleBook) {
      ui.battle(m)
    } else if (m.contactBook || m.contactChanged) {
      ui.contacts(m)
    } else if (m.kits) {
      ui.kits(m)
    } else if (m.herbBook) {
      ui.herbs(m)
    } else if (m.deeds) {
      ui.deeds(m)
    } else if (m.leagueBoard) {
      ui.leagueBoard(m.leagueBoard)
    } else if (m.ranking) {
      ui.leaders(m)
    } else if (m.voice && player) {
      if (m.voice === 'death' && state) view.falls.mark(m, state.me, received * .001)
      audio.voice(m.type, m.voice, dist(player, m), m.source, m)
    } else if (m.victory) {
      finds.victory(m.victory)
    } else if (m.pickup) {
      finds.pickup(m.pickup, m.log)
    } else if (m.discovery) {
      finds.discovery(m.discovery)
    } else if (m.festival) {
      if(state && !state.guided) log(t('Stadtfest')+' · '+t(m.festival)+
        (names[m.good]?' · '+t(names[m.good])+' · '+t('Bis zu 10 % günstiger beim Einkauf')+' · '+festivalMinutes+' min':''),'gold')
    } else if (m.worldMessage) {
      if (state?.guided) return
      announce(m.worldMessage)
      audio.signal(m.worldMessage.phase, m.worldMessage)
    } else if (m.folio) {
      ui.folio(m.folio)
    } else if (m.log) {
      if (m.tone === 'bad') editor.error(m.log)
      if (m.bite) audio.effect('nibble')
      log(m.log, m.tone)
      if (m.areaAim || m.support || (m.tone === 'bad' && teammate(state, focus)) || (m.tone !== 'sys' && !$('#panel').hidden)) notice(m.log, m.tone)
      if(m.drillResult)ui.drillResult(m.drillResult)
      if (m.reset) {
        release()
        ui.open('')
        if (player && m.tone === 'bad') player.x = player.z = 0
        focus = null
      }
    } else if (
      m.greet &&
      ready &&
      !['dialogue', 'quests', 'chronicle', 'voyage', 'cups', 'venue', 'settings'].includes(ui.page)
    ) {
      // Translate the line before adding the speaker, so full-sentence matches survive.
      log(m.name + ' · ' + t(m.words), 'gold')
      view.speak(m.greet, m.words.length)
      speech.speak('npc', m.words, m.greet)
      effects.push({ to: m.greet, chat: m.words, greeting: true, t: performance.now() })
    } else if (m.chat) {
      if (m.channel === 'team') {
        if (m.team && m.team === state?.me.team) {
          log(m.name + ' · ' + m.chat, 'team', m)
          speech.teamLine(m)
        }
        return
      }
      if (m.id === state?.me.id) speech.speak('own', m.chat)
      else if (m.voiceId) {
        view.speak(m.id, m.chat.length)
        speech.speak('npc', m.chat, m.voiceId)
      }
      log(
        (m.local ? (m.id === state?.me.id ? t('Du an KI') : t('KI in der Nähe') + ' · @' + m.name) : m.name) +
          ' · ' +
          m.chat,
        m.channel === 'region' || m.local ? 'region' : 'world', m,
      )
      effects.push({ x: 0, z: 0, to: m.id, region: m.channel === 'region' || m.local, chat: m.chat.slice(0, 65), t: performance.now() })
    } else if (m.journeyChanged) {
      if (ui.page === 'quests') ui.showBook(true, m.journeyChanged)
    } else if (m.dialogue) {
      const words = ui.reply(m)
      if (words) {
        view.speak(m.dialogue, words.length)
        speech.speak('npc', words, m.dialogue)
      }
    } else if (m.conversation) {
      ui.conversation(m)
      if (m.thanks) {
        speech.stop()
        view.speak(m.conversation, m.thanks.length)
        speech.speak('npc', m.thanks, m.conversation)
      }
    } else if(m.masteryAdvice){
      ui.masteryAdvice(m.masteryAdvice)
    } else if (m.instructor && trial) {
      trial.teach(m.instructor)
    } else if (m.bandResult) {
      ui.bandResult(m.bandResult)
    } else if (m.runePractice) {
      ui.runeResult(m.runePractice)
    } else if (m.fusion) {
      ui.fused(m.fusion)
    } else if (m.panel) {
      if (ui.page !== m.panel || ['sign', 'relic', 'chronicle'].includes(m.panel))
        ui.open(m.panel, m.shop)
    } else if (m.pulse && player) {
      audio.effect('pulse-' + m.pulse, dist(player, m), undefined, m)
      for (const hit of m.hits) effects.push({ ...hit, fx: m.pulse, t: performance.now() })
    } else if (m.fx && player) effect(m)
  }
}
function companionLabel(o, tag) {
  const { special, animal, gain } = o.motion
  const label = special ? t(petMoves[animal][0]) + ' · ' : ''
  tag('paw' + o.id + o.t, o.x, o.z, 1.05, label + '−' + o.value,
      special ? 'float pet-hit special' : 'float pet-hit', 'tame')
  if (gain) tag('gift' + o.t, player.x, player.z, 2.45,
    '+' + gain + ' ' + t(({ hare:'Ausdauer', owl:'Mana', starstag:'Leben' })[animal]), 'float pet-hit', 'tame')
}

function companionStrike(m, actor) {
  const d = dist(player, actor.position)
  actor.swing = 1
  actor.strikeYaw = Math.atan2(m.x - actor.position.x, m.z - actor.position.z)
  actor.petSpecial = m.motion.special
  if (d > 25) return
  view.magic.cast(m, actor, performance.now() / 1000)
  audio.effect(m.fx, d, m.motion, m, actor.position)
  if (m.motion.special) audio.voice(m.motion.animal, 'special', d, m.id, actor.position)
}

function effect(m) {
  if (m.id === state?.me.id && m.to !== m.id && ['heal', 'ward', 'lifeflow'].includes(m.fx)) {
    const ally = state.party?.members.find(q => q.id === m.to)
    if (ally) notice('✓ ' + t(spells[m.fx].name) + ' · ' + ally.name)
  }
  if (m.fx === 'companion') {
    // The first hit can precede the snapshot that creates the pet.
    const actor = view.actors.get(m.id)
    if (actor) companionStrike(m, actor)
    effects.push({ ...m, pending: !actor, t:performance.now() + 170 })
    return
  }
  if (m.fx === 'lifetick') {
    if (view.actors.has(m.to)) effects.push({ ...m, t: performance.now() })
    return
  }
  if (m.fx === 'impact') {
    if (m.value > 0) audio.effect('impact', dist(player, m), m.motion, m)
    if (m.motion?.crit || m.crit) audio.effect('crit', dist(player, m))
    effects.push({ ...m, t: performance.now() })
    return
  }
  const actor = view.actors.get(m.id)
  if (!actor) return
  const play = () => audio.effect(m.fx, dist(player, actor.position), m.motion, m, actor.position)
  if (m.activity) {
    play()
    if (m.fx === 'taunt') view.magic.cast(m, actor, performance.now() / 1000)
    if (m.value !== undefined) effects.push({ ...m, t: performance.now() })
    return
  }
  if (m.fx === 'leap') return play()
  if (
    m.fx.startsWith('windup-') ||
    m.fx.startsWith('impact-') ||
    ['dodge', 'interrupt', 'counter', 'shield-block', 'burn', 'bleed', 'winded'].includes(m.fx)
  ) {
    play()
    if ((actor.isRealisticFoe || actor.isMonsterRig) && (m.fx === 'interrupt' || m.fx.startsWith('windup-')))
      actor.interrupted = m.fx === 'interrupt'
    if (m.fx.startsWith('impact-')) actor.swing = 1
    if (m.value !== undefined && (m.fx === 'burn' || m.fx === 'bleed')) effects.push({ ...m, t: performance.now() })
    return
  }
  const began = performance.now() / 1000
  if (m.motion) actor.motion = { ...m.motion, began }
  else if (Object.hasOwn(spells, m.fx))
    actor.motion = {
      weapon: 'spell',
      spell: m.fx,
      slot: spells[m.fx].power || m.fx === 'bloodmark' || fieldMagic[m.fx]?.duration ? 0 : 1,
      ms: 690,
      began,
    }
  if (actor.motion && !actor.motion.work && Number.isFinite(m.x) && Number.isFinite(m.z)) {
    const dx = m.x - actor.position.x, dz = m.z - actor.position.z
    if (Math.hypot(dx, dz) > 0.1) actor.motion.aimYaw = Math.atan2(dx, dz)
  }
  actor.swing = 1
  if (m.motion?.work) {
    audio.effect(m.fx, dist(player, actor.position), undefined, m, actor.position)
    return
  }
  if ((actor.isRealisticFoe || actor.isMonsterRig) && (m.fx === 'bite' || m.fx === 'bolt')) {
    // The interpolated snapshot can still show the last turn away from the target.
    actor.strikeYaw = Math.atan2(m.x - actor.position.x, m.z - actor.position.z)
  }
  if ((actor.isRealisticFoe || actor.isMonsterRig) && m.fx === 'bolt' && m.flight) actor.foeShot = { event: m, began }
  else view.magic.cast(m, actor, began)
  play()
  if (m.motion?.crit) audio.effect('crit', Math.hypot(player.x - actor.position.x, player.z - actor.position.z))
  if (m.flight) return
  const t = performance.now() + contact(m.motion)
  effects.push({ ...m, t })
  for (const other of m.motion?.hits || []) effects.push({ ...other, fx: m.fx, motion: m.motion, t })
}
function steer(dx, dz, run = false, force = false) {
  const now = performance.now()
  const auto = !!(state?.combat && autoAttack && !document.hidden && !state.me.death)
  const facing = player?.a
  const lock = auto ? focus : undefined
  if (force && player && !state.me.boat) player.a = camera.forward
  const pitch = flying(state?.me) ? flightPitch(camera, dx, dz) : undefined
  const changedMotion = !!(dx || dz) !== !!(dir.dx || dir.dz)
  if (!force && !changedMotion && dir.auto === auto && now - lastSend < 40) return
  if (
    !force && dir.pitch === pitch && dir.facing === facing && dir.auto === auto && dir.focus === lock &&
    dx === dir.dx &&
    dz === dir.dz &&
    dir.run === run &&
    now - lastSend < 460 &&
    (!goal || (goal.x === dir.x && goal.z === dir.z))
  )
    return
  dir = { dx, dz, run, pitch, facing: force ? camera.forward : facing, auto, focus: lock, x: goal?.x, z: goal?.z, stop: goal?.stop || 0 }
  lastSend = now
  send({ op: 'move', ...dir, menu:ui.page?true:undefined })
}
function release() {
  orbit = null
  cancelAim()
  touch.reset()
  keys.clear()
  arrows.clear()
  shift.clear()
  goal = null
  held = false
  steer(0, 0)
}
window.addEventListener('pointerdown', () => shift.chord(), true)
window.onblur = release
document.addEventListener('visibilitychange', () => {
  stalls.reset()
  if (document.hidden) release()
})
window.addEventListener('keydown', (e) => {
  if (state?.duel?.outcome || e.defaultPrevented || document.getElementById('gear-viewer')?.open || lobby.managing || gm.open || editor.active || state?.me.death || state?.me.jail) return
  if (e.target.matches('input,select,textarea') || e.target.isContentEditable) {
    if (e.key === 'Escape') e.target.blur()
    if (e.key === 'Enter' && e.target.id === 'rename') $('[data-op=name]').click()
    return
  }
  const k = e.shiftKey && /^Digit[0-9]$/.test(e.code) ? e.code.slice(-1) : e.key.toLowerCase()
  if (!ready) return
  if (
    k !== 'shift' &&
    !['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)
  )
    shift.chord()
  const number = numberKey(e, ui.page === 'shortcuts')
  if (e.altKey && number) {
    e.preventDefault()
    if (!e.repeat) ui.chooseSlot(number.slot)
    return
  }
  if (trial && e.altKey && e.code === 'KeyK' && !e.ctrlKey && !e.metaKey && !ui.page) {
    e.preventDefault()
    if (!e.repeat) trial.use()
    return
  }
  if (e.altKey || e.ctrlKey || e.metaKey) return
  if (e.key === '/' && gm.allowed && !steering()) {
    e.preventDefault()
    release()
    ui.chat('admin')
    const line = $('#line')
    if (!line.value) line.value = '/'
    else if (line.value !== '/') line.select()
    return
  }
  if (k === 'tab') {
    if (!document.querySelector('dialog[open]') && profileToggle(e,ui.page)) {
      e.preventDefault()
      ui.changeMode()
    } else if (e.repeat && !ui.page) e.preventDefault()
    return
  }
  if (k === 'enter' && ui.page === 'dialogue') {
    if (!e.target.matches('button')) {
      release()
      $('#panel.dialogue input')?.focus()
      e.preventDefault()
    }
    return
  }
  if (k === 'enter') {
    release()
    ui.chat()
    e.preventDefault()
    return
  }
  if (k === 'escape') {
    if (ui.page) return ui.open('')
    if (aiming) return cancelAim()
    release()
    ui.open('')
    focus = null
    return
  }
  if (arrows.key(e.key, true, performance.now())) {
    e.preventDefault()
    return
  }
  if (k === 'shift') {
    e.preventDefault()
    if (!e.repeat) {
      shift.down(e.code, performance.now())
      keys.add(k)
    }
    return
  }
  if (['w', 'a', 's', 'd'].includes(k)) {
    e.preventDefault()
    keys.add(k)
    goal = null
    held = false
    return
  }
  if (e.repeat) return
  const classicMove = classicAttack(e)
  if (classicMove !== undefined) {
    e.preventDefault()
    return act(1, undefined, classicMove)
  }
  if (k === 'f4') {
    e.preventDefault()
    return camera.toggleEyes()
  }
  if (e.code === 'Backslash' || k === '#' || k === 'pageup') {
    e.preventDefault()
    if (!e.repeat || state?.me.mount !== 'skywing') return send({ op: 'leap' })
    return
  }
  if (k === 'x' && stt.ptt && stt.enabled) {
    if (!e.repeat) stt.setPttHeld(true)
    return
  }
  if (e.isComposing) return
  const letter = eventLetter(e)
  if (state?.me && allowed(letter)) {
    const p = state.me, school = activeKeys(p)
    const cmd = (e.shiftKey && deskBinding(p,school,'⇧'+letter)) || deskBinding(p,school,letter)
    if (!cmd) return
    e.preventDefault()
    if (Object.hasOwn(spells,cmd) || Object.hasOwn(arts,cmd)) {
      if (!(Object.hasOwn(spells,cmd) ? p.book : p.arts)?.includes(cmd)) return notice(t('Noch zu lernen'))
      return cast(cmd)
    }
    if (!ui.page || !cmd.startsWith('outdoor.')) quick(null,cmd)
    return
  }
  if (number) {
    e.preventDefault()
    if (number.special !== undefined) act(1, undefined, number.special)
    else ui.chooseSlot(number.slot)
  } else if (k === ' ') {
    e.preventDefault()
    act(1)
  } else {
    const page = pageKeys[k]
    if (page) {
      e.preventDefault()
      if (page === 'magic' && trial) ui.book()
      else ui.open(page)
    }
  }
})
window.addEventListener('keyup', (e) => {
  if (e.key.toLowerCase() === 'x') stt.setPttHeld(false)
  arrows.key(e.key, false, performance.now())
  if (e.key === 'Shift') {
    if (shift.up(e.code, performance.now())) send({ op: 'leap' })
    if (e.shiftKey) return
  }
  keys.delete(e.key.toLowerCase())
})
document.addEventListener('focusin', (e) => {
  if (e.target.matches('input,select,textarea') || e.target.isContentEditable) release()
})
const verbs = {
  encounter: 'Untersuchen',
  guildstone: 'Gildenstein ansehen',
  venue: 'Eintreten',
  hall: 'Rathaus betreten',
  seat: 'Hinsetzen',
  sign: 'Wegweiser lesen',
  relic: 'Untersuchen',
  counter: 'Zum Tresen',
  patron: 'Ansprechen',
  stool: 'Hinsetzen',
  palace: 'Schloss betreten',
  tailor: 'Einkleiden',
  exit: 'Ins Freie',
  stove: 'Kochen',
  bed: 'Schlafen',
  evidence: 'Untersuchen',
  npc: 'Sprechen',
  dummy: 'Übungsziel wählen',
  cellGate: 'Zellentor · 1 Dietrich',
  reliquary: 'Schatz der Tiefe',
  rescueOrder: 'Vermisstenmeldung',
  captive: 'Befreien',
  portal: 'Portal benutzen',
  seal: 'Siegel erwecken',
  shrine: 'Schrein nutzen',
  inscription: 'Inschrift lesen',
  cache: 'Schloss öffnen',
  herb: 'Sternkraut sammeln',
  wheat: 'Getreide ernten · −12 Karma',
  rock: 'Erz abbauen',
  tree: 'Holz fällen',
  farm: 'Scheune reparieren',
  loot: 'Plündern',
  stall: 'Handeln',
  house: 'Heim öffnen',
  boat: 'Boot benutzen',
  well: 'Am Brunnen heilen',
  ruin: 'Feuerherz opfern',
  ...Object.fromEntries(
    Object.entries(species).map(([k, v]) => [k, v.dmg ? 'Angreifen' : v.name + ' zähmen']),
  ),
}
function all() {
  const room = state.me.room
  if (room)
    return [
      ...layout(room)
        .filter((o) => verbs[o.type] && (!['seat', 'stool'].includes(o.type) || state.innSeat === o.id ||
          !state.entities.some(q => q.innSeat === o.id)))
        .map((o, i) => ({ ...o, id: o.id || (o.type === 'bed' ? 'bed' + i : o.type) })),
      ...state.entities.filter((o) => o.id !== player.id),
    ]
  const site = !state.guided && chapters[state.me.crown?.stage || 0]?.site
  const local = localObjects(player, 50)
  return [
    ...local
      .filter((o) => site && o.title === site)
      .map((o) => ({ ...o, type: 'evidence' })),
    ...state.loot,
    ...state.homes,
    ...(state.boats || []).map((b) => ({
      ...b,
      type: 'boat',
      r: 1.45,
      burning: b.burning > state.now ? b.burning : 0,
    })),
    ...local.filter((o) => verbs[o.type] && cellVisible(state, o)),
    ...state.blazes.map((b) => ({ ...b, type: 'tree', burning: true, title: 'Feuer löschen', r: 0.49 })),
    ...state.entities.filter((o) => o.id !== player.id && !o.pet),
  ]
}
function pick(x, y, touchLabel) {
  if (!ready) return
  let best,
    weight = 1.1
  const candidates = all()
  if (touchLabel !== undefined && !aiming) {
    // Match the visible name on release, without a DOM overlay that would intercept camera swipes.
    const byId = new Map(candidates.map((o) => [o.type === 'stall' ? o.id + 'shop' : o.id, o]))
    for (const [id, el] of [...labels].reverse()) {
      const o = byId.get(id)
      if (!o || dist(o, player) > 38) continue
      if (!o.runeSmith && !(touchLabel && (
        ['player', 'cow', 'pig', 'farmer', 'guard'].includes(o.type) ||
        species[o.type]?.dmg || o.hostile || verbs[o.type]
      ))) continue
      const box = el.getBoundingClientRect()
      if (x >= box.left && x <= box.right && y >= box.top && y <= box.bottom) return o
    }
  }
  for (const o of candidates) {
    const t = o.type
    if (dist(o, player) > 38) continue
    let h =
      (species[t]?.height || (o.elite ? 3 : 0)) * 0.4 * (eliteScale[o.elite] || 1) ||
      {
        venue: 3.1,
        hall: 3.2,
        seat: 1.08,
        sign: 1.55,
        relic: 1.9,
        counter: 1,
        patron: 1,
        stool: 0.39,
        palace: 3.5,
        tailor: 2.5,
        evidence: 2.2,
        cellGate: 1.32,
        captive: 1.1,
        rescueOrder: 1.1,
        reliquary: 0.75,
        portal: 1.75,
        tree: 2.52,
        house: 3.3,
        farm: 2.8,
        cow: 1.04,
        pig: 0.65,
        wheat: 0.6,
        farmer: 1.3,
        guard: 1.26,
        player: o.swimming ? 0.5 : 1.15,
        orcChief: 1.41,
        orc: 1.09,
        encounter: o.part==='guide' || o.part==='captive' || o.part==='sender' || o.part==='recipient' ? 1.1 : 0.45,
        npc: 1.15,
        dummy: 1.28,
        stall: 1.6,
        well: 1.34,
        rock: 0.67,
        herb: 0.29,
        loot: o.eventId ? 1 : 0.55,
      }[t] ||
      0.67
    const actor = view.actors.get(o.id)
    const pos = actor?.position || o,
      v = view.local(pos.x, pos.z, h),
      s = v.scale
    if (!s) continue
    let w = Math.hypot((v.x - x) / (s * ((o.r || 0.36) + 0.36) * bossAimScale(o)), (v.y - y) / (s * (h * 0.77 + 0.5)))
    if (t === 'sign' && !aiming) {
      const base = ground(o.x, o.z)
      w = Math.min(w, boardHit(o, x, y, (px, pz, h) => view.local(px, pz, h + base - ground(px, pz))))
    }
    // Include a creature's head or rump outside its usual silhouette, still
    // respecting terrain and wall occlusion when it leans or turns.
    if (actor?.beastTargets) {
      for (const bone of actor.beastTargets) {
        const m = bone.matrixWorld.elements
        const point = view.local(m[12], m[14], m[13] - ground(m[12], m[14]))
        if (point.scale)
          w = Math.min(w, Math.hypot(point.x - x, point.y - y) / (point.scale * actor.beastHitRadius * actor.baseScale))
      }
    }
    if (w < weight) {
      weight = w
      best = o
    }
  }
  return best
}
function targetText(o) {
  const d = dist(player, o)
  const { weapon } = state.me
  const name = o.name || o.title || label[o.type] || 'Ziel'
  const text = name + ' · ' + Math.ceil(d) + ' m'
  if (!inFront(player, o, aimYaw())) return text + ' · ' + t('Dreh dich zum Ziel.')
  if (d <= weapons[weapon].range) return text
  const shot = techniques[weapon].find(
    (t, i) => rank(state.me, weapon) >= thresholds[i] && d <= techniqueRange(weapon, t),
  )
  return text + ' · ' + (shot ? shot.name + ' in Reichweite' : 'Geh näher heran.')
}
const touch = touchControls(canvas, {
  tap: choose,
  zoom: view.zoom,
  rotate: camera.rotate,
  stop: () => {
    goal = null
    held = false
    keys.clear()
  },
  target: (e) => {
    const o = pick(e.clientX, e.clientY)
    if (!o?.hp) return
    goal = null
    focus = o.id
    notice(species[o.type]?.dmg || o.hostile ? targetText(o) : (o.name || label[o.type]) + ' anvisiert')
  },
})
const stickEditor = stickPosition($('#stick'), release)
document.addEventListener('click', (e) => {
  if (!ready || !e.target.closest('[data-stick-position]')) return
  ui.open('')
  stickEditor.open()
})
let orbit
const gestures = gameGestures(document, window.visualViewport, release, touch.reset)
canvas.onpointerdown = (e) => {
  if (gestures.recovering || !ready || state?.me.death) return
  if (e.button === 2 && e.pointerType !== 'touch') {
    orbit = e
    canvas.setPointerCapture(e.pointerId)
    return
  }
  if (e.pointerType === 'touch') touch.start(e)
  else choose(e)
}
function choose(e) {
  if (!ready || state?.me.death) return
  const o = e.button === 0 ? pick(e.clientX, e.clientY, e.pointerType === 'touch') : null
  if (aiming?.art) {
    const { art, range } = aiming
    if (art === 'F03' && o?.type !== 'tree') return notice('Wähle einen Baum zum Entzünden.')
    const point = art === 'F03' ? o : view.world(e.clientX, e.clientY)
    if (!point) return notice('Ziele auf den sichtbaren Boden.')
    if (dist(state.me, point) > range) return notice('Zu weit entfernt · ' + range + ' m')
    send({ op: 'art', art, id: focus || undefined, point: { x: point.x, z: point.z } })
    focus = null
    return
  }
  if (o?.type === 'dummy') {
    goal = null
    if (focus === o.id) return act(1, o.id)
    focus = o.id
    return notice(o.name + ' · ' + (practiceHint(o) || 'Erneut antippen oder Grundangriff nutzen.'))
  }
  if (o?.type === 'cow' || o?.type === 'pig' || o?.type === 'farmer') {
    if (o.type === 'farmer' && !o.hostile) return notice(o.title + ' bewacht das Vieh und die Ernte.')
    goal = null
    if (focus === o.id || o.hostile) {
      focus = o.id
      return act(1, o.id)
    }
    focus = o.id
    return notice(
      o.title +
        ' ausgewählt · Töten kostet ' +
        (o.type === 'cow' ? 24 : 18) +
        ' Karma · Erneut antippen oder angreifen.',
    )
  }
  if (o?.type === 'guard') {
    if (!o.hostile) return notice(guardNotice(state.me, state.now))
    focus = o.id
    if (dist(o, player) <= weapons[state.me.weapon].range) return act(1, o.id)
    return notice('Stadtwache anvisiert · Geh näher heran.')
  }
  const hostile = o?.hp && !o.pet && (species[o.type]?.dmg || o.hostile)
  const distance = o && dist(player, o)
  const action = worldAction(e.pointerType, o, distance, hostile && weapons[state.me.weapon].range)
  if (action === 'ignore') return
  if (teammate(state, o?.id)) return selectMate(o.id)
  if (o?.id === state?.me?.id) {
    focus = null
    return
  }
  focus = o?.id
  if (e.shiftKey && o?.hp && o.type !== 'player') {
    goal = null
    notice(hostile ? targetText(o) : label[o.type] + ' anvisiert')
    return
  }
  if (o?.type === 'player') {
    goal = null
    if (!document.body.classList.contains('touch'))
      notice(
        o.name +
          ' · ' +
          Math.ceil(o.hp) +
          ' Leben · ' +
          (!actionsForPlayer(state, o).canFight
            ? 'Geschützt'
            : 'Leertaste · Angriff' + (defaultHint(state.me,'T') ? ' · '+defaultHint(state.me,'T')+' Diebstahl' : '')),
      )
    return
  }
  if (o?.runeSmith && distance <= interactionRange(o)) {
    goal = null
    return act(0, o.id)
  }
  if (action === 'select') {
    if (hostile) return notice(targetText(o))
    const name = o.name || o.title || label[o.type] || 'Ziel'
    return notice(name + ' · ' + Math.round(distance) + ' m · Geh näher heran.')
  }
  if (action === 'use' || (['patron', 'stool', 'seat'].includes(o?.type) && distance < interactionRange(o))) {
    goal = null
    return act(0, o.id)
  }
  if (action === 'attack') return act(1, o.id)
  if (action === 'approach') {
    if (hostile && steering()) {
      // A manually steered character cannot also follow a click-to-attack goal.
      goal = null
      return act(1, o.id)
    }
    const shoot = weapons[state.me.weapon].group !== 'melee' && hostile
    const stop = shoot ? weapons[state.me.weapon].range - 0.65 : (o.r || 0) + 1.58
    goal = { x: o.x, z: o.z, id: o.id, stop, shoot: !!shoot }
    held = false
  } else if (action === 'walk') {
    pointer = { x: e.clientX, y: e.clientY }
    goal = view.world(pointer.x, pointer.y)
    held = !!goal
    pressAt = performance.now()
    if (held) canvas.setPointerCapture(e.pointerId)
  }
}
canvas.onpointermove = (e) => {
  if (orbit?.pointerId === e.pointerId) {
    camera.rotate(
      (e.clientX - orbit.clientX) * (camera.eyes ? -0.25 : 0.38),
      (e.clientY - orbit.clientY) * 0.18,
    )
    orbit = e
    hover = null
    return
  }
  if (e.pointerType === 'touch') return touch.move(e)
  pointer = { x: e.clientX, y: e.clientY }
  hover = pick(pointer.x, pointer.y)
  canvas.style.cursor = hover ? 'pointer' : 'crosshair'
}
canvas.onpointerleave = () => {
  hover = null
}
canvas.onpointerup = (e) => {
  if (e.pointerType === 'touch') return touch.end(e)
  if (held && performance.now() - pressAt > 220) goal = null
  held = false
}
canvas.onpointercancel = (e) => (e.pointerType === 'touch' ? touch.end(e) : release())
canvas.onlostpointercapture = (e) => {
  if (orbit?.pointerId === e.pointerId) orbit = null
  if (e.pointerType === 'touch') touch.end(e)
}
canvas.oncontextmenu = (e) => e.preventDefault()
canvas.onwheel = (e) => {
  e.preventDefault()
  view.zoom(Math.exp(-e.deltaY * 0.0011))
}
$('#use').onclick = () => act(0)
function walk(dt, now, arr) {
  const p = player
  if (state.me.trip) {
    const trip = state.me.trip,
      line = lines.find((l) => l.id === trip.id)
    const pos = line && journey(line, trip.departure, state.now + Math.min(150, now - anchor))
    Object.assign(p, pos || { x: state.me.x, z: state.me.z, a: state.me.a })
    goal = null
    return
  }
  if (state.artActions?.some(a => !a.active && (a.id === 'N03' || a.id === 'N15' || a.id === 'F09') && a.from === p.id)) {
    goal = null
    const f = 1 - Math.exp(-dt * 32)
    p.x += (state.me.x - p.x) * f
    p.z += (state.me.z - p.z) * f
    p.a = state.me.a
    return
  }
  if (state.saddle || (state.me.flight && state.me.flight.height === 0)) {
    steer(0, 0)
    p.x = state.me.x
    p.z = state.me.z
    return
  }
  if (held && now - pressAt > 220) goal = view.world(pointer.x, pointer.y)
  let dx = Number(keys.has('d')) - Number(keys.has('a')),
    dz = Number(keys.has('s')) - Number(keys.has('w'))
  if (touch.axis.x || touch.axis.z) {
    dx = touch.axis.x
    dz = touch.axis.z
    goal = null
  }
  if (!goal) ({ dx, dz } = view.ground(dx, dz))
  if (goal) {
    const o = goal.id ? arr.find((o) => o.id === goal.id) : goal
    if (!o) goal = null
    else {
      goal.x = o.x
      goal.z = o.z
      if (goal.shoot && weapons[state.me.weapon].group === 'melee') {
        release()
        return
      }
      if (
        dist(!o.id && p.hull ? p.hull : p, o) <= (goal.shoot ? weapons[state.me.weapon].range : o.type === 'patron' ? interactionRange(o) - 0.12 : o.id ? (o.r || 0) + 1.93 : 0.19)
      ) {
        if (o.id && state.cool > 0) {
          steer(0, 0)
          return
        }
        if (o.id) act(goal.shoot ? 1 : 0, o.id)
        goal = null
      } else {
        dx = goal.x - (p.hull || p).x
        dz = goal.z - (p.hull || p).z
      }
    }
  }
  const vessel = state.me.boat ? state.boats?.find((b) => b.id === state.me.boat) : null
  if (vessel && vessel.helm !== state.me.id) {
    steer(0, 0, false)
    // Passenger and camera follow the interpolated seat in sailingFrame.
    return
  }
  const len = Math.hypot(dx, dz) || 1
  dx /= len
  dz /= len
  const fighting = state.combat && !vessel && !swimming(p, state.ice)
  p.a = travelYaw(p.a, dx, dz, camera.forward, fighting || camera.eyes || (!(dx || dz) && flying(state.me)))
  const stride = fighting ? combatStride(p.a, dx, dz) : 1
  const run = stride === 1 && !!(dx || dz) && (shift.sprint(now) || touch.axis.run)
  camera.track(dx, dz)
  steer(dx, dz, run)
  if (vessel) {
    const speed = boatSpeed(state.me, vessel, run, state.now + now - anchor)
    const age = Math.max(0, Math.min(0.09, (now - anchor) * 0.001))
    const pace = goal ? Math.min(speed,dist(goal,p.hull)/dt) : speed
    steerHull(p.hull,vessel,dx,dz,pace,dt,age,state.ice,state.boats)
    Object.assign(p,seatOffset(p.hull,0))
    if(dx || dz) p.a=p.hull.a
    return
  }
  if (flying(state.me)) {
    const step = Math.min(flightSpeed * dt, goal ? dist(goal,p) : Infinity)
    const age = Math.max(0, Math.min(.09, (now-anchor)*.001))
    p.sprinting = false
    const predicted = {x:state.me.x,z:state.me.z}
    if (dx || dz) {
      flightStep(p,dx*step,dz*step)
      flightStep(predicted,dx*flightSpeed*age,dz*flightSpeed*age)
    }
    const factor = 1-Math.exp(-dt*20)
    p.x += (predicted.x - p.x)*factor
    p.z += (predicted.z - p.z)*factor
    return
  }
  const speed = travelSpeed(
      state.me,
      swimming(p, state.ice),
      run,
      state.now + now - anchor,
      slope(p, dx, dz),
      stride,
    ),
    obstacles = nearby(p, state.homes)
  p.sprinting = !!(run && (dx || dz) && state.me.sp > 1 && !swimming(p, state.ice))
  if (dx || dz) {
    let step = Math.min(speed * dt, goal ? dist(goal, p) : Infinity)
    move(p, dx * step, dz * step, obstacles, state.ice)
  }
  // Compare prediction with the most recent authoritative position.
  const age = Math.max(0, Math.min(0.09, (now - anchor) * 0.001))
  const cx = state.me.x + dx * speed * age - p.x,
    cz = state.me.z + dz * speed * age - p.z
  const distance = Math.hypot(cx, cz)
  if (distance > 0.007) {
    const factor = correctionFactor(dt, dx || dz, distance)
    const x = p.x, z = p.z
    move(p, cx * factor, cz * factor, obstacles, state.ice)
    diagnostics?.hitches.correction(performance.now(), Math.hypot(p.x - x, p.z - z))
  }
}
function overlays(arr, now) {
  let keep = new Set()
  const raiders = []
  const clock = state.now + Math.max(0, now - anchor)

  const useHint = document.body.classList.contains('touch') || !defaultHint(state.me,'E') ? '' : ' · '+defaultHint(state.me,'E')
  function tag(id, x, z, h, text, style = '', symbol = '', bar = null, crown) {
    const pos = view.actors.get(id)?.position
    const pt = view.local(pos?.x ?? x, pos?.z ?? z, h)
    if (pt.x < -100 || pt.x > innerWidth + 100 || pt.y < 0 || pt.y > innerHeight + 100) return
    if (style.startsWith('foe boss') || style === 'foe champion') {
      pt.x = Math.max(108, Math.min(innerWidth - 108, pt.x))
      if (pt.y < 210 && pt.x > innerWidth - 310) pt.y = 232
      if (pt.y < 195 && Math.abs(pt.x - innerWidth / 2) < 207) pt.y = 211
    }
    if (style === 'foe raider') {
      // Stack nearby labels so the party can still read the attackers' health.
      while (pt.y > 26 && raiders.some((q) => Math.abs(pt.x - q.x) < 151 && Math.abs(pt.y - q.y) < 53))
        pt.y -= 53
      if (pt.y < 99 && Math.abs(pt.x - innerWidth / 2) < 162) return
      raiders.push(pt)
    }
    keep.add(id)
    let el = labels.get(id)
    if (!el) {
      el = document.createElement('div')
      $('#labels').append(el)
      labels.set(id, el)
      if (symbol) el.innerHTML = icon(symbol)
      el.append(document.createElement('span'))
    }
    const baseClass = style.startsWith('float') || style === 'spark' ? style : 'tag ' + style
    el.className = bar ? baseClass + ' has-bar' : baseClass
    const prize=prizes[crown]
    el.style.boxShadow=prize?'0 0 0 2px #'+prize[2].toString(16):''
    el.style.left = pt.x + 'px'
    el.style.top = pt.y + 'px'
    if (state.startPoint?.id === id && id) {
      el.classList.add('start-guide')
      text = '◆ ' + text
    }
    const textNode = el.querySelector('span')
    if ((String(id).startsWith('chat') && style !== 'greeting') || ['outlaw','other','deliver'].includes(style) && bar)
      textNode.translate = false
    setText(textNode, text)
    if (bar && bar.max > 0) {
      if (!el._bar) {
        const track = document.createElement('i')
        track.className = 'hp-bar'
        const fill = document.createElement('b')
        track.append(fill)
        el.append(track)
        el._bar = fill
      }
      const pct = Math.max(0, Math.min(100, Math.round((bar.hp / bar.max) * 100))) + '%'
      if (el._bar.style.width !== pct) el._bar.style.width = pct
    } else if (el._bar) {
      el._bar.parentElement.remove()
      el._bar = null
    }
    const cast = bar?.cast
    if (cast) {
      if (!el._cast) {
        const label = document.createElement('small')
        label.className = 'cast-label'
        label.translate = false
        const fill = document.createElement('b')
        label.append(document.createElement('span'), fill)
        el.append(label)
        el._cast = label
      }
      const label = el._cast, end = castEnd(cast)
      const seconds = (Math.ceil((end - clock) / 100) / 10).toFixed(1).replace('.', language() === 'en' ? '.' : ',')
      const title = (cast.spell ? spells : arts)[cast.id].name
      setText(label.firstChild, (needsFocus(cast.id) ? '◆ ' : '✦ ') + t(title) + ' · ' + seconds + ' s')
      label.lastChild.style.transform = 'scaleX(' + Math.max(0, (clock - cast.at) / (end - cast.at)) + ')'
    } else if (el._cast) {
      el._cast.remove()
      el._cast = null
    }
    updateAffinity(el, bar?.species, language())
  }
  for (const { id, x, z, name } of traders) tag(id + 'shop', x, z, 2.77, name + ' · Markt', '', 'market')
  for (const o of arr) {
    const cast = o.type === 'player' && state.artActions?.find(a => a.from === o.id && preparing(a, clock))
    const limit = o.hp && !o.pet ? Math.max(cast ? 36 : 27, weaponReach[state.me.weapon]) : 27
    if (!o.id || dist(o, player) > (state.duel?.court!=null?2*state.duel.center.r:limit)) continue
    if (o.type === 'player') {
      tag(
        o.id,
        o.x,
        o.z,
        o.boat ? 3.1 : o.mount ? 3.9 + (o.flight?.height || 0) : shoreHeight(view.actors.get(o.id), 2.65 + leap(o, state.now), 1.38),
        o.name + t(
          (prizes[o.crown]?' · ♛ '+prizes[o.crown][0]:'') +
          (o.automated ? ' · KI' : '') +
          (o.away ? ' · Offline' : o.side ? ' · ' + o.side : '') +
          (o.climbing ? ' · Klettern' : '') +
          (o.lifeflowUntil > state.now
            ? ' · ✚ ' + Math.ceil((o.lifeflowUntil - state.now) / 1000) + ' s'
            : '') +
          (o.guildmate && o.id !== state.me.id ? ' · Gilde' : '') +
          (o.honor ? ' · ' + t(o.honor) : '') +
          (o.bounty ? ' · ' + o.bounty + ' G' : '') +
          (o.max ? ' · ' + Math.ceil(o.hp) + '/' + o.max : '')),
        playerTag(state, o),
        '',
        o.max ? { hp: o.hp, max: o.max, cast } : null, o.crown,
      )
    } else if (o.type === 'boat') {
      const plan = boatPlans[o.size] || boatPlans[0]
      if (o.burning)
        tag(
          o.id,
          o.x,
          o.z,
          3.4,
          plan.name + ' brennt · ' + o.condition + ' % · Löschen' + useHint,
          'foe raider',
          '',
          { hp: o.condition, max: 100 },
        )
      else if (focus === o.id || hover?.id === o.id || dist(player, o) < 7.5)
        tag(
          o.id,
          o.x,
          o.z,
          2.6,
          plan.name + ' · ' + o.condition + ' %' + (o.own ? '' : o.holder ? ' · ' + o.holder : ''),
          o.own || o.canBoard ? 'deliver' : 'other',
        )
    } else if (['cow', 'pig', 'farmer'].includes(o.type))
      tag(
        o.id,
        o.x,
        o.z,
        o.type === 'farmer' ? 2.95 : o.type === 'cow' ? 2 : 1.35,
        o.title + (o.hp < o.max || focus === o.id ? ' · ' + Math.ceil(o.hp) + '/' + o.max : ''),
        o.hostile ? 'foe raider' : focus === o.id ? 'deliver' : 'watch',
        '',
        o.hostile || o.hp < o.max || focus === o.id ? { hp: o.hp, max: o.max } : null,
      )
    else if (o.type === 'guard')
      tag(
        o.id,
        o.x,
        o.z,
        3.05,
        '♜ Stadtwache' + (o.hostile || o.hp < o.max ? ' · ' + Math.ceil(o.hp) + '/' + o.max : ''),
        o.hostile ? 'foe raider' : 'watch',
        '',
        o.hostile || o.hp < o.max ? { hp: o.hp, max: o.max } : null,
      )
    else if (
      ['venue', 'hall', 'relic', 'counter', 'palace', 'tailor', 'exit', 'evidence'].includes(o.type)
    )
      tag(
        o.id,
        o.x,
        o.z + (o.type === 'palace' ? 5 : 0),
        o.type === 'hall' ? 6.7 : o.type === 'venue'
          ? 4.7
          : o.type === 'counter'
            ? 4.25
            : o.type === 'exit'
              ? 1.5
              : o.type === 'palace'
                ? 5.15
                : 4.15,
        (isTurnIn(o) ? '✓ ' : '') + (o.type === 'counter' && state.me.room?.kind === 'council'
          ? mayors[state.me.room.station].name + ' · Ratstisch' : o.title) + useHint,
        isTurnIn(o) ? 'deliver turn-in' : 'deliver',
      )
    else if (o.type === 'patron' || o.type === 'stool' || o.type === 'seat') {
      const active = interactable?.id === o.id || hover?.id === o.id
      const clue = !state.guided && o.type === 'patron' && tavernTarget(state.me, o.id)
      if ((active && state.innSeat !== o.id) || clue) tag(o.id, o.x, o.z, o.type !== 'patron' ? 0.88 : o.seat == null ? 2.67 : 1.87,
        (clue ? '✦ ' : '') + o.title + (active ? useHint : ''), clue ? 'deliver' : 'patron')
    }
    else if (o.type === 'farm') {
      const siege = state.worldEvent?.kind === 'siege'
      tag(
        o.id,
        o.x,
        o.z,
        5.83,
        siege ? 'Sonnenhof · ' + state.worldEvent.integrity + ' % · Reparieren' + useHint : 'Sonnenhof',
        siege ? 'foe raider' : 'patron',
      )
    } else if (o.type === 'dummy') {
      const stats = o.tries ? ' · ' + o.damage + ' Schaden · ' + o.hits + '/' + o.tries + ' Treffer' : ' · Übungsziel'
      tag(o.id, o.x, o.z, 2.85, (o.id === focus ? '◆ ' : '') + o.name + stats, o.id === focus ? 'deliver' : 'patron')
    } else if (o.runeDummy) {
      tag(o.id, o.x, o.z, 3.35, t(o.name) + useHint, 'patron')
    } else if (o.instructor || o.markTrader || o.runeSmith) {
      tag(o.id, o.x, o.z, 2.77, o.name + ' · ' + o.job + useHint, 'deliver')
    } else if (o.type === 'encounter') {
      if(o.raid) {
        if(o.help && !o.lit && dist(player,o)<13)
          tag(o.id,o.x,o.z,2.1,t(o.help)+(o.hp!==undefined?' · '+o.hp+'%':'')+(o.usable?useHint:''),'deliver')
        continue
      }
      if(o.part==='shade'||o.part==='stable') continue
      const person = ['guide','captive','sender','recipient','lookout'].includes(o.part)
      const symbol = o.part==='stone' ? symbols[o.index] : o.usable ? '✦' : '◇'
      const label = o.id.startsWith('supply/guide/') ? t('Fuhrmann')+' · ♥ '+o.hp+'/100' +
        (o.usable?' · '+t('Geleitschutz übernehmen'):'') :
        o.phase ? wordsFor(o.phase) : (o.id.startsWith('delivery/') || o.id.startsWith('supply/')) ? t(o.name) : o.part==='stone' ? '' : o.hp!==undefined ? '♥ '+o.hp :
        wordsFor(o.usable?o.part:({captive:'prisoner',cart:'broken',hurt:'patient'})[o.part])
      const owner=o.owner===state.me.name?'':o.owner+' · '
      if (dist(player,o) < (person?24:['seal','key','chest','rim'].includes(o.part)?3.8:8) && !o.lit)
        tag(o.id,o.x,o.z,person?2.8:o.part==='garland'?4.04:1.26,owner+symbol+' '+label + (o.usable && !['fox','lantern'].includes(o.part) ? useHint : ''),'deliver')
    } else if (o.type === 'npc') {
      const label = npcTag(state,o,isTurnIn(o),requiredJobIds,useHint)
      tag(o.id,o.x,o.z,2.77,label.text,label.style)
    } else if (['cellGate', 'captive', 'reliquary', 'rescueOrder'].includes(o.type)) {
      if (dist(o, player) < 10 && sight(player, o))
        tag(o.id, o.x, o.z, o.type === 'cellGate' ? 3.65 : o.type === 'reliquary' ? 1.5 : 2.7,
          (o.type === 'captive' ? '! ' : '') + o.title + useHint, 'deliver')
    } else if (o.type === 'seal' || o.type === 'shrine' || o.type === 'inscription' || o.vault)
      tag(
        o.id,
        o.x,
        o.z,
        o.vault ? 1.46 : o.type === 'shrine' ? 2.35 : o.type === 'inscription' ? 2.25 : 3.26,
        o.title + useHint,
        'deliver',
      )
    else if (o.type === 'portal') {
      const behind = view.local(o.x, o.z).y > view.local(player.x, player.z).y && dist(o, player) < 4.4
      tag(o.id, o.x, o.z, behind ? -0.27 : 3.98, o.title + useHint)
    } else if (o.type === 'loot' && o.eventId)
      tag(o.id, o.x, o.z, 2.1, 'Sternensplitter' + useHint, 'deliver')
    else if (o.type === 'loot')
      tag(
        o.id,
        o.x,
        o.z,
        1.3,
        (o.ownerId ? 'Gepäck · ' : o.reserved ? 'Teambeute · ' : 'Beute · ') + o.name,
      )
    else if (o.hp && (species[o.type]?.dmg || o.hostile))
      tag(
        o.id,
        o.x,
        o.z,
        o.elite
          ? (species[o.type].height || 3.35) * eliteScale[o.elite]
          : species[o.type]?.height ||
              {
                orc: 2.7,
                orcChief: 3.58,
                warden: 3.85,
                golem: 3.1,
                skeleton: 2.55,
                wraith: 2.98,
                wyrm: 2.78,
                bat: 2.58,
              }[o.type] ||
              1.95,
        (o.tauntedUntil > state.now ? (o.tauntedByMe ? '⚔ Auf dich · ' : '⚔ Verspottet · ') :
          o.pacified ? '♪ Beruhigt · ' : '') +
        (o.discord ? '♫ ' : '') +
        (o.hostile
          ? 'Wütend · '
          : o.elite === 'boss'
            ? '♛ Weltboss · '
            : o.elite
              ? '◆ Champion · '
              : species[o.type]?.dungeonBoss
                ? '◆ Endboss · '
                : o.eventId
                  ? '✦ '
                  : o.level === 1
                    ? 'Leicht · '
                    : '') +
          (o.eventId && o.title ? t(o.title) : o.title || label[o.type]) +
          '  ' +
          Math.ceil(o.hp) +
          '/' +
          o.max,
        o.elite === 'boss' && state.boss?.recovering ? 'foe boss recovering' :
          o.elite ? 'foe ' + o.elite : o.eventId ? 'foe raider' : 'foe',
        '',
        { hp: o.hp, max: o.max, species: o.aspect || o.type },
      )
    else if (
      o.hp &&
      species[o.type]?.dmg === 0 &&
      (focus === o.id || hover?.id === o.id || dist(player, o) < 3)
    )
      tag(
        o.id,
        o.x,
        o.z,
        species[o.type].height || 1.85,
        label[o.type] +
          ' · ' +
          (species[o.type].need
            ? 'Zähmen ' + species[o.type].need + ' · ' + species[o.type].amount + ' × '
            : '') +
          names[species[o.type].food] +
          ' · ' +
          odds(state.me, o.type) +
          ' %',
        'deliver',
      )
    else if (o.burning)
      tag(
        o.id,
        o.x,
        o.z,
        3.8,
        'Brand · ' + Math.ceil((o.until - state.now) / 1000) + ' s · Löschen' + useHint,
        'foe raider',
      )
    else if ((focus === o.id || hover?.id === o.id) && o.type !== 'stall')
      tag(
        o.id,
        o.x,
        o.z,
        { tree: 4.7, rock: 1.7, well: 4.35, house: 5.7 }[o.type] || 1.53,
        o.type === 'herb' ? names[o.plant] : label[o.type],
      )
  }
  const guide = state.startPoint
  if (guide && !keep.has(guide.id) && dist(guide, player) < 34) {
    const pos = view.actors.get(guide.id)?.position || guide
    tag('start-marker', pos.x, pos.z, guide.height, '◆ ' + t(guide.name) + ' ↓', 'start-guide')
  }
  for (const [id, e] of view.falls.bodies) {
    if (!e.elite || now * .001 - e.at > e.profile.decay + .34) continue
    const line = lastWords(e.type, e.elite, id, language() === 'en')
    tag('chat-last-' + id, e.origin.x, e.origin.z, e.elite === 'boss' ? 3.2 : 2.45,
      line, 'chat-bubble farewell ' + (e.elite === 'boss' ? 'final-boss' : ''))
  }
  effects = effects.filter((o, i) => {
    let t = (now - o.t) * 0.001
    if (o.fx === 'companion') {
      if (o.pending && t < 0.18) {
        const actor = view.actors.get(o.id)
        if (actor) {
          companionStrike(o, actor)
          o.pending = false
        }
      }
      if (t < 0) return true
      if (t > 1.15 || o.id !== 'pet' + player.id) return false
      companionLabel(o, tag)
      return true
    }
    if (o.chat) {
      const mayor = state.me.room?.kind === 'council' && mayors[state.me.room.station]
      const m = mayor && mayor.id === o.to ? {position: mayor} : view.actor(o.to)
      if (t > (o.greeting ? 5.5 : 4) || !m) return false
      tag('chat' + o.t, m.position.x, m.position.z, 3.8, o.chat, o.greeting ? 'greeting' : o.region ? 'chat-bubble region' : 'chat-bubble')
      return true
    }
    if (
      t < 1.1 &&
      t >= (o.fx === 'arrow' && !(o.motion?.slot >= 0) ? 0.29 : 0) &&
      (o.value !== undefined || !['swing', 'arrow', 'spark'].includes(o.fx))
    )
      tag(
        'num' + o.t + '/' + (o.to || ''),
        o.x,
        o.z,
        o.crit || o.motion?.crit ? 2.65 : 2.35,
        o.value === 0
          ? 'Verfehlt'
          : (o.crit || o.motion?.crit ? '✦ KRIT ' : '') +
              (['spring', 'chorus', 'heal', 'lifetick'].includes(o.fx) ? '+' : o.value ? '−' : '') +
              (o.value || '✦'),
        o.fx === 'lifetick'
          ? 'float lifetick'
          : o.crit || o.motion?.crit
            ? 'float crit'
            : o.motion?.slot >= 0
              ? 'float critical'
              : 'float',
      )
    return t < 1.1
  })
  for (const [k, e] of labels)
    if (!keep.has(k)) {
      e.remove()
      labels.delete(k)
    }
}
function updateAction(arr) {
  const work = state.work
  const nearby = arr.filter(
    (o) =>
      !(state.me.mount && requiresFooting(o)) &&
      (o.type!=='encounter' || (o.usable && !['fox','lantern'].includes(o.part) && (!o.started || o.down || o.waiting))) &&
      dist(o, player) < interactionRange(o) &&
      sight(player, o) &&
      ((o.type === 'player' && !o.away && !state.combat) || verbs[o.type]) &&
      (o.type !== 'farm' || (state.worldEvent?.kind === 'siege' && state.worldEvent.integrity < 100)),
  )
  const handBack = nearby.find(
    (o) => o.type === 'player' && state.me.rescued?.some((pack) => pack.ownerId === o.id),
  )
  const water = !state.me.mount && !state.me.boat && !state.me.room && !state.combat && fishing(player)
  interactable =
    state.me.trip || state.saddle
      ? undefined
      : nearbyAction(nearby, player, handBack?.id || focus, water, work, isTurnIn)
  const o = interactable
  let msg = o ? o.title || verbs[o.type] : ''
  let caption = ''
  if (o?.type === 'captive') msg = o.title + ' · ' + (state.me.rescues?.[o.level] ? 'Befreien' : 'Rettungsauftrag')
  if (o?.type === 'rescueOrder') msg = 'Rettungsauftrag · ' + depthAt(o).rescue.person
  if (o) {
    if (o.type === 'boat') {
      const plan = boatPlans[o.size] || boatPlans[0]
      if (o.burning) {
        msg = 'Feuer auf ' + plan.name + ' löschen'
        caption = 'Löschen'
      } else if (state.me.boat === o.id) {
        msg = plan.name + ' verlassen'
        caption = 'Aussteigen'
      } else if (o.canBoard) {
        msg = plan.name + ' betreten · ' + o.condition + ' %'
        caption = 'Einsteigen'
      } else if (o.own && o.condition <= 0) {
        msg = plan.name + ' (0 %) · unter Heim & Tiere reparieren'
        caption = 'Boot'
      }
    }
    if (o.type === 'counter' && state.me.room?.kind === 'council') {
      caption = 'Reden'
      msg = 'Mit ' + mayors[state.me.room.station].name + ' sprechen'
    }
    if (o.type === 'encounter') {
      caption=o.part==='stone'?symbols[o.index]:'✦'
      if (o.raid) msg=caption=t(o.help)
      else if (o.id.startsWith('supply/')) {
        caption=t('Geleitschutz')
        msg=t('Geleitschutz übernehmen')
      } else msg=(o.help || wordsFor(o.down?'help':o.part)) + (o.part==='stone' ? ' · '+symbols[o.index] : '')
    }
    if (o.type === 'npc') {
      msg = isTurnIn(o) ? '✓ '+t('Abgeben bei')+' '+o.name : 'Mit ' + o.name + ' sprechen'
      if (isTurnIn(o)) caption = 'Abgeben'
    }
    if (o.runeSmith) {
      msg = o.runeDummy ? 'Runen ausprobieren' : o.name + ' · Runenwerkstatt'
      caption = 'Runen'
    }
    if (o.type === 'patron') {
      caption = 'Reden'
      msg = o.role + ' ansprechen'
    }
    if (o.type === 'stool' || o.type === 'seat') {
      caption = state.innSeat === o.id ? 'Aufstehen' : 'Sitzen'
      msg = state.innSeat === o.id ? 'Aufstehen' : o.title
    }
    if (o.hostile && species[o.type]) msg = label[o.type] + ' angreifen'
    if (o.type === 'player')
      msg = handBack === o ? 'Gepäck an ' + o.name + ' zurückgeben' : 'Team · ' + o.name
    if (o.type === 'house' && !o.key) msg = 'Hausladen'
    if (o.type === 'loot')
      msg = o.eventId
        ? 'Sternensplitter bergen'
        : o.ownerId && (o.guildmate || friendly(state, o.ownerId))
          ? 'Gepäck von ' + o.name + ' bergen'
          : 'Plündern · ' + o.name
    if (o.type === 'wheat') msg = 'Ernten · ' + (work?.id === o.id ? 1 : 0) + '/2 · −12 Karma'
    if (o.type === 'farm') msg = 'Reparieren · 2 Holz'
    if (o.type === 'venue' || o.type === 'hall') {
      msg = o.title + ' betreten'
      caption = 'Eintreten'
    }
    if (species[o.type]?.tame && !species[o.type].dmg && !o.hostile) {
      msg =
        label[o.type] +
        ' · ' +
        odds(state.me, o.type) +
        ' % · ' +
        (species[o.type].amount || 1) +
        ' × ' +
        names[species[o.type].food]
      caption = 'Zähmen'
    }
    if (o.type === 'sign') caption = 'Lesen'
    if (o.type === 'palace') msg = 'Schloss betreten'
    if (o.type === 'fish') {
      const line = work?.kind === 'fish' ? work : null
      const bite = line && state.now >= line.biteAt
      caption = !line ? 'Auswerfen' : bite ? 'Einholen' : 'Warten'
      msg = !line
        ? 'Angel auswerfen · 5 Ausdauer'
        : bite
          ? 'Biss! Einholen · ' + Math.ceil((line.until - state.now) / 1000) + ' s'
          : 'Angeln · Warte auf einen Biss'
    }
    if (o.type === 'herb') {
      caption = work?.id === o.id ? 'Pflücken' : 'Prüfen'
      msg =
        names[o.plant] +
        ' ' +
        caption.toLowerCase() +
        ' · ' +
        herbChance(rank(state.me, 'herb')) +
        ' % Erfolg'
    }
    if (!o.burning && (o.type === 'rock' || o.type === 'tree')) {
      caption = o.type === 'tree' ? 'Fällen' : 'Abbauen'
      const item = o.type === 'rock' ? 'ore' : 'wood'
      const step = work?.id === o.id ? work : null
      msg +=
        ' · ' +
        (step?.done || 0) +
        '/' +
        (step?.required || strokes(rank(state.me, item))) +
        ' · ' +
        strokeCost[item] +
        ' Ausdauer je Hieb'
    }
  }
  const selected = focus && state.entities.find(q => q.id === focus && !q.pet)
  const hostile = selected && (['cow', 'pig'].includes(selected.type) || species[selected.type]?.dmg || selected.hostile)
  const symbol = interactionIcon(state, o, hostile, selected)
  const pad = $('#strikepad')
  primaryButton(pad, state, symbol, msg, icon, caption)
  if (state.startPoint && pad.firstElementChild) {
    const button = pad.firstElementChild
    if (button.dataset.nearby !== (o?.id || '')) button.dataset.nearby = o?.id || ''
  }
  const use = $('#use'), useKey = defaultHint(state.me,'E')
  if (use.dataset.msg !== msg || use.dataset.key !== useKey) {
    if (!msg) use.replaceChildren()
    else if (use.firstElementChild && use.dataset.key === useKey)
      use.firstElementChild.lastChild.textContent = msg
    else {
      use.innerHTML = useKey ? '<button><kbd>E</kbd></button>' : '<button></button>'
      use.firstElementChild.append(msg)
    }
    use.dataset.msg = msg
    use.dataset.key = useKey
  }
  if (symbol && (o.type === 'wheat' || o.type === 'tree' || o.type === 'rock' || o.type === 'herb'))
    return o
}
// Keep input responsive independently of GPU frame time.
let lastSim = performance.now()
function simulate(now, arr) {
  if (!ready || state.me.death || state.me.jail || now <= lastSim) return
  if(state.duel?.court!=null && (state.duel.outcome || state.duel.watching || state.now<state.duel.start)){
    lastSim=now
    return
  }
  arrows.update(now)
  walk(Math.min(0.085, (now - lastSim) / 1000), now, arr)
  lastSim = now
}
setInterval(() => {
  if (!ready) return
  const now = performance.now()
  diagnostics?.hitches.timer(now)
  if (now - lastSim > 22) simulate(now, goal?.id ? all() : [])
}, 24)
let failedFrame = false
canvas.addEventListener('webglcontextlost', () => stalls.fault(performance.now(), 'webgl'))
function frame(now) {
  try {
    drawFrame(now)
    failedFrame = false
  } catch (error) {
    if (failedFrame) {
      setTimeout(() => requestAnimationFrame(frame), 250)
      return
    }
    failedFrame = true
    stalls.fault(performance.now(), 'frame')
    console.error(error)
  }
  requestAnimationFrame(frame)
}
function drawFrame(now) {
  const dt = Math.max(0.001, Math.min(0.09, (now - last) * 0.001))
  last = now
  if (ready) {
    const start = performance.now()
    if (!document.hidden) stalls.frame(start, !!state.combat)
    diagnostics?.hitches.begin(start, !!state.combat)
    const arr = all()
    simulate(now, arr)
    const resource = updateAction(arr)
    const visual = sailingFrame(motion.sample(now),player)
    if (player.room?.kind === 'inn') state.innBeat = audio.innBeat() ?? silentBeat(player.room.station, state.now, state.innShow)
    const strike = view.draw(
      { ...state, entities: visual.entities, boats:visual.boats, focus, aimYaw: aimYaw() },
      player,
      now * 0.001,
      dt,
      goal,
      resource || arr.find((o) => o.id === (hover?.id || focus)),
      ui.planning,
      state.now + Math.min(100, Math.max(0, now - anchor)),
      visual.clock,
      editor,
    )
    overlays(arr, now)
    sky(state, strike)
    diagnostics?.hitches.phase('hud', performance.now())
    audio.follow(player, state.weather, state.me.mount, state, view.horizontal, view.songbirds, view.pond)
    diagnostics?.hitches.phase('sound', performance.now())
    if (!lobby.managing) load.style.display = 'none'
  }
}
log(
  document.body.classList.contains('touch')
    ? 'Links mit dem Steuerknüppel laufen. Waagerecht wischen zum Drehen, senkrecht zum Neigen. Minikarte antippen für die Weltkarte.'
    : 'WASD oder Linksklick zum Laufen. Pfeiltasten oder rechte Maustaste zum Umsehen. M öffnet die Karte.',
)
connect()
requestAnimationFrame(frame)
