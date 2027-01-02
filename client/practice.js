import { catalog, tabs, fromLink, preview } from './practiceCatalog.js'
import { practiceScene } from './practiceScene.js'
import { soundscape } from './sound.js'
import { martialIcon } from './itemArt.js'
import { signs } from './strikepad.js'
import { activeBonuses } from './specializations.js'
import { spellPurpose } from './spellPurpose.js'
import { costText, techniqueInfo } from './combat.js'
import { galleryLanguage as lang, label } from './galleryLanguage.js'

const $ = s => document.querySelector(s)
const tr = (de, en, fr, es) => ({ de, en, fr, es })[lang] || de
const extra = {
  Magier: tr('Magier', 'Mage', 'Mage', 'Mago'),
  Krieger: tr('Krieger', 'Warrior', 'Guerrier', 'Guerrero'),
  Jäger: tr('Jäger', 'Hunter', 'Chasseur', 'Cazador'),
  Waffen: tr('Waffen', 'Weapons', 'Armes', 'Armas'),
  Allgemein: tr('Allgemein', 'General', 'Général', 'General'),
  Standardangriff: tr('Standardangriff', 'Basic attack', 'Attaque de base', 'Ataque básico'),
  Bewegung: tr('Bewegung', 'Movement', 'Mouvement', 'Movimiento'),
}
const name = text => extra[text] || label(text)
const sec = ms => (ms / 1000).toLocaleString(lang, { maximumFractionDigits: 2 }) + ' s'
const params = new URLSearchParams(location.search)
const seek = $('#seek'),
  play = $('#play'),
  speed = $('#speed'),
  listen = $('#listen'),
  pov = $('#pov'),
  points = $('#points')
const mutedLabel = tr('Mit Ton · 1×', 'Sound · 1×', 'Avec son · 1×', 'Con sonido · 1×')
const scene = practiceScene($('canvas'))
let demo,
  eyes = params.get('blick') === 'ich',
  time = 0,
  last = performance.now()
