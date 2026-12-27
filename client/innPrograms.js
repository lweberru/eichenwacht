// In the station order of settlements in provinces.js. Media loads only inside an inn.
// Change the media URL when replacing a mix, even for cached streaming ranges.
export const innTrack = (id,lang) => './innSongs/' + id + lang + '.mp3?mix=2'
export const innPrograms = [
  [ // Lichtfurt
    {"id": "01", "duration": 122, "de": "Der siebte Krug", "en": "The Seventh Mug", "fr": "La septième chope", "es": "La séptima jarra"},
    {"id": "02", "duration": 157, "de": "Die Mühle lacht", "en": "The Miller's Reel", "fr": "Le rire du moulin", "es": "La risa del molino"},
    {"id": "03", "duration": 124, "de": "Fünf Augen aus Holz", "en": "Five Wooden Eyes", "fr": "Cinq yeux de bois", "es": "Cinco ojos de madera"},
    {"id": "04", "duration": 153, "de": "Unter der Brücke", "en": "Under the Bridge", "fr": "Sous le pont", "es": "Bajo el puente"},
  ],
  [ // Frostwacht
    {"id": "05", "duration": 143, "de": "Ruf der weißen Eule", "en": "White Owl Calling", "fr": "Le cri de la chouette", "es": "El búho blanco"},
    {"id": "06", "duration": 165, "de": "Das Lied der Erzklopfer", "en": "Iron in the Wall", "fr": "Le fer dans la roche", "es": "Hierro en la roca"},
    {"id": "07", "duration": 127, "de": "Äpfel im Eis", "en": "Apples on Ice", "fr": "Pommes sur la glace", "es": "Manzanas sobre hielo"},
    {"id": "08", "duration": 181, "de": "Nordlicht über Glas", "en": "A Ribbon in the Sky", "fr": "Un ruban dans le ciel", "es": "Una cinta en el cielo"},
  ],
  [ // Dornhafen
    {"id": "09", "duration": 160, "de": "Salz auf dem Ärmel", "en": "Salt on My Sleeve", "fr": "Du sel sur ma manche", "es": "Sal en la manga"},
    {"id": "10", "duration": 120, "de": "Der König der Möwen", "en": "King of the Gulls", "fr": "Le roi des mouettes", "es": "El rey de las gaviotas"},
    {"id": "11", "duration": 148, "de": "In der Tiefe schlägt die Uhr", "en": "The Bell Below", "fr": "La cloche engloutie", "es": "La campana sumergida"},
    {"id": "12", "duration": 132, "de": "Das Fass mit den Beinen", "en": "A Barrel on the Run", "fr": "Le tonneau en cavale", "es": "El barril a la fuga"},
  ],
  [ // Goldhain
    {"id": "13", "duration": 126, "de": "Der Imker und die Krone", "en": "Honey for a Crown", "fr": "Du miel pour la couronne", "es": "Miel para la corona"},
    {"id": "14", "duration": 192, "de": "Rosen vor dem Tor", "en": "Roses at the Gate", "fr": "Roses à la porte", "es": "Rosas en la puerta"},
    {"id": "15", "duration": 126, "de": "Des Bäckers List", "en": "The Baker's Bargain", "fr": "Le marché du boulanger", "es": "El trato del panadero"},
    {"id": "16", "duration": 161, "de": "Wenn die Kerzen kürzer sind", "en": "When the Candles Burn Low", "fr": "Quand les bougies s’éteignent", "es": "Cuando se apagan las velas"},
  ],
  [ // Falkenfels
    {"id": "17", "duration": 131, "de": "Feder im Wind", "en": "Feather on the Wind", "fr": "Plume au vent", "es": "Pluma al viento"},
    {"id": "18", "duration": 147, "de": "Hufschlag am Pass", "en": "Hooves on the Pass", "fr": "Sabots au col", "es": "Cascos en el paso"},
    {"id": "19", "duration": 142, "de": "Zwei Schatten am Seil", "en": "Two on the Rope", "fr": "Deux ombres sur la corde", "es": "Dos sombras en la cuerda"},
    {"id": "20", "duration": 130, "de": "Pfeif auf den Zoll", "en": "Whistle at the Toll", "fr": "Siffle au péage", "es": "Silba en el peaje"},
  ],
  [ // Weidenbrück
    {"id": "21", "duration": 169, "de": "Der Brückenbauer", "en": "Oak and Willow", "fr": "Le chêne et le saule", "es": "Roble y sauce"},
    {"id": "22", "duration": 121, "de": "Tanz der Frösche", "en": "The Frogs' Wedding", "fr": "Les noces des grenouilles", "es": "La boda de las ranas"},
    {"id": "23", "duration": 143, "de": "Schilfmeer", "en": "The Reed Sea", "fr": "La mer de roseaux", "es": "El mar de juncos"},
    {"id": "24", "duration": 154, "de": "Der Wald gibt Antwort", "en": "Answer in the Wood", "fr": "La réponse du bois", "es": "Responde el bosque"},
  ],
  [ // Hochquell
    {"id": "25", "duration": 142, "de": "Wo die Quelle singt", "en": "Where the Spring Sings", "fr": "Où chante la source", "es": "Donde canta la fuente"},
    {"id": "26", "duration": 222, "de": "Der letzte Docht", "en": "The Last Wick", "fr": "La dernière mèche", "es": "La última mecha"},
    {"id": "27", "duration": 118, "de": "Die Ziege auf dem Dach", "en": "The Goat on the Roof", "fr": "La chèvre sur le toit", "es": "La cabra en el tejado"},
    {"id": "28", "duration": 172, "de": "Bis die Pässe offen sind", "en": "Till the Pass Is Clear", "fr": "Quand le col sera libre", "es": "Hasta que se abra el paso"},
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
