export const ONBOARDING_STEPS = [
  {
    id: 'talk',
    title: 'Sprich mit Mira am Stadtplatz',
    hint: 'Anklicken, E drücken oder „Hallo Mira“ sagen',
    reward: { gold: 15 },
    rewardText: '+15 Gold',
  },
  {
    id: 'inn',
    title: 'Ein Teller mehr · Besuche den Stillen Hirsch',
    hint: 'Mira schickt dich zum Wirtshaus in Lichtfurt (−15 / 4). An Tisch 5 wartet Tilo. Würfeln ist freiwillig.',
    reward: { bread: 1 },
    rewardText: '+1 Brot',
  },
  {
    id: 'gather',
    title: 'Sammle Holz, Erz oder ein Kraut',
    hint: 'Baum, Erzader oder violette Blüte anklicken',
    reward: { gold: 15, bread: 1 },
    rewardText: '+15 Gold · 1 Brot',
  },
  {
    id: 'combat',
    title: 'Besiege ein Tier oder Monster',
    hint: 'Außerhalb von Lichtfurt mit Leertaste oder Klick angreifen',
    reward: { gold: 25, potion: 1 },
    rewardText: '+25 Gold · 1 Heiltrank',
  },
  {
    id: 'magic',
    title: 'Wirke deinen ersten Zauber',
    hint: 'Unter B Zauberstab anlegen & Spruch wirken (oder per Stimme)',
    reward: { gold: 20, herb: 2 },
    rewardText: '+20 Gold · 2 Sternkraut',
  },
  {
    id: 'dungeon',
    title: 'Betritt deinen ersten Dungeon',
    hint: 'Aschengruft 30 m südlich von Lichtfurt (X 0 / Z 30)',
    reward: { gold: 40, torch: 1, lockpick: 1 },
    rewardText: '+40 Gold · Fackel · Dietrich',
  },
]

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
  if (ob?.dismissed || ob?.done) return null
  if (!ob?.active && isVeteran(p, homes, boats)) return null
  const steps = ONBOARDING_STEPS.map((s) => ({
    ...s,
    done: Boolean(ob?.steps?.[s.id]),
    claimed: Boolean(ob?.claimed?.[s.id]),
  }))
  const doneCount = steps.filter((s) => s.done).length
  const unclaimed = steps.filter((s) => s.done && !s.claimed).length
  if (doneCount >= steps.length && unclaimed === 0) return null
  return {
    doneCount,
    unclaimed,
    total: steps.length,
    steps,
  }
}
