import { language } from './i18n.js'
import { dist } from './world.js'
import { patrons } from './quests.js'

// The same descriptions drive the offer, the journal and the group's next step.
const text = {
  heist: ['Diebesauftrag · Das Schmugglerbuch','Heist · The smugglers’ ledger','Cambriolage · Le registre des contrebandiers','Robo · El libro de los contrabandistas'],
  ledger: ['Stiehl das Buch aus der Truhe, wenn die Wache wegschaut','Steal the ledger from the chest when the guard looks away','Vole le registre dans le coffre quand la garde tourne le dos','Roba el libro del cofre cuando el guardia aparte la vista'],
  watching: ['Wache · Halte Abstand','Guard · Stay back','Garde · Reste à distance','Guardia · Mantén la distancia'],
  distracted: ['Wache schaut weg','Guard looking away','Garde de dos','Guardia de espaldas'],
  caught: ['Entdeckt · Auftrag bleibt gültig','Spotted · You can still finish','Repéré · La mission reste valide','Te han visto · Puedes terminar la misión'],
  unseen: ['Unentdeckt · Persönlich abgeben','Unseen · Hand in the ledger','Sans être vu · Rapporte le registre','Sin ser visto · Entrega el libro'],

  lost: ['Das verlorene Siegel', 'The lost seal', 'Le sceau perdu', 'El sello perdido'],
  rescue: ['In Ketten', 'In chains', 'Enchaîné', 'Entre cadenas'],
  escort: ['Der letzte Heimweg', 'The road home', 'Le chemin du retour', 'El camino a casa'],
  trail: ['Spuren im Staub', 'Tracks in the dust', 'Traces dans la poussière', 'Huellas en el polvo'],
  trap: ['Die Wilderer', 'The poachers', 'Les braconniers', 'Los furtivos'],
  remedy: ['Ein verwundetes Tier', 'A wounded animal', 'Une bête blessée', 'Un animal herido'],
  beacon: ['Feuer am Pass', 'Pass beacons', 'Les feux du col', 'Fuegos del paso'],
  puzzle: ['Die drei Zeichen', 'The three signs', 'Les trois signes', 'Los tres signos'],
  watch: ['Auf leisen Pfoten', 'Soft paws', 'À pas de velours', 'Pasos sigilosos'],
  wheel: ['Die gebrochene Achse', 'The broken axle', 'L’essieu brisé', 'El eje roto'],
  letter: ['Die geheime Botschaft', 'The secret message', 'Le message secret', 'El mensaje secreto'],
  ward: ['Die Nachtwache', 'The night watch', 'La garde de nuit', 'La guardia nocturna'],
  seal: [
    'Suche das Siegel im markierten Umkreis',
    'Search the marked area for the seal',
    'Cherche le sceau dans la zone',
    'Busca el sello en la zona marcada',
  ],
  key: [
    'Finde den Schlüssel im Gras',
    'Find the key in the grass',
    'Trouve la clé dans l’herbe',
    'Busca la llave en la hierba',
  ],
  captive: ['Öffne die Fußfessel', 'Unlock the shackles', 'Ouvre les entraves', 'Abre los grilletes'],
  guide: [
    'Hole den Reisenden ab und beschütze ihn',
    'Meet and protect the traveller',
    'Rejoins et protège le voyageur',
    'Recoge y protege al viajero',
  ],
  follow: [
    'Bring den Reisenden zum Auftraggeber',
    'Lead the traveller to the quest giver',
    'Ramène le voyageur au commanditaire',
    'Lleva al viajero al cliente',
  ],
  help: [
    'Hilf dem Reisenden auf',
    'Help the traveller up',
    'Relève le voyageur',
    'Ayuda al viajero a levantarse',
  ],
  wait: [
    'Kehre zum Reisenden zurück',
    'Return to the traveller',
    'Retourne auprès du voyageur',
    'Vuelve con el viajero',
  ],
  print: ['Untersuche die Fährte', 'Examine the tracks', 'Examine les traces', 'Examina las huellas'],
  chest: [
    'Berge die versteckte Beute',
    'Recover the hidden loot',
    'Récupère le butin caché',
    'Recupera el botín escondido',
  ],
  snare: ['Entschärfe die Fallen', 'Disarm the traps', 'Désamorce les pièges', 'Desactiva las trampas'],
  leaf: [
    'Pflücke Heilkraut am Weg',
    'Pick roadside remedies',
    'Cueille les plantes médicinales',
    'Recoge hierbas medicinales',
  ],
  hurt: ['Versorge das Tier', 'Treat the animal', 'Soigne la bête', 'Cura al animal'],
  flame: [
    'Entzünde die Feuer der Reihe nach',
    'Light the beacons in order',
    'Allume les feux dans l’ordre',
    'Enciende los fuegos en orden',
  ],
  stone: [
    'Berühre die Steine in dieser Folge',
    'Touch the stones in this order',
    'Touche les pierres dans cet ordre',
    'Toca las piedras en este orden',
  ],
  fox: [
    'Beobachte das Tier im Stehen aus 4–12 m',
    'Stand still 4–12 m away and observe',
    'Observe sans bouger à 4–12 m',
    'Observa sin moverte a 4–12 m',
  ],
  rim: ['Finde das abgerollte Rad', 'Find the missing wheel', 'Retrouve la roue', 'Encuentra la rueda'],
  axle: [
    'Berge die Ersatzachse',
    'Retrieve the spare axle',
    'Récupère l’essieu de rechange',
    'Recupera el eje de repuesto',
  ],
  cart: ['Setze den Karren instand', 'Repair the cart', 'Répare la charrette', 'Repara el carro'],
  sender: [
    'Hole den versiegelten Brief beim Boten',
    'Collect the sealed letter from the courier',
    'Prends la lettre scellée du messager',
    'Recoge la carta sellada del mensajero',
  ],
  recipient: [
    'Übergib den Brief der Wache',
    'Deliver the letter to the guard',
    'Remets la lettre au garde',
    'Entrega la carta al guardia',
  ],
  lantern: [
    'Halte Wache im Umkreis von 5 m',
    'Stand guard within 5 m',
    'Monte la garde à moins de 5 m',
    'Monta guardia en un radio de 5 m',
  ],
  done: [
    'Zurück zum Auftraggeber',
    'Return to the quest giver',
    'Retourne voir le commanditaire',
    'Vuelve con el cliente',
  ],
  wrong: [
    'Falsches Zeichen. Die Folge beginnt von vorn.',
    'Wrong sign. Start again.',
    'Mauvais signe. Recommence.',
    'Signo incorrecto. Empieza de nuevo.',
  ],
  expired: [
    'Das erste Feuer ist erloschen. Versuche es erneut.',
    'The first fire went out. Try again.',
    'Le premier feu s’est éteint. Réessaie.',
    'El primer fuego se apagó. Inténtalo otra vez.',
  ],
  prisoner: ['Gefangene', 'Prisoner', 'Prisonnière', 'Prisionera'],
  broken: ['Karren', 'Cart', 'Charrette', 'Carro'],
  patient: ['Verletzter Fuchs', 'Wounded fox', 'Renard blessé', 'Zorro herido'],
  hard: ['Anspruchsvoll', 'Challenging', 'Difficile', 'Difícil'],
  rare: ['Außergewöhnlich', 'Exceptional', 'Exceptionnel', 'Excepcional'],
  available: ['Wer braucht Hilfe?', 'Who needs help?', 'Qui a besoin d’aide ?', '¿Quién necesita ayuda?'],
  skill: ['Übungsbonus', 'Practice bonus', 'Bonus de pratique', 'Bonificación de práctica'],
  more: ['Etwas anderes?', 'Something else?', 'Autre chose ?', '¿Otra cosa?'],
  choice: ['Was ist dir wichtiger?', 'What matters more?', 'Que préfères-tu ?', '¿Qué prefieres?'],
  reward: ['Lohn behalten', 'Keep the pay', 'Garder la paie', 'Guardar el pago'],
  donate: [
    'Halben Lohn spenden · +25 Ruf',
    'Donate half pay · +25 standing',
    'Donner la moitié · +25 réputation',
    'Donar la mitad · +25 reputación',
  ],
  later: [
    'Dank deiner Spende konnte die Wache eine neue Spur verfolgen.',
    'Your donation helped the guard follow a new lead.',
    'Ton don a permis à la garde de suivre une piste.',
    'Tu donación permitió a la guardia seguir una pista.',
  ],
  other: ['Weitere Angebote', 'Other offers', 'Autres offres', 'Otras ofertas'],
  team: [
    'Allein oder mit deinem Team',
    'Solo or with your team',
    'En solo ou en équipe',
    'En solitario o en equipo',
  ],
}
export const wordsFor = (id, lang = language()) => text[id]?.[{ de: 0, en: 1, fr: 2, es: 3 }[lang] ?? 0] || ''
export const objectives = {
  lost: ['seal'],
  rescue: ['key', 'captive'],
  escort: ['guide'],
  trail: ['print', 'print', 'print', 'chest'],
  trap: ['snare', 'snare', 'snare'],
  remedy: ['leaf', 'leaf', 'hurt'],
  beacon: ['flame', 'flame', 'flame'],
  puzzle: ['stone', 'stone', 'stone'],
  watch: ['fox'],
  wheel: ['rim', 'axle', 'cart'],
  letter: ['sender', 'recipient'],
  ward: ['lantern'],
  heist: ['ledger'],
}
export const symbols = ['☀', '☾', '✦']
export function encounterOffers(p, n, now) {
  const ranks = Object.values(p.skills || {})
    .filter(Number.isFinite)
    .sort((a, b) => b - a)
  const skill = Math.max(ranks[0] || 0, Math.min(75, (p.ordersDone || 0) * 2))
  const fame = p.localFame?.[n.city] || 0
  const tier =
    skill >= 90 && fame >= 1500 ? 4 : skill >= 75 && fame >= 750 ? 3 : skill >= 50 ? 2 : skill >= 25 ? 1 : 0
  const recent = p.encounterHistory || []
  const types = Object.keys(objectives).filter((k) => !(skill >= 25 && ['lost', 'letter'].includes(k)))
  const eligible = types.filter(
    (k) =>
      !(p.orderWait?.['scene/' + n.id + '/' + k + '/' + tier] > now) &&
      !p.quests?.some((q) => q.scene?.kind === k),
  )
  const remaining = eligible.filter(
    (k) => !recent.slice(-Math.min(9, types.length - 2)).some((o) => o.kind === k),
  )
  if (!remaining.length && eligible.length) {
    const oldest = eligible.sort(
      (a, b) => recent.findLastIndex((o) => o.kind === a) - recent.findLastIndex((o) => o.kind === b),
    )[0]
    if (!recent.slice(-2).some((o) => o.kind === oldest)) remaining.push(oldest)
  }
  const local = patrons.filter((o) => o.city === n.city)
  const index = local.findIndex((o) => o.id === n.id)
  const offset = patrons.indexOf(local[0]) + (p.ordersDone || 0) * 3
  return remaining.map((_, i) => {
    const kind = remaining[(index + offset + i) % remaining.length]
    return {
      kind,
      role: kind,
      count: 0,
      eligible: true,
      tier,
      key: 'scene/' + n.id + '/' + kind + '/' + tier,
    }
  })
}

