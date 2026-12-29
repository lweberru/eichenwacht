import { refreshSkill } from '../client/recovery.js'
import { attributes, catalog, exercises, statExercises, weapons } from '../client/progression.js'

// Evidence belongs to the contribution row. A weapon swap just before the
// kill must not redirect a whole fight's award to an unused skill.
export function bossPractice(row, skill, points, ...related) {
  if (!skill || !catalog[skill] || !(points > 0)) return
  const scores = row.practice ??= new Map()
  for (const key of [skill, ...related]) scores.set(key, (scores.get(key) || 0) + points)
  if (weapons[skill] || skill === 'heal') {
    const main = row.primary ??= new Map()
    main.set(skill, (main.get(skill) || 0) + points)
  }
}

function ranked(scores) {
  return [...(scores || [])].sort((a, b) => b[1] - a[1]).map(([key]) => key)
}

export function bossTraining(row, offense, defense) {
  // Compare effective healing to incoming damage, attacks to boss health.
  if (row.healed > 0) bossPractice(row, 'heal', row.healed * offense / defense, 'magic')
  const used = ranked(row.practice)
  const main = ranked(row.primary)[0] || used[0]
  return {
    weapon: main === 'heal' ? 'magic' : weapons[main] ? main : null,
    skills: main ? [main, ...used.filter(k => k !== main && (row.p.skills[k] || 0) < 100).slice(0, 2)] : [],
  }
}

// Award just this skill or attribute. Replaying train() would also advance
// several attributes and would lose the carry at a rank boundary.
function bonus(values, progress, key, cost, percent) {
  const level = values[key] || 0
  if (level >= 100) return 0
  const required = cost(level)
  const before = progress[key] || 0
  let amount = Math.round(required * percent / 100)
  if (level === 99) amount = Math.min(amount, required - before)
  const total = before + amount
  if (total >= required) values[key] = level + 1
  progress[key] = total >= required ? total - required : total
  return amount
}

export function bossProgress(p, skills, lastHit = false) {
  p.bossMarks = (p.bossMarks || 0) + (lastHit ? 2 : 1)
  const result = [lastHit ? '+2 Bossmarken' : '+1 Bossmarke']
  if (skills.length) {
    p.practice ??= {}
    for (const [i, key] of skills.entries()) {
      const n = bonus(p.skills, p.practice, key, exercises, i ? 5 : 10)
      if (n) {
        refreshSkill(p, key)
        result.push(catalog[key][0] + ' +' + n)
      }
    }
    const stat = catalog[skills[0]][1]
    const n = bonus(p.stats, p.training, stat, statExercises, 2)
    if (n) result.push(attributes[stat] + ' +' + n)
  }
  return result.join(' · ')
}
