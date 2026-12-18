import { biome } from './land.js'
import { depthAt } from './depths.js'

// Original battle themes. Each row describes a bar, in eighth notes.
// Chords are relative to the tonic, a dash in the melody lets the previous note ring.
export const themes = [
  {
    name: 'Jagd im Farn',
    root: 38,
    bpm: 142,
    drums: 'K..tk.S.',
    bass: [0, 7, 12, 7, 0, 3, 7, 10],
    chords: [0, -2, -4, -5, 0, 3, -2, -5],
    lead: [
      '14 - 17 19 21 - 19 17',
      '15 12 - 15 19 - 22 -',
      '24 - 21 17 19 17 12 -',
      '13 - - 16 19 16 13 -',
      '14 14 - 17 21 22 21 -',
      '24 21 19 - 17 - 21 -',
      '22 - 19 15 12 - 19 17',
      '16 13 9 - 13 - - -',
    ],
  },
  {
    name: 'Hufschlag',
    root: 40,
    bpm: 156,
    drums: 'K.tS.t',
    bass: [0, 12, 7, 0, 12, 10],
    chords: [0, 0, -5, -5, -2, 3, -4, -5],
    lead: [
      '19 - 15 12 - 15',
      '19 - 22 24 - -',
      '17 - 12 14 15 14',
      '12 - - 7 - -',
      '10 12 14 17 - 19',
      '22 - 19 15 - 19',
      '20 - 19 15 12 -',
      '11 - 7 11 - -',
    ],
  },
  {
    name: 'Zersplitterter See',
    root: 37,
    bpm: 128,
    drums: 'K..S.K.',
    bass: [0, 12, 7, 0, 7, 13, 12],
    crystal: true,
    chords: [0, 1, 0, -2, -4, 1, -2, 0],
    lead: [
      '24 - 25 19 - 15 13',
      '20 - 17 13 - - 20',
      '19 15 13 12 - - -',
      '17 - 14 10 12 14 -',
      '15 - 12 8 - 15 19',
      '20 - 24 25 24 - 20',
      '22 17 - 14 - 10 13',
      '12 - - 7 12 - -',
    ],
  },
  {
    name: 'Nordwacht',
    root: 35,
    bpm: 134,
    drums: 'K..kS.t.',
    bass: [0, 7, 12, 19, 0, 7, 12, 7],
    crystal: true,
    chords: [0, -4, 3, -2, 5, 0, -4, -5],
    lead: [
      '12 - 19 - 15 14 12 -',
      '8 - 12 15 20 - 19 -',
      '22 - - 19 15 17 19 -',
      '17 - 14 - 10 - - -',
      '17 17 20 - 24 - 20 -',
      '19 - 15 12 19 - 22 -',
      '20 - 19 - 15 12 8 -',
      '7 - 14 11 7 - - -',
    ],
  },
  {
    name: 'Unter dem Stein',
    root: 36,
    bpm: 132,
    drums: 'K.t.Sk..K.',
    bass: [0, 0, 7, 12, 0, 1, 7, 13, 7, 0],
    chords: [0, 1, -2, 0, 3, 1, 0, -5],
    lead: [
      '12 - - 13 12 - 7 - 6 -',
      '8 13 - - 17 - 13 8 - -',
      '10 - 13 - 17 16 13 - 10 -',
      '12 - - 7 - - 6 7 - -',
      '15 - 19 - 22 19 15 - 12 -',
      '13 - - 20 17 13 - 8 - -',
      '7 - 12 - 15 13 12 - 7 -',
      '11 - - 14 - 11 7 - - -',
    ],
  },
  {
    name: 'Der letzte Riegel',
    root: 39,
    bpm: 150,
    drums: 'K.tSK.tS',
    bass: [0, 7, 12, 0, 3, 12, 7, 10],
    chords: [0, -2, 0, -5, 3, 2, 1, 0],
    lead: [
      '12 15 - 19 18 19 - -',
      '17 - 13 10 13 - 17 -',
      '19 15 12 - 7 12 - 15',
      '14 - 11 7 11 - - -',
      '15 - 19 - 22 19 - 15',
      '14 17 - 21 17 14 9 -',
      '13 17 20 - 17 - 13 -',
      '12 - - 7 6 7 12 -',
    ],
  },
].map((t) => ({
  ...t,
  bars: 24,
  lead: t.lead.map((line) => line.split(' ').map((n) => (n === '-' ? null : Number(n)))),
}))

export function region(p) {
  if (depthAt(p)) return 2
  return biome(p.x, p.z) === 'frost' ? 1 : 0
}

// Three orchestrations of each motif. First the pursuit, then a half-time
// response from the horns, finally a full string section over the short bows.
export function battleScore(theme, index, play) {
  const size = theme.bass.length,
    bar = index % 8,
    act = Math.floor(index / 8)
  const step = 30 / theme.bpm,
    length = step * size
  const root = theme.root + theme.chords[bar],
    voice = theme.lead[bar]
  const middle = Math.floor(size / 2)
  play('bass', root > 39 ? root - 12 : root, 0, length, 0.28)
  play('cello', root + 12, 0, length * 0.93, 0.24)
  play('strings', root + 24 + 7, 0, length * 0.95, act === 1 ? 0.12 : 0.19)
  if (bar === 0 || bar === 4) play('cymbal', 60, 0, 2.1, bar === 0 ? 0.14 : 0.08)
  if (act === 1 || bar % 4 === 3) {
    play('horn', root + 12, 0, step * middle, 0.34)
    play('horn', root + 19, step * middle, step * (size - middle), 0.28)
  }
  for (let i = 0; i < size; i++) {
    const at = i * step,
      accent = i === 0 || i === middle
    const drum = theme.drums[i]
    if (drum === 'K' || drum === 'k') {
      play('kick', 60, at, 0.93, drum === 'K' ? 0.72 : 0.38)
      play('timp', root + 7, at, 0.85, drum === 'K' ? 0.45 : 0.31)
    } else if (drum === 'S' || drum === 't') {
      play('snare', 60, at, 0.42, drum === 'S' ? 0.34 : 0.17)
    }
    if (act !== 1 || i % 2 === 0) {
      play('spic', root + theme.bass[i], at, step * 1.35, accent ? 0.47 : 0.32)
    }
    if (act === 2 && !accent) play('tamb', 60, at, 0.23, 0.09)
    if (bar % 4 === 3 && i >= size - 2)
      play('snare', 60, at + step * 0.5, 0.23, 0.11 + (i - size + 2) * 0.07)
    if (voice[i] === null) continue
    let hold = 1
    while (voice[i + hold] === null) hold++
    const midi = theme.root + 12 + voice[i]
    play(
      [midi < 55 ? 'cello' : 'fiddle', 'horn', 'strings'][act],
      act === 1 ? midi - 12 : midi,
      at,
      step * hold,
      accent ? 0.44 : 0.365,
    )
    if (theme.crystal && (accent || hold > 1)) play('bell', midi + (midi < 63 ? 24 : 12), at, 1.3, 0.09)
    if (act === 2) play('spic', midi - 12, at, step * hold, 0.23)
  }
  return length
}
