// Original scores. In each eight-bar section the rows are harmony, tune and
// independent lower voice. Each character lasts an eighth, '-' ties, '.' rests.
// A–G start in octave 4, a–g in octave 5. The answer sounds an octave lower.
// In flat keys X is C sharp, in sharp keys X is D sharp (minor dominants).
const shapes = {
  C: [36, 55, 60, 64],
  Dm: [38, 57, 62, 65],
  Em: [40, 55, 59, 64],
  F: [41, 57, 60, 65],
  G: [43, 55, 59, 62],
  Am: [45, 57, 60, 64],
  Bb: [46, 58, 62, 65],
  A: [45, 57, 61, 64],
  Gm: [43, 55, 58, 62],
  D: [38, 57, 62, 66],
  Bm: [47, 59, 62, 66],
  B: [47, 59, 63, 66],
  Eb: [39, 55, 58, 63],
  Cm: [36, 55, 60, 63],
  Fm: [41, 56, 60, 65],
  Ab: [44, 56, 60, 63],
}
const pitch = { C: 60, D: 62, E: 64, F: 65, G: 67, A: 69, B: 71 }
function song(name, tempo, key, style, solo, ...parts) {
  function read(line, lower) {
    return line.split(' ').map((bar) =>
      Array.from(bar, (n) => {
        if (n === '-' || n === '.') return n
        const letter = n.toUpperCase()
        const alter = key.includes(letter) ? (key.startsWith('#') ? 1 : -1) : 0
        const tone = letter === 'X' ? (key.startsWith('#') ? 63 : 61) : pitch[letter] + alter
        return tone + (letter === n ? 0 : 12) - (lower ? 12 : 0)
      }),
    )
  }
  const sections = parts.map(([changes, tune, answer]) => {
    const lead = read(tune, false),
      counter = read(answer, true)
    return changes
      .split(' ')
      .map((symbol, i) => ({ chord: shapes[symbol], lead: lead[i], counter: counter[i] }))
  })
  return { name, tempo, style, solo, sections, bars: 32 }
}

