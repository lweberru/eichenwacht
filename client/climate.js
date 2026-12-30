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

// Percentages are shares of total time. Strong weather is part of 'active'.
// Weights select a phenomenon, not four independent rolls on every tick.
export const weatherKinds = ['rain','snow','fog','wind']
export const climates = {
  bog:     ['Irrlichtermoor',24,3, [27,0,66,7]],
  wood:    ['Wald',20,3, [69,0,19,12]],
  frost:   ['Nordfrost',23,3, [0,76,6,18]],
  steppe:  ['Kupfersteppe',18,3, [6,0,0,94]],
  orchard: ['Honigauen',14,1, [53,0,28,19]],
  beach:   ['Saphirküste',20,3, [24,0,23,53]],
}
export function regionAt(x,z) {
  return winter(x,z) ? 'frost' : biome(x,z)
}
// The key is the event type, shared by every wave, grade and elite variant.
export const eventWeather = {
  orcs:'wind', dragons:'rain', frost:'snow', ghosts:'fog', siege:'wind', arson:'wind',
  stars:'sun', wolves:'fog', robbers:'rain', brood:'fog', pirates:'rain', plague:'fog',
  rift:'wind', winter:'snow', walls:'wind', bloodmoon:'fog', triad:'rain',
}
export function eventRule(config,kind) {
  const rule=config.eventRules?.[kind]
  return {chance:rule?.chance ?? config.link, strength:rule?.strength ?? 1}
}
export function initialClimate(rules = {}) {
  const regions = {}
  for (const [region,[,normal,peak,base]] of Object.entries(climates)) {
    const weights = [...base]
    let active = normal
    if (rules.precipitation != null && rules.precipitation !== 20) {
      // A low legacy setting caps wet time without wiping out regional fog
      // or turning dry grasslands into copies of the northern snow belt.
      const wet = rules.precipitation
      const k = region==='frost' ? 1 : 0
      if (wet<20) {
        weights[k] = Math.min(base[k], Math.floor(100*wet/normal))
      } else {
        active = normal + wet - 20
        weights[k] = Math.round((normal*base[k]+100*(wet-20))/active)
      }
      const remaining=100-weights[k]
      weights[2]=Math.round(remaining*base[2]/(base[2]+base[3]))
      weights[3]=remaining-weights[2]
    }
    regions[region] = {active,strong:peak,weights}
  }
  return { enabled:true, link:30, eventRules:{}, windLight:8, windStrong:18, visibility:100, minutes:rules.weatherInterval ?? 2, regions }
}
export const climateLabel = {
  rain:['','Regen','Gewitter'], snow:['','Schneefall','Schneesturm'],
  fog:['','Nebel','Dichter Nebel'], wind:['','Windig','Starkwind'],
}
export const windArrow = angle => ['↓','↘','→','↗','↑','↖','←','↙'][Math.round(angle/45)%8]
export function weatherSight(w,region,visibility=100) {
  const limit=Math.min([48,42,30][w.rain], [48,38,22][w.snow], [48,32,16][w.fog],
    region==='steppe' ? [48,42,28][w.wind] : 48)
  return Math.round(48-(48-limit)*visibility/100)
}
export function skyKey(w) {
  const wet = w.rain || w.snow
  return wet===2 ? 'storm' : wet ? 'rain' : w.wind ? 'wind' : 'sun'
}

// The strike and its echo share an anchor in world space within each storm cell.
export function stormStrike(seconds,p) {
  const turn=Math.floor(seconds/19)
  const x=Math.floor(p.x/64), z=Math.floor(p.z/64)
  const a=turn*2.4+x*3.1+z*.97
  const sx=x*64+32+Math.sin(a)*26, sz=z*64+32+Math.cos(a)*26
  return {x:sx,z:sz,delay:.35+Math.min(2.4,Math.hypot(sx-p.x,sz-p.z)*.044)}
}
