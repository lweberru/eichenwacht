import { defaultHint, commandKey } from './abilityKeys.js'
import { attackCost, maneuverSeconds } from './combat.js'
import { availableSupply } from './martial.js'
import { language as uiLanguage, t as translate } from './i18n.js'
import {
  costText,
  thresholdWear,
  weaponKey,
  wears,
  accuracy,
  techniques,
  remaining,
  thresholds,
  techniqueInfo,
} from './combat.js'
import { classic, specialKey } from './keyboard.js'
import { weapons, rank } from './progression.js'
import { species } from './depths.js'
import { skills } from './world.js'
export const signs = {
  volley: 'M12 22V2M9 5 12 2 15 5 M10 22 2 7 2 13M2 7 7 9M14 22 22 7V13M22 7 17 9',
  snipe: 'M12 4A8 8 0 1 1 11.99 4M12 1V7M12 17V23M1 12H7M17 12H23M12 11V13',
  cleave: 'M2 19Q9 3 22 6Q10 10 7 21Z',
  leech: 'M12 2C11 6 4 11 5 16A7 7 0 0 0 19 16C20 11 13 6 12 2ZM8 15H16M12 11V19',
  break: 'M5 2 10 11 3 10 10 21M19 2 14 11 21 10 14 21',
  quake: 'M2 11Q12 6 22 11M1 17Q12 12 23 17 M11 4 14 9 10 14 14 21',
  freeze: 'M12 2V22M3 7 21 17M3 17 21 7M9 4 12 7 15 4M9 20 12 17 15 20',
  nova: 'M12 1 15 9 23 12 15 15 12 23 9 15 1 12 9 9Z M4 4 6 6M18 18 20 20M4 20 6 18M18 6 20 4',
  heavy: 'M4 20 17 7M10 5 19 3 21 12M4 11 8 7M13 20 17 16',
  lunge: 'M4 20 17 7M10 5 19 3 21 12M4 11 8 7M13 20 17 16',
  guard: 'M12 2 21 6V12Q20 18 12 22Q4 18 3 12V6Z M12 7V17M8 11H16',
  sweep: 'M4 7C22 -6 28 20 11 20S2 6 13 9 15 16 11 14 M17 4 22 4 21 10',
  reach: 'M4 20 21 3M13 3H21V11M3 11 11 3M13 21 21 13',
  snare: 'M2 5Q12 11 22 5M3 12Q12 18 21 12M5 19Q12 23 19 19M5 7 9 20M19 7 15 20',
  execute: 'M4 10Q4 3 12 3T20 10L17 16V20H7V16ZM7 10 10 12M17 10 14 12M12 20V17',
}
Object.assign(signs, {
  beam: signs.nova,
  shatter: signs.nova,
  riposte: signs.guard,
  pierce: signs.reach,
  wave: signs.quake,
})
const standardInfo = (mode, p) => weapons[mode].range.toLocaleString(uiLanguage() === 'en' ? 'en-US' : 'de-DE') + ' m · ' + costText(mode, undefined, p.freeCombat, p)
export function attackDetails(p) {
  return (
    '<details><summary>Angriffe · ' +
    skills[p.weapon] +
    '</summary>' +
    techniques[p.weapon]
      .map(
        (t, i) =>
          '<p><kbd class="key-hint">' +
          specialKey(i) +
          '</kbd> ' +
          techniqueInfo(p.weapon, i, p.freeCombat, p) +
          '</p>',
      )
      .join('') +
    '<p>Trefferchance · ' +
    accuracy(p) +
    ' %. Geschick und Waffentalent erhöhen die Chance. Von oben erhältst du je halbem Meter Höhe einen weiteren Prozentpunkt bis maximal +5. Ohne Gegner schlägst oder schießt du in Blickrichtung. Auch dabei bezahlst du den angezeigten Einsatz.</p>' +
    '<p>Die Schadensprozente gelten gegen Monster. Flächenangriffe treffen weitere Monster in Sichtweite. Im PvP zählt die Angriffsdauer. Ein Waffentreffer kostet vor der Abwehr höchstens 35 % des maximalen Lebens. Die drei Plätze behalten ihre Abklingzeit beim Waffenwechsel. Standardangriff<span class="key-hint"> mit Leertaste</span> · ' +
    standardInfo(p.weapon, p) +
    '.</p></details>'
  )
}
const weaponArt = { archery: 'bow', crossbow: 'crossbow', axe: 'axe', magic: 'wand' }
export function strikepad(root, state, icon) {
  const p = state.me,
    dragon = p.mount === 'skywing',
    mode = p.weapon,
    level = rank(p, mode)
  root.classList.toggle('indoors', !!p.room)
  if (
    root.dataset.dragon !== String(dragon) ||
    root.dataset.mode !== mode ||
    root.dataset.cost !== String(attackCost(p, mode)) ||
    root.dataset.pause !== String(maneuverSeconds(p, techniques[mode][0])) ||
    root.dataset.will !== String(!!state.artActions) ||
    root.dataset.layout !== String(classic) ||
    root.dataset.free !== String(!!p.freeCombat)
  ) {
    root.dataset.layout = String(classic)
    root.dataset.free = String(!!p.freeCombat)
    root.dataset.dragon = String(dragon)
    root.dataset.mode = mode
    root.dataset.cost = String(attackCost(p, mode))
    root.dataset.pause = String(maneuverSeconds(p, techniques[mode][0]))
    root.dataset.will = String(!!state.artActions)
    root.innerHTML =
      '<button data-act="1" aria-label="Standardangriff" title="Standardangriff · Leertaste · ' +
      standardInfo(mode, state.me) +
      '">' +
      icon(weaponArt[mode] || 'bad') +
      '</button>' +
      techniques[mode]
        .map(
          (t, i) =>
            '<button data-op="strike" data-item="' +
            i +
            '" title="' +
            techniqueInfo(mode, i, p.freeCombat, p) +
            '" aria-label="' +
            t.name +
            '"><svg viewBox="0 0 24 24"><path d="' +
            signs[t.effect] +
            '"/></svg><kbd>' +
            specialKey(i) +
            '</kbd><span>' +
            t.name +
            '</span></button>',
        )
        .join('') +
      '<button data-op="leap" aria-label="' + (dragon ? 'Abheben' : 'Springen') + '" title="' +
      (dragon ? 'Abheben' : 'Springen') + ' · ' + (classic ? '' : 'Shift antippen / ') +
      '# / Bild ↑' + (dragon ? '' : ' · 7 Ausdauer') + '"><svg viewBox="0 0 24 24"><circle cx="15" cy="4" r="2"/><path d="M4 20h5M3 16h3M5 12l5-5 5 2 6-5M13 9l-3 5-6 2M10 14l6-1-1 6"/></svg><kbd>' +
      (classic ? '#' : 'Shift') +
      '</kbd><span>' + (dragon ? 'Abheben' : 'Sprung') + '</span></button>' +
      (state.artActions
        ? '<button data-op="will" aria-label="Willenskraft" title="Willenskraft · Betäubung, Fesselung und Verlangsamung lösen. 2 s Schutz, 90 s Pause.">' +
          '<svg viewBox="0 0 24 24"><path d="M12 2 3 6V12Q4 19 12 22Q20 19 21 12V6Z M14 5L8 13H12L10 19L16 10H12Z"/></svg><kbd hidden></kbd><span>Willenskraft</span></button>'
        : '')
  }
  if (state.artActions) {
    const will = root.children[5]
    const key = commandKey(p,'will')
    if (will.dataset.binding !== key) {
      will.dataset.binding = key
      const hint = will.querySelector('kbd')
      hint.textContent = key
      hint.hidden = !key
    }
    const lock = remaining(p, 'will', state.now)
    will.disabled = lock > 0
    const timer = lock > 0 ? Math.ceil(lock) + 's' : ''
    if (will.dataset.timer !== timer) will.dataset.timer = timer
    will.style.setProperty('--ready', Math.max(0, 1 - lock / 90) + 'turn')
    will.classList.toggle('needed', [p.stunnedUntil, p.rootUntil, p.slow, p.fearUntil].some(t => t > state.now))
  }
  const jump = root.children[4],
    wait = dragon ? 0 : remaining(p, 'leap', state.now)
  const meEntity = state.entities.find((o) => o.id === p.id)
  const inWater = !p.boat && !!meEntity?.swimming
  const meleeBlocked = !!p.boat && weapons[mode].group === 'melee'
  jump.disabled = !!(p.boat || state.saddle || wait || (!dragon && p.sp < 7) || inWater)
  jump.dataset.timer = wait ? wait.toFixed(1) + 's' : ''
  jump.style.setProperty('--ready', Math.max(0, 1 - wait) + 'turn')
  for (let i = 0; i < 3; i++) {
    const b = root.children[i + 1],
      delay = remaining(p, 'maneuver' + i, state.now)
    const t = techniques[mode][i]
    const need = inWater
      ? 'Wasser'
      : meleeBlocked
        ? 'Fern'
        : mode === 'magic'
          ? !p.freeCombat && !p.bag.herb
            ? 'Kraut'
            : p.mp < attackCost(p, mode, t)
              ? 'Mana'
              : ''
          : !p.freeCombat && weapons[mode].group === 'ranged' && !availableSupply(p, 'arrow')
            ? 'Pfeil'
            : !p.freeCombat && wears(mode) && p.wear?.[weaponKey(p)] >= thresholdWear
              ? 'Schmied'
              : p.sp < t.sp
                ? 'Kraft'
                : ''
    const timer = level < thresholds[i] ? 'R ' + thresholds[i] : delay ? Math.ceil(delay) + 's' : need
    // CSS renders data-timer and data-caption directly, outside the text observer.
    const display = need && timer === need && uiLanguage() === 'en'
      ? ({ Kraft: 'Stamina', Schmied: 'Repair' }[need] || translate(need))
      : timer
    if (b.dataset.timer !== display) b.dataset.timer = display
    b.disabled = !!b.dataset.timer
    b.classList.toggle('area', !!t.area)
    b.style.setProperty('--ready', Math.max(0, 1 - delay / maneuverSeconds(p, t)) + 'turn')
  }
  root.children[0].classList.toggle('busy', state.cool > 80 || inWater || meleeBlocked)
}