export const songs = {
  keys: song(
    'Klirrende Tasten',
    117,
    'bB',
    'jig',
    ['pizz', 'reed', 'flute'],
    [
      'Dm C F A Dm Gm A Dm',
      'D.F.Ad c-GEG- A-cd-c A--GE. D-FAdA B-AG-D A-EFXE D---.A',
      'A--F-- G-E-C- F--AC- E---A- F--D-- G--DB- E--X-- D-----',
    ],
    [
      'F C Dm Bb Gm Dm A A',
      'A-cf-e d-cGEG F-dAdc B--FB. G-Bdgf e-dAdF E-FAXE A--A-.',
      'F--AC- E--GC- A--F-- D--F-- B--G-- A-FD-- A--E-- X--E--',
    ],
    [
      'Dm Am C Dm Bb Gm A Dm',
      'd--AFA c-EA-c G-cEGc d--A-. d-BFDB G-BAGD EXEA-X D--D-.',
      'D--FA- A--CE- E--CG- F--DA- D--BF- G--DB- X--E-- D-----',
    ]
  ),
  shore: song(
    'Zwei Lichter am Ufer',
    98,
    '#F',
    'jig',
    ['flute', 'strings', 'reed'],
    [
      'Em G D Am C G D Em',
      'E--B-A G-Bd-- A-FDF- E--.GA c-GEG- d-BG-B A-DFA- E----.',
      'B--E-- D--GB- F--A-- C--EA- E--G-- B--DG- F--DA- E-----',
    ],
    [
      'Am C D G Em C D D',
      'A-cA-E G--e-c d-AF-A G---.D E-GBe- c-GEG- A-FD-F A----.',
      'E--AC- E--CG- F--D-- B--GD- G--EB- E--C-- F--A-- D-----',
    ],
    [
      'G C G D Em Am D G',
      'B-dB-G e--c-e d-BG-B A--.DF G-EGB- c-AE-c d-FA-F G----.',
      'G--DB- E--G-- D--GB- F--AD- E--B-- C--AE- F--AD- G-----',
    ]
  ),
  embers: song(
    'Funken auf dem Dielenboden',
    126,
    'bB',
    'jig',
    ['flute', 'reed', 'flute'],
    [
      'Dm C F A Dm Gm A Dm',
      'D-FA-d c-GEG- A-cd-c A--GE. D-FAdA B-AG-D A-EFXE D---.A',
      'A--F-- G-E-C- F--AC- E---A- F--D-- G--DB- E--X-- D-----',
    ],
    [
      'F C Dm Bb Gm Dm A A',
      'A-cf-e d-cGEG F-dAdc B--FB. G-Bdgf e-dAdF E-FAXE A--A-.',
      'F--AC- E--GC- A--F-- D--F-- B--G-- A-FD-- A--E-- X--E--',
    ],
    [
      'Gm F C Dm Bb Gm A Dm',
      'g--fdB A-cFAc G-EGce d--A-. dcBA-F G-BAGD EXEA-X D--D-.',
      'D--BG- F--CF- E--CG- F--DA- D--BF- G--DB- X--E-- D-----',
    ]
  ),
  lanterns: song(
    'Sieben Fenster, sieben Lichter',
    112,
    '#F',
    'jig',
    ['reed', 'flute', 'reed'],
    [
      'G D Em C G Am D G',
      'G-Bd-g f-dAf- e-BGBd c---.B G-DGAB A-cecA F-DFAd G----.',
      'B--G-- A--F-- G--B-- E--C-- D--B-- E--A-- F--A-- G-----',
    ],
    [
      'Am Em C D G C D D',
      'e--ecA B-GEBG c-ecGE A--d-. GABd-g e-cGce d-AFAF D---.D',
      'C--EA- G--EB- E--GC- F--D-- B--DG- C--E-- A--FD- A-----',
    ],
    [
      'Em B Em Am C G D G',
      'E--BGE F-XBFA G-BegB A--cBA G-EGcG B-ddBG A-FAdc B--G-.',
      'G--E-- B--X-- E--GB- C--EA- E--GC- D--BG- F--DA- G-----',
    ]
  ),
  spring: song(
    'Am Mondbrunnen',
    86,
    'bB',
    'flow',
    ['flute', 'fiddle', 'reed'],
    [
      'Dm C Bb A Gm Bb A Dm',
      'A-cd-e g--ec- f-ed-c x--A-. B-AG-D F-AB-d x-eA-x d----.',
      'd--A-- c--G-A B--d-- e--xc- d--B-- ..Fd-- A--e-- F-AG-F',
    ],
    [
      'F C Dm Am Bb Gm A Dm',
      'c--A-G E-Gcd- f--ed- e----. d-fba- g-dB-G A-xedx d--A--',
      'A--c-- G--E-- ..Ad-- c--BA- B--d-- G--AB- x--A-- F--D--',
    ],
    [
      'Gm Dm F C Bb Gm A Dm',
      'G-Bd-c A--F-. A-cf-e G----. F-AB-d g-fd-B e--dx- d----.',
      'B--A-G d-cA-- F--A-- ..Gc-E d--F-- B--GA- x--e-- d--A--',
    ],
  ),
  market: song(
    'Frühmarkt in Lichtfurt',
    104,
    '#F',
    'dance',
    ['reed', 'flute', 'fiddle'],
    [
      'G D Em Bm C G D G',
      'G-ABdB A--F-D E-GABG F--D-. E-Gc-B d-BG-B A-GF-A G----.',
      'B--G-- F--A-- G--EB- d--B-- c--E-- B--G-- F--D-- G-AB--',
    ],
    [
      'C D G Em C Am D G',
      'e-dc-e d--AF- G-Bd-g e--B-. c-BG-E A-ce-d F-Ad-F G----.',
      'G--c-- A--d-- B--G-- G--EB- E--G-- c--A-- d--A-- B--G--',
    ],
    [
      'Em C G D Am Em D G',
      'B--AG- E-Gcd- B-dg-f d--A-. c-eA-c B--G-E D-FABF G----.',
      'G--B-- c--G-- G--B-- F--D-- E--c-- G--B-- A--d-- G--D--',
    ],
  ),
  green: song(
    'Wo der Farn sich lichtet',
    76,
    '#F',
    'flow',
    ['reed', 'flute', 'fiddle'],
    [
      'Em C G D Em G Am Em',
      'E--GB--- c--BG-E- D-GBd--- A-----.. B--GABd- G---D-G- A-c-B-A- G--FE---',
      'B---G--- E---G-A- B---G--- F--ED--- E---B--- ..G-AB-- c---E-F- G--BE---',
    ],
    [
      'C G D Em C Am B Em',
      'G---ce-d B--G-D-- A---d-ef g--e--.. e-d-c-G- A---E-c- B--AF-X- E-------',
      'c-B-G--- d---B--- F--A---- G--FE--- G---c--B c--AE--- X---B--- E--GB---',
    ],
    [
      'Am Em C D G C B Em',
      '..E-A--B G--F-E-- G-c-e--g f--d-A-- d---B--A G---E-G- F-BAF-X- E-----..',
      'c---A--- B---G--- E--G---- A---d--- B---D--- ..G-c--- X---F--- E---B---',
    ],
  ),
  road: song(
    'Hinter den Hügeln',
    92,
    '#FC',
    'march',
    ['horn', 'fiddle', 'flute'],
    [
      'D G Bm A D G A D',
      'D---A--F G--A-B-- F---D-F- E----... F-A-d--e d-B-G--B A--GF-E- D-------',
      'A--FD--- B---G--D d---B--- A--EC--- D---F--A G---D--- C---A--- F--ED---',
    ],
    [
      'Bm G D A Em Bm A D',
      'B--Ad--F G---D--G A-d-f--e c--A--.. G-B-e--d B---F-D- E-ACD-E- F-----..',
      'F---B--- D---G--B F---A--- E---C--- B--GE--- D---F--- A---C--- D---A---',
    ],
    [
      'G D Em A Bm G A D',
      'G-B-d--e f---d--- e--dB--G A----... B--d-F-- G--AD--G E--A-GE- D-------',
      'D---B--- A---F--- G---E--- C--EA--- F---B--- G---B--- C---A--- D--AF---',
    ],
  ),
  north: song(
    'Glas über dem Fjord',
    68,
    '#FC',
    'ice',
    ['flute', 'reed', 'strings'],
    [
      'Bm G D A Em Bm A Bm',
      'F---B-d- B-----A- F--ED--- E-----.. G--BE--G F--dB-A- C---E-A- B-------',
      'd---F--- D--GB--- A---F--- C--EA--- E---B--- D---F--- A--GC--- D---B---',
    ],
    [
      'G A D Bm Em G A Bm',
      'B-d-g--- e--cA--- d--AF--A B-----.. G--BE--B d-B-A-G- A-c-e-c- d-------',
      'D---G--- A---E--- F---D--- d--AB--- E---G--- D---B--- C---A--- B---F---',
    ],
    [
      'D A G Em Bm G A Bm',
      'A---F--D C--EA--- B--Ad--B G-----.. F-B-d--- G--A-B-- E--CA--c B-------',
      'D---A--- E---C--- D---G--- B--GE--- d---B--- B---D--- A---E--- D---B---',
    ],
  ),
  marsh: song(
    'Lichter im Schilf',
    72,
    'bBE',
    'mist',
    ['reed', 'cello', 'flute'],
    [
      'Gm Eb Cm Dm Gm F Eb Gm',
      'G--A-B d----. c-GE-G F--D-. D-GA-B A--GF- E--B-A G----.',
      'd--B-- G--E-- G--c-- A--D-- B--d-- F--c-- G--E-- B--G--',
    ],
    [
      'Cm Gm Eb Bb Cm Eb Dm Gm',
      'E-Gc-d B--G-- G-BE-G F----. c--G-E B-AG-E D--A-F G----.',
      'c--G-- d--B-- E--B-- B--d-- G--E-- G--B-- A--D-- G--D--',
    ],
    [
      'Eb Gm Cm Gm F Eb Dm Gm',
      'B--GA- d--GB- c-Ed-c B----. A--c-A G--E-G A--DF- G----.',
      'G--B-- G--D-- E--G-- d--B-- F--A-- B--G-- D--A-- B--G--',
    ],
  ),
  night: song(
    'Die siebte Laterne',
    66,
    '',
    'ice',
    ['fiddle', 'flute', 'reed'],
    [
      'Am F C G Dm Am Em Am',
      'A--c-B A--F-. E-Gc-e d----. d-cA-F E--c-B G--E-G A----.',
      'E--A-- c--A-- G--E-- B--G-- F--d-- A--E-- B--G-- c--A--',
    ],
    [
      'F C Em Am Dm F G Am',
      'c---A- G-ce-g e--dB- c----. A-df-e c--AF- B--GA- A-----',
      'F--c-- E--G-- G--E-- A--cB- F--A-- A--c-- G--D-- E--A--',
    ],
    [
      'Am C G Dm F C Em Am',
      'E--A-- G--ce- B--GA- F----. A-GF-A c--EG- B-dc-B A-----',
      'c--E-- E--G-- G--D-- d--cA- F--c-- G--E-- E--B-- A--E--',
    ],
  ),
  inn: song(
    'Der tanzende Krug',
    126,
    '#F',
    'jig',
    ['fiddle', 'reed', 'flute'],
    [
      'G C D G Em Am D G',
      'GABdBG c--EGc AFAdef g-dB-. BGBedB cBAEAc d-cAFD G--G-.',
      'D--B-- E--c-- F--A-- B--G-- G--B-- E--A-- A--F-- D--G--',
    ],
    [
      'C G D Em Am G D G',
      'e-gecd B--GAB dAfedA B--EG. c-ecBA G-BdBg f-ecAF G--G-.',
      'G--E-- D--B-- A--F-- G--B-- A--E-- B--D-- A--D-- G--B--',
    ],
    [
      'Em D C G Am Em D G',
      'e-BGAB A-FDEF Gceged B-dG-. AcBAce B--GEB AFAdAF G--G-.',
      'G--E-- F--A-- E--c-- D--G-- c--A-- G--E-- D--A-- B--G--',
    ],
  ),
  crown: song(
    'Die Halle der Eide',
    80,
    '#FC',
    'march',
    ['horn', 'strings', 'flute'],
    [
      'D A Bm G D Em A D',
      'D--FA--- E---C-DE F--AB--F G-----.. A---d-A- G-B-e-d- c--BA-c- d-------',
      'A---F--- C--EA--- D---B--- B--AG--- F---D--- E---G--- A---E--- F--AD---',
    ],
    [
      'Bm D G D Em Bm A D',
      'F---d-c- d--e-f-- g---d--B A---F--- E-G-B-e- d---B--F E--AC-E- D-------',
      'D---F--- A---D--- B---G--- F---A--- G---E--- B---D--- C---A--- F---D---',
    ],
    [
      'G A D Bm G Em A D',
      'B--dG--B A---E--- F-A-d--- B--AF--- G---B-d- e--d-BG- E---A-C- D-------',
      'G---D--- E---C--- A---F--- D---B--- B---G--- G---E--- A---E--- D---A---',
    ],
  ),
  coast: song(
    'Salz im Wind',
    94,
    'bB',
    'flow',
    ['flute', 'fiddle', 'horn'],
    [
      'F Bb C F Dm Gm C F',
      'F-Ac-- d--BA- G-cd-e f----. d-AG-F G-Bd-B c-GA-G F----.',
      'A--F-- B--d-- E--G-- A--c-- F--A-- B--G-- E--c-- A--F--',
    ],
    [
      'Dm C Bb F Gm Dm C F',
      'A-df-d e--c-G B-dg-f c--A-. G-BAG- F--Dd- e-cG-E F----.',
      'F--D-- G--E-- B--F-- A--c-- d--B-- A--F-- c--G-- A--F--',
    ],
    [
      'Bb C Am Dm Gm Bb C F',
      'B-Fd-c G--EG- A-ce-c d----. B-AG-B d--FB- G-Ec-G F----.',
      'D--B-- c--G-- E--A-- F--D-- G--d-- B--F-- E--c-- A--F--',
    ],
  ),
  vault: song(
    'Asche unter Stein',
    62,
    'bBEA',
    'deep',
    ['cello', 'horn', 'reed'],
    [
      'Cm Ab Eb G Cm Bb Ab Cm',
      'C---G-E- A-----.. G--FE--- D-----.. C--DE--G F---D-F- E--AC--- C-------',
      'G---E--- C--EA--- B---G--- G--D---- E---G--- B--FD--- C---A--- G---C---',
    ],
    [
      'Fm Cm Ab G Eb Bb G Cm',
      'F--GC--A G---E--- C--AE-G- D-----.. E---G-B- F--BD--- G---D--- C-------',
      'A---F--- G--EC--- E---C--- D---G--- B---E--- D--FB--- D---G--- E---C---',
    ],
    [
      'Ab Cm Bb G Cm Ab G Cm',
      'A-----E- G--ED--- F--D-B-- G-----.. C-E-G--c A--GE--- D---G--- C-------',
      'C---A--- E---G--- D---F--- D---G--- G--EC--- C---E--- G---D--- C---G---',
    ],
  ),
  echo: song(
    'Ruf aus der Tiefe',
    70,
    'bB',
    'deep',
    ['horn', 'reed', 'strings'],
    [
      'Dm Bb Gm A Dm C Bb Dm',
      'D--A-- F----. G-BA-D E----. F--ED- G--EC- D--BF- D----.',
      'A--F-- D--B-- B--G-- A--E-- D--A-- E--G-- F--B-- A--D--',
    ],
    [
      'Gm Dm C Am Bb Gm A Dm',
      'B--G-D F--A-- E--Gc- A----. F-Bd-F G--B-G E-xA-E D----.',
      'G--B-- D--A-- G--E-- c--A-- D--F-- B--G-- A--E-- F--D--',
    ],
    [
      'Bb C Dm Am Gm Bb A Dm',
      'F--BD- G----. A--FD- E--A-- G-DB-G F--D-- E--xA- D----.',
      'B--F-- E--G-- F--D-- c--E-- B--G-- D--B-- A--E-- F--D--',
    ],
  ),
}
