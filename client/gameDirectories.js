// Only these public sources may be passed to the game. Keep the directory list separate.
export const gameDirectories = {
  browsergamestop: 'browsergames.top',
  browsergameindex: 'browsergame-index.de',
  browsermmorpg: 'browsermmorpg.com',
  gameballot: 'gameballot.com',
  browsergamestopcom: 'browsergamestop.com',
}
export const gameSources = { ...gameDirectories, reddit: 'Reddit' }
export function gameSource(value) {
  return typeof value === 'string' && Object.hasOwn(gameSources, value) ? value : undefined
}
