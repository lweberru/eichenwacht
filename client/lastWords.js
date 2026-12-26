// Shared clock for the fall and the sound of the body hitting the floor.
const spirits = new Set(['wraith', 'lich', 'astralLord'])
const flyers = new Set(['dragon', 'wyrm', 'drake', 'owl', 'bat', 'harpy'])
const massive = new Set([
  'mammoth',
  'troll',
  'treant',
  'obsidianGolem',
  'colossus',
  'golem',
  'warden',
  'bear',
  'hydra',
])
const low = new Set(['slime', 'spider', 'toad', 'scorpion', 'crab', 'beetle', 'mimic', 'croc', 'cobra'])
export function fallProfile(type, elite) {
  const boss = elite === 'boss',
    spirit = spirits.has(type),
    flying = flyers.has(type)
  const heavy = boss || massive.has(type)
  const impact = boss ? 1.08 : flying ? 0.82 : heavy ? 0.76 : low.has(type) ? 0.39 : 0.55
  const rest = boss ? 2.9 : elite ? 2.25 : spirit ? 0.38 : 1.45
  return {
    spirit,
    flying,
    heavy,
    low: low.has(type),
    impact,
    decay: impact + rest,
    end: impact + rest + (boss ? 2.3 : 1.55),
  }
}

const farewells = {
  dragon: ['Nur die Glut kennt meinen wahren Namen.', 'Only the embers know my true name.'],
  golem: ['Der Hammer ruht. Der Amboss bleibt.', 'The hammer rests. The anvil remains.'],
  troll: ['Ein Tor blieb mir verschlossen …', 'One gate stayed shut to me…'],
  wyrm: ['Die Nacht wird meinen Zahn vermissen.', 'The night will miss my fang.'],
  orcChief: ['Tragt mein Banner heim.', 'Carry my banner home.'],
  drake: ['Der erste Schnee gehört mir.', 'The first snow is mine.'],
  bear: ['Am alten Fluss war es stiller …', 'It was quieter by the old river…'],
  treant: ['Aus meinen Wurzeln wächst ein Wald.', 'A forest will rise from my roots.'],
}
const champions = [
  ['Mein Eid ist erfüllt.', 'My oath is fulfilled.'],
  ['Lasst mich hier ruhen.', 'Let me rest here.'],
  ['Für heute gehört euch der Weg.', 'The road is yours today.'],
  ['Das war ein guter Kampf.', 'That was a worthy fight.'],
]
export function lastWords(type, elite, id, en) {
  if (!elite) return ''
  let seed = 0
  for (const c of String(id)) seed = (seed * 31 + c.charCodeAt(0)) >>> 0
  const line = (elite === 'boss' && farewells[type]) || champions[seed % champions.length]
  return en ? line[1] : line[0]
}