export const watchPhase = (e,now) => (now - e.start) % 12000 < 6000 ? 'watching' : 'distracted'

export function objectiveText(e, lang = language(), now = 0) {
  const word = (id) => wordsFor(id, lang)
  if (e.done) return word(e.unseen ? 'unseen' : 'done')
  if (e.kind === 'heist') return word('ledger') + ' · ' + word(e.spotted ? 'caught' : watchPhase(e,now))
  if (e.kind === 'puzzle')
    return (
      word('stone') + ' · ' + e.code.map((i) => symbols[i]).join(' ') + ' · ' + e.step + '/' + e.code.length
    )
  if (e.kind === 'escort' && e.started)
    return word(e.down ? 'help' : e.waiting ? 'wait' : 'follow') + ' · ♥ ' + e.hp
  const step = objectives[e.kind][e.step]
  let line = word(step)
  if (['snare', 'flame', 'leaf', 'print'].includes(step))
    line += ' · ' + e.step + '/' + objectives[e.kind].filter((i) => i === step).length
  if (e.until) line += ' · ' + Math.max(0, Math.ceil((e.until - now) / 1000)) + ' s'
  if (e.seconds) line += ' · ' + Math.max(0, Math.ceil(e.seconds - (e.progress || 0))) + ' s'
  return line
}
export function objectivePoint(e, p) {
  if (e.done) return
  if (e.kind === 'escort' && e.started && !e.down && !e.waiting && dist(p, e.points[0]) < 10) return e.home
  if (e.kind === 'puzzle') return e.area
  if (e.kind === 'trap') return e.points.find((o) => !o.disabled)
  return e.points[e.step].area || e.points[e.step]
}
