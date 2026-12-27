import { arts } from '../client/martial.js'
import { spells } from '../client/world.js'
import { appearance, outfits } from '../client/appearance.js'
import { equipmentView, gear, worn } from '../client/gear.js'
import { runeWords } from '../client/runeWords.js'
import { runeItems, runeKinds, runeNames, words } from '../client/runeLore.js'
import { bosses } from '../client/finds.js'
import { species } from '../client/depths.js'
import { catalog, skillValue, weapons } from '../client/progression.js'
import { relationship } from './agentBonds.js'

import { createHash } from 'node:crypto'
import { combatTime } from '../client/survival.js'
import { t } from './language.js'
import { profiles, traits, ethics } from '../client/agents.js'
import { progress } from './agentGoals.js'
import { day } from './agentChronicle.js'

const publicId = p => createHash('sha256').update('adventurer/' + p.id).digest('hex').slice(0,20)
const pick = (options,key) => typeof key === 'string' && Object.hasOwn(options,key) ? key : undefined
const number = n => Number.isFinite(n) ? n : 0
const labels = {quest:['Aufträge','Orders'],ride:['Reittier','Mount'],tame:['Begleiter','Companion']}
function goalLabel(k,lang) {
  return pick(labels,k) ? (lang === 'en' ? labels[k][1] : t(labels[k][0],lang)) :
    pick(catalog,k) && t(catalog[k][0],lang)
}

// Never pass through a task, reason, story or admin report. These may name players.
function activity(p,r,fighting,lang) {
  if (!r) return 'sleep'
  if (p.death) return 'recover'
  if (p.jail) return 'jail'
  if (fighting) return 'fight'
  if (p.room?.kind === 'inn') return 'inn'
  const task = r.task || ''
  if (/^(Wartet .*Team|Sucht .*Team|Sucht .*Verstärkung|Wartet auf Verstärkung)/.test(task)) return 'recruit'
  if (/^(Folgt|Begleitet|Bleibt bei)/.test(task)) return 'follow'
  if (/^(Holt Luft|Erholt|Rastet)/.test(task)) return 'rest'
  if (/^(Stellt |Bereitet Ausrüstung)/.test(task)) return 'craft'
  if (/^(Kauft |Auf dem Weg zum Markt)/.test(task)) return 'shop'
  if (/^(Auftrag|Liefert bei )/.test(task)) return 'quest'
  if (/^(Sammelt |Erntet )/.test(task)) return 'gather'
  if (pick(catalog,r.intent) && task === catalog[r.intent][0]) return t(catalog[r.intent][0],lang)
  return 'travel'
}

export function adventurers(g,lang) {
  const date = day(g.now), list = []
  const entries = Object.entries(g.agents.profiles).map(([key,a])=>[g.db.players[key],a])
    .filter(([p,a])=>p?.automated === true && a.enabled)
  const peers = new Map(entries.map(([p])=>[p.id,p]))
  for (const [p,a] of entries) {
    const r = g.agents.active.get(p.id)
    const fighting = !!r && combatTime(p,g.now) > 0
    const goal = a.goal, label = goal && goalLabel(goal.skill,lang)
    const kit = equipmentView(p)
    const look = appearance(p.look)
    const role = kit.armor ? 0 : p.weapon === 'magic' || p.outfit >= 3 ? 2 : 1
    list.push({
      face:look.race * 6 + role * 2 + Number(look.gender === 1),
      id:publicId(p), name:p.name, profile:pick(profiles,a.profile), ethic:pick(ethics,a.ethic),
      traits:Object.fromEntries(Object.keys(traits).map(k => [k,number(a.traits[k])])),
      karma:number(p.karma), weapon:pick(weapons,p.weapon) && t(weapons[p.weapon].name,lang),
      awake:!!r, fighting, party:g.teams.members(p).length > 1, activity:activity(p,r,fighting,lang),
      goal:label ? {label,value:number(progress(p,goal)),target:number(goal.target)} : undefined,
      since:number(a.chronicle?.since) || g.now,
      avatar:avatarView(p,look,kit),
      ...history(a,date,lang),
      ...profileView(g,p,a,peers,lang,date),
    })
  }
  return {at:g.now, list}
}

export function directoryCache(g) {
  const cache = new Map()
  return lang => {
    const old = cache.get(lang)
    if (old && old.until > g.now && old.date === day(g.now)) return old.body
    const body = Buffer.from(JSON.stringify(adventurers(g,lang)))
    cache.set(lang,{body,until:g.now + 60000,date:day(g.now)})
    return body
  }
}

