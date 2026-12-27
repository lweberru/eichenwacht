// These three public keys are the only source values accepted for game events.
export const gameDirectories = {
  browsergamestop: 'browsergames.top',
  browsergameindex: 'browsergame-index.de',
  browsermmorpg: 'browsermmorpg.com',
}
export function gameDirectory(value) {
  return typeof value === 'string' && Object.hasOwn(gameDirectories, value) ? value : undefined
}
