import { art } from './itemArt.js'
import { language } from './i18n.js'
import { runeItems, runeNames, gradeEN } from './runeLore.js'
import { runeQuality } from './quality.js'

// Only a server receipt or an explicitly local lesson can start the flourish.
// It never blocks the next order or needs to finish to grant the item.
export function fusion(result, inputs, sound) {
  const gem = runeItems[result]
  if (
    !gem ||
    runeQuality === 'off' ||
    document.hidden ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return
  const en = language() === 'en'
  document.querySelector('.rune-fusion')?.remove()
  const el = document.createElement('button')
  el.type = 'button'
  el.className = 'rune-fusion'
  el.innerHTML =
    '<span class="forge-disc"></span>' +
    inputs
      .map((id, i) => '<i style="--angle:' + (i * 360) / inputs.length + 'deg">' + art(id) + '</i>')
      .join('') +
    '<span class="forge-star">' +
    art(result) +
    '</span><strong>' +
    (en ? gem.en + ' · ' + gradeEN[gem.tier] : runeNames[result]) +
    '</strong><small>' +
    (en ? 'Skip' : 'Überspringen') +
    '</small>'
  el.onclick = () => el.remove()
  document.body.append(el)
  setTimeout(() => el.remove(), 1900)
  sound.effect('rune-forged')
}
