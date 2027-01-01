import { t, addPhrases } from './i18n.js'
import { paths, points } from './masteries.js'
import { themes } from './specializations.js'

const labels = [
  ['Charakterprofil','Character profile','Profil du personnage','Perfil de personaje'],
  ['Profil & Freigaben','Profile & sharing','Profil et partage','Perfil y permisos'],
  ['Basisprofil','Basic profile','Profil de base','Perfil básico'],
  ['Mit Spezialisierung','Include specialization','Avec spécialisation','Con especialización'],
  ['Mit Ausrüstung','Include equipment','Avec équipement','Con equipo'],
  ['Getragene Ausrüstung','Worn equipment','Équipement porté','Equipo equipado'],
  ['Keine Ausrüstung angelegt','Nothing equipped','Aucun équipement porté','Sin equipo'],
  ['Noch keine Punkte verteilt','No points assigned yet','Aucun point attribué','Sin puntos asignados'],
  ['Wer sieht mein Profil?','Who can see my profile?','Qui voit mon profil ?','¿Quién ve mi perfil?'],
  ['Mein Team','My team','Mon équipe','Mi equipo'],
  ['Meine Gilde','My guild','Ma guilde','Mi gremio'],
  ['Alle Spieler','All players','Tout le monde','Todos'],
  ['Vorschau','Preview','Aperçu','Vista previa'],
  ['Wie für alle','Same as everyone','Comme pour tous','Igual que todos'],
  ['Gruppenregeln verwenden','Use group rules','Suivre les règles de groupe','Usar reglas de grupo'],
  ['Mein Profil für','My profile for','Mon profil pour','Mi perfil para'],
  ['Persönliche Ausnahmen','Individual exceptions','Exceptions individuelles','Excepciones individuales'],
  ['Nur für Admins','Admins only','Admins uniquement','Solo administradores'],
  ['Profil nicht verfügbar','Profile unavailable','Profil indisponible','Perfil no disponible'],
  ['Gespeichert','Saved','Enregistré','Guardado'],
  ['Freigabe nicht gespeichert','Sharing change failed','Échec du partage','No se guardó el cambio'],
  ['Basis zeigt Figur, Volk, Waffe und Karma. Die nächste Stufe zeigt auch die verteilten Punkte. Ausrüstung ergänzt die getragenen Stücke.',
   'Basic shows appearance, people, weapon type and karma. The next level adds specialization points. Equipment adds worn items.',
   'La base montre l’apparence, le peuple, le type d’arme et le karma. Les niveaux suivants ajoutent les points de spécialisation puis les objets portés.',
   'El perfil básico muestra aspecto, pueblo, tipo de arma y karma. Los siguientes niveles añaden los puntos de especialización y el equipo que llevas.'],
  ['Die höchste Gruppenfreigabe gilt. Eine persönliche Ausnahme im Profil der anderen Figur hat Vorrang. Nur Admins sehen fremde Rucksäcke.',
   'The highest group level applies. An exception set on another character’s profile overrides it. Only admins can see other backpacks.',
   'Le niveau de groupe le plus élevé s’applique. Une exception définie sur un autre profil est prioritaire. Seuls les admins voient les sacs des autres.',
   'Se aplica el nivel de grupo más alto. Una excepción en otro perfil tiene prioridad. Solo los administradores ven las mochilas ajenas.'],
  ['Nur für diese Figur. Ersetzt deine Gruppenregeln.','Only for this character. Overrides your group rules.','Pour ce personnage seulement. Remplace tes règles de groupe.','Solo para este personaje. Sustituye tus reglas de grupo.'],
  ['Beim Warten kannst du weiterlaufen und sammeln. Beim Eintritt endet eine laufende Ernte.',
   'You can move and gather while waiting. Entering stops unfinished harvesting.',
   'Tu peux marcher et récolter en attendant. Entrer interrompt la récolte en cours.',
   'Puedes moverte y recolectar mientras esperas. Al entrar se interrumpe la recolección.'],
]
for (const [i,lang] of ['en','fr','es'].entries()) addPhrases(Object.fromEntries(labels.map(a => [a[0],a[i+1]])), lang)

export const escProfile = value => String(value).replace(/[&<>"']/g, c => '&#'+c.charCodeAt(0)+';')
export function profileLink(id, name) {
  if (!id || !name) return escProfile(name || '–')
  return '<button type="button" class="hero-link" data-hero-profile="'+escProfile(id)+'" title="'+
    escProfile(t('Charakterprofil'))+'" translate="no">'+escProfile(name)+'</button>'
}
export function rankedLink(q) {
  const badge = q.admin ? 'Admin' : q.automated ? t('KI') : ''
  const loan = q.dragonLoan ? t({world:'Weltrang', arena:'Arena', both:'Weltrang und Arena'}[q.dragonLoan]) : ''
  return profileLink(q.id,q.name) + (badge ? ' <em>'+badge+'</em>' : '') +
    (loan ? ' <small title="'+escProfile(t('Leihgabe bis Mitternacht')+' · '+loan)+'">♛ '+t('Leihdrache')+'</small>' : '')
}
export function profilePaths(mastery) {
  if (!mastery) return ''
  const rows = Object.entries(mastery.plan)
  return '<section class="hero-paths" translate="no"><strong>'+t('Spezialisierung')+' · '+points(mastery.plan)+' / '+mastery.budget+'</strong>'+
    (rows.map(([key,n])=>'<div style="--path:'+themes[key][0]+'"><span>'+t(paths[key][0])+
      '</span><meter min="0" max="100" value="'+n+'"></meter><b>'+n+'</b></div>').join('') ||
      '<p>'+t('Noch keine Punkte verteilt')+'</p>')+'</section>'
}
