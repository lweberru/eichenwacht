// Display names never replace story honors in the save.
export const distinctions = {
  heists: ['Schatten der Gassen', 'Shadow of the Alleys', 'Ombre des ruelles', 'Sombra de los callejones'],
  champions: ['Bezwinger der Champions', 'Champion Slayer', 'Fléau des champions', 'Azote de campeones'],
  healing: ['Helfende Hand', 'Helping Hand', 'Main secourable', 'Mano amiga'],
  fish: ['Meisterangler', 'Master Angler', 'Maître de la pêche', 'Maestro de pesca'],
  solo: ['Einsamer Schatzjäger', 'Lone Treasure Hunter', 'Chasseur solitaire', 'Cazatesoros solitario'],
}
export const deedGoals = { heists:1, champions:10, healing:1000, fish:50, solo:1 }
export const earnedTitle = (d, key) => typeof key === 'string' && Object.hasOwn(deedGoals,key) &&
  d?.[key] >= deedGoals[key]
