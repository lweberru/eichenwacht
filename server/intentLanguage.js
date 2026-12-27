// Apply only to the normalized body after name resolution. The unmodified
// message remains the source for chat, conversation and role decisions.
export function intentBody(body, lang) {
  if (lang !== 'fr' && lang !== 'es') return body
  return body
    .replace(/\b(por que|pourquoi)\b/g, 'why')
    .replace(/\b(ne |n )?(pas|jamais|nunca|no|sin|sans)\b/g, 'not')
    .replace(/\b(demain|manana|mas tarde|plus tard)\b/g, 'later')
    .replace(/\b(si|a condition que)\b/g, 'if')
    .replace(/\b(ou bien|o)\b/g, 'or')
    .replace(/\b(on ne|ne|n) (attaque\w*|combat\w*) pas\b/g, 'not attack')
    .replace(/^(bonjour|hola|salut|buenas)( |$)/, 'hello$2')
    .replace(/\b(s il te plait|s il vous plait|por favor)\b/g, 'please')
    .replace(/^(roles del equipo|roles de l equipe|mostrar roles|afficher les roles)$/, 'roles')
    .replace(/^(qui fait quoi|quien hace que|repartir les roles|repartir los roles)$/, 'who does what')
    .replace(/^(je soigne|je gueris|yo curo|yo sano|soy sanador|soy sanadora)$/, 'i heal')
    .replace(/^(je tank[e]?|je fais le tank|yo tanqueo|soy (?:el )?tanque)$/, 'i tank')
    .replace(/^(je fais des degats|yo hago dano|hago dps|soy dps)$/, 'i do damage')
    .replace(/^(je quitte mon role|dejo mi rol)$/, 'i give up my role')
    .replace(/\b(soigne[z]? moi|curame|saname|curadme)\b/g, 'heal me')
    .replace(
      /\b(qui vient|qui aimerait venir|qui veut venir|quien (?:se apunta|viene|quiere venir))\b/g,
      'who wants to come',
    )
    .replace(/\b(qui|quien|quienes)\b/g, 'who')
    .replace(/\b(peux tu|pourrais tu|pouvez vous|puedes|podrias|podeis|puede|peut)\b/g, 'can')
    .replace(
      /\b(soigner|soignante?|soins?|soigneuse|soigneur|soigne[zs]?|guerir|curar|cura|curandera?|sanar|sanadora?)\b/g,
      'heal',
    )
    .replace(/\b(tanque|tanquear|tanquea|tanker)\b/g, 'tank')
    .replace(/\b(degats|danos?)\b/g, 'damage')
    .replace(/\b(camp(?:ement)? (?:des |d |de )?orques?|campamento (?:de (?:los )?)?orcos?)\b/g, 'orc camp')
    .replace(/\b(jefe (?:mundial|del mundo)|boss (?:mondial|du monde)|jefe)\b/g, 'world boss')
    .replace(/\b(evenement|evento)(?: mundial| mondial)?\b/g, 'event')
    .replace(/\b(trop fort|trop puissant|demasiado fuerte)\b/g, 'too strong')
    .replace(
      /\b(attaqu(?:e|ez|es|er|ons)|attaqueis|ataqueis|ataquen|ataques|atacar|atacad|ataca|combattez|combattre|luchar)\b/g,
      'attack',
    )
    .replace(/\b(repliez vous|retraite|retirada|retiraos)\b/g, 'retreat')
    .replace(/\b(attends?|attendez|espera|esperad|esperen)(?: ici| aqui)?\b/g, 'wait here')
    .replace(/\b(suivez moi|suis moi|sigueme|seguidme|siganme|ven conmigo|viens avec moi)\b/g, 'follow me')
    .replace(/\b(aide moi|aidez moi|ayudame|ayudadme)\b/g, 'help me')
    .replace(/\b(reunissons nous ici|reagrupaos aqui)\b/g, 'meet here')
    .replace(/^(annuler|annule|cancelar|cancela)$/, 'cancel')
    .replace(
      /\b(que fait on|qu est ce qu on fait|on fait quoi|que faisons nous|que hacemos|que hacemos ahora|a donde vamos)\b/g,
      'what now',
    )
    .replace(/\b(on chasse|chassons|cazamos|vamos a cazar|on va chasser)\b/g, 'shall we hunt')
    .replace(/\b(venez|viens|venid|vengan|ven)\b/g, 'come')
    .replace(/\b(au|aux|al|a la|a l|vers le)\b/g, 'to')
}
