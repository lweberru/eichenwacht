const words = {
  de: {
    title:'Lernarena', ask:'Darf die Kampf-KI von dir lernen?', on:'An', off:'Aus', count:'Beispiele',
    info:'Freiwillig für alle Figuren deines Kontos. Wir nutzen im Monsterkampf aller Klassen relative Bewegungen, Aktionen, Kampfwerte, Waffenart, gelernte und verfügbare Fähigkeiten, Vorräte in Stufen, Meditation, Deckung, mögliche Seitenschritte, Solo- oder Teamkampf, Teamrolle und zusammengefasste Hilfsbedarfe zur Entwicklung der KI in einer getrennten Testwelt. Keine Namen, Orte, Chats oder Stimmen in den Beispielen. Deine Wahl hat keinen Einfluss auf das Spiel.',
    keep:'Bis zu 512 Beispiele je Konto für höchstens 14 Tage. Hier jederzeit widerrufbar. Dabei löschen wir die Beispiele.',
    agree:'Ich bin mindestens 18 und stimme zu', decline:'Nein danke', revoke:'Widerrufen und Beispiele löschen',
    paused:'Dein Browser meldet ein Datenschutzsignal. Hier werden keine Beispiele erfasst.',
    privacy:'Datenschutz',
    more:'Wir speichern die Auswahl bis zur Kontolöschung getrennt vom Spielstand unter einem pseudonymen Kontoschlüssel. Bei Zustimmung speichern wir auch Zeitpunkt und Textversion. Die Beispiele enthalten anteilige Lebens- und Manawerte, Distanz, Gegnerzahl, Verlangsamung, Bereitschaft und die gewählte Bewegung oder Aktion. Wir verwenden sie mit deiner Einwilligung (Art. 6 Abs. 1 lit. a DSGVO) nur intern für die Lernarena. Du kannst sie in der Figurenauswahl unter „Lernarena“ für die Zukunft widerrufen. Auch das Löschen einer Figur entfernt sämtliche Beispiele des Kontos. Die bisherige Verarbeitung bleibt davon unberührt.',
  },
  en: {
    title:'Training arena', ask:'May the combat AI learn from you?', on:'On', off:'Off', count:'Examples',
    info:'Optional for all characters on your account. In monster battles across all classes we use relative movements, actions, combat stats, weapon type, learned and available abilities, supply levels, meditation, cover, possible sidesteps, solo or group combat, team role and overall support needs to develop AI in a separate test world. Examples contain no names, locations, chat or voice. Your choice does not affect gameplay.',
    keep:'Up to 512 examples per account for up to 14 days. Withdraw here at any time to delete them.',
    agree:'I am at least 18 and consent', decline:'No thanks', revoke:'Withdraw and delete examples',
    paused:'Your browser sends a privacy signal. No examples are collected here.',
    privacy:'Privacy',
    more:'We store your choice separately from your game save under a pseudonymous account key until account deletion. With consent, we also store the date and notice version. Examples include health and mana ratios, distance, enemy count, slowing, readiness and the chosen movement or action. We use them internally for the training arena with your consent (Art. 6(1)(a) GDPR). You may withdraw consent for the future under Training arena on the character selection screen. Deleting any character also removes all account examples. Previous processing is unaffected.',
  },
  fr: {
    title:'Arène d’entraînement', ask:'L’IA de combat peut-elle apprendre de toi ?', on:'Oui', off:'Non', count:'Exemples',
    info:'Participation facultative pour tous les personnages du compte. Nous utilisons les déplacements relatifs, actions, statistiques, armes, compétences acquises et disponibles, niveaux de réserves, méditation, abris, pas de côté possibles, combat en solo ou en équipe, rôles et besoins collectifs de soutien contre les monstres pour toutes les classes pour développer l’IA dans un monde de test distinct. Aucun nom, lieu, message ou enregistrement vocal dans les exemples. Ton choix ne change rien au jeu.',
    keep:'Jusqu’à 512 exemples par compte pendant 14 jours maximum. Retire ton accord ici à tout moment pour les supprimer.',
    agree:'J’ai au moins 18 ans et je consens', decline:'Non merci', revoke:'Retirer mon accord et effacer les exemples',
    paused:'Ton navigateur envoie un signal de confidentialité. Aucun exemple n’est recueilli ici.',
    privacy:'Confidentialité',
    more:'Nous conservons ton choix séparément de la sauvegarde sous une clé de compte pseudonyme jusqu’à la suppression du compte. En cas d’accord, nous enregistrons la date et la version du texte. Les exemples incluent les proportions de vie et de mana, la distance, le nombre d’ennemis, le ralentissement, la disponibilité des actions et le mouvement ou l’action choisis. Usage interne réservé à l’arène avec ton consentement (art. 6, par. 1, a du RGPD). Tu peux le retirer pour l’avenir dans Arène d’entraînement sur l’écran de sélection des personnages. Supprimer un personnage efface aussi tous les exemples du compte. Le traitement antérieur reste inchangé.',
  },
  es: {
    title:'Arena de entrenamiento', ask:'¿Puede aprender de ti la IA de combate?', on:'Sí', off:'No', count:'Ejemplos',
    info:'Participación opcional para todos los personajes de tu cuenta. En combates contra monstruos de todas las clases usamos movimientos relativos, acciones, estadísticas, tipo de arma, habilidades aprendidas y disponibles, niveles de suministros, meditación, cobertura, posibles pasos laterales, combate en solitario o en equipo, rol y necesidades colectivas de apoyo para desarrollar la IA en un mundo de pruebas separado. Los ejemplos no incluyen nombres, lugares, chat ni voz. Tu elección no afecta al juego.',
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

export function learningPanel(state,lang,dialog=false) {
  if (!state) return ''
  const w = words[lang]
  const pause = state.serverPaused ? {
    de:'Der Server erfasst derzeit keine neuen Beispiele. Du kannst deine Zustimmung weiterhin widerrufen.',
    en:'The server is collecting no new examples. You can still withdraw consent.',
    fr:'Le serveur ne recueille aucun nouvel exemple. Tu peux toujours retirer ton accord.',
    es:'El servidor no recoge nuevos ejemplos. Puedes retirar tu consentimiento en cualquier momento.',
  }[lang] : w.paused
  const button = (action,text) => '<button type="button" data-do="learning" data-id="'+action+'">'+text+'</button>'
  const upgrade = state.legacy ? {
    de:'Die alte Stabprobe pausiert. Deine neue Wahl löscht die alten Beispiele. Nur mit erneuter Zustimmung beginnt die erweiterte Probe.',
    en:'Staff sampling is paused. Your new choice deletes old examples. Expanded sampling requires new consent.',
    fr:'La collecte au bâton est suspendue. Ton choix efface les anciens exemples. La collecte élargie exige un nouvel accord.',
    es:'La muestra con bastón está en pausa. Tu elección borra los ejemplos anteriores. La recogida ampliada requiere un nuevo consentimiento.',
  }[lang] : ''
  const actions = state.enabled ? button('withdraw',w.revoke) :
    state.paused ? (state.legacy ? button('withdraw',w.revoke) : '') : button('decline',state.legacy ? w.revoke : w.decline) + button('accept',w.agree)
  if(dialog) {
    if(!state.ask || state.paused || state.enabled) return ''
    const [intro,later]={
      de:['Wann weichst du aus? Wann hilfst du deinem Team? Deine Entscheidungen helfen uns, KI-Figuren in der Lernarena glaubwürdiger kämpfen zu lassen.','Ohne Entscheidung weiter'],
      en:['When do you dodge or help your team? Your decisions help us teach AI characters to fight more naturally in the training arena.','Continue without deciding'],
      fr:['Quand esquives-tu ou aides-tu ton équipe ? Tes décisions nous aident à rendre les combats des personnages IA plus naturels dans l’arène.','Continuer sans choisir'],
      es:['¿Cuándo esquivas o ayudas a tu equipo? Tus decisiones nos ayudan a enseñar a los personajes de IA a combatir de forma más natural en la arena.','Continuar sin decidir'],
    }[lang]
    return '<strong class="learning-title">'+w.title+'</strong><h2 id="learning-question" tabindex="-1" autofocus>'+w.ask+'</h2><p class="learning-intro">'+intro+
      '</p><p>'+w.info+'</p><p>'+w.keep+' <a href="/datenschutz?lang='+lang+'#lernarena" target="_blank" rel="noopener">'+w.privacy+'</a></p>'+
      (upgrade?'<p>'+upgrade+'</p>':'')+'<div class="learning-choices">'+button('accept',w.agree)+
      button('decline',w.decline)+'</div>'+button('later',later)
  }
  const status = state.enabled ? w.on+' · '+w.count+' '+state.count : w.off
  const breakdown = state.enabled && state.count && state.team != null ?
    ' · '+({de:'Solo',en:'Solo',fr:'Solo',es:'Individual'}[lang])+' '+(state.count-state.team)+
    ' · '+({de:'Team',en:'Team',fr:'Équipe',es:'Equipo'}[lang])+' '+state.team : ''
  return '<details class="learning-panel" translate="no"><summary>'+
    w.title+' · '+status+breakdown+'</summary><p>'+w.info+' '+w.keep+
    ' <a href="/datenschutz?lang='+lang+'#lernarena" target="_blank" rel="noopener">'+w.privacy+'</a></p>'+
    (upgrade?'<p>'+upgrade+'</p>':'')+(state.paused?'<p>'+pause+'</p>':'')+'<div>'+actions+'</div></details>'
}
