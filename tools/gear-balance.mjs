// Run with the same seed on both sides of an equipment change, without a live server.
import { series, summary, row, heading } from './balance.mjs'
import { profile } from './arena.mjs'
const seed = 33047,
  runs = 40
console.log(heading(runs, seed))
for (const rank of [0, 25, 50, 75, 100]) {
  const hero = (role) => ({ ...profile(rank, role), stats: Math.max(rank, 25) })
  function measure(id, party, elite) {
    const match = {
      id: rank + ' · ' + id,
      mobile: true,
      party,
      elite,
      type: elite ? 'dragon' : undefined,
    }
    console.log(row(match, summary(series(match, runs, seed))))
  }
  for (const [role, title] of [
    ['archery', 'Bogen'],
    ['magic', 'Stab'],
  ]) {
    measure('Klinge gegen ' + title, [hero('blade'), hero(role)])
  }
  if (rank >= 50) {
    measure('Klinge gegen Drachenchampion', [hero('blade')], 'champion')
    measure('Drei gegen Drachenboss', ['blade', 'healer', 'archery'].map(hero), 'boss')
    measure('Fünf gegen Drachenboss', ['blade', 'healer', 'archery', 'blade', 'magic'].map(hero), 'boss')
  }
}