const actionArt = {
  encounter: 'quests',
  boat: 'water',
  npc: 'chat',
  player: 'team',
  venue: 'home',
  hall: 'home',
  seat: 'home',
  sign: 'map',
  relic: 'quests',
  counter: 'market',
  patron: 'chat',
  stool: 'home',
  stall: 'market',
  tailor: 'wardrobe',
  loot: 'bag',
  tree: 'axe',
  rock: 'pick',
  wheat: 'flower',
  herb: 'flower',
  cache: 'bag',
  farm: 'craft',
  house: 'home',
  seal: 'magic',
  shrine: 'water',
  inscription: 'map',
  portal: 'portal',
  well: 'water',
  ruin: 'magic',
  palace: 'home',
  exit: 'portal',
  evidence: 'quests',
  stove: 'craft',
  bed: 'home',
  fish: 'fish',
}
export function interactionIcon(state, target, hostile, selected) {
  // Keep the instructor on E while the large button fires at the selected target.
  if (selected?.type === 'dummy' || target?.type === 'player' && target.hostile) return
  if (state.combat > 0 || !target) return
  if (hostile && !['tree', 'rock', 'herb', 'fish'].includes(target.type)) return
  if (target.runeSmith) return 'craft'
  if (target.burning) return 'water'
  if (target.type === 'counter' && state.me?.room?.kind === 'council') return 'chat'
  if (target.type === 'player' && state.me.rescued?.some((pack) => pack.ownerId === target.id))
    return 'handback'
  if (species[target.type]?.tame && !species[target.type].dmg && !target.hostile) return 'tame'
  return actionArt[target.type]
}
export function primaryButton(root, state, symbol, text, icon, caption = '') {
  const b = root.firstElementChild
  if (!b) return
  const mode = state.me.weapon
  root.hidden = !!state.me.room && !symbol
  const line = symbol === 'fish' && state.work?.kind === 'fish' ? state.work : null
  if (line) {
    const bite = state.now >= line.biteAt
    const ratio = bite
      ? (line.until - state.now) / (line.until - line.biteAt)
      : (state.now - line.castAt) / (line.biteAt - line.castAt)
    const progress = Math.max(0, Math.min(1, ratio))
    b.style.setProperty('--line-time', progress + 'turn')
    b.style.setProperty('--line-fill', progress)
    const phase = bite ? 'bite' : 'wait'
    if (b.dataset.line !== phase) b.dataset.line = phase
  } else if (b.dataset.line) delete b.dataset.line
  const lang = uiLanguage()
  const hint = symbol ? defaultHint(state.me,'E') : 'Leertaste'
  if (b.dataset.hintKey === hint && b.dataset.symbol === (symbol || '') && b.dataset.label === text &&
      b.dataset.captionSource === caption && b.dataset.captionLang === lang) return
  b.dataset.captionSource = caption
  b.dataset.captionLang = lang
  b.dataset.caption = !symbol ? translate('Angriff') : lang === 'en' && caption === 'Löschen' ? 'Extinguish' : translate(caption)
  b.dataset.symbol = symbol || ''
  b.dataset.label = text
  b.dataset.act = symbol ? '0' : '1'
  b.title = symbol ? text : 'Standardangriff · Leertaste · ' + standardInfo(mode, state.me)
  b.setAttribute('aria-label', symbol ? text : 'Standardangriff')
  const art = symbol || weaponArt[mode] || 'bad'
  if (art !== b.dataset.art || b.dataset.hintKey !== hint) {
    b.dataset.hintKey = hint
    b.innerHTML = icon(art) + (hint ? '<kbd>' + hint + '</kbd>' : '')
    b.dataset.art = art
  }
}