const bossName = (k,lang) => pick(bosses,k) && t(bosses[k],lang)
const monsterName = (k,lang) => pick(species,k) && t(species[k].name,lang)
const wordName = (key,lang) => t(words.find(w=>w.id===key)?.name,lang)
const runeName = (key,lang) => pick(runeNames,key) && t(runeNames[key],lang)
const counts = ['wins','bosses','orders','goals','gains','losses']
const events = new Set(['order','win','boss','loss','rune','party','inn','rank','goal','word','bossLoss'])

function eventView(e,lang) {
  const {kind,key} = e
  if (!events.has(kind)) return []
  let label
  if (kind==='win' || kind==='loss') label = monsterName(key,lang)
  if (kind==='boss' || kind==='bossLoss') label = bossName(key,lang)
  if (kind==='rank' && pick(catalog,key)) label = t(catalog[key][0],lang)
  if (kind==='goal') label = goalLabel(key,lang)
  if (kind==='word') label = wordName(key,lang)
  if (kind==='rune') label = runeName(key,lang)
  return [{kind,at:number(e.at),count:number(e.count),label}]
}

function history(a,date,lang) {
  const days = (a.chronicle?.days || []).filter(d=>d.date<=date && d.date>date-7)
  const totals = period => Object.fromEntries(counts.map(k=>[k,period.reduce((n,d)=>n+number(d[k]),0)]))
  const today = days.filter(d=>d.date===date)
  return {
    today:totals(today), week:totals(days),
    events:days.flatMap(d=>d.events).slice(0,20).flatMap(e=>eventView(e,lang)),
  }
}

function avatarView(p,look,kit) {
  const avatar = {
    look, color:number(p.color), outfit:outfits[number(p.outfit)] ? number(p.outfit) : 0,
    weapon:pick(weapons,p.weapon), weaponTier:number(kit.weaponTier),
    armorTier:kit.armorTier, shieldTier:kit.shieldTier,
    accessories:kit.accessories?.split(',').filter(id=>pick(gear,id)).join(','),
  }
  for (const k of ['weaponRune','armorRune','shieldRune','bracersRune','bootsRune','amuletRune'])
    if (pick(runeItems,kit[k])) avatar[k] = kit[k]
  return avatar
}

function profileView(g,p,a,peers,lang,date) {
  const d = a.chronicle?.days[0]
  const start = d?.date===date ? d.start : undefined
  const skills = Object.keys(catalog).map(k=>{
    const value = skillValue(p,k)
    return {label:t(catalog[k][0],lang), value, from:number(start?.[k] ?? value)}
  }).filter(s=>s.value || s.from).sort((x,y)=>y.value-x.value)
  const items = Object.keys(p.equipment || {}).flatMap(slot=>{
    const piece = worn(p,slot)
    if (!piece || (weapons[piece.slot] && piece.slot!==p.weapon)) return []
    return [{name:t(gear[piece.plain || piece.id].name,lang),tier:piece.tier,rune:runeName(piece.stone,lang)}]
  })
  const bonds = []
  for (const other of peers.values()) {
    if (other===p) continue
    const bond = relationship(a,other.id,g.now)
    if (!bond) continue
    const source = a.bonds.find(b=>b.id===other.id)
    bonds.push({name:other.name,status:bond.status,trust:number(bond.trust),rivalry:number(bond.rivalry),
      reason:['aid','rescue','victory','boss','clash'].includes(source.kind) ? source.kind : undefined})
  }
  const learned = (ids,book) => Object.keys(book).filter(id=>Array.isArray(ids) && ids.includes(id)).map(id=>t(book[id].name,lang))
  const lesson = a.lessons?.[0]
  return {
    skills,items,bonds,arts:learned(p.arts,arts), spells:learned(p.book,spells),
    completed:a.completed && goalLabel(a.completed.skill,lang), orders:number(p.ordersDone),
    hunt:bossName(a.huntGoal,lang), defeated:bossName(a.lastHunt,lang),
    word:wordName(runeWords(p).active?.id,lang), wordGoal:wordName(a.wordGoal,lang),
    missing:pick(runeKinds,a.missingRune) && t(runeKinds[a.missingRune].name,lang),
    setbacks:Object.keys(a.bossLosses || {}).map(k=>bossName(k,lang)).filter(Boolean),
    lesson:lesson ? {cause:lesson.elite==='boss'?bossName(lesson.type,lang):monsterName(lesson.type,lang),
      cautious:lesson.until>g.now, keptBag:lesson.choice==='keep'} : undefined,
    successes:(a.wins || []).slice(0,3).flatMap(w=>{
      const label = monsterName(w.type,lang)
      return label ? [{label,team:!!w.team}] : []
    }),
  }
}
