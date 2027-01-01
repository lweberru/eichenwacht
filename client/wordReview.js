import { t, addPhrases, language } from './i18n.js'
import { runeItems, runeKinds, grades, stoneId, wordDetail, sockets } from './runeLore.js'
import { byBoss } from './mythic.js'
import { gear } from './gear.js'
import { art } from './itemArt.js'

const labels = [
  ['Vorhanden', 'Owned', 'Possédées', 'En posesión'],
  ['Ausgerüstet', 'Equipped', 'Équipées', 'Equipadas'],
  ['Noch nicht aktiv', 'Not active yet', 'Pas encore actif', 'Aún no está activa'],
  ['Leerer Sockel', 'Empty socket', 'Châsse vide', 'Ranura vacía'],
  ['Ersetzt', 'Replaces', 'Remplace', 'Sustituye a'],
  ['Rune wählen', 'Choose rune', 'Choisir une rune', 'Elegir runa'],
  [
    'Gesperrt · unter „Meine Runen“ entsperren',
    'Locked · unlock under My runes',
    'Verrouillée · déverrouillez dans Mes runes',
    'Bloqueada · desbloquéala en Mis runas',
  ],
  [
    'Passendes Stück anlegen',
    'Equip a matching item',
    'Équipez un objet compatible',
    'Equipa una pieza compatible',
  ],
  ['Waffe ziehen', 'Draw a weapon', 'Dégainer une arme', 'Empuña un arma'],
  [
    'Mindestgüte des Stücks',
    'Minimum gear grade',
    'Qualité minimale de l’objet',
    'Calidad mínima de la pieza',
  ],
  ['Wirkung ab Selten', 'Effect at Rare', 'Effet au rang rare', 'Efecto en calidad rara'],
  [
    'Runenwechsel und Aktivierung prüfen',
    'Review changes and activation',
    'Vérifier le changement et l’activation',
    'Revisar el cambio y la activación',
  ],
  ['Aktivierung prüfen', 'Review activation', 'Vérifier l’activation', 'Revisar la activación'],
  ['Danach', 'After', 'Après', 'Después'],
  ['Bisher', 'Before', 'Avant', 'Antes'],
  ['Zurück in den Rucksack', 'Returned to your bag', 'Retour dans le sac', 'Vuelve a la mochila'],
  ['Gesamtkosten', 'Total cost', 'Coût total', 'Coste total'],
  ['Es fehlen', 'Missing', 'Il manque', 'Faltan'],
  ['Entnahme', 'Extraction', 'Extraction', 'Extracción'],
  ['Einsetzen', 'Insert', 'Sertir', 'Insertar'],
  ['Wechseln und aktivieren', 'Swap and activate', 'Changer et activer', 'Cambiar y activar'],
  ['Runenwort aktivieren', 'Activate rune word', 'Activer le mot runique', 'Activar palabra rúnica'],
  ['Gebunden an', 'Socketed in', 'Sertie sur', 'Engarzada en'],
  ['Lose im Rucksack', 'Loose in backpack', 'Non sertie dans le sac', 'Suelta en la mochila'],
  ['Aktivierung bei', 'Activate at', 'Activation chez', 'Activación con'],
  [
    'Alternativ das Stück anlegen.',
    'You can also equip the item.',
    'Vous pouvez aussi équiper cet objet.',
    'También puedes equipar la pieza.',
  ],
  ['Güte nach Wechsel', 'Grade after swap', 'Qualité après changement', 'Calidad tras el cambio'],
  ['Wird entnommen aus', 'Taken from', 'Extraite de', 'Se extraerá de'],
  ['Kein aktives Runenwort', 'No active rune word', 'Aucun mot runique actif', 'Sin palabra rúnica activa'],
]
for (const [i, lang] of ['en', 'fr', 'es'].entries())
  addPhrases(Object.fromEntries(labels.map((a) => [a[0], a[i + 1]])), lang)

const name = (r) => (language() === 'en' ? r.en : t(r.name))
const grade = (r) => t(grades[r.tier])
const title = (r) => name(r) + ' · ' + grade(r)
const item = (piece) => t(gear[piece.plain || piece.id].name)
const cost = (gold, dust) => `${gold} ${t('Gold')} · ${dust} ${t('Runenstaub')}`
const location = (o) => (o.source ? t('Gebunden an') + ' ' + item(o.source) : t('Lose im Rucksack'))

function partView(q, button) {
  const { slot, before, chosen, stone, kind, problem } = q
  const need = runeKinds[kind]
  let hint = q.equipped ? t('Ausgerüstet') : chosen ? location(chosen) : t('Fehlt · ab Selten')
  let issue = ''
  if (problem === 'piece') issue = t(slot ? 'Passendes Stück anlegen' : 'Waffe ziehen')
  if (problem === 'grade') issue = t('Mindestgüte des Stücks') + ' · ' + t(grades[stone.tier - 1])
  if (problem === 'locked') issue = t('Gesperrt · unter „Meine Runen“ entsperren')
  const replace = before && chosen ? `<small>${t('Ersetzt')} ${title(before)}</small>` : ''
  const options =
    q.options?.length > 1
      ? `<details><summary>${t('Rune wählen')}</summary>${q.options
          .map((o) =>
            button(
              'wordSource',
              o.id,
              title(o.stone) + ' · ' + location(o) + (o.locked ? ' 🔒' : ''),
              o.locked,
              o === chosen,
            ),
          )
          .join('')}</details>`
      : ''
  return `<div class="word-part ${q.equipped ? 'complete' : ''}">
    ${art(stone?.id || stoneId(kind, 2))}<div>
    <b>${q.equipped ? '✓ ' : ''}${stone ? title(stone) : name(need)}</b>
    <small>${t(sockets[slot])} · ${hint}</small>${replace}
    ${issue ? '<small class="wr-warn">' + issue + '</small>' : ''}
    ${chosen?.source ? '<small>' + t('Alternativ das Stück anlegen.') + '</small>' : ''}${options}</div>
    ${!stone ? '<button data-go="guidebook">' + t('Bestiarium') + '</button>' : ''}</div>`
}