let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches
if (/^(?:[0-9]|[1-9][0-9]|100)$/.test(params.get('punkte'))) points.value = params.get('punkte')
function button(parent, text, click, icon, sign) {
  const b = document.createElement('button')
  b.textContent = name(text)
  b.onclick = click
  if (icon || sign) {
    const i = document.createElement('i')
    i.setAttribute('aria-hidden', 'true')
    if (sign) i.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + sign + '"/></svg>'
    else i.style.cssText = martialIcon(icon)
    b.prepend(i)
  }
  $(parent).append(b)
  return b
}
const icons = { magic: 'wand', blade: 'sword', fencing: 'rapier', archery: 'bow', wrestle: 'wrestle' }
for (const [tab, text] of Object.entries(tabs)) {
  const b = button(
    'nav',
    text,
    () => choose(catalog.find(c => c.tab === tab)),
    { magic: 'meteor', melee: 'sword', ranged: 'bow', weapons: 'axe' }[tab],
  )
  b.dataset.tab = tab
}
function link() {
  const url = new URL(location.href)
  const p = url.searchParams
  for (const key of ['kunst', 'zauber', 'bewegung', 'waffe', 'angriff', 'blick', 'punkte']) p.delete(key)
  for (const [key, value] of new URLSearchParams(demo.query)) p.set(key, value)
  if (eyes) p.set('blick', 'ich')
  if (demo.path && +points.value !== 100) p.set('punkte', points.value)
  history.replaceState(null, '', url)
}
function camera() {
  $('#zoom').hidden = eyes
  pov.hidden = !!demo.gait?.type
  if (pov.hidden) eyes = false
  pov.textContent = label(eyes ? 'Außenansicht' : 'Ich-Perspektive')
  pov.setAttribute('aria-pressed', String(eyes))
  $('figcaption').hidden = eyes
  $('canvas').style.cursor = eyes ? 'default' : 'grab'
  link()
}
pov.onclick = () => {
  eyes = !eyes
  camera()
}
function menu(item) {
  const rows = catalog.filter(c => c.tab === item.tab)
  if (demo?.tab !== item.tab) {
    for (const b of document.querySelectorAll('nav button'))
      b.setAttribute('aria-pressed', String(b.dataset.tab === item.tab))
    $('#groups').replaceChildren()
    const groups = new Set(rows.map(c => c.group))
    if (groups.delete('Allgemein')) groups.add('Allgemein')
    for (const group of groups) {
      const row = rows.find(c => c.group === group)
      button('#groups', group, () => choose(row)).dataset.group = group
    }
  }
  if (demo?.tab !== item.tab || demo?.group !== item.group) {
    for (const b of document.querySelectorAll('#groups button'))
      b.setAttribute('aria-pressed', String(b.dataset.group === item.group))
    $('#actions').replaceChildren()
    for (const row of rows.filter(c => c.group === item.group)) {
      button(
        '#actions',
        row.name,
        () => choose(row),
        row.id || (row.gait ? 'ride' : icons[row.weapon] || row.weapon),
        signs[row.skill?.effect],
      ).dataset.query = row.query
    }
    $('#actions').scrollTop = 0
  }
  for (const b of document.querySelectorAll('#actions button')) {
    const selected = b.dataset.query === item.query
    b.setAttribute('aria-pressed', String(selected))
    if (selected && !demo) $('#actions').scrollTop = b.offsetTop - $('#actions button').offsetTop
  }
}
function zoom(close) {
  scene.close(close)
  $('#zoom').setAttribute('aria-pressed', String(close))
  $('#zoom').textContent = close
    ? tr('Übersicht', 'Overview', 'Vue large', 'Vista general')
    : tr('Nahansicht', 'Close up', 'Gros plan', 'Acercar')
}
$('#zoom').onclick = () => zoom($('#zoom').getAttribute('aria-pressed') !== 'true')
function details() {
  const { name: title, group, id, spell, art, weapon, slot, gait, p, release, duration, cooldown, path } = demo
  $('#strength').hidden = !path
  $('#strength span').textContent = name(group) + ' · ' + tr('Punkte', 'Points', 'Points', 'Puntos')
  $('#strength output').textContent = points.value
  $('h2').textContent = name(title)
  const cast = tr('Vorbereitung', 'Preparation', 'Préparation', 'Preparación')
  const effect = tr('Wirkung', 'Effect', 'Effet', 'Efecto')
  const delay = tr('Abklingzeit', 'Cooldown', 'Recharge', 'Recarga')
  const stats = [
    demo.stun && tr('Betäubung', 'Stun', 'Étourdissement', 'Aturdimiento') + ' ' + sec(demo.stun),
    spell && spell.mana + ' MP',
    art && art.sp + ' ' + tr('Ausdauer', 'stamina', 'endurance', 'aguante'),
    release && cast + ' ' + sec(release),
    duration && effect + ' ' + sec(duration),
    cooldown && delay + ' ' + sec(cooldown * 1000),
  ]
  $('#stats').textContent = stats.filter(Boolean).join(' · ')
  $('#bonus').textContent = path ? activeBonuses(p, id, lang).map(label).join(' · ') : ''
  $('#info p').textContent = spell
    ? label(spellPurpose(p, id, spell))
    : art
      ? label(art.description).replace(/2[,.]8(?=\s*s)/, (art.windup / 1000).toLocaleString(lang))
      : gait
        ? tr(
            'Mit dem Regler kannst du jeden Schritt ansehen.',
            'Scrub to inspect each step.',
            'Observe chaque pas avec le curseur.',
            'Usa el control para ver cada paso.',
          )
        : slot < 0
          ? name(group) + ' · ' + label(costText(weapon))
          : techniqueInfo(weapon, slot).split(' · ').slice(1, -1).map(label).join(' · ')
}
function choose(item) {
  silence()
  menu(item)
  zoom(false)
  demo = preview(item, +points.value)
  scene.select(demo)
  time = 0
  listen.hidden = !!item.gait || (!demo.projectile && !['F09', 'N04'].includes(item.id))
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) run(true)
  details()
  camera()
}
points.oninput = () => {
  silence()
  const fraction = time / demo.ms
  demo = preview(
    catalog.find(c => c.query === demo.query),
    +points.value,
  )
  scene.select(demo)
  time = fraction * demo.ms
  details()
}
points.onchange = link
function run(value) {
  playing = value
  play.textContent = label(value ? 'Pause' : 'Abspielen')
}
// The game mixer gets a private set of levels. It may never change the game's
// saved preferences or start the login music on a standalone practice page.
let audio,
  ticket = 0,
  soundStart,
  cues
