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
  lead: t.lead.map((line) => line.split(' ').map((n) => (n === '-' ? null : Number(n)))),
}))

export function region(p) {
  if (depthAt(p)) return 2
  return biome(p.x, p.z) === 'frost' ? 1 : 0
}

export function battleScore(theme, tick, time, note, hz) {
  const length = theme.bass.length,
    beat = tick % length,
    bar = Math.floor(tick / length) % 8
  const duration = 30 / theme.bpm,
    tonic = theme.root + theme.chords[bar]
  const drum = theme.drums[beat]
  if (drum === 'K' || drum === 'k') {
    note('music', 135, time, 0.39, drum === 'K' ? 0.39 : 0.22, 'sine', 39)
    note('music', 258, time, 0.083, 0.086, 'triangle', 64)
  } else if (drum === 'S' || drum === 't') {
    for (const f of [185, 279, 411])
      note('music', f, time, 0.18, drum === 'S' ? 0.085 : 0.041, 'triangle', f * 0.46)
  }
  const low = hz(tonic + theme.bass[beat])
  note('music', low, time, duration * 1.76, 0.18, 'triangle', low, 0.009)
  if (!beat)
    for (const d of [0, 7])
      note('music', hz(tonic + d), time, duration * length, 0.147, 'sine', hz(tonic + d) * 0.994, 0.06)
  const voice = theme.lead[bar][beat]
  if (voice !== null) {
    const f = hz(theme.root + 12 + voice)
    note('music', f * 0.994, time, duration * 3, 0.127, 'triangle', f, 0.035)
    note('music', f * 1.008, time, duration * 3.1, 0.084, 'sine', f, 0.056)
    note(
      'music',
      f * (theme.crystal ? 2.99 : 2),
      time,
      theme.crystal ? 0.8 : 0.25,
      theme.crystal ? 0.048 : 0.024,
    )
  }
  return duration
}
