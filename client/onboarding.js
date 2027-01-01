import { courses, deliveryOrder, deliverySteps, deliveryHints } from './delivery.js'

export const ONBOARDING_STEPS = [
  {
    id: 'talk',
    title: 'Sprich mit Mira',
    hint: 'Geh mit dem linken Stick oder WASD zur türkisen Markierung. Tippe auf Mira oder drücke in ihrer Nähe E.',
    reward: { gold: 15 },
    rewardText: '+15 Gold',
  },
  {
    id: 'inn',
    title: 'Besuche den Stillen Hirsch',
    hint: 'Tippe beim Wirtshaus in Lichtfurt auf die Tür oder drücke E. Drinnen kannst du dich setzen und mit Gästen reden.',
    reward: { bread: 1 },
    rewardText: '+1 Brot',
  },
  {
    id: 'post',
    title: 'Lies den Fahrplan',
    hint: 'Betritt die Poststation mit der Uhr. Der Fahrplan zeigt Ziel, Abfahrt und Preis. Du musst keine Fahrt buchen.',
  },
  {
    id: 'gather',
    title: 'Pflücke ein Kraut',
    hint: 'Tippe die Blüte zum Prüfen an. Tippe nach der Prüfung erneut zum Pflücken. Missglückt es, versuche die nächste Blüte.',
    reward: { gold: 15, bread: 1 },
    rewardText: '+15 Gold · 1 Brot',
  },
  {
    id: 'wood',
    title: 'Fälle einen Baum',
    hint: 'Geh zu Fuß zum Baum. Tippe nach jedem Hieb wieder auf die Axt rechts unten, bis du Holz und Glutharz erhältst.',
  },
  {
    id: 'ore',
    title: 'Baue Erz ab',
    hint: 'Geh zu Fuß zum dunklen Felsen mit Erzadern. Tippe nach jedem Schlag wieder auf die Spitzhacke.',
  },
  {
    id: 'makeTorch',
    title: 'Stelle Fackeln her',
    hint: 'Öffne Handwerk (C) → Feinwerk. Wähle bei der Fackel „Herstellen“. 1 Holz und 1 Glutharz ergeben zwei Fackeln.',
  },
  {
    id: 'makePick',
    title: 'Fertige Dietriche',
    hint: 'Öffne Handwerk (C) → Feinwerk. Stelle aus 1 Erz zwei Dietriche her. Damit öffnest du verschlossene Truhen und Zellen.',
  },
  {
    id: 'fish',
    title: 'Fange einen Fisch',
    hint: 'Bleib zu Fuß am Ufer stehen. Tippe auf die Angel rechts unten und beim Biss sofort noch einmal.',
  },
  {
    id: 'well',
    title: 'Trink am Mondbrunnen',
    hint: 'Tippe auf den Brunnen oder drücke dort E. Er füllt Leben, Mana und Ausdauer auf.',
  },
  {
    id: 'basic',
    title: 'Übe den Standardangriff',
    hint: 'Tippe den markierten Gegner an. Geh in Reichweite und nutze die große Taste rechts unten oder die Leertaste.',
  },
  {
    id: 'special',
    title: 'Nutze einen Sonderangriff',
    hint: 'Tippe im Kampf die erste kleine Angriffstaste über dem Standardangriff an. Warte vor dem nächsten Einsatz die Abklingzeit ab.',
  },
  {
    id: 'combat',
    title: 'Besiege einen Gegner',
    hint: 'Bleib in Reichweite und greife weiter an. Bei wenig Leben zieh dich in den Ort zurück.',
    reward: { gold: 25, potion: 1 },
    rewardText: '+25 Gold · 1 Heiltrank',
  },
  {
    id: 'magic',
    title: 'Wirke einen Zauber',
    hint: 'Wähle unten den Stab und rechts „Heilung“. Das kostet 12 Mana und 1 Sternkraut. Auch bei vollem Leben möglich.',
    reward: { gold: 20, herb: 2 },
    rewardText: '+20 Gold · 2 Sternkraut',
  },
  {
    id: 'light',
    title: 'Entzünde eine Fackel',
    hint: 'Tippe unten auf die Fackel oder drücke L. Erneutes Tippen löscht sie und bewahrt die restliche Brenndauer.',
  },
  {
    id: 'dungeon',
    title: 'Betritt die Aschengruft',
    hint: 'Tippe das Steintor südlich von Lichtfurt an oder drücke dort E. Vom geschützten Eingang aus kommst du direkt wieder zurück.',
    reward: { gold: 40, torch: 1, lockpick: 1 },
    rewardText: '+40 Gold · Fackel · Dietrich',
  },
  {
    id: 'camp',
    title: 'Entzünde ein Lagerfeuer',
    hint: 'Öffne außerhalb des Orts Einstellungen (O) → Spiel & Figur → Lagerfeuer entzünden. Jeder Versuch kostet 2 Holz. Regen erschwert es.',
  },
  {
    id: 'sleep',
    title: 'Raste sicher',
    hint: 'Im Ort oder bis 3 m vom eigenen Feuer aus wähle Einstellungen → Spiel & Figur → Schlafen & Figur wechseln. Das beendet die Sitzung. Zum Weiterspielen überspringen.',
  },
]

const byId = new Map([...ONBOARDING_STEPS, ...deliverySteps].map(step => [step.id, step]))
const story = deliveryOrder.map(id => ({ ...byId.get(id), hint: deliveryHints[id] || byId.get(id).hint }))
const lessons = Object.fromEntries(Object.entries(courses).map(([id, [, ...ids]]) => [id, ids.map(k => byId.get(k))]))

export function trailSteps(ob) {
  if (Object.hasOwn(lessons, ob?.course)) return lessons[ob.course]
  return ob?.delivery ? story : ONBOARDING_STEPS
}

export function nextLesson(ob) {
  return trailSteps(ob).find(s => !ob?.steps?.[s.id] && !ob?.skipped?.[s.id])
}

export function isVeteran(p, homes = [], boats = []) {
  if (!p) return true
  if (p.automated) return true
  const totalSkill = Object.values(p.skills || {}).reduce((sum, v) => sum + (Number(v) || 0), 0)
  if (totalSkill >= 15) return true
  if (Object.keys(p.lastOrder || {}).length >= 2) return true
  if ((p.crown?.stage || 0) >= 1) return true
  if (p.guild) return true
  if (homes.some((h) => h.owner === p.id)) return true
  if (boats.some((b) => b.owner === p.id)) return true
  return false
}

export function onboardingView(p, homes = [], boats = []) {
  if (!p || p.automated) return null
  const ob = p.onboarding
  if (ob?.dismissed || ob?.done || (!ob?.active && isVeteran(p, homes, boats))) return null
  const steps = trailSteps(ob).map((s) => ({
    ...s,
    done: Boolean(ob?.steps?.[s.id]),
    skipped: Boolean(ob?.skipped?.[s.id]),
    claimed: !s.reward || Boolean(ob?.claimed?.[s.id]),
  }))
  const current = steps.find((s) => !s.done && !s.skipped)
  const unclaimed = steps.filter((s) => s.done && !s.claimed).length
  if (!current && !unclaimed) return null
  return { course: ob?.course, delivery: ob?.delivery && !ob.course, current, doneCount: steps.filter((s) => s.done).length, unclaimed, total: steps.length, steps }
}
