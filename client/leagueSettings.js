// Initial value, minimum, maximum. The server validates a complete form atomically.
export const leagueFields = {
  chance: [70, 0, 100],
  interval: [60, 20, 600],
  cooldown: [120, 0, 900],
  parallel: [1, 1, 3],
  fill: [10, 0, 120],
  weight1: [25, 0, 100],
  weight2: [55, 0, 100],
  weight4: [20, 0, 100],
}
export const leagueDefaults = Object.freeze(
  Object.fromEntries(Object.entries(leagueFields).map(([k, [v]]) => [k, v])),
)
export function validActivity(data) {
  return (
    !!data &&
    typeof data === 'object' &&
    !Array.isArray(data) &&
    Object.keys(data).length === Object.keys(leagueFields).length &&
    Object.entries(leagueFields).every(
      ([k, [, min, max]]) => Number.isInteger(data[k]) && data[k] >= min && data[k] <= max,
    ) &&
    (!data.chance || data.weight1 + data.weight2 + data.weight4 > 0)
  )
}
