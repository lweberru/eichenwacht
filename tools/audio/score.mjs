// Eichenwacht, H02. All timings in eighth notes including the syllable track.
// One source for the live rehearsal, MIDI, the game bank and the SFZ sampler.
function score(name, bpm, meter, bars) {
  const events = []
  const note = (voice, midi, start, length, velocity, text) =>
    events.push({ voice, midi, start, length, velocity, ...(text && { text }) })
  return { name, bpm, meter, bars, events, note }
}

// Our opening horn call from H01, in D dorian. Both versions use the same lead.
export function oath(victory = false) {
  const song = score(victory ? 'Heimkehr der Wacht' : 'Der Eid unter der Eiche', victory ? 104 : 80, 8, 6)
  const { note } = song
  const lines = [
    [[2,62,1],[3,64,1],[4,65,2],[6,69,2]], [[0,71,2],[2,67,2],[4,64,4]],
    [[2,62,1],[3,64,1],[4,65,2],[6,69,2]], [[0,71,2],[2,67,1],[3,62,1],[4,64,4]],
    [[0,62,6],[6,57,2]], [[0,62,7]],
  ]
  const harmony = [[38,53,57,62],[38,55,59,64],[38,53,57,62],[36,55,60,64],[38,53,57,62],[38,50,57,62]]
  lines.forEach((line, b) => {
    const t = 8*b, [bass, third, fifth, top] = harmony[b]
    for (const [at, pitch, len] of line) {
      note('horn', pitch-12, t+at, len*.96, 85 + (at === 0 ? 9 : 0))
      if (victory || b >= 2) note(victory ? 'flute' : 'fiddle', pitch, t+at, len*.93, victory ? 58 : 40)
    }
    note('cello', bass, t, 7.7, 54)
    note('strings', fifth, t, 7.8, 34)
    note('strings', third, t, 7.7, 33)
    if (victory) {
      note('timp', bass+12, t, 3, 74)
      for (const i of b === 5 ? [0] : [0,3,4,6]) note('spic', bass+12, t+i, .86, i ? 52 : 70)
      if (b === 0 || b === 5) note('cymbal', 60, t, 7, 43)
      note('bell', top+24, t, 4, 33)
    } else {
      for (const [i, pitch] of [third,fifth,top,fifth].entries())
        note('harp', pitch, t+i*(b===5 ? .15 : 2), 4, 55-i*6)
    }
  })
  return song
}

// Elva's lantern. German syllables, 6/8, two strong beats per bar.
// The two-bar lines leave the end of the second bar for breath and answers.
const refrain = [
  'Leuch- te, klei- nes Fens- ter- licht,', 'weit ins Land hin- ein.',
  'Fin- det er den Heim- weg nicht,', 'sollst du Leit- stern sein.',
]
const verses = [
  ['Sil- bern war der Se- gel- saum,', 'blau die off- ne See.',
   'Hoch am Mast ein grü- ner Zweig,', 'hier im Tal schon Schnee.'],
  refrain,
  ['Sechs am Tisch im Stil- len Hirsch,', 'sie- ben Krü- ge voll.',
   'Frag mich nicht, für wen der Krug', 'drü- ben war- ten soll.'],
  refrain,
]
export function lantern() {
  const song = score('Der siebte Krug', 108, 6, 36)
  const { note } = song
  const chords = { D:[50,57,65], C:[48,55,64], G:[55,59,62], F:[53,57,60], A:[45,52,60] }
  const verse = [[62,64,65,67,69,67,65],[64,62,60,64,62],[65,67,69,71,72,71,69],[67,65,64,60,62]]
  const chorus = [[69,69,72,71,69,67,65],[67,69,71,67,64],[69,69,72,71,69,67,65],[67,65,64,60,62]]
  const intro = [[62,65,69],[71,69,67],[65,64,60],[62,57,60]]
  for (let b=0; b<song.bars; b++) {
    const section = Math.floor((b-4)/8), hook = section >= 0 && section%2 === 1
    const bar = (b+4)%8, line = Math.floor(bar/2), t = 6*b, last = b === 35
    const chord = b < 4 ? 'DGCD'[b] : (hook ? 'FFGCFDCD' : 'DCCDGFCD')[bar]
    const [root, fifth, high] = chords[chord]
    // Plucked strings are the lute stand-in in the existing game bank.
    for (const [i,pitch] of [root, fifth, high, fifth, high, fifth].entries()) {
      if (last && i>2) break
      note('harp', pitch, t+i*(last ? .12 : 1), 2.45, i%3 ? 39 : 68)
    }
    note('frame',60,t,1,hook ? 70 : 56)
    if (!last) note('frame',60,t+3,.8,44)
    if (hook && !last) for (const i of [2,5]) note('tamb',60,t+i,.75,33)
    if (b<4) {
      intro[b].forEach((pitch,i)=>note('fiddle',pitch,t+[0,3,5][i],[2.9,1.9,.9][i],74))
      if (b%2) note('flute', high+12,t,3.8,46)
      continue
    }
    const pitches = (hook ? chorus : verse)[line]
    if (bar%2 === 0) {
      const words = verses[section][line].split(' ')
      const beats = words.length === 7 ? [0,2,3,5,6,8,9,11] : [0,2,3,5,6,10]
      pitches.forEach((pitch,i)=>note('vocal',pitch,t+beats[i],beats[i+1]-beats[i]-.12,i%2 ? 72 : 87,words[i]))
    }
    note('fiddle', hook ? root+12 : fifth+12, t, last ? 5.3 : 2.75, hook ? 45 : 35)
    if (!last) note('fiddle', high, t+3, 2.5, 37)
    if (bar%2 && !last) {
      note('flute',high+12,t+4,.91,54)
      note('flute',fifth+12,t+5,.88,46)
    }
  }
  return song
}

export function seconds(song, eighths) {
  return eighths*30/song.bpm
}

// Four bars of count-in and the first eight-bar refrain, with the original
// accompaniment. Exclude the end of the verse from the singer's part.
export function lanternRefrain() {
  const song = lantern()
  const offset = 8 * song.meter
  const events = song.events
    .filter(e => e.start >= (e.voice === 'vocal' ? 12 : 8) * song.meter && e.start < 20 * song.meter)
    .map(e => ({ ...e, start: e.start - offset }))
  return { name: song.name + ' · Refrain', meter: song.meter, bpm: song.bpm, bars: 12, events }
}
