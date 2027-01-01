// In the station order of settlements in provinces.js. Media loads only inside an inn.
// Change the media URL when replacing a mix, even for cached streaming ranges.
export const innTrack = (id,lang) => './innSongs/' + id + lang + '.mp3?mix=3'
export const innPrograms = [
  [ // Lichtfurt
    {"id": "01", "bar": 1.6666667, "beats": 3, "offset": 0, "duration": 122, "de": "Der siebte Krug", "en": "The Seventh Mug", "fr": "La septième chope", "es": "La séptima jarra"},
    {"id": "02", "bar": 1.76470588, "beats": 4, "offset": 0.08, "duration": 138, "de": "Die Mühle lacht", "en": "The Miller's Reel", "fr": "Le rire du moulin", "es": "La risa del molino"},
    {"id": "03", "bar": 1.55172414, "beats": 3, "offset": 0.08, "duration": 121, "de": "Fünf Augen aus Holz", "en": "Five Wooden Eyes", "fr": "Cinq yeux de bois", "es": "Cinco ojos de madera"},
    {"id": "04", "bar": 2.36842105, "beats": 3, "offset": 0.08, "duration": 146, "de": "Unter der Brücke", "en": "Under the Bridge", "fr": "Sous le pont", "es": "Bajo el puente"},
  ],
  [ // Frostwacht
    {"id": "05", "bar": 1.9565217, "beats": 3, "offset": 0, "duration": 143, "de": "Ruf der weißen Eule", "en": "White Owl Calling", "fr": "Le cri de la chouette", "es": "El búho blanco"},
    {"id": "06", "bar": 1.6, "beats": 4, "offset": 0.08, "duration": 120, "de": "Der Berg schlägt zurück", "en": "The Mountain Hits Back", "fr": "Le mont nous répond", "es": "El monte responde"},
    {"id": "07", "bar": 1.56521739, "beats": 3, "offset": 0.08, "duration": 122, "de": "Äpfel im Eis", "en": "Apples on Ice", "fr": "Pommes sur la glace", "es": "Manzanas sobre hielo"},
    {"id": "08", "bar": 2.33009709, "beats": 4, "offset": 0.08, "duration": 143, "de": "Nordlicht über Glas", "en": "A Ribbon in the Sky", "fr": "Un ruban dans le ciel", "es": "Una cinta en el cielo"},
  ],
  [ // Dornhafen
    {"id": "09", "bar": 1.66666667, "beats": 4, "offset": 0.08, "duration": 130, "de": "Salz auf dem Ärmel", "en": "Salt on My Sleeve", "fr": "Du sel sur ma manche", "es": "Sal en la manga"},
    {"id": "10", "bar": 1.48760331, "beats": 3, "offset": 0.08, "duration": 123, "de": "Der König der Möwen", "en": "King of the Gulls", "fr": "Le roi des mouettes", "es": "El rey de las gaviotas"},
    {"id": "11", "bar": 2.22222222, "beats": 3, "offset": 0.08, "duration": 168, "de": "In der Tiefe schlägt die Uhr", "en": "The Bell Below", "fr": "La cloche engloutie", "es": "La campana sumergida"},
    {"id": "12", "bar": 1.62162162, "beats": 4, "offset": 0.08, "duration": 127, "de": "Das Fass mit den Beinen", "en": "A Barrel on the Run", "fr": "Le tonneau en cavale", "es": "El barril a la fuga"},
  ],
  [ // Goldhain
    {"id": "13", "bar": 1.59292035, "beats": 3, "offset": 0.08, "duration": 125, "de": "Der Imker und die Krone", "en": "Honey for a Crown", "fr": "Du miel pour la couronne", "es": "Miel para la corona"},
    {"id": "14", "bar": 2.44897959, "beats": 4, "offset": 0.08, "duration": 170, "de": "Rosen vor dem Tor", "en": "Roses at the Gate", "fr": "Roses à la porte", "es": "Rosas en la puerta"},
    {"id": "15", "bar": 1.51898734, "beats": 4, "offset": 0.08, "duration": 131, "de": "Des Bäckers List", "en": "The Baker's Bargain", "fr": "Le marché du boulanger", "es": "El trato del panadero"},
    {"id": "16", "bar": 2.85714286, "beats": 4, "offset": 0.08, "duration": 175, "de": "Wenn die Kerzen kürzer sind", "en": "When the Candles Burn Low", "fr": "Quand les bougies s’éteignent", "es": "Cuando se apagan las velas"},
  ],
  [ // Falkenfels
    {"id": "17", "bar": 1.68224299, "beats": 3, "offset": 0.08, "duration": 131, "de": "Feder im Wind", "en": "Feather on the Wind", "fr": "Plume au vent", "es": "Pluma al viento"},
    {"id": "18", "bar": 1.70212766, "beats": 4, "offset": 0.08, "duration": 133, "de": "Hufschlag am Pass", "en": "Hooves on the Pass", "fr": "Sabots au col", "es": "Cascos en el paso"},
    {"id": "19", "bar": 2.79069767, "beats": 4, "offset": 0.08, "duration": 193, "de": "Zwei Schatten am Seil", "en": "Two on the Rope", "fr": "Deux ombres sur la corde", "es": "Dos sombras en la cuerda"},
    {"id": "20", "bar": 1.42011834, "beats": 4, "offset": 0.08, "duration": 123, "de": "Pfeif auf den Zoll", "en": "Whistle at the Toll", "fr": "Siffle au péage", "es": "Silba en el peaje"},
  ],
  [ // Weidenbrück
    {"id": "21", "bar": 2.30769231, "beats": 4, "offset": 0.08, "duration": 174, "de": "Der Brückenbauer", "en": "Oak and Willow", "fr": "Le chêne et le saule", "es": "Roble y sauce"},
    {"id": "22", "bar": 1.5483871, "beats": 4, "offset": 0.08, "duration": 121, "de": "Tanz der Frösche", "en": "The Frogs' Wedding", "fr": "Les noces des grenouilles", "es": "La boda de las ranas"},
    {"id": "23", "bar": 2.92682927, "beats": 4, "offset": 0.08, "duration": 226, "de": "Schilfmeer", "en": "The Reed Sea", "fr": "La mer de roseaux", "es": "El mar de juncos"},
    {"id": "24", "bar": 2.06896552, "beats": 4, "offset": 0.08, "duration": 144, "de": "Der Wald gibt Antwort", "en": "Answer in the Wood", "fr": "La réponse du bois", "es": "Responde el bosque"},
  ],
  [ // Hochquell
    {"id": "25", "bar": 1.89473684, "beats": 3, "offset": 0.08, "duration": 140, "de": "Wo die Quelle singt", "en": "Where the Spring Sings", "fr": "Où chante la source", "es": "Donde canta la fuente"},
    {"id": "26", "bar": 2.05128205, "beats": 4, "offset": 0.08, "duration": 155, "de": "Der letzte Docht", "en": "The Last Wick", "fr": "La dernière mèche", "es": "La última mecha"},
    {"id": "27", "bar": 1.62162162, "beats": 4, "offset": 0.08, "duration": 127, "de": "Die Ziege auf dem Dach", "en": "The Goat on the Roof", "fr": "La chèvre sur le toit", "es": "La cabra en el tejado"},
    {"id": "28", "bar": 2.79069767, "beats": 4, "offset": 0.08, "duration": 171, "de": "Bis die Pässe offen sind", "en": "Till the Pass Is Clear", "fr": "Quand le col sera libre", "es": "Hasta que se abra el paso"},
  ],
]

