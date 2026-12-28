// Earned from permanent evidence, never from an inventory stack or a client claim.
// The three slots only affect the appearance packet.
export const keepsakes = {
  eclipse: ['mantle','Blutmondseide','Blood moon silk','Soie de lune sanglante','Seda de luna de sangre','extremeEvents',2],
  dusk: ['mantle','Nachtseide','Dusk silk','Soie du crépuscule','Seda del ocaso','heists',1],
  dawn: ['mantle','Morgenrot','Daybreak','Aurore','Amanecer','plants',5],
  tack: ['harness','Sonnengeschirr','Sun harness','Harnais solaire','Arnés solar','tamed',2],
  lamp: ['souvenir','Grubenlaterne','Miner’s lantern','Lanterne de mineur','Farol de minero','floors',2],
  lute: ['souvenir','Festlaute','Festival lute','Luth de fête','Laúd festivo','songs',4],
  crest: ['souvenir','Wappen der Wege','Wayfarer crest','Blason des chemins','Escudo de los caminos','towns',5],
  crown: ['souvenir','Trophäe der Tiefe','Trophy of the depths','Trophée des profondeurs','Trofeo de las profundidades','vaults',1],
  fang: ['souvenir','Trophäe der Jagd','Hunting trophy','Trophée de chasse','Trofeo de caza','bosses',1],
}
export const mantleColors = {eclipse:0x961636,dusk:0x442669,dawn:0xdc5324}
export function progress(p,d,key) {
  const [, , , , ,kind,goal] = keepsakes[key]
  let count
  if (kind === 'towns') count = new Set(p.visitedTowns || []).size
  else if (kind === 'floors') count = new Set([...Object.keys(p.seals||{}).filter(k=>p.seals[k]),...Object.keys(d.floors||{})]).size
  else count = typeof d[kind] === 'number' ? d[kind] : Object.keys(d[kind]||{}).length
  return {count: Math.min(goal,count),goal}
}
export function toggleKeepsake(p,key) {
  if(typeof key !== 'string'||!Object.hasOwn(keepsakes,key)) return
  const {count,goal} = progress(p,p.deeds||{},key)
  if (count < goal) return
  const slot = keepsakes[key][0]
  if (p.keepsakes?.[slot] === key) delete p.keepsakes[slot]
  else (p.keepsakes ??= {})[slot] = key
}
