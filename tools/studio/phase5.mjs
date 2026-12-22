import { key, report } from './checklist.mjs'
import { blueprints, furniture } from '../../client/estate.js'
import { boatPlans } from '../../client/boats.js'

const catalog = new Map()
const add = (group, id, name) => catalog.set(key(name, id), { group })
blueprints.forEach(({ name }, i) => add('Außenansichten', 'house.' + i, name))
add('Außenansichten', 'house.preview', 'Bauvorschau und Ausbau')
add('Außenansichten', 'house.wear', 'Verfall und Reparatur')
blueprints.forEach(({ name }, i) => add('Innenräume', 'room.' + i, name + ' innen'))
add('Innenräume', 'room.entry', 'Eingang und Kamera')
for (const [id, piece] of Object.entries(furniture)) add('Einrichtung', id, piece.name)
add('Einrichtung', 'guildstone', 'Gildenstein')
add('Einrichtung', 'room.placement', 'Möbel verschieben')
boatPlans.forEach(({ name }, i) => add('Private Schiffe', 'boat.' + i, name))
add('Private Schiffe', 'boat.sails', 'Segelgestaltung')
add('Private Schiffe', 'boat.crew', 'Besatzung und Wasserlinie')
add('Private Schiffe', 'boat.wear', 'Havarie und Reparatur')
add('Küstensegler', 'port', 'Küstensegler')
add('Küstensegler', 'port.trip', 'Hafenfahrt')
add('Postkutsche', 'post', 'Postkutsche')
add('Postkutsche', 'post.harness', 'Zugpferd und Geschirr')
add('Postkutsche', 'post.trip', 'Kutschfahrt')

report(5, catalog)
