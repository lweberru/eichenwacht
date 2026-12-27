import { biome, piers } from './land.js'

// Twenty equal periods per cycle. The default keeps the old sequence, including
// the offset of every shower across restarts and manual overrides.
export const precipitationRates = [0, 10, 20, 35, 50]
export const weatherMinutes = [1, 2, 4, 6, 10]
const wet = [8, 3, 9, 15, 1, 6, 12, 17, 10, 19]
export function forecast(now, { precipitation = 20, weatherInterval = 2 }) {
  const i = Math.floor(now / (weatherInterval * 60000)) % 20
  const rank = wet.indexOf(i)
  if (rank >= 0 && rank < precipitation / 5) return i === 8 || i === 17 ? 'storm' : 'rain'
  return i === 2 || i === 7 || i === 14 ? 'wind' : 'sun'
}

// Eisbucht straddles the coastal snow line. Include both sides of the harbour.
export function winter(x, z) {
  const bay = piers[1]
  return biome(x, z) === 'frost' || (x - bay.x + 10) ** 2 + (z - bay.z) ** 2 < 33 ** 2
}

export function localWeather(p, sky, names) {
  if ((sky === 'rain' || sky === 'storm') && winter(p.x, p.z))
    return sky === 'storm' ? 'Schneesturm' : 'Schneefall'
  return names[sky]
}
