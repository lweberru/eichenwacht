const words = {
  de: {
    title:'Lernarena', ask:'Darf die Kampf-KI von dir lernen?', on:'An', off:'Aus', count:'Beispiele',
    info:'Freiwillig für alle Figuren deines Kontos. Wir nutzen bei Kämpfen mit dem Zauberstab gegen Monster relative Bewegungen, ausgewählte Angriffe, Selbstheilung und Kampfwerte zur Entwicklung der KI in einer getrennten Testwelt. Keine Namen, Orte, Chats oder Stimmen in den Beispielen. Deine Wahl hat keinen Einfluss auf das Spiel.',
    keep:'Bis zu 512 Beispiele je Konto für höchstens 14 Tage. Hier jederzeit widerrufbar. Dabei löschen wir die Beispiele.',
    agree:'Ich bin mindestens 18 und stimme zu', decline:'Nein danke', revoke:'Widerrufen und Beispiele löschen',
    paused:'Dein Browser meldet ein Datenschutzsignal. Hier werden keine Beispiele erfasst.',
    privacy:'Datenschutz',
    more:'Wir speichern die Auswahl bis zur Kontolöschung getrennt vom Spielstand unter einem pseudonymen Kontoschlüssel. Bei Zustimmung speichern wir auch Zeitpunkt und Textversion. Die Beispiele enthalten anteilige Lebens- und Manawerte, Distanz, Gegnerzahl, Verlangsamung, Bereitschaft und die gewählte Bewegung oder Aktion. Wir verwenden sie mit deiner Einwilligung (Art. 6 Abs. 1 lit. a DSGVO) nur intern für die Lernarena. Du kannst sie in der Figurenauswahl unter „Lernarena“ für die Zukunft widerrufen. Auch das Löschen einer Figur entfernt sämtliche Beispiele des Kontos. Die bisherige Verarbeitung bleibt davon unberührt.',
  },
  en: {
    title:'Training arena', ask:'May the combat AI learn from you?', on:'On', off:'Off', count:'Examples',
    info:'Optional for all characters on your account. In staff combat against monsters, we use relative movements, selected attacks, self-healing and combat stats to develop AI in a separate test world. Examples contain no names, locations, chat or voice. Your choice does not affect gameplay.',
    keep:'Up to 512 examples per account for up to 14 days. Withdraw here at any time to delete them.',
    agree:'I am at least 18 and consent', decline:'No thanks', revoke:'Withdraw and delete examples',
    paused:'Your browser sends a privacy signal. No examples are collected here.',
    privacy:'Privacy',
    more:'We store your choice separately from your game save under a pseudonymous account key until account deletion. With consent, we also store the date and notice version. Examples include health and mana ratios, distance, enemy count, slowing, readiness and the chosen movement or action. We use them internally for the training arena with your consent (Art. 6(1)(a) GDPR). You may withdraw consent for the future under Training arena on the character selection screen. Deleting any character also removes all account examples. Previous processing is unaffected.',
  },
  fr: {
    title:'Arène d’entraînement', ask:'L’IA de combat peut-elle apprendre de toi ?', on:'Oui', off:'Non', count:'Exemples',
    info:'Participation facultative pour tous les personnages du compte. Nous utilisons les déplacements relatifs, certaines attaques, les soins personnels et les données de combat au bâton contre des monstres pour développer l’IA dans un monde de test distinct. Aucun nom, lieu, message ou enregistrement vocal dans les exemples. Ton choix ne change rien au jeu.',
    keep:'Jusqu’à 512 exemples par compte pendant 14 jours maximum. Retire ton accord ici à tout moment pour les supprimer.',
    agree:'J’ai au moins 18 ans et je consens', decline:'Non merci', revoke:'Retirer mon accord et effacer les exemples',
    paused:'Ton navigateur envoie un signal de confidentialité. Aucun exemple n’est recueilli ici.',
    privacy:'Confidentialité',
    more:'Nous conservons ton choix séparément de la sauvegarde sous une clé de compte pseudonyme jusqu’à la suppression du compte. En cas d’accord, nous enregistrons la date et la version du texte. Les exemples incluent les proportions de vie et de mana, la distance, le nombre d’ennemis, le ralentissement, la disponibilité des actions et le mouvement ou l’action choisis. Usage interne réservé à l’arène avec ton consentement (art. 6, par. 1, a du RGPD). Tu peux le retirer pour l’avenir dans Arène d’entraînement sur l’écran de sélection des personnages. Supprimer un personnage efface aussi tous les exemples du compte. Le traitement antérieur reste inchangé.',
  },
  es: {
    title:'Arena de entrenamiento', ask:'¿Puede aprender de ti la IA de combate?', on:'Sí', off:'No', count:'Ejemplos',
    info:'Participación opcional para todos los personajes de tu cuenta. En las luchas con bastón contra monstruos usamos movimientos relativos, ciertos ataques, autocuración y datos de combate para desarrollar la IA en un mundo de pruebas separado. Los ejemplos no incluyen nombres, lugares, chat ni voz. Tu elección no afecta al juego.',
    keep:'Hasta 512 ejemplos por cuenta durante un máximo de 14 días. Puedes retirar tu permiso aquí cuando quieras para borrarlos.',
    agree:'Tengo al menos 18 años y doy mi consentimiento', decline:'No, gracias', revoke:'Retirar el permiso y borrar los ejemplos',
    paused:'Tu navegador envía una señal de privacidad. Aquí no se recogen ejemplos.',
    privacy:'Privacidad',
    more:'Guardamos tu elección fuera de la partida bajo una clave de cuenta seudónima hasta que se elimine la cuenta. Si aceptas, también guardamos la fecha y la versión del texto. Los ejemplos incluyen proporciones de vida y maná, distancia, número de enemigos, ralentización, disponibilidad y movimiento o acción elegidos. Solo los usamos internamente para la arena con tu consentimiento (art. 6.1.a del RGPD). Puedes retirarlo para el futuro en Arena de entrenamiento en la selección de personajes. Eliminar un personaje borra también todos los ejemplos de la cuenta. Esto no afecta al tratamiento anterior.',
  },
}

export function learningPrivacy(lang) {
  const w = words[lang]
  return '<section id="lernarena" class="doc-section"><h2>' + w.title + '</h2><p>' + w.info +
    '</p><p>' + w.more + '</p><p>' + w.keep + '</p></section>'
}

export function learningPanel(state,lang) {
  if (!state) return ''
  const w = words[lang]
  const button = (action,text) => '<button type="button" data-do="learning" data-id="'+action+'">'+text+'</button>'
  const actions = state.enabled ? button('withdraw',w.revoke) :
    state.paused ? '' : button('decline',w.decline) + button('accept',w.agree)
  const status = state.enabled ? w.on+' · '+w.count+' '+state.count : w.off
  return '<details class="learning-panel" translate="no"'+(state.ask?' open':'')+'><summary>'+
    w.title+' · '+(state.ask?w.ask:status)+'</summary><p>'+w.info+' '+w.keep+
    ' <a href="/datenschutz?lang='+lang+'#lernarena" target="_blank" rel="noopener">'+w.privacy+'</a></p>'+
    (state.paused?'<p>'+w.paused+'</p>':'')+'<div>'+actions+'</div></details>'
}
