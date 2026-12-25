import { bosses } from './finds.js'

// Shared with the offline score writer. Meter counts eighth notes, tempo
// counts quarter notes. The loop length must match the encoded sample cut.
function score(type, en, victory, victoryEn, bpm, meter, bars, ending) {
  const bar = meter * 30 / bpm
  return {
    type, title: bosses[type], en, victory, victoryEn, bpm, meter, bars, ending,
    bar, length: bars * bar, folder: type === 'treant' ? 'rootKing' : 'bossMusic/' + type,
  }
}

export const bossScores = [
  score('treant', 'The Root King', 'Heimkehr der Wacht', 'Return of the Watch', 120, 8, 24, 6),
  score('dragon', 'Smokescar', 'Glut über dem Grat', 'Embers on the Ridge', 144, 6, 32, 10),
  score('golem', 'The Ironsmith', 'Der letzte Hammerschlag', 'The Last Hammer Blow', 100, 8, 20, 5),
  score('troll', 'The Gatebreaker', 'Das Tor hält stand', 'The Gate Stands', 120, 10, 18, 5),
  score('wyrm', 'Nightfang', 'Ende der Finsternis', 'End of Darkness', 90, 6, 24, 6),
  score('orcChief', 'Grimfist', 'Das gefallene Banner', 'The Fallen Banner', 126, 7, 24, 7),
  score('drake', 'Frostclaw', 'Sonne auf dem Firn', 'Sun on the Snowfields', 120, 6, 32, 8),
  score('bear', 'Grayback', 'Frieden im Tal', 'Peace in the Valley', 96, 8, 16, 5),
]

const byTitle = new Map(bossScores.map(s => [s.title, s]))
export const scoreFor = title => byTitle.get(title)
