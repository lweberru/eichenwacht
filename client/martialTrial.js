import { arts, martialItems, schoolRank } from './martial.js'
import { names } from './world.js'
import { rank, weapons } from './progression.js'
import { remaining } from './combat.js'

// Temporary controls for the isolated course. Leave the normal hotbars intact.
const symbols = {
  N03: 'M3 9h6M2 13h5M4 17h3M7 5l8 7-8 7 11-7zM14 4l8 8-8 8',
  F12: 'M12 2v5m0 10v5M2 12h5m10 0h5M5 9a8 8 0 1 1 0 6M8 16 21 3m-6 1 6-1-1 6',
}
export function trialPanel(send, getTarget) {
  Object.assign(names, martialItems)
  const box = document.createElement('section')
  box.id = 'martial-trial'
  box.innerHTML = '<strong>Kampfprobe</strong><output hidden></output>'
  document.querySelector('#hud').append(box)
  const buttons = {}
  let current
  for (const [id, art] of Object.entries(arts)) {
    const b = document.createElement('button')
    b.innerHTML = '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="' +
      symbols[id] + '"/></svg><span>' + art.name + '<small></small></span>'
    b.title = art.name + ' · Rang ' + art.rank + ' · ' + (art.min ? art.min + '–' : 'bis ') +
      art.range + ' m · ' + art.cooldown + ' s Pause · Alt+K'
    b.dataset.art = id
    b.onclick = () => {
      if (!current.me.arts?.includes(id)) send({ op: 'learnArt', art: id })
      else send({ op: 'art', art: id, id: getTarget() })
    }
    box.append(b)
    buttons[id] = b
  }
  return {
    remove() {
      box.remove()
      for (const key of Object.keys(martialItems)) delete names[key]
    },
    use() {
      const active = Object.values(buttons).find(b => !b.hidden && !b.disabled)
      active?.click()
    },
    update(state) {
      current = state
      const { me: p, artActions, now } = state
      box.hidden = !!(p.death || p.jail || p.trip)
      const warning = box.querySelector('output')
      const shot = artActions.find(a => a.to === p.id && a.id === 'F12')
      warning.hidden = !shot
      if (shot) warning.textContent = 'Im Visier! Deckung · ' + seconds(shot.until - now)
      const own = artActions.find(a => a.from === p.id)
      for (const [id, b] of Object.entries(buttons)) {
        const art = arts[id]
        const learned = p.arts?.includes(id)
        const active = weapons[p.weapon]?.group === art.group
        b.hidden = learned && !active
        const have = learned ? rank(p, p.weapon) : schoolRank(p, art)
        const cost = Object.entries(learned ? art.cost : art.learn)
        const short = cost.find(([k, n]) => !(p.bag[k] >= n))
        const cooldown = remaining(p, id, now)
        let text
        if (own?.id === id) text = (art.stationary ? 'Stillhalten · ' : 'Ansturm · ') + seconds(own.until - now)
        else if (have < art.rank) text = 'Rang ' + have + '/' + art.rank
        else if (short) text = names[short[0]] + ' · ' + (p.bag[short[0]] || 0) + '/' + short[1]
        else if (!learned) text = art.learn.gold ? 'Lernen · ' + art.learn.gold + ' Gold' : 'Lehrbuch I lesen'
        else if (cooldown) text = seconds(cooldown * 1000)
        else if (p.sp < art.sp) text = 'Ausdauer ' + Math.floor(p.sp) + '/' + art.sp
        else text = art.sp + ' AU · ' + cost.map(([k]) => p.bag[k] + ' ' + names[k]).join(' · ')
        const detail = b.querySelector('small')
        if (detail.textContent !== text) detail.textContent = text
        b.disabled = !!(have < art.rank || short || (learned && (own || cooldown || p.sp < art.sp)))
        b.classList.toggle('aiming', own?.id === id)
        if (own?.id === id)
          b.style.setProperty('--progress', 100 * (now - own.at) / (own.until - own.at) + '%')
      }
      box.firstChild.textContent = Object.values(buttons).every(b => b.hidden)
        ? 'Kampfprobe · Waffe wählen' : 'Kampfprobe · Alt+K'
    },
  }
}
function seconds(ms) {
  return (Math.max(0, ms) / 1000).toFixed(1).replace('.', ',') + ' s'
}
