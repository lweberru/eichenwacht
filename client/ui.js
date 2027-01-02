import { accessKey } from './arenaAccess.js'
import { beginDetails, inspectMap } from './mapDetails.js'
import { battlePanel } from './battleReview.js'
import { contactPanel } from './contactPanel.js'
import { kitPanel } from './kitPanel.js'
import { rememberKeys, restoreKeys } from './abilityKeys.js'
import { herbBook, waitForSearch, atlasPanel, paintHerbs } from './herbBook.js'
import { deedsPanel } from './deeds.js'
import { requests } from './contracts.js'
import { shopPrice } from './reputation.js'
import { reputationPanel } from './regionalJournal.js'
import { describeWeather } from './climateAdmin.js'
import { localWeather } from './climate.js'
import { camera as mapCamera, mapGestures, preferences as mapPreferences, span as mapSpan } from './mapCamera.js'
import { streams, reliefLayer, landscape3D } from './mapTerrain.js'
import { toolbar as mapToolbar, mapButtons } from './mapToolbar.js'
import { springs } from './springs.js'
import { autoAttack, setAutoAttack } from './autoAttack.js'
import { pathPanel } from './paths.js'
import { practiceInfo } from './practiceGuide.js'
import { recoveryLeft, warmup } from './recovery.js'
import { bandDialogue, bandIntent } from './band.js'
import { practiceNear } from './runePractice.js'
import { previewStone, previewDummy } from './runePreview.js'
import { myths, ritual } from './mythic.js'
import { fusion } from './runeFusion.js'
import { runeItems, smiths, runeDummies } from './runeLore.js'
import { workshop, smithNear } from './runeWorkshop.js'
import { diagnostics, stalls } from './performanceMeter.js'
import { chatLine, languagePicker, confirmText, t, language, hasSource } from './i18n.js'
import { lowQuality, rememberQuality, cycleRunes, runeQuality } from './quality.js'
import { farms } from './farms.js'
import { supplyPanel } from './supplyPanel.js'
import { spellRack } from './spellRack.js'
import { attributeText, potionText } from './vitalText.js'
import { paths as masteryPaths } from './masteries.js'
import {budget,points} from './masteries.js'
import {masteryPanel,teacherLinks} from './masteryPanel.js'
import { characterSheet, equipmentAction, showFigure } from './character.js'
import { kitDrag } from './kitDrag.js'
import { memberLink, updateLinks, paintParty } from './partyMap.js'
import { gameWindows } from './windows.js'
import { setupChat, chatHistory } from './hudChat.js'
import { openKeyDesk } from './keyDesk.js'
import { adventuring, setAdventure, fieldKeys } from './keyProfiles.js'
import { fieldChoice } from './skillMenu.js'
import { commandKey, defaultHint } from './abilityKeys.js'
import { classic, useClassic } from './keyboard.js'
import { altitude, leap } from './relief.js'
import { guildPanel, guildRequest, bindGuildInvite, previewCrest, paintGuild } from './guilds.js'
import { tradePanel } from './tradePanel.js'
import { startJournal, startTrail, paintStart } from './startTrail.js'
import { onboardingView } from './onboarding.js'
import { collectTrackedQuests, renderTrackerHtml, TRACKER_LIMIT } from './questTracker.js'
import { updateDepartures } from './routeMap.js'
import {
  visitPanel,
  innJournal,
  municipalJournal,
  innDestination,
  guideInn,
  journeyLabel,
  follow,
  guideSmith, guideResource,
  guideHall,
  guideHome,
  guideBoat,
  guideMate,
  paintRoute,
  discoveries,
  route,
} from './visits.js'
import { boatPlans } from './boats.js'
import { paintHome, paintBoat } from './homePin.js'
import { plazas, park } from './streets.js'
import { specialty, venues, sights, signs, zones, settlements } from './provinces.js'
import { ORIGIN, woods, meadows, ridges } from './land.js'
import { firstSteed, saddleTime, trackable } from './mounts.js'
import { repairCost, thresholdWear, remaining, preparing, castEnd } from './combat.js'
import { strikepad, attackDetails } from './strikepad.js'
import { objective, chapterFor } from './questTargets.js'
import { storyKey, storyBearing, storyPage, cupPage, cupPrompt } from './tales.js'
import { chroniclePanel, crownLink } from './chronicle.js'
import { portrait, preview, wardrobe, tailorAt, readLook } from './wardrobe.js'
import { residence, boatsSection, homeSection, homeTabs } from './residence.js'
import { tailors, castle } from './world.js'
import { blueprints, layout, floorPlan } from './estate.js'
import { karmaText, lawStatus, safePassage, reputation } from './justice.js'
import { actionIcons, actionMenu } from './actions.js'
import { displaySlot } from './gallery.js'
import { trials, masterHint } from './floorTrials.js'
import { recoveryPanel, localKey } from './recoveryPanel.js'
import { returnPanel } from './returnPanel.js'
import { canSleep, skillMenu } from './skillMenu.js'
import { questPins, markOrders, legend } from './markers.js'
import { companionList, modePanel } from './companions.js'
import { challenges as drillGoals,drills as drillNames } from './drills.js'
import { drillPanel,academyLink,watchDemo } from './drillPanel.js'
import { duels } from './duels.js'
import { leagueView,prompt as leaguePrompt } from './leaguePanel.js'
import { combatRooms as rooms,outline,courtHalf,gateHalf } from './arenaRooms.js'
import { partyKey, partyPanel, redPlayer } from './cooperation.js'
import { speech, panelSpeech } from './speech.js'
import { activated } from './labyrinth.js'
import { floorStatus, dungeonGuide, restKey, restPanel } from './records.js'
import { openRanking } from './ranking.js'
import { editor, refreshBar, pin, picker, material } from './shortcuts.js'
import { binding, pages } from './bindings.js'
import { showBadges } from './effectBadges.js'
import { comboBadge, activeSchool, schools } from './martialRack.js'
import { art } from './itemArt.js'
import { danger, frontier, camps, bastions } from './frontier.js'
import { inventory, fillPack, stables, gearName, properties, duration } from './loadout.js'
import { herbList } from './grimoire.js'
import { elixirs } from './arcana.js'
import { gear, craftingQuantity } from './equipment.js'
import { surveyReader } from './fog.js'
import { burning, hour, darkness, inDarkness } from './exploration.js'
import { displayGuide } from './guideModels.js'
import { guide, tamingHint } from './fieldguide.js'
import { iceAt, swimming } from './land.js'
import { journal, journeyRequest, questHistory } from './journal.js'
import { events, recommendedParty, grades, eventGold, practiceBonus } from './events.js'
import { beginDialogue, talkButton } from './dialogue.js'
import { patrons, residents, traders, direction } from './quests.js'
import { surface } from './chart.js'
import { dungeonSize } from './deepWings.js'
import { depthAt, depths, species } from './depths.js'
import {
  weapons,
  attributes,
  groups,
  skillMode,
  maxima,
  rank,
  statExercises,
  skillValue,
  statValue,
  decimal,
  agilitySkills,
} from './progression.js'
import { weatherNames, ruins, town, localObjects, markets, SIZE } from './world.js'
import { dist, safe, zone, skills, names, label, spells } from './world.js'
import { catalog, manuals } from './martialEconomy.js'
import { arts } from './martial.js'
import { markTrader, markPrices, markShelves, tradeRange } from './bossShop.js'
import { quakeCue } from './quake.js'
export const $ = (s) => document.querySelector(s)
const paths = {
  ...actionIcons,
  wardrobe: 'M4 5 9 2Q12 8 15 2L20 5 23 10 18 12V22H6V12L1 10Z',
  guilds: 'M3 3H21V11Q21 17 12 22Q3 17 3 11ZM12 6L14 10L18 11L14 13L12 17L10 13L6 11L10 10Z',
  arena: 'M5 17 2 6l6 5 4-8 4 8 6-5-3 11H5ZM5 21h14',
  team: 'M2 21V18Q2 14 9 14T16 18V21M15 5A4 4 0 0 1 15 12M18 14Q22 15 22 18V21M9 4A4 4 0 1 1 9 12A4 4 0 1 1 9 4',
  ranking: 'M6 3H18V9Q18 15 12 15T6 9Z M6 5H2Q2 11 7 11 M18 5H22Q22 11 17 11 M12 15V20M7 21H17',
  pick: 'M3 21 16 8M7 3Q19 3 21 17L15 10 12 8Z M15 5 18 2 21 5 19 8',
  flower:
    'M12 22V10M12 19Q3 19 3 12Q10 12 12 19M12 22Q14 15 21 15Q21 21 12 22M12 3C7 -2 5 4 7 6C3 8 8 13 12 9C16 13 21 8 17 6C20 3 16 -1 12 3Z',
  portal: 'M4 21V10A8 8 0 0 1 20 10V21H4ZM12 6V16M8 12 12 16 16 12',
  water: 'M12 2Q5 11 5 15A7 7 0 0 0 19 15Q19 11 12 2ZM8 15Q8 18 11 19',
  fish: 'M6 12 2 7V17L6 12Q14 2 22 12Q14 22 6 12ZM16 10V11',
  handback:
    'M2 14H6L10 17H15Q19 13 22 15L15 22H8L2 19ZM7 5 13 2 19 5V11L13 14 7 11Z M7 5 13 8 19 5M13 8V14',
  wand: 'M3 21 15 9M6 17 7 18M12 5 18 2 22 6 19 12 14 10Z M6 4V10M3 7H9M17 15V21M14 18H20',
  axe: 'M5 22 17 2M8 3Q13 7 21 8L19 12Q18 20 9 18L13 11 6 8Z',
  crossbow: 'M2 5Q12 11 22 5M3 6 12 16 21 6M10 8V21H14V8 M12 11V2M9 5 12 2 15 5',
  bow: 'M4 3C10 2 11 6 14 9L15 10C18 13 22 14 21 20M4 3L6 18L21 20M3 21L21 3M15 3H21V9M4 17L7 20',
  arrow: 'M2 22L21 3M14 4L21 3L20 10L14 4M2 22V17L6 13V18H11L7 22H2',
  quests:
    'M6 3H20Q23 3 22 8H18V6Q18 3 20 3 M18 6V19Q18 22 15 22H4Q1 22 2 17H14Q13 22 16 22 M6 17V6Q6 3 9 3 M9 8H15 M9 12H13',
  magic: 'M12 1L14 9L22 12L14 14L12 23L10 14L2 12L10 9Z M4 3V7 M2 5H6 M20 17V21 M18 19H22',
  bag: 'M9 5V4Q9 2 12 2T15 4V5 M4 17V11A7 6 0 0 1 11 5H13A7 6 0 0 1 20 11V19Q20 22 17 22H7Q4 22 4 19Z M8 10H16 M8 21V15H16V21 M12 14V17 M4 13H2V19H4 M20 13H22V19H20',
  skills:
    'M12 6Q6 2 2 4V19Q6 17 12 21Q18 17 22 19V4Q18 2 12 6V21 M5 8L9 9 M5 12L9 13 M15 9L19 8 M15 13L19 12',
  craft:
    'M4 20L13 10L16 13L6 22Z M9 5L13 2L22 11L18 15L15 12L16 10L12 6L10 7Z M9 14L3 8L2 4L6 5L11 11 M15 16L20 21L21 19L16 14',
  home: 'M2 12L12 3L22 12 M5 10V21H10V14H14V21H19V10 M16 6V4H19V9',
  settings:
    'M9 4L10 2H14L15 4L17 5L20 5L22 9L20 11V13L22 15L20 19L17 19L15 20L14 22H10L9 20L7 19H4L2 15L4 13V11L2 9L4 5L7 5Z M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
  map: 'M2 5L9 2L15 5L22 2V19L15 22L9 19L2 22Z M9 2V19 M15 5V22',
  safe: 'M12 2L21 6V12Q20 18 12 22Q4 18 3 12V6Z M8 12L11 15L16 9',
  bad: 'M3 3L7 4L19 16L16 19L4 7Z M14 20L20 14 M17 18L21 22 M16 8L20 4 M7 15L3 19',
  sun: 'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12 M12 1V4 M12 20V23 M1 12H4 M20 12H23 M5 5L7 7 M17 17L19 19 M5 19L7 17 M17 7L19 5',
  chat: 'M3 4H21V17H10L4 21V17H3Z M7 9H17 M7 13H13',
  market: 'M3 10L5 3H19L21 10Q19 15 15 11Q12 15 9 11Q5 15 3 10 M5 13V21H19V13 M10 21V16H14V21',
}
export const icon = (k) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[k] +
  '"/></svg>'
const titles = {
  mastery:'Spezialisierung',
  voyage: 'Der leere Stuhl',
  cups: 'Hirschwurf',
  venue: 'Zu Besuch',
  sign: 'Wegweiser',
  relic: 'Entdeckung',
  wardrobe: 'Garderobe',
  ...pages,
  material: 'Verwendung',
  dialogue: 'Gespräch',
  guidebook: 'Bestiarium',
  recap: 'Deine Rückkehr',
  battle: 'Kampfbericht',
  contacts: 'Kontakte',
  kits: 'Ausrüstungsvorlagen',
  herbal: 'Kräuterbuch',
  tracking: 'Tierfährte lesen',
  deeds: 'Meine Abenteuer',
  market: 'Markt von Lichtfurt',
  trade: 'Handel',
  runeForge: 'Runenwerkstatt',
  bossShop: 'Taron · Markenhändler',
}
export const menus = {
  magic: 'B',
  bag: 'I',
  skills: 'K',
  team: '9',
  craft: 'C',
  home: 'H',
  arena: '',
  settings: 'O',
  map: 'M',
}
const row = (k, text, btn = '', portrait = '') =>
  '<div class="row">' + (k ? art(k) : portrait) + '<div>' + text + '</div>' + btn + '</div>'
const button = (txt, op, item = '', disabled = false) =>
  '<button data-op="' +
  op +
  '" data-item="' +
  item +
  '" ' +
  (disabled ? 'disabled' : '') +
  '>' +
  txt +
  '</button>'
const money = (p) => row('gold', '<strong>' + (p.bag.gold || 0) + ' Gold</strong>')
const visibilityToggle = (item, label, hidden) =>
  `<button data-op="gearVisibility" data-item="${item}" aria-pressed="${!!hidden}">${label} · ${hidden ? 'An' : 'Aus'}</button>`