// All languages share the same arrangement and length in seconds. Use
// absolute server milliseconds so neither empty rooms nor restarts stop a set.
const periods = innPrograms.map(list => list.reduce((ms,song) => ms + 1000 * song.duration, 0))
export const bandFee = { gold:5, grain:1 }

export const innSongs = innPrograms.flat()
export const guestSong = show => show?.guest && innSongs.find(song => song.id === show.guest)

export function requestedSong(station, now, show) {
  const song = guestSong(show) || innPrograms[station]?.[show?.index]
  return song && now < show.start + song.duration * 1000 ? song : undefined
}

export function innPosition(station, now, show) {
  const list = innPrograms[station]
  // The last paid downbeat anchors the whole programme, including restarts.
  let ms = now % periods[station]
  if (show && list[show.index] && now >= show.start) {
    ms = now - show.start
    // A guest performance is a single interlude. Index 4 never enters the
    // local rotation. show.index is the local track due immediately after it.
    const extra = guestSong(show)
    if (extra) {
      if (ms < extra.duration * 1000) return { index:list.length, time:ms / 1000 }
      ms -= extra.duration * 1000
    }
    for (let i=0; i<show.index; i++) ms += list[i].duration * 1000
    ms %= periods[station]
  }
  for (let index = 0; index < list.length; index++) {
    const length = list[index].duration * 1000
    if (ms < length) return { index, time: ms / 1000 }
    ms -= length
  }
}

// Even a muted client sees the correct instruments and metre, without downloading audio.
export function silentBeat(station, now, show) {
  if (!innPrograms[station] || !Number.isFinite(now)) return
  const { index, time } = innPosition(station, now, show)
  const song = innPrograms[station][index] ?? guestSong(show)
  return song && songBeat(song.id, song, time)
}

export function songBeat(song, timing, time) {
  const ms = time * 1000
  const cues = timing.cues
  let lo = 0, hi = cues?.length ?? 0
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (cues[mid][1] <= ms) lo = mid + 1
    else hi = mid
  }
  const cue = cues?.[lo]
  const syllable = cue && ms >= cue[0] ? Math.sin(Math.PI * (ms - cue[0]) / (cue[1] - cue[0])) : 0
  const seconds = Math.max(0, time - (timing.offset ?? 0))
  return { phase: (seconds / timing.bar) % 1, syllable, song, beats: timing.beats || 4 }
}
