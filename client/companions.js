import { species } from './depths.js'
import { rank } from './progression.js'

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
            ' dauerhaft</small>' +
            (active
              ? button(
                  stats.until > now ? 'Satt' : 'Füttern · 1 Forelle',
                  'skill',
                  'vet',
                  stats.until > now || !p.bag.fish,
                ) + button('Einstallen', 'stable', i)
              : button('Rufen', 'pet', i)),
          button('Freilassen', 'release', i),
        )
      })
      .join('') +
    (p.pets.length
      ? '<p>Jeder Treffer bringt 1 EP. Füttern bringt 6 bis 16 EP je nach Tierpflege und sättigt für eine Minute. Ab Stufe 3 steigt der Schaden alle zwei Stufen um 1, maximal um 5. Der Fortschritt bleibt im Stall erhalten.</p>'
      : '')
  )
}
