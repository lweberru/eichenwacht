import { addPhrases, t } from './i18n.js'

const phrases = [
  ['Die Einladung zum Übungsduell ist abgelaufen.', 'The practice duel invitation expired.', 'L’invitation au duel amical a expiré.', 'La invitación al duelo de práctica ha caducado.'],
  ['Belebe dich zuerst wieder.', 'Revive first.', 'Ressuscite d’abord.', 'Revive primero.'],
  ['Warte auf deine Freilassung.', 'Wait until you are released.', 'Attends ta libération.', 'Espera a que te liberen.'],
  ['Steige vom Reittier ab.', 'Dismount first.', 'Descends de ta monture.', 'Baja de tu montura.'],
  ['Warte, bis das Auf- oder Absteigen beendet ist.', 'Wait until mounting or dismounting ends.', 'Attends la fin de la montée ou de la descente.', 'Espera a terminar de montar o desmontar.'],
  ['Verlasse das Gebäude.', 'Leave the building.', 'Sors du bâtiment.', 'Sal del edificio.'],
  ['Verlasse den Dungeon.', 'Leave the dungeon.', 'Sors du donjon.', 'Sal de la mazmorra.'],
  ['Gehe zuerst an Land.', 'Go ashore first.', 'Débarque d’abord.', 'Desembarca primero.'],
  ['Verlasse zuerst die Arenasuche.', 'Leave the arena queue first.', 'Quitte la file d’arène.', 'Sal de la cola de arena.'],
  ['Gib zuerst das geborgene Gepäck zurück.', 'Return the recovered baggage.', 'Rends les bagages récupérés.', 'Devuelve el equipaje recuperado.'],
  ['Beende das Testprofil.', 'Exit the test profile.', 'Quitte le profil de test.', 'Sal del perfil de prueba.'],
  ['Beende die Tarnung.', 'Leave stealth.', 'Quitte le camouflage.', 'Sal del sigilo.'],
  ['Warte, bis deine Aktion beendet ist.', 'Wait for your action to finish.', 'Attends la fin de ton action.', 'Espera a que acabe tu acción.'],
  ['Beende zuerst deine Arbeit.', 'Finish your work first.', 'Termine ton travail.', 'Termina tu trabajo.'],
  ['Warte, bis dein Kampfvorrat fertig ist.', 'Wait for your combat supplies.', 'Attends tes provisions de combat.', 'Espera tus suministros de combate.'],
  ['Beende zuerst den Handel.', 'Finish trading first.', 'Termine ton échange.', 'Termina el intercambio.'],
  ['Gehe für die Ligasuche ins Freie in einer Ortschaft.', 'Queue outdoors in a town.', 'Lance la recherche en ville, en plein air.', 'Busca partida al aire libre en una población.'],
  ['Warte, bis die Arenapause endet.', 'Wait for the arena break to end.', 'Attends la fin de la pause d’arène.', 'Espera a que termine la pausa de arena.'],
  ['Passe die Teamgröße oder den Modus an.', 'Change team size or mode.', 'Adapte la taille du groupe ou le mode.', 'Cambia el tamaño del equipo o el modo.'],
  ['Warte kurz bis zur nächsten Einladung.', 'Wait before inviting again.', 'Patiente avant de relancer une invitation.', 'Espera un momento antes de volver a invitar.'],
  ['Warte kurz bis zur nächsten Übung.', 'Wait before training again.', 'Patiente avant le prochain exercice.', 'Espera un momento antes del próximo ejercicio.'],
  ['Dein Team ist nicht vollständig online.', 'Some teammates are offline.', 'Une partie du groupe est hors ligne.', 'Hay miembros desconectados.'],
  ['Noch nicht bereit für die Arena.', 'Not ready for the arena yet.', 'Pas encore disponible pour l’arène.', 'Aún no disponible para la arena.'],
  ['Für die Liga braucht jede Figur ein eigenes Konto.', 'Each league player needs a separate account.', 'Chaque joueur de ligue doit avoir son propre compte.', 'Cada jugador de liga necesita su propia cuenta.'],
  ['Keine Einladung möglich', 'Cannot invite', 'Invitation impossible', 'No se puede invitar'],
]
for (const [i, lang] of ['en', 'fr', 'es'].entries())
  addPhrases(Object.fromEntries(phrases.map(row => [row[0], row[i + 1]])), lang)

// Only transitions redraw the panel. Keep open selects and previews intact as time passes.
export const accessKey = s => [s.arenaBlock, s.queueBlock, s.masteryLocked, s.inviteWait, s.drillWait, !!s.combat, !!s.me?.mount]
export function accessHint(s, mode = 'duel') {
  const block = s.arenaBlock || (s.me?.mount && 'Steige vom Reittier ab.') ||
    (mode === 'practice' && (s.masteryLocked || (s.drillWait && 'Warte kurz bis zur nächsten Übung.'))) ||
    (mode === 'duel' && s.inviteWait && 'Warte kurz bis zur nächsten Einladung.') ||
    (mode === 'queue' && s.queueBlock)
  const countdown = s.combat > 0
    ? t('Im Kampf') + ' · <span data-combat-seconds>' + Math.ceil(s.combat / 1000) + '</span> s'
    : ''
  const reason = block && !(countdown && block === 'Warte bis zum Kampfende.') ? t(block) : ''
  if (!reason && !countdown) return ''
  return '<p class="arena-hint" role="status">' + [reason, countdown].filter(Boolean).join(' ') + '</p>'
}