function runeBonus(r) {
  if (!r) return t('Leerer Sockel')
  const base = r.boss ? runeItems[stoneId(r.kind, 4)] : r
  return `<b>${title(r)}</b><small>${language() === 'en' ? base.effectEN : t(base.effect)}</small>`
}
function wordBonus(w) {
  return w
    ? `<b>${title(w)}</b><small>${t(wordDetail(w, w.tier, language() === 'en'))}</small>`
    : t('Kein aktives Runenwort')
}
function mythBonus(r) {
  if (!r) return '—'
  const m = byBoss.get(r.boss)
  return `<b>${name(r)}</b><small>${language() === 'en' ? m.detailEN : t(m.detail)}</small>`
}
function pair(label, from, to) {
  return `<section class="wr-pair"><strong>${label}</strong><div><span>${t('Bisher')}</span>${from}</div><div><span>${t('Danach')}</span>${to}</div></section>`
}

function price(p, plan, shop) {
  const { steps, gold, dust } = plan
  const lowGold = gold - (p.bag.gold || 0),
    lowDust = dust - (p.runeDust || 0)
  let action = `<div class="wr-total">${t('Gesamtkosten')} · ${cost(gold, dust)}</div>`
  if (!plan.affordable)
    action += `<small class="wr-warn">${t('Es fehlen')} · ${[lowGold > 0 && lowGold + ' ' + t('Gold'), lowDust > 0 && lowDust + ' ' + t('Runenstaub')].filter(Boolean).join(' · ')}</small>`
  if (steps.length && (!shop || (plan.needMaster && shop.limit < 5))) {
    const guide = (id) =>
      `<button data-smith="${id}">${id === 'sivra' ? 'Sivra · Lichtfurt' : 'Tharion · Goldhain'}</button>`
    action += `<div class="wr-guide">${t('Aktivierung bei')} ${plan.needMaster ? '' : guide('sivra')} ${guide('tharion')}</div>`
  }
  return action
}
export function reviewView(p, plan, shop, button) {
  const { active, result, parts, steps, beforeMyth, afterMyth } = plan
  const changes = parts.filter((q) => !q.equipped)
  return `<h3>${title(result)}</h3>
    ${changes
      .map(
        (q) =>
          pair(t(sockets[q.slot]) + ' · ' + item(q.piece), runeBonus(q.before), runeBonus(q.stone)) +
          (q.chosen.source
            ? `<small>${t('Wird entnommen aus')} ${item(q.chosen.source)} · ${title(q.stone)}</small>`
            : '') +
          (q.before ? `<small>${t('Zurück in den Rucksack')} · ${title(q.before)}</small>` : ''),
      )
      .join('')}
    ${pair(t('Runenwort'), wordBonus(active), wordBonus(result))}
    ${beforeMyth?.id !== afterMyth?.id ? pair(t('Bosskraft'), mythBonus(beforeMyth), mythBonus(afterMyth)) : ''}
    ${steps.map((s) => `<div class="wr-price"><span>${t(s.action === 'insert' ? 'Einsetzen' : 'Entnahme')} · ${name(s.stone)}</span><span>${cost(s.gold, s.dust)}</span></div>`).join('')}
    <div class="wr-footer">${price(p, plan, shop)}
    <div class="wr-actions">${button('wordCancel', result.id, t('Abbrechen'))}
    ${button('wordCommit', result.id, t(steps.length ? 'Wechseln und aktivieren' : 'Runenwort aktivieren'), !plan.canApply)}</div></div>`
}

export function wordSummary(p, plan, shop, fighting, button) {
  const { word, active, result, parts, steps } = plan
  const count = parts.filter((q) => q.present).length
  const current = word === active
  const next = current ? active : result
  const detail = t(wordDetail(word, next?.tier ?? 2, language() === 'en'))
  let action = ''
  if (result) {
    action = price(p, plan, shop)
    action += button(
      'wordReview',
      word.id,
      t(steps.length ? 'Runenwechsel und Aktivierung prüfen' : 'Aktivierung prüfen'),
      fighting,
    )
  }
  return `<h3>${name(word)} · ${t(current ? 'Aktiv' : 'Noch nicht aktiv')}</h3>
    <div class="wr-count"><strong>${count}/3 ${t('Vorhanden')}</strong><strong>${3 - word.missing.length}/3 ${t('Ausgerüstet')}</strong></div>
    ${parts.map((q) => partView(q, button)).join('')}
    <div class="wr-effect"><b>${next ? (current ? grade(next) : t('Güte nach Wechsel') + ' · ' + grade(next)) : t('Wirkung ab Selten')}</b><small>${detail}</small></div>
    <div class="wr-footer">${action}</div>`
}