function silence() {
  ticket++
  soundStart = undefined
  audio?.mute(true)
  listen.disabled = false
  listen.textContent = mutedLabel
}
function schedule(d) {
  const events = []
  const { id, art, fx, spell, motion, enemy, flight, release, last, distance } = d
  const shot = d.projectile
  const event = { id: 'hero', x: 0, z: distance, flight, value: enemy ? 1 : 0 }
  for (let at = release; at <= last; at += art?.interval || d.ms) {
    const effect = shot ? fx : id === 'N04' ? 'heal' : 'dodge'
    if (d.field)
      for (let pulse = id === 'trap' ? 1800 : 0; pulse < (id === 'trap' ? 1801 : d.duration); pulse += 1000)
        events.push({ at: at + pulse, play: () => audio.effect('pulse-' + id, distance, undefined, event) })
    events.push({ at, play: () => audio.effect(effect, 0, spell || !shot ? undefined : motion, event, d.p) })
    if (enemy && fx !== 'swing' && shot && flight)
      events.push({
        at: at + flight,
        play: () => audio.effect('impact', distance, undefined, { ...event, id: 'other' }),
      })
  }
  return events.sort((a, b) => a.at - b.at)
}
listen.onclick = async () => {
  silence()
  run(false)
  const token = ticket
  listen.disabled = true
  listen.textContent = '…'
  try {
    audio ??= soundscape({
      document,
      navigator,
      AudioContext: window.AudioContext || window.webkitAudioContext,
      fetch: window.fetch.bind(window),
      setInterval: window.setInterval.bind(window),
      clearInterval: window.clearInterval.bind(window),
      localStorage: {
        getItem: key => (key === 'ew-level-effect' ? '0.65' : key.startsWith('ew-level-') ? '0' : null),
      },
    })
    audio.mute(false)
    for (let i = 0; i < 80 && !audio.running && ticket === token; i++) await new Promise(r => setTimeout(r, 25))
    if (ticket !== token) return
    if (!audio.running) throw Error('Audio')
    audio.follow(demo.p, 'sun')
    for (let i = 0; i < 80 && ticket === token && !audio.effectStats()?.bytes; i++)
      await new Promise(r => setTimeout(r, 25))
    if (ticket !== token) return
    time = 0
    speed.value = '1'
    cues = schedule(demo)
    soundStart = performance.now()
    listen.disabled = false
    listen.textContent = tr('Erneut · 1×', 'Replay · 1×', 'Rejouer · 1×', 'Repetir · 1×')
    run(true)
  } catch {
    if (ticket !== token) return
    silence()
    listen.textContent = tr('Ton fehlt · Erneut', 'Retry audio', 'Réessayer le son', 'Reintentar audio')
  }
}
play.onclick = () => {
  silence()
  if (time >= demo.ms) time = 0
  run(!playing)
}
speed.onchange = silence
seek.oninput = () => {
  silence()
  run(false)
  time = (demo.ms * seek.value) / 1000
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (soundStart !== undefined) run(false)
    silence()
  }
})
function phase() {
  if (time < demo.release)
    return (
      tr('Vorbereitung', 'Preparation', 'Préparation', 'Preparación') +
      ' · ' +
      sec(Math.ceil((demo.release - time) / 100) * 100)
    )
  const age = time - demo.impact
  if (age >= 0 && age < demo.stun) return tr('Betäubt', 'Stunned', 'Étourdi', 'Aturdido')
  if (age >= 0 && (age < demo.frost || (demo.field?.slow && age < demo.duration)))
    return tr('Verlangsamt', 'Slowed', 'Ralenti', 'Ralentizado')
  if (demo.id === 'spring' && age < demo.duration)
    return tr('Heilung & Schutz', 'Healing & protection', 'Soin et protection', 'Curación y protección')
  if (demo.trap && age < 0) return tr('Falle bereit', 'Trap ready', 'Piège armé', 'Trampa lista')
  if (demo.ally) return tr('Verbündeter', 'Ally', 'Allié', 'Aliado')
  return ''
}
function frame(now) {
  if (playing) {
    if (soundStart !== undefined) {
      time = Math.max(0, Math.min(demo.ms, now - soundStart))
      while (cues.length && cues[0].at <= time) cues.shift().play()
      if (time >= demo.ms) run(false)
    } else time = (time + Math.min(90, now - last) * Number(speed.value)) % (demo.ms + (demo.gait ? 0 : 380))
  }
  last = now
  const current = Math.min(time, demo.ms)
  scene.frame(current, eyes)
  const value = String(Math.round((1000 * current) / demo.ms))
  if (seek.value !== value) seek.value = value
  const phaseText = phase()
  if ($('#phase').textContent !== phaseText) $('#phase').textContent = phaseText
  const text = (current / 1000).toFixed(1) + ' / ' + (demo.ms / 1000).toFixed(1) + ' s'
  if ($('time').textContent !== text) $('time').textContent = text
  requestAnimationFrame(frame)
}
choose(fromLink(params))
run(playing)
requestAnimationFrame(frame)