const tags = {
  bow: 'Standardschüsse ohne Munition',
  crossbow: 'Durchschlägt Gegner mit Spezialschüssen',
  wand: 'Verstärkt den Stabangriff',
  axe: 'Für breite Hiebe und Einzeltreffer',
  arrow: 'Spezialschüsse mit Bogen und Armbrust',
  torch: 'Sechs Minuten Licht bei Nacht und im Dungeon',
  core: 'Für epische Ausrüstung aus dem Handwerk',
  shield: 'Pariert automatisch',
  mace: 'Schwere Nahkampfwaffe',
  rapier: 'Schnelle Nahkampfwaffe',
  lockpick: 'Öffnet eine verschlossene Truhe',
  bandage: 'Versorgt Wunden',
  rune: 'Reise zwischen Städten über die Weltkarte',
  resin: 'Zauberzutat aus Holz',
  dew: 'Zauberzutat vom Angeln',
  shard: 'Zauberzutat aus Eisenadern',
  armor: '−4 Schaden durch Kreaturen',
  sword: '+12 Nahkampfschaden',
  ruby: 'Opfergabe oder Tierfutter',
  potion: 'Heilt 45–120 Leben',
  grain: 'Vom Acker · für Landbrot',
  meat: 'Von Rind oder Schwein · für Braten',
  loaf: 'Heilt 18 Leben und füllt Ausdauer',
  roast: 'Heilt 24 Leben und füllt Ausdauer',
  bread: 'Heilt 15 Leben und füllt Ausdauer',
  chest: 'Zum Hausbau',
  fish: 'Zum Zähmen und Züchten',
}
let historyLog
export function log(text, tone = '', packet) {
  const e = document.createElement('div')
  if (packet) {
    const badge = { world: 'Welt', team: 'Team', region: 'Region', guild: 'Gilde' }[tone]
    chatLine(e, badge ? t(badge) + ' · ' + text : text, packet, historyLog?.author?.(packet))
  } else e.textContent = text
  e.className = tone
  historyLog ??= chatHistory($('#history'))
  historyLog.append(e)
}
let heraldTimer
export function announce({ kind, area, message, phase, title: custom }) {
  const title = (custom || events[kind].title) + ' · ' + area
  log(title + ' · ' + message, 'gold')
  const el = $('#herald')
  clearTimeout(heraldTimer)
  setText(el.querySelector('strong'), title)
  setText(el.querySelector('span'), message)
  el.hidden = false
  heraldTimer = setTimeout(
    () => {
      el.hidden = true
    },
    phase === 'join' ? 5000 : 7500,
  )
}
function updateEvent(state) {
  const e = !state.guided && state.worldEvent,
    card = $('#world-event')
  card.hidden = !e
  if (!e) return
  const p = state.me,
    info = events[e.kind],
    seconds = Math.max(0, Math.ceil((e.expires - state.now) / 1000))
  const time = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
  const tasks=e.points.filter(o=>o.task)
  const point = e.points.find(o=>o.fire || o.focus) ||
    (tasks.length?tasks:e.points).reduce((a,b)=>dist(p,b)<dist(p,a)?b:a)
  const where = p.room || depthAt(p) ? 'An der Oberfläche' : direction(p, point, false)
  const remaining = e.remaining ?? e.points.length
  const eta = Math.max(0, Math.ceil((e.arrival - state.now) / 1000))
  const wave = e.waves > 1 ? t('Welle')+' ' + e.wave + '/' + e.waves : ''
  const count = e.arrival
    ? (wave || t('Beginn')) + ' · ' + eta + ' s'
    : e.step ? [wave, t(e.step)+' '+(e.seconds!==undefined?e.seconds+' s':e.count+'/'+e.max),
        e.cold?t('Zum Feuer'):e.sick?t('Infiziert'):''].filter(Boolean).join(' · ')
    : e.kind === 'siege'
      ? 'Hof ' + e.integrity + ' % · ' + wave
      : e.kind === 'arson'
        ? 'Verlust ' + (3 - e.integrity) + '/3 · ' + wave
        : (wave ? wave + ' · ' : '') + (e.total - remaining) + '/' + e.total
  const plan = { sturm: 'Sturmangriff', jagd: 'Jagd auf Verteidiger', zange: 'Zangenangriff' }[e.tactic]
  const detail = e.arrival
    ? ''
    : e.integrity !== undefined
      ? ' · ' +
        remaining +
        ' Gegner' +
        (e.burning ? ' · ' + (e.burning === 1 ? '1 Brand' : e.burning + ' Brände') : '') +
        (plan ? ' · ' + plan : '')
      : ''
  if (card.dataset.event !== e.id || card.dataset.locale!==language()) {
    card.dataset.event=e.id
    card.dataset.locale=language()
    setText(card.querySelector('small'),t('Weltereignis')+' · '+t(grades[e.grade])+(e.elite?' · '+t('Elite'):''))
    card.dataset.kind = e.kind
    card.querySelector('.pennant').innerHTML = icon(e.kind === 'stars' ? 'magic' : 'bad')
    setText(card.querySelector('strong'), info.title)
  }
  setText(card.querySelector('time'), time)
  setText($('#event-progress'), count)
  setText($('#event-route'), where)
  const destination = $('#recovery-target')
  if (destination && destination.dataset.event === e.id) setText(destination,where)
  const target = $('#event-target')
  if (target)
    setText(
      target,
      [t(grades[e.grade]), e.elite?t('Elite'):'', t('Empfehlung')+' '+recommendedParty(e.kind,e.grade),
       t('Teilnehmer')+' '+e.helpers].filter(Boolean).join(' · ')+'\n'+
      eventGold(e)+' '+t('Gold')+' · 1 '+t('Reiserune')+' · +'+practiceBonus[Math.min(e.grade,info.grade)]+' % '+t('Übung')+
      (Math.min(e.grade,info.grade)>=3?' · '+t('Runenstein'):'')+'\n'+
      count + detail + ' · ' + time + ' übrig\n' + (depthAt(p) ? where : direction(p, point)),
    )
}
export function notice(text, tone = 'gold') {
  const e = document.createElement('div'),
    c = $('#notices')
  if (tone === 'whisper') e.translate = false
  e.textContent = text
  e.className = tone
  // A repeated warning refreshes its lifetime without displacing another message.
  for (const other of [...c.children])
    if (other.className === tone && other.textContent === text) other.remove()
  c.append(e)
  if (c.children.length > 2) c.firstChild.remove()
  setTimeout(() => e.remove(), 2550)
}
export function setText(el, t) {
  if (el.textContent !== t && !hasSource(el, t)) el.textContent = t
}
export function setup(send, act, quality, sound, cast, quick, camera, animateSpeech, stt, onSelectMate, recovery, toggleMeter) {
  const orderDraft={item:'ore',qty:1,hours:6,gold:5}
  let folio, pick={stake:0, mask:0, to:'house'}
  const reading = panelSpeech(speech, animateSpeech)
  const inBand = () => page === 'venue' && shop === 'band' && state?.me.room?.kind === 'inn'
  const band = bandDialogue(send, () => {
    reading.close()
    signature = ''
    main.scrollTop = 0
    render()
  }, () => open(''))
  function talkToBand(guest) {
    band.reset(guest)
    open('venue','band')
  }
  function bandVoiceInput(text) {
    const room = state?.me.room
    if (room?.kind !== 'inn') return false
    const action = bandIntent(text,room.station,inBand())
    if (!action) return false
    if (!inBand()) {
      if (action === 'cancel') return true
      talkToBand()
      if (action === 'list' || action === 'help') return true
    }
    band.choose(action,state,text)
    return true
  }
  let advanced
  let trainingFilter = 'Alle'
  let skillGroup = 'Alle'
  let activeStatTip = ''
  const openSkills = new Set()
  let settingsTab = 'game'
  let craftTab = 'all'
  let craftFilter = 'all'
  let mapTab = 'overview', atlasFilter = 'all', herbData, herbOwner
  function loadHerbs(owner=state.me.id) {
    if (herbOwner !== owner) {
      herbOwner = owner
      herbData = undefined
      atlasFilter = 'all'
    }
    send({op:'herbBook'})
  }
  let mapTown = ''
  const mapView = { ...mapPreferences(), zoom: 1, cx: ORIGIN, cz: ORIGIN, depth: null }
  const statDetails = {
    str: 'Stärke erhöht maximale Lebenspunkte und Nahkampf-/Waffenschaden.',
    dex: 'Geschick steigert Ausdauer, Treffsicherheit und Angriffsgeschwindigkeit.',
    int: 'Intelligenz erhöht maximales Mana sowie Stab-, Zauber- und Heilwirkung.',
    agi: 'Tempo steigert die Laufgeschwindigkeit an Land um bis zu 20 %.',
  }
  function clampMapView(d) {
    const key = d ? d.x : 'surface'
    if (mapView.depth !== key) {
      mapView.depth = key
      mapView.zoom = 1
      mapView.cx = d ? d.x : ORIGIN
      mapView.cz = d ? 0 : ORIGIN
    }
    const maxZ = d ? 4 : 10
    mapView.zoom = Math.max(1, Math.min(maxZ, mapView.zoom))
    const baseSpan = d ? dungeonSize : SIZE * 2 + 30
    const half = baseSpan / 2
    const visibleHalf = half / mapView.zoom
    const centerX = d ? d.x : ORIGIN
    const centerZ = d ? 0 : ORIGIN
    const maxOff = Math.max(0, half - visibleHalf)
    mapView.cx = Math.max(centerX - maxOff, Math.min(centerX + maxOff, mapView.cx))
    mapView.cz = Math.max(centerZ - maxOff, Math.min(centerZ + maxOff, mapView.cz))
  }
  const readSurvey = surveyReader()
  const localSkills = skillMenu(send, act, open, art, icon)
  let board, guildBook, guildPane, showGuildMatches, selection, lastDepartureTick, activeTrade, tradeInvite
  const renderStart = startTrail(send, setText)
  const qtEl = $('#quest-tracker')
  let qtCollapsed = false,
    lastQtHtml = '',
    qtOwner = '',
    qtKnownReady = new Set()
  try {
    qtCollapsed = localStorage.getItem('ew-qt-collapsed') === '1'
  } catch {}
  qtEl?.addEventListener('click', (e) => {
    if (e.target.closest('[data-qt-toggle]')) {
      qtCollapsed = !qtCollapsed
      try {
        localStorage.setItem('ew-qt-collapsed', qtCollapsed ? '1' : '0')
      } catch {}
      lastQtHtml = ''
      renderQuestTracker()
      return
    }
  })
  function renderQuestTracker() {
    if (!state) return
    const p = state.me
    const limit = innerWidth <= 720 ? 3 : TRACKER_LIMIT
    const view = collectTrackedQuests(state, limit)
    const journalBtn = $('#journal')
    if (journalBtn) {
      journalBtn.classList.toggle('ready', view.readyCount > 0)
      setText(
        $('#journal span'),
        state.guided ? 'Startpfad' : 'Aufträge' +
          (view.total ? ' · ' + view.total : '') +
          (view.readyCount ? ' (✓ ' + view.readyCount + ')' : ''),
      )
    }
    // Initialize known ready quests silently on character join, then announce newly completed ones.
    if (state.guided || qtOwner !== p.id) {
      qtOwner = state.guided ? null : p.id
      qtKnownReady = new Set(view.readyList.map((o) => o.key))
    } else {
      const currentReady = new Set(view.readyList.map((o) => o.key))
      const newlyReady = view.readyList.find((o) => !qtKnownReady.has(o.key))
      qtKnownReady = currentReady
      if (newlyReady) {
        log('✓ Auftrag erfüllt · ' + newlyReady.title, 'team-ready')
        sound.effect('quest-ready', 0)
      }
    }
    if (!qtEl) return
    if (!view.total || state.duel) {
      if (!qtEl.hidden) {
        qtEl.hidden = true
        qtEl.replaceChildren()
        lastQtHtml = ''
      }
      return
    }
    const html = renderTrackerHtml(view, qtCollapsed)
    if (html === lastQtHtml) return
    lastQtHtml = html
    qtEl.hidden = false
    qtEl.innerHTML = html
  }
  const windup = document.createElement('div')
  windup.id = 'casting-progress'
  windup.hidden = true
  $('#hud').append(windup)
  const training=drillPanel()
  let resultsPending=false
  const practiceHud=document.createElement('button')
  practiceHud.id='practice-hud'
  practiceHud.hidden=true
  $('#hud').append(practiceHud)
  let guestDraft={}
  document.addEventListener('change',e=>{
    if(e.target.hasAttribute('data-duel-court'))guestDraft.court=Number(e.target.value)
    if(e.target.dataset.guest==='level')guestDraft.level=Number(e.target.value)
    if(e.target.dataset.guest==='path')guestDraft.path=e.target.value
    const f=e.target.dataset.config
    if(!f)return
    training.configure(f,e.target.type==='checkbox'?e.target.checked:e.target.value)
    const expanded=main.querySelector('.drill details')?.open
    const top=main.scrollTop
    signature=''
    render()
    const detail=main.querySelector('.drill details')
    if(detail&&expanded)detail.open=true
    main.scrollTop=top
  })
  const leagueHud=document.createElement('div')
  leagueHud.id='league-prompt'
  leagueHud.hidden=true
  $('#hud').append(leagueHud)
  let league, lastPrompt=''
  function leagueAction(action,item){
    const b=state.league
    if(action==='accept'||action==='cancel'){
      if(b) send({op:'league',action,id:b.id,pair:b.pair})
      return
    }
    if(action==='open') {
      const count = state.league?.n || state.party?.members.length || 1
      const n = [1,2,4].includes(count) ? count : 4
      league={n,playSize:n,tab:'play',teams:true,human:false,category:'all',page:0}
    }
    if(!league) return
    if(action==='human'){league.human=!league.human;render();return}
    if(action==='join') return send({
      op:'league',action,n:league.playSize,human:league.human,
      randomPartner:league.playSize===2 && !state.party?.members.length,
    })
    if(action==='tab') {
      league.tab=item
      if(item==='training')training.change('free',state,send)
      main.scrollTop=0
      render()
      return
    }
    if(action==='size' && league.tab==='play'){
      league.playSize=+item
      render()
      return
    }
    if(action==='size') league.n=+item
    if(![1,2,4].includes(league.n)) league.n=1
    if(action==='teams') league.teams=!!+item
    if(action==='filter') league.category=item
    if(league.category==='mixed'&&(!league.teams||league.n===1)) league.category='all'
    league.page=action==='page'?+item:0
    const {n,teams,page:offset,category}=league
    send({op:'league',action:action==='prize'?'prize':'read',index:+item,n,teams,page:offset,category})
    if(action!=='prize') main.scrollTop=0
    render()
  }
  let page = '',
    personalDeeds, kitBook, contactsBook, battleBook, recapBook,
    tab = 'shop',
    state,
    dialog,
    reply,
    survey,
    stories = false,
    signature = '',
    shop = '',
    lite = lowQuality(),
    lastMap = 0,
    zoneName = ''
  sound.subscribe(() => {
    speech.mute(!sound.enabled)
    const note = $('#sound-note')
    if (note) {
      note.textContent = sound.status()
      $('[data-op="nextSong"]').disabled = !sound.running || !sound.levels.music
      $('[data-op="testSound"]').disabled = !Object.values(sound.levels).some(Boolean)
    }
  })
  const panel = $('#panel'),
    main = $('main')
  const windows = gameWindows(panel, $('#radar'), $('#camera-tools'), $('#menu'))
  const restMessage = $('#rest-message')
  const [stay, restSleep, disconnect] = restMessage.querySelectorAll('button')
  restMessage.onkeydown = (e) => e.stopPropagation()
  stay.onclick = () => restMessage.close()
  function showRestMessage(title, text, op) {
    setText($('#rest-title'), title)
    setText($('#rest-text'), text)
    restSleep.hidden = !op || !canSleep(state) || !!state.combat
    restSleep.onclick = () => {
      restMessage.close()
      send(op === 'logout' ? {op, sleep:true} : {op:'sleep'})
    }
    disconnect.hidden = !op
    disconnect.onclick = op ? () => {
      restMessage.close()
      send({ op })
    } : null
    restMessage.showModal()
  }
  const chooser = $('#slot-picker')
  let slot = 1,
    category = 'Gepäck'
  function chooseSlot(i) {
    if (chooser.open) {
      send({ op: 'bind', slot: i, item: chooser.dataset.key })
      chooser.close()
    } else if (page === 'shortcuts') {
      slot = i
      signature = ''
      render()
    } else quick(i)
  }
  function showSlots(key) {
    chooser.dataset.key = key
    chooser.innerHTML = picker(state.me, key, icon)
    if (!chooser.open) chooser.showModal()
  }
  chooser.addEventListener('keydown', (e) => {
    if (/^[1-8]$/.test(e.key)) {
      e.preventDefault()
      if (!e.repeat) chooseSlot(+e.key)
    }
    e.stopPropagation()
  })
  const freshPack = () => ({ group: 'Alle', sort: 'Gruppe', search: '' })
  const forge = workshop((result, inputs) => fusion(result, inputs, sound))
  let pack = freshPack()
  function inspectDrop(item) {
    const rev = item && state?.me.newLoot?.[item]?.rev
    if (rev) send({ op:'lootSeen', item, rev })
  }
  function refreshPack(reset) {
    fillPack(main, state.me, state.now, pack, { button, tags }, reset)
  }
  let trial, bookGroup = 'magic'
  function book(group, lesson) {
    if (!group && page === 'magic') return open('')
    open('magic', undefined, null, { school: group || activeSchool(state?.me) || 'magic', lesson })
  }
  let fromPortrait=false
  const sharingButton = () => '<button data-hero-profile="'+state.me.id+'">'+t('Profil & Freigaben')+'</button>'
  function portraitTabs(){
    return '<div class="book-tabs portrait-tabs"><button data-go="armory" aria-pressed="'+(page==='armory')+'">'+t('Charakter & Ausrüstung')+'</button><button data-go="mastery" aria-pressed="'+(page==='mastery')+'">'+t('Spezialisierung')+'</button>'+sharingButton()+'</div>'
  }
  function bookTabs() {
    if (!state.me.arts) return ''
    const tab=(data,label,active)=>'<button data-'+data+' aria-pressed="'+active+'"'+(active?' disabled':'')+'>'+t(label)+'</button>'
    const arts=page==='magic'&&bookGroup!=='magic'
    return '<div class="book-tabs skill-tabs">'+tab('read-school="magic"','Zauber',page==='magic'&&!arts)+
      tab('read-school="'+(arts?bookGroup:'melee')+'"','Kampfkünste',arts)+
      tab('go="mastery"','Spezialisierung',page==='mastery')+tab('go="skills"','Fertigkeiten',page==='skills')+'</div>'+
      (arts?'<div class="teacher-links">'+tab('read-school="melee"','Krieger',bookGroup==='melee')+tab('read-school="ranged"','Jäger',bookGroup==='ranged')+'</div>':'')
  }
  const stockPanel = supplyPanel(send, target => {
    if (!target) return notice('Keine Fundstelle in Reichweite.', 'bad')
    guideResource(target)
    open('')
  })
  function restock(key) {
    if (['herb', 'resin', 'shard'].includes(key)) return stockPanel.click(state, 'route.' + key)
    craftTab = 'stock'
    stockPanel.reset(state, key)
    if (page !== 'craft') open('craft')
  }
  const rack = spellRack(send, cast, notice, icon, book, () => trial?.target(), restock)
  const bar = $('#bar'),
    menu = $('#menu')
  const pad = $('#strikepad')
  try { pad.dataset.shape = localStorage.getItem('ew-strikepad') === 'arc' ? 'arc' : 'block' }
  catch { pad.dataset.shape = 'block' }
  const modeButton = $('#key-mode')
  function changeMode() {
    setAdventure(state.me,!adventuring(state.me))
    syncKeyHints(state.me)
    localSkills(state)
    modeButton.blur()
  }
  modeButton.onclick = changeMode
  let sheet
  function selectGear(filter, item) {
    if (sheet.filter !== filter) sheet.top = 0
    Object.assign(sheet, { filter, item })
    const inspect = filter === undefined || item !== undefined
    signature = ''
    render()
    if (inspect && innerWidth <= 690)
      main.querySelector('.inspect')?.scrollIntoView({ block: 'nearest' })
  }
  function putOn(key, place) {
    if (page !== 'armory') return
    if (state.combat && gear[key]?.damage) return notice('Waffenwechsel erst nach Kampfende.', 'bad')
    const action = equipmentAction(state.me, key, place)
    if (action.error) return notice(action.error, 'bad')
    sheet.item = key
    send(action)
  }
  kitDrag(bar, () => state?.me, send, notice, rack.move, putOn, rack.remove, rack.isEditing)
  for (let i = 1; i <= 8; i++)
    bar.insertAdjacentHTML('beforeend', '<button class="action" data-act="' + i + '"></button>')
  for (const [k, v] of Object.entries(menus))
    if (k !== 'map')
      menu.insertAdjacentHTML(
        'beforeend',
        '<button aria-label="' +
          (k === 'team' ? t('Team') + ' &amp; ' + t('Gilden') : t(titles[k])) +
          (k === 'team' || k === 'arena' ? '" id="' + k + '-toggle' : '') +
          '" class="shortcut" data-go="' +
          k +
          '">' +
          icon(k) + (k === 'team' ? '<span></span>' : '') +
          '<kbd>' +
          v +
          '</kbd></button>',
      )
  const lootCounter = document.createElement('b')
  lootCounter.className = 'free-points loot-count'
  lootCounter.hidden = true
  menu.querySelector('[data-go="bag"]').append(lootCounter)
  menu.insertAdjacentHTML('beforeend','<button id="admin-menu" data-world-admin title="Welt verwalten" hidden>Admin</button>')
  $('#journal').innerHTML = icon('quests') + '<span>Aufträge</span><b>J</b>'
  const taming = $('#taming')
  const tamingBar = taming.querySelector('progress')
  const saddle = $('#saddle'), companion = $('#companion')
  companion.innerHTML = icon('tame') + '<span></span>'
  const boons = $('#boons')
  saddle.innerHTML = icon('ride') + '<span></span>'
  historyLog ??= chatHistory($('#history'))
  const messaging = setupChat($, send, notice, icon, historyLog)
  const { chat, whisper } = messaging
  function resetGuildChat() {
    messaging.sync()
    guildBook = null
    if (page === 'guilds') main.replaceChildren()
  }
  function renderTradeInvite() {
    const box = $('#trade-invite')
    if (!box) return
    if (!tradeInvite) {
      box.hidden = true
      box.replaceChildren()
      return
    }
    box.hidden = false
    box.innerHTML =
      '<div><strong>Handelsanfrage · ' +
      tradeInvite.name.replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';') +
      '</strong></div><div><button data-trade-inv="accept">Annehmen</button><button data-trade-inv="decline">Ablehnen</button></div>'
  }
  $('#trade-invite')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-trade-inv]')
    if (!b || !tradeInvite) return
    send({ op: 'trade', action: b.dataset.tradeInv, id: tradeInvite.id })
    tradeInvite = null
    renderTradeInvite()
  })
  // Only the active weapon school shadows the standard letter commands.
  const menuKeys = [...menu.querySelectorAll('.shortcut kbd')]
  const pointBadge=document.createElement('span')
  pointBadge.className='free-points'
  pointBadge.hidden=true
  menu.querySelector('[data-go=magic]').append(pointBadge)
  const intro=document.createElement('div')
  intro.className='path-welcome'
  intro.hidden=true
  document.body.append(intro)
  let greeted
  function seen(p){
    intro.hidden=true
    if(p.mastery && !p.mastery.seen && greeted!==p.id && !state.duel && !state.testing){
      greeted=p.id
      send({op:'mastery',action:'seen'})
    }
  }
  let lastKeys, desk
  function syncKeyHints(p) {
    const codes = menuKeys.map(b => {
      const id = b.parentElement.dataset.go
      return commandKey(p,'page.'+id) || (id==='team' ? '9' : '')
    })
    const journalKey = defaultHint(p,'J'), rideKey = defaultHint(p,'V'), map = defaultHint(p,'M')
    const book = p.arts?t('Fähigkeiten & Spezialisierung'):schools[activeSchool(p) || 'magic']
    const free=p.arts&&p.mastery&&!state.duel&&!state.testing?budget(p)-points(p.mastery.plan):0
    pointBadge.hidden=!(free>0)
    if(free>0&&pointBadge.textContent!==String(free))pointBadge.textContent=free
    const visible=free>0&&!p.mastery.seen&&greeted!==p.id&&!page&&!state.combat&&!p.death&&!state.guided&&!state.lobby
    if(visible && intro.hidden)intro.innerHTML='<button data-go="mastery">✦ '+t('Spezialisierung')+' · '+free+' '+t('Punkte frei')+' ›</button><button data-dismiss-spec aria-label="'+t('Schließen')+'">×</button>'
    intro.hidden=!visible
    const sig = [...codes,journalKey,rideKey,map,book,language(),state.guided,adventuring(p),bar.hidden].join('|')
    if (lastKeys === sig) return
    lastKeys = sig
    modeButton.hidden = bar.hidden
    modeButton.dataset.road = String(adventuring(p))
    modeButton.textContent = 'Tab · ' + t(adventuring(p) ? 'Abenteuer' : 'Kampf')
    modeButton.title = t('Tastenprofil wechseln')
    menuKeys.forEach((badge,i) => {
      badge.hidden = !codes[i]
      badge.textContent = codes[i]
    })
    const trigger = menu.querySelector('[data-go=magic]')
    trigger.setAttribute('aria-label', book)
    trigger.title = book + (defaultHint(p,'B') ? ' · '+defaultHint(p,'B') : '')
    $('#journal b').hidden = !journalKey
    $('#journal b').textContent = journalKey
    $('#journal').title = (state.guided ? 'Startpfad' : 'Auftragsbuch') + (journalKey ? ' · '+journalKey : '')
    const mapKey = map ? ' · '+map : ''
    $('#radar').title = 'Weltkarte' + mapKey
    $('#world-event').title = 'Weltereignis auf der Karte anzeigen' + mapKey
    if (!rideKey) saddle.removeAttribute('aria-keyshortcuts')
    else saddle.setAttribute('aria-keyshortcuts', rideKey)
  }
  const tip = $('#tip')
  for (const el of document.querySelectorAll('[data-act],.shortcut')) {
    el.onmouseenter = () => {
      if (document.body.classList.contains('touch')) return
      const key = el.dataset.act,
        k = el.dataset.go,
        u = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui'))
      tip.innerHTML = key
        ? '<strong class="gold">' + el.getAttribute('aria-label') + '</strong><br>' + el.dataset.hint
        : el.getAttribute('aria-label') + (el.querySelector('kbd').hidden ? '' : ' · ' + menus[k])
      tip.style.display = 'block'
      let r = el.getBoundingClientRect()
      tip.style.left =
        Math.min((r.left + r.width / 2) / u, innerWidth / u - tip.offsetWidth / 2 - 9) + 'px'
      tip.style.bottom =
        (r.top > tip.offsetHeight * u + 24
          ? (innerHeight - r.top) / u + 20
          : (innerHeight - r.bottom) / u - tip.offsetHeight - 10) + 'px'
    }
    el.onmouseleave = () => (tip.style.display = 'none')
  }
  function showBook(series, id) {
    // The server confirms a chapter before its next character snapshot arrives.
    const previous = id && state.me.journeys?.[id]?.step
    // Starting a series in person already read the introduction at the counter.
    advanced = id && (!dialog || previous !== undefined) ? { id, step: (previous ?? -1) + 1 } : null
    if (!id) reading.close()
    dialog = null
    stories = series
    signature = ''
    main.scrollTop = 0
    render()
  }
  function conversation(m) {
    if (m.update || m.finished) {
      if (page !== 'quests' || dialog?.conversation !== m.conversation) return
      // The next snapshot switches to the active quest. Leave the text and stop
      // button in place even when its audio is still loading.
      if (m.accepted) return
      if (m.finished) return open('')
    }
    if (page !== 'quests') return open('quests', undefined, m)
    if (dialog?.conversation !== m.conversation) reading.close()
    advanced = null
    dialog = m
    signature = ''
    main.scrollTop = 0
    render()
  }
  const specialization=masteryPanel()
  function open(k, shopID, incoming = null, { school, instructor, lesson, section } = {}) {
    if (inBand()) band.cancel(state)
    const switching = (k==='home' && section && section!==tab) || k === 'magic' && trial && school && (school !== bookGroup || instructor || lesson)
    trial?.close()
    bookGroup = k === 'magic' && trial && school ? school : 'magic'
    messaging.close()
    if (restMessage.open) restMessage.close()
    if (chooser.open) chooser.close()
    if (['home', 'map'].includes(k) && state?.me.room?.venue) {
      k = 'venue'
      shopID = state.me.room.venue
    }
    if (k === 'map' && state?.me.room) k = state.me.room.royal ? 'chronicle' : 'home'
    if (state?.guided && (k === 'chronicle' || k === 'voyage')) k = 'quests'
    dialog = incoming
    if (k === 'quests') main.querySelector('.start-list')?.removeAttribute('open')
    if (!state) return
    advanced = null
    reading.close()
    if (reply) speech.stop()
    board?.close()
    board = null
    if (page === 'map') {
      const chart = $('#big')
      chart?.finishTransition?.()
      if (chart) chart.land = null
    }
    if (reply || page === 'guilds') main.replaceChildren()
    reply = null
    league=null
    if(k==='mastery'){
      fromPortrait=page==='armory'
      seen(state.me)
      specialization.click(state,section||'edit',send)
    }
    page = page === k && !switching && !(shopID && shopID !== shop) ? '' : k
    displayGuide(null)
    panel.hidden = !page
    leagueHud.hidden = page === 'arena' || !lastPrompt
    $('#arena-toggle').setAttribute('aria-expanded', String(page === 'arena'))
    if (page === 'runeForge') {
      forge.reset()
      if (runeDummies.some(d => d.id === shopID)) forge.click('dummy', '', state.me)
      if (shopID === 'wordBook') forge.click('book', '', state.me)
      if (shopID && state.me.bag[shopID] > 0) forge.click('pick', shopID, state.me, send)
    }
    if (page === 'bag') pack = freshPack()
    sheet =
      page === 'armory'
        ? {
            filter: '',
            item: shopID || state.me.equipment?.[weapons[state.me.weapon].group],
            angle: -0.42,
            top: 0,
          }
        : null
    signature = ''
    selection = undefined
    shop = shopID || ''
    tab = page === 'home' ? homeSection(state.me,section) : page === 'guidebook' && shopID === 'finds' ? 'finds' : shop ? 'market' : 'shop'
    tip.style.display = 'none'
    for (const el of menu.children) el.classList.toggle('on', el.dataset.go === (page === 'guilds' ? 'team' : page))
    if (!page) {
      if (activeTrade) {
        activeTrade = null
        send({ op: 'trade', action: 'cancel' })
      }
      return
    }
    if(page==='voyage'){
      folio=null
      send({op:'voyage',action:'read'})
    }
    if (page === 'recap') {
      recapBook=undefined
      send({op:'recap'})
    }
    if (page === 'battle') {
      battleBook=undefined
      send({op:'battleBook'})
    }
    if (page === 'contacts') {
      contactsBook=undefined
      send({op:'contacts',action:'read'})
    }
    if (page === 'kits') {
      kitBook=undefined
      if(!state.duel && !state.testing) send({op:'kits',action:'read'})
    }
    if (page === 'herbal' || (page === 'map' && mapTab === 'herbal')) loadHerbs()
    if (page === 'deeds') {
      personalDeeds = undefined
      send({ op:'deeds' })
    }
    if (page === 'guilds') {
      guildPane = ''
      guildBook = null
      send({ op: 'guild', action: 'list' })
    }
    if (page === 'trade') {
      /* Trade panel uses activeTrade state */
    }
    panel.className = page
    $('#badge').innerHTML = icon(
      ['contacts','battle'].includes(page) ? 'team' : page === 'material'
        ? 'bag'
        : page === 'trade' || page === 'bossShop' || page === 'runeForge'
          ? 'market'
          : page === 'cups' ? 'market'
          : ['chronicle','voyage','deeds','recap'].includes(page)
          ? 'quests'
          : (page === 'wardrobe' || page === 'kits' || page === 'mastery')
            ? 'bag'
            : page === 'shortcuts'
              ? 'settings'
              : page === 'guidebook' || page === 'herbal' || page === 'tracking'
                ? 'skills'
                : page === 'dialogue'
                  ? 'chat'
                  : page === 'venue'
                    ? 'market'
                    : ['sign', 'relic'].includes(page)
                      ? 'map'
                      : page,
    )
    $('h2').textContent = inBand() ? t('Musikwunsch') : page === 'venue' && state.me.room?.kind === 'council'
      ? 'Ratssaal' : shop && page === 'market' ? 'Hausladen' : titles[page]
    main.scrollTop = 0
    if (page === 'arena' && !state.duel && !state.lobby) leagueAction('open')
    if (page === 'ranking') board = openRanking(main, state.me.name, send)
    if (page === 'magic' && trial) {
      $('h2').textContent = state.me.arts?t('Fähigkeiten & Spezialisierung'):schools[bookGroup]
      main.innerHTML = bookTabs()+(instructor&&state.me.arts?teacherLinks(instructor)+academyLink:'')
      trial.show(main, bookGroup, instructor, lesson)
    }
    render()
    windows.show(page)
    if (page === 'mastery' && section?.startsWith('inspect.'))
      main.querySelector('.path-card.picked')?.scrollIntoView({ block: 'center' })
  }
  $('#close').onclick = () => open('')
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('button')
    if (!b) return
    const { act: key, go, op, item } = b.dataset
    if (page === 'bag' && !b.dataset.look && b.closest('#pack-preview')) inspectDrop(pack.selected)
    else if (page === 'armory') inspectDrop(b.dataset.kit || b.dataset.put ||
      (b.dataset.place && state.me.equipment?.[b.dataset.place]))
    if(b.hasAttribute('data-dismiss-spec'))return seen(state.me)
    if(b.dataset.mentor)return open('mastery',undefined,null,{section:b.dataset.start==='ask'?'ask.'+b.dataset.mentor:b.dataset.start})
    if(b.dataset.drill){
      const action=b.dataset.drill
      if(action==='watch')return watchDemo(main.querySelector('[data-demo]')).catch(()=>notice('Vorführung nicht verfügbar.'))
      if(state.duel){
        if(action==='leave'||action==='reset')training.change(action,state,send)
        else if(page!=='arena')open('arena')
        return
      }
      if(page!=='arena')open('arena')
      if(!league)return
      league.tab='training'
      training.change(action,state,send)
      signature=''
      render()
      if(!['A','B','copy','clear'].includes(action))main.scrollTop=0
      return
    }
    if(op==='league') return leagueAction(b.dataset.action,item)
    if(b.dataset.contract){
      const action=b.dataset.contract
      return send({op:'contract',action,...(action==='post'?{...orderDraft,balance:state.me.bag.gold,qty:gear[orderDraft.item]?1:orderDraft.qty}:{id:b.dataset.id})})
    }
    if(b.dataset.houseLife) return send({op:'houseLife',house:b.dataset.house,action:b.dataset.houseLife,
      item:b.dataset.houseLife==='invite'?$('#visitor')?.value:b.dataset.item})
    if(b.dataset.master) return send({op:'masterFloor',floor:Number(b.dataset.master),enable:!state.masterTrial?.active})
    if(b.dataset.escort) return send({op:'escortCart',id:b.dataset.escort,join:b.dataset.join==='true'})
    if(b.dataset.supply) return send({op:'supplyRegion',id:b.dataset.supply})
    if (op === 'bandTalk' && state?.me.room?.kind === 'inn') return talkToBand(Number(item))
    if (inBand() && b.dataset.band) return band.choose(b.dataset.band,state)
    if (page === 'runeForge' && runeItems[b.dataset.loan]) {
      const id = b.dataset.loan
      import('./itemViewer.js').then(({ inspectItem }) => {
        if (b.isConnected && page === 'runeForge') inspectItem(id)
      }).catch(() => notice('3D · Fehler'))
      return
    }
    if (b.dataset.look && state?.me.bag[b.dataset.look] > 0) {
      const id = b.dataset.look
      import('./itemViewer.js').then(({ inspectItem }) => {
        if (b.isConnected && state && !state.me.death && !state.me.jail) {
          inspectItem(id, state.me, b.dataset.stone)
          inspectDrop(id)
        }
      }).catch(() => notice('3D · Fehler'))
      return
    }
    if (page === 'quests' && b.dataset.trailSmith) {
      guideSmith(smiths.find(s => s.id === 'sivra'))
      return open('')
    }
    if (page === 'runeForge' && b.dataset.smith) {
      const target = smiths.find(s => s.id === b.dataset.smith)
      if (target) {
        guideSmith(target)
        open('')
      }
      return
    }
    if (page === 'runeForge' && b.dataset.forge) {
      if (['dummy','intro','book','forgeHome','lesson'].includes(b.dataset.forge)) reading.close()
      forge.click(b.dataset.forge, item, state.me, send)
      signature = ''
      render()
      if (['dummy','echoPreset','echoStone','echoTier','echoClear','select','lesson','practice','back','commit','insert','extract','gift','beta','trialOpen','trialClose','accept','intro','book','word','forgeHome'].includes(b.dataset.forge)) main.scrollTop = 0
      if (['slot','pick','component','myths','inventory','mode'].includes(b.dataset.forge)) {
        const target = main.querySelector('.rd-right')
        if (target) target.scrollTop = 0
        if (target && matchMedia('(max-width:790px)').matches && ['pick','component','myths'].includes(b.dataset.forge)) target.scrollIntoView({block:'start'})
      }
      if (item && ['book','wordReview','wordCancel','wordCommit','wordSource'].includes(b.dataset.forge)) {
        const article = main.querySelector('.rune-book article')
        if (article) {
          article.scrollTop = 0
          if (matchMedia('(max-width:790px)').matches) article.scrollIntoView({block:'start'})
        }
      }
      if (['review','result'].includes(b.dataset.forge))
        main.querySelector('.rd-right .rune-bill')?.scrollIntoView({block:'nearest'})
      return
    }
    if(page==='battle' && b.dataset.report){
      const action=b.dataset.report
      return send({op:'battleBook',at:battleBook?.at,share:action==='read'?undefined:action==='share'})
    }
    if(page==='contacts' && b.dataset.contact){
      const action=b.dataset.contact, id=b.dataset.person
      if(action==='invite'){
        send({op:'team',action,id})
        return open('team')
      }
      return send({op:'contacts',action,id,item:b.dataset.gift})
    }
    if(page==='kits' && b.dataset.preset && kitBook){
      const slot=Number(b.dataset.presetSlot)
      const name=main.querySelector('[data-kit-name="'+slot+'"]').value
      return send({op:'kits',action:b.dataset.preset,slot,name,revision:kitBook.revision})
    }
    if (page === 'deeds' && b.dataset.keepsake) return send({ op:'deeds', keepsake:b.dataset.keepsake })
    if (page === 'deeds' && b.dataset.distinction !== undefined)
      return send({ op:'deeds', title:b.dataset.distinction })
    if (page === 'skills' && b.dataset.path !== undefined) return send({ op: 'trainingPath', id: b.dataset.path })
    if (['course','resume'].includes(b.dataset.guide) && page === 'quests') main.scrollTop = 0
    if (b.dataset.readSchool) {
      if (page!=='magic'||b.dataset.readSchool !== bookGroup) book(b.dataset.readSchool)
      return
    }
    if (trial && go === 'magic' && menu.contains(b)) return book()
    if (b.dataset.training) {
      trainingFilter = b.dataset.training
      signature = ''
      return render()
    }
    if (b.dataset.skillGroup) {
      skillGroup = b.dataset.skillGroup
      signature = ''
      return render()
    }
    if (b.dataset.statTip) {
      activeStatTip = activeStatTip === b.dataset.statTip ? '' : b.dataset.statTip
      signature = ''
      return render()
    }
    if (b.dataset.skillInfo) {
      const k = b.dataset.skillInfo
      if (openSkills.has(k)) openSkills.delete(k)
      else openSkills.add(k)
      signature = ''
      return render()
    }
    if (b.dataset.settingsTab) {
      settingsTab = b.dataset.settingsTab
      signature = ''
      main.scrollTop = 0
      return render()
    }
    if (page === 'craft' && b.dataset.stock) {
      stockPanel.click(state, b.dataset.stock)
      signature = ''
      if (b.dataset.stock === 'start') main.scrollTop = 0
      return render()
    }
    if (b.dataset.craftTab) {
      if (b.dataset.craftTab === 'stock') stockPanel.reset(state)
      craftTab = b.dataset.craftTab
      signature = ''
      main.scrollTop = 0
      return render()
    }
    if (b.dataset.craftFilter) {
      craftFilter = b.dataset.craftFilter
      signature = ''
      main.scrollTop = 0
      return render()
    }
    if (page === 'tracking' && op === 'trailSearch') {
      open('')
      return send({ op:'skill', skill:'track', item })
    }
    if (page === 'herbal' && b.dataset.forage) {
      open('')
      return send({op:'skill',skill:'forage',item:b.dataset.forage})
    }
    if (b.dataset.atlas && (page==='map' || page==='herbal')) {
      mapTab = 'herbal'
      atlasFilter = b.dataset.atlas
      const area = herbData?.areas.filter(a=>a.id===atlasFilter).sort((a,b)=>dist(state.me,a)-dist(state.me,b))[0]
      clampMapView(null)
      if (area) Object.assign(mapView,{cx:area.x,cz:area.z,zoom:6})
      else Object.assign(mapView,{cx:ORIGIN,cz:ORIGIN,zoom:1})
      if (page==='herbal') return open('map')
      signature = ''
      return render()
    }
    if (b.dataset.mapTab) {
      if (b.dataset.mapTab==='herbal') loadHerbs()
      mapTab = b.dataset.mapTab
      signature = ''
      return render()
    }
    if (b.dataset.mapTown) {
      mapTown = mapTown === b.dataset.mapTown ? '' : b.dataset.mapTown
      signature = ''
      return render()
    }
    if (b.dataset.mapTravel) {
      const dest = b.dataset.mapTravel
      mapTown = ''
      send({ op: 'travel', name: dest })
      return open('')
    }
    if (b.dataset.mapClose) {
      mapTown = ''
      signature = ''
      return render()
    }
    if (b.dataset.mapZoom) {
      const c = $('#big')
      if (c && state) {
        const d = depthAt(state.me)
        const maxZ = d ? 4 : 10
        const mode = b.dataset.mapZoom
        if (mode === 'in') mapView.zoom = Math.min(maxZ, mapView.zoom * 1.45)
        else if (mode === 'out') mapView.zoom = Math.max(1, mapView.zoom / 1.45)
        else if (mode === 'me') {
          mapView.cx = state.me.x
          mapView.cz = state.me.z
          mapView.zoom = Math.max(mapView.zoom, d ? 2.2 : 3.4)
        } else if (mode === 'reset') {
          mapView.zoom = 1
          mapView.cx = d ? d.x : ORIGIN
          mapView.cz = d ? 0 : ORIGIN
        }
        clampMapView(d)
        c.view = mapView
        map(c, state, true, survey)
        const pct = $('#map-zoom-pct')
        if (pct) pct.textContent = Math.round(mapView.zoom * 100) + ' %'
      }
      return
    }
    if (b.dataset.lootGuide) return open('guidebook', 'finds')
    if(page==='mastery' && b.dataset.mastery){
      specialization.click(state,b.dataset.mastery,send,()=>open(''))
      if(page!=='mastery')return
      if(/^(build|templates|test|edit|ask|load)/.test(b.dataset.mastery))main.scrollTop=0
      signature=null
      render()
      return
    }
    if (b.dataset.inspect) return open('armory', b.dataset.inspect)
    if (page === 'armory') {
      const { place, kit, turn, put, remove } = b.dataset
      if (place)
        return selectGear(
          sheet.filter === place ? '' : place,
          place === 'outfit' ? 'outfit.' + state.me.outfit : state.me.equipment?.[place],
        )
      if (kit) return selectGear(sheet.filter, kit)
      if (turn) {
        sheet.angle += (Number(turn) * Math.PI) / 4
        return showFigure(main, state.me, sheet)
      }
      if (put) return putOn(put, gear[put]?.place || 'outfit')
      if (remove) return send({ op: 'unequip', item: remove, place: gear[remove].place })
    }
    if (page === 'venue' && b.dataset.route) {
      selection = b.dataset.route
      const onMap = b.classList.contains('station-mark')
      signature = ''
      render()
      main
        .querySelector((onMap ? '.station-mark' : '.departure') + '[aria-pressed=true]')
        ?.focus({ preventScroll: true })
      if (!onMap) main.querySelector('.route-map')?.scrollIntoView({ block: 'nearest' })
      return
    }
    if (page === 'bag') {
      if (trial && op === 'readArt' && arts[item])
        return open('magic', undefined, null, { school: arts[item].group, lesson: item })
      if (b.dataset.use) return open('material', b.dataset.use)
      if (b.dataset.pack) {
        pack.selected = b.dataset.pack
        inspectDrop(pack.selected)
        return refreshPack()
      }
      if (b.dataset.group) {
        pack.selected = undefined
        pack.group = b.dataset.group
        return refreshPack(true)
      }
    }
    if (b.dataset.pin) return showSlots(b.dataset.pin)
    if (b.dataset.slot) return chooseSlot(+b.dataset.slot)
    if (b.hasAttribute('data-dismiss')) return chooser.close()
    if (b.dataset.category) {
      category = b.dataset.category
      signature = ''
      main.scrollTop = 0
      return render()
    }
    if (b.dataset.choiceKey) return send({ op: 'bind', slot, item: b.dataset.choiceKey })
    if (main.contains(b) && page === 'actions' && (key || b.dataset.direct)) {
      open('')
      if (b.dataset.direct === 'chat') return chat('world')
      if (b.dataset.direct === 'guilds') return chat('guild')
      if (b.dataset.direct) return send({ op: b.dataset.direct })
    }
    if (key) {
      if (bar.contains(b)) chooseSlot(+key)
      else act(+key)
      return
    }
    if (go) {
      if (go === 'magic' && (page === 'quests' || page === 'dialogue'))
        return open('magic', undefined, null, { school: 'magic', instructor: 'alrik' })
      open(go, go === 'runeForge' ? b.dataset.stone : undefined, null, {section:b.dataset.section})
      return
    }
    if (b.dataset.trade) {
      const action = b.dataset.trade
      if (action === 'gold') {
        const amount = Math.max(0, parseInt(main.querySelector('#trade-gold')?.value, 10) || 0)
        return send({ op: 'trade', action: 'gold', amount })
      }
      if (action === 'item') {
        return send({
          op: 'trade',
          action: 'item',
          item: b.dataset.item,
          amount: Math.max(0, parseInt(b.dataset.amount, 10) || 0),
        })
      }
      if (action === 'confirm') return send({ op: 'trade', action: 'confirm', ready: b.dataset.ready !== '0' })
      if (action === 'cancel') return send({ op: 'trade', action: 'cancel' })
      return
    }
    if (b.dataset.guild) {
      const action = b.dataset.guild
      if (['directory', 'mine', 'found', 'orders', 'vault'].includes(action)) {
        guildPane = action
        if (action === 'orders' || action === 'vault') send({ op: 'guild', action: 'list' })
        main.scrollTop = 0
        return render()
      }
      if (action === 'chat') {
        open('')
        return chat('guild')
      }
      if (action === 'guide') {
        const h = state.homes.find((h) => h.stone?.id === state.me.guild && h.stone)
        if (h) {
          guideHall(h)
          const indoors = !!state.me.room
          open('')
          if (indoors) notice('Der Wegweiser erscheint im Freien.')
        }
        return
      }
      return send(guildRequest(b, main, guildBook, state.me))
    }
    if (!op) return
    if (op==='past') return send({op:'voyage',action:'read',back:+item})
    if (['storyChoose','storyAct','storyNext','claimVoyage'].includes(op)){
      if(op==='claimVoyage'&&!await confirmText('„'+gear[item].name+'“ als einmaliges Andenken wählen? Die Wahl ist endgültig.'))return
      if(op==='storyChoose'&&folio?.branch&&!await confirmText('Diesen Weg einschlagen? Nur vom dritten Weg kannst du noch zu den beiden anderen zurückkehren.'))return
      const action={storyAct:'act',storyNext:'next',storyChoose:'choose',claimVoyage:'gift'}[op]
      return send({op:'voyage',turn:folio?.turn,action,index:+item,item})
    }
    if(op==='pickDie'){
      pick.mask^=1<<Number(item)
      b.setAttribute('aria-pressed',String(!!(pick.mask&(1<<Number(item)))))
      main.querySelector('[data-op=cupThrow]').textContent=pick.mask?'Auswahl neu werfen':'Alle behalten'
      return
    }
    if(op==='stake'||op==='opponent'){
      if(op==='stake')pick.stake=+item
      else pick.to=item
      signature=''
      return render()
    }
    if(op.startsWith('cup')){
      const action={cupInvite:'invite',cupThrow:'throw',cupDismiss:'dismiss',cupAccept:'accept',cupCancel:'cancel'}[op]
      if(action)return send({op:'cup',action,id:state.cup?.id,to:item,stake:pick.stake,mask:pick.mask})
    }
    if (op === 'gearVisibility') return send({ op, item, hidden: b.getAttribute('aria-pressed') !== 'true' })
    if (op === 'enchant') return send({ op: 'enchant', item: b.dataset.item, rune: b.dataset.rune })
    if (op === 'resetWindows') {
      windows.reset()
      return rack.resetPosition()
    }
    if (op === 'keyDesk') return desk = openKeyDesk(state.me, () => {
      desk = null
      signature = ''
      syncKeyHints(state.me)
      render()
    }, send, icon)
    if (b.dataset.padShape) {
      pad.dataset.shape = b.dataset.padShape
      try { localStorage.setItem('ew-strikepad', pad.dataset.shape) } catch {}
      localSkills(state)
      for (const option of main.querySelectorAll('[data-pad-shape]'))
        option.setAttribute('aria-pressed', String(option === b))
      return
    }
    if (op === 'layoutKeys') {
      useClassic(!classic)
      signature = ''
      return render()
    }
    if (op === 'enableNarration') {
      sound.mute(false)
      speech.enableNPC()
      signature = ''
      render()
      return
    }
    if (op === 'readLine') return reading.replay(+item)
    if (op === 'stopReading') return speech.stop()
    if (op === 'exploreRoom') return open('')
    if (op === 'guideInn') {
      guideInn(state.me, +item)
      open('')
      return
    }
    if (op === 'board') return send({ op, item, departure: Number(b.dataset.departure) })
    if (op === 'follow') {
      follow(shop, +item)
      open('')
      return
    }
    if (op === 'guideMate') return startMate(item)
    if (op === 'guideHome') return startHome(item)
    if (op === 'guideBoat') return startBoat(item)
    if (op === 'endRoute') {
      if (route) follow()
      return
    }
    if (op === 'leap') return send({ op })
    if (op === 'strike') return act(1, undefined, +item)
    if (op === 'demolish') {
      if (await confirmText('Dieses Haus wirklich dauerhaft entfernen? Dieser Schritt lässt sich nicht rückgängig machen.'))
        send({ op, item, house: b.dataset.house || item })
      return
    }
    if (op === 'boat') {
      const action = b.dataset.action
      if (action === 'remove' && !await confirmText('Dieses Boot wirklich dauerhaft entfernen?')) return
      if (action === 'build') return send({ op, action, size: +item })
      if (action === 'paint')
        return send({
          op,
          action,
          id: item,
          color: +b.dataset.color,
          accent: +b.dataset.accent,
          pattern: +b.dataset.pattern,
        })
      return send({ op, action, id: item })
    }
    if (op === 'grant') return send({ op, item: $('#friend')?.value || '', house: b.dataset.house })
    if (op === 'claimCrown') {
      if (
        gear[item] &&
        await confirmText(
          '„' +
            gear[item].name +
            '“ als einmalige Königsgabe wählen? Diese Wahl kann nicht geändert werden.',
        )
      ) {
        main.scrollTop = 0
        send({ op, item })
      }
      return
    }
    if (op === 'chapter') {
      main.scrollTop = 0
      return send({ op, stage: +b.dataset.step, choice: +item })
    }
    if (op === 'weapon' && item === 'magic') return send({ op, item, group: 'magic' })
    if (op === 'look') return send({ op, ...readLook(main) })
    if (op === 'duel')
      return send({
        op,
        action: b.dataset.action,
        id: b.dataset.match,
        mode: item,
        ...(b.dataset.action==='addGuest'?{path:guestDraft.path??'assault',level:guestDraft.level??1}:
          b.dataset.action==='fillGuests'?{size:Number(item),level:guestDraft.level??1}:{}),
        court:b.dataset.action==='create'?Number(main.querySelector('[data-duel-court]')?.value??4):undefined,
        target: item,
        side: Number(b.dataset.side),
      })
    if (op === 'team') return send({ op, action: b.dataset.action, id: item })
    if (op === 'skill' && item === 'firemaking') {
      settingsTab = 'game'
      return open('settings')
    }
    if (op === 'camp') {
      if (!(state.me.bag.wood >= 2))
        return showRestMessage('Lagerfeuer', 'Du brauchst 2 Holz für das Lagerfeuer. Fälle einen Baum mit mehreren Hieben.')
      if (state.cool > 0) return notice('Noch nicht bereit.', 'bad')
      return send({ op })
    }
    if (
      (op === 'logout' || op === 'roster') && state && (!town(state.me) || state.combat) && !state.duel && !state.me.death && !state.me.jail &&
      !state.me.room?.royal && !state.me.room?.venue && !state.me.trip
    )
      return showRestMessage(
        op === 'logout' ? 'Abmelden' : 'Figur wechseln',
        state.me.room
          ? 'Beim Trennen ohne Schlaf bleibst du im Haus, bis 60 Sekunden ohne Gefahr vergangen sind.'
          : 'Beim Trennen ohne Schlaf bleibst du angreifbar. Nach 60 Sekunden ohne Gefahr verlässt du die Welt. Nach einem Kampf beginnt die Frist von vorn.',
        op,
      )
    if (op === 'journal' || op === 'stories') return showBook(op === 'stories')
    if (op === 'chapterJob') {
      const card = [...main.querySelectorAll('[data-job-for]')].find(el=>el.dataset.jobFor===item)
      if (card) {
        card.focus({preventScroll:true})
        card.scrollIntoView({block:'start'})
      } else act(0,item)
      return
    }
    if (op === 'journey') return send(journeyRequest(b.dataset))
    if (op === 'magnify') {
      const c = $('#big')
      c.detail = !c.detail
      c.cursor = null
      b.textContent = c.detail ? 'Ganze Welt' : 'Umgebung vergrößern'
      return
    }
    if (op === 'dialogue') {
      open('dialogue')
      $('h2').textContent = residents.find((n) => n.id === item).name
      reply = beginDialogue(main, item, send, reading)
      return
    }
    if (op === 'talk') {
      act(0, item)
      return
    }
    if (op === 'quest') {
      const { npc, action } = b.dataset
      if (
        action !== 'cancel' ||
        await confirmText('Diesen Auftrag wirklich aufgeben? Der Fortschritt geht verloren.')
      )
        send({ op, action: action==='donate'?'turnIn':action, npc, id: item, ...(action==='donate' && {donate:true}) })
      return
    }
    if (op === 'learn') return send({ op, spell: item })
    if (op === 'cast') {
      if (page === 'magic') open('')
      cast(item)
      return
    }
    if (op === 'buy' || op === 'sell') {
      const qty = b.dataset.qty ? Number(b.dataset.qty) : 1
      send({ op, item, qty })
      return
    }
    if (op === 'skill') {
      if (item === 'track' || item === 'map' || item === 'hide') open('')
      send({ op, skill: item })
      return
    }
    if (op === 'travel') {
      send({ op, name: item })
      return
    }
    if (op === 'store') {
      open('market', item)
      return
    }
    if (op === 'fragment') {
      const offer = myths.find(m => m.boss === item)
      const balance = state.me.bossMarks
      if (!offer || !(balance >= ritual.marks)) return
      if (await confirmText(language()==='en' ? 'Spend 10 tokens on one fragment for '+offer.en+'?' :
        'Für ein Fragment von „'+offer.name+'“ 10 Bossmarken ausgeben?'))
        send({op:'redeemMarks',fragment:item,balance})
      return
    }
    if (op === 'redeemMarks') {
      const cost = markPrices.get(item)
      const balance = state.me.bossMarks
      if (!cost || !(balance >= cost)) return
      const name = catalog(true).names[item]
      const question = language() === 'en'
        ? 'Spend ' + cost + ' boss tokens on “' + t(name) + '”?'
        : 'Für „' + name + '“ ' + cost + ' Bossmarken ausgeben?'
      if (await confirmText(question)) send({ op, item, balance })
      return
    }
    if (op === 'tab') {
      tab = item
      if(page==='home') main.scrollTop=0
      signature = ''
      render()
      return
    }
    if (op === 'performance') {
      toggleMeter()
      signature = ''
      render()
      return
    }
    if (op === 'runeQuality') {
      cycleRunes()
      signature = ''
      render()
      return
    }
    if (op === 'quality') {
      lite = !lite
      quality(lite)
      rememberQuality(lite)
      signature = ''
      render()
      return
    }
    if (op === 'nextSong') return sound.nextSong()
    if (op === 'spatial') {
      sound.setSpatial(!sound.spatial)
      signature = ''
      return render()
    }
    if (['sound', 'testSound', 'resetSound'].includes(op)) {
      if (op === 'sound') sound.mute(sound.enabled)
      if (op === 'testSound') sound.test(true)
      if (op === 'resetSound') sound.reset()
      signature = ''
      render()
      return
    }
    if (op === 'name') {
      send({ op, name: $('#rename').value })
      return
    }
    if (op === 'offer') {
      send({ op, shop, item: $('#good').value, gold: +$('#price').value })
      return
    }
    if (op === 'take') {
      send({ op, shop, id: item })
      return
    }
    if (op === 'stash' || op === 'out') {
      send({ op: 'stash', out: op === 'out', item, house: b.dataset.house })
      return
    }
    if (op === 'pet' || op === 'release') {
      const index = +item
      if (op === 'pet') return send({ op:'pet', index })
      const owner = state.me.id, type = state.me.pets[index]
      if (!type) return
      const xp = state.me.petProgress?.[index]?.xp || 0
      const title = t(species[type].name) + ' · ' + xp + ' ' + t('EP')
      if (!await confirmText('Dieses Tier endgültig freilassen?', { title, accept:t('Freilassen') })) return
      if (state?.me.id !== owner || state.me.pets[index] !== type ||
          (state.me.petProgress?.[index]?.xp || 0) !== xp) return
      send({ op:'pet', index, release:true, type, xp })
      return
    }
    send(b.dataset.house ? { op, item, house: b.dataset.house } : { op, item })
  })
  main.onchange = (e) => {
    const field=e.target.dataset.draft
    if(field && field!=='gold'){
      orderDraft[field]=field==='item'?e.target.value:Number(e.target.value)
      signature=''
      return render()
    }
    if (e.target.id === 'auto-attack') return setAutoAttack(e.target.checked)
    if (e.target.id === 'step-toggle') {
      sound.enableSteps(e.target.checked)
      $('[data-volume="steps"]').value = Math.round(sound.stepLevel * 100)
      return
    }
    if (e.target.id === 'kit-filter') return selectGear(e.target.value)
    if (e.target.id === 'pack-sort') {
      pack.sort = e.target.value
      return refreshPack(true)
    }
    if (page === 'guilds' && e.target.type === 'radio') return previewCrest(main)
    if (page === 'wardrobe') preview(main, state.me.outfit)
  }
  main.oninput = (e) => {
    if(e.target.dataset.draft==='gold') return orderDraft.gold=Number(e.target.value)
    if (e.target.id === 'pack-search') {
      if (pack.group === 'Neu') pack.selected = undefined
      pack.search = e.target.value
      return refreshPack(true)
    }
    if (page === 'wardrobe') preview(main, state.me.outfit)
    if (e.target.dataset.volume) {
      sound.volume(e.target.dataset.volume, e.target.value / 100)
      if (e.target.dataset.volume === 'steps') $('#step-toggle').checked = sound.stepLevel > 0
      else e.target.nextElementSibling.textContent = e.target.value + '%'
    }
  }
  function startMate(id) {
    if (!state.party?.members.some((q) => q.id === id)) return
    if (onSelectMate) onSelectMate(id)
    if (state.party.members.some((q) => q.id === id && q.position)) guideMate(id)
    open('')
  }
  function startHome(id) {
    const owned = state.homes.filter((h) => h.owner === state.me.id)
    const home = (id && owned.find((h) => h.id === id)) || owned[0]
    if (!home) return
    guideHome(state.me, home)
    open('')
  }
  function startBoat(id) {
    const own = (state.boats || []).filter((b) => b.owner === state.me.id)
    const boat = (id && own.find((b) => b.id === id)) || own[0]
    if (!boat) return
    guideBoat(state.me, boat)
    open('')
  }
  function activeHome(p) {
    const owned = state.homes.filter((o) => o.owner === p.id)
    if (!owned.length) return undefined
    if (p.room) {
      const inside = owned.find((o) => o.id === p.room.id)
      if (inside) return inside
    }
    return (
      owned
        .filter((o) => dist(o, p) <= o.r + 2.35)
        .sort((a, b) => dist(a, p) - dist(b, p))[0] || owned[0]
    )
  }
  function render() {
    if (!page || page === 'dialogue' || page === 'ranking') return
    // The shared book updates its live controls in place, including the open picker.
    if (page === 'magic') return
    const p = state.me,
      ownHomes = state.homes.filter((o) => o.owner === p.id),
      home = activeHome(p),
      near = home && (p.room ? p.room.id === home.id : dist(home, p) <= home.r + 2.35)
    const owner = state.homes.find((h) => h.id === shop)?.owner
    const story = !state.guided && ['quests', 'chronicle', 'venue', 'voyage'].includes(page) ? storyKey(state.voyage, page) : ''
    const sig = JSON.stringify(
      page === 'mastery' ? [p.mastery,p.skills,p.bag.gold,!!state.combat,!!state.duel,!!state.lobby,state.masteryLocked,state.testing,p.weapon,p.mount,safe(p),specialization.near(state),specialization.wait(state),Math.floor(state.now/60000)] :
      page === 'runeForge' ? [p.fragments,p.fragmentMisses,p.lockedRunes,p.preferredWord,p.trialWord,p.bag, p.equipment, p.runeGift, p.runeDust, p.forgeRevision, p.runeTrial, p.knownWords, p.wordState?.count, p.weapon, p.betaLevel, p.betaRuneClaims, !!state.combat, p.skills.inscription, p.skills.alchemy, smithNear(p)?.id, practiceNear(p)?.id] :
      page === 'bossShop' ? [p.fragments,p.bossMarks, p.bag, p.arts, tab, dist(p, markTrader) <= tradeRange, !!p.room] :
      page==='recap'?[!!recapBook,state.worldEvent?.id,state.boss?.title]:
      page==='battle'?[!!battleBook]:
      page==='contacts'?[!!contactsBook]:
      page==='kits'?[kitBook?.revision,p.bag,p.equipment,p.skills,p.weapon,!!state.combat,state.testing,state.duel?.id]:
      page==='herbal'?[!!herbData,p.skills.herb,p.botanyRevision,waitForSearch(state),p.sp<5,!!p.mount,!!p.boat,!!p.room,!!depthAt(p)]:
      page==='deeds'?[personalDeeds?.revision,p.keepsakes,p.distinction,p.localFame,p.visitedTowns,p.seals,p.knownWords,p.innTales]:
      page==='voyage'?[story,folio?.turn,folio?.back]:
      page==='cups'?[state.cup,p.bag.gold,state.voyage?.ending]:
      page === 'guilds'
        ? [
            guildBook,
            guildPane,
            p.guild,
            p.guildRank,
            p.room?.id,
            home?.id,
            p.guild ? state.homes.find((h) => h.stone) : p.bag,
          ]
        : page === 'team' || page === 'arena'
          ? page==='arena'&&league?.tab==='training'&&!state.duel&&!state.lobby
            ? ['training',state.league,state.academyMedals,accessKey(state),state.rematch]
            : [partyKey(state),league,state.league]
          : page === 'quests'
              ? [
                  p.onboarding,
                  p.quests,
                  p.innTales,
                  p.council,
                  story,
                  p.crown,
                  p.journeys, p.rescues,
                  localKey(state), !!state.combat, town(p)?.name,
                  p.ordersDone, p.localFame, Math.floor(state.now/60000),
                  p.bag,
                  Math.round(p.x),
                  Math.round(p.z),
                  dialog ? null : state.entities.filter((o) => o.type === 'npc' && dist(o, p) <= 2.6).map((o) => o.id),
                ]
              : page === 'settings'
                ? [
                    settingsTab, p.hideHelmet, p.hideMageShield, p.name, p.voice || '',
                    p.karma, lite, sound.enabled, state.online, ...restKey(state),
                  ]
                : page === 'map'
                  ? [
                      mapTab, atlasFilter, mapTab==='herbal' && !!herbData,
                      mapTown,
                      !!p.room,
                      state.testing,
                      p.quests,
                      p.journeys,
                      state.trail?.until,
                      home?.id,
                      state.party?.members.map((q) => [q.id, q.name, !!q.position]),
                      town(p)?.name,
                      depthAt(p)?.name,
                      p.seals,
                      p.bag.rune,
                      p.visitedTowns,
                      Math.ceil(remaining(p, 'travel', state.now) / 60),
                      p.discoveries,
                      state.masterTrial, localKey(state), !!state.combat, state.impacts && [p.bag, Math.floor(state.now/60000)],
                      state.worldEvent?.id,
                      state.boss?.title,
                      camps.map((c) => survey?.known(c.x, c.z)),
                      bastions.map((b) => survey?.known(b.x, b.z)),
                      depths.map((d) => survey?.known(d.gate.x, d.gate.z)),
                    ]
                  : [
                      p.bag,
                      (page === 'bag' || page === 'armory') && p.newLoot,
                      page === 'bag' && [p.artSupplies, p.arts, p.bossMarks, p.runeDust],
                      p.skills,
                      p.practice,
                      p.discoveries,
                      page === 'venue' && p.royalRide,
                      story,
                      page === 'venue' && [state.innChat, p.innTales, state.innSeat, p.council, state.innShow,
                        inBand() && band.position(state)],
                      (page === 'venue' || page === 'market') && [state.shopStock,localKey(state)],
                      page === 'skills' && [p.trainingPath, p.arts, p.book, skillGroup, activeStatTip, trainingFilter, [...openSkills],
                        Math.ceil(recoveryLeft(p) / 60000), Math.floor(p.activeMs / 60000), p.warmups],
                      page === 'craft' && [craftTab, craftFilter, p.artSupplies, state.supplyJob, state.supplyHistory, !!state.combat],
                      home,
                      page==='home' && [Math.floor(state.now/60000),p.stabled,p.pets],
                      p.room,
                      p.crown,
                      p.seals,
                      p.outfit,
                      p.clothes,
                      p.color,
                      p.look,
                      page === 'home' && p.guildRank,
                      page === 'home' &&
                        state.homes.filter((h) => h.key).map((h) => [h, dist(p, h) <= h.r + 2.35]),
                      page === 'chronicle' && [
                        Math.round(p.x * 4),
                        Math.round(p.z * 4),
                        objective(p, state.entities).ready,
                      ],
                      page === 'wardrobe' && [town(p)?.name, tailorAt(p)?.id],
                      p.pets,
                      page === 'home' && tab === 'animals' && [p.steeds,p.dragonLoan,p.petMode],
                      p.petProgress,
                      p.stabled,
                      p.petProgress?.[0]?.until > state.now,
                      p.instrument,
                      state.canCook,
                      near,
                      page === 'home' ? state.buildProblem : null,
                      page === 'home' ? state.boatProblem : null,
                      page === 'home' && tab==='boats' ? state.boats : null,
                      page === 'home' ? ownHomes : null,
                      p.boat,
                      state.offers,
                      page==='market' && [state.contracts,tab==='requests' && Math.floor(state.now/60000)],
                      tab,
                      p.bounty,
                      p.quick,
                      page === 'armory' && [p.keepsakes,state.combat > 0,p.forgeRevision,p.knownWords],
                      p.book,
                      p.freeCombat,
                      Object.keys(elixirs).map((k) => p[k] > state.now),
                      p.weapon,
                      p.equipment,
                      p.hideHelmet,
                      p.hideMageShield,
                      p.enchants,
                      p.wear,
                      p.mount,
                      p.steeds,
                      p.litUntil,
                      page === 'actions' && burning(p, state.now),
                      p.torchLeft,
                      p.stats,
                      p.training,
                      state.rules.pvp, state.bossTruce,
                    ],
    )
    // A snapshot must never replace the canvas under a touch in progress.
    if (page === 'map' && ($('#big')?.dragging || $('#big')?.adjustingPitch) && mapView.depth === (depthAt(p)?.x ?? 'surface')) return
    if(page==='market' && tab==='requests' && document.activeElement?.dataset.draft==='gold') return
    if (sig === signature) {
      if ((page === 'arena' || page === 'team') && state.combat > 0) {
        const countdown = main.querySelector('[data-combat-seconds]')
        if (countdown) setText(countdown, String(Math.ceil(state.combat / 1000)))
      }
      if (page === 'voyage' && state.voyage) {
        const bearing = main.querySelector('.tale-goal p')
        if (bearing) setText(bearing, storyBearing(state))
      }
      if (page === 'venue' && lastDepartureTick !== Math.ceil(state.now / 1000)) {
        lastDepartureTick = Math.ceil(state.now / 1000)
        updateDepartures(main, state)
      }
      return
    }
    signature = sig
    const pos = main.scrollTop
    reading.begin()
    let html = ''
    if (inBand()) html = band.view(state,language(),reading.line)
    else if (['venue', 'sign', 'relic'].includes(page))
      html = visitPanel(state, page, shop, button, row, reading.line, selection)
    if (page === 'cups') html=cupPage(state,pick)
    if (page === 'recap') html=returnPanel(state,recapBook)
    if (page === 'battle') html=battlePanel(battleBook)
    if (page === 'contacts') html=contactPanel(contactsBook)
    if (page === 'kits') html=kitPanel(p,kitBook,state)
    if (page === 'tracking') {
      const level = rank(p,'track')
      const areas = {orchard:'Obstwiesen',wood:'Wald',steppe:'Steppe',frost:'Schneefelder'}
      html = '<h3>Fährtenlesen · ' + level + '/100 · ' + Math.floor(50+level*1.5) + ' m</h3>' +
        '<p>Wähle ein Tier. Folge den Abdrücken am Boden. Die letzten Meter selbst absuchen.</p>' +
        Object.entries(trackable).map(([id,v]) =>
          '<div class="row"><div><strong>'+v.name+'</strong><br><small>'+areas[v.habitat]+' · '+
          (v.pace?'Reittier':'Begleiter')+' · Fährtenlesen '+v.track+'</small></div>'+
          button('Spuren suchen','trailSearch',id,level<v.track)+'</div>').join('')
    }
    if (page === 'herbal') html=herbBook(state,herbData,art)
    if (page === 'deeds') html=deedsPanel(p,personalDeeds?.deeds,!!state.artActions)
    if (page === 'voyage') html=storyPage(state,folio,reading.scene)
    if (!inBand() && page === 'venue' && p.room?.kind==='inn') html='<button data-go="cups">⚄ Hirschwurf · '+(state.cup?'Zum Spiel':'Am Tisch spielen')+'</button>'+html
    if (page === 'actions') html = actionMenu(state, icon, titles)
    if (page === 'arena')
      html = state.lobby || state.duel ? duels(state,guestDraft) : leagueView(state,league)+(league.tab==='training'?training.panel(state,duels(state,guestDraft)):'')
    if (page === 'team')
      html = state.lobby || state.duel ? duels(state,guestDraft) : '<button data-go="contacts">Kontakte</button> <button data-go="battle">Kampfbericht</button> '+partyPanel(state) + duels(state,guestDraft)
    if (page === 'guilds') html = guildPanel(state, guildBook, guildPane)
    if (page === 'trade') html = tradePanel(state, activeTrade)
    if (page === 'chronicle') html = chroniclePanel(p, shop, button, reading.line, state.entities)
    if (page === 'wardrobe') html = wardrobe(p, button, row)
    if (page === 'mastery') html=(fromPortrait?portraitTabs():bookTabs())+specialization.view(state)
    if (page === 'armory') html = (p.arts?portraitTabs():sharingButton())+characterSheet(p, state.now, sheet)
    const trail = page === 'quests' && onboardingView(p, state.homes, state.boats)
    if (page === 'quests') {
      if (!state.guided && !dialog)
        html =
          (trail ? '' : startJournal(p, null)) +
          (state.adventures && !state.duel ? '<button data-go="deeds">Meine Abenteuer</button><button data-go="recap">Deine Rückkehr</button>' : '') +
          recoveryPanel(state) +
          reputationPanel(state,undefined,undefined,reading.line) +
          (p.crown?.gift ? '' : crownLink(p, stories ? undefined : reading.line)) +
          municipalJournal(p) + innJournal(p, button, true) + '<h3>Nebenaufträge</h3>'
      if (p.arts && dialog?.conversation==='alrik') html+=teacherLinks('alrik')+academyLink
      html += journal(state, dialog, art, stories, reading.line, advanced)
      if (!state.guided && !dialog) html += questHistory(state)
    }
    if (!inBand() && !state.guided && ['venue', 'sign', 'relic', 'quests'].includes(page) && (page !== 'quests' || dialog)) {
      const { place, ready } = objective(p, state.entities)
      if (
        ready &&
        place &&
        (place.id === shop || place.id === dialog?.conversation || place.id === p.room?.venue)
      )
        html = crownLink(p) + html
    }
    if (page === 'bag') html = inventory(p, state.now, pack) + attackDetails(p)
    if (page === 'shortcuts') html = '<button data-op="keyDesk">Tastenbelegung</button>' + editor(p, slot, category, icon)
    if (page === 'material') html = material(p, shop, row, button)
    if (page === 'skills') {
      const gains = attributeText(p)
      const recovery = recoveryLeft(p)
      const groupKeys = ['Alle', ...Object.keys(groups)]
      if (!groupKeys.includes(skillGroup)) skillGroup = 'Alle'
      html =
        '<div class="stats">' +
        Object.entries(attributes)
          .map(
            ([k, n]) =>
              '<button type="button" class="stat-card" data-stat-tip="' +
              k +
              '" aria-pressed="' +
              (activeStatTip === k) +
              '">' +
              n +
              '<b>' +
              decimal(statValue(p, k)) +
              '</b><span>' +
              gains[k] +
              '</span><small>' +
              (p.stats[k] >= 100 ? 'Maximum' : p.training[k] + ' / ' + statExercises(p.stats[k])) +
              '</small></button>',
          )
          .join('') +
        '</div>' +
        (activeStatTip
          ? '<div class="stat-tip"><strong>' +
            attributes[activeStatTip] +
            '</strong> · ' +
            statDetails[activeStatTip] +
            '<small>' +
            gains.rates +
            '</small></div>'
          : '<small class="muted-hint">Tippe einen Grundwert oder ⓘ bei einer Fertigkeit für Details · Kopfgeld: ' +
            p.bounty +
            ' Gold</small>') +
        pathPanel(p) +
        '<div class="compact-strip"><div class="tunes"><span>Instrument:</span>' +
        ['voice', 'flute', 'lute']
          .map((i) =>
            button(
              (p.bag[p.instrument] ? p.instrument : 'voice') === i
                ? '✓ ' + (names[i] || 'Gesang')
                : names[i] || 'Gesang',
              'instrument',
              i,
              i !== 'voice' && !p.bag[i],
            ),
          )
          .join('') +
        '</div><details class="ui-fold"><summary>Regeln · Training & Erholung</summary>' +
        '<p>Nach 40 aktiven Stunden Pause sind Fertigkeiten auf Rang 25–99 eingerostet. Ab dem ersten Einsatz gibt es für fünf Übungen oder höchstens fünf aktive Minuten halbe Punkte. Ränge bleiben erhalten. Bei gleichzeitiger Erholung gilt nur der stärkere Abzug. Aktive Fertigkeiten startest du selbst, begleitende steigen automatisch mit. Flöte: +4 m Reichweite, Laute: +5 Ausdauer & längere Lieder. Ausführliche Werte stehen im Handbuch.</p></details></div>' +
        (recovery ? '<small class="muted-hint">Erholung · −25 % Übungspunkte · ' + Math.ceil(recovery / 60000) + ' Min.</small>' : '')
      html +=
        '<div class="panel-tabs">' +
        groupKeys
          .map(
            (g) =>
              '<button data-skill-group="' +
              g +
              '" aria-pressed="' +
              (g === skillGroup) +
              '">' +
              g +
              '</button>',
          )
          .join('') +
        '</div>' +
        '<div class="tunes compact-filter">' +
        ['Alle', 'Aktiv', 'Begleitend']
          .map(
            (label) =>
              '<button data-training="' +
              label +
              '" aria-pressed="' +
              (label === trainingFilter) +
              '">' +
              label +
              '</button>',
          )
          .join('') +
        '</div>'
      for (const [group, entries] of Object.entries(groups)) {
        if (skillGroup !== 'Alle' && group !== skillGroup) continue
        const visible = Object.entries(entries).filter(
          ([id]) => trainingFilter === 'Alle' || skillMode(id) === trainingFilter,
        )
        if (!visible.length) continue
        if (skillGroup === 'Alle') html += '<h3>' + group + '</h3>'
        for (const [k, [name, stat, desc, action]] of visible) {
          const isOpen = openSkills.has(k)
          const warm = warmup(p, k)
          const quickBtn = k==='herb' && !state.duel ? '<button data-go="herbal">Kräuterbuch</button>' : action
            ? '<span class="key-options">' + button(action, 'skill', k) + pin(p, 'skill.' + k) + '</span>' + (k === 'track' && !state.duel && !depthAt(p) && !p.room ? '<button data-go="tracking">Tierfährte lesen</button>' : '')
            : k === 'inscription'
              ? rank(p, 'inscription') < 25
                ? button('Pergament', 'craft', 'parchment', !p.bag.wood || !p.bag.herb)
                : button('Rune', 'craft', 'rune', p.bag.shard < 3 || p.bag.herb < 2 || p.bag.resin < 2)
              : k === 'cooking'
                ? button('Brot', 'craft', 'bread', !state.canCook || !p.bag.fish || !p.bag.herb)
                : ''
          html +=
            '<div class="row skill-row' +
            (isOpen ? ' expanded' : '') +
            '"><div><div class="skill-head"><strong>' +
            name +
            '</strong><span class="skill-val">' +
            decimal(skillValue(p, k)) +
            '/100</span></div><div class="grow"><div style="width:' +
            skillValue(p, k) +
            '%"></div></div>' +
            (warm ? '<small class="skill-detail">' + (warm.ready ? 'Eingerostet' : 'Aufwärmen') +
              ' · ' + warm.left + ' × · max. ' + Math.ceil(warm.ms / 60000) + ' Min. · −50 %</small>' : '') +
            (isOpen
              ? '<small class="skill-detail"><b class="skill-type">' +
                skillMode(k) +
                '</b> · ' +
                attributes[stat] +
                (agilitySkills.includes(k) ? ' + Tempo' : '') +
                (rank(p, k) < 100
                  ? '<br><span translate="no">' + practiceInfo(p,k,language() === 'en') + '</span>'
                  : '') +
                '<br>' +
                desc +
                '</small>'
              : '') +
            '</div><span class="skill-ops">' +
            quickBtn +
            '<button type="button" class="info-btn" data-skill-info="' +
            k +
            '" aria-expanded="' +
            isOpen +
            '" title="Erklärung auf- oder zuklappen">' +
            (isOpen ? '▴' : 'ⓘ') +
            '</button></span></div>'
        }
      }
    }
    if (page === 'craft' && craftTab === 'stock') {
      html = '<button data-craft-tab="all">‹ ' + t('Handwerk') + '</button>' + stockPanel.view(state)
    } else if (page === 'craft') {
      const craftTabs = [
        ['all', 'Alle'],
        ['smith', 'Schmied'],
        ['craft', 'Schreinerei'],
        ['alchemy', 'Alchemie'],
        ['cooking', 'Kochen'],
        ['tailoring', 'Schneiderei'],
        ['fletcher', 'Bogenbau'],
        ['tinker', 'Feinwerk'],
        ['inscription', 'Inschriften'],
      ]
      const craftFilters = [
        ['all', 'Alle'],
        ['ready', 'Herstellbar'],
        ['unlocked', 'Freigeschaltet'],
      ]
      html =
        '<button class="stock-open" data-craft-tab="stock">' +
          (state.supplyJob ? t('Vorratsherstellung läuft.') + ' ' + state.supplyJob.done + ' / ' + state.supplyJob.total : t('Kampfvorrat auffüllen')) +
          ' ›</button><div class="panel-tabs">' +
        craftTabs
          .map(
            ([id, label]) =>
              '<button data-craft-tab="' +
              id +
              '" aria-pressed="' +
              (craftTab === id) +
              '">' +
              label +
              '</button>',
          )
          .join('') +
        '</div><div class="tunes compact-filter">' +
        craftFilters
          .map(
            ([id, label]) =>
              '<button data-craft-filter="' +
              id +
              '" aria-pressed="' +
              (craftFilter === id) +
              '">' +
              label +
              '</button>',
          )
          .join('') +
        (craftTab !== 'all'
          ? '<span class="muted-hint" style="margin-left:auto">' +
            skills[craftTab] +
            ' ' +
            decimal(skillValue(p, craftTab)) +
            '/100</span>'
          : '') +
        '</div><details class="ui-fold"><summary>Regeln · Gütestufen & Material-Fundorte</summary>' +
        '<p>Bessere Güte ab Rang 10, 30 und 60; Meisterstücke ab Rang 25. Wächterkerne & legendäre Stücke bei Kronenwächtern und Weltbossen. Holz an Bäumen, Erz an Felsen, Fisch am Ufer, Kräuter auf Wiesen.</p>' +
        herbList() +
        '</details>'
      if (state.artActions)
        html += '<p>Kampfmittel · Die Ausbeute hängt vom Berufsrang ab. Leder findest du bei Wildtieren oder am Markt.</p>'
      const entries = Object.entries(catalog(state.artActions).recipes)
        .filter(([, r]) => craftTab === 'all' || r.skill === craftTab)
        .sort((a, b) => (a[1].level || 0) - (b[1].level || 0))
      let quality = -1
      let shown = 0
      for (const [k, r] of entries) {
        const unlocked = rank(p, r.skill) >= (r.level || 0)
        const enough =
          (r.skill !== 'cooking' || state.canCook) &&
          Object.entries(r.cost).every(([i, n]) => (p.bag[i] || 0) >= n) &&
          unlocked
        if (craftFilter === 'ready' && !enough) continue
        if (craftFilter === 'unlocked' && !unlocked) continue
        shown++
        const lvl = r.level || 0
        if (lvl !== quality) {
          quality = lvl
          html += '<h3>' + (quality ? 'Ab Rang ' + quality : 'Ab Rang 0') + '</h3>'
        }
        const detailText = gear[k] ? properties(gear[k]) : elixirs[k] || k === 'potion' ? potionText(p, k) : tags[k]
        html += row(
          k,
          '<strong>' +
            gearName(k) +
            ' × ' +
            craftingQuantity(p, r) +
            '</strong><small>' +
            Object.entries(r.cost)
              .map(([i, n]) => names[i] + ' ' + (p.bag[i] || 0) + '/' + n)
              .join(' · ') +
            '</small><small>' +
            (r.skill === 'cooking' && !state.canCook ? 'Feuer oder Hausofen fehlt · ' : '') +
            skills[r.skill] +
            ' ' +
            decimal(skillValue(p, r.skill)) +
            (r.level ? '/' + r.level : '') +
            (detailText ? ' · ' + detailText : '') +
            '</small>',
          '<span class="key-options">' +
            button('Herstellen', 'craft', k, !enough) +
            (r.martial ? '' : pin(p, 'craft.' + k)) +
            '</span>',
        )
      }
      if (!shown)
        html +=
          '<p class="muted-hint">Keine Rezepte für diesen Filter. Wähle „Alle“ oder „Freigeschaltet“, um fehlende Zutaten zu sehen.</p>'
    }
    if (page === 'guidebook') html = guide(tab, button, p)
    if (page === 'home') {
      tab=homeSection(p,tab)
      html=homeTabs(p,tab)
      if(tab==='boats') html+=boatsSection(state)
      if(tab==='house') html+=residence(state, home, button, row)
      if (tab==='house' && near) {
        html += '<h3>Lager</h3>'
        for (const k of new Set([...Object.keys(p.bag), ...Object.keys(home.bag)]))
          if (Object.hasOwn(names,k) && (p.bag[k] || home.bag[k]))
            html += row(
              k,
              names[k] +
                '<small>Bei dir ' +
                (p.bag[k] || 0) +
                ' · Hier ' +
                (home.bag[k] || 0) +
                '</small>',
              '<button data-op="stash" data-item="' +
                k +
                '" data-house="' +
                home.id +
                '"' +
                (!p.bag[k] ? ' disabled' : '') +
                '>Lagern</button><button data-op="out" data-item="' +
                k +
                '" data-house="' +
                home.id +
                '"' +
                (!home.bag[k] ? ' disabled' : '') +
                '>Nehmen</button>'+
                (state.adventures && home.bag[k]>0 && displaySlot(k)?
                  '<button data-house-life="display" data-house="'+home.id+'" data-item="'+k+'">'+
                  (home.gallery?.[displaySlot(k)]===k?'Abnehmen':'Ausstellen')+'</button>':''),

            )
      }
    }
    if (page==='home' && tab==='animals') {
      html += modePanel(p)
      html +=
        '<h3>Tiere und Reittiere</h3><button data-go="guidebook">Bestiarium · ' +
        Object.keys(species).length +
        ' Arten</button>' +
        stables(p, button)
      if(near && !p.room)
        html+='<h3>Zucht</h3><p>Du brauchst zwei Tiere der aktiven Art und drei Forellen.</p>' +
          button('Züchten', 'breed')
      html +=
        '<h3>Tiere · ' +
        p.pets.length +
        ' / 6</h3><p>Zum Zähmen brauchst du das Lieblingsfutter des Tieres. Hasen und Hirsche mögen Sternkraut, Füchse, Schnee-Eulen und Wölfe Forellen. Keiler brauchen Brot, Lindwürmer Feuerherzen. Schwäche aggressive Tiere zuerst.</p>' +
        tamingHint +
        '<p>Bei Erfolg hast du 20 Sekunden für Aufnehmen oder Freilassen. Bleib bis dahin nahe beim Tier.</p>'
      html += companionList(p, state.now, row, button)
    }
    if (page === 'runeForge') html = forge.render(p, !!state.combat,reading.line)
    if (page === 'bossShop') {
      const en = language()==='en'
      const shelves = state.runecraft ? [...markShelves, {title:en?'Fragments':'Fragmente',cost:ritual.marks,items:[],fragments:true}] : markShelves
      const shelf = shelves.find(s => s.title === tab) || shelves[0]
      const here = !p.room && dist(p, markTrader) <= tradeRange
      const marks = p.bossMarks || 0
      html = '<h3>Bossmarken · ' + marks + ' · an diese Figur gebunden</h3>' +
        (here ? '' : '<p>Besuche Taron vor Schloss Abendrot.</p>') +
        '<div class="tabs">' + shelves.map(s =>
          '<button class="' + (s === shelf ? 'on' : '') + '" data-op="tab" data-item="' + s.title + '">' +
          s.title + ' · ' + s.cost + '</button>').join('') + '</div>'
      if(shelf.fragments) for (const m of myths) {
        html += '<div class="row"><span>'+ (en?m.en:m.name)+'<small>'+(en?m.bossEN:m.bossName)+' · '+(p.fragments?.[m.boss]||0)+' / 5</small></span>'+
          button(en?'10 tokens':'10 Bossmarken','fragment',m.boss,!here||marks<ritual.marks||!!p.runeTrial)+'</div>'
      }
      for (const id of shelf.items) {
        const lesson = arts[manuals[id]]
        const name = lesson ? catalog(true).names[id] : gearName(id)
        const detail = lesson
          ? (lesson.group === 'melee' ? 'Kriegerbuch' : 'Jägerbuch') + ' · Rang ' + lesson.rank + ' · ' +
            lesson.description + (p.arts?.includes(manuals[id]) ? ' · Erlernt' : '')
          : properties(gear[id])
        html += row(id, name + (p.bag[id] ? ' × ' + p.bag[id] : '') + '<small>' + detail + '</small>',
          button(shelf.cost + ' Bossmarken', 'redeemMarks', id, !here || marks < shelf.cost))
      }
    }
    if (page === 'market') {
      const { price, sellPrice } = catalog(state.artActions)
      html = shop
        ? money(p)
        : money(p) +
          '<div class="tabs">' +
          (state.contracts ? ['shop','sell','market','requests'] : ['shop','sell','market'])
            .map(
              (t, i) =>
                '<button class="' +
                (tab === t ? 'on' : '') +
                '" data-op="tab" data-item="' +
                t +
                '">' +
                ['Einkauf', 'Verkauf', 'Spielermarkt', 'Gesuche'][i] +
                '</button>',
            )
            .join('') +
          '</div>'
      const vendor = !shop && traders.find((n) => dist(p, n.market) < 5.5)
      if (vendor) {
        $('h2').textContent = 'Markt von ' + vendor.city
        html = talkButton(vendor) + html
      }
      if (tab === 'shop' && !shop) {
        const worn = Object.entries(p.wear || {}).filter(
          ([id, n]) => n > 0 && (id === 'starter' || p.bag[id]),
        )
        html += '<h3>Schmied</h3>'
        if (!worn.length) html += '<p>Alle Nahkampfwaffen sind geschärft.</p>'
        for (const [id, n] of worn) {
          const cost = repairCost(n)
          html += row(
            id === 'starter' ? 'sword' : gear[id].base,
            (names[id] || 'Klinge') + ' · ' + (thresholdWear - n) + '/' + thresholdWear,
            button('Reparieren · ' + cost + ' Gold', 'mend', id, !(p.bag.gold >= cost)),
          )
        }
        html +=
          '<p>Brot gibt es in der Bäckerei, Forellen beim Fischhandel und Klingen in der Schmiede. Auf der Umgebungskarte stehen die Namen der Läden.</p><h3>Waren</h3>'
      }
      if (tab === 'shop') {
        const stockMap = state.shopStock || {}
        const qtyBtn = (label, op, item, qty, disabled) =>
          '<button data-op="' +
          op +
          '" data-item="' +
          item +
          '" data-qty="' +
          qty +
          '"' +
          (disabled ? ' disabled' : '') +
          '>' +
          label +
          '</button>'
        for (const [k, basePrice] of Object.entries(price))
          if (!specialty.includes(k) && k !== 'ruby') {
            const seller = shop ? null : markets.find(m=>dist(p,m)<6)
            const n = shopPrice(p,seller,basePrice,k,state.impacts,state.adventures?stockMap[k]:undefined)
            const five = shopPrice(p,seller,basePrice*5,k,state.impacts,state.adventures?stockMap[k]:undefined)
            const ten = shopPrice(p,seller,basePrice*10,k,state.impacts,state.adventures?stockMap[k]:undefined)
            const avail = Object.hasOwn(stockMap, k) ? stockMap[k] : 99
            const stockText =
              avail > 0
                ? '<small>Auf Lager: ' + avail + (gear[k] ? ' · ' + properties(gear[k]) : '') + '</small>'
                : '<small style="color:#ff9482">Ausverkauft · neue Lieferung folgt</small>'
            const controls = gear[k]
              ? qtyBtn(n + ' G · Kaufen', 'buy', k, 1, !(p.bag.gold >= n && avail >= 1))
              : '<div class="options" style="gap:4px">' +
                qtyBtn('×1 (' + n + ' G)', 'buy', k, 1, !(p.bag.gold >= n && avail >= 1)) +
                qtyBtn('×5 (' + five + ' G)', 'buy', k, 5, !(p.bag.gold >= five && avail >= 5)) +
                qtyBtn('×10 (' + ten + ' G)', 'buy', k, 10, !(p.bag.gold >= ten && avail >= 10)) +
                '</div>'
            html += row(k, names[k] + stockText, controls)
          }
      }
      if (tab === 'sell') {
        const qtyBtn = (label, item, qty, disabled = false) =>
          '<button data-op="sell" data-item="' +
          item +
          '" data-qty="' +
          qty +
          '"' +
          (disabled ? ' disabled' : '') +
          '>' +
          label +
          '</button>'
        for (const [k, n] of Object.entries(p.bag))
          if (k !== 'gold' && Object.hasOwn(price, k)) {
            const unit = sellPrice(p, k)
            const allQty = Math.min(50, n)
            const controls =
              n > 1
                ? '<div class="options" style="gap:4px">' +
                  (unit >= 1 ? qtyBtn('×1 (+' + unit + ' G)', k, 1) : '') +
                  (n >= 5 ? qtyBtn('×5 (+' + Math.floor(unit * 5) + ' G)', k, 5) : '') +
                  qtyBtn('Alle ' + allQty + ' (+' + Math.floor(unit * allQty) + ' G)', k, allQty) +
                  '</div>'
                : unit < 1 ? t('Ab zwei Pfeilen') : qtyBtn(unit + ' Gold · Verkaufen', k, 1)
            html += row(k, names[k] + ' × ' + n, controls)
          }
      }
      if(tab==='requests' && !shop && state.contracts) html+=requests(state,orderDraft,t)
      if (tab === 'market') {
        const goods = Object.keys(p.bag).filter((k) => k !== 'gold')
        if (!shop || owner === p.id) {
          html +=
            '<p>Biete ein Stück aus deinem Gepäck an. Deine Angebote sind am Markt und an deinem Haus erhältlich, auch wenn du offline bist.</p>'
          if (goods.length)
            html +=
              '<div class="row"><select id="good">' +
              goods.map((k) => '<option value="' + k + '">' + names[k] + '</option>').join('') +
              '</select><input id="price" type="number" value="5" min="1" max="999">' +
              button('Anbieten', 'offer') +
              '</div>'
        }
        const offers = state.offers.filter((o) => !shop || o.owner === owner)
        html += '<h3>Angebote</h3>'
        if (!offers.length) html += '<p>Noch keine Angebote.</p>'
        for (const o of offers)
          html += row(
            o.item,
            gearName(o.item) +
              (gear[o.item] ? '<small>' + properties(gear[o.item]) + '</small>' : '') +
              ' · ' +
              o.gold +
              ' Gold<small>' +
              o.name +
              '</small>',
            button(o.owner === p.id ? 'Zurücknehmen' : 'Kaufen', 'take', o.id),
          )
      }
    }
    if (page === 'map') {
      const dungeon = depthAt(p)
      clampMapView(dungeon)
      const visitedList = p.visitedTowns || ['Lichtfurt']
      const hereTown = town(p)
      const travelWaitSec = remaining(p, 'travel', state.now)
      const travelWaitMin = travelWaitSec > 0 ? Math.max(1, Math.ceil(travelWaitSec / 60)) : 0
      const selectedTown = !dungeon && mapTown ? settlements.find((t) => t.name === mapTown) : null
      let popover = ''
      if (selectedTown) {
        const visited = visitedList.includes(selectedTown.name)
        const isHere = hereTown?.name === selectedTown.name
        const canGo = !p.trip && !!hereTown && !isHere && (p.bag.rune || 0) > 0 && visited && !travelWaitMin
        const reason = isHere
          ? 'Du befindest dich bereits hier.'
          : !visited
            ? '🔒 Noch nicht entdeckt – reise zuerst über Land oder See hierher.'
            : p.trip
              ? 'Während einer Fahrt nicht möglich.'
              : !hereTown
                ? 'Reiserunen wirken nur innerhalb einer Schutzzone.'
                : travelWaitMin
                  ? 'Reiserune erst wieder in ' + travelWaitMin + ' Min. bereit.'
                  : !(p.bag.rune || 0)
                    ? 'Keine Reiserune im Rucksack (ab Inschriftenkunde 25 oder beim Händler).'
                    : ''
        popover =
          '<div class="map-popover" role="dialog" aria-label="Reiserune"><strong>' +
          (selectedTown.role ? selectedTown.role + ' ' : '') +
          selectedTown.name +
          '</strong>' +
          (canGo
            ? '<p>Mit einer Reiserune hierher reisen? (Verbraucht 1 Reiserune · Vorrat ' +
              (p.bag.rune || 0) +
              ' · 25 Min. Pause)</p><div class="options"><button data-map-travel="' +
              selectedTown.name +
              '">Mit Reiserune reisen</button><button data-map-close="1">Abbrechen</button></div>'
            : '<p>' +
              reason +
              '</p><div class="options"><button data-map-close="1">Schließen</button></div>') +
          '</div>'
      }
      html =
        '<div class="guide"><div class="map-stage"><div class="map-frame"><canvas id="big" width="900" height="900"></canvas>' +
        (!dungeon && !p.room ? mapToolbar() : '') +
        '<div class="map-tools" aria-label="Karten-Zoom">' +
        '<button type="button" data-map-zoom="in" title="Hineinzoomen">+</button>' +
        '<button type="button" data-map-zoom="out" title="Herauszoomen">−</button>' +
        '<button type="button" data-map-zoom="me" title="Auf mich zentrieren">◎</button>' +
        '<button type="button" data-map-zoom="reset" title="Ganze Karte">⟲</button>' +
        '<span id="map-zoom-pct">' +
        Math.round(mapView.zoom * 100) +
        ' %</span></div>' +
        popover +
        '</div><p class="gold" id="coords"></p><small>Tippe auf ein Symbol oder einen Ort auf der Karte, um mehr zu erfahren.</small></div><div class="map-side">'
      if (!dungeon) {
        html +=
          '<div class="panel-tabs">' +
          [
            ['overview', 'Übersicht'],
            ['places', 'Orte'],
            ['travel', 'Reisen'],
            ...(!state.duel ? [['herbal','Kräutervorkommen']] : []),
          ]
            .map(
              ([id, label]) =>
                '<button data-map-tab="' +
                id +
                '" aria-pressed="' +
                (mapTab === id) +
                '">' +
                label +
                '</button>',
            )
            .join('') +
          '</div>'
      }
      if (dungeon) {
        html += '<div class="map-meta"><strong id="survey"></strong></div>' +
          (state.adventures?'<p>'+trials[dungeon.x][0]+'</p><small>Die Platte ist nach sieben Sekunden wieder scharf.</small>':'') +
          (state.masterTrial?'<p>'+masterHint[0]+'</p><button data-master="'+dungeon.x+'"'+
            (state.masterTrial.change?'':' disabled')+'>'+(state.masterTrial.active?'Meisterprobe beenden':'Meisterprobe starten')+'</button>':'')+
          dungeonGuide(p, dungeon, state.guided)
      } else if (mapTab === 'herbal') {
        html += atlasPanel(p,herbData,atlasFilter)
      } else if (mapTab === 'overview') {
        html +=
          '<div class="map-meta"><strong id="survey"></strong><small>Reiserunen: ' +
          (p.bag.rune || 0) +
          (travelWaitMin ? ' · in ' + travelWaitMin + ' Min.' : ' · bereit') +
          '</small></div>' +
          '<small class="muted-hint">Mausrad / 2 Finger zum Zoomen, Ziehen zum Verschieben. Klicke eine Stadt für Reiserunen.</small>' +
          '<small class="muted-hint">'+t('Für Hilfe eine Kartentaste gedrückt halten. In 3D den Regler für die Neigung ziehen oder mit zwei Fingern drehen und neigen')+'.</small>'
        for (const h of ownHomes)
          html +=
            '<button class="home-link" data-op="guideHome" data-item="' +
            h.id +
            '">' +
            icon('home') +
            '<span><strong>Haus · ' +
            blueprints[h.size].name +
            ' (' +
            (h.condition ?? 100) +
            ' %)</strong><small data-home-dist="' +
            h.id +
            '"></small></span><b>Weg ›</b></button>'
        for (const b of (state.boats || []).filter((o) => o.own))
          html +=
            '<button class="home-link" data-op="guideBoat" data-item="' +
            b.id +
            '">' +
            icon('water') +
            '<span><strong>Boot · ' +
            boatPlans[b.size].name +
            ' (' +
            b.condition +
            ' %)</strong><small data-boat-dist="' +
            b.id +
            '"></small></span><b>Weg ›</b></button>'
        html += legend(state)
        if (state.party) html += state.party.members.map(memberLink).join('')
        if (!state.guided && state.boss)
          html +=
            '<article class="chapter"><small>Weltboss</small><h3>' +
            state.boss.title +
            '</h3><span id="boss-target"></span><p>' + (state.boss.pvp ? 'PvP aktiv' : 'Bossrevier ohne PvP') +
            '</p><p>Mehrere Teams empfohlen. Letzter Treffer bringt dem Team bei voller Beteiligung je eine weitere Bossmarke und 100 Gold.</p><button data-go="team">Team</button></article>'
        if (!state.guided && !p.crown?.gift) html += crownLink(p)
        html += recoveryPanel(state)
        if (!state.guided && state.worldEvent) {
          const info = events[state.worldEvent.kind]
          html +=
            '<div class="event-guide"><h3>' +
            info.title +
            '</h3><b id="event-target"></b><small>' +
            info.goal +
            '</small>' +
            (info.pack || info.mission || state.worldEvent.elite ? '<button data-go="team">Team bilden</button>' : '') +
            '</div>'
        }
        html +=
          '<div class="map-legend">' +
          '<span><i style="background:#ffe2a0"></i>' + (state.guided ? 'Stadt' : 'Stadt / Auftrag') + '</span>' +
          '<span><i style="background:#b27bff"></i>Dungeon</span>' +
          '<span><i style="background:#ff5646"></i>Gegner</span>' +
          '<span><i style="background:#4ef7ce"></i>Heim</span>' +
          '<span><i style="background:#ffffff"></i>Beute</span>' +
          '<span><i style="background:#ed774c"></i>Orklager</span>' +
          '</div>'
      } else if (mapTab === 'places') {
        html +=
          '<div class="map-meta"><strong id="survey"></strong></div>' +
          '<h3>Dungeons</h3>' +
          depths
            .map(
              (d) =>
                '<div class="place-item"><b>' +
                d.name +
                '</b> <span class="gold" id="gate' +
                d.x +
                '"></span><small>' +
                d.gate.x +
                ' / ' +
                d.gate.z +
                ' · ' +
                (state.testing ? 'Test' : survey?.known(d.gate.x, d.gate.z) ? 'Entdeckt' : 'Unbekannt') +
                '</small></div>',
            )
            .join('') +
          '<details class="ui-fold"><summary>Orklager, Bastionen & Gefahr</summary>' +
          camps
            .map((c) =>
              survey?.known(c.x, c.z)
                ? '<small><b>' + c.name + '</b> · ' + frontier[c.level] + ' (' + c.x + '/' + c.z + ')</small><br>'
                : '',
            )
            .join('') +
          bastions
            .map((b) =>
              survey?.known(b.x, b.z)
                ? '<small><b>' + b.name + '</b> · ' + b.kind + ' (' + b.x + '/' + b.z + ')</small><br>'
                : '',
            )
            .join('') +
          '<p>Gefahr ab Lichtfurt: bis 85 m leicht, ab 85 m mittel, ab 210 m schwer, ab 300 m extrem.</p></details>' +
          discoveries(p)
      } else {
        html +=
          '<div class="map-meta"><strong id="survey"></strong><small>Vorrat: ' +
          (p.bag.rune || 0) +
          ' Reiserunen' +
          (travelWaitMin ? ' · in ' + travelWaitMin + ' Min.' : '') +
          '</small></div>' +
          '<p class="muted-hint">Wähle eine entdeckte Stadt (oder tippe sie direkt auf der Karte an). Nur in Schutzzonen, 25 Min. Pause.</p>' +
          '<div class="modes">' +
          settlements
            .map((t) => {
              const visited = visitedList.includes(t.name)
              return (
                '<button data-map-town="' +
                t.name +
                '" aria-pressed="' +
                (mapTown === t.name) +
                '">' +
                (visited ? '' : '🔒 ') +
                t.name +
                '</button>'
              )
            })
            .join('') +
          '</div><small class="muted-hint">Kutschen verbinden die Städte auf dem Landweg, Linienschiffe die Häfen.</small>'
      }
      html += '</div></div>'
    }
    if (page === 'settings') {
      const sTabs = [
        ['game', 'Spiel & Figur'],
        ['audio', 'Ton & Stimme'],
        ['display', 'Grafik & Kamera'],
        ['controls', 'Steuerung & Konto'],
      ]
      html =
        '<div class="panel-tabs">' +
        sTabs
          .map(
            ([id, label]) =>
              '<button data-settings-tab="' +
              id +
              '" aria-pressed="' +
              (settingsTab === id) +
              '">' +
              label +
              '</button>',
          )
          .join('') +
        '</div>'
      if (settingsTab === 'game') {
        html += languagePicker(true) +
          '<label class="row"><input id="auto-attack" type="checkbox"' + (autoAttack ? ' checked' : '') +
          '><span>Automatischer Standardangriff im Kampf</span></label>' +
          '<div class="compact-head"><strong>Eichenwacht</strong> · ' +
          state.online +
          ' online</div><div class="row"><input id="rename" maxlength="18" value="' +
          p.name +
          '">' +
          button('Umbenennen', 'name') +
          '</div><div class="options">' +
          '<button data-go="armory">Charakter & Ausrüstung</button>' +
          '<button data-go="wardrobe">Aussehen & Kleidung</button>' +
          '<button data-world-admin>Welt verwalten</button>' +
          '</div>' +
          reputation(p) +
          restPanel(state, button) +
          '<div class="options">' +
          button('Figur wechseln', 'roster') +
          button('Abmelden', 'logout') +
          '</div>'
      } else if (settingsTab === 'audio') {
        html +=
          '<div class="options">' +
          button(sound.enabled ? 'Ton ausschalten' : 'Ton einschalten', 'sound') +
          button(
            'Neu starten & testen',
            'testSound',
            '',
            !Object.values(sound.levels).some(Boolean),
          ) +
          button('Standardpegel', 'resetSound') +
          button(sound.spatial ? 'Raumklang an' : 'Raumklang aus', 'spatial') +
          button('Nächstes Stück', 'nextSong', '', !sound.running || !sound.levels.music) +
          '</div>' +
          [
            ['music', 'Musik'],
            ['nature', 'Natur', 'Vögel und Frösche'],
            ['water', 'Wasser', 'Bäche, Wasserfälle und Brandung'],
            ['weather', 'Wetter', 'Wind, Regen und Donner'],
            ['tavern', 'Schankraum', 'Stimmengewirr und Krüge'],
            ['effect', 'Effekte'],
          ].map(([k, title, hint]) => {
            const percent = Math.round(sound.levels[k] * 100)
            return '<label class="row sound-volume"><span>' + title +
              (hint ? '<small class="muted-hint">' + hint + '</small>' : '') +
              '</span><input type="range" min="0" max="100" data-volume="' + k +
              '" value="' + percent + '"><span aria-hidden="true">' + percent + '%</span></label>'
          })
            .join('') +
          '<div class="row step-volume"><label><input id="step-toggle" type="checkbox"' +
          (sound.stepLevel ? ' checked' : '') +
          '><span id="step-label">Schritte &amp; Hufe</span></label>' +
          '<input type="range" min="0" max="100" aria-labelledby="step-label" data-volume="steps" value="' +
          Math.round(sound.stepLevel * 100) + '"></div>' +
          '<p role="status" id="sound-note">' +
          sound.status() +
          '</p><h3>Sprachausgabe</h3><div id="speech"></div><h3>Spracheingabe (Mikrofon)</h3><div id="stt"></div>'
      } else if (settingsTab === 'display') {
        html +=
          '<div class="options">' +
          button('Grafik · ' + (lite ? 'Sparsam' : 'Hoch'), 'quality') +
          button((language() === 'en' ? 'Rune effects · ' + ({auto:'Automatic',high:'High',low:'Low',off:'Off'})[runeQuality]
            : 'Runeneffekte · ' + ({auto:'Automatisch',high:'Hoch',low:'Sparsam',off:'Aus'})[runeQuality]), 'runeQuality') +
          button(diagnostics ? 'Leistungsanzeige ausblenden' : 'Leistungsanzeige einblenden', 'performance') +
          button('Fenster, Menü & Minimap zurücksetzen', 'resetWindows') +
          (document.body.classList.contains('touch') && !p.trip
            ? '<button data-stick-position>Steuerkreis verschieben</button>'
            : '') +
          '</div>' +
          (stalls.summary(language()) ? '<p translate="no">' + stalls.summary(language()) + '</p>' : '') +
          '<h3>Aussehen der Figur</h3><div class="options">' +
          visibilityToggle('helm', 'Helm ausblenden', p.hideHelmet) +
          visibilityToggle('shield', 'Schild mit Zauberstab ausblenden', p.hideMageShield) +
          '</div><small class="muted-hint">Gilt für diese Figur und ist für alle sichtbar. Schutz, Runen und Setboni bleiben erhalten.</small>' +
          '<h3>Kamera</h3><div id="view-controls"></div>'
      } else {
        html +=
          '<h3>Kampfsteuerung</h3><div class="options tunes">' +
          [['block', 'Tastenblock', 'Sprung links neben dem Angriff'],
           ['arc', 'Daumenbogen', 'Sprung über dem Angriff']]
            .map(([key,title,hint]) => '<button data-op="padShape" data-pad-shape="' + key + '" aria-pressed="' +
              (pad.dataset.shape === key) + '"><span>' + title + '</span><small class="muted-hint">' +
              hint + '</small></button>').join('') +
          '</div><div class="options">' +
          button(
            classic ? 'Tastatur: Auf 1, 2, 3 & Shift wechseln' : 'Tastatur: Klassische Belegung',
            'layoutKeys',
          ) +
          '<button data-go="shortcuts">Schnelltasten</button>' +
          (document.body.classList.contains('touch') ? '<button data-go="actions">Alle Aktionen</button>' : '') +
          '</div>' +
          '<details class="ui-fold"><summary>Tasten & Gesten · Kurzübersicht</summary>' +
          (document.body.classList.contains('touch')
            ? '<p>Links ziehen: Gehen/Sprinten · Rechts wischen: Kamera · Zwei Finger: Zoom · Tippen auf Objekt/Taste: Aktion · Ziel gedrückt halten: Anvisieren · Porträt: Ausrüstung.</p>'
            : [
                ['WASD / Shift', 'Laufen & Sprinten'],
                ['Leertaste / ' + (classic ? ', . −' : '1–3'), 'Standard- & Spezialangriff'],
                [classic ? '# / Bild ↑' : 'Shift kurz / #', 'Springen'],
                ['E / F4', 'Interagieren · Kameraansicht'],
                ['I / K / C / B', 'Rucksack, Fertigkeiten, Handwerk, Zauber'],
                ['J / H / M / O', 'Aufträge, Heim, Karte, Einstellungen'],
                ['L / V / F2 / F3', 'Fackel, Reittier, Rangliste, Gilden'],
                ['Enter / Esc', 'Chat · Schließen'],
              ]
                .map(([key, text]) => row('', text, '<strong>' +
                  key.split(' / ').map(k => defaultHint(p,k) || '–').join(' / ') + '</strong>'))
                .join('')) +
          '<small class="muted-hint">Alle Details zu Steuerung und Regeln findest du im Handbuch.</small></details>' +
          '<h3>Kontoschutz (Wiederherstellungscode)</h3><div id="account-recovery"></div>'
      }
    }
    if (!state.rules.pvp) {
      html = html
        .replace(
          /Außerhalb der Schutzzonen sind.*?Kopfgeld\./,
          'PvP und Diebstahl sind auf dieser Welt ausgeschaltet.',
        )
        .replace(/Klicke einen anderen Spieler.*?Diebstahl\./, '')
    }
    if (page === 'settings')
      html = '<div class="options"><button data-op="keyDesk">Tastenbelegung</button><button data-go="shortcuts">Schnelltasten<span class="key-hint"> · 0</span></button></div>' + html
    if (page === 'team' || page === 'guilds') {
      const tabs = [['team', 'Team', '9'], ['guilds', 'Gilden', 'F3']]
        .map(([id,label,key]) => '<button data-go="' + id + '" aria-pressed="' + (page === id) + '"' +
          (page === id ? ' disabled' : '') + '>' + t(label) + '<span class="key-hint"> · ' + key + '</span></button>')
      html = '<div class="panel-tabs">' + tabs.join('') +
        '<button data-go="ranking">Rangliste<span class="key-hint"> · F2</span></button></div>' + html
    }
    if (!inBand() && page !== 'voyage' && story) html = story + html
    if ((inBand() || (!state.guided && (['chronicle', 'quests','voyage'].includes(page) || (page === 'runeForge' && forge.teaching())))) && !speech.enabled('npc')) {
      html =
        '<button data-op="enableNarration">' +
        (sound.enabled ? 'NPC-Stimmen einschalten' : 'Spielton und NPC-Stimmen einschalten') +
        '</button>' +
        html
    }
    // The active lesson also comes first when an NPC opens the journal directly.
    if (trail) html = startJournal(p, trail) + html
    const keepLessonsOpen = trail && main.querySelector('.start-current .start-list[open]')
    const previousGrid = page === 'bag' && main.querySelector('.pack-grid')
    const scroll = previousGrid?.scrollTop || 0
    const caret =
      previousGrid && document.activeElement?.id === 'pack-search'
        ? document.activeElement.selectionStart
        : null
    const expanded = previousGrid ? [...main.querySelectorAll('details')].map((d) => d.open) : []
    const draft = inBand() && main.querySelector('.band-chat input')
    const typing = draft && draft===document.activeElement
    const bookOpen = page === 'quests' || page === 'deeds'||page==='mastery'
    const journalScroll = bookOpen ? main.scrollTop : 0
    const openFame = bookOpen && new Set([...main.querySelectorAll('details[data-fame][open]')].map(e=>e.dataset.fame))
    if(p.arts&&!state.duel&&['mastery','armory','runeForge'].includes(page))html=academyLink+html
    main.innerHTML = (page==='skills'?bookTabs():'')+html
    if(openFame?.size) for(const entry of main.querySelectorAll('details[data-fame]')) entry.open = openFame.has(entry.dataset.fame)
    if (journalScroll) main.scrollTop = journalScroll
    const form = inBand() && main.querySelector('.band-chat')
    if (form) {
      const field = form.querySelector('input')
      if (draft) field.value = draft.value
      if (typing) {
        field.focus({preventScroll:true})
        field.setSelectionRange(draft.selectionStart,draft.selectionEnd)
      }
      form.onsubmit = event => {
        event.preventDefault()
        const text = field.value.trim()
        if (!text || !inBand()) return
        field.value = ''
        bandVoiceInput(text)
      }
    }
    if (page === 'runeForge') {
      forge.mount(main)
      previewDummy(main.querySelector('.rune-echo canvas'))
      previewStone(main.querySelector('canvas[data-gem]'))
    }
    if (keepLessonsOpen) main.querySelector('.start-list').open = true
    if (page === 'guidebook') displayGuide(main.querySelector('.bestiary-grid'))
    if (page === 'home') displayGuide(tab === 'animals' ? main : null, 12)
    showGuildMatches = page === 'guilds' ? bindGuildInvite(main, p.guild, send) : undefined
    if (page === 'bag') {
      const input = $('#pack-search')
      input.value = pack.search
      if (caret !== null) {
        input.focus({ preventScroll: true })
        input.setSelectionRange(caret, caret)
      }
      refreshPack()
      main.querySelector('.pack-grid').scrollTop = scroll
      main.querySelectorAll('details').forEach((d, i) => (d.open = !!expanded[i]))
    }
    reading.commit()
    if (page === 'armory') {
      showFigure(main, p, sheet)
      const grid = main.querySelector('.stock-grid')
      grid.scrollTop = sheet.top
      grid.onscroll = () => {
        if (sheet && grid.isConnected) sheet.top = grid.scrollTop
      }
    }
    if (page === 'wardrobe') preview(main, p.outfit)
    if (page === 'settings') {
      if ($('#view-controls')) camera.controls($('#view-controls'))
      if ($('#speech'))
        speech.controls($('#speech'), residents, p.name, p.voice || '', (voice) => send({ op: 'voice', voice }))
      if ($('#stt')) stt?.controls($('#stt'))
      if ($('#account-recovery')) recovery?.controls($('#account-recovery'))
    }
    if (page === 'map') {
      const chart = $('#big')
      chart.view = mapView
      if (mapTab==='herbal' && herbOwner===p.id)
        chart.patches = herbData?.areas.filter(a=>atlasFilter==='all' || a.id===atlasFilter)
      const redraw = (moving = false) => {
        if (!state || page !== 'map' || !chart.isConnected) return
        chart.parentElement.querySelector('.place-info')?.remove()
        chart.moving = moving
        chart.syncMapControls?.()
        const d = depthAt(state.me)
        clampMapView(d)
        chart.view = mapView
        map(chart, state, true, survey)
        const pct = $('#map-zoom-pct')
        if (pct) pct.textContent = Math.round(mapView.zoom * 100) + ' %'
      }
      mapButtons(chart, mapView, redraw)
      const limits = () => depthAt(state.me)
        ? { size: dungeonSize, max: 4 }
        : { size: mapSpan, max: 10 }
      mapGestures(chart, mapView, limits, redraw, (e) => {
        if (mapTown) {
          mapTown = ''
          signature = ''
          render()
          return
        }
        inspectMap(chart, e, state.me, ({type,id}) => {
          if (type === 'home') return startHome(id)
          if (type === 'boat') return startBoat(id)
          if (type === 'mate') return startMate(id)
          if (type === 'town') {
            mapTown = id
            signature = ''
            render()
          }
        })
      }, () => survey)
      redraw()
    }
    main.scrollTop = pos
  }
  function update(data) {
    if (state?.me.id !== data.me.id) {
      follow()
      pick={stake:0,mask:0,to:'house'}
      folio=null
      category = 'Gepäck'
      slot = 1
    }
    const unread = data.me.newLoot ? Object.keys(data.me.newLoot).length : 0
    if (lootCounter.hidden !== (unread === 0)) lootCounter.hidden = unread === 0
    if (unread) setText(lootCounter, String(unread))
    messaging.sync(data.me, data.party)
    const attempt = data.taming
    taming.hidden = !attempt
    if (attempt) {
      const seconds = Math.max(0, Math.ceil((attempt.until - data.now) / 1000))
      setText(taming.firstElementChild, 'Zähmen · ' + label[attempt.type] + ' · ' + seconds + ' s')
      tamingBar.max = attempt.until - attempt.start
      tamingBar.value = data.now - attempt.start
    }
    const animal = $('#animal-offer'),
      bond = data.animal
    animal.hidden = !bond
    if (bond) {
      const seconds = Math.max(0, Math.ceil((bond.until - data.now) / 1000))
      setText(
        animal.querySelector('span'),
        label[bond.type] +
          ' · ' +
          (bond.available ? 'Vertraut dir' : species[bond.type].pace ? 'Schon im Stall' : 'Stall voll') +
          ' · ' +
          seconds +
          ' s',
      )
      for (const b of animal.querySelectorAll('button')) b.dataset.item = bond.token
      animal.querySelector('[data-op=adopt]').disabled = !bond.available
    }
    if (
      state?.me.id !== data.me.id ||
      state?.me.guild !== data.me.guild ||
      state?.me.guildRank !== data.me.guildRank
    ) {
      guildBook = null
      if (page === 'guilds') main.replaceChildren()
      guildPane = ''
      if (page === 'guilds') send({ op: 'guild', action: 'list' })
    }
    if (route?.hall && !data.homes.some((h) => h.id === route.hall && h.stone)) follow()
    if (route?.home && !data.homes.some((h) => h.id === route.home && h.owner === data.me.id)) follow()
    if (route?.boat) {
      const b = (data.boats || []).find((o) => o.id === route.boat && o.owner === data.me.id)
      if (!b) follow()
      else route.points = [{ x: b.x, z: b.z, m: 0 }]
    }
    const previousVenue = state?.me.room?.venue
    if ((page==='herbal' || (page==='map' && mapTab==='herbal')) && (state?.me.botanyRevision !== data.me.botanyRevision || herbOwner!==data.me.id))
      loadHerbs(data.me.id)
    if (page === 'deeds' && state?.me.deedRevision !== data.me.deedRevision)
      send({ op:'deeds' })
    if (state?.presence !== data.presence) board?.presence()
    const c=data.cup
    if(c?.id!==state?.cup?.id||c?.phase!==state?.cup?.phase){
      pick.mask=0
      if(c?.dice)sound.effect('dice')
      if(c?.phase==='seat')pick.stake=0
    }
    if (state?.guided !== data.guided) {
      signature = ''
      if (data.guided) {
        if (route?.inn != null) follow()
        $('#herald').hidden = true
      }
      // An NPC greeting during the tutorial carries no offer to show afterwards.
      if (page === 'quests') {
        dialog = null
        stories = false
        main.scrollTop = 0
      }
    }
    if (data.lobby?.id !== state?.lobby?.id) {
      guestDraft={}
      if(page==='arena' && data.lobby)main.scrollTop=0
    }
    if (data.duel?.id !== state?.duel?.id || data.me.id !== state?.me.id ||
        (page === 'arena' && !data.lobby && state?.lobby)) {
      if (page === 'arena') open('')
      league = null
    }
    state = data
    training.reset(data.me.id)
    if(resultsPending&&!state.duel&&!state.lobby){
      resultsPending=false
      if(page!=='arena')open('arena')
      if(league){league.tab='training';signature=''}
    }
    const drill=state.duel?.drill
    const target=!state.duel&&state.entities.some(q=>q.type==='dummy'&&dist(q,state.me)<4)
    practiceHud.hidden=page!==''||(!drill&&!target)
    if(!practiceHud.hidden){
      practiceHud.dataset.drill=drill?'running':'free'
      const goal=drill?.quest
      const summary=drill?(goal?drill.progress+'/'+drillGoals[goal][2]+' · ':'')+'⚔ '+drill.damage+'  ✚ '+drill.heal+' · '+drill.seconds+' s':'Kampfakademie'
      if(practiceHud.textContent!==summary)practiceHud.textContent=summary
    }
    if(state.me && state.rules?.spellBalance)state.me.spellBalance=state.rules.spellBalance
    const ask=leaguePrompt(state.league,state.now)
    if(ask!==lastPrompt){
      lastPrompt=ask
      leagueHud.hidden=!ask || page==='arena'
      if(page==='arena') signature=''
      leagueHud.innerHTML=ask
    }
    const action=$('#cup-action')
    action.hidden=!c
    if(c)setText(action,cupPrompt(c,state.now))
    const time=$('#cup-clock')
    if(c?.until&&time)setText(time,Math.max(0,Math.ceil((c.until-state.now)/1000))+' s')
    const p = state.me
    if (p.room?.venue && (p.room.venue !== previousVenue || page === 'home')) open('venue', p.room.venue)
    if (page === 'venue' && !p.room?.venue) open('')
    const banner = $('#journey-label')
    const caption = state.duel ? '' : journeyLabel(p, state.now, state.party)
    banner.hidden = !caption
    if (caption) setText(banner.querySelector('span'), caption)
    banner.querySelector('[data-op=endRoute]').hidden = !!p.trip
    document.body.classList.toggle('passenger', !!p.trip)
    showBadges(boons, state.effects, state.now)
    const unavailable = !!(p.room || p.death || p.jail || p.trip || state.duel)
    companion.hidden = !p.pets.length || unavailable
    if (!companion.hidden) {
      const action = p.stabled ? 'Begleiter rufen' : 'Begleiter einstallen'
      companion.dataset.op = p.stabled ? 'pet' : 'stable'
      companion.disabled = data.cool > 0
      companion.title = t(action)
      companion.setAttribute('aria-label', t(action))
      setText(companion.lastChild, p.stabled ? 'Rufen' : 'Einstallen')
    }
    saddle.hidden = !firstSteed(p) || unavailable || !!depthAt(p)
    if (!saddle.hidden) {
      const down = !!p.mount
      const caption = state.saddle
        ? down
          ? 'Steige ab …'
          : 'Steige auf …'
        : down
          ? 'Absteigen'
          : 'Aufsteigen'
      setText(saddle.lastChild, caption)
      saddle.title = caption + ' · ' + label[p.mount || p.favorite || firstSteed(p)] + (defaultHint(p,'V') ? ' · '+defaultHint(p,'V') : '')
      saddle.classList.toggle('mounted', down)
      saddle.disabled = !!state.saddle || data.cool > 0
      if (state.saddle)
        saddle.style.setProperty(
          '--seat',
          Math.round(100 * (1 - (state.saddle.until - state.now) / saddleTime)) + '%',
        )
      else saddle.style.removeProperty('--seat')
    }
    const previous = survey
    survey = readSurvey(p, data.survey, data.testing)
    const peril = $('#peril')
    const sheet = iceAt(p, state.ice)
    const icy = sheet && swimming(p)
    const darkWarning = !state.duel && !safe(p) && inDarkness(p, state.now, state.fires)
    peril.hidden = !!state.duel?.outcome || !state.combat && !(state.duel && !state.duel.preview) && !icy && !darkWarning
    $('#area').classList.toggle('danger-now', !!state.combat || !!icy || darkWarning)
    peril.classList.toggle('frozen', !!icy && !state.combat)
    const trialState = state.duel?.training
    const combatLabel = state.duel?.preview ? '' : state.duel
      ? state.duel.start > state.now
        ? (state.duel.court != null ? t('Waffe wählen') + ' · ' : '') +
          t('Duell beginnt in') + ' ' + Math.ceil((state.duel.start - state.now) / 1000) + ' s'
        : trialState
          ? (trialState.stage == null ? t('Freies Üben') :
            t('Kernaktionen') + ' ' + trialState.used + '/' + (trialState.stage+1)) +
            ' · ' + Math.max(0,Math.ceil((state.duel.end-state.now)/1000)) + ' s'
          : (state.duel.living ? (state.duel.watching?t('Du beobachtest')+' '+state.duel.watching:'⚔ '+state.duel.living.join(' : '))+' · ':'Übungsduell · ') + Math.ceil((state.duel.end - state.now) / 1000) + ' s'
      : state.combat
        ? '⚔ Im Kampf · ' + Math.ceil(state.combat / 1000) + ' s'
        : ''
    const frost = icy ? '❄ Eis · ' + Math.ceil((sheet.until - state.now) / 1000) + ' s' : ''
    const dim = darkWarning ? '☾ Dunkelheit · Fackel/Licht nutzen (−18 % Angriff & schwächere Abwehr)' : ''
    setText(peril, [combatLabel, frost, dim].filter(Boolean).join('  ·  '))
    setText($('#name'), p.name)
    const karma = $('#karma')
    setText(karma, '⚖ ' + karmaText(p.karma))
    karma.classList.toggle('outlaw', p.karma < 0)
    karma.setAttribute('aria-label', 'Karma ' + p.karma)
    $('#profile').title = [p.name, p.honor, 'Charakter & Ausrüstung · F1'].filter(Boolean).join(' · ')
    renderQuestTracker()
    refreshBar(bar, p, icon, state.now, state, trial?.target())
    if (trial) for (let i = 0; i < bar.children.length; i++)
      comboBadge(bar.children[i], binding(p, i + 1), state, trial.target())
    rack.update(state)
    desk?.update(state)
    syncKeyHints(p)
    portrait($('#portrait .art'), p)
    strikepad(pad, state, icon)
    localSkills(data)
    $('#interior').hidden = !p.room
    const boss = $('#boss-event'),
      b = state.boss
    const cue = quakeCue(state, language())
    boss.hidden = !b || (state.guided && !cue && dist(b, p) > 40)
    if (cue && !boss.dataset.quake) $('#quest-column').scrollTop = 0
    if (cue) {
      boss.dataset.quake = cue.outside ? 'outside' : 'inside'
      boss.style.setProperty('--quake-left', cue.remaining)
    } else if (boss.dataset.quake) {
      delete boss.dataset.quake
      boss.style.removeProperty('--quake-left')
    }
    if (b) {
      boss.classList.toggle('contested', b.pvp)
      setText(boss.querySelector('small'), b.pvp ? 'Weltboss · PvP' : 'Weltboss · PvE')
      setText(boss.querySelector('strong'), b.title)
      setText(boss.querySelector('time'), Math.ceil((b.until - state.now) / 60000) + ' min')
      boss.classList.toggle('recovering', !!b.recovering && !cue)
      setText($('#boss-progress'), cue?.text || b.hp + '/' + b.max)
      setText($('#boss-route'), cue ? '' : p.room || depthAt(p) ? 'An der Oberfläche' : direction(p, b, false))
      boss.title = b.title + ' · ' + b.x + ' / ' + b.z + ' · ' + t(b.pvp ? 'PvP aktiv' : 'Bossrevier ohne PvP')
    }
    ;['hp', 'mp', 'sp'].forEach((k, i) => {
      const b = $('#plate').children[i + 1],
        n = Math.ceil(p[k]),
        max = maxima(p)[k]
      b.firstElementChild.style.width = (n / max) * 100 + '%'
      setText(b.lastElementChild, n + ' / ' + max)
    })
    const aim = data.artActions?.find(a => a.from === p.id && preparing(a, data.now))
    windup.hidden = !aim
    if (aim) {
      setText(windup, t((aim.spell ? spells : arts)[aim.id].name) + ' · ' + (Math.ceil((castEnd(aim) - data.now) / 100) / 10).toFixed(1) + ' s')
      windup.style.setProperty('--cast', 100 * (data.now - aim.at) / (castEnd(aim) - aim.at) + '%')
    }
    bar.classList.toggle('cooling', data.cool > 110)
    bar.style.setProperty('--remaining', Math.min(1, data.cool / 850))
    const loc =
        depthAt(p)?.hall ||
        (town(p) ? (town(p).quarter || town(p).role) + ' · ' + town(p).name : zone(p)),
      threat = frontier[danger(p)]
    const meters = Math.round(altitude(p))
    setText(
      $('.location strong'),
      trialState ? t(masteryPaths[trialState.path][0]) : state.duel?.court!=null ? rooms[state.duel.court].name : loc + (meters ? ' · ' + meters + ' m' : '') + (p.climbing ? ' · Klettern' : ''),
    )
    const inTown = !p.room && !p.trip && town(p)
    const passage = inTown && safePassage(p, state.now)
    const wanted =
      inTown &&
      p.karma < 0 &&
      !(passage || p.disguiseUntil > state.now || p.invisibleUntil > state.now || p.cloakUntil > state.now)
    const truce = state.rules.pvp && state.bossTruce && !safe(p)
    const remaining = truce && state.truceUntil ? Math.max(0, Math.ceil((state.truceUntil - state.now) / 1000)) : 0
    const areaKey = String(trialState?.path) + trialState?.stage + state.duel?.side + String(!!truce) + remaining + loc + threat + state.rules.pvp + safe(p) + !!wanted + passage
    if (areaKey !== zoneName) {
      zoneName = areaKey
      $('#safe').className = truce || (safe(p) && !wanted) ? '' : 'danger'
      $('#safe').innerHTML = trialState ? (trialState.stage==null ? t('Übungsduell') : t('Meisterprüfung')+' '+(trialState.stage+1)+'/3') : state.duel?.practice ? t(state.duel.drill?'Training':'Übungsduell') : state.duel?.preview ? t('Besichtigung') : p.leagueFighter ? t('Arena der Krone')+' · '+t(state.duel.side) : truce
        ? icon('safe') + t('Bossrevier ohne PvP') + (remaining ? ' · ' + remaining + ' s' : '')
        : safe(p)
        ? icon('safe') + (passage || (wanted ? 'PvP-Schutz · Wachen meiden' : 'Schutzzone'))
        : icon('bad') +
          (depthAt(p) ? depthAt(p).threat + ' · ' : threat + ' · ') +
          (state.rules.pvp ? 'PvP' : 'PvE')
    }
    if (
      page === 'market' &&
      (shop
        ? !state.homes.some((h) => h.id === shop && dist(h, p) < 6)
        : !markets.some((o) => dist(o, p) < 5.5))
    )
      open('')
    const status = lawStatus(p, state.now, !passage)
    setText(
      $('#climate'),
      trialState ? (trialState.stage==null ? '' : t(['Übungspuppe','Bewegliches Ziel','Übungsduell'][trialState.stage])) :
      state.duel?.drill ? t(state.duel.drill.quest?drillGoals[state.duel.drill.quest][0]:drillNames[state.duel.drill.type]) : state.duel?.practice ? t('Übungsduell') : state.duel?.preview ? '/tp arena aus' : p.leagueFighter ? '♛ '+p.leagueSize+' vs '+p.leagueSize : (p.room
        ? 'Innenraum'
        : state.weather === 'cave'
          ? floorStatus(p, depthAt(p))
          : state.climate ? describeWeather(state.climate) + (state.windHint ? ' · '+t(state.windHint>0?'Rückenwind · schwerer zu entdecken':'Gegenwind · leichter zu entdecken') : '') : localWeather(p, state.weather, weatherNames)) +
        (p.room || depthAt(p)
          ? ''
          : darkness(state.now) === 1
            ? ' · Nacht'
            : darkness(state.now) > 0
              ? ' · Dämmerung'
              : '') +
        (p.mount ? ' · ' + label[p.mount] : '') +
        Object.keys(elixirs)
          .filter((k) => p[k] > state.now)
          .map((k) => ' · ' + names[k] + ' ' + Math.ceil((p[k] - state.now) / 1000) + ' s')
          .join('') +
        (burning(p, state.now) ? ' · Fackel ' + duration(p, state.now) : '') +
        (!p.trip && !leap(p, state.now) && swimming(p, state.ice)
          ? ' · Schwimmen ' + decimal(skillValue(p, 'swim')) + (p.sp <= 0 ? ' · Erschöpft' : '')
          : '') +
        (p.brace > state.now ? ' · Parade' : '') +
        (p.hidden > state.now ? ' · Verborgen' : '') +
        (status ? ' · ' + status : '') +
        (p.slow > state.now ? ' · Verlangsamt' : ''),
    )
    render()
    renderStart(state, page)
    if (survey !== previous || performance.now() - lastMap > 130) {
      lastMap = performance.now()
      updateEvent(state)
      if ($('#embers') && p.fire)
        setText($('#embers'), Math.max(0, Math.ceil((p.fire.until - state.now) / 1000)) + ' s')
      if ($('#fuel'))
        setText($('#fuel'), p.torchLeft || burning(p, state.now) ? duration(p, state.now) : '')
      map($('#mini'), state, false, survey)
      if (page === 'team' || page === 'map') updateLinks(main, state)
      if (page === 'map') {
        const big = $('#big')
        clampMapView(depthAt(p))
        big.view = mapView
        map(big, state, true, survey)
        for (const el of main.querySelectorAll('[data-home-dist]')) {
          const h = state.homes.find((o) => o.id === el.dataset.homeDist)
          if (h) setText(el, depthAt(p) ? 'Über den Ausgang zur Oberfläche' : direction(p, h))
        }
        for (const el of main.querySelectorAll('[data-boat-dist]')) {
          const b = (state.boats || []).find((o) => o.id === el.dataset.boatDist)
          if (b) setText(el, depthAt(p) ? 'Über den Ausgang zur Oberfläche' : direction(p, b))
        }
        if ($('#boss-target') && state.boss)
          setText($('#boss-target'), depthAt(p) ? 'An der Oberfläche' : direction(p, state.boss))
        setText(
          $('#survey'),
          p.room
            ? 'Innenraum'
            : state.testing
              ? 'Test · Ohne Nebel'
              : survey
                ? survey.percent + ' % erkundet'
                : 'Karte wird geladen …',
        )
        for (const d of depths)
          if ($('#gate' + d.x)) setText($('#gate' + d.x), direction(p, d.gate, false))
        const point = $('#big').cursor
        const heightAt = (o) => !p.room && !depthAt(p) && survey?.known(o.x, o.z)
          ? ' · ' + Math.round(altitude(o)) + ' m' : ''
        setText(
          $('#coords'),
          'Standort · ' +
            Math.round(p.x) +
            ' / ' +
            Math.round(p.z) +
            heightAt(p) +
            (point ? '　 Ziel · ' + point.join(' / ') + heightAt({x:point[0],z:point[1]}) : ''),
        )
      }
      const hourNow = hour(state.now)
      const date =
        String(Math.floor(hourNow)).padStart(2, '0') +
        ':' +
        String(Math.floor((hourNow % 1) * 60)).padStart(2, '0')
      if ($('#clock').textContent !== date) $('#clock').innerHTML = icon('sun') + date
    }
  }
  return {
    masteryAdvice(result){
      if(page!=='mastery'||!specialization.receive(state,result))return
      signature=''
      render()
    },
    runeResult(data) {
      if (page !== 'runeForge' || !forge.result(data)) return
      signature = ''
      render()
      main.scrollTop = 0
    },
    fused({result, inputs}) {
      if (page === 'runeForge') fusion(result, inputs, sound)
    },
    drillResult(d){
      if(d.reason==='Zurückgesetzt')return
      training.result(d)
      resultsPending=true
    },
    open, book, setTrial(value) {
      if (!value && page === 'magic') open('')
      trial = value
    },
    folio(value){
      if(page!=='voyage')return
      reading.close()
      folio=value
      signature=''
      main.scrollTop=0
      render()
    },
    chooseSlot,
    changeMode,
    fieldKey(key) {
      const row = fieldChoice(state,key,true)
      if (!row || row.disabled)
        return notice(t(fieldKeys[key][1]) + ' · ' + (row?.wood < 2 ? t('Holz') + ' ' + row.wood + '/2' : t(row?.issue || 'Hier nicht verfügbar.')))
      localSkills.execute(row)
    },
    openScroll(key) {
      if (Object.hasOwn(spells, key)) book('magic', key)
    },
    resetGuildChat,
    restoreCommands: messaging.restoreCommands,
    closeChat: messaging.close,
    commandRoster: messaging.commandRoster,
    forgetRoster: messaging.forgetRoster,
    transcript: messaging.transcript,
    voiceRoute: () => messaging.voiceRoute()+':'+(state?.me.room?.venue || '')+':'+(inBand()?band.revision:''),
    inBand,
    bandVoiceInput,
    bandResult(data) {
      if (inBand()) band.result(data,state)
    },
    guildUpdate(m) {
      if (m.guildChat) {
        if (!state?.me.guild || m.guild !== state.me.guild) return
        log(m.name + ' · ' + m.guildChat, 'guild', m)
        return
      }
      if (page !== 'guilds') return
      if (m.guildSuggestions) return showGuildMatches?.(m.guildSuggestions)
      if (m.guildChanged === 'orders' && guildPane !== 'orders') return
      if (m.guildChanged) return send({ op: 'guild', action: 'list' })
      guildBook = m.guildBook
      render()
    },
    tradeUpdate(m) {
      if (Object.hasOwn(m, 'tradeInvite')) {
        tradeInvite = m.tradeInvite
        renderTradeInvite()
        if (tradeInvite) notice('Handelsanfrage von ' + tradeInvite.name + '.', 'gold')
      }
      if (Object.hasOwn(m, 'tradeState')) {
        activeTrade = m.tradeState
        if (activeTrade) {
          if (page !== 'trade') open('trade')
          else {
            signature = ''
            render()
          }
        } else if (page === 'trade') {
          open('')
        }
      }
    },
    whisperUpdate(m) {
      const prefix = m.dir === 'out' ? (language()==='en'?'To ':'An ') + m.to : (language()==='en'?'Whisper from ':'Flüstern von ') + m.from
      log(prefix + ' · ' + m.whisper, 'whisper',m)
    },
    recap(m) {
      if(page!=='recap'||m.owner!==state?.me.id) return
      recapBook=m
      signature=''
      render()
    },
    battle(m) {
      if(page!=='battle'||m.owner!==state?.me.id) return
      battleBook=m
      signature=''
      render()
    },
    contacts(m) {
      if(page!=='contacts') return
      if(m.contactChanged) return send({op:'contacts',action:'read'})
      if(m.owner!==state?.me.id) return
      contactsBook=m
      signature=''
      render()
    },
    kits(m) {
      if(m.owner!==state?.me.id) return
      if(m.done){
        const update=m.done==='save'?rememberKeys:restoreKeys
        const ok=update(state.me,m.slot,m.kits[m.slot].revision)
        m.notice=m.done==='save'?'Vorlage gespeichert.':'Vorlage angelegt.'
        if(!ok) m.notice+=' Tastenkürzel auf diesem Gerät unverändert.'
      }
      if(page!=='kits') return
      kitBook=m
      signature=''
      render()
    },
    herbs(m) {
      if (m.owner!==state?.me.id || m.owner!==herbOwner) return
      herbData = m.herbBook
      if (page==='herbal' || (page==='map' && mapTab==='herbal')) {
        signature = ''
        render()
      }
    },
    deeds(m) {
      if (page !== 'deeds' || m.owner !== state?.me.id) return
      personalDeeds = m
      render()
    },
    leagueBoard(d){
      if(page==='arena'&&league&&league.n===d.n){
        league.data=d
        render()
      }
    },
    leaders(message) {
      board?.receive(message)
    },
    reply: (m) => reply?.(m),
    conversation,
    showBook,
    update,
    chat,
    whisper,
    get planning() {
      if(page!=='home' || tab==='animals') return false
      return tab==='boats'?'boat':'home'
    },
    get page() {
      return page
    },
  }
}
function map(c, s, full, survey) {
  const view = full && c.view ? c.view : null
  const zoom = view ? Math.max(1, view.zoom || 1) : 1
  const detail = full && (c.detail || zoom >= 2.2)
  const g = c.getContext('2d'),
    w = c.width,
    h = w / 2,
    depth = depthAt(s.me),
    baseSpan = depth ? dungeonSize : SIZE * 2 + 30,
    span = full ? (c.detail && !view ? 132 : baseSpan / zoom) : s.duel?.court != null ? 106 : 53,
    k = w / span,
    p = s.me
  const cx = full ? (view ? view.cx : c.detail ? p.x : (depth?.x ?? ORIGIN)) : p.x,
    cz = full ? (view ? view.cz : c.detail ? p.z : depth ? 0 : ORIGIN) : p.z
  const tilted = !depth && !p.room && (view?.mode === '3d' || view?.blend != null)
  if (!tilted && c.land) c.land = null
  const cam = tilted && mapCamera(view.mode === '3d' ? view : {...view,mode:'3d'}, w, survey)
  const X = cam ? cam.X : (x) => h + k * (x - cx),
    Z = cam ? cam.Z : (z) => h + k * (z - cz)
  const shaded = !depth && (!full || view?.mode === 'relief')
  const record = full ? beginDetails(c,X,Z,!!(depth||p.room),(u,v)=>{
    if (p.room) return
    const [x,z] = cam ? cam.world(u,v,c.land?.pick?.(u,v)||0) : [cx+(u-h)/k,cz+(v-h)/k]
    if (!survey?.known(x,z)) return
    return { point:{x,z}, kind:depth?'room':'terrain', title:depth?.name||zone({x,z}),indoor:!!depth }
  }) : null
  function disk(x, z, r, color, outline = false, kind, o, title) {
    if (!survey?.known(x, z)) return
    if (record && kind) record(o||{x,z},kind,title,r)
    g.beginPath()
    g.arc(X(x, z), Z(z, x), r, 0, Math.PI * 2)
    g.fillStyle = color
    g.fill()
    if (outline) {
      g.strokeStyle = '#242628'
      g.lineWidth = 3
      g.stroke()
    }
  }
  const current = chapterFor(p)
  const target = s.guided || s.duel || route?.home || route?.boat || route?.mate
    ? null
    : route?.inn != null ? innDestination(p) : s.voyage&&!s.voyage.ending?s.voyage.point:objective(p, s.entities).point
  c.homePin = undefined
  function marker(x, z, size) {
    g.save()
    g.translate(x, z)
    g.rotate(Math.PI / 4)
    g.fillStyle = '#ffcf54'
    g.strokeStyle = '#4b2b15'
    g.lineWidth = 3
    g.fillRect(-size, -size, size * 2, size * 2)
    g.strokeRect(-size, -size, size * 2, size * 2)
    g.restore()
  }
  function scoutMarks(px, pz) {
    // The server filters each scout's contacts by range, visibility and allegiance.
    if (full || !s.scout?.length || !(p.scoutUntil > s.now)) return
    g.save()
    g.lineCap = 'round'
    for (const contact of s.scout) {
      const x = px(contact.x), z = pz(contact.z)
      g.beginPath()
      if (contact.trap) {
        g.moveTo(x - 7, z - 7)
        g.lineTo(x + 7, z + 7)
        g.moveTo(x + 7, z - 7)
        g.lineTo(x - 7, z + 7)
      } else {
        g.arc(x, z, 9, 0, Math.PI * 2)
        g.fillStyle = '#d32440'
        g.fill()
      }
      g.strokeStyle = '#231425'
      g.lineWidth = contact.trap ? 9 : 7
      g.stroke()
      g.strokeStyle = contact.trap ? '#ffb929' : '#fff3d4'
      g.lineWidth = contact.trap ? 5 : 3
      g.stroke()
    }
    g.restore()
  }
  function recordParty(){
    if (record) for (const q of c.partyPins||[]) {
      const mate=s.party?.members.find(m=>m.id===q.id)
      if (mate?.position) record(mate.position,'team',mate.name,q.r,q.x,q.y,{type:'mate',id:q.id})
    }
  }
  if (p.room) {
    const room = p.room,
      plan = floorPlan(room),
      scale = w / (2 * plan.w + 3)
    const px = (x) => h + (x - room.x) * scale,
      pz = (z) => h + z * scale
    g.fillStyle = '#191924'
    g.fillRect(0, 0, w, w)
    g.fillStyle = room.royal ? '#41485f' : '#835842'
    g.fillRect(px(room.x - plan.w), pz(-plan.d), 2 * plan.w * scale, 2 * plan.d * scale)
    for (const o of [...layout(room), ...s.entities, p]) {
      record?.(o,o===p?'self':o.type||'seat',o===p?'Dein Standort':undefined,Math.max(9,(o.w||0.4)*scale/2),px(o.x),pz(o.z))
      if (room.kind === 'inn' && o.w) {
        g.fillStyle = o.type === 'roundtable' ? '#523121' : '#382422'
        if (o.type === 'roundtable') {
          g.beginPath()
          g.arc(px(o.x), pz(o.z), o.w * scale, 0, Math.PI * 2)
          g.fill()
        } else g.fillRect(px(o.x - o.w), pz(o.z - o.d), o.w * 2 * scale, o.d * 2 * scale)
        continue
      }
      g.fillStyle =
        o === p
          ? '#fff'
          : o.type === 'exit'
            ? '#5affca'
            : o.type === 'npc' || o.type === 'patron'
              ? '#ffd15e'
              : o.type === 'player'
                ? redPlayer(s, o)
                  ? '#ff3030'
                  : '#96caff'
                : '#bd9461'
      g.beginPath()
      g.arc(px(o.x), pz(o.z), (o.type === 'stool' ? 0.24 : 0.395) * scale, 0, Math.PI * 2)
      g.fill()
    }
    if (target) {
      marker(px(target.x), pz(target.z), 9)
      record?.(target,'goal',null,10,px(target.x),pz(target.z))
    }
    scoutMarks(px, pz)
    paintParty(c, s, px, pz, full, route?.mate)
    recordParty()
    return
  }
  if (depth) {
    g.fillStyle =
      depth.theme === 'cavern' ? '#0b1914' : depth.theme === 'astral' ? '#130b24' : '#10121f'
    g.fillRect(0, 0, w, w)
    const roomCol =
      depth.theme === 'cavern'
        ? '#3f5d4e'
        : depth.theme === 'astral'
          ? '#403166'
          : depth.ice
            ? '#4d6073'
            : '#585468'
    for (const [x, z, r, t] of depth.rooms) {
      g.fillStyle = z === 24 ? '#44767b' : roomCol
      g.fillRect(X(depth.x + x - r), Z(z - t), 2 * k * r, 2 * k * t)
    }
    for (const o of localObjects(depth, dungeonSize / 2)) {
      if (o.type === 'cellGate') disk(o.x, o.z, full ? 7 : 4, s.spent.includes(o.id) ? '#71ffbc' : '#f0a35f', true, o.type,o)
      if (!s.guided && o.type === 'rescueOrder' && !p.rescues?.[depth.x]) disk(o.x, o.z, full ? 10 : 6, '#fff3aa', true, o.type,o)
      if (o.type === 'cache' && !s.spent.includes(o.id)) disk(o.x, o.z, full ? 11 : 6, '#ffcb65', true, o.type,o)
      if (o.type === 'shrine') disk(o.x, o.z, full ? 10 : 6, '#6bffdc', true, o.type,o)
      if (o.type === 'inscription') disk(o.x, o.z, full ? 9 : 5, '#ffe58f', true, o.type,o)
    }
    disk(depth.x, 27, full ? 15 : 9, '#65ffe7', true, 'exit')
    depth.seals.forEach(([x, z], i) =>
      disk(depth.x + x, z, full ? 11 : 7, activated(p, depth.x, i) ? '#71ffbc' : '#ff9b53', true, 'seal',null,typeof depth.seals[i][2]==='string'?depth.seals[i][2]:'Siegel'),
    )
    if (depth.stair) disk(depth.x + depth.stair[0], depth.stair[1], full ? 15 : 9, '#b68dff', true, 'stair')
  } else if (tilted) {
    landscape3D(c, g, cam, view, survey)
  } else if (full && !shaded && !detail && zoom === 1 && cx === ORIGIN && cz === ORIGIN && c.background)
    g.drawImage(c.background, 0, 0)
  else {
    const done = surface(g, X, Z, k)
    if (shaded) reliefLayer(g, X, Z, k, !full, view?.lines)
    streams(g, X, Z, k)
    if (!full)
      for (const o of localObjects(p, 32)) {
        if (o.type === 'well') disk(o.x, o.z, 1.14 * k, '#7bfff6', true)
        if (o.type === 'stall') disk(o.x, o.z, 1.35 * k, '#ffd57b', true)
        if (o.type === 'ruin') disk(o.x, o.z, 1.2 * k, '#e44536', true)
      }
    if (full) {
      g.strokeStyle = '#ffe89dcc'
      g.lineWidth = 2.8
      for (const t of zones) {
        g.beginPath()
        g.arc(X(t.x, t.z), Z(t.z, t.x), t.r * k, 0, Math.PI * 2)
        g.stroke()
      }
    }

    if (full && done && !shaded && !detail && zoom === 1 && cx === ORIGIN && cz === ORIGIN) {
      c.background = document.createElement('canvas')
      c.background.width = c.background.height = w
      c.background.getContext('2d').drawImage(c, 0, 0)
    }
  }
  if (!depth) {
    paintRoute(g, X, Z, k, record)
    for (const f of farms) disk(f.x, f.z, full ? 8 : 6, '#edb746', true, 'farm',f)
    for (const o of venues) {
      const port = o.kind === 'port',
        station = port || o.kind === 'post'
      if (!station && full && !detail) continue
      disk(o.x, o.z, station ? 7 : 4, port ? '#5ef2f9' : station ? '#ffbf57' : '#fff4cd', true, 'venue',o)
    }
    for (const o of sights)
      disk(o.x, o.z, 6, p.discoveries?.includes(o.title) ? '#8fffca' : '#ceb1ff', true, 'relic',o)
    if (!full || detail) for (const o of signs) disk(o.x, o.z, 5, '#c79c64', true, 'sign',o)
  }
  if (!depth) for (const d of depths) disk(d.gate.x, d.gate.z, full ? 9 : 10, '#b27bff', true, 'portal',null,d.name)
  if (!depth)
    for (const o of [castle, ...tailors])
      disk(o.x, o.z, full ? 10 : 7, o === castle ? '#ffd95e' : '#f599e3', true, o.type,o)
  for (const o of s.homes) disk(o.x, o.z, 11, '#4ef7ce', true, 'house',o)
  for (const o of s.loot) disk(o.x, o.z, 7, 'white', true, 'loot',o)
  for (const o of s.entities)
    if (o.id !== p.id && o.type !== 'npc' && !o.pet)
      disk(
        o.x,
        o.z,
        full ? (depth ? 10 : o.type === 'player' ? 5 : 2.6) : o.type === 'player' ? 8 : 6,
        ['cow', 'pig', 'farmer'].includes(o.type) && !o.hostile
          ? '#dbc58d'
          : o.type === 'guard'
            ? '#ffda67'
            : species[o.type]?.dmg === 0
              ? '#ffba46'
              : o.type === 'player'
                ? redPlayer(s, o)
                  ? '#ff2929'
                  : '#4ed5fa'
                : o.elite === 'boss' ? '#b9edff' : '#ff5646',
        !full, 'entity', o,
      )
  if (!s.guided && !depth && s.boss && survey?.known(s.boss.x, s.boss.z)) {
    disk(s.boss.x, s.boss.z, full ? 13 : 10, '#b9edff', true, 'boss',s.boss)
    g.save()
    g.fillStyle = '#122a41'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = (full ? 19 : 15) + 'px serif'
    g.fillText('♛', X(s.boss.x, s.boss.z), Z(s.boss.z, s.boss.x))
    g.restore()
  }
  if (full && !depth) {
    g.textAlign = 'center'
    g.lineJoin = 'round'
    const taken = [{u:X(p.x,p.z), v:Z(p.z,p.x), r:36}]
    for (const o of settlements) if (survey?.known(o.x,o.z)){
      taken.push({u:X(o.x,o.z),v:Z(o.z,o.x)-26,r:100})
      taken.push({u:X(o.x,o.z),v:Z(o.z,o.x),r:26})
    }
    function title(x, z, text, font, color, shift = 0, priority = false, obj, kind='area') {
      if (!survey?.known(x, z)) return
      g.font = font
      const u = X(x,z), v = Z(z,x) + shift
      if (u < -120 || u > w + 120 || v < 0 || v > w) return
      const label = t(text), r = g.measureText(label).width / 2 + 5
      if (!priority && taken.some(a => Math.abs(a.u-u)<a.r+r && Math.abs(a.v-v)<21)) return
      taken.push({u,v,r})
      record(obj||{x,z},kind,obj?.name||text,13,u,v,kind==='town'?{type:'town',id:obj.name}:undefined,r)
      g.strokeStyle = '#191e1fd6'
      g.lineWidth = 5
      g.strokeText(label, u, v)
      g.fillStyle = color
      g.fillText(label, u, v)
    }
    if (detail) for (const spring of springs) {
      const {x,z} = spring.point(spring.fall)
      disk(x,z,6,'#82f5ff',true, 'fall')
      title(x,z,'Wasserfall','bold 17px Inter','#adf6ff',-12,false,undefined,'fall')
    }
    for (const o of venues)
      if (zoom >= 4.5 || (o.kind === 'port' && o.station !== 0))
        title(o.x, o.z, o.title, 'bold 18px Inter', o.kind === 'port' ? '#9cf6ff' : '#ffe6ad', -14,false,o,'venue')
    if (zoom >= 5) {
      for (const s of plazas)
        title(s.x, s.kind === 'market' ? s.z + 34 / k : s.z, s.kind === 'council' ? 'Rathausplatz' : 'Marktplatz', 'bold 16px Georgia,serif', '#ffdf91')
      title(park.x, park.z, 'Schlosspark', 'bold 16px Georgia,serif', '#deffca')
    }
    if (zoom >= 4.5)
      for (const o of [castle, ...tailors]) title(o.x, o.z - 4, o.title, 'bold 17px Inter', '#ffdfa0',0,false,o,o.type)
    for (const [x, z, name] of [...ruins, [-2, -48, 'Kronenruine']]) {
      disk(x, z, 6, '#ed9162', true, 'ruin',null,name)
      title(x, z - 10, name, 'bold 18px Inter', '#ffebbd',0,false,{x,z},'ruin')
    }
    for (const [x, z, name] of [
      [-525, -194, 'Nachtspiegel'],
      [-493, 122, 'Schilfmeer'],
      [-185, -475, 'Glasfjord'],
      [110, -500, 'Silberauge'],
      [-126, 65, 'Spiegelsee'],
      [130, -98, 'Drachensee'],
      [-267, 62, 'Irrlichtermoor'],
      [240, 307, 'Saphirküste'],
      [-89, 167, 'Honigauen'],
      [-645, -110, 'Westkamm'],
      [-190, -645, 'Nordmauer'],
    ]) {
      title(x, z, name, 'italic 18px Georgia,serif', '#fff7db')
    }
    for (const [name, ...knots] of ridges) {
      const mid = knots[Math.floor(knots.length / 2)]
      title(mid[0], mid[1], name, 'italic 16px Georgia,serif', '#dce7f2')
    }
    for (const w of woods) {
      title(w.x, w.z, w.name, 'italic 15px Georgia,serif', '#b8efb6')
    }
    if (detail) {
      for (const m of meadows) title(m.x, m.z, m.name, 'italic 14px Georgia,serif', '#ffeaa8')
      for (const camp of camps) title(camp.x, camp.z - 4, camp.name, 'bold 19px Title,serif', '#ffd499',0,false,camp,'camp')
      for (const b of bastions)
        title(b.x, b.z - 5, b.name + ' · ' + b.kind, 'bold 18px Title,serif', '#e3c0ff',0,false,b,'camp')
    }
    const visitedTowns = p.visitedTowns || ['Lichtfurt']
    const canRuneHere = !!town(p) && (p.bag.rune || 0) > 0 && remaining(p, 'travel', s.now) <= 0
    for (const t of settlements) {
      const visited = visitedTowns.includes(t.name)
      const known = survey?.known(t.x, t.z)
      if (!known && !visited) continue
      const x = X(t.x, t.z),
        y = Z(t.z, t.x)
      record(t,'town',t.name,22,x,y,{type:'town',id:t.name})
      if (visited) {
        g.save()
        g.beginPath()
        g.arc(x, y, canRuneHere && town(p)?.name !== t.name ? 19 : 16, 0, Math.PI * 2)
        g.strokeStyle = canRuneHere && town(p)?.name !== t.name ? '#7fffe0cc' : '#ffe2a088'
        g.lineWidth = canRuneHere && town(p)?.name !== t.name ? 3 : 2
        g.stroke()
        g.restore()
      }
      g.fillStyle = '#332426'
      g.strokeStyle = visited ? '#ffe2a0' : '#9ca5b0'
      g.lineWidth = 2.8
      g.beginPath()
      for (const [dx, dz] of [
        [-11, 9],
        [-11, -8],
        [-6, -8],
        [-6, -3],
        [-2, -3],
        [-2, -10],
        [2, -10],
        [2, -3],
        [6, -3],
        [6, -8],
        [11, -8],
        [11, 9],
      ])
        g.lineTo(x + dx, y + dz)
      g.closePath()
      g.fill()
      g.stroke()
      title(
        t.x,
        t.z,
        (visited ? '' : '🔒 ') + t.name +
          (view?.mode !== 'flat' && detail ? ' · ' + Math.round(altitude(t)) + ' m' : ''),
        'bold 24px Title,serif',
        visited ? '#ffebaa' : '#cfd7e0', -26, true,t,'town',
      )
    }
  }
  if (!depth) {
    for (const camp of camps)
      if (survey?.known(camp.x, camp.z)) {
        disk(camp.x, camp.z, 10, '#ed774c', true, 'camp',camp)
      }
    for (const b of bastions)
      if (survey?.known(b.x, b.z)) {
        disk(b.x, b.z, 11, '#' + b.color.toString(16).padStart(6, '0'), true, 'camp',b)
      }
  }
  if (!s.guided && !depth)
    for (const n of patrons) {
      const o = s.entities.find((o) => o.id === n.id) || n
      disk(o.x, o.z, full ? 8 : 11, '#ffd267', true, 'npc',o,n.name)
    }
  if (!depth) {
    for (const o of s.blazes) disk(o.x, o.z, full ? 10 : 6, '#ff912a', true, 'fire',o)
    for (const o of s.ice) disk(o.x, o.z, Math.max(4, k * o.r), '#b2f3ff88',false,'ice',o)
  }
  if (!s.guided && !depth && s.worldEvent) {
    const e = s.worldEvent,
      star = e.kind === 'stars' && !e.step
    const size = full && !star ? 18 : 13
    const points = full && !star ? e.points.filter((o,i)=>!i || o.task || o.fire || o.focus) : e.points
    g.save()
    for (const o of points) {
      if (!survey?.known(o.x, o.z)) continue
      disk(o.x, o.z, size, o.task ? '#126459' : star ? '#194570' : '#892d27', true, 'event',o,events[e.kind]?.title)
      g.strokeStyle = star ? '#81fffc' : '#ffb074'
      g.lineWidth = 4
      g.beginPath()
      g.arc(X(o.x, o.z), Z(o.z, o.x), size + 6 + 4 * Math.sin(s.now * 0.005), 0, Math.PI * 2)
      g.stroke()
      g.fillStyle = '#fff9ca'
      g.font = 'bold ' + size * 1.65 + 'px Inter'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText(o.task ? '◆' : star ? '✦' : o.fire ? '♨' : '!', X(o.x, o.z), Z(o.z, o.x) + 1)
    }
    g.restore()
  }
  if (survey) {
    if (!tilted) survey.paint(g, X, Z, k)
  }
  else {
    g.fillStyle = '#192837'
    g.fillRect(0, 0, w, w)
  }
  markOrders(g, s, X, Z, k, full, questPins(s),record)
  if (s.duel) {
    const c = s.duel.center
    record?.(c,'arena','Duell',c.r*k)
    g.save()
    g.beginPath()
    if(s.duel.court!=null&&s.duel.court!==4){
      for(const [i,[u,v]] of outline.entries()){
        const x=c.x+u,z=c.z+v
        if(!i) g.moveTo(X(x,z),Z(z,x))
        else g.lineTo(X(x,z),Z(z,x))
      }
      g.closePath()
      if(s.now<s.duel.start) for(const side of [-1,1]){
        const x=c.x+side*courtHalf
        g.moveTo(X(x,c.z-gateHalf),Z(c.z-gateHalf,x))
        g.lineTo(X(x,c.z+gateHalf),Z(c.z+gateHalf,x))
      }
      for(const o of rooms[s.duel.court].blocks){
        if(o.boundary) continue
        if(o.r){
          g.moveTo(X(o.x,o.z)+o.r*k,Z(o.z,o.x))
          g.arc(X(o.x,o.z),Z(o.z,o.x),o.r*k,0,Math.PI*2)
          continue
        }
        for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
          const x=o.x+i*o.hx,z=o.z+j*o.hz
          if(i===-1&&j===-1) g.moveTo(X(x,z),Z(z,x))
          else g.lineTo(X(x,z),Z(z,x))
        }
        g.closePath()
      }
    }else g.arc(X(c.x, c.z), Z(c.z, c.x), c.r * k, 0, Math.PI * 2)
    g.strokeStyle = '#ffde9a'
    g.lineWidth = 4
    g.stroke()
    for (const o of s.entities)
      if (o.type === 'player' && o.id !== p.id)
        disk(o.x, o.z, 9, redPlayer(s, o) ? '#fa5755' : '#58e4fd', true, 'entity',o)
    g.restore()
  }
  if (!depth) {
    const hall = s.homes.find((o) => o.stone)
    if (hall && (full || route?.hall === hall.id)) {
      const x = X(hall.x, hall.z),
        z = Z(hall.z, hall.x)
      const ratio = full ? 1 : Math.min(1, (h * 0.8) / Math.max(1, Math.hypot(x - h, z - h)))
      record?.(hall,'guild','Gildenhaus',22,x+(hall.owner===p.id?(x>h?-42:42):0),z)
      paintGuild(
        g,
        h + (x - h) * ratio + (full && hall.owner === p.id ? (x > h ? -42 : 42) : 0),
        h + (z - h) * ratio,
        hall.stone.crest,
        full,
      )
    }
  }
  if (target) {
    record?.(target,'goal',route?.name,15)
    const x = X(target.x, target.z),
      z = Z(target.z, target.x)
    if (route?.inn == null && current?.hunt) {
      g.save()
      g.beginPath()
      g.arc(x, z, current.hunt.r * k, 0, Math.PI * 2)
      g.strokeStyle = '#ffc457'
      g.lineWidth = 4
      g.setLineDash([12, 6])
      g.stroke()
      g.restore()
    }
    const ratio = full ? 1 : Math.min(1, (h * 0.83) / Math.max(1, Math.hypot(x - h, z - h)))
    marker(h + (x - h) * ratio, h + (z - h) * ratio, full ? 12 : 11)
  }
  let pin
  const ownHomes = s.homes.filter((o) => o.owner === p.id)
  if (full && !depth) c.homePins = []
  for (const home of ownHomes) {
    if (!depth || route?.home === home.id) {
      const goal = depth ? { x: depth.x, z: 27 } : home
      const painted = paintHome(
        g,
        { x: X(goal.x, goal.z), y: Z(goal.z, goal.x) },
        { x: X(p.x, p.z), y: Z(p.z, p.x) },
        full,
        route?.home === home.id,
        full ? 0 : parseFloat(c.parentElement.style.getPropertyValue('--yaw')) || 0,
      )
      if (painted) {
        pin ??= painted
        record?.(goal,'house','Mein Haus',32,painted.x,painted.y,{type:'home',id:home.id})
        if (full && !depth) c.homePins.push({ ...painted, homeId: home.id })
      }
    }
  }
  const ownBoats = (s.boats || []).filter((o) => o.own)
  if (full && !depth) c.boatPins = []
  for (const b of ownBoats) {
    if (!depth || route?.boat === b.id) {
      const goal = depth ? { x: depth.x, z: 27 } : b
      const painted = paintBoat(
        g,
        { x: X(goal.x, goal.z), y: Z(goal.z, goal.x) },
        { x: X(p.x, p.z), y: Z(p.z, p.x) },
        full,
        route?.boat === b.id,
        full ? 0 : parseFloat(c.parentElement.style.getPropertyValue('--yaw')) || 0,
        b.burning > s.now,
      )
      if (painted) {
        pin ??= painted
        record?.(goal,'boat','Mein Boot',32,painted.x,painted.y,{type:'boat',id:b.id})
        if (full && !depth) c.boatPins.push({ ...painted, boatId: b.id })
      }
    }
  }
  if (!depth && !p.room) {
    if (full) {
      paintHerbs(g,X,Z,k,c.patches)
      for (const a of c.patches||[]) record(a,'herb',null,Math.max(8,k*a.size*.71))
    }
    else if (s.herbClue?.area) {
      const area=s.herbClue.area, d=dist(p,area)
      if (d<=23) paintHerbs(g,X,Z,k,[area])
      else {
        // The small map shows only 26.5 m to each side. Point along its rim.
        const angle=Math.atan2(area.z-p.z,area.x-p.x)
        g.save()
        g.beginPath()
        g.arc(h,h,21*k,angle-0.24,angle+0.24)
        g.strokeStyle='#afffd6'
        g.lineWidth=5
        g.stroke()
        g.restore()
      }
    }
  }
  scoutMarks(X, Z)
  paintParty(c, s, X, Z, full, route?.mate, pin)
  recordParty()
  if (s.startPoint) record?.(s.startPoint,'start',null,17)
  record?.(p,'self','Dein Standort',26)
  paintStart(g, s.startPoint, X, Z, h, full)
  if (full) {
    g.save()
    g.translate(X(p.x, p.z), Z(p.z, p.x))
    g.beginPath()
    g.arc(0, 0, 29, 0, Math.PI * 2)
    g.lineWidth = 7
    g.strokeStyle = '#061425'
    g.stroke()
    g.fillStyle = '#061e32ce'
    g.fill()
    g.lineWidth = 4
    g.strokeStyle = '#5ffff8'
    g.stroke()
    g.rotate(cam ? Math.atan2(cam.sin * Math.cos(p.a) - cam.cos * Math.sin(p.a),
      cam.depth * (cam.cos * Math.cos(p.a) + cam.sin * Math.sin(p.a))) : -p.a)
    g.scale(1.2, 1.2)
    g.strokeStyle = '#112633'
    g.lineWidth = 5
    g.fillStyle = '#96fffc'
    g.beginPath()
    g.moveTo(0, 20)
    g.lineTo(13, -15)
    g.lineTo(0, -9)
    g.lineTo(-13, -15)
    g.closePath()
    g.stroke()
    g.fill()
    g.restore()
  }
  if (!full) {
    const f = g.createRadialGradient(h, h, h * 0.73, h, h, h)
    f.addColorStop(0, '#00000000')
    f.addColorStop(1, '#10111782')
    g.fillStyle = f
    g.fillRect(0, 0, w, w)
  }
}
