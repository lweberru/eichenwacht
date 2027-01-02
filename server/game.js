import { Bridges } from './bridges.js'
import { groupReach, prayerProtection } from '../client/arcana.js'
import { leagueLock } from '../client/arenaRooms.js'
import { pathGlow, awaken as learnMastery, chooseAgent, handleMastery, blocked as masteryBlocked } from './masteries.js'
import { mastery as attuned, sacrifice, actionPower } from '../client/masteries.js'
import { frostLance } from '../client/pvpMagic.js'
import { tuned } from '../client/spellBalance.js'
import { releaseMagic, spellFactor, afterMagic, absorbBlood, walking, lightHeal, spend, prime } from './masteryEffects.js'
import { RegionalWeather, alongWind, inWeather, weatherAt, awareness } from './regionalWeather.js'
import { CombatStats } from './combatStats.js'
import { contract, expireContracts } from './contracts.js'
import { houseLife, showStable } from './houseLife.js'
import { changeTrial, trialStatus } from './floorTrials.js'
import { trials } from '../client/floorTrials.js'
import { supplyRegion, recoveryView, escortCart, intercept, attackDriver } from './regionalRecovery.js'
import { quietLeave, exposed as needsWatch, arrive, depart, recap } from './pause.js'
import { record as battleNote, observeProtection, endFight, extra as battleExtra, readBattle } from './battleNotes.js'
import { manageContacts, blocked } from './contacts.js'
import { manageKits } from './kits.js'
import { toggleKeepsake } from '../client/keepsakes.js'
import { found, advanceDeed, trackPerformance } from './deeds.js'
import { distinctions, earnedTitle } from '../client/distinctions.js'
import { paths } from '../client/paths.js'
import { recoverFame } from './regionalOrders.js'
import { shopPrice } from '../client/reputation.js'
import { forecast } from '../client/climate.js'
import { areaAim, onRay, rememberHit } from './areaAim.js'
import { aiming, autoProfile, autoRecovering, autoTarget, rememberEnemy } from './autoAttack.js'
import { clearShot } from '../client/cover.js'
import { deliverLetters } from './agentFriends.js'
import { experience } from './agentBonds.js'
import { mythDefense, mythTick, mythBlow, mythStrike } from './mythicCombat.js'
import { buyFragment } from './fragments.js'
import { syncWords, mitigatedMagic, wordDefense, assistWord, spreadEmbers, wordTick, wordSprint, rockDamage } from './runeWords.js'
import { activeStone, runePower } from '../client/gear.js'
import { absorb, attackFactor, boostDuration, frostSlow, hinder, onStrike, reflect } from './runeCombat.js'
import { convertEngravings } from './runeMigration.js'
import { clampGearEffects, transferDetails, updateLoadout } from './gearTransfer.js'
import { forge, runeDrop } from './runeForge.js'
import { runeStations } from '../client/runeLore.js'
import { practice } from './runePractice.js'
import { ownVoiceById } from '../client/voicePresets.js'
import { channelAudience, hearChannel, worldBossCall } from './agentChat.js'
import { sendChat } from './translation.js'
import { hasCommand, replyPrefix, whisperPrefix } from '../client/commands.js'
import { perform, visibleAction } from './performance.js'
import { endTest, freeCombat } from './testProfile.js'
import { Projectiles } from './projectiles.js'
import { orderSupplies, advanceSupplies, craftBatch, supplyHistory } from './provisions.js'
import { paySupplies } from './academy.js'
import { arts, availableSupply } from '../client/martial.js'
import { catalog } from '../client/martialEconomy.js'
import { markTrader, markPrices, tradeRange } from '../client/bossShop.js'
import { instructors, practiceTargets } from '../client/martialGrounds.js'
import { editFavorites } from '../client/martialRack.js'
import { martialLoot } from './martialLoot.js'
import { HunterFields } from './hunterFields.js'
import { WarriorEffects, trialEquipment, startBook } from './warrior.js'
import { requestArt, advanceArt, prepareSpell, interruptArt, changedWeapon, artView } from './martial.js'
import { airTime, mountAirTime, mountLeapCooldown, leap, slope, altitude } from '../client/relief.js'
import { attempt, respond, release, offer, react, angry, tendAnimal, interruptTaming } from './taming.js'
import { Cups } from './cups.js'
import { voyage, voyageWin, voyageView } from './voyage.js'
import { inspectTown } from './council.js'
import { standInInn } from './tavern.js'
import { benchPose, advanceTrip, currentVenue, visit, service, streetExit } from './visits.js'
import { trades, specialty, settlements, venues } from '../client/provinces.js'
import { road } from '../client/land.js'
import { changeKarma, monsterKarma, invisible, concealed, detects, reveal, startingKarma, shownKarma } from './karma.js'
import { Autonomy } from './autonomy.js'
import { Farmsteads } from './farms.js'
import { Watch } from './watch.js'
import { court, chapters } from '../client/crown.js'
import { audience, chronicle, victories, claimCrown } from './crown.js'
import { Housing } from './housing.js'
import { Boats } from './boats.js'
import { maxHomes } from '../client/estate.js'
import { boatSiteProblem, boatSpeed, maxBoats, moveBoat } from '../client/boats.js'
import { appearance, dress, outfits } from '../client/appearance.js'
import { landmarks, tailors, zone } from '../client/world.js'
import { windUp, interruptWindUp } from './techniques.js'
import { castTime, needsFocus, disruptsFocus, attackCost, castBufferMs, recoverySeconds, duelHealSeconds, duelSelfStream, travelCooldownSeconds, repairCost, longestShot, remaining, rollDamage } from '../client/combat.js'
import { bossDamage, bossRecovering, recoverBoss } from './worldboss.js'
import { Hunts } from './hunts.js'
import {
  duelRange,
  freePoint,
  lands,
  weaponAttack,
  ready,
  recharge,
  groupTargets, beginPrayer, tickPrayers, prayerUntil,
  supportProblem,
  groupSpell,
} from './combat.js'
import { rally, retaliate, retaliating, taunted, chooseTarget, focusOn, pursue } from './pursuit.js'
import { counter } from './counters.js'
import { chaseMove, lostTarget, returning } from './chase.js'
import { zonesOfMagic, groundArea } from '../client/elements.js'
import { Fields } from './fields.js'
import { Elements } from './elements.js'
import { ageSkills, camp, rankingPage } from './survival.js'
import { inFront, shotHeading, combatStride } from '../client/facing.js'
import { combatTime, recovery } from '../client/survival.js'
import { awaken, lock, useShrine, readInscription, Hazards } from './dungeons.js'
import { assign, resetBar, unifyBar, moveSpell, addRackSpell, removeRackSpell, swapBindings } from '../client/bindings.js'
import { Instances, samePlane } from './instances.js'
import { startingRadius } from '../client/frontier.js'
import { markDrop, forgetDrop, checkDrops, inspectDrop } from './newLoot.js'
import { activeBattle } from './battleReturn.js'
import { fall, revive } from './defeat.js'
import { Teams, allied, friends } from './teams.js'
import { Guilds, guildmates } from './guilds.js'
import { Trading } from './trading.js'
import { ShopInventory } from './shops.js'
import { courses, deliveryOrder, party } from '../client/delivery.js'
import { deliveryInteraction, showDelivery } from './delivery.js'
import { nextLesson, trailSteps, isVeteran, onboardingView } from '../client/onboarding.js'
import { ENCHANT_SKILL, runes, runeFits, activeEnchants, spellMana } from '../client/enchanting.js'
import { spellElement, elementMultiplier, applyElementStatus } from '../client/affinity.js'
import { learn, drink, rollScroll, pulseLife } from './magic.js'
import {
  gear,
  requirements,
  prepare,
  matching,
  places,
  migrateGear,
  equipmentView,
  worn,
  equipped,
  reconcile,
  armament,
} from '../client/equipment.js'
import { spoils, treasure, grant } from './rewards.js'
import { changeSeat, finishSeat } from './riding.js'
import { fly, recallFlight, steerFlight } from './flight.js'
import { flying } from '../client/flight.js'
import { hasSteed, mounts, rideables, ridingLimit, requiresFooting } from '../client/mounts.js'
import { explore, upgradeMaps } from './exploration.js'
import { burning, visibility, darkness, darknessCombat, chartFor, indexAt, seen } from '../client/exploration.js'
import { Dialogue } from './dialogue.js'
import { burnNest } from './eventMissions.js'
import { WorldEvents } from './events.js'
import { advance, record } from './journeys.js'
import { hasOffer } from '../client/adventures.js'
import { patrons as questPatrons } from '../client/quests.js'
import { interactEncounter, encounterView, advanceEncounter } from './questEncounters.js'
import { Quests } from './quests.js'
import { upgradeLandscape, settle } from './terrain-upgrade.js'
import { readHerbs, startSearch, tendSearch } from './herbSearch.js'
import { consumeNode, fish, gatherHerb, tendLine } from './gathering.js'
import { fishing, swimming } from '../client/land.js'
import { cellAction, availableCell } from './cells.js'
import { manageNotes, pruneNotes } from './personalMemory.js'
import { placeHerd, restHerd, graze, rememberStep, readPrints } from './herds.js'
import { populate } from './spawns.js'
import { depthAt, species, sight } from '../client/depths.js'
import { migrateTraining, migrateVitals } from './training.js'
import {
  drainLimit,
  duelRefund,
  duelHealLimit,
  healingPower,
  potionPower,
  regeneration,
  spellDamage,
} from '../client/vitals.js'
import {
  initialize,
  decimal,
  skillValue,
  maxima,
  guardTransition,
  train,
  rank,
  weapons,
  strokes,
  strokeCost,
  sprintCost,
  byproduct, yieldAmount,
} from '../client/progression.js'
import { ability } from './abilities.js'
import { available, climbPractice, checkHiding, earned, spentStock, salePractice } from './practice.js'
import { markets, town, localObjects } from '../client/world.js'
import { randomUUID } from 'node:crypto'
import {
  plot,
  siteProblem,
  safe,
  clear,
  nearby,
  dist,
  move,
  names,
  skills,
  label,
  travelSpeed,
  spells,
} from '../client/world.js'
const uid = () => randomUUID().slice(0, 12)
const contents = (bag, names) =>
  Object.entries(bag)
    .map(([k, n]) => n + ' ' + names[k])
    .join(', ') || 'leer'
const amount = (p, k) => p.bag[k] || 0
const add = (p, k, n) => {
  p.bag[k] = amount(p, k) + n
  if (!p.bag[k]) delete p.bag[k]
  if (n < 0) spentStock(p,k,-n)
}
const cost = (p, items) => Object.entries(items).every(([k, n]) => amount(p, k) >= n)
function pay(p, items) {
  if (!cost(p, items)) return false
  for (const [k, n] of Object.entries(items)) add(p, k, -n)
  return true
}
const reach = (p, o, r = 2.3) => o && dist(p, o) <= r + (o.r || 0)

import { tickCompanion, resetCompanion, markPrey } from './companionCombat.js'
import { roster, petModes } from '../client/companions.js'
import { Duels } from './duels.js'
function protectionFactor(g, p, brace) {
  if (p.aegis > g.now) return 0.65
  const cover = p.brace > g.now ? brace : 1
  // The rune dummy borrows damage() without a running world.
  return g.prayers?.size && prayerUntil(g, p) ? Math.min(cover, 1 - prayerProtection / 100) : cover
}

function visibleFrost(q, now) {
  const chill = Math.min(q.frostUntil, q.slow)
  if (!(chill > now) || q.willUntil > now) return
  const stopped = Math.min(chill, Math.max(q.stunnedUntil || 0, q.rootUntil || 0))
  return { frostUntil: chill, iceLockUntil: stopped > now ? stopped : undefined }
}

