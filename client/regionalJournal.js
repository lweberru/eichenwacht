import { language, t } from './i18n.js'
import { names, skills } from './world.js'
import { direction, readyForReward } from './quests.js'
import {
  activeLimit,
  regions,
  homeRegion,
  contact,
  standing,
  reputation,
  localChoices,
  payouts,
  thresholds,
  heroCount,
  workSkill,
  commissionValue,
} from './reputation.js'

const labels = {
  de: {
    title: 'Ortsruf',
    ranks: ['Fremder', 'Bekannter', 'Freund des Ortes', 'Vertrauter', 'Held der Stadt'],
    levels: ['Einfach', 'Erfahren', 'Anspruchsvoll', 'Meisterhaft', 'Heroisch'],
    gather: 'Vorräte',
    craft: 'Handwerk',
    hunt: 'Jagd',
    scout: 'Erkundung',
    job: 'Ortsauftrag',
    accept: 'Annehmen',
    turnIn: 'Abgeben',
    cancel: 'Aufgeben',
    tip: 'Im Freien im Ort annehmen und abgeben. Ein Ortsauftrag zur Zeit.',
    weapon: 'Waffenfertigkeit',
    stops: 'Reiseziele',
    trade: 'Einkauf',
    premiums: 'Sonderprämien heute',
    dust: 'Runenstaub',
    gear: 'Ausrüstung',
    back: 'Zurück nach',
    all: 'Alle Orte',
    more: 'Neue Varianten',
  },
  en: {
    title: 'Local reputation',
    ranks: ['Stranger', 'Acquaintance', 'Town friend', 'Confidant', 'Town hero'],
    levels: ['Easy', 'Experienced', 'Challenging', 'Master', 'Heroic'],
    gather: 'Supplies',
    craft: 'Crafting',
    hunt: 'Hunt',
    scout: 'Scouting',
    job: 'Local contract',
    accept: 'Accept',
    turnIn: 'Deliver',
    cancel: 'Abandon',
    tip: 'Accept and deliver outdoors in town. One local contract at a time.',
    weapon: 'Weapon skill',
    stops: 'Stops',
    trade: 'Purchases',
    premiums: 'Special rewards today',
    dust: 'Rune dust',
    gear: 'Gear',
    back: 'Return to',
    all: 'All towns',
    more: 'New variants',
  },
  fr: {
    title: 'Réputation locale',
    ranks: ['Inconnu', 'Connaissance', 'Ami de la ville', 'Confident', 'Héros de la ville'],
    levels: ['Facile', 'Confirmé', 'Difficile', 'Maître', 'Héroïque'],
    gather: 'Provisions',
    craft: 'Artisanat',
    hunt: 'Chasse',
    scout: 'Exploration',
    job: 'Contrat local',
    accept: 'Accepter',
    turnIn: 'Livrer',
    cancel: 'Abandonner',
    tip: 'Acceptez et livrez en plein air en ville. Un contrat local à la fois.',
    weapon: 'Maîtrise des armes',
    stops: 'Étapes',
    trade: 'Achats',
    premiums: 'Primes du jour',
    dust: 'Poussière runique',
    gear: 'Équipement',
    back: 'Retour à',
    all: 'Toutes les villes',
    more: 'Nouvelles variantes',
  },
  es: {
    title: 'Reputación local',
    ranks: ['Forastero', 'Conocido', 'Amigo del pueblo', 'Confidente', 'Héroe local'],
    levels: ['Fácil', 'Avanzado', 'Difícil', 'Maestro', 'Heroico'],
    gather: 'Suministros',
    craft: 'Artesanía',
    hunt: 'Caza',
    scout: 'Exploración',
    job: 'Encargo local',
    accept: 'Aceptar',
    turnIn: 'Entregar',
    cancel: 'Abandonar',
    tip: 'Acepta y entrega al aire libre en la ciudad. Un encargo local a la vez.',
    weapon: 'Dominio de armas',
    stops: 'Paradas',
    trade: 'Compras',
    premiums: 'Premios de hoy',
    dust: 'Polvo de runas',
    gear: 'Equipo',
    back: 'Volver a',
    all: 'Todas las ciudades',
    more: 'Nuevas variantes',
  },
}
const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
export function regionalTitle(q) {
  return labels[language()][q.role] + ' · ' + q.region
}
export function reputationPanel(state) {
  const { me: p, now } = state
  if (!p || state.guided) return ''
  const l = labels[language()]
  const city = homeRegion(p),
    quest = p.quests?.find((q) => q.region)
  const line = (name) => {
    const score = reputation(p, name),
      tier = standing.filter((n) => score >= n).length - 1
    const target = standing[tier + 1] || standing[tier]
    return (
      '<div><strong>' +
      name +
      '</strong> · ' +
      l.ranks[tier] +
      ' · ' +
      score +
      '/' +
      target +
      '<progress style="width:100%;height:.55rem;accent-color:#e4ba65" max="' +
      target +
      '" value="' +
      score +
      '"></progress></div>'
    )
  }
  const button = (action, key, text, disabled = false) =>
    '<button data-op="quest" data-action="' +
    action +
    '" data-item="' +
    esc(key) +
    '" ' +
    (disabled ? 'disabled' : '') +
    '>' +
    text +
    '</button>'
  const reward = (tier, gold) => {
    const row = payouts[tier]
    return (
      gold +
      ' G · +' +
      row[3] +
      ' ★' +
      (tier && state.runecraft ? ' · ' + row[4] + '–' + row[5] + ' ' + l.dust : '') +
      ' · ' +
      l.gear +
      ' ' +
      row[6].reduce((a, b) => a + b) / 100 +
      ' %'
    )
  }
  const top = city || quest?.region
  let html = '<article class="order" translate="no"><div class="eyebrow">' + l.title + '</div>' + (top ? line(top) : '')
  if (quest) {
    const q = quest,
      h = q.hunt,
      ready = readyForReward(q, p.bag),
      atHome = city === q.region
    const tier = q.tier === 4 && heroCount(p, now) >= 3 ? 3 : q.tier
    html +=
      '<h3>' +
      regionalTitle(q) +
      ' · ' +
      l.levels[q.tier] +
      '</h3>' +
      '<p>' +
      esc(t(names[q.item])) +
      ' · ' +
      Math.min(q.done, p.bag?.[q.item] || 0) +
      '/' +
      q.count +
      '</p>'
    if (h) html += '<p>' + esc(t(h.name)) + ' · ' + h.kills + '/' + h.count + ' · ' + esc(t(direction(p, h))) + '</p>'
    if (q.visit && !q.visited)
      html +=
        '<p>' +
        esc(t(q.site.title)) +
        ' · ' +
        esc(t(direction(p, q.site))) +
        ' · ' +
        l.stops +
        ' ' +
        (1 + q.route.length) +
        '</p>'
    if (!atHome) html += '<p>' + l.back + ' ' + q.region + ' · ' + esc(t(direction(p, contact(q)))) + '</p>'
    html +=
      '<small>' +
      reward(tier, commissionValue(q, tier)) +
      '</small><div class="orderActions">' +
      button('turnIn', q.id, l.turnIn, !ready || !atHome) +
      button('cancel', q.id, l.cancel) +
      '</div>'
  } else if (city) {
    const choices = localChoices(p, city)
    html +=
      '<details data-fame="offers" class="ui-fold"><summary>' +
      l.job +
      ' · ' +
      city +
      '</summary><small>' +
      l.tip +
      '</small>'
    for (const [tier, required] of thresholds.entries()) {
      const items = choices.filter((o) => o.tier === tier)
      const bonus = tier === 4 && heroCount(p, now) >= 3 ? 3 : tier
      const [min, max] = payouts[bonus]
      html +=
        '<details data-fame="grade' +
        tier +
        '" class="ui-fold"><summary>' +
        l.levels[tier] +
        ' · ' +
        required +
        '+' +
        (tier >= 3 ? ' · ★ ' + standing[tier] : '') +
        '</summary><small>' +
        reward(bonus, min + '–' + max) +
        ' + ' +
        { de: 'Warenwert', en: 'goods value', fr: 'valeur des biens', es: 'valor de la mercancía' }[language()] +
        '</small>'
      for (const o of items) {
        const skill = o.role === 'hunt' ? l.weapon : t(skills[workSkill(o.item)])
        const wait = Math.ceil((o.until - now) / 60000)
        html +=
          '<div class="row"><div><strong>' +
          l[o.role] +
          '</strong> · ' +
          o.count +
          ' × ' +
          esc(t(names[o.item])) +
          '<small>' +
          esc(skill) +
          ' ' +
          o.skill +
          (o.required ? ' / ' + o.required : '') +
          (tier || o.role === 'scout' ? ' · ' + l.stops + ' ' + (tier + Number(o.role === 'scout')) : '') +
          '</small></div>' +
          button(
            'commission',
            o.key,
            wait > 0 ? wait + ' min' : l.accept,
            !o.eligible || wait > 0 || p.quests?.length >= activeLimit,
          ) +
          '</div>'
      }
      html += '</details>'
    }
    html += '</details>'
  }
  html +=
    '<details class="ui-fold" data-fame="towns"><summary>' +
    l.all +
    '</summary><p>' +
    l.tip +
    '</p><small>★ 100 · ' +
    l.more +
    '<br>★ 300 · ' +
    l.trade +
    ' −5 %<br>★ 750 · ' +
    l.levels[3] +
    '<br>★ 1500 · ' +
    l.levels[4] +
    '<br>' +
    l.premiums +
    ' ' +
    Math.min(heroCount(p, now), 3) +
    '/3</small>' +
    regions.map((r) => line(r.name)).join('') +
    '</details></article>'
  return html
}
