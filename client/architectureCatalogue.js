// Coordinates place the existing reference figure on the walkable surface of the model.
export const studies = [
  ['goldhain', 'Goldhain', [-0.79, 0.32, 4.15], 'Kronenarkaden', 'Crown arcades', 'Arcades royales', 'Arcadas reales'],
  [
    'dornhafen',
    'Dornhafen',
    [-1.79, 0, 4],
    'Hansespeicher',
    'Hanseatic warehouse',
    'Entrepôt hanséatique',
    'Almacén hanseático',
  ],
  ['lichtfurt', 'Lichtfurt', [-1.55, 0, 3.54], 'Brückenmühle', 'Bridge mill', 'Moulin du pont', 'Molino del puente'],
  ['falkenfels', 'Falkenfels', [-1.87, 0, 3.44], 'Falkenwacht', 'Falcon watch', 'Tour du faucon', 'Torre del halcón'],
  ['frostwacht', 'Frostwacht', [-0.88, 0, 4.27], 'Erzschmiede', 'Ore forge', 'Forge du minerai', 'Forja de mineral'],
  ['weidenbrueck', 'Weidenbrück', [-0.68, 0, 4.22], 'Sägewerk', 'Sawmill', 'Scierie', 'Aserradero'],
  [
    'hochquell',
    'Hochquell',
    [-0.93, 0, 4.01],
    'Quellhof',
    'Spring chalet',
    'Chalet de la source',
    'Casa del manantial',
  ],
  ['eisbucht', 'Eisbucht', [-1.64, 1.42, 3.49], 'Fischersteg', 'Fishing jetty', 'Ponton de pêche', 'Muelle pesquero'],
  ['suedkap', 'Südkap', [-0.99, 0, 3.75], 'Gewürzhaus', 'Spice house', 'Maison des épices', 'Casa de especias'],
  ['nordlicht', 'Nordlicht', [-0.75, 0, 4.66], 'Drachenhalle', 'Dragon hall', 'Halle du dragon', 'Salón del dragón'],
]
export function catalogue(language) {
  const i = Math.max(0, ['de', 'en', 'fr', 'es'].indexOf(language))
  const prefix = ['Entwurf', 'Study', 'Projet', 'Diseño'][i]
  return new Map(
    studies.map(([id, town, visitor, ...names]) => [
      'stil-' + id,
      { id, visitor, title: prefix + ' · ' + town + ' · ' + names[i] },
    ]),
  )
}
