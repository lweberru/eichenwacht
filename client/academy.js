import { dist } from './world.js'
import { sight } from './depths.js'
import { instructors } from './martialGrounds.js'

export const teacherFor = group => instructors.find(o => o.group === group)
export const inClass = (p, teacher) => !p.room && !p.trip && !p.jail && !p.death && !p.instance &&
  dist(p, teacher) <= 2.45 && sight(p, teacher)

export const courses = {
  melee: { intro: 'Garrik · Waffenmeister', site: 'Übungsplatz am Nordtor',
    steps: [
      ['N02', 'Schütze dich mit Eiserner Haut. Mit einem Schild blockst du noch mehr Schaden.'],
      ['N01', 'Geh dicht an die Übungspuppe. Wähle sie aus und setze Blutiger Schnitt ein.'],
      ['N03', 'Ab Rang 4 zeige ich dir den Ansturm. Nimm 4 bis 12 m Anlauf und halte den Weg zur Puppe frei.'],
    ],
    done: 'Jetzt sitzt der Ansturm. Im Kampf kannst du damit die Lücke zu einem Schützen schließen.',
  },
  ranged: { intro: 'Elara · Waldläuferin', site: 'Schießstand am Nordtor',
    steps: [
      ['F02', 'Mit Bogen oder Armbrust kannst du Windlauf einsetzen. Einen Bogen baust du aus 4 Holz und 2 Glutharz oder kaufst ihn am Markt.'],
      ['F01', 'Tippe die Zielscheibe an und löse Schnellschuss aus. Schau, wie viele Pfeile noch im Köcher sind.'],
      ['F03', 'Ab Rang 4 lehre ich dich den Brandpfeil. Ziele auf die Scheibe. Ein brennender Baum kostet dich Karma.'],
    ],
    done: 'Dein Brandpfeil sitzt. Nicht jeder Treffer zündet. Achte auf den Brandschaden nach dem Einschlag.',
  },
}

export function manualSource(art) {
  if (art.rank === 65) return 'Meisterlehrbuch vom Kronenwächter'
  return art.rank >= 32 ? 'Buch II · Dungeontruhen, Champions und Bosse' : 'Buch I · Welttruhen und starke Gegner'
}