export class Game {
  duels = new Duels(this)
  presence = 0
  attackRoll = Math.random
  damageRoll = () => 0.5
  critRoll = () => 1
  watchRoll = Math.random
  crossingRoll = Math.random
  gatherRoll = Math.random
  lootRoll = Math.random
  constructor(data = {}, rules = {}, generate = null, reply = null, command = null) {
    this.db = { players: {}, homes: [], offers: [], loot: [], ...data }
    // Local course switches are never part of editable or persisted world settings.
    const { martial, trialKit, runecraft, adventures, regionalWeather, ...worldRules } = rules
    this.runecraft = martial === true && runecraft === true
    this.martial = martial === true
    this.adventures = adventures === true
    if (this.martial) {
      this.war = new WarriorEffects(this)
      this.hunterFields = new HunterFields(this)
    }
    this.trialKit = this.martial && trialKit === true
    this.rules = {
      pvp: true,
      harvest: 1,
      weather: 'auto',
      precipitation: 20,
      weatherInterval: 2,
      registration: true,
      ...worldRules,
      ...this.db.settings,
    }
    for (const p of Object.values(this.db.players))
      if (!p.arcana) {
        Object.assign(p.bag, { resin: 6, shard: 4, dew: 4 })
        add(p, 'herb', 4)
        p.arcana = 1
      }

    for (const p of Object.values(this.db.players)) {
      // Preserve titles earned in the original nine chapters and never pay a second finale.
      if (p.crown?.stage === 9 && Number.isInteger(p.crown.ending)) {
        p.crown.stage = chapters.length
        p.crown.original = true
      }
      p.karma ??= startingKarma
      p.look ??= appearance({ cut: 3 })
      p.outfit ??= 1
      p.clothes ??= [0, 1]
      p.book ??= ['fire', 'heal', 'ice', 'ward', 'bolt', 'spring', 'recall']
      initialize(p)
      if (this.martial) {
        startBook(p)
        for (const key of ['cloakUntil', 'windUntil', 'falconUntil', 'scoutUntil', 'volleyUntil', 'silencedUntil',
          'smokeUntil', 'suppressedUntil', 'cloudUntil', 'caltropsUntil', 'rootUntil']) delete p[key]
        delete p.avatarUntil
        delete p.fortressUntil
        delete p.stunnedUntil
        delete p.fearUntil
      }
      roster(p)
      delete p.fed
      migrateTraining(p)
      endTest(this, p)
      // Previous saves only counted partial minutes. Start a fresh active
      // clock once, including starter protection, and ignore old loss quotes.
      p.activeMs ??= 0
      delete p.awake
      delete p.idle
      if (p.death) delete p.death.losses
      delete p.runeTrial
      delete p.trialWord
      migrateVitals(p)
      migrateGear(p)
      unifyBar(p)
      for (const kit of Object.values(p.savedKits || {})) unifyBar(kit)
      if (this.runecraft) {
        convertEngravings(p)
        syncWords(p)
      }
      if (!Array.isArray(p.visitedTowns)) {
        const found = new Set(['Lichtfurt'])
        const here = town(p)
        if (here) found.add(here.name)
        const rawMask = this.db.atlases?.[p.id]?.['0']
        if (typeof rawMask === 'string') {
          const bits = Buffer.from(rawMask, 'base64')
          const chart = chartFor({ x: 0, z: 0 })
          for (const st of settlements) {
            const idx = indexAt(chart, st.x, st.z)
            if (idx >= 0 && seen(bits, idx)) found.add(st.name)
          }
        }
        p.visitedTowns = [...found]
      }
    }
    if (!this.db.housingVersion) {
      this.db.homes = []
      this.db.housingVersion = 1
    }
    this.online = new Map()
    this.prayers = new Map()
    this.lastPrayerWave = new WeakMap()
    this.teams = new Teams(this)
    this.guilds = new Guilds(this)
    this.trading = new Trading(this)
    this.shops = new ShopInventory(this.martial)
    upgradeMaps(this.db)
    upgradeLandscape(this.db)
    settle(this.db)
    populate(this)
    this.quests = new Quests(this, generate)
    this.spent = this.db.spent ??= {}
    this.timber = this.db.timber ??= {}
    this.now = Date.now()
    pruneNotes(this)
    this.createdAt = this.now
    this.teams.resume()
    this.cups = new Cups(this)
    this.housing = new Housing(this)
    this.tickCount = 0
    this.hazards = new Hazards(this)
    this.elements = new Elements(this)
    this.boats = new Boats(this)
    this.bridges = new Bridges()
    this.fields = new Fields(this)
    this.instances = new Instances(this)
    this.instances.restore()
    this.projectiles = new Projectiles(this)
    this.command = command
    this.combatStats = new CombatStats(this)
    if (regionalWeather || this.db.regionalSky) this.climate = new RegionalWeather(this)
    this.events = new WorldEvents(this)
    this.hunts = new Hunts(this)
    this.watch = new Watch(this)
    this.farms = new Farmsteads(this)
    this.agents = new Autonomy(this)
    this.elements.tick()
    this.dialogue = new Dialogue(this, reply)
    for (const p of Object.values(this.db.players)) {
      if (
        !p.automated &&
        p.exposed && needsWatch(p,this.now)
      )
        this.unattended(p)
      else delete p.exposed
    }
  }
  mutedUntil(p) {
    const accounts = this.db.accounts
    if (!accounts) return 0
    for (const a of Object.values(accounts)) {
      if (!a.mutedUntil) continue
      if (a.chars?.some((k) => this.db.players[k] === p)) {
        if (a.mutedUntil === -1) return -1
        return a.mutedUntil > this.now ? a.mutedUntil : 0
      }
    }
    return 0
  }
  checkChat(s, text, { duplicate = true } = {}) {
    const { p } = s,
      now = this.now
    const until = this.mutedUntil(p)
    if (until === -1) {
      this.note(p, 'Du bist derzeit dauerhaft für den Chat stummgeschaltet.', 'bad')
      return false
    }
    if (until > now) {
      const mins = Math.max(1, Math.ceil((until - now) / 60_000))
      this.note(p, `Du bist derzeit stummgeschaltet (noch ${mins} Min.).`, 'bad')
      return false
    }
    const list = (s.chatTimes = (s.chatTimes || []).filter((t) => now - t < 12_000))
    if (list.length >= 6) {
      this.note(p, 'Bitte schreibe etwas langsamer im Chat.', 'bad')
      return false
    }
    if (duplicate && text && s.lastChat === text && now - (s.lastChatAt || 0) < 6000) {
      this.note(p, 'Bitte wiederhole dieselbe Nachricht nicht so schnell.', 'bad')
      return false
    }
    list.push(now)
    if (duplicate) {
      s.lastChat = text
      s.lastChatAt = now
    }
    return true
  }
  // Pending rewards can still be collected after the final exercise.
  guiding(p) {
    const ob = p.onboarding
    if (p.automated || ob?.dismissed || ob?.done) return false
    if (!ob?.active && isVeteran(p, this.db.homes, this.db.boats)) return false
    return !ob?.course && !!nextLesson(ob)
  }
  completeOnboarding(p, stepId) {
    if (!p || p.automated) return false
    const ob = p.onboarding
    if (ob?.dismissed || ob?.done) return false
    const step = trailSteps(ob).find((s) => s.id === stepId)
    if (!step) return false
    if (ob?.delivery && !ob.course) {
      const current = nextLesson(ob)?.id
      // A spell or a powerful first hit can end the fight before a regular swing.
      if (stepId === 'combat' && current === 'basic') this.completeOnboarding(p, 'basic')
      else if (stepId !== current) return false
    }
    if (!p.onboarding?.active && isVeteran(p, this.db.homes, this.db.boats)) return false
    p.onboarding ??= { active: true, steps: {}, claimed: {} }
    p.onboarding.active = true
    p.onboarding.steps ??= {}
    p.onboarding.claimed ??= {}
    const ledger = p.onboarding
    if (ledger.steps[stepId] || ledger.skipped?.[stepId]) return false
    ledger.steps[stepId] = true
    this.adventureStats?.step(p,stepId)
    if (stepId === 'welcome' && !ledger.gift && deliveryOrder.every(id => ledger.steps[id])) {
      ledger.gift = true
      p.bag.cloak1 = (p.bag.cloak1 || 0) + 1
      this.note(p, party, 'gold')
    } else if (step.reward && !ledger.claimed[stepId])
      this.note(p, 'Startpfad · ' + step.title + ' erledigt (' + step.rewardText + ' abholbereit)!', 'gold')
    else this.note(p, 'Startpfad · ✓ ' + step.title, 'gold')
    this.finishOnboarding(p)
    return true
  }
  finishOnboarding(p) {
    const ob = p.onboarding
    const settled = ({ id, reward }) => ob.skipped?.[id] || (ob.steps?.[id] && (!reward || ob.claimed?.[id]))
    if (!trailSteps(ob).every(settled)) return
    if(!ob.done) this.adventureStats?.step(p,'done')
    ob.done = true
    this.note(p, 'Startpfad beendet. Im Auftragsbuch kannst du Übungen nachholen.', 'gold')
  }
  handleOnboarding({ p }, m) {
    if (!p || p.automated) return
    if (m.action === 'course') {
      if (this.guiding(p) || typeof m.id !== 'string' || !Object.hasOwn(courses, m.id)) return
      const ob = (p.onboarding ??= { steps: {}, claimed: {} })
      Object.assign(ob, { active: true, dismissed: false, done: false, course: m.id })
      for (const step of trailSteps(ob)) if (ob.skipped) delete ob.skipped[step.id]
      this.finishOnboarding(p)
      return
    }
    if (m.action === 'resume') {
      // Keep old achievements and the claim ledger when reopening the guide.
      const ob = (p.onboarding ??= { steps: {}, claimed: {} })
      delete ob.course
      if (ob.delivery && !ob.gift && ob.steps?.welcome) delete ob.steps.welcome
      Object.assign(ob, { active: true, dismissed: false, done: false, skipped: {} })
      this.finishOnboarding(p)
      return
    }
    const view = onboardingView(p, this.db.homes, this.db.boats)
    if (!view) return
    const ob = (p.onboarding ??= { active: true, steps: {}, claimed: {} })
    ob.steps ??= {}
    ob.claimed ??= {}
    if (m.action === 'dismiss' && !ob.dismissed && !ob.done) {
      this.adventureStats?.step(p,'dismiss')
      ob.dismissed = true
    }
    if (m.action === 'skip' && view.current && m.id === view.current.id) {
      ob.skipped ??= {}
      ob.skipped[m.id] = true
      this.adventureStats?.step(p,'skip')
      this.finishOnboarding(p)
    }
    if (m.action === 'claim') {
      let claimed = false
      for (const step of view.steps) {
        if ((m.id && m.id !== step.id) || !step.done || step.claimed) continue
        ob.claimed[step.id] = true
        for (const [k, n] of Object.entries(step.reward)) p.bag[k] = (p.bag[k] || 0) + n
        claimed = true
      }
      if (!claimed) return
      this.note(p, 'Startpfad-Belohnung eingesammelt.', 'gold')
      this.finishOnboarding(p)
    }
  }
  scopedChat(s, { channel, text, team }) {
    if (typeof text !== 'string' || hasCommand(text)) return
    if (this.now < s.chatAt) {
      if (channel === 'team') this.note(s.p, 'Bitte schreibe etwas langsamer im Chat.', 'bad')
      return
    }
    const msg = text.trim().slice(0, 160)
    if (!msg) return
    const p = s.p
    // Recheck the audience when a delayed translation arrives, including team changes.
    const allowed = channelAudience(s, channel)
    if (!allowed(s) || (channel === 'team' && team !== p.team))
      return this.note(p, 'Du bist nicht in diesem Team.', 'bad')
    if (channel === 'region' && p.trip) return this.note(p, 'Regionschat erst nach der Ankunft.', 'bad')
    s.chatAt = this.now + 650
    if (!this.checkChat(s, msg, { duplicate: channel !== 'team' })) return
    sendChat(this, s, this.online.values(), {
      chat: msg, name: p.name, id: p.id, channel, team: channel === 'team' ? team : undefined,
    }, allowed)
    if(channel==='region' && !this.arena && this.duels.league.agents.hear(s,msg,channel,allowed))return
    void hearChannel(this, s, channel, msg)
  }
  whisper(s, rawTarget, rawText) {
    const { p } = s,
      now = this.now
    if (now < s.chatAt) return
    const text = typeof rawText === 'string' ? rawText.trim().slice(0, 160) : ''
    if (!text) return
    if (!this.checkChat(s, text, { duplicate: false })) {
      s.chatAt = now + 650
      return
    }
    const needle = typeof rawTarget === 'string' ? rawTarget.trim().toLocaleLowerCase('de') : ''
    if (!needle) return this.note(p, 'Empfänger fehlt · z. B. /w Name Nachricht', 'bad')
    const target = [...this.online.values()].find(
      (o) => !o.away && o.p !== p && o.p.name.toLocaleLowerCase('de') === needle,
    )
    if (!target || blocked(p,target.p)) return this.note(p, 'Spieler „' + rawTarget + '“ ist nicht online.', 'bad')
    if (target.p.automated) return this.note(p, 'Sprich KI-Abenteurer mit @' + target.p.name + ' an.')
    s.chatAt = now + 650
    // Names can be reassigned by an admin while a translation is in flight.
    s.lastWhisper = target.p.id
    s.send({ whisper: text, from: p.name, to: target.p.name, recipient:target.p.id, dir: 'out' })
    sendChat(this, s, [target], { whisper: text, from: p.name, to: target.p.name, dir: 'in' }, () => !blocked(p,target.p))
  }
  weatherAt(p) { return weatherAt(this,p) }
  inWeather(a,b) { return inWeather(this,a,b) }
  get weather() {
    // Older readers have one field only. Use Lichtfurt as their reference.
    if (this.climate && this.rules.weather==='auto') return this.weatherAt({x:0,z:0})
    return this.rules.weather === 'auto'
      ? forecast(this.now, this.rules)
      : this.rules.weather
  }
  create(token, name, color = 0, look) {
    const i = this.online.size % 6
    const p = (this.db.players[token] = {
      id: uid(),
      name,
      color,
      x: [0, 1.9, -1.9, 0, 1.9, -1.9][i],
      z: i < 3 ? 0 : 2,
      a: 0.38,
      hp: 100,
      mp: 125,
      sp: 100,
      bag: { gold: 10, potion: 1, bread: 1, herb: 2, resin: 2, torch: 1 },
      lightKit: true,
      look: appearance(look),
      clothes: [0],
      outfit: 0,
      arcana: 1,
      trainingVersion: 1,
      activeMs: 0,
      vitalsVersion: 3,
      loadoutVersion: 1,
      equipment: {},
      skills: {},
      pets: [],
      book: ['fire', 'heal'],
      visitedTowns: ['Lichtfurt'],
      bounty: 0,
      karma: startingKarma,
    })
    initialize(p)
    if (this.adventures && !this.arena) p.onboarding = { delivery: true, active: true, steps: {}, claimed: {} }
    if (this.martial) startBook(p)
    if (this.runecraft) convertEngravings(p)
    if (this.trialKit) {
      trialEquipment(p)
      prepare(p, gear.bow)
    }
    this.teams.characters.set(p.id, p)
    return p
  }
  login(token, send) {
    const p = this.db.players[token]
    if (!p) return null
    const prior = this.online.get(p.id)
    if (prior && !prior.away) return null
    recallFlight(p)
    if(this.martial&&!this.arena&&!this.db.testProfiles?.[p.id]){learnMastery(p);chooseAgent(p)}
    recoverFame(p)
    // Time keeps running while asleep. Do not replay missed healing on login.
    if (p.lifeflow && !prior) {
      const { until } = p.lifeflow
      if (until <= this.now) delete p.lifeflow
      else p.lifeflow.next = until - 1000 * (Math.ceil((until - this.now) / 1000) - 1)
    }
    if (p.room && !p.room.venue) this.housing.wake(p)
    // Inn seats belong to a session. A returning visitor must not sit inside
    // someone else or inside furniture from an earlier floor plan.
    if (p.room?.venue && p.room.kind === 'inn') {
      p.room.station = venues.find(v=>v.id===p.room.venue)?.station ?? 0
      Object.assign(p, { x: p.room.x, z: 5.85, a: Math.PI })
    }
    if (p.instance && depthAt(p)) this.instances.resume(p)
    if (!p.trip && !p.room && !clear(p, nearby(p, this.db.homes), 0.32, true)) {
      Object.assign(p, streetExit(p, this.db.homes))
    }
    if (!p.death) reconcile(p)
    if (
      p.mount &&
      (!hasSteed(p, p.mount) ||
        !rideables[p.mount] ||
        ridingLimit(p, rideables[p.mount]) ||
        depthAt(p) ||
        swimming(p, this.elements.ice))
    )
      p.mount = null
    const s = { p, send, dx: 0, dz: 0, run: false, next: 0, greetAt: this.now + 800 }
    if (p.trip) advanceTrip(s, this.now)
    if (prior) s.next = prior.next
    if (this.martial && p.artLock > this.now) s.next = Math.max(s.next, p.artLock)
    if (needsWatch(p,this.now)) p.exposed = true
    else delete p.exposed
    this.presence++
    this.teams.reconnect(p)
    this.rankedAt = 0
    this.online.set(p.id, s)
    this.duels.league.resume(s)
    if (p.boat) this.boats.rejoin(p)
    this.watch.release(s)
    this.guilds.remind(p)
    arrive(this,s)
    s.letters=deliverLetters(this,p)
    if (!this.guiding(p)) {
      if (this.events.data.active) this.events.announce('join', send)
      if (this.hunts.boss) this.hunts.announce(this.hunts.boss, 'join', send)
    }
    this.broadcast({ log: p.name + ' betritt die Welt.', tone: 'sys' })
    return s
  }
  unattended(p, next = 0) {
    p.exposed = true
    this.online.set(p.id, { p, send: () => {}, away: true, quietSince:Math.max(this.now+combatTime(p,this.now),p.duelUntil||0), next, dx: 0, dz: 0, run: false })
  }
  connected(id) {
    const s = this.online.get(id)
    return !!s && !s.away
  }
  get onlineCount() {
    let count = 0
    for (const s of this.online.values()) if (!s.away) count++
    return count
  }
  leave(s, rest = false, disconnected = false) {
    delete s.supplyJob
    const { p } = s
    if (this.online.get(p.id) !== s) return
    this.prayers.delete(p)
    recallFlight(p)
    this.rankedAt = 0
    this.presence++
    if (s.art) interruptArt(this, s)
    this.war?.clear(p)
    this.hunterFields?.clear(p)
    if (this.martial) reveal(this, p)
    this.duels.disconnect(s, disconnected)
    this.trading.cancel(p.id, 'Handel abgebrochen.')
    depart(this,s)
    this.teams.depart(s, disconnected)
    if (!p.death) explore(this, s)
    if (p.boat) this.boats.leave(p, true, null)
    endTest(this, p)
    release(s)
    if (!rest && needsWatch(p,this.now)) {
      this.unattended(p, s.next)
      return
    }
    delete p.exposed
    if (this.online.delete(s.p.id))
      this.broadcast({ log: s.p.name + ' verlässt die Welt.', tone: 'sys' })
  }
  broadcast(m) {
    for (const s of this.online.values()) if (!s.match || !m.fx) s.send(m)
  }
  event(p, fx, target = p, value, motion, flight) {
    const owner = this.online.get(p.id)
    const activity =
      motion?.activity ||
      motion?.instrument ||
      (fx === 'craft' ? 'craft' : fx === 'learn' ? 'study' : fx === 'elixir' ? 'drink' : undefined)
    if (activity) {
      // Some skills have already recorded a specific target and the food offered.
      if (owner?.activity?.kind !== activity || owner.activity.start !== this.now)
        perform(this, p, activity, activity === 'vet' ? owner?.pet : undefined)
    } else if (owner && (motion?.weapon || fx === 'leap' || Object.hasOwn(spells, fx)))
      delete owner.activity
    const packet = {
      fx,
      id: p.id,
      x: target.x,
      z: target.z,
      to: target.id,
      value,
      motion,
      flight,
      activity,
    }
    // Never reveal a concealed character's coordinates via effects, even with a guessed ID.
    if (concealed(this, target)) return this.online.get(target.id)?.send(packet)
    if (fx === 'disguise' || concealed(this, p)) return this.online.get(p.id)?.send(packet)
    if (fx === 'lifetick') {
      for (const s of this.online.values()) {
        if (!s.away && samePlane(s.p, target) && dist(s.p, target) < 48 && sight(s.p, target))
          s.send(packet)
      }
      return
    }
    for (const s of this.online.values()) {
      if (s.match && packet.fx) continue
      if (fx === 'companion' && (s.away || s.p.room || s.p.trip || !samePlane(s.p,p) || dist(s.p,p) > 30)) continue
      if (depthAt(p) && !samePlane(s.p, p)) continue
      s.send(packet)
    }
  }
  get players() {
    return [...this.online.values()]
      .filter((s) => !s.match && !flying(s.p))
      .map((s) => s.p)
      .filter((p) => !p.death && !p.jail)
  }
  buildProblem(h) {
    return (
      siteProblem(h, this.db.homes, this.players, this.db.loot) ||
      (this.db.spawns.some((o) => dist(o, h) < h.r + 0.4)
        ? 'Zu nah an einem Spawnpunkt. Gehe einige Meter weiter.'
        : '') ||
      (this.hunts.blocksPlot(h) ? 'Halte das aktive Weltbossrevier frei.' : '') ||
      (this.events.blocks(h) ? 'Hier zieht gerade eine Patrouille entlang.' : '')
    )
  }
  canCook(p) {
    return p.room
      ? !!this.housing.find(p.room.id)?.items?.stove
      : this.players.some((q) => q.fire?.until > this.now && dist(p, q.fire) <= 3 && sight(p, q.fire))
  }
  homesOf(p) {
    return this.db.homes.filter((h) => h.owner === p.id)
  }
  home(p, id) {
    const owned = this.homesOf(p)
    if (!owned.length) return undefined
    if (id) return owned.find((h) => h.id === id)
    if (p.room) {
      const inside = owned.find((h) => h.id === p.room.id)
      if (inside) return inside
    }
    const close = owned
      .filter((h) => dist(p, h) <= h.r + 3.5)
      .sort((a, b) => dist(p, a) - dist(p, b))[0]
    return close || owned[0]
  }
  note(p, log, tone = 'gold') {
    this.online.get(p.id)?.send({ log, tone })
  }
  die(p, killer) {
    this.prayers.delete(p)
    this.war?.clear(p)
    this.hunterFields?.clear(p)
    if (this.martial) reveal(this, p)
    const session = this.online.get(p.id)
    if (session) {
      delete session.masterFloor
      delete session.areaHits
      delete session.autoFoes
      delete session.autoLast
      delete session.autoAim
      delete session.autoPace
      delete session.opponent
      delete session.attacks
      delete session.underAttackUntil
    }
    if (session?.art) interruptArt(this, session)
    if (this.arena) {
      p.hp = 0
      if(this.leagueRoom) p.death={arena:true}
      return
    }
    if (this.online.get(p.id)?.match || p.death || p.jail || guildmates(p, killer)) return
    if (killer?.type === 'farmer') {
      const post = this.watch.posts.reduce((a, b) => (dist(p, a) < dist(p, b) ? a : b))
      delete killer.target
      return this.watch.arrest(this.online.get(p.id), post, killer.title)
    }
    if (killer?.type === 'guard') return this.watch.arrest(this.online.get(p.id), killer)
    if (p.automated && killer) this.experience?.finish(killer, true, p)
    this.teams.contributions.clearWounds(p)
    endFight(this,session)
    fall(this, p, killer)
  }
  activeFires() {
    const out = []
    for (const pl of this.players) {
      if (pl.fire?.until > this.now) out.push(pl.fire)
    }
    return out
  }
  darkState(p, now = this.now) {
    if (!this.darknessPenalty || this.arena || safe(p))
      return { dark: false, attackMult: 1, accuracyPenalty: 0, defenseMult: 1 }
    return darknessCombat(p, now, this.activeFires())
  }
  cancelArt(session, reason) {
    interruptArt(this, session, reason)
  }
  disruptFocus(p, id) {
    const s = this.online.get(p.id)
    const a = s?.art
    if (!a || a.paid || a.release <= this.now || !needsFocus(a.id) || p.willUntil > this.now) return
    const name = arts[id]?.name || spells[id]?.name || (id === 'quake' ? 'Weltenbeben' : 'Schockwelle')
    interruptArt(this, s, name + '.')
  }
  canShatterIce(p) {
    return this.fields.iceOverlap(p).length > 0
  }
  shatterIce(p, targets, normal, spent) {
    this.fields.shatter(p, targets, normal, spent)
  }
  woundStrength(p, target) {
    if (target.name) return 0.35
    const poisoned = this.war.list.some(e => e.id === 'F07' && e.target === target && e.total > 0 &&
      e.until > this.now && e.source !== p && allied(p, e.source) && samePlane(p, e.source))
    return poisoned ? 0.5 : 0.4
  }
  healing(p, amount) {
    if(this.leagueRoom) amount*=this.leagueDamping??1
    if(p.infectedUntil>this.now) amount*=0.6
    return this.war ? this.war.healing(p, amount) : amount
  }
  mobDamage(m, d, periodic = false) {
    // Monsters have no armour stat. Defence debuffs open a matching vulnerability.
    const defense = this.war && !periodic ? this.war.defense(m) : 1
    const base = defense === 1 ? d : Math.round(d * (2 - defense))
    return base + (m.weak > this.now && !periodic ? m.extra : 0)
  }
  damage(p, d, magic = false, pierce = 0, ranged = false) {
    const protection = protectionFactor(this, p, 0.7)
    const shieldRanged = ranged && equipped(p, 'shield') && weapons[p.weapon]?.group === 'melee' ? 0.85 : 1
    const darkDef = this.darkState(p).defenseMult
    const kit = armament(p, this.now)
    const ench = activeEnchants(p)
    const factor = this.war ? this.war.mitigation(p, protection, false) : protection
    d = Math.ceil(d * factor * shieldRanged * darkDef * (1 - ench.mitigation) * (1 - runePower(p, magic ? 'mirror' : 'iron')))
    const guard = kit.guard + ench.armorBonus + (p.ward > this.now ? 8 : 0) +
      (magic ? Math.floor(rank(p, 'resist') / 10) : 0)
    const defense = this.war?.defense(p) ?? 1
    return Math.max(1, Math.ceil(d * pierce), d - (defense === 1 ? guard : Math.floor(guard * defense)))
  }
  duelDamage(p, damage, magic, ranged = false, attacker) {
    const kit = armament(p, this.now)
    const ench = activeEnchants(p)
    const guard =
      kit.guard + ench.armorBonus + (p.ward > this.now ? 8 : 0) + (magic ? rank(p, 'resist') * 0.25 : 0)
    const protection = protectionFactor(this, p, 0.82)
    const shieldRanged = ranged && equipped(p, 'shield') && weapons[p.weapon]?.group === 'melee' ? 0.96 : 1
    const factor = this.war ? this.war.mitigation(p, protection, true) : protection
    return Math.max(1, Math.round((damage * factor * shieldRanged * (1 - ench.mitigation) * (1 - runePower(p, magic ? 'mirror' : 'iron') / 2) * 42) /
      (42 + guard * (this.war?.defense(p) ?? 1) * (1 - runePower(attacker,'split') / 2))))
  }
  engage(p) {
    if (p && !p.death && !town(p)) p.engagedUntil = this.now + 12000
  }
  support(p, q, n, healing = false) {
    if (n > 0 && p !== q && (this.arena ? allied(p,q) : friends(p,q))) assistWord(this,p,q,healing)
    if (healing && n > 0 && p !== q && friends(p,q)) advanceDeed(this,p,'healing',n)
    if (healing && n > 0) {
      this.drillHeal?.(p,q,n)
      if(q.infectedUntil>this.now) { q.infectedUntil=0; q.immunityUntil=this.now+8000 }
      battleNote(this,q,'healed',n)
      this.teams.contributions.heal(q,p,n)
      if (q.automated && q !== p && q.team && p.team === q.team) this.experience?.helped(q)
    }
    if (q === p || n <= 0 || !combatTime(q, this.now)) return
    this.engage(p)
    p.aidedAt = this.now
    this.events.support(p, q)
  }
  // The right to reply belongs to these two live sessions, never to a colour or a guild.
  incoming(attacker, victim) {
    const from = this.online.get(attacker.id), to = this.online.get(victim.id)
    if (from?.p !== attacker || to?.p !== victim) return
    rememberEnemy(from, to, this.now)
    rememberEnemy(to, from, this.now)
    if (this.arena) return
    if (!attacker.automated) from.opponent = { id: victim.id, until: this.now + 12000 }
    if (!victim.automated) to.opponent = { id: attacker.id, until: this.now + 12000 }
    if (!attacker.automated || victim.automated) return
    from.attacks ??= new WeakMap()
    to.underAttackUntil = this.now + 12000
    from.attacks.set(to, to.underAttackUntil)
  }
  aggressor(p, range, radial = false, auto = false) {
    const s = this.online.get(p.id)
    if (this.arena || p.automated || !s?.underAttackUntil || s.underAttackUntil <= this.now) return
    let best, nearest = Infinity
    for (const other of this.online.values()) {
      if (!(other.attacks?.get(s) > this.now) || other.away) continue
      const q = other.p
      if (auto && !autoTarget(this, p, q)) continue
      if ((!radial && !inFront(p, q)) || dist(p, q) >= this.viewRange(p) || !inWeather(this,p,q) || q.hp <= 0 || q.trip || q.room || !this.canPvP(p, q) || !reach(p, q, range) || !clearShot(this, p, q)) continue
      const d = dist(p, q)
      if (d < nearest) {
        best = q
        nearest = d
      }
    }
    return best
  }
  // Town protection applies at both ends, even when the local guard is dead.
  canPvP(p, q, area = false) {
    return (
      this.rules.pvp && !flying(p) && !flying(q) &&
      !this.online.get(p.id)?.match &&
      !this.online.get(q.id)?.match &&
      p !== q &&
      !p.death &&
      !q.death &&
      !p.jail &&
      !q.jail &&
      !safe(p) &&
      !safe(q) &&
      !this.hunts.truce(p) && !this.hunts.truce(q) &&
      samePlane(p, q) &&
      !friends(p, q) &&
      (this.arena || !this.teams.protectedPair(p, q)) &&
      (!concealed(this, q) || (this.martial && area) || detects(this, p, q))
    )
  }
  hurt(p, d, killer, magic = false, pierce = 0, ranged = false, area = false) {
    if (flying(p) || flying(killer)) return
    if (!killer?.name && killer?.suppressedUntil > this.now) d *= 0.75
    if (this.online.get(p.id)?.match) return
    if (killer?.name && !this.canPvP(killer, p, area)) return
    if (p.death || p.jail || p.room || p.trip || friends(p, killer)) return
    if (killer?.name) this.incoming(killer, p)
    else if (killer?.id) rememberEnemy(this.online.get(p.id), killer, this.now)
    const brain = p.automated && this.agents.active.get(p.id)
    if (brain && killer?.name) brain.revenge = { player: killer, until: this.now + brain.style.revenge }
    const defense = []
    if (Object.keys(p.equipment || {}).some((k) => worn(p, k)?.needs.includes('armoring')))
      defense.push('armoring')
    if (equipped(p, 'shield')) defense.push('parry')
    if (magic && killer && killer !== p && killer.id !== p.id && d > 0 &&
        available(p,'resist',this.now,1000,killer.id ?? killer.type ?? 'world')) defense.push('resist')
    for (const key of defense) train(p, key)
    p.hidden = 0
    if (ranged && equipped(p, 'shield') && weapons[p.weapon]?.group === 'melee') this.event(p, 'shield-block', p)
    let damage = killer?.name ? this.duelDamage(p, d, magic, ranged, killer) : this.damage(p, d, magic, pierce, ranged)
    if (magic && d > damage && !area && killer) mitigatedMagic(this,p,!!killer.name)
    damage = wordDefense(this,p,damage,killer,magic,ranged,area)
    const incoming=this.war ? this.war.share(p,killer,damage) : damage
    const dealt = this.receive(p,incoming,killer,defense,d-(damage-incoming),magic)
    if (brain && killer?.name && dealt > 0 &&
        !(brain.rival?.player === killer && brain.rival.until > this.now))
      experience(this, p, killer, 'clash')
    if (!magic && !ranged && !area) reflect(this, p, killer, dealt)
    return dealt
  }
  receive(p, damage, killer, defense, raw=damage, magic=false) {
    damage = absorbBlood(p,this.now,mythDefense(this,p,absorb(this, p, damage, killer),killer))
    if (this.martial && killer?.elite === 'boss' && damage > 0) {
      const limited = bossDamage(p, killer, damage, this.now)
      raw -= damage - limited // Reaction time is not a defensive achievement.
      damage = limited
    }
    const dealt = Math.max(0, Math.min(p.hp, damage))
    if(dealt>0)this.drillHit?.(p,killer,dealt)
    if (dealt > 0) rememberHit(this, this.online.get(p.id), killer)
    if (dealt > 0 && this.martial) reveal(this, p)
    p.lastHit = this.now
    if (killer?.name) p.duelUntil = this.now + 8000
    const monster = !killer?.name && killer?.hp > 0 && species[killer.type]?.dmg ? killer : null
    this.teams.contributions.hurt(p, monster, Math.min(p.hp, damage), defense)
    const prevented=Math.max(0,raw-damage)
    if(prevented && this.war && attuned(p,'guard')>=50) {
      const wall=this.war.get('N18',p)
      if(wall && !wall.refunded){wall.refunded=true;p.sp=Math.min(maxima(p).sp,p.sp+4)}
      if(wall || this.war.get('N02',p))prime(p,'guard',this.now)
    }
    battleExtra(this,monster,p,'defended',prevented)
    battleNote(this,p,'taken',dealt)
    battleNote(this,p,'defended',prevented)
    if(magic) battleNote(this,p,'magic',dealt)
    if(killer?.name) battleNote(this,killer,'dealt',dealt)
    p.hp -= damage
    if (monster && p.automated && dealt > 0) this.experience?.wound(p, monster)
    if (p.hp <= 0 && !this.war?.survive(p)) this.die(p, killer)
    return dealt
  }
  cry(m, voice) {
    const death = voice === 'death'
    for (const s of this.online.values()) {
      if (s.match || s.p.room || s.p.trip || !samePlane(s.p, m)) continue
      // The final cry also confirms a kill to distant observers. The mixer
      // still applies its own 18 m limit, independently of the visual range.
      const distance = dist(s.p, m)
      if (distance >= 18 && (!death || distance >= this.viewRange(s.p))) continue
      if (death && depthAt(m) && !sight(s.p, m)) continue
      s.send({ voice, source: m.id, type: m.type, x: m.x, z: m.z, elite: death ? m.elite : undefined })
    }
  }
  hit(p, m, d, magic = false, ranged = false, periodic = false, skill = periodic ? null : magic ? 'magic' : p.weapon, directStone, contact) {
    if (this.online.get(p.id)?.match) return
    if (flying(p) || flying(m) || m.jail || !this.hunts.canHit(p, m)) return
    if (concealed(this, m) && !(this.martial && periodic) && !detects(this, p, m)) return
    if (p.suppressedUntil > this.now) d = Math.round(d * 0.75)
    if (!m.name) rememberEnemy(this.online.get(p.id), m, this.now)
    if (m.holding) return this.farms.hit(p, m, d)
    if (m.type === 'guard') return this.watch.hit(p, m, d + (m.weak > this.now ? m.extra : 0))
    p.lastAttack = this.now
    const primary = !periodic && m.type!=='dummy' && (directStone || contact)
    if(primary && !m.name && m.hp>0) d=mythBlow(this,p,m,d)
    if (m.name) {
      const dealt = this.hurt(m, d, p, magic, 0, ranged, periodic)
      if(primary) mythStrike(this,p,m,dealt,directStone,contact)
      if (directStone) onStrike(this, p, m, dealt, directStone, contact)
      return
    }
    if (m.hp <= 0) return
    if (m.elite || m.eventId) m.hurtAt = this.now
    if(m.eventId && m.title!=='Schildträger' && this.events.data.active?.kind==='walls' &&
       this.events.data.active.members.some(a=>a.hp>0 && a.title==='Schildträger' && dist(a,m)<8)) d=Math.ceil(d*0.68)
    delete m.trust
    delete m.flight
    if (directStone && activeStone(p,0)?.id===directStone) d=rockDamage(this,p,m,d)
    const damage = this.mobDamage(m, d, periodic && this.martial && !magic)
    const extra = m.weak > this.now && damage > d ? m.extra : 0
    const bardDamage = m.weakBy && extra ? Math.min(extra, Math.max(0, m.hp - d)) : 0
    this.teams.contributions.hit(m, p, Math.min(m.hp, damage) - bardDamage, skill, !periodic)
    if (bardDamage) this.teams.contributions.hit(m, { id: m.weakBy }, bardDamage, null, false)
    if (damage > 0 && m.tamer) interruptTaming(this, this.online.get(m.tamer))
    const dealt = Math.min(m.hp, damage)
    if (dealt > 0 && !periodic && skill !== 'lore' && p.pets?.length) markPrey(this, p, m)
    battleNote(this,p,'dealt',dealt)
    if (p.automated && !periodic && dealt > 0) this.experience?.strike(p, m)
    m.hp -= damage
    if (dealt > 0 && (m.elite || m.hp <= 0)) this.combatStats.damage(m,p)
    if (m.hp <= 0) this.experience?.finish(m, false)
    m.peace = 0
    retaliate(this, m, p, periodic)
    // Area spells and party attacks can hit one creature several times per tick.
    if (m.hp > 0 && !(m.gruntAt > this.now)) {
      this.cry(m, 'hurt')
      m.gruntAt = this.now + 650
    }
    if (m.hp <= 0) {
      if (m.burn) spreadEmbers(this,p,m)
      record(this, p, 'victory', m)
      victories(this, p, m)
      voyageWin(this, p, m)
      this.quests.victory(p, m)
      this.cry(m, 'death')
      if (m.elite) this.hunts.remove(m, 'victory')
      else if (!m.eventId) m.returnAt = m.cellGuard || m.ambush ? Infinity : this.now + m.seconds * 1000
      if (m.herd) restHerd(this,m)
      let bag = { gold: m.type === 'wyrm' ? 38 : 9, ore: 1 }
      if (m.type === 'wyrm') bag.ruby = 1
      if (m.elite || !species[m.type].tame)
        bag = {
          gold: Math.ceil((m.eventId ? species[m.type].hp : (m.max ?? species[m.type].hp)) / 4),
          shard: 2,
          resin: 2,
          herb: 1,
        }
      if (m.type === 'warden') bag = { gold: 95, ruby: 1, rune: 2, armor: 1 }
      if (m.type === 'golem') bag.ore = 6
      Object.assign(bag, species[m.type].drop)
      const source = spoils(bag, m, depthAt(m), this.lootRoll)
      martialLoot(this, bag, source, m)
      if (m.elite) {
        const boss = m.elite === 'boss'
        bag.gold = Math.ceil((m.max ?? species[m.type].hp) / 4)
        bag.core = boss ? 3 : 1
      }
      changeKarma(this, p, monsterKarma(m), m.title || label[m.type])
      this.teams.reward(m, bag, source, p)
    }
    if (m.eventId) this.events.contribute(p, m)
    if(primary) mythStrike(this,p,m,dealt,directStone,contact)
    if (directStone) onStrike(this,p,m,dealt,directStone,contact)
  }
  handle(s, m) {
    const { names, recipes, price, sellPrice } = catalog(this.martial)
    const { p } = s,
      now = this.now
    const err = (log) => this.note(p, log, 'bad')
    if (!m || typeof m !== 'object') return
    if (s.away || this.online.get(p.id) !== s || s.match?.returnAt) return
    if (m.op === 'lootSeen') {
      inspectDrop(p,m.item,m.rev)
      const fighter = s.match?.players.get(s)?.fighter.p
      if (fighter) inspectDrop(fighter,m.item,m.rev)
      return
    }
    if (m.op === 'flight') return steerFlight(this,s,m.direction)
    if (m.op === 'leap' && p.mount === 'skywing' && !p.flight) return steerFlight(this,s,1)
    if (p.flight && !['move','chat','guildChat','whisper','ranking','personalNotes'].includes(m.op)) {
      if (!(s.flightWarning > now)) {
        s.flightWarning = now + 1500
        err('Bitte zuerst landen.')
      }
      return
    }
    if(this.leagueRoom && (m.op==='cast'||m.op==='art')){
      const reason=leagueLock(p,m.op==='cast'?m.spell:m.art)
      if(reason) return err(reason)
    }
    if (!s.match && m.op === 'forge' && m.action === 'practice') return practice(this, s, m)
    if (m.op === 'petMode') {
      if (s.match || !p.pets.length || p.stabled || typeof m.item !== 'string' || !Object.hasOwn(petModes, m.item)) return
      roster(p)[0].mode = m.item
      resetCompanion(s)
      return
    }
    if (m.op === 'gearVisibility') {
      const key = m.item === 'helm' ? 'hideHelmet' : m.item === 'shield' ? 'hideMageShield' : null
      if (!key || typeof m.hidden !== 'boolean') return
      const fighter = s.match?.players.get(s)?.fighter.p
      for (const character of fighter ? [p, fighter] : [p]) {
        if (m.hidden) character[key] = true
        else delete character[key]
      }
      return
    }
    if (
      p.automated &&
      (m.op === 'build' ||
        (m.op === 'boat' && m.action === 'build') ||
        (m.op === 'guild' && m.action === 'create'))
    )
      return err('KI-Figuren dürfen weder Häuser noch Boote bauen oder Gilden gründen.')
    if (!this.arena && m.op === 'duel') return this.duels.handle(s, m)
    if (s.match) return this.duels.route(s, m)
    if (!this.arena && m.op==='league') return this.duels.league.handle(s,m)
    if (p.jail) {
      this.watch.release(s, m.op === 'bail' ? m.id : undefined)
      return
    }
    if (
      (['quest', 'journey', 'chapter', 'claimCrown', 'voyage', 'council', 'innTale'].includes(m.op) ||
        (m.op === 'guild' && ['startOrder', 'stopOrder'].includes(m.action))) &&
      this.guiding(p)
    ) return
    if (m.op === 'guild') return this.guilds.handle(s, m, pay)
    if (m.op === 'personalNotes') return manageNotes(this,s,m)
    if (m.op === 'ranking') return s.send(rankingPage(this, p, m))
    if (p.death) {
      if (m.op === 'revive') return revive(this, s, m)
      return
    }
    if(m.op==='houseLife') return houseLife(this,s,m)
    if(m.op==='masterFloor') return changeTrial(this,s,m)
    if(m.op==='escortCart') return escortCart(this,s,m)
    if(m.op==='supplyRegion') return supplyRegion(this,s,m,pay)
    if(m.op==='recap') return recap(this,s)
    if(m.op==='battleBook') return readBattle(this,s,m)
    if(m.op==='contacts') return manageContacts(this,s,m)
    if (this.martial) {
      const shooting = m.op === 'act' && m.key === 1
      if (p.cloakUntil > now && !shooting && !['move', 'chat', 'guildChat', 'whisper', 'art', 'team'].includes(m.op))
        reveal(this, p)
      if (p.silencedUntil > now && (m.op === 'skill' || m.op === 'cast' || m.op === 'art' ||
          (shooting && m.special !== undefined))) return err('Durch Störschuss gesperrt.')
      if (m.op === 'will') {
        if (!ready(this, p, 'will') || p.hp <= 0) return
        s.demonstrate?.(s,'will')?.()
        this.drillWill?.(p)
        this.war.release(p, true)
        recharge(p, 'will', now, 90)
        return this.note(p, 'Willenskraft · 2 s Schutz vor Kontrolle.')
      }
      if (p.stunnedUntil > now && !['chat', 'whisper', 'move'].includes(m.op)) return err('Du bist betäubt.')
      if (p.rootUntil > now && m.op === 'leap') return err('Du bist gefesselt.')
    }
    if (m.op === 'adopt' || m.op === 'letGo') return respond(this, s, m)
    if (m.op === 'arrange') return this.housing.handle(s, m, pay)
    if (m.op === 'guildChat') return this.guilds.chat(s, m)
    if (m.op === 'trade') return this.trading.handle(s, m)
    if (m.op === 'whisper') return this.whisper(s, m.to, m.text)
    if (m.op === 'herbBook' && !this.arena && !s.match) return readHerbs(this,s)
    if (this.adventures && !this.arena && !s.match && m.op === 'deeds') {
      if (m.keepsake !== undefined && !this.db.testProfiles?.[p.id]) toggleKeepsake(p,m.keepsake)
      if (m.title === '') delete p.distinction
      else if (earnedTitle(p.deeds,m.title)) p.distinction = m.title
      return s.send({ deeds:p.deeds || {}, owner:p.id, revision:p.deedRevision || 0 })
    }
    if (m.op === 'trainingPath') {
      if (m.id === '') delete p.trainingPath
      else if (typeof m.id === 'string' && Object.hasOwn(paths, m.id)) p.trainingPath = m.id
      return
    }
    if (m.op === 'onboarding') return this.handleOnboarding(s, m)
    if (m.op === 'team') return this.teams.handle(s, m)
    if (p.trip && m.op !== 'chat') return
    if (m.op === 'skill' && typeof m.skill !== 'string') return
    if (m.op === 'leap') {
      if (s.art) return err('Während der Vorbereitung nicht möglich.')
      if (p.room || p.boat || s.saddle || swimming(p, this.elements.ice))
        return err('Springen geht an Land auf festem Boden.')
      if (!ready(this, p, 'leap')) return
      if (p.sp < 7) return err('Zum Springen brauchst du 7 Ausdauer.')
      s.demonstrate?.(s,'leap')?.()
      p.sp -= 7
      recharge(p, 'leap', now, p.mount ? mountLeapCooldown / 1000 : 1)
      s.exertedUntil = Math.max(s.exertedUntil || 0, now + (p.mount ? mountAirTime : airTime))
      // A landing tick can include the last submerged midpoint and finish on dry ground.
      s.torchLandingUntil = s.exertedUntil + 150
      this.event(p, 'leap')
      return
    }
    if (m.op === 'move') {
      if (m.run === true && (m.dx || m.dz || m.stop) && p.cloakUntil > now) reveal(this, p)
      if (!Number.isFinite(m.dx) || !Number.isFinite(m.dz)) return
      // Only a live, foreground controller can maintain automatic attacks.
      if (!p.automated) {
        s.autoUntil = !p.flight && m.auto === true ? now + 950 : 0
        const focus = typeof m.focus === 'string' ? m.focus : null
        if (focus !== s.autoFocus) s.autoCheck = 0
        s.autoFocus = focus
      }
      if (p.stunnedUntil > now) return
      if (Number.isFinite(m.facing) && !p.boat) p.a = Math.atan2(Math.sin(m.facing), Math.cos(m.facing))
      if (p.rootUntil > now) return
      const len = Math.max(1, Math.hypot(m.dx, m.dz))
      s.goal =
        Number.isFinite(m.x) && Number.isFinite(m.z) && Number.isFinite(m.stop)
          ? { x: m.x, z: m.z, stop: Math.max(0, Math.min(m.stop, weapons.crossbow.range)) }
          : null
      s.movingAt = now
      if (p.flight) s.flightPitch = flying(p) && Number.isFinite(m.pitch) ? m.pitch : 0
      s.dx = m.dx / len
      s.dz = m.dz / len
      if (!Number.isFinite(m.facing) && (s.dx || s.dz) && !p.boat) p.a = Math.atan2(s.dx, s.dz)
      s.run = m.run === true
      s.cruise = 1
      s.demonstrate?.(s, null)?.()
      if (s.dx || s.dz || s.goal) {
        if (s.art?.art.stationary) interruptArt(this, s, 'Bewegung.')
        if (s.innSeat) standInInn(s)
        delete s.bench
      }
      return
    }
    if (m.op === 'chat') {
      if (m.guild !== undefined) return
      if (m.channel === 'team' || m.channel === 'region') return this.scopedChat(s, m)
      if ((m.channel !== undefined && m.channel !== 'world') || m.team !== undefined) return
      if (typeof m.text !== 'string' || now < s.chatAt) return
      const msg = m.text.trim().slice(0, 160)
      if (whisperPrefix.test(msg)) {
        const rest = msg.replace(whisperPrefix, '').trim()
        const quoted = rest.match(/^"([^"]+)"\s+([\s\S]+)$/)
        if (quoted) return this.whisper(s, quoted[1], quoted[2])
        // Match longest active online player name prefix so multi-word names work without quotes.
        const candidates = [...this.online.values()]
          .filter((o) => !o.away && o.p !== p)
          .sort((a, b) => b.p.name.length - a.p.name.length)
        const lower = rest.toLocaleLowerCase('de')
        const matched = candidates.find(
          (o) =>
            lower.startsWith(o.p.name.toLocaleLowerCase('de') + ' ') &&
            rest.slice(o.p.name.length).trim().length > 0,
        )
        if (matched) return this.whisper(s, matched.p.name, rest.slice(matched.p.name.length).trim())
        const sp = rest.indexOf(' ')
        if (sp > 0) return this.whisper(s, rest.slice(0, sp), rest.slice(sp + 1))
        return this.note(p, 'Verwendung: /w Name Nachricht', 'bad')
      }
      if (replyPrefix.test(msg)) {
        if (!s.lastWhisper) return this.note(p, 'Noch niemandem geflüstert · nutze /w Name Nachricht.', 'bad')
        const target = this.online.get(s.lastWhisper)
        if (!target || target.away) return this.note(p, 'Diese Figur ist nicht online.', 'bad')
        return this.whisper(s, target.p.name, msg.replace(replyPrefix, ''))
      }
      if (msg.startsWith('@') && !this.arena && this.agents.address(s, msg)) {
        s.chatAt = now + 650
        return
      }
      if (!this.arena && this.dialogue.hear(s, msg, pay)) {
        s.chatAt = now + 650
        return
      }
      if (msg) {
        if (!this.checkChat(s, msg)) {
          s.chatAt = now + 650
          return
        }
        if (!visibleAction(s, now)) perform(this, p, 'speak')
        sendChat(this, s, this.online.values(), { chat: msg, name: p.name, id: p.id })
        if (!this.arena && !this.duels.league.agents.hear(s,msg) && !worldBossCall(this, s, msg))
          this.agents.overhear(s, msg)
      }
      s.chatAt = now + 650
      return
    }
    if (m.op === 'voice') {
      if (typeof m.voice !== 'string' || !Object.hasOwn(ownVoiceById, m.voice)) return
      if (m.voice) p.voice = m.voice
      else delete p.voice
      return
    }
    if (m.op === 'name') {
      if (typeof m.name !== 'string') return err('Ungültiger Name.')
      const name = m.name.trim().replace(/ +/g, ' ')
      if (!/^[\p{L}][\p{L}0-9 -]{2,17}$/u.test(name)) return err('Name mit 3 bis 18 Zeichen wählen.')
      if (
        Object.values(this.db.players).some(
          (o) => o.name.toLowerCase() === name.toLowerCase() && o !== p,
        )
      )
        return err('Dieser Name ist vergeben.')
      p.name = name
      for (const offer of this.db.offers) if (offer.owner === p.id) offer.name = name
      this.note(p, 'Dein Name ist jetzt ' + name + '.')
      return
    }
    if (!this.arena && m.op === 'cup') return this.cups.handle(s, m)
    if (!this.arena && m.op === 'voyage') return voyage(this, s, m, pay)
    if (m.op === 'claimCrown') return claimCrown(this, p, m.item)
    if (m.op === 'chapter') return chronicle(this, s, m, pay)
    if (p.room?.royal && m.op === 'act' && m.key === 0) {
      const guest = court.find((n) => (!m.id || n.id === m.id) && dist(n, p) < 2.9)
      if (guest) return s.send({ panel: this.guiding(p) ? 'quests' : 'chronicle', shop: guest.id })
    }
    if (m.op === 'look') {
      if (!town(p) && !p.room) return err('Ändere dein Aussehen im Dorf oder im Haus.')
      perform(this, p, 'dress')
      dress(p, m.look, m.color)
      return this.note(p, 'Aussehen gespeichert.')
    }
    if (m.op === 'wear' || m.op === 'buyClothes') {
      const id = Number(m.item)
      if (!Number.isInteger(id) || !outfits[id]) return
      if (m.op === 'buyClothes') {
        if (!tailors.some((o) => reach(p, o) && o.stock.includes(id)))
          return err('Besuche die passende Schneiderei.')
        if (p.clothes.includes(id)) return
        if (!pay(p, { gold: outfits[id].price })) return err('Zu wenig Gold.')
        p.clothes.push(id)
      }
      if (p.clothes.includes(id)) {
        p.outfit = id
        perform(this, p, m.op === 'wear' ? 'dress' : 'trade')
      }
      return
    }
    const venue = currentVenue(p)
    if (
      p.room &&
      !(venue && ['buy', 'sell', 'mend', 'board', 'meal', 'innTale', 'band', 'council'].includes(m.op)) &&
      ![
        'dialogue',
        'act',
        'exit',
        'grant',
        'revoke',
        'repair',
        'cook',
        'pet',
        'stable',
        'instrument',
        'furnish',
        'expand',
        'demolish',
        'stash',
        'craft', 'supplies',
        'eat',
        'weapon',
        'equip',
        'unequip',
        'wear',
        'bind',
        'kits',
        'swapKeys',
        'moveSpell',
        'addRackSpell',
        'removeRackSpell',
        'resetSpells',
        'favorites',
        'resetKeys',
      ].includes(m.op)
    )
      return err('Im Haus ruht der Kampf. Wähle „Ins Freie“, um es zu verlassen.')
    if (m.op === 'dialogue') {
      this.dialogue
        .handle(s, m)
        .catch(() => this.note(p, 'Gespräch unterbrochen. Versuche es erneut.', 'bad'))
      return
    }
    if (m.op === 'journey') return advance(this, s, m, pay)
    if (m.op === 'quest') return this.quests.handle(s, m, pay)
    if (['moveSpell', 'addRackSpell', 'removeRackSpell', 'resetSpells'].includes(m.op)) {
      if (combatTime(p, now) > 0) return err('Zauberleiste nur außerhalb des Kampfes ändern.')
      if (m.op === 'moveSpell') {
        if (!moveSpell(p, m.from, m.to)) return err('Ungültiger Zauberplatz.')
        return
      }
      if (m.op === 'addRackSpell') {
        const res = addRackSpell(p, m.spell, m.before)
        if (!res.ok) return err(res.reason || 'Ungültiger Zauberplatz.')
        return
      }
      if (m.op === 'removeRackSpell') {
        if (!removeRackSpell(p, m.spell)) return err('Spruch nicht in der Zauberleiste.')
        return
      }
      editFavorites(p, { group: 'magic', action: 'reset' })
      return
    }
    if (m.op === 'favorites' && (this.martial || m.group === 'magic')) {
      if (combatTime(p, now)) return err('Favoriten nur außerhalb des Kampfes ändern.')
      const result = editFavorites(p, m)
      if (result !== true) return err(result || 'Ungültiger Favorit.')
      return
    }
    if (m.op === 'kits') return manageKits(this,s,m,()=>{
      if (this.martial) changedWeapon(this,s)
      perform(this,p,'dress')
      this.rankedAt = 0
    })
    if (m.op === 'swapKeys') {
      if (!swapBindings(p, m.from, m.to)) return err('Ungültiger Schnellplatz.')
      return
    }
    if (m.op === 'bind') {
      if (!assign(p, m.slot, m.item)) return err('Ungültiger Schnellplatz oder unbekannte Aktion.')
      return
    }
    if (m.op === 'resetKeys') {
      resetBar(p)
      return
    }
    // Both drawing and changing a loadout slot can change the active weapon.
    const weaponLocked = () => err('Waffenwechsel erst nach Kampfende möglich.')
    if (m.op === 'equip') {
      const id = m.item
      if (typeof id !== 'string' || !Object.hasOwn(gear, id) || !(p.bag[id] > 0))
        return err('Gegenstand fehlt.')
      const v = gear[id]
      if (v.damage && m.activate === true && p.weapon === v.slot && p.equipment?.[v.place] === id) return
      if (v.damage && combatTime(p, now)) return weaponLocked()
      if (m.place !== undefined && v.place !== m.place) return err('Dieser Gegenstand passt hier nicht.')
      const adjust = v.damage && guardTransition(p)
      if (!prepare(p, v, m.activate === true)) return err(requirements(v, p) + ' benötigt.')
      forgetDrop(p,id)
      if (adjust) adjust()
      clampGearEffects(p)
      if (this.martial) changedWeapon(this, s)
      perform(this, p, m.activate ? 'draw' : 'dress')
      this.rankedAt = 0
      return
    }
    if (m.op === 'unequip') {
      const place = m.place
      if (typeof place !== 'string' || !Object.hasOwn(places, place) || p.equipment[place] !== m.item)
        return
      if (gear[m.item]?.damage && combatTime(p, now)) return weaponLocked()
      perform(this, p, 'dress')
      const adjust = gear[m.item]?.damage && guardTransition(p)
      delete p.equipment[place]
      updateLoadout(p)
      if (adjust) adjust()
      if (this.martial) changedWeapon(this, s)
      this.rankedAt = 0
      return
    }
    if (m.op === 'weapon') {
      const k = m.item
      if (typeof k !== 'string' || !Object.hasOwn(weapons, k)) return
      if (combatTime(p, now)) return k === p.weapon ? undefined : weaponLocked()
      const adjust = guardTransition(p)
      if (m.group !== undefined) {
        if (m.group !== weapons[k].group) return
        const current = worn(p, m.group)?.slot || { melee: 'blade', magic: 'magic' }[m.group]
        if (current !== k) return err('Waffe im Charakterfenster ausrüsten.')
        if (p.weapon === k) return
      } else if (!equipped(p, k)) {
        const v = matching(p, k)
        if (v) prepare(p, v)
        else if (weapons[k].item) {
          const owned = Object.values(gear).find((v) => v.slot === k && p.bag[v.id])
          return err(owned ? requirements(owned, p) + ' benötigt.' : 'Passende Waffe fehlt.')
        }
      }
      if (p.weapon !== k) perform(this, p, 'draw')
      p.weapon = k
      adjust()
      syncWords(p)
      if (this.martial) changedWeapon(this, s)
      return
    }
    if (s.saddle) finishSeat(this, s)
    if (m.op === 'art' || m.op === 'learnArt') {
      if (this.martial) requestArt(this, s, m, pay, s.autoLock === s.next ? Infinity : castBufferMs)
      return
    }
    // Opening the workshop is read-only. A preceding attack must not swallow a tap.
    if (this.runecraft && !this.arena && !p.room && !p.instance && m.op === 'act' && m.key === 0) {
      const smith = m.id
        ? runeStations.find(o => o.id === m.id)
        : runeStations.find(o => reach(p, o, tradeRange) && sight(p, o))
      if (smith) {
        if (!reach(p, smith, tradeRange) || !sight(p, smith)) return err('Geh näher heran.')
        if (!s.art) p.a = Math.atan2(smith.x - p.x, smith.z - p.z)
        return s.send({ panel: 'runeForge', shop: smith.id })
      }
    }
    if (m.op === 'band') {
      if (venue?.kind === 'inn') return service(this,s,m,venue,pay)
      return
    }
    if (m.op === 'supplies' && m.stop === true) return orderSupplies(this, s, m)
    if ((m.op === 'forge' || m.op === 'camp') && (s.art || s.saddle || now < s.next)) return err('Noch nicht bereit.')
    if (s.art) {
      if (m.op === 'cast') return err('Während der Vorbereitung nicht möglich.')
      return
    }
    if (s.saddle || now < s.next) {
      if (!s.saddle && s.autoLock === s.next && m.op === 'act' &&
          (m.key === 1 || m.key === 2 || m.key === 3 || m.key === 8)) {
        // Repeated basic inputs must not displace a queued heal or special.
        if (m.key === 1 && m.special === undefined && s.pendingCast) return
        s.pendingCast = { at: s.next, message: m, weapon: p.weapon, instance: p.instance }
        return
      }
      if (m.op !== 'cast') return
      // Retain only the latest ready spell and its original target. No
      // payment or effect until the normal checks run at the next opening.
      if (s.saddle || (s.autoLock !== s.next && s.next - now > castBufferMs) || p.weapon !== 'magic' ||
          !p.book.includes(m.spell) || remaining(p, m.spell, now))
        return err('Noch nicht bereit.')
      s.pendingCast = { at: s.next, message: m, instance: p.instance }
      return
    }
    delete s.pendingCast
    s.next = now + 110
    if (m.op === 'supplies') return orderSupplies(this, s, m)
    let k = m.item
    const itemOK = typeof k === 'string' && Object.hasOwn(names, k) && k !== 'gold'
    if (m.op === 'forge') return forge(this, s, m)
    if (m.op === 'redeemMarks') {
      if (!this.martial || this.arena || p.instance || p.room || p.hp <= 0) return
      if (!reach(p, markTrader, tradeRange) || !sight(p, markTrader))
        return err('Besuche Taron vor Schloss Abendrot.')
      if (m.fragment !== undefined) {
        if (!this.runecraft || this.db.testProfiles?.[p.id]) return
        if (!buyFragment(p,m.fragment,m.balance)) return err('Prüfe deinen Bossmarkenstand.')
        return this.note(p,'+1 Fragment · −10 Bossmarken','gold')
      }
      const cost = markPrices.get(k)
      if (!itemOK || !cost) return
      // A repeated confirmation must never spend a second stack of marks.
      if (!Number.isSafeInteger(p.bossMarks) || p.bossMarks < cost || m.balance !== p.bossMarks)
        return err('Prüfe deinen Bossmarkenstand.')
      p.bossMarks -= cost
      add(p, k, 1)
      return this.note(p, names[k] + ' · −' + cost + ' Bossmarken', 'gold')
    }
    const home = this.home(p, m.house)
    const market = markets.find((o) => reach(p, o, 3.8))
    if (m.op === 'contract') {
      if(!market) return err('Geh zum Marktstand oder an die Haustür.')
      return contract(this,s,m,pay)
    }
    if (m.op === 'boat') return this.boats.handle(s, m, pay)
    if (venue && ['act', 'exit', 'board', 'meal', 'innTale', 'council'].includes(m.op)) return service(this, s, m, venue, pay)
    if (m.op === 'mend') {
      if (!market && venue?.kind !== 'forge') return err('Besuche eine Schmiede oder den Marktstand.')
      if (
        typeof k !== 'string' ||
        !Object.hasOwn(p.wear || {}, k) ||
        !p.wear[k] ||
        (k !== 'starter' && !p.bag[k])
      )
        return err('Keine abgenutzte Waffe vorhanden.')
      const gold = repairCost(p.wear[k])
      if (!pay(p, { gold })) return err('Die Reparatur kostet ' + gold + ' Gold.')
      delete p.wear[k]
      this.event(p, 'craft', p, undefined, { activity: 'smith' })
      return this.note(p, 'Der Schmied hat die Waffe für ' + gold + ' Gold geschärft.')
    }
    const max = maxima(p)
    if (
      [
        'build',
        'expand',
        'demolish',
        'enter',
        'exit',
        'grant',
        'revoke',
        'repair',
        'cook',
        'furnish',
      ].includes(m.op) ||
      (p.room && m.op === 'act')
    )
      return this.housing.handle(s, m, pay)
    if (m.op === 'camp') return camp(this, s, pay, this.campRoll)
    if (m.op === 'mastery')return handleMastery(this,s,m)
    if (m.op === 'learn') return learn(this, s, m.spell, pay)
    if (m.op === 'drink') return drink(this, s, k, pay)
    if (m.op === 'torch') {
      if (burning(p, now)) {
        const fromSpell = p.lightSpellUntil > now && p.litUntil <= p.lightSpellUntil
        if (!fromSpell) p.torchLeft = Math.max(0, p.litUntil - now)
        p.litUntil = 0
        p.lightSpellUntil = 0
        perform(this, p, 'light')
        return this.note(
          p,
          fromSpell
            ? 'Laternenlicht gelöscht.'
            : 'Fackel gelöscht. Die restliche Brenndauer bleibt erhalten.',
        )
      }
      if (!p.boat && swimming(p, this.elements.ice)) return err('Erst an Land gehen.')
      if (!p.torchLeft && !pay(p, { torch: 1 })) return err('Stelle im Handwerk neue Fackeln her.')
      p.litUntil = now + (p.torchLeft || 360000)
      p.torchLeft = 0
      p.lightSpellUntil = 0
      this.completeOnboarding(p, 'light')
      perform(this, p, 'light')
      return this.note(p, 'Fackel entzündet · Zum Löschen im Rucksack die Fackel wählen.')
    }
    if (m.op === 'ride') {
      if (p.boat) return this.boats.leave(p, false)
      return changeSeat(this, s, m.item)
    }
    if (m.op === 'instrument') {
      if (k === 'voice' || (typeof k === 'string' && ['flute', 'lute'].includes(k) && p.bag[k]))
        p.instrument = k
      return
    }
    if (m.op === 'stable') {
      if (p.pets.length && !p.stabled) perform(this, p, 'release', s.pet)
      p.stabled = true
      resetCompanion(s)
      delete s.pet
      return
    }
    if (m.op === 'skill' && m.skill === 'forage') return startSearch(this,s,m.item)
    if (m.op === 'skill' && m.skill === 'locks') {
      if (!market || p.mount) return err('Übungsschlösser findest du zu Fuß am Marktstand.')
      if (p.lockLesson > now) return err('Das Schloss wird noch zurückgesetzt.')
      if (!pay(p, { lockpick: 1 })) return err('Für eine Übung brauchst du einen Dietrich.')
      p.lockLesson = now + 4000
      train(p, 'locks')
      this.event(p, 'craft', p, undefined, { activity: 'locks' })
      return this.note(p, 'Übungsschloss geöffnet · Schlösser öffnen ' + decimal(skillValue(p, 'locks')))
    }
    if (m.op === 'skill') return ability(this, s, m.skill, pay, m.item)
    if (m.op === 'bandage') {
      const wait = remaining(p, 'bandage', now)
      if (wait > 0) return err('Verband erst wieder in ' + Math.ceil(wait) + ' s bereit.')
      if (p.hp >= max.hp || !pay(p, { bandage: 1 })) return err('Verletzung und Verband nötig.')
      const n = Math.min(max.hp - p.hp, this.healing(p, 17 + Math.floor(rank(p, 'heal') / 3)))
      battleNote(this,p,'healed',n)
      p.hp += n
      train(p, 'heal')
      recharge(p, 'bandage', now, 12)
      this.event(p, 'heal', p, Math.ceil(n), { activity: 'bandage' })
      s.next = now + 1200
      return
    }
    if (m.op === 'travel') {
      const t = settlements.find((o) => o.name === m.name)
      if (!t || !town(p) || town(p)?.name === t.name)
        return err('Wähle in einer Schutzzone eine andere Stadt.')
      p.visitedTowns ??= ['Lichtfurt']
      if (!p.visitedTowns.includes(t.name))
        return err('Entdecke ' + t.name + ' zuerst auf dem Land- oder Seeweg.')
      const waitSec = remaining(p, 'travel', now)
      if (waitSec > 0) {
        const mins = Math.max(1, Math.ceil(waitSec / 60))
        return err('Reiserune erst wieder in ' + mins + ' Min. bereit.')
      }
      if (!pay(p, { rune: 1 })) return err('Eine Reiserune wird benötigt.')
      recharge(p, 'travel', now, travelCooldownSeconds)
      if (p.boat) this.boats.leave(p, false, null)
      Object.assign(p, { x: t.x, z: t.z, hidden: 0 })
      Object.assign(s, { dx: 0, dz: 0, goal: null })
      s.send({ reset: true, log: 'Ankunft in ' + t.name, tone: 'sys' })
      this.event(p, 'recall')
      return
    }
    const hiddenAttack = concealed(this,p)
    p.hidden = 0
    const shop = this.db.homes.find((h) => h.id === m.shop && reach(p, h))
    const atHome = shop && shop === home
    if (m.op === 'craft' && itemOK && Object.hasOwn(recipes, k)) {
      const r = recipes[k]
      if (r.skill === 'cooking' && !this.canCook(p))
        return err('Zum Kochen brauchst du ein brennendes Lagerfeuer in 3 m oder einen Hausofen.')
      if (r.level && rank(p, r.skill) < r.level)
        return err(skills[r.skill] + ' ' + r.level + ' benötigt.')
      if (s.supplyJob) return err('Vorratsherstellung läuft.')
      const qty = craftBatch(this, p, k, m.alternative, pay)
      if (!qty) return err('Dafür fehlen Materialien.')
      let masterwork = false
      if (gear[k] && rank(p, r.skill) >= 25) {
        p.makers ??= {}
        p.makers[k] = p.name
        masterwork = true
      }
      if (['flute', 'lute'].includes(k)) p.instrument = k
      if (k === 'torch' || k === 'lockpick') this.completeOnboarding(p, k === 'torch' ? 'makeTorch' : 'makePick')
      this.note(p, qty + ' × ' + names[k] + (masterwork ? ' (Meisterstück signiert)' : '') + ' hergestellt.')
      return
    }
    if (m.op === 'enchant') {
      if (this.runecraft || p.runeVersion) return err('Besuche die Runenwerkstatt.')
      const item = m.item
      const runeId = m.rune
      const rune = runes[runeId]
      if (!item || !rune || !(p.bag[item] > 0)) return err('Wähle einen vorhandenen Ausrüstungsgegenstand und eine Rune.')
      if (!runeFits(item, runeId)) return err(rune.name + ' passt nicht auf ' + (names[item] || item) + '.')
      if (rank(p, 'inscription') < ENCHANT_SKILL && rank(p, 'alchemy') < ENCHANT_SKILL)
        return err('Inschriftenkunde ' + ENCHANT_SKILL + ' oder Alchemie ' + ENCHANT_SKILL + ' benötigt.')
      if (!pay(p, rune.cost)) return err('Für die ' + rune.name + ' fehlen Zutaten.')
      p.enchants ??= {}
      p.enchants[item] = runeId
      train(p, 'inscription')
      train(p, 'alchemy')
      this.note(p, rune.name + ' in ' + (names[item] || item) + ' graviert.', 'gold')
      this.event(p, 'craft', p, undefined, { activity: 'inscription' })
      return
    }
    if (m.op === 'eat') {
      if (combatTime(p, now)) return err('Im Kampf kannst du nicht in Ruhe essen.')
      const wait = remaining(p, 'eat', now)
      if (wait > 0) return err('Erst wieder in ' + Math.ceil(wait) + ' s hungrig.')
      const meal = k === 'loaf' || k === 'roast' ? k : 'bread'
      if (!pay(p, { [meal]: 1 })) return err('Kein ' + names[meal] + ' im Rucksack.')
      p.sp = max.sp
      p.hp = Math.min(
        max.hp,
        p.hp + { bread: 15, loaf: 18, roast: 24 }[meal] + Math.floor(rank(p, 'cooking') / 3),
      )
      recharge(p, 'eat', now, 15)
      s.next = now + 900
      this.event(p, 'heal', p, undefined, { activity: 'eat' })
      return
    }
    if (['buy', 'sell', 'offer', 'take'].includes(m.op)) {
      if (venue && !trades[venue.kind][2].includes(k))
        return err('Hier wird diese Ware nicht gehandelt.')
      if (!venue && market && m.op === 'buy' && specialty.includes(k))
        return err('Besuche die Bäckerei, den Fischhandel oder die Schmiede.')
      if (!market && !shop && !venue) return err('Geh zum Marktstand oder an die Haustür.')
      if (shop && m.op !== 'take' && !(atHome && m.op === 'offer'))
        return err('Hier kannst du nur angebotene Waren kaufen.')
      if (m.op === 'take') {
        const idx = this.db.offers.findIndex((o) => o.id === m.id)
        if (idx < 0) return err('Angebot ist nicht mehr verfügbar.')
        const o = this.db.offers[idx]
        if (shop && o.owner !== shop.owner) return err('Dieser Artikel gehört zu einem anderen Laden.')
        const owner = Object.values(this.db.players).find((q) => q.id === o.owner)
        if (owner !== p) {
          if (!pay(p, { gold: o.gold })) return err('Zu wenig Gold.')
          add(owner, 'gold', o.gold)
          this.note(owner, p.name + ' kauft ' + names[o.item] + ' für ' + o.gold + ' Gold.')
        }
        this.db.offers.splice(idx, 1)
        add(p, o.item, 1)
        transferDetails(o, p, o.item)
        perform(this, p, 'trade')
        this.note(p, names[o.item] + ' erhalten.')
        return
      }
      if (!itemOK) return
      if (m.op !== 'offer' && !Object.hasOwn(price, k)) return err('Nur beim Spielerhandel erhältlich.')
      const shopId = venue ? venue.id : market ? 'market:' + market.id : null
      const shopKind = venue ? venue.kind : 'market'
      const rawQty = m.qty === undefined ? 1 : Number(m.qty)
      const qty = Number.isInteger(rawQty) ? Math.max(1, Math.min(50, rawQty)) : 1
      if (m.op === 'buy') {
        if (k === 'ruby') return err('Feuerherzen werden nicht verkauft – erbeute sie von Lindwürmern.')
        const have = shopId ? this.shops.available(shopId, shopKind, k, now) : Infinity
        if (have <= 0) return err('Aktuell ausverkauft – neue Lieferung folgt.')
        if (have < qty) return err('Nur noch ' + have + ' Stück auf Lager.')
        const totalCost = shopPrice(p, venue || market, price[k] * qty, k, this.guiding(p) ? undefined : this.events.data.recovery?.filter(r=>r.until>this.now), this.adventures && market && !venue ? have : undefined)
        if (!pay(p, { gold: totalCost })) return err('Zu wenig Gold.')
        if (shopId) this.shops.take(shopId, shopKind, k, qty, now)
        add(p, k, qty)
        this.note(p, (qty > 1 ? qty + ' × ' : '') + names[k] + ' gekauft.')
      } else if (m.op === 'sell') {
        const owned = p.bag[k] || 0
        if (k === 'arrow' && qty < 2) return err('Ab zwei Pfeilen')
        if (owned < qty) return err(qty > 1 ? 'Nicht genügend Stück im Rucksack.' : 'Gegenstand fehlt.')
        const own = Math.min(owned,p.earnedStock?.[k] || 0)
        if (!pay(p, { [k]: qty })) return err('Gegenstand fehlt.')
        transferDetails(p, {}, k, qty)
        if (gear[k]) updateLoadout(p)
        const unit = sellPrice(p, k)
        const total = Math.floor(unit * qty)
        salePractice(p,qty,own)
        if (shopId) this.shops.put(shopId, shopKind, k, qty, now)
        add(p, 'gold', total)
        this.note(p, (qty > 1 ? qty + ' × verkauft' : 'Verkauft') + ' · +' + total + ' Gold')
      } else {
        if (!Number.isInteger(m.gold) || m.gold < 1 || m.gold > 999)
          return err('Preis von 1 bis 999 Gold wählen.')
        if (this.db.offers.filter((o) => o.owner === p.id).length >= 8)
          return err('Maximal acht Angebote.')
        if (!pay(p, { [k]: 1 })) return err('Gegenstand fehlt.')
        const offer = { owner: p.id, item: k, id: uid(), gold: m.gold, name: p.name }
        transferDetails(p, offer, k)
        this.db.offers.push(offer)
        if (gear[k]) updateLoadout(p)
        this.note(p, 'Angebot am Markt veröffentlicht.')
      }
      perform(this, p, m.op === 'offer' ? 'inscription' : 'trade')
      return
    }
    if (m.op === 'decor' || m.op === 'stash' || m.op === 'style' || m.op === 'breed') {
      if (!reach(p, home) && !(home && p.room?.id === home.id)) return err('Geh zu deinem Heim.')
      if (m.op === 'decor') {
        if(home.garden) return err('Ernte zuerst deinen Hausgarten.')
        perform(this, p, 'move')
        home.decor = ((home.decor || 0) + 1) % 3
        return
      }
      if (m.op === 'style') {
        perform(this, p, 'craft')
        home.style = (home.style + 1) % 3
        return
      }
      if (m.op === 'breed') {
        if (
          p.pets.length >= 6 ||
          p.pets.filter((t) => t === p.pets[0]).length < 2 ||
          !pay(p, { fish: 3 })
        )
          return err('Zwei Tiere der aktiven Art, drei Fische und ein freier Platz nötig.')
        p.pets.push(p.pets[0])
        roster(p)
        train(p, { key:'tame', points:1 })
        perform(this, p, 'vet')
        this.note(p, 'Nachwuchs im Stall!')
        return
      }
      if (!itemOK && k !== 'gold') return
      let [a, b] = m.out ? [home, p] : [p, home],
        n = k === 'gold' ? Math.min(10, amount(a, k)) : 1
      if (n && pay(a, { [k]: n })) {
        add(b, k, n)
        if (gear[k]) {
          // A house's own wear is a number. Keep item records in its separate store.
          const storage = { ...home.stockDetails, bag: home.bag }
          transferDetails(m.out ? storage : p, m.out ? p : storage, k, n)
          delete storage.bag
          home.stockDetails = storage
        }
        if (m.out && home.gallery && !home.bag[k]){
          for(const [slot,id] of Object.entries(home.gallery))
            if(id===k) delete home.gallery[slot]
          this.housing.refresh(home)
        }
        if (gear[k] && a === p) updateLoadout(p)
        perform(this, p, m.out ? 'loot' : 'handover')
      }
      return
    }
    if (m.op === 'pet') {
      if (!Number.isInteger(m.index) || !p.pets[m.index]) return
      if (m.release && (m.type !== p.pets[m.index] || m.xp !== (p.petProgress?.[m.index]?.xp || 0))) return
      perform(this, p, m.release ? 'release' : 'call')
      const [data] = roster(p).splice(m.index, 1)
      const [t] = p.pets.splice(m.index, 1)
      if (!m.release) {
        p.pets.unshift(t)
        p.petProgress.unshift(data)
        delete p.stabled
      } else if (!m.index) p.stabled = true
      resetCompanion(s)
      s.pet = null
      return
    }
    if (m.op === 'steal') {
      if (!this.rules.pvp) return err('Auf dieser Welt ist PvP ausgeschaltet.')
      const q = this.players.find((q) => q.id === m.id)
      if (!q || !this.connected(q.id) || !this.canPvP(p, q) || !reach(p, q) || !sight(p, q))
        return err('Nur bei anwesenden Fremden in der Wildnis bis 2,3 m.')
      if ((q.theftSafe || 0) > now || (p.stealAt || 0) > now)
        return err('Warte, bis wieder eine Gelegenheit entsteht.')
      const item = m.item ?? 'gold'
      if (!['gold', 'wood', 'ore'].includes(item))
        return err('Nur Gold, Holz und Eisenerz sind möglich.')
      const n = Math.min(
        amount(q, item),
        item === 'gold' ? 3 + Math.floor(rank(p, 'steal') / 20) : 1 + Math.floor(rank(p, 'steal') / 75),
      )
      if (!n) return err('Davon ist nichts zu holen.')
      reveal(this, p)
      s.next = now + 1200
      p.stealAt = now + 30000
      q.theftSafe = now + 120000
      this.engage(p)
      this.engage(q)
      p.bounty += 10
      changeKarma(this, p, -12, 'Diebstahl')
      add(q, item, -n)
      add(p, item, n)
      perform(this, p, 'steal', q)
      train(p, { key:'steal', points:available(p,'steal',now,600000,q.id) ? 6 : 1 })
      const what = n + ' × ' + names[item]
      this.note(q, p.name + ' stiehlt dir ' + what + '! Zwei Minuten vor Diebstahl geschützt.', 'bad')
      this.note(p, what + ' gestohlen. Kopfgeld steigt um 10.')
      return
    }
    if (m.op === 'cast') {
      this.cast(s, m.spell, m.id, m.point, m.heading, hiddenAttack)
      return
    }
    if (m.op !== 'act' || !Number.isInteger(m.key)) return
    let key = m.key
    const nearest = (arr, range) =>
      arr
        .filter((o) => (!m.id || o.id === m.id) && reach(p, o, range) && sight(p, o))
        .sort((a, b) => dist(p, a) - dist(p, b))[0]
    const avail = (o) => !this.instances.isSpent(p, o, now)
    const face = (o) => {
      p.a = Math.atan2(o.x - p.x, o.z - p.z)
    }
    if (key === 0) {
      if (typeof m.id==='string' && m.id.startsWith('raid/')) return this.events.use(s,m.id)
      if (typeof m.id === 'string' && m.id.startsWith('supply/'))
        return escortCart(this,s,{id:m.id.replace(/^supply\/(guide\/)?/,''),join:true})
      if (typeof m.id === 'string' && m.id.startsWith('delivery/')) return deliveryInteraction(this, p, m.id)
      if (typeof m.id==='string' && m.id.startsWith('scene/')) return interactEncounter(this,p,m.id,hiddenAttack)
      if (this.martial && !this.arena && !p.room && !p.instance) {
        if (m.id === markTrader.id && nearest([markTrader], tradeRange)) {
          face(markTrader)
          return s.send({ panel: 'bossShop' })
        }
        const teacher = nearest(instructors, 2.45)
        if (teacher && m.id) {
          face(teacher)
          return s.send({ instructor: teacher.id })
        }
      }
      const activeBoat = this.boats.active(p)
      if (activeBoat && activeBoat.fireUntil > now)
        return this.boats.extinguish(p, activeBoat, false)
      const burningBoat = this.boats.nearest(p, 5.2, (b) => b.fireUntil > now)
      if (burningBoat && (!m.id || m.id === burningBoat.id))
        return this.boats.extinguish(p, burningBoat, false)
      if (m.id) {
        const clickedBoat = this.boats.find(m.id)
        if (clickedBoat && dist(p, clickedBoat) <= 5.2) {
          if (clickedBoat.fireUntil > now) return this.boats.extinguish(p, clickedBoat, false)
          if (p.boat === clickedBoat.id) return this.boats.leave(p, false)
          return this.boats.board(s, clickedBoat.id)
        }
      }
      const site = !this.guiding(p) && chapters[p.crown?.stage]?.site
      if (
        site &&
        nearest(
          landmarks.filter((o) => o.title === site),
          2.45,
        )
      )
        return s.send({ panel: 'chronicle' })
      const o = nearest(
        [
          ...this.quests.people,
          ...this.db.loot.filter((o) => samePlane(p, o)),
          ...this.db.homes,
          ...localObjects(p, 10).filter(
            (o) =>
              [
                'venue',
                'hall',
                'seat',
                'relic',
                'sign',
                'palace',
                'tailor',
                'farm',
                ...(m.id ? ['wheat'] : []),
                'portal',
                'seal',
                'shrine',
                'inscription',
                'cellGate',
                'reliquary',
                'rescueOrder',
                'captive',
                'stall',
                'well',
                'herb',
                'tree',
                'rock',
                'ruin',
                'cache',
              ].includes(o.type) &&
              (!['rescueOrder', 'captive'].includes(o.type) || !this.guiding(p)) &&
              availableCell(p, o) && (avail(o) || this.elements.blazes[o.id]),
          ),
          ...this.mobs.filter((o) => o.hp > 0 && samePlane(p, o)),
        ],
        2.45,
      )
      if (!o) {
        if (!m.id) {
          if (activeBoat) return this.boats.leave(p, false)
          const nearBoat = this.boats.nearest(p, 4.4, (b) => this.boats.canBoard(p, b))
          if (nearBoat) return this.boats.board(s, nearBoat.id)
          if (fishing(p)) key = 6
          else return err('Nichts in Reichweite. Geh näher heran.')
        } else return err('Nichts in Reichweite. Geh näher heran.')
      } else {
        if (!species[o.type]?.dmg && !angry(o, p, now)) face(o)
        if (p.mount && !this.elements.blazes[o.id] && requiresFooting(o))
          return err('Steig zum Sammeln ab. Nutze die Pferdetaste.')
        if (['sign', 'relic', 'venue', 'hall', 'seat'].includes(o.type)) return visit(this, s, o)
        if (o.type === 'farm') return this.events.repair(s, pay)
        if (o.type === 'tree' && this.elements.blazes[o.id]) {
          if (p.sp < 8) return err('Du brauchst 8 Ausdauer zum Löschen.')
          p.sp -= 8
          s.next = now + 1200
          this.event(p, 'fish', o, undefined, { activity: 'extinguish' })
          return this.elements.extinguish(p, o)
        }
        if (o.type === 'npc') {
          perform(this, p, 'greet')
          if (o.id === 'mira') this.completeOnboarding(p, 'talk')
          return this.quests.offer(s, o)
        }
        const problem = lock(this, p, o)
        if (problem) return err(problem)
        if (['cellGate', 'reliquary', 'rescueOrder', 'captive'].includes(o.type))
          return cellAction(this, p, o, pay)
        if (o.type === 'seal') return awaken(this, p, o)
        if (o.type === 'shrine') return useShrine(this, p, o)
        if (o.type === 'inscription') return readInscription(this, p, o)
        if (o.type === 'portal') {
          if (p.boat) this.boats.leave(p, false, null)
          delete s.masterFloor
          const wasUnderground = !!depthAt(p)
          const destFloor = depthAt(o.dest)
          Object.assign(p, o.dest, { hidden: 0, mount: null })
          if (destFloor) {
            if (wasUnderground && p.instance) this.instances.ensure(p.instance, destFloor, p)
            else if (!wasUnderground) this.instances.enter(p, destFloor)
            found(this,p,'floors',destFloor.x)
            if(this.adventures) this.note(p,trials[destFloor.x][0],'gold')
            this.completeOnboarding(p, 'dungeon')
          } else {
            this.instances.leave(p)
          }
          Object.assign(s, { dx: 0, dz: 0, run: false, goal: null, pet: null })
          s.send({ reset: true, log: destFloor?.name || 'Zurück an der Oberfläche.', tone: 'sys' })
          this.event(p, 'recall')
          return
        }
        if (o.type === 'palace') return audience(this, s)
        if (o.type === 'tailor' || o.type === 'stall') perform(this, p, 'greet')
        if (o.type === 'tailor') return s.send({ panel: 'wardrobe' })
        if (o.type === 'stall') {
          s.send({ panel: 'market' })
          return
        }
        if (o.type === 'well') {
          this.completeOnboarding(p, 'well')
          Object.assign(p, max)
          this.event(p, 'heal', p, undefined, { activity: 'drink' })
          this.note(p, 'Der Mondbrunnen heilt dich.')
          return
        }
        if (o.type === 'house') {
          if (this.housing.access(p, o)) s.send({ panel: 'home' })
          else s.send({ panel: 'market', shop: o.id })
          return
        }
        if (o.type === 'cache') {
          if (!pay(p, { lockpick: 1 })) return err('Fertige einen Dietrich unter Handwerk an.')
          const gold = (o.vault ? depthAt(p).grade * 50 : 14) + Math.floor(rank(p, 'locks') * 0.6)
          const underground = depthAt(p)
          const items = { gold, rune: 1 }
          if (o.vault) {
            items.core = 1
            found(this,p,'vaults',underground.x)
            if (p.instance === 'solo:' + p.id) advanceDeed(this,p,'solo')
          }
          if (o.vault && this.runecraft) {
            const stone = runeDrop('vault', null, 1, null, this.runeRoll)
            if (stone) items[stone] = 1
          }
          train(p, { key:'locks', points:36 })
          rollScroll(items, underground ? 'depth' : 'chest')
          treasure(items, o.vault ? 'vault' : underground ? 'depthChest' : 'chest', this.lootRoll)
          martialLoot(this, items, underground ? 'depthChest' : 'chest')
          if (underground) this.teams.dungeonChest(p, o, items, o.vault ? 'Kronenschatz' : 'Dungeontruhe')
          else grant(this, p, items, 'Schatztruhe')
          this.instances.markSpent(p, o, now + recovery.cache)
          this.event(p, 'craft', p, undefined, { activity: 'locks' })
          return
        }
        if (o.type === 'loot') {
          if (o.until <= now) return err('Dieser Beutel ist nicht mehr verfügbar.')
          if (o.eventId && this.events.data.active?.id===o.eventId &&
              this.events.data.active.members.some(m=>m.hp>0)) return err('Wächter besiegen')
          if (!this.teams.collect(p, o)) return err('Diese Beute ist noch für ein Team reserviert.')
          perform(this, p, 'loot')
          this.db.loot.splice(this.db.loot.indexOf(o), 1)
          if (this.teams.rescue(p, o)) return
          if (
            o.ownerId &&
            o.ownerId !== p.id &&
            Object.values(o.bag || {}).some((n) => n > 0)
          )
            changeKarma(this, p, -15, 'Fremdes Gepäck geplündert')
          for (const [k, n] of Object.entries(o.bag)) {
            add(p, k, n)
            if (!o.ownerId) earned(p,k,n)
            if (o.ownerId !== p.id) markDrop(p,k,n)
            transferDetails(o, p, k, n)
          }
          if (o.eventId) {
            this.events.contribute(p, o)
            this.event(p, 'craft', p, undefined, { activity: 'loot' })
          }
          this.note(p, 'Beute · ' + contents(o.bag, names))
          return
        }
        if (o.type === 'ruin') {
          if (!pay(p, { ruby: 1 })) return err('Opfere ein Feuerherz aus einem Lindwurm.')
          grant(this, p, { gold: 125, armor: 1 }, 'Runensegen')
          this.event(p, 'craft', p, undefined, { activity: 'offering' })
          return
        }
        if (o.type === 'wheat') return this.farms.harvest(s, o)
        if (o.type === 'herb') return gatherHerb(this, s, o)
        key = species[o.type]?.dmg === 0 && !angry(o, p, now) ? 7 : { tree: 4, rock: 5 }[o.type] || 1
        m.id = o.id
      }
    }
    if (key === 2 || key === 3) {
      this.cast(s, key === 2 ? 'fire' : 'heal', m.id, undefined, m.heading, hiddenAttack)
      return
    }
    if (key === 1 && p.fortressUntil > now) return err('In der Schildfestung sind keine Angriffe möglich.')
    if (key === 1) return weaponAttack(this, s, m, pay, hiddenAttack)
    if (key === 8) {
      if (!ready(this, p, 'potion')) return
      if (p.hp >= max.hp) return err('Du bist bereits vollständig geheilt.')
      const record=s.demonstrate?.(s,'potion')
      if (!paySupplies(p, { potion: 1 }, pay, now)) return err('Keine Heiltränke mehr.')
      record?.()
      recharge(p, 'potion', now, 10)
      const n = Math.min(max.hp - p.hp, this.healing(p, potionPower(p, 'potion', max)))
      battleNote(this,p,'healed',n)
      p.hp += n
      this.event(p, 'heal', p, Math.ceil(n), { activity: 'drink' })
      s.next = now + 900
      return
    }
    if (key >= 4 && key <= 6) {
      if (p.mount) return err('Steig zum Sammeln ab. Nutze die Pferdetaste.')
      const item = ['wood', 'ore', 'fish'][key - 4]
      const level = rank(p, item)
      if (key === 6) {
        if (!fish(this, s)) return
        advanceDeed(this,p,'fish')
      } else {
        const energy = strokeCost[item]
        if (p.sp < energy) return err('Du brauchst ' + energy + ' Ausdauer je Hieb.')
        const o = nearest(
          localObjects(p, 6).filter((o) => o.type === (key === 4 ? 'tree' : 'rock') && avail(o)),
          2.45,
        )
        if (!o)
          return err(
            key === 4 ? 'Kein verfügbarer Baum in der Nähe.' : 'Keine verfügbare Eisenader in der Nähe.',
          )
        if (this.events.protects(o)) return err('Dieser Baum gehört zum geschützten Hain.')
        face(o)
        const required = strokes(level)
        const done = (s.work?.id === o.id && s.work.until > now ? s.work.done : 0) + 1
        p.sp -= energy
        s.next = now + 800
        s.exertedUntil = s.next
        this.event(p, item, o, undefined, {
          weapon: item === 'wood' ? 'axe' : 'pick',
          slot: 2,
          ms: 760,
          work: true,
        })
        if (done < required) {
          s.work = { id: o.id, done, required, until: now + 20000 }
          return
        }
        consumeNode(this, o)
        if (o.type === 'tree') this.timber[o.id] = { at: now, angle: Math.atan2(o.x - p.x, o.z - p.z) }
      }
      const n = yieldAmount(item, level, Math.random()) * this.rules.harvest
      add(p, item, n)
      earned(p,item,n)
      this.completeOnboarding(p, item)
      this.quests.collect(p, item, n)
      train(p, item)
      const reagent = { wood: 'resin', ore: 'shard', fish: 'dew' }[item]
      const extra = byproduct(item, level, this.gatherRoll())
      add(p, reagent, extra)
      earned(p,reagent,extra)
      this.note(p, '+' + extra + ' ' + names[reagent])
      this.note(
        p,
        '+' + n + ' ' + names[item] + ' · ' + skills[item] + ' ' + decimal(skillValue(p, item)),
      )
      s.next = now + 850
      return
    }
    if (key === 7) {
      const o = nearest(
        this.mobs.filter((o) => o.hp > 0 && (m.id || (species[o.type].tame && !o.elite && !o.eventId))),
        3.1,
      )
      if (!o) return err('Geh näher an ein Tier heran.')
      return attempt(this, s, o, pay)
    }
  }
  autoAttack(s) {
    const { p } = s, now = this.now
    const recovering = autoRecovering(s, now)
    if (p.flight || !(s.autoUntil > now) || s.pendingCast || s.art || s.saddle || s.taming || s.supplyJob ||
        s.away || s.sprinting || p.room || p.boat || p.hp <= 0 || p.fortressUntil > now ||
        p.stunnedUntil > now || p.hidden > now || concealed(this, p)) {
      delete s.autoAim
      return
    }
    // A target change can be lined up during recovery. Always revalidate at release.
    if (s.autoCheck > now) return
    s.autoCheck = now + 150
    const range = weapons[p.weapon].range * autoProfile(p).reach
    if ((p.weapon === 'magic' ? p.mp : p.sp) < attackCost(p, p.weapon) || swimming(p, this.elements.ice)) return
    const find = id => this.enemy(p, id, range, undefined, undefined, false, true)
    const rival = s.opponent?.until > now && s.opponent
    const foe = (s.autoFocus && find(s.autoFocus)) || (rival && rival.id !== s.autoFocus && find(rival.id)) || find()
    const acquiring = aiming(s, foe, now)
    if (!foe) return
    if (acquiring || recovering || s.next > now) {
      // Do not round the attack rate or the 700 ms aim time to the scan interval.
      const speed = autoProfile(p).still
      const ready = Math.max(s.next || 0, s.autoAim?.until || 0, now + (s.autoPace?.left || 0) / speed)
      s.autoCheck = Math.min(s.autoCheck, ready)
      return
    }
    weaponAttack(this, s, { id: foe.id }, pay)
    if (s.next > now) s.autoLock = s.next
  }
  // Drop only the attack's lock. The selected character stays on the HUD.
  attackId(p, id, range) {
    if (!id) return id
    const q = this.online.get(id)?.p || this.mobs.find(o => o.id === id) ||
      this.watch.posts.find(o => o.id === id) || this.farms.actors.find(o => o.id === id)
    // Keep protected or invalid locks invalid, without spending resources.
    if (q && !inFront(p, q) && this.enemy(p, id, range, undefined, q, true)) return undefined
    const dummy = practiceTargets.find(o => o.id === id)
    return dummy && !inFront(p, dummy) ? undefined : id
  }
  enemy(p, id, range, heading, locked, radial = false, auto = false) {
    const view = this.viewRange(p)
    const visible = q => (auto ? autoTarget(this, p, q) : radial || inFront(p, q)) && dist(p, q) < view && inWeather(this,p,q) && clearShot(this, p, q)
    if (p.room || (depthAt(p) && safe(p))) return null
    if (!id && !locked) {
      const attacker = this.aggressor(p, range, radial, auto)
      if (attacker) return attacker
    }
    const guard = this.watch.posts.find(
      (m) => this.watch.target(p, m) && (!id || m.id === id) && reach(p, m, range) && visible(m),
    )
    if (guard) return guard
    if (!this.arena) {
      const farmer = this.farms.actors.find(
        (m) =>
          (id ? m.id === id && (!auto || m.target === p.id) : m.type === 'farmer' && m.target === p.id && !Number.isFinite(heading)) &&
          this.farms.target(p, m) &&
          reach(p, m, range) &&
          visible(m),
      )
      if (farmer) return farmer
    }
    // A prepared attack retains one object. Avoid filtering the entire
    // spawn list every tick, and never accept a replacement with the same ID.
    const named = locked || (id && this.mobs.find(o => o.id === id))
    const pool = id ? (named && !named.name && (!locked || this.mobs.includes(named)) ? [named] : []) : this.mobs
    const choices = pool.filter(
      (o) => o.hp > 0 && reach(p, o, range) && samePlane(p, o) && (species[o.type].dmg || angry(o, p, this.now)),
    )
    const other = id && this.online.get(id)?.p
    if (other &&
        !other.trip && !other.room && other.hp > 0 && this.canPvP(p, other)) choices.push(other)
    if (!id && (this.arena || (auto && this.online.get(p.id)?.opponent?.until > this.now)))
      choices.push(...this.players.filter(q => !q.trip && !q.room && q.hp > 0 && this.canPvP(p, q)))
    return choices
      .filter((o) => {
        if ((id && id !== o.id) || !reach(p, o, range) || !visible(o)) return false
        if (auto && (o.pet || !this.hunts.canHit(p, o) || (o.elite === 'boss' && !o.target && !id))) return false
        if (id || !Number.isFinite(heading)) return true
        return onRay(p, o, Math.sin(heading), Math.cos(heading))
      })
      .sort((a, b) => dist(p, a) - dist(p, b))[0]
  }
  cast(s, key, id, point, heading, hidden = concealed(this,s.p), releasing = false, decision) {
    const { p } = s,
      now = this.now
    const err = (text) => this.note(p, text, 'bad')
    if(leagueLock(p,key)) return err(leagueLock(p,key))
    if (typeof key !== 'string' || !Object.hasOwn(spells, key)) return err('Unbekannter Zauber.')
    if (p.silencedUntil > now) return err('Durch Störschuss gesperrt.')
    const healingSpell = ['heal', 'lifeflow', 'spring', 'chorus', 'ward', 'light'].includes(key)
    if (!p.boat && swimming(p, this.elements.ice) && !healingSpell)
      return err('Beim Schwimmen kannst du nicht kämpfen. Nur Heilung ist möglich.')
    if (p.weapon !== 'magic') return err('Lege zuerst im Zauberbuch deinen Zauberstab an.')
    const spell = tuned(p,key,this.rules.spellBalance)
    const lifeCost = sacrifice(p,key)*maxima(p).hp
    if(lifeCost && p.hp-lifeCost<0.15*maxima(p).hp)return err('Zu wenig Leben für das Blutopfer.')
    if (p.fortressUntil > now && (spell.power || key==='bloodmark' || Object.hasOwn(zonesOfMagic, key))) return err('In der Schildfestung sind keine Angriffe möglich.')
    if (!p.book.includes(key)) return err('Lerne ' + spell.name + ' bei Alrik in Lichtfurt.')
    if (rank(p, 'magic') < spell.level) return err('Magie ' + spell.level + ' benötigt.')
    if (!ready(this, p, key)) return
    const lasting = Object.hasOwn(zonesOfMagic, key)
    const offensive = spell.power || lasting || key==='bloodmark'
    if (offensive) {
      if (!releasing && !groundArea(key)) id = this.attackId(p, id, spell.range)
      heading = shotHeading(p, heading)
      if (point && !inFront(p, point)) return err('Kein passendes Geländeziel in Reichweite.')
    }
    const field = point !== undefined
    const area = !field && groundArea(key)
    const foe = area ? areaAim(this, s, id, spell.range, heading, releasing)
      : offensive && !field ? this.enemy(p, id, spell.range, heading) : null
    if (area && releasing && id && !foe) return
    const freeArea = area && !foe
    if(key==='bloodmark' && !foe)return err('Wähle ein feindliches Ziel.')
    if (foe && !this.hunts.canHit(p, foe, true)) return
    const group = ['chorus', 'aegis'].includes(key) ? groupTargets(this, p, key) : null
    if (group && !group.length) return err('Kein passendes Team- oder Gildenziel im Umkreis von ' + groupReach + ' m.')
    if (!area && (spell.power || lasting) && !foe && !field && id)
      return err('Kein gültiges Ziel in Reichweite · ' + spell.range + ' m')
    const effect = lasting
      ? this.fields.prepare(p, key, spell.range, point, foe, heading)
      : field
        ? this.elements.target(p, key, point, spell)
        : null
    if ((field || lasting) && !effect) return err('Kein passendes Geländeziel in Reichweite.')
    if (key === 'recall' && p.lastHit && now - p.lastHit < 10000)
      return err('Rückkehr erst 10 Sekunden nach dem letzten Treffer möglich.')
    if (key === 'portal') {
      if (!p.team) return err('Für ein Teamportal brauchst du ein Team.')
      if (p.room || p.trip || p.jail || this.arena)
        return err('Hier lässt sich kein Teamportal öffnen.')
    }
    const healing = key === 'heal' || key === 'lifeflow'
    const singleSupport = healing || key === 'ward'
    const patient = singleSupport && id && id !== p.id ? this.online.get(id)?.p : p
    if (singleSupport) {
      const blocked = supportProblem(this, p, patient) || (key === 'ward' && patient.ward > now &&
        (patient === p ? 'Der Schild ist bereits aktiv.' : 'Auf dieser Figur wirkt bereits Mondschutz.'))
      if (blocked) return s.send({ log: spell.name + ' · ' + blocked, tone: 'bad', support: true })
    }
    const ench = activeEnchants(p)
    const manaCost = spellMana(spell, ench)
    if (p.mp < manaCost)
      return err(spell.name + ': Zu wenig Mana (' + Math.floor(p.mp) + '/' + manaCost + ').')
    const windup = this.martial && castTime(p, key, spell.windup != null ? {[key]:spell.windup} : this.duelTuning?.windup)
    if (windup && !releasing) {
      if (s.art) return
      if (!freeCombat(this, p) && !p.leagueFighter) {
        const short = Object.entries(spell.cost).filter(([id, n]) => availableSupply(p, id) < n)
        if (short.length) return err(spell.name + ': Fehlt ' + short.map(([id,n]) => n + ' × ' + (names[id] || id)).join(', ') + '.')
      }
      return prepareSpell(this, s, key, spell, windup, singleSupport ? patient : foe, point, heading, hidden)
    }
    const record = releasing ? decision : s.demonstrate?.(s, key, singleSupport ? patient : foe, point)
    if (!freeCombat(this, p) && !paySupplies(p, spell.cost, pay, now)) {
      const missing = Object.entries(spell.cost)
        .filter(([id, n]) => availableSupply(p, id) < n)
        .map(([id, n]) => n + ' × ' + (names[id] || id))
      return err(spell.name + ': Fehlt ' + (missing.join(', ') || 'Zutaten') + '.')
    }
    record?.()
    if (offensive) reveal(this, p)
    p.mp -= manaCost
    this.completeOnboarding(p, 'magic')
    const duelHeal = key === 'heal' && patient === p && p.duelUntil > now
    recharge(p, key, now, duelHeal ? Math.max(duelHealSeconds,spell.cooldown||0) : spell.cooldown ?? recoverySeconds[key])
    const pvpCast = !!(foe?.name || duelHeal || p.duelUntil > now)
    s.next =
      now +
      Math.round(
        Math.min(spell.delay, pvpCast ? 1100 : 1050) * (1 - rank(p, 'magic') * (pvpCast ? 0.0011 : 0.0022)),
      )
    if (releasing) s.next = Math.max(now + (this.duelTuning?.recovery ?? 350), s.next - windup)
    if (p.coldUntil>now) s.next+=240
    this.recordTrial?.(p,key)
    if(releaseMagic(this,p,key,spell,foe))return true
    if (lasting) return effect()
    if (freeArea) {
      // One-off area impacts have no primary victim. Use the same splash rules
      // at the displayed location, without redirecting the shot to a bystander.
      const aim = this.fields.ahead(p, heading, spell.range)
      const tier = armament(p, now).weapon?.tier || 0
      const duel = this.aggressor(p, spell.range)?.id
      const base = spellDamage(p, spell, now, tier) * ench.spellMult
      const pvp = (duel || this.arena) ? spellDamage(p, spell, now, tier, true) * ench.spellMult : 0
      const elem = spellElement[key]
      const radius = spell.radius + (key === 'blizzard' && spend(p, 'frost', now) ? 0.75 : 0)
      return this.projectiles.launch(p, key, aim, { radius }, () => {
        if (elem === 'fire') burnNest(this.events, p, aim)
        const effect = this.elements.plan(key, aim)
        effect?.(p)
        const area = { ...aim, key, r: radius, instance: p.instance }
        const targets = this.fields.targets({ area, owner: p, duel }).filter(m => clearShot(this, p, m))
        if (targets.length) {
          this.spellSplash(p, key, spell, aim, targets, m => attackFactor(p, m) *
            (m.name ? pvp * duelRange(p, m) : base * elementMultiplier(m.aspect || m.type, elem)))
          train(p, 'magic', 'evaluate')
        } else if (effect) train(p, 'magic')
      })
    }
    if (field || (spell.power && !foe)) {
      const aim = field ? { x: point.x, z: point.z } : freePoint(this, p, heading, spell.range)
      return this.projectiles.launch(p, key, aim, undefined, () => {
        if(spellElement[key]==='fire') burnNest(this.events,p,aim)
        const effect = this.elements.plan(key, aim)
        if (effect) {
          effect(p)
          train(p, 'magic')
        }
      })
    }
    if (foe) {
      if (!lands(this, p, foe, key, 'magic')) return
      const tier = armament(p, now).weapon?.tier || 0
      const exposed = !foe.name && foe.exposedUntil > now ? 1.35 : 1
      const elem = spellElement[key] || null
      const affMult = !foe.name && elem ? elementMultiplier(foe.aspect || foe.type, elem, false) : 1
      const darkAtk = !foe.name ? this.darkState(p, now).attackMult : 1
      const stone = activeStone(p,0)?.id
      const skillFactor = spellFactor(p,key,foe,now)
      const factor = attackFactor(p,foe) * skillFactor
      const basePvE = spellDamage(p, spell, now, tier) * ench.spellMult * exposed * affMult * darkAtk
      const pveRoll = rollDamage(basePvE * factor, p, 'magic', {
        pvp: false,
        varianceRoll: this.damageRoll(),
        critRoll: this.critRoll(),
      })
      const raw = pveRoll.damage
      let damage = raw
      let crit = pveRoll.crit
      if (foe.name) {
        const pvpRoll = rollDamage(spellDamage(p, spell, now, tier, true) * duelRange(p, foe) * factor, p, 'magic', {
          pvp: true,
          varianceRoll: this.damageRoll(),
          critRoll: this.critRoll(),
        })
        damage = Math.min(maxima(foe).hp * 0.35, pvpRoll.damage)
        crit = pvpRoll.crit
      }
      return this.projectiles.launch(p, key, foe, spell.radius ? {radius:spell.radius+(key==='blizzard'&&p.finish?.id==='frost'&&p.finish.until>now?0.75:0)} : undefined, () => {
        train(p, 'magic', 'evaluate')
        if (!foe.name && ['ice', 'bolt', 'blizzard', 'chain'].includes(key)) interruptWindUp(this, foe, p)
        if (!foe.name && foe.exposedUntil > this.now) this.event(p, 'counter', foe)
        if(elem==='fire') burnNest(this.events,p,foe)
        this.elements.plan(key, foe)?.(p)
        if (foe.name && foe.boat && ['fire', 'ring'].includes(key))
          this.boats.ignite(this.boats.find(foe.boat), p)
        if (foe.name) p.mp = Math.min(maxima(p).mp, p.mp + duelRefund(spell))
        const before = foe.hp
        this.spellImpact(p, key, foe, damage, raw, crit, stone, factor, hidden,spell)
        if (foe.name && disruptsFocus(key) && foe.hp > 0 && foe.hp < before) this.disruptFocus(foe, key)
        afterMagic(this,p,key,foe,Math.min(before,before-foe.hp),skillFactor,lifeCost)
        if (!foe.name && foe.hp > 0 && elem) {
          const status = applyElementStatus(this, p, foe, elem, raw, this.statusRoll ? this.statusRoll() : Math.random())
          if (status && status !== 'ice') this.event(foe, status, foe)
        }
      })
    }
    if (group) return groupSpell(this, p, key, group,spell.duration)
    if (key === 'ward') train(p, 'magic', 'spirit')
    else if (!healing && key !== 'spring') train(p, 'magic')
    const selfHeal = this.arena ? (spell.selfHeal ?? 100) / 100 : 1
    if (key === 'lifeflow') {
      // One stream per target, even across casters. Restart both clocks
      // only after the new cast has passed all checks and paid its costs.
      patient.lifeflow = {
        caster: p.id,
        power: healingPower(p, key, patient) * (attuned(p,'light')>=25?1.04:1) *
          (this.arena && patient === p ? selfHeal * (this.duelTuning?.selfStream ?? duelSelfStream) : 1),
        next: now + 1000,
        until: now + boostDuration(p,patient,spell.duration * 1000),
      }
      this.support(p, patient, 1)
      this.event(p, key, patient)
      if (patient !== p) this.note(patient, p.name + ' wirkt Lebensstrom auf dich.')
    } else if (key === 'heal') {
      const n = Math.min(
        maxima(patient).hp - patient.hp,
        lightHeal(this,p,patient,this.healing(patient, healingPower(p, key, patient))) * (patient===p?selfHeal:1),
        duelHeal ? duelHealLimit(p) : Infinity,
      )
      if (n > 0) train(p, 'heal', 'magic')
      this.support(p, patient, n, true)
      patient.hp += n
      this.event(p, key, patient, Math.ceil(n) || undefined)
      if (patient !== p && n > 0)
        this.note(patient, p.name + ' heilt dich um ' + Math.ceil(n) + ' Leben.')
      return n > 0
    } else if (key === 'disguise' || key === 'invisible') {
      if (key === 'disguise') {
        p.disguiseUntil = now + (spell.duration??90)*1000
        this.rankedAt = 0
      } else {
        if (this.martial) recharge(p, 'F19', now, 75)
        p.invisibleUntil = now + (spell.duration??12)*1000
        s.pet = null
        for (const m of this.mobs) if (m.target === p.id) m.target = null
      }
      for (const m of this.watch.posts) if (m.target === p.id) m.target = null
      p.watchUntil = 0
      this.event(p, key)
      this.note(p, spell.name + ' · '+(spell.duration??(key==='disguise'?90:12))+' Sekunden')
    } else if (key === 'ward') {
      delete patient.bloodShield
      patient.ward = now + boostDuration(p,patient,Math.round(((spell.duration??20)*1000 + rank(p, 'spirit') * 180) * actionPower(p, key)))
      this.support(p, patient, 1)
      this.event(p, key, patient)
      if (patient !== p) this.note(patient, p.name + ' wirkt Mondschutz auf dich.')
    } else if (key === 'light') {
      const until = now + spell.duration * 1000
      p.litUntil = Math.max(p.litUntil || 0, until)
      p.lightSpellUntil = Math.max(p.lightSpellUntil || 0, until)
      this.event(p, key, p)
      this.note(p, 'Laternenlicht · '+spell.duration+' s')
    } else if (key === 'portal') {
      const place = depthAt(p)?.name || zone(p)
      this.teams.openPortal(p, place, spell.duration)
      this.event(p, key, p)
      this.note(p, 'Teamportal geöffnet · '+spell.duration+' Sekunden (' + place + ').')
    } else if (key === 'recall') {
      this.instances.leave(p)
      Object.assign(p, { x: 0, z: 0 })
      Object.assign(s, { dx: 0, dz: 0, goal: null })
      s.send({ reset: true, log: 'Zurück in Lichtfurt.', tone: 'sys' })
      this.event(p, key)
    } else if (key === 'spring') {
      beginPrayer(this, p, spell.duration, selfHeal)
    }
  }
  spellImpact(p, key, foe, damage, raw, crit = false, stone, factor = 1, hidden = false, spell = spells[key]) {
    const now = this.now
    const extraSlow = attuned(p,'frost')>=10?100:0
    if(key==='blizzard'&&spend(p,'frost',now))spell={...spell,radius:spell.radius+0.75}
    if (key === 'ice') frostSlow(foe, key, now, (foe.elite ? 1500 : 4500)+extraSlow,(spell.pvpSlow??1900)+extraSlow)
    const rangedSpell = ['fire', 'ice', 'bolt', 'chain'].includes(key)
    this.event(
      p,
      'impact',
      foe,
      foe.name ? this.duelDamage(foe, damage, true, rangedSpell,p) : this.mobDamage(foe, damage),
      crit ? { crit: true } : undefined,
    )
    const center = { x: foe.x, z: foe.z }
    if (key === 'blizzard') frostSlow(foe, key, now, foe.elite ? 2000 : 6000,spell.pvpSlow)
    if (key === 'drain') {
      const before=p.hp
      p.hp = Math.min(
        maxima(p).hp,
        p.hp + this.healing(p,
          Math.floor(
            Math.min(
              2 * drainLimit(p),
              foe.hp,
              foe.name ? this.duelDamage(foe, damage, true, rangedSpell,p) : damage,
            ) / 2,
          )),
      )
      battleNote(this,p,'healed',p.hp-before)
    }
    const hpBefore = foe.hp
    this.hit(p, foe, damage, true, rangedSpell, false, 'magic', stone, {crit,hidden})
    if (key === 'ice' && this.war && foe.hp > 0 && foe.hp < hpBefore && foe.frostUntil > now &&
        attuned(p, 'frost') >= frostLance.points) {
      const ms = foe.name ? frostLance.playerMs : frostLance.monsterMs
      this.war.stun('ice', p, foe, Math.min(ms, foe.frostUntil - now))
    }
    if (!spell.radius) return
    const targets = (this.arena ? this.players : this.mobs)
      .filter(
        (m) =>
          m !== foe &&
          samePlane(p, m) &&
          this.hunts.canHit(p, m) &&
          m.hp > 0 &&
          (this.arena ? this.canPvP(p, m, true) : species[m.type].dmg) &&
          !safe(m) &&
          dist(center, m) <= spell.radius &&
          clearShot(this, center, m) &&
          clearShot(this, p, m),
      )
    this.spellSplash(p, key, spell, center, targets, m =>
      m.name ? damage : raw * (attackFactor(p, m) / factor), foe)
  }
  spellSplash(p, key, spell, center, targets, baseFor, foe) {
    const now = this.now
    const extra = targets
      .sort((a, b) => dist(center, a) - dist(center, b))
      .slice(0, key === 'chain' ? 3 : 8)
    for (const m of extra) {
      // Re-evaluate the execution bonus for each enemy without rerolling the primary hit.
      const splashBase = baseFor(m)
      const sRoll = rollDamage(Math.floor(splashBase * 0.75 * (key==='chain' && attuned(p,'storm')>=75 ? 1.05 : 1)), p, 'magic', {
        pvp: !!m.name,
        varianceRoll: this.damageRoll(),
        critRoll: this.critRoll(),
      })
      const splash = m.name ? Math.min(maxima(m).hp * 0.35, sRoll.damage) : sRoll.damage
      if (key === 'blizzard') frostSlow(m, key, now, m.elite ? 2000 : 6000,spell.pvpSlow)
      if (key === 'chain') {
        this.projectiles.launch(
          p,
          'jump',
          m,
          undefined,
          () => {
            this.event(p, 'impact', m, splash, sRoll.crit ? { crit: true } : undefined)
            this.hit(p, m, splash, true, false, true, 'magic')
          },
          [],
          foe,
        )
      } else {
        this.event(p, 'splash', m, splash)
        this.hit(p, m, splash, true, false, true, 'magic')
      }
    }
  }
  tick(dt, now = Date.now()) {
    this.now = now
    this.trading.tick()
    this.tickCount++
    if (this.tickCount % 1200 === 0) pruneNotes(this)
    if (this.tickCount % 10 === 0) this.cups.tick()
    this.teams.expire()
    if (!this.arena) {
      this.duels.tick(dt)
      this.agents.tick()
    }
    if(this.tickCount%20===0) expireContracts(this)
    if (this.tickCount % 1200 === 0) this.housing.tick()
    if (this.tickCount % 20 === 0)
      for (const id in this.timber) if (this.timber[id].at + 5000 < now) delete this.timber[id]
    this.bridges.tick(this.db.boats,now)
    this.elements.tick()
    if (!this.arena) {
      if (this.climate) this.elements.lightning()
      this.events.tick()
      this.hunts.tick()
    }
    this.war?.tick()
    this.hazards.tick()
    if (this.prayers.size) tickPrayers(this)
    this.fields.tick()
    this.quests.tick(dt)
    for (const {p,match} of this.online.values()) if (!match && !p.flight && p.quests?.length) advanceEncounter(this,p,dt)
    const homes = this.db.homes
    if (this.tickCount % 20 === 0) {
      this.teams.returnDue()
      this.db.loot = this.db.loot.filter((b) => b.until > now)
      for (const id in this.spent) if (this.spent[id] <= now) delete this.spent[id]
    }
    for (const s of this.online.values()) {
      const { p, dx, dz } = s
      if (s.areaHits && !(p.lastHit + 12000 > now)) delete s.areaHits
      if (p.flight && fly(this,s,dt)) {
        s.pet = null
        continue
      }
      if (this.adventures && !p.automated && this.tickCount % 20 === 0 && (p.room?.kind === 'inn' || s.performance))
        trackPerformance(this,s)
      observeProtection(this,s)
      if (s.supplyJob) advanceSupplies(this, s, pay)
      const traveling = !!s.art?.end
      if (s.art) advanceArt(this, s, pay)
      if (p.artLock && p.artLock <= now) delete p.artLock
      const pending = s.pendingCast
      if (pending && (p.death || s.match || p.hp <= 0 || p.trip || p.jail || s.saddle ||
          p.weapon !== (pending.weapon || 'magic') || pending.instance !== p.instance ||
          s.next !== pending.at || now - pending.at > castBufferMs))
        delete s.pendingCast
      if (p.death || s.match || (this.arena && p.hp <= 0)) continue
      if (p.wordState || (this.runecraft && this.tickCount % 20 === 0)) wordTick(this, p)
      if(p.mythPower) mythTick(this,p)
      if (p.lifeflow) pulseLife(this, p)
      if (p.hidePractice) checkHiding(p, now)
      if (s.pendingCast && now >= pending.at) {
        delete s.pendingCast
        this.handle(s, pending.message)
      }
      if (p.trip) {
        advanceTrip(s, now)
        continue
      }
      if (p.jail) {
        this.watch.release(s)
        continue
      }
      if (this.martial && (p.cloakUntil <= now || p.invisibleUntil <= now)) {
        p.hideBlockedUntil = Math.max(p.hideBlockedUntil || 0, (p.cloakUntil || p.invisibleUntil) + 8000)
        delete p.cloakUntil
      }
      if (p.invisibleUntil <= now) delete p.invisibleUntil
      if (p.disguiseUntil <= now) {
        delete p.disguiseUntil
        this.rankedAt = 0
      }
      if (p.pardonUntil <= now) delete p.pardonUntil
      if(this.martial&&!this.arena && !this.db.testProfiles?.[p.id] && !(s.checkMastery>now)){
        s.checkMastery=now+5000
        learnMastery(p)
        chooseAgent(p)
      }
      walking(p,now)
      ageSkills(this, p, dt)
      if (p.fire?.until <= now) delete p.fire
      if (s.saddle) finishSeat(this, s)
      const vessel = this.boats.active(p)
      const active = !traveling && !s.art?.end && !s.saddle && !(p.stunnedUntil > now || p.rootUntil > now) &&
        now - s.movingAt < 1600 && (dx || dz)
      const airborne = !vessel && leap(p, now) > 0
      const inWater = !vessel && !airborne && swimming(p, this.elements.ice)
      let gained = 0
      delete p.climbing
      const fighting = this.arena || combatTime(p, now) > 0
      const stride = active && fighting && !vessel && !inWater
        ? combatStride(p.a, s.goal ? s.goal.x - p.x : dx, s.goal ? s.goal.z - p.z : dz) : 1
      const sprint = active && stride === 1 && !inWater && (!vessel || vessel.helm === p.id) && s.run && p.sp > 1
      if (sprint && p.cloakUntil > now) reveal(this, p)
      s.sprinting = sprint
      if (p.wordState?.id==='path' && (!sprint || vessel || p.mount)) wordSprint(this,p,0)
      let distanceInWater = 0
      reconcile(p)
      if (vessel) {
        if (vessel.helm === p.id && active) {
          let vx = dx,
            vz = dz
          if (s.goal) {
            const d = dist(s.goal, vessel)
            if (d > 0) {
              vx = (s.goal.x - vessel.x) / d
              vz = (s.goal.z - vessel.z) / d
            }
          }
          let step = dt * boatSpeed(p, vessel, s.run, now)
          if (s.goal) step = Math.min(step, Math.max(0, dist(vessel, s.goal) - s.goal.stop))
          if (step > 0) {
            this.bridges.approach(vessel,vx,vz,now)
            const moved = moveBoat(vessel, vx * step, vz * step, this.elements.ice, this.db.boats)
            vessel.a = Math.atan2(vx, vz)
            p.a = vessel.a
            this.boats.placeCrew(vessel)
            if (moved > 0.01) s.movedAt = now
          }
        }
      } else if (active) {
        let vx = dx,
          vz = dz
        if (s.goal) {
          const d = dist(s.goal, p)
          if (d > 0) {
            vx = (s.goal.x - p.x) / d
            vz = (s.goal.z - p.z) / d
          }
        }
        const grade = slope(p, vx, vz)
        const pace = p.automated && !fighting && !inWater && !airborne && !p.mount && !sprint
          ? s.cruise ?? 1 : 1
        let step = dt * travelSpeed(p, inWater, sprint, now, grade, stride) * pace
        if (s.goal) step = Math.min(step, Math.max(0, dist(p, s.goal) - s.goal.stop))
        if (step > 0) {
          const before = { x: p.x, z: p.z }
          distanceInWater = move(p, vx * step, vz * step, nearby(p, homes), this.elements.ice)
          if (airborne) distanceInWater = 0
          else if (grade > 0.48 && !p.mount && !distanceInWater) {
            gained = Math.max(0, altitude(p) - altitude(before))
            if (gained > 0.001) p.climbing = true
            p.climbMeters = (p.climbMeters || 0) + gained
            if (p.climbMeters >= 3) {
              p.climbMeters -= 3
              climbPractice(p, altitude(p), now)
            }
          }
          if (distanceInWater > 0) {
            p.swimMeters = (p.swimMeters || 0) + distanceInWater
            if (p.swimMeters >= 4) {
              p.swimMeters -= 4
              train(p, 'swim')
              this.note(p, 'Schwimmen · ' + rank(p, 'swim') + '/100')
            }
            record(this, p, 'swim', null, distanceInWater)
          }
          const length = dist(p, before)
          if (this.climate && length > .001)
            this.climate.movement.set(p,{x:(p.x-before.x)/length,z:(p.z-before.z)/length,at:now})
          if (length && !vessel && !airborne) this.hunterFields?.moved(p, before)
          if (p.death || p.hp <= 0) continue
          if (length > 0.01) s.movedAt = now
          if (p.mount && !distanceInWater) {
            p.rideMeters = (p.rideMeters || 0) + length
            if (p.rideMeters >= 60) {
              p.rideMeters -= 60
              train(p, 'ride')
            }
          }
          if (sprint && !distanceInWater && length > 0) {
            if (!p.mount && p.wordState?.id==='path') wordSprint(this,p,length)
            s.ran = (s.ran || 0) + length
            if (s.ran >= 24) {
              s.ran = 0
              train(p, 'focus')
            }
          }
          if (p.hidden > now) {
            const last = Math.floor(p.sneak / 2)
            p.sneak += length
            if (last !== Math.floor(p.sneak / 2)) train(p, 'stealth')
            if (!sprint && p.hidePractice && p.sneak >= 4) checkHiding(p, now)
            if (sprint || p.sneak >= 4 + rank(p, 'stealth') * 0.23) p.hidden = 0
          }
          if (!fighting || inWater) p.a = Math.atan2(vx, vz)
        }
      }
      if (fighting) this.autoAttack(s)
      else if (s.autoLast || s.autoAim || s.autoPace) {
        delete s.autoLast
        delete s.autoAim
        delete s.autoPace
      }
      const currentTown = town(p)
      if (s.away || needsWatch(p,now,currentTown)) p.exposed=true
      else delete p.exposed
      if (currentTown) {
        p.visitedTowns ??= ['Lichtfurt']
        if (!p.visitedTowns.includes(currentTown.name)) {
          p.visitedTowns.push(currentTown.name)
          found(this,p,'towns',currentTown.name)
          this.note(p, 'Stadt entdeckt: ' + currentTown.name + ' (ab sofort per Reiserune erreichbar).', 'gold')
        }
      }
      if (p.litUntil) {
        if (p.litUntil <= now) {
          p.litUntil = 0
          this.note(p, 'Deine Fackel ist abgebrannt.')
        } else if (!vessel && !airborne && !(s.torchLandingUntil > now) &&
          (distanceInWater > 0 || swimming(p, this.elements.ice))) {
          const fromSpell = p.lightSpellUntil > now && p.litUntil <= p.lightSpellUntil
          if (!fromSpell) p.torchLeft = Math.max(0, p.litUntil - now)
          p.litUntil = 0
          p.lightSpellUntil = 0
          this.note(p, fromSpell ? 'Im Wasser erlischt dein Laternenlicht.' : 'Im Wasser erlischt deine Fackel.')
        }
      }
      if (
        p.mount &&
        (distanceInWater > 0 ||
          (!airborne && swimming(p, this.elements.ice)) ||
          depthAt(p) ||
          ridingLimit(p, rideables[p.mount]))
      ) {
        p.mount = null
        this.note(p, 'Abgestiegen. Dein Pferd ist im Stall.')
      }
      record(this, p, 'visit')
      this.quests.explore(p)
      inspectTown(this, p)
      const max = maxima(p)
      const regen = regeneration(p, max)
      // A swing consumes its full recovery interval, including the final hit.
      // Running or swimming while working still costs stamina.
      const rest = Math.min(dt, Math.max(0, (now - (s.exertedUntil || 0)) / 1000))
      const change =
        distanceInWater > 0
          ? -distanceInWater * (1.6 - 0.009 * rank(p, 'swim'))
          : gained > 0
            ? -gained * (2 - rank(p, 'climb') * 0.011)
            : sprint
              ? -dt * (vessel ? 4 : sprintCost(p))
              : rest * (inWater ? regen.floating : regen.sp * (this.war?.banner(p) ? 1.5 : 1))
      p.sp = Math.min(max.sp, Math.max(0, p.sp + change))
      p.mp = Math.min(max.mp, p.mp + dt * regen.mp)
      const natural = !p.lastHit || now - p.lastHit > 8000 ? regen.hp : 0
      const elixir = p.renewal > now ? potionPower(p, 'renewal', max) : 0
      p.hp = Math.min(max.hp, p.hp + this.healing(p, dt * (natural + elixir)))
      tickCompanion(this, s, dt)
    }
    this.boats.tick(dt)
    this.projectiles.tick()
    this.watch.tick(dt)
    this.instances.tick()
    if (!this.arena) this.farms.tick(dt)
    if (!this.arena && this.tickCount % 5 === 0)
      for (const s of this.online.values()) {
        if (s.match) continue
        this.dialogue.checkTalk(s)
        if (now >= s.greetAt) this.dialogue.greet(s)
      }
    const players = this.players.filter((p) => !invisible(p, now))
    const visionScale = players.map(p => 1 - runePower(p, 'shadow'))
    for (const m of this.mobs) {
      if (m.eventId && m.eventId !== this.events.data.active?.id) continue
      if (m.hp <= 0) {
        this.teams.contributions.reset(m)
        if (!m.elite && !m.eventId && !m.ambush && now >= m.returnAt &&
            (!m.herd || placeHerd(this,m)))
          Object.assign(m, {
            ...m.base,
            hp: m.max,
            target: null,
            retaliation: null,
            chase: null,
            homeward: null,
            returnUntil: 0,
            packUntil: 0,
            alertAt: 0,
            warnUntil: 0,
            warned: null,
            rushReady: 0,
            goal: null,
            weak: 0,
            weakBy: null,
            tauntReady: 0,
            peace: 0,
            anger: null,
            tameGrace: null,
            trust: null,
            flight: null,
            slow: 0,
            attackAt: 0,
            attacks: 0,
            techAt: 0,
            phase: 1,
            burn: null,
            bleed: null,
            windedUntil: 0,
            exposedUntil: 0,
            windupUntil: 0,
            counterTurns: 0,
            maneuver: undefined,
          })
        continue
      }
      for (const dotKey of ['burn', 'bleed']) {
        const dot = m[dotKey]
        if (!dot) continue
        if (now >= dot.next && m.hp > 0) {
          dot.next += 1000
          const caster = this.players.find((pl) => pl.id === dot.by)
          this.event(m, dotKey, m, dot.dmg)
          if (caster) this.hit(caster, m, dot.dmg, dotKey === 'burn', false, true)
          else {
            if (m.elite === 'boss' && dot.dmg > 0) m.hurtAt = now
            m.hp = Math.max(0, m.hp - dot.dmg)
            if (m.herd && !m.hp) {
              m.returnAt = now + m.seconds * 1000
              restHerd(this,m)
            }
            if (dot.dmg > 0 && (m.elite || m.hp <= 0)) this.combatStats.damage(m,this.teams.characters.get(dot.by))
          }
        }
        if (now >= dot.until || m.hp <= 0) m[dotKey] = null
      }
      if (this.monsterAI?.enabled && (!m.target || m.hp <= 0 || m.homeward || m.peace > now)) this.monsterAI.forget(m)
      if (m.hp <= 0) continue
      const worldBoss = m.elite === 'boss'
      if (worldBoss ? bossRecovering(m, now) :
          (m.elite || m.eventId) && m.hurtAt && m.hurtAt + 18000 < now && m.hp < m.max && !m.target) {
        if (worldBoss) recoverBoss(this, m, dt)
        else m.hp = Math.min(m.max, m.hp + this.healing(m, Math.max(1, Math.floor(m.max * dt * 0.05))))
        if (m.hp === m.max) {
          this.teams.contributions.reset(m)
          if (this.martial && worldBoss) {
            m.phase = 1
            m.pattern = m.counterTurns = 0
          }
        }
      }
      if (m.stunnedUntil > now || this.war?.flee(m, dt)) continue
      if (taunted(m, now)) {
        const owner = this.online.get(m.target)
        if (!owner || owner.away || owner.match || owner.p.room || owner.p.trip || owner.p.death ||
            owner.p.jail || !samePlane(owner.p, m) || dist(owner.p, m) > 14 ||
            owner.p.hidden > now || invisible(owner.p, now) || safe(owner.p) || !clearShot(this, m, owner.p)) {
          delete m.retaliation
          m.target = null
        }
      }
      if (!m.eventId && !m.ambush && !m.chase && !m.homeward && !players.some((p) => samePlane(p, m) && dist(p, m) < 52)) {
        // Field damage never grants the pursuit sprint. Give a straggler
        // bounded time to finish its normal walk home when the area sleeps.
        m.retaliation = m.target = null
        if (!(m.returnUntil > now) || dist(m, m.base) <= 3) continue
        if (!(m.rootUntil > now)) pursue(this, m, m.base, null, dt * 0.85)
        continue
      }
      if (react(this, m, dt)) continue
      if (m.peace > now) {
        m.target = m.chase = m.homeward = null
        continue
      }
      if ((m.chase || m.homeward) && returning(this, m, dt)) continue
      const kind = species[m.type]
      // Changing focus must not extend a boss's chase after the party withdraws.
      const vision = m.eventId ? 37 : m.elite ? 19 : 13
      const visible = players.filter(
        (p, index) =>
          !p.death &&
          samePlane(p, m) &&
          !(p.hidden > now) &&
          Math.abs(p.x-m.x)<48 && Math.abs(p.z-m.z)<48 &&
          // A moving archer may already be beyond weapon range when the shot lands.
          dist(p, m) < (m.chase?.id === p.id
            ? longestShot + 10
            : m.elite !== 'boss' && retaliating(m, p, now)
              ? m.eventId ? vision : longestShot + 3
              : awareness(this,m,p,vision * visionScale[index])) &&
          inWeather(this,m,p) &&
          (m.eventId && retaliating(m, p, now) ? sight(m, p) : clearShot(this, m, p)),
      )
      if (kind.dmg && !(m.callAt > now)) {
        if (
          visible.length &&
          !m.target &&
          visible.every((q) => safe(q) || dist(q, m) >= 7.8)
        )
          this.cry(m, 'idle')
        m.callAt = now + 8000 + Math.random() * 8000
      }
      const valid = (q) => {
        if (safe(q) || (this.martial && m.elite && !this.hunts.canHit(q, m))) return false
        if (m.ambush && !intercept(this,m,q)) return false
        if (m.chase?.id === q.id)
          return m.chase.until > now || dist(m, q) < 9
        const answering = retaliating(m, q, now)
        if (kind.aquatic || kind.amphibious) {
          if (q.boat) return answering && (!(m.level > 1) || dist(q, m.base) <= 42)
          if (kind.aquatic && !answering && !swimming(q, this.elements.ice)) return false
        }
        if (answering) return !(m.level > 1) || dist(q, m.base) <= 42
        if ((m.rangeId || m.elite) && road(q.x, q.z) <= 0.4) return false
        return (
          !(m.level > 1) ||
          (Math.hypot(q.x, q.z) >= startingRadius && dist(q, m.base) <= (m.elite ? 42 : 21))
        )
      }
      const q = m.anger
        ? visible.find(
            (q) =>
              angry(m, q, now) &&
              !safe(q) &&
              (retaliating(m, q, now) || (dist(m, q) < 9 && dist(m, m.base) < 15)),
          )
        : chooseTarget(this, m, visible, valid)
      if (m.chase && !q) {
        lostTarget(this, m, players.find((p) => p.id === m.chase.id), dt)
        continue
      }
      if (m.chase && m.chase.id !== q?.id) m.chase = null
      if (q) this.engage(q)
      if (q && m.type === 'warden') this.hazards.challenge(m, q)
      if (q && !m.target) {
        this.cry(m, 'alert')
        rally(this, m, q)
      }
      if (this.monsterAI?.enabled && m.target !== q?.id) this.monsterAI.forget(m)
      focusOn(m, q, now)
      if (m.retaliation && (!q || !retaliating(m, q, now))) delete m.retaliation
      if (!q && m.ambush) {
        attackDriver(this,m,dt)
        continue
      }
      if (!q && m.eventId) {
        this.events.march(m, dt)
        continue
      }
      if (!q && (!m.goal || now > m.roamUntil)) {
        const a = Math.random() * 6.28,
          r = Math.random() * 3
        m.goal = m.herd ? graze(this,m) : { x: m.base.x + Math.sin(a) * r, z: m.base.z + Math.cos(a) * r }
        m.roamUntil = now + 3000 + Math.random() * 6000
      }
      if (m.windupUntil > now) continue
      const d = dist(m, q || m.goal)
      let chase = m.chase && chaseMove(m, q, d, now)
      if (chase && this.combatAI && !this.monsterAI?.enabled) chase = this.combatAI.chase(m, q, d, now, chase)
      if (chase && this.martial && counter(this, m, q, d)) continue
      const tactic = q && this.monsterAI?.enabled && this.monsterAI.order(m, q, d, visible, valid)
      if (tactic?.hold) continue
      const covered = q && m.eventId && retaliating(m, q, now) && !clearShot(this, m, q)
      const retreat = !tactic && q && !covered && kind.range && d < kind.range * 0.46 && m.attackAt > now + 350
      if (tactic?.force || covered || (retreat && !(m.rootUntil > now)) || d > (q ? kind.range || 1.52 : 0.15)) {
        const slowScale = this.martial && m.elite ? (m.elite === 'boss' ? 0.25 : 0.60) : 1
        const pace = 1 - (m.slow > now ? 0.55 : m.caltropsUntil > now ? 0.50 : 0) * slowScale
        if (q && m.eventId && !kind.range && !retreat && d>5 && !(m.surgeReady>now) &&
            (m.warnUntil>now || retaliating(m,q,now))) {
          m.surgeUntil=now+1600
          m.surgeReady=now+6500
        }
        const step = dt * (q ? m.surgeUntil>now ? 6.6 : chase?.speed || kind.speed || 3.5 : 0.85) * pace * (retreat ? 0.55 : 1)
        const destination = tactic?.dest || chase?.dest || q || m.goal
        const stride = tactic?.force ? Math.min(step, dt * (kind.speed || 3.5) * pace) : step
        pursue(this, m, destination, q, tactic?.dest ? Math.min(stride, dist(m, destination)) : stride, retreat)
        if (m.pathPrints) rememberStep(m)
      } else if (q) {
        m.a = Math.atan2(q.x - m.x, q.z - m.z)
        if (now < m.attackAt) continue
        const strike = m.strike ?? (kind.dmg || (mounts[m.type] ? 8 : 4)),
          pierce =
            m.elite === 'boss'
              ? 0.55
              : kind.dungeonBoss
                ? 0.45
                : m.eventId
                  ? 0.35
                  : m.elite
                    ? 0.34
                    : m.grade
                      ? (m.grade - 1) * 0.09 + 0.05
                      : m.level >= 2
                        ? (m.level - 1) * 0.1
                        : 0
        const special = !(m.silencedUntil > now) && windUp(this, m, q, strike)
        this.cry(m, special ? 'special' : 'attack')
        if (special) continue
        const attack = () => {
          if (kind.range && m.smokeUntil > this.now && this.attackRoll() < 0.40) return
          if (this.war?.dodge(q, !!kind.range, false)) return
          if (kind.slow && !(q.willUntil > this.now)) q.slow = this.now + hinder(q,kind.slow,false)
          if (m.type==='spider' && m.eventId && !(q.immunityUntil>now) && !(q.willUntil>now))
            q.infectedUntil=now+4000
          if (m.type === 'dragon' && (!m.power || m.power==='fire')) {
            this.elements.plan('fire', q)?.(m)
            if (q.boat) this.boats.ignite(this.boats.find(q.boat), m)
          }
          if (m.chase?.tier && m.chase.id === q.id) m.chase.shots = 0
          const dealt = this.hurt(q, strike, m, kind.magic, pierce, !!kind.range)
          this.event(m, kind.range ? 'impact' : 'bite', q, dealt)
        }
        if (kind.range)
          this.projectiles.launch(m, m.type === 'dragon' && (!m.power || m.power==='fire') ? 'fire' : 'bolt', q, undefined, attack)
        else attack()
        m.attackAt = now + (kind.delay || 1300) * (m.elite === 'boss' && m.hp < m.max / 2 ? 0.78 : 1)
      }
    }
    this.hunterFields?.tick()
    for (const s of this.online.values()) {
      if (s.away && this.tickCount % 10 === 0) quietLeave(this,s)
      if (s.search) tendSearch(this,s)
      if (s.taming) tendAnimal(this, s)
      if (s.work?.kind === 'fish') tendLine(this, s)
    }
  }
  hasTrack(s) {
    if (s.p.room || this.arena) return false
    if (s.tracksAt > this.now) return s.hasTrack
    const p = s.p,
      bonus = rank(p, 'track')
    s.hasTrack = this.mobs.some(
      (o) =>
        o.hp > 0 &&
        (species[o.type]?.track ?? 0) <= bonus &&
        dist(p, o) < (mounts[o.type] && !p.steeds.includes(o.type) ? 50 + bonus * 1.5 : 30 + bonus),
    )
    s.tracksAt = this.now + 750
    return s.hasTrack
  }
  trail(s) {
    const t = s.trail
    if (!t) return
    const o = t.cache ? t : this.mobs.find((o) => o.id === t.id && o.hp > 0)
    if (
      !o ||
      s.p.room ||
      t.zone !== depthAt(s.p)?.x ||
      depthAt(o)?.x !== t.zone ||
      this.now >= t.until ||
      (t.cache && this.instances.isSpent(s.p, t))
    ) {
      delete s.trail
      return
    }
    if (t.path) {
      if (t.path !== o.pathPrints) { delete s.trail; return }
      return readPrints(s,o)
    }
    return { name: t.name, x: o.x, z: o.z, cache: t.cache, until: t.until }
  }
  sendSnapshot(s) {
    const frame = this.snapshot(s)
    // Keep discoveries even under backpressure. Retry the full chart on the
    // next writable tick, including when the very first snapshot was dropped.
    if (s.send(frame) === false && frame.survey) s.chart.refresh = 0
  }
  viewRange(p) {
    if(this.leagueRoom) return 2 * this.leagueRoom.r
    return p.room
      ? 30
      : depthAt(p)
        ? visibility(p, this.now)
        : 48 - darkness(this.now) * (burning(p, this.now) ? 18 : 35)
  }
  scout(p) {
    if (!this.martial || !(p.scoutUntil > this.now)) return
    const points = this.hunterFields.scout(p)
    const visible = q => q.hp > 0 && dist(p, q) <= 25 && samePlane(p, q) && inWeather(this,p,q) && clearShot(this, p, q)
    if (!this.arena) for (const m of this.mobs)
      if (species[m.type]?.dmg && visible(m) && this.hunts.canHit(p, m)) points.push({ x: m.x, z: m.z })
    for (const q of this.players)
      if (visible(q) && this.canPvP(p, q)) points.push({ x: q.x, z: q.z })
    return points
  }
  snapshot(s) {
    if (s.match) return this.duels.snapshot(s)
    const { p } = s
    if (!this.arena) checkDrops(p)
    const range = this.viewRange(p)
    const near = (o) => samePlane(p, o) && dist(p, o) < range && inWeather(this,p,o) && (!depthAt(p) || sight(p, o))
    const bench = benchPose(s)
    const guided = this.guiding(p)
    const entities = (p.room?.royal ? court : this.quests.people)
      .filter(near)
      .map(({ phase, ...n }) => {
        if(this.adventures && !guided && !n.court) n.offer=hasOffer(p,questPatrons.find(o=>o.id===n.id),this.now)
        return n
      })
    if(this.adventures && depthAt(p)) {
      for(const z of this.hazards.zones)
        if(z.shade!==undefined && near(z)) entities.push({x:z.x,z:z.z,a:z.a||0,
          id:'echo/'+z.until+'/'+z.x+'/'+z.z,part:'shade',index:z.shade,weapon:z.echoWeapon,type:'encounter'})
    }
    if(!guided) this.events.show(p,entities,near)
    if(this.adventures) showStable(this,p,entities,near)
    if (guided && p.onboarding?.delivery) showDelivery(this, p, entities, near)
    if (this.martial && !this.arena && !p.room && !p.instance) {
      if (this.runecraft) for (const station of runeStations) if (near(station)) {
        const lastHit = s.runeHit?.id === station.id && this.now - s.runeHit.at < 1000 ? s.runeHit.at : undefined
        entities.push({ ...station, lastHit })
      }
      if (near(markTrader)) entities.push({ ...markTrader })
      for (const teacher of instructors) if (near(teacher)) entities.push({ ...teacher, instructor: true })
      for (const target of practiceTargets) if (near(target))
        entities.push({ ...target, ...p.artPractice?.[target.id] })
    }
    for (const session of this.online.values()) {
      const { p: q, pet, away, invite, work, saddle, match } = session
      const hidden = concealed(this, q)
      if (match || q.death || !near(q) || (q !== p && ((hidden && !detects(this, p, q)) || q.jail))) continue
      const seat = benchPose(session)
      entities.push({
        id: q.id,
        x: seat?.x ?? q.x,
        z: seat?.z ?? q.z,
        a: seat?.a ?? q.a,
        type: 'player',
        away: !!away,
        automated: q.automated || undefined,
        crown: this.db.league?.wallet[q.id]?.equipped,
        duelBlocked: s.lobby ? this.duels.obstacle(s, session) : undefined,
        bossTruce: this.hunts.truce(q) || undefined,
        teamTruce: (!this.arena && this.teams.protectedPair(p, q)) || undefined,
        hostile: ((this.arena || (s.underAttackUntil > this.now && session.attacks?.get(s) > this.now && !away)) &&
          this.canPvP(p, q)) || undefined,
        side: this.arena ? q.team : undefined,
        grouped: q.team ? true : undefined,
        guildmate: guildmates(p, q) || undefined,
        guilded: q.guild && p.guildRank >= 3 ? true : undefined,
        invited:
          invite?.owner === p.id && invite.team === p.team && invite.until > this.now ? true : undefined,
        vehicle: q.trip?.kind,
        innSeat: q.room?.kind === 'inn' ? session.innSeat : seat?.id,
        boat: q.boat || undefined,
        cooldowns: leap(q, this.now) ? { leap: q.cooldowns.leap } : undefined,
        sprinting: session?.sprinting || undefined,
        climbing: q.climbing,
        swimming: !q.trip && !q.boat && !leap(q, this.now) && swimming(q, this.elements.ice),
        angling: work?.kind === 'fish' || undefined,
        activity: visibleAction(session, this.now),
        sneaking: q.hidden > this.now ? q.hidden : undefined,
        name: q.name,
        honor: earnedTitle(q.deeds,q.distinction) ? distinctions[q.distinction][0] : q.honor,
        color: q.color || 0,
        look: q.look,
        outfit: q.outfit,
        ward: q.ward > this.now ? q.ward : undefined,
        aegis: q.aegis > this.now ? q.aegis : undefined,
        ...visibleFrost(q, this.now),
        prayerUntil: this.prayers.get(q)?.until,
        lifeflowUntil: q.lifeflow?.until > this.now ? q.lifeflow.until : undefined,
        hp: q.hp,
        max: maxima(q).hp,
        bounty: q.bounty,
        karma: q === p ? p.karma : shownKarma(q, this.now),
        veiled: hidden || undefined,
        pathGlow: !hidden && q.hp > 0 && (q === p || dist(p,q) <= 23) ? pathGlow(q) : undefined,
        detected: (hidden && q !== p) || undefined,
        mount: q.mount,
        flight: q.flight && { height:q.flight.height, ready:q.flight.ready },
        saddle,
        lit: burning(q, this.now),
        ...equipmentView(q),
        weapon: q.weapon,
      })
      if (pet && !q.flight && !hidden && !away && !q.room && !q.trip && !q.stabled && q.hp > 0 && q.pets[0] === pet.type) {
        const feeding = visibleAction(session, this.now)
        entities.push({
          ...pet,
          pet: true,
          feeding: feeding?.kind === 'vet' ? feeding.start : undefined,
        })
      }
    }
    if (!p.room && !this.arena)
      for (const m of this.farms.actors)
        if (m.hp > 0 && near(m)) entities.push(this.farms.describe(p, m))
    if (!p.room)
      for (const m of this.watch.posts) if (m.hp > 0 && near(m)) entities.push(this.watch.describe(p, m))
    for (const m of this.mobs)
      if (m.hp > 0 && near(m)) {
        const { x, z, type, a, hp, id, max } = m
        entities.push({
          x,
          z,
          type,
          a,
          hp,
          id,
          max,
          ...visibleFrost(m, this.now),
          hostile: angry(m, p, this.now) || undefined,
          level: m.level,
          eventId: m.eventId, ram:m.role==='ram'||undefined, aspect:m.aspect, airUntil:m.airUntil>this.now?m.airUntil:undefined,
          elite: m.elite,
          title: m.title,
          tauntedUntil: taunted(m, this.now) ? m.retaliation.until : undefined,
          tauntedByMe: (taunted(m, this.now) && m.target === p.id) || undefined,
          tauntReady: m.tauntReady > this.now ? m.tauntReady : undefined,
          pacified: m.peace > this.now || undefined,
          discord: (m.weakBy && m.weak > this.now) || undefined,
          rushAt: m.chase?.rushAt > this.now ? m.chase.rushAt : undefined,
          windup:
            m.windupUntil > this.now
              ? {
                  until: m.windupUntil,
                  delay: m.windupDelay,
                  kind: m.windupKind,
                  tech: m.windupTech,
                  maneuver: m.maneuver,
                }
              : undefined,
          exposed: m.exposedUntil > this.now ? m.exposedUntil : undefined,
        })
      }
    return {
      state: true,
      guided,
      voyage: guided ? undefined : voyageView(this, p),
      cup: this.cups.view(s),
      innShow: p.room?.kind === 'inn' ? this.db.innShows?.[p.room.station] : undefined,
      innChat: p.room?.kind === 'inn' ? s.innChat : undefined,
      innSeat: p.room?.kind === 'inn' ? s.innSeat : bench?.id,
      testing: this.db.testProfiles?.[p.id] ? true : undefined,
      animal: offer(this, s),
      supplyJob: s.supplyJob, supplyHistory: supplyHistory(p),
      taming: s.taming,
      canCook: this.canCook(p) || undefined,
      saddle: s.saddle,
      combat: combatTime(p, this.now),
      protectedTrees: this.events.data.active?.lanes?.filter(l => !l.lost).map(l => l.id),
      wolfGround: p.onboarding?.active && !p.onboarding.done && !p.onboarding.dismissed ? this.wolfGround : undefined,
      work: s.work?.until > this.now && !(this.spent[s.work.id] > this.now) ? s.work : undefined,
      party: this.teams.snapshot(s),
      nearbyPlayers: this.teams.nearbyPlayers(s),
      nearbyTeams: this.teams.nearbyTeams(s),
      effects: this.teams.effects(p),
      warnings: this.hazards.zones.filter(
        (o) => samePlane(p, o) && (near(o) || dist(p, o) <= Math.max(o.r || 0, o.length || 0) + (o.counter ? 10 : 0)),
      ),
      boss: this.hunts.snapshot(p),
      nearRevival: activeBattle(this,p.death) ? p.death.battle.readyAt : undefined,
      bossTruce: this.hunts.truce(p) || undefined,
      truceUntil: this.hunts.data.truce?.until,
      trail: this.trail(s),
      herbClue: s.herbClue?.until > this.now && !p.room && !depthAt(p) ? s.herbClue : undefined,
      canTrack: this.hasTrack(s) || undefined,
      shopStock: (() => {
        if (p.room?.venue) {
          const v = venues.find((o) => o.id === p.room.venue)
          if (v && trades[v.kind]) return this.shops.stockFor(v.id, v.kind, this.now)
        }
        if (!p.room) {
          const nearStall = markets.find((o) => reach(p,o,3.8) || dist(p,o)<5)
          if (nearStall) return this.shops.stockFor('market:' + nearStall.id, 'market', this.now)
        }
        return undefined
      })(),
      academyMedals: p.academyMedals,
      rematch: !this.arena&&s.rematch?.until>this.now?s.rematch.id:undefined,
      arenaBlock: this.arena ? undefined : this.duels.reason(s),
      queueBlock: this.arena || s.ticket ? undefined : this.duels.league.reason(s),
      inviteWait: s.inviteAfter > this.now || undefined,
      drillWait: s.drillAfter > this.now || undefined,
      lobby: this.duels.describe(s),
      league: this.arena ? undefined : this.duels.league.describe(s),
      survey: this.arena ? undefined : explore(this, s),
      buildProblem:
        p.room || this.homesOf(p).length >= maxHomes ? undefined : this.buildProblem(plot(p)),
      boatProblem:
        p.room || p.boat || this.boats.of(p).length >= maxBoats
          ? undefined
          : boatSiteProblem(p, this.db.boats, this.elements.ice),
      worldEvent: this.events.snapshot(p),
      rules: this.rules,
      runecraft: this.runecraft || undefined,
      weather: p.room ? 'sun' : depthAt(p) ? 'cave' : this.weatherAt(p),
      windHint: this.climate && p.hidden>this.now ? Math.round(alongWind(this,p)) || undefined : undefined,
      climate: this.climate?.at(p) || undefined,
      now: this.now,
      prayerUntil: this.prayers.size ? prayerUntil(this, p) : undefined,
      me: bench || p.sharing || p.botany || p.lastTripLog || (p.death && s.defeatReview) || p.contacts || p.savedKits || p.deeds || p.voyage || p.cupResult || freeCombat(this, p)
        ? { ...p, ...(bench && { x: bench.x, z: bench.z, a: bench.a }), sharing:undefined, lastTripLog:undefined, defeatReview:p.death?s.defeatReview:undefined, contacts: undefined, savedKits: undefined, botany: undefined, deeds: undefined, voyage: undefined, cupResult: undefined, freeCombat: freeCombat(this, p) || undefined }
        : p,
      adventures: this.adventures || undefined,
      masterTrial: trialStatus(this,s),
      impacts: recoveryView(this,p,entities,near),
      sharedEncounters: encounterView(this,p,entities,near),
      entities,
      spent: this.instances.visibleSpent(p, this.now),
      timber: this.timber,
      fields: this.fields.visible(p, range),
      blazes: Object.values(this.elements.blazes).filter((o) => dist(o, p) < 65),
      crossings: this.bridges.active.length ? this.bridges.active.filter(b=>dist(b,p)<95).map(b=>({...b})) : undefined,
      ice: this.elements.ice.filter((o) => dist(o, p) < 65),
      fires: this.players
        .filter((q) => q.fire?.until > this.now && near(q.fire))
        .map((q) => ({ ...q.fire, id: 'camp' + q.id, type: 'brazier', s: 0.6, a: 0 })),
      online: this.onlineCount,
      presence: this.presence,
      homes: this.db.homes.map((h) => this.housing.describe(p, h)),
      boats: this.db.boats.map((b) => this.boats.describe(p, b)),
      offers: this.db.offers,
      contracts: this.adventures && !this.arena && !p.room && !s.match && !this.db.testProfiles?.[p.id] &&
        markets.some(m=>reach(p,m,3.8)) ?
        (this.db.contracts||[]).map(o=>({...o,name:this.teams.characters.get(o.owner)?.name})) : undefined,
      loot: this.db.loot
        .filter((o) => samePlane(p, o))
        .map(({ bag, claim, instance, ...b }) => ({
        ...b,
        guildmate: guildmates(p, this.teams.characters.get(b.ownerId)) || undefined,
        reserved: claim?.until > this.now,
      })),
      scout: this.scout(p),
      artCombos: this.martial ? this.war.comboView(p) : undefined,
      marks: this.martial && attuned(p,'sniper')>=75 ? this.war.list.filter(e=>e.id==='F05'&&e.source===p&&e.until>this.now).map(e=>e.target.id) : undefined,
      masteryLocked: this.martial && !this.arena && masteryBlocked(this,s) || undefined,
      artActions: this.martial ? artView(this, p, near) : undefined,
      campError: s.campFailure?.until > this.now ? s.campFailure.text : undefined,
      autoRecovery: s.autoLock === s.next && s.next > this.now || undefined,
      cool: Math.max(0, s.next - this.now),
    }
  }
}
