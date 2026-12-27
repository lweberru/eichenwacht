import { martialIcon } from './itemArt.js'
import { effectName } from './martialRack.js'
import { t, language } from './i18n.js'

const icons = {
  hope:'aegis', oak:'ward', path:'N09', bastion:'lifeflow', rock:'N05',
  recovery: 'bandage', guardian: 'shield', stun: 'N10', slow: 'ice', root: 'F08', silence: 'F14', aim: 'target', aiming: 'bow',
  brace: 'shield', hidden: 'invisible', stunImmune: 'will', rootImmune: 'N09',
}

// Updating a timer must not rebuild the team row or interrupt target selection.
export function showBadges(host, entries, now) {
  if (!entries?.length && !host.childElementCount) return
  let i = 0
  for (const [id, until, warning] of entries || []) {
    if (until <= now) continue
    let badge = host.children[i]
    if (!badge) {
      badge = document.createElement('span')
      badge.append(document.createElement('b'))
      host.append(badge)
    }
    const key = id + language() + !!warning
    if (badge.badgeKey !== key) {
      badge.badgeKey = key
      badge.dataset.boon = id
      badge.className = warning ? 'warning' : ''
      badge.title = t(effectName(id))
      badge.style.cssText = martialIcon(icons[id] || id)
      badge.lastChild.textContent = ''
    }
    const seconds = Math.ceil((until - now) / 1000)
    const time = seconds >= 100 ? Math.ceil(seconds / 60) + 'm' : String(seconds)
    if (badge.lastChild.textContent !== time) {
      badge.lastChild.textContent = time
      badge.setAttribute('aria-label', badge.title + ' · ' + (seconds >= 100 ? time : time + ' s'))
    }
    i++
  }
  while (host.childElementCount > i) host.lastElementChild.remove()
}
