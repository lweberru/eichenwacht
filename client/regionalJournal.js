import { adventuresFor, jobFor, preview, bonusRate, trainingFor } from './adventures.js'
import { objectiveText, objectivePoint, wordsFor } from './encounters.js'
import { localStories } from './localStories.js'
import { language, t } from './i18n.js'
import { dist, names, skills } from './world.js'
import { patrons, direction, readyForReward } from './quests.js'
import {
  activeLimit,
  regions,
  homeRegion,
  contact,
  contactRange,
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
    tip: 'Sprich zur Annahme und Abgabe mit der genannten Person. Ein Ortsauftrag zur Zeit.',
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
    tip: 'Speak to the named resident to accept and deliver. One local contract at a time.',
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
    tip: 'Parlez à la personne indiquée pour accepter et livrer. Un contrat local à la fois.',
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
    tip: 'Habla con la persona indicada para aceptar y entregar. Un encargo local a la vez.',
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
const stories = {
  de: {
    story: 'Ortsgeschichte',
    peace: 'Versorgung',
    patrol: 'Weg sichern',
    once: 'Einmalig · wähle einen Weg',
    seal: 'Ehrensiegel',
    delivery: 'Eilbonus',
    scout: 'Alle Stationen verborgen besuchen',
  },
  en: {
    story: 'Town story',
    peace: 'Supplies',
    patrol: 'Patrol',
    once: 'Once only · choose a path',
    seal: 'Seal of honour',
    delivery: 'Express bonus',
    scout: 'Visit every stop while concealed',
  },
  fr: {
    story: 'Histoire locale',
    peace: 'Ravitaillement',
    patrol: 'Patrouille',
    once: 'Une seule fois · choisis ta voie',
    seal: 'Sceau d’honneur',
    delivery: 'Prime express',
    scout: 'Visiter chaque étape en restant caché',
  },
  es: {
    story: 'Historia local',
    peace: 'Suministros',
    patrol: 'Patrulla',
    once: 'Solo una vez · elige un camino',
    seal: 'Sello de honor',
    delivery: 'Entrega urgente',
    scout: 'Visita todas las paradas sin ser visto',
  },
}
export function regionalTitle(q) {
  if (q.scene) return wordsFor(q.scene.kind) + ' · ' + q.region
  if (q.story) return localStories[q.region][language()][0] + ' · ' + q.region
  return labels[language()][q.role] + ' · ' + q.region
}
// The stock in the backpack and progress since acceptance are separate checks.
export function jobRequirements(p,q,now) {
  const lines=[]
  if (q.scene && !q.scene.done) lines.push(objectiveText(q.scene,language(),now))
  if (q.hunt && q.hunt.kills<q.hunt.count) lines.push(t(q.hunt.name)+' · '+q.hunt.kills+'/'+q.hunt.count)
  if (q.visit && !q.visited && q.site) lines.push(t('Noch zu besuchen')+' · '+[q.site,...(q.route||[])].map(o=>t(o.title)).join(' → '))
  if (q.count) {
    const have=p.bag?.[q.item]||0
    const action=q.role==='craft'?'Seit Annahme herstellen':'Seit Annahme neu sammeln'
    if (q.done<q.count || have<q.count) lines.push(t(q.done<q.count?action:'Im Rucksack benötigt')+
      ' · '+t(names[q.item])+' '+(q.done<q.count?q.done:have)+'/'+q.count)
  }
  return lines.map(line=>'<small translate="no">'+esc(line)+'</small>').join('')
}
export function reputationPanel(state, speaker, offer, read, selected) {
  const { me: p, now } = state
  if (!p || state.guided) return ''
  const l = labels[language()],
    words = stories[language()]
  const city = homeRegion(p),
    quest = state.adventures
      ? selected || (speaker ? jobFor(p, speaker.id) : null)
      : p.quests?.find((q) => q.region)
  if (quest && !quest.region) return ''
  if (speaker && ((!quest && speaker.city !== city) || (quest && contact(quest)?.id !== speaker.id)))
    return ''
  const owner = (role) => contact({ region: city, role })
  const at = (n) => state.entities?.find((o) => o.id === n.id) || n
  const nearby = (n) => homeRegion(p) === n.city && dist(p, at(n)) <= contactRange
  const locate = (n) => {
    const label = esc(n.name) + ' · ' + esc(t(direction(p, at(n), false)))
    return nearby(n)
      ? '<button data-op="talk" data-item="' + n.id + '">' + label + '</button>'
      : '<small>' + label + '</small>'
  }
  const line = (name) => {
    const score = reputation(p, name),
      tier = standing.filter((n) => score >= n).length - 1
    const ending = p.townStories?.[name],
      [title, , result, seal] = localStories[name][language()]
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
      '"></progress>' +
      (ending
        ? '<small>✦ ' + seal + ' · ' + title + ' · ' + words[ending] + '<br>' + result + '</small>'
        : '') +
      (score >= 1500 ? '<small>♛ ' + words.seal + ' · ' + name + '</small>' : '') +
      '</div>'
    )
  }
  const button = (action, key, text, disabled = false) =>
    '<button data-op="quest" data-npc="' +
    (speaker?.id || '') +
    '" data-action="' +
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
      '<span style="white-space:nowrap">' +
      row[6].reduce((a, b) => a + b) / 100 +
      ' %</span>'
    )
  }
  const top = quest?.region || city
  if (state.adventures && !speaker && !selected) {
    const active = (p.quests || [])
      .filter((q) => q.region)
      .map((q) => reputationPanel(state, null, null, read, q))
      .join('')
    const contacts = patrons
      .filter((n) => adventuresFor(p, n, now).length)
      .sort((a, b) => dist(p, a) - dist(p, b))
    return (
      active +
      '<details class="ui-fold" data-fame="available"><summary>! ' +
      wordsFor('available') +
      ' · ' +
      contacts.length +
      '</summary>' +
      contacts
        .map((n) => '<div class="row"><strong>' + n.city + '</strong>' + locate(n) + '</div>')
        .join('') +
      '</details><details class="ui-fold" data-fame="towns"><summary>★ ' +
      l.title +
      '</summary><p>' +
      l.tip +
      '</p><small>' +
      l.premiums +
      ' ' +
      Math.min(heroCount(p, now), 3) +
      '/3</small>' +
      regions.map((r) => line(r.name)).join('') +
      '</details>'
    )
  }
  const person = speaker || contact(quest)
  const personal = state.adventures && person && (quest || offer?.id)
  let html =
    '<article class="order" translate="no"'+(personal?' data-job-for="'+person.id+'" tabindex="-1"':'')+'><div class="eyebrow">' +
    (personal ? t('Persönlicher Auftrag')+' · '+esc(person.name) : l.title) +
    '</div>' +
    (top ? line(top) : '')
  if (quest) {
    const q = quest,
      h = q.hunt,
      ready = readyForReward(q, p.bag),
      giver = contact(q)
    const tier = q.tier === 4 && heroCount(p, now) >= 3 ? 3 : q.tier
    html +=
      '<h3>' +
      regionalTitle(q) +
      ' · ' +
      l.levels[q.tier] +
      (wordsFor(q.challenge) ? ' · ' + wordsFor(q.challenge) : '') +
      '</h3>'
    if (q.ai && q.speech)
      html += '<blockquote>' + esc(q.speech) + '</blockquote>' + (read?.(giver.id, q.speech, !!speaker) || '')
    if (q.scene) {
      const point = objectivePoint(q.scene, p)
      html +=
        '<p>' +
        objectiveText(q.scene, language(), now) +
        '</p>' +
        (point ? '<small>' + esc(t(direction(p, point))) + '</small>' : '')
    } else if (q.count)
      html +=
        '<p>' +
        (q.done<q.count ? t(q.role==='craft'?'Seit Annahme herstellen':'Seit Annahme neu sammeln')+' · ' :
          (p.bag?.[q.item]||0)<q.count ? t('Im Rucksack benötigt')+' · ' : '') +
        esc(t(names[q.item])) +
        ' · ' +
        (q.done<q.count ? q.done : Math.min(q.done, p.bag?.[q.item] || 0)) +
        '/' +
        q.count +
        '</p>'
    if (q.story) html += '<p>' + words[q.role] + ' · ' + localStories[q.region][language()][1] + '</p>'
    if (q.expressUntil > now)
      html += '<small>✦ ' + words.delivery + ' · ' + Math.ceil((q.expressUntil - now) / 1000) + ' s</small>'
    if (q.unseen) html += '<small>✦ ' + words.scout + (q.visited ? ' ✓' : '') + '</small>'
    if (h)
      html +=
        '<p>' + esc(t(h.name)) + ' · ' + h.kills + '/' + h.count + ' · ' + esc(t(direction(p, h))) + '</p>'
    if (q.visit && !q.visited)
      html +=
        '<p>' +
        esc(t(q.site.title)) +
        ' · ' +
        esc(t(direction(p, q.site))) +
        ' · ' +
        l.stops +
        ' ' +
        (1 + (q.route?.length||0)) +
        (q.route?.length ? ' → '+q.route.map(o=>esc(t(o.title))).join(' → ') : '') +
        '</p>'
    if (q.lesson)
      html +=
        '<small>' +
        wordsFor('skill') +
        ' · ' +
        esc(t(skills[q.lesson])) +
        ' +' +
        bonusRate(q, tier) +
        ' %</small>'
    if (!speaker) html += '<p>' + l.back + ' ' + q.region + ' · ' + locate(giver) + '</p>'
    html +=
      '<small>' +
      reward(tier, commissionValue(q, tier, now)) +
      '</small><div class="orderActions">' +
      (speaker && ready && ['rescue', 'lost', 'escort', 'remedy'].includes(q.role)
        ? '<p>' +
          wordsFor('choice') +
          '</p>' +
          button('turnIn', q.id, wordsFor('reward'), !nearby(giver)) +
          button('donate', q.id, wordsFor('donate'), !nearby(giver))
        : speaker
          ? button('turnIn', q.id, l.turnIn, !ready || !nearby(giver))
          : '') +
      button('cancel', q.id, l.cancel) +
      '</div>'
  } else if (city) {
    const choices = state.adventures
      ? adventuresFor(p, speaker, now)
      : localChoices(p, city).filter((o) => !speaker || owner(o.role)?.id === speaker.id)
    if (state.adventures) {
      const o = choices.find((o) => o.key === offer?.id)
      if (o) {
        const paid = o.tier === 4 && heroCount(p, now) >= 3 ? 3 : o.tier
        const [min, max] = payouts[paid]
        const title = offer.ai ? offer.title : wordsFor(o.kind) || l[o.role]
        const task = preview(o, language())
        html +=
          '<h3>✦ ' +
          esc(title) +
          ' · ' +
          l.levels[o.tier] +
          (wordsFor(offer.challenge) ? ' · ' + wordsFor(offer.challenge) : '') +
          '</h3>' +
          (o.follow ? '<p>' + wordsFor('later') + '</p>' : '') +
          (offer.ai ? '<blockquote>' + esc(offer.speech) + '</blockquote>' : '') +
          (read?.(speaker.id, offer.ai ? offer.speech : task, true) || '') +
          '<p>' +
          esc(task) +
          '</p><small>' +
          wordsFor('team') +
          ' · ' +
          wordsFor('skill') +
          ' · ' +
          esc(t(skills[trainingFor(o, p)])) +
          ' +' +
          bonusRate({ ...o, challenge: offer.challenge }, paid) +
          ' %<br>' +
          reward(paid, min + '–' + max) +
          '</small><div class="orderActions">' +
          button('accept', o.key, l.accept, !nearby(speaker)) +
          (choices.filter((v) => !v.story).length > 1
            ? button('another', o.key, wordsFor('more'), !nearby(speaker))
            : '') +
          '</div>'
      }
    }
    const paths = choices.filter((o) => o.story)
    if (paths.length) {
      const story = localStories[city],
        [name, text, , seal] = story[language()]
      html +=
        '<details data-fame="story" class="ui-fold"><summary>✦ ' +
        words.story +
        ' · ' +
        name +
        '</summary><p>' +
        text +
        '</p><small>' +
        story.sites.map((o) => esc(t(o))).join(' → ') +
        '<br>' +
        words.once +
        ' · ✦ ' +
        seal +
        '</small>'
      for (const path of paths) {
        html +=
          '<div class="row"><div><strong>' +
          words[path.role] +
          '</strong> · ' +
          path.count +
          ' × ' +
          esc(t(names[path.item])) +
          (path.role === 'patrol' ? ' + ' + l.hunt : '') +
          '</div>' +
          (speaker
            ? button('commission', path.key, l.accept, !nearby(speaker) || p.quests?.length >= activeLimit)
            : locate(owner(path.role))) +
          '</div>'
      }
      html += '<small>' + reward(2, '200–450') + '</small></details>'
    }
    if (state.adventures) return html + '</article>'
    html +=
      '<details data-fame="offers" class="ui-fold"><summary>' +
      l.job +
      ' · ' +
      city +
      '</summary><small>' +
      l.tip +
      '</small>'
    for (const [tier, required] of thresholds.entries()) {
      const items = choices.filter((o) => !o.story && o.tier === tier)
      if (!items.length) continue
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
        { de: 'Warenwert', en: 'goods value', fr: 'valeur des biens', es: 'valor de la mercancía' }[
          language()
        ] +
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
          (o.role === 'craft'
            ? '<br>✦ ' + words.delivery + ' · ' + 90 * (tier + 1) + ' s'
            : o.role === 'scout'
              ? '<br>✦ ' + words.scout
              : '') +
          '</small></div>' +
          (speaker
            ? button(
                'commission',
                o.key,
                wait > 0 ? wait + ' min' : l.accept,
                !nearby(speaker) || !o.eligible || wait > 0 || p.quests?.length >= activeLimit,
              )
            : locate(owner(o.role))) +
          '</div>'
      }
      html += '</details>'
    }
    html += '</details>'
  }
  if (speaker) return html + '</article>'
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
    ' · ' +
    words.story +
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
