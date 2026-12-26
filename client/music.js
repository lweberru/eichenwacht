import { songs } from './songbook.js'
import { themes, region, battleScore } from './battle.js'
import { town } from './world.js'
import { biome } from './land.js'
import { depthAt } from './depths.js'
import { darkness } from './exploration.js'

const { spring, market, green, road, north, marsh, night, inn, crown, coast, vault, echo } = songs
export const programs = {
  gate: [spring, crown, green, night],
  town: [market, spring, coast, inn, green],
  hall: [crown, spring, road],
  tavern: [songs.embers, songs.lanterns, inn],
  tavernKeys: [songs.keys, songs.lanterns, inn],
  tavernShore: [songs.shore, songs.embers, songs.lanterns, inn],
  journey: [road, green, coast],
  sea: [coast, night, road],
  forest: [green, road, spring, coast, market],
  cold: [north, night, green, road],
  bog: [marsh, echo, night],
  dark: [night, marsh, north, spring],
  depths: [vault, echo, marsh],
  fight: [themes[0], themes[1]],
  frostFight: [themes[2], themes[3]],
  deepFight: [themes[4], themes[5]],
}

// Use the same local programme for a settlement and each of its quarters.
// This also keeps the live arrangements in character between recordings.
const townAreas = {
  Lichtfurt: 'town', Frostwacht: 'cold', Dornhafen: 'sea', Goldhain: 'hall',
  Falkenfels: 'town', Weidenbrück: 'forest', Hochquell: 'cold',
}
const fieldThemes = {
  town: 'market', hall: 'crown', forest: 'wood', journey: 'wood', sea: 'coast',
  cold: 'frost', bog: 'mist', dark: 'mist',
}
export function landscapeFor(area) {
  return fieldThemes[area]
}

// Let the previous battle phrase breathe between groups of enemies.
// Menu, inn and death transitions should still take immediate priority.
export function musicTransition() {
  let battle, until
  return (area, now, reset = false) => {
    if (!reset && programs[area]?.[0].drums) {
      battle = area
      until = now + 2.5
    } else if (!reset && battle && now < until && (landscapeFor(area) || area === 'depths')) {
      return battle
    } else battle = undefined
    return area
  }
}

export function sceneFor(p, state) {
  if (!p) return 'gate'
  if (state?.combat) return ['fight', 'frostFight', 'deepFight'][region(p)]
  if (p.room?.royal || p.room?.stone) return 'hall'
  if (p.room?.kind === 'inn') {
    const ending = state?.voyage?.ending
    return ending === 1 ? 'tavernKeys' : ending === 3 ? 'tavernShore' : 'tavern'
  }
  if (p.room) return p.room.kind === 'port' ? 'sea' : townAreas[town(p)?.name] ?? 'town'
  if (p.trip) return p.trip.kind === 'port' ? 'sea' : 'journey'
  if (depthAt(p)) return 'depths'
  const place = town(p)
  if (place) return place.role === 'Hafen' ? 'sea' : townAreas[place.name] ?? 'town'
  const land = biome(p.x, p.z)
  if (land === 'frost') return 'cold'
  if (land === 'bog') return 'bog'
  if (land === 'beach') return 'sea'
  if (state?.now != null && darkness(state.now) > 0.6) return 'dark'
  return land === 'wood' ? 'forest' : 'journey'
}

