import { species } from './depths.js'
import { rank } from './progression.js'

export const petModes = {
  defend: ['Defensiv', 'Schützt dich vor Angreifern im Umkreis von 6 m.'],
  assist: ['Unterstützend', 'Folgt deinem letzten Treffer bis 18 m. Schützt dich sonst wie im defensiven Modus.'],
  peaceful: ['Friedlich', 'Begleitet dich ohne anzugreifen. Ideal zum Zähmen.'],
}
export const petMode = (p) => {
  const mode = p.petProgress?.[0]?.mode
  return typeof mode === 'string' && Object.hasOwn(petModes, mode) ? mode : 'defend'
}
export const petMoves = {
  hare: ['Fersenkick', 'Ein Sprungtritt gibt dir 4 Ausdauer zurück.'],
  fox: ['Flankenhieb', 'Gegen Ziele unter halbem Leben verursacht der Hieb 75 % mehr Schaden.'],
  wolf: ['Doppelbiss', 'Zwei schnelle Bisse verursachen zusammen 40 % mehr Schaden.'],
  boar: ['Keileransturm', 'Stürmt vor und verlangsamt gewöhnliche Gegner für 1,5 s.'],
  stag: ['Geweihstoß', 'Verzögert den nächsten Angriff gewöhnlicher Gegner um bis zu 1 s.'],
  owl: ['Sturzflug', 'Ein Sturzflug gibt dir 4 Mana zurück.'],
  mistfox: ['Nebelfrost', 'Eisstoß bis 7 m. Verlangsamt das Ziel und bis zu zwei weitere Angreifer im Umkreis von 3 m je nach Tierstufe für 3–4 s. Eliten sind immun.'],
  starstag: ['Sternengeweih', 'Ein magischer Treffer bis 5 m heilt dich je nach Tierstufe um 10–20 Leben.'],
  wyrm: ['Flammenatem', 'Speit Feuer auf ein Ziel in bis zu 6 m Entfernung.'],
}

export const animalPortrait = type =>
  '<canvas class="animal-portrait" aria-hidden="true" data-species="' + type + '"></canvas>'

export function modePanel(p) {
  if (!p.pets.length || p.stabled) return ''
  const mode = petMode(p)
  const [ability, description] = petMoves[p.pets[0]]
  return '<section class="pet-modes">' + animalPortrait(p.pets[0]) + '<strong>' + species[p.pets[0]].name + '</strong><div>' +
    Object.entries(petModes).map(([key,[label]]) =>
      '<button data-op="petMode" data-item="' + key + '" aria-pressed="' + (key === mode) + '">' + label + '</button>'
    ).join('') + '</div><p>' + petModes[mode][1] +
    '</p><strong class="pet-move">' + ability + '</strong><p>' + description +
    '</p><small>Die Spezialfähigkeit löst beim ersten Treffer aus und ist alle 10 s bereit. Ein Tierwechsel verkürzt die Wartezeit nicht.</small></section>'
}

export const milestone = (level) => 10 * (level - 1) ** 2
export function petStats(p, i = 0) {
  const progress = p.petProgress?.[i],
    xp = progress?.xp || 0
  const level = Math.min(11, 1 + Math.floor(Math.sqrt(xp / 10)))
  const base = species[p.pets[i]].companion
  const bond = Math.floor((level - 1) / 2),
    lore = Math.floor(rank(p, 'lore') / 8)
  return {
    level,
    xp,
    next: level === 11 ? null : milestone(level + 1),
    damage: base + bond + lore,
    base,
    bond,
    lore,
    until: progress?.until || 0,
  }
}
export function roster(p) {
  p.petProgress = p.pets.map((type, i) =>
    p.petProgress?.[i]?.type === type ? p.petProgress[i] : { type, xp: 0 },
  )
  return p.petProgress
}
export function companionList(p, now, row, button) {
  return (
    p.pets
      .map((v, i) => {
        const stats = petStats(p, i),
          active = !i && !p.stabled
        return row(
          '',
          '<strong>' +
            species[v].name +
            ' · Stufe ' +
            stats.level +
            '</strong> · ' +
            (active ? 'Aktiv' : 'Im Stall') +
            '<small>' +
            stats.xp +
            (stats.next ? ' / ' + stats.next + ' EP' : ' EP · Höchststufe') +
            ' · ' +
            stats.damage +
            ' Schaden je 1,45 s<br>Basis ' +
            stats.base +
            ' · Tierkunde +' +
            stats.lore +
            ' · Stufe +' +
            stats.bond +
            ' dauerhaft</small><strong class="pet-move">' + petMoves[v][0] +
            '</strong><small>' + petMoves[v][1] + '</small>' +
            (active
              ? button(
                  stats.until > now ? 'Satt' : 'Füttern · 1 Forelle',
                  'skill',
                  'vet',
                  stats.until > now || !p.bag.fish,
                ) + button('Einstallen', 'stable', i)
              : button('Rufen', 'pet', i)),
          button('Freilassen', 'release', i),
          animalPortrait(v),
        )
      })
      .join('') +
    (p.pets.length
      ? '<p>Jeder Treffer bringt 1 EP. Füttern bringt 6 bis 16 EP je nach Tierpflege und sättigt für eine Minute. Ab Stufe 3 steigt der Schaden alle zwei Stufen um 1, maximal um 5. Der Fortschritt bleibt im Stall erhalten.</p>'
      : '')
  )
}