// One complete measure, in seconds relative to its downbeat. Different parts
// have their own rhythm, dynamics, phrasing, register and point of entry.
export function measure(song, index, play) {
  if (song.drums) return battleScore(song, index, play)
  const part = Math.floor(index / 8),
    bar = index % 8,
    returnHome = part === 3
  const { chord, lead, counter } = song.sections[part % 3][bar]
  const style = song.style,
    dance = style === 'dance' || style === 'jig',
    deep = style === 'deep' || style === 'mist'
  const slow = style === 'ice' || deep
  const step = (30 / song.tempo) * (bar === 7 ? (returnHome ? 1.115 : 1.04) : 1)
  const size = lead.length,
    length = step * size,
    half = length / 2
  const [root, low, mid, high] = chord
  const shape = [0.91, 0.99, 1.02, 0.92, 1, 1.07, 1.03, 0.86][bar] * [1, 0.98, 0.84, 1.04][part]
  const last = index === song.bars - 1
  function line(notes, voice, level) {
    for (let i = 0; i < size; i++) {
      if (typeof notes[i] !== 'number') continue
      let hold = 1
      while (notes[i + hold] === '-') hold++
      const shift = voice === 'horn' || (voice === 'cello' && notes === lead) ? -12 : 0
      const grace = i % 2 && dance ? 0.014 : 0
      play(
        voice,
        notes[i] + shift,
        step * i + grace,
        step * hold * (dance ? 0.88 : 0.99),
        level * shape * (i === 0 ? 1.06 : i === size / 2 ? 1 : hold === 1 ? 0.81 : 0.94),
      )
    }
  }
  const solo = song.solo[part % 3]
  line(lead, solo, dance ? 0.44 : 0.38)
  if (part !== 2 || bar % 4 >= 2) line(counter, solo === 'reed' ? 'cello' : 'reed', 0.225)
  if (returnHome && (bar >= 4 || bar === 0)) line(lead, solo === 'strings' ? 'flute' : 'strings', 0.135)

  if (dance) {
    play('spic', root, 0, step * 1.6, 0.4)
    play('pizz', mid, step, 0.62, 0.29)
    if (!last) {
      play('spic', root + 7, half, step * 1.6, 0.32)
      play('pizz', low, half + step, 0.48, 0.21)
      play('pizz', high, half + step + 0.012, 0.57, 0.17)
      if (style === 'jig' || part === 1 || returnHome) {
        play('frame', 60, 0, 0.4, 0.29)
        play('tamb', 60, half, 0.39, 0.135)
        if (bar % 2 === 1) play('frame', 63, step * 5, 0.25, 0.19)
      }
    }
  } else {
    play('cello', root, 0, length * 0.97, 0.26 * shape)
    if (deep || style === 'march' || part === 1 || returnHome)
      play('bass', root >= 40 ? root - 12 : root, 0, length, 0.22)
  }
  if (!dance || part === 1 || returnHome) {
    play('strings', mid, 0.022, length * 0.96, 0.135 * shape)
    if (!deep || part === 1) play('strings', high, 0.041, length * 0.93, 0.104 * shape)
    if ((part === 1 || style === 'march') && solo !== 'horn')
      play('horn', low, 0.052, length * 0.82, 0.138)
  }
  const pattern = slow
    ? [0, -1, -1, 2, -1, 1, -1, 3]
    : part === 2
      ? [0, -1, 1, 3, -1, 2, 1, -1]
      : bar % 2
        ? [0, 2, 3, 4, 3, -1, 2, 1]
        : [0, 1, 2, 3, -1, 2, 4, 3]
  const strings = [root + 12, low, mid, high, low + 12]
  for (let i = 0; i < size; i++) {
    const pick = pattern[i]
    if (pick < 0 || (last && i >= size / 2) || (dance && i % 3 !== 0)) continue
    play(
      'harp',
      strings[pick],
      i * step + 0.009,
      1.9,
      (i === 0 ? 0.35 : 0.23) * shape * (deep ? 0.65 : 1),
    )
  }
  if (style === 'ice' && bar % 2 === 0) play('bell', mid + 24, half, 1.9, 0.068)
  if (deep && bar === 0) play('gong', 60, 0, 3.8, 0.115)
  if (style === 'march' || (returnHome && style === 'flow')) {
    play('timp', root + 7, 0, 1.3, 0.21)
    if (!last) play('frame', 59, half, 0.5, 0.175)
    if (style === 'march' && part === 1) play('snare', 59, step * 6, 0.48, 0.115)
  }
  return length
}
