const words = {
  panel: [
    'Gemeinschaft & Belohnungen',
    'Community & rewards',
    'Communauté et récompenses',
    'Comunidad y recompensas',
  ],
  invite: [
    'Einladungscode (optional)',
    'Invitation code (optional)',
    'Code d’invitation (facultatif)',
    'Código de invitación (opcional)',
  ],
  start: [
    'Startbonus für die erste neue Figur',
    'Starter gift for your first new character',
    'Cadeau pour votre premier nouveau personnage',
    'Regalo para tu primer personaje nuevo',
  ],
  friends: ['Freunde werben', 'Invite friends', 'Inviter des amis', 'Invitar amigos'],
  voice: ['Stimme des Reiches', 'Voice of the Realm', 'Voix du royaume', 'Voz del reino'],
  guide: ['Wegweiser', 'Guide', 'Guide', 'Guía'],
  ambassador: [
    'Botschafter des Reiches',
    'Realm Ambassador',
    'Ambassadeur du royaume',
    'Embajador del reino',
  ],
  legend: [
    'Legende der Eichenwacht',
    'Legend of Eichenwacht',
    'Légende d’Eichenwacht',
    'Leyenda de Eichenwacht',
  ],
  bonus: [
    'Erstes Feedback mit Spielkonto, unabhängig von Sternen, Kommentar und KI-Freigabe',
    'First signed-in feedback, regardless of rating, comment or AI sharing',
    'Premier avis connecté, quels que soient les étoiles, le commentaire ou le partage IA',
    'Primera valoración con cuenta, sin importar la nota, el comentario o el permiso de IA',
  ],
  gold: ['Gold', 'gold', 'or', 'oro'],
  items: [
    'Heiltränke · 5 Brot',
    'healing potions · 5 bread',
    'potions de soin · 5 pains',
    'pociones de curación · 5 panes',
  ],
  copy: ['Link kopieren', 'Copy link', 'Copier le lien', 'Copiar enlace'],
  share: ['Teilen', 'Share', 'Partager', 'Compartir'],
  copied: ['Link kopiert', 'Link copied', 'Lien copié', 'Enlace copiado'],
  rated: ['Feedback abgegeben', 'Feedback sent', 'Avis envoyé', 'Valoración enviada'],
  feedback: ['Feedback geben', 'Give feedback', 'Donner un avis', 'Dar opinión'],
  claim: ['Abholen', 'Claim', 'Récupérer', 'Recoger'],
  title: ['Titel setzen', 'Set title', 'Choisir le titre', 'Elegir título'],
  none: ['Ohne Titel', 'No title', 'Sans titre', 'Sin título'],
  refresh: ['Aktualisieren', 'Refresh', 'Actualiser', 'Actualizar'],
  paid: ['Erhalten', 'Received', 'Reçu', 'Recibido'],
  bad: [
    'Code ungültig. Bitte prüfen oder entfernen.',
    'Invalid code. Check or remove it.',
    'Code invalide. Vérifiez-le ou effacez-le.',
    'Código no válido. Revísalo o bórralo.',
  ],
  error: [
    'Bitte aktualisieren und eine sichere, abgemeldete Figur wählen.',
    'Refresh and select a safe offline character.',
    'Actualisez et sélectionnez un personnage hors ligne en sécurité.',
    'Actualiza y elige un personaje desconectado y a salvo.',
  ],
  registered: ['Registriert', 'Registered', 'Inscriptions', 'Registros'],
  qualified: ['Qualifiziert ab 2 h', 'Qualified after 2 h', 'Qualifiés après 2 h', 'Cualificados tras 2 h'],
  steps: [
    'Aktiv spielen · Gold für beide',
    'Active play · gold for both',
    'Jeu actif · or pour les deux',
    'Juego activo · oro para ambos',
  ],
  last: [
    '5 h an 3 Tagen · 150 für Neulinge, 200 fürs Einladen',
    '5 h over 3 days · 150 for joining, 200 for inviting',
    '5 h sur 3 jours · 150 pour le nouveau, 200 pour le parrain',
    '5 h en 3 días · 150 por unirse, 200 por invitar',
  ],
  days: [
    'Tage mit je 5 aktiven Minuten',
    'days of 5 active minutes each',
    'jours avec 5 min actives chacun',
    'días con 5 min activos cada uno',
  ],
  new: [
    'Nur für neue Konten. Keine Eigenwerbung.',
    'New accounts only. No self-referrals.',
    'Nouveaux comptes uniquement. Pas d’auto-parrainage.',
    'Solo cuentas nuevas. No te invites a ti mismo.',
  ],
}
export function word(key) {
  const i = ['de', 'en', 'fr', 'es'].indexOf(document.documentElement.lang)
  return Object.hasOwn(words, key) ? words[key][Math.max(i, 0)] : ''
}
export const gift = (n) => `${n === 3 ? 25 : 50} ${word('gold')} · ${n} ${word('items')}`
export function communityPanel(a, btn, esc) {
  const c = a.community
  if (!c) return ''
  const feedback = !globalThis.document?.querySelector?.('meta[name="game-only"][content="compact"]')
  const gold = c.pending + (c.rated && !c.feedbackPaid ? 50 : 0)
  const action = (key, id) => btn(word(key), 'reward-' + key, id)
  const link = location.origin + '/einladung/' + c.code
  return `<details id="community" class="recovery-panel" translate="no"><summary>${word('panel')}${gold ? ' · +' + gold + ' ' + word('gold') : ''}</summary>
 ${feedback ? `<p>${word('bonus')}<br>${gift(5)} · ${word('voice')} ${c.feedbackPaid ? '✓' : ''}</p>
 ${c.rated ? word('rated') : '<a href="/feedback" target="_blank" rel="noopener">' + word('feedback') + ' ↗</a>'}` : ''}
 ${action('refresh')}
 <h3>${word('friends')}</h3>
 <p>${word('new')} ${word('start')} · ${gift(3)} ${c.started ? '✓' : ''}</p>
 ${c.code ? `<input aria-label="URL" readonly id="ref-link" value="${esc(link)}">${action('copy')} ${navigator.share ? action('share') : ''} ${btn('QR', 'reward-qr')}<div role="status" id="ref-status"></div>` : ''}
 <p>${word('steps')}<br>30 min · +50 &nbsp; / &nbsp; 2 h · +100<br>${word('last')}</p>
 ${c.invited ? `<p>${c.minutes} min · ${c.days}/3 ${word('days')} · ✓ ${c.step}/3</p>` : ''}
 <p>${word('registered')} · ${c.registered} <br>${word('qualified')} · ${c.qualified}</p>
 1 · ${word('guide')}<br>10 · ${word('ambassador')}<br>50 · ${word('legend')}
 <p>${word('paid')} · ${c.paid} ${word('gold')}</p>
 ${a.chars
   .map((p) =>
     gold || c.titles.length
       ? `<div><strong>${esc(p.name)}</strong> ${gold ? btn(word('claim') + ' +' + gold + ' ' + word('gold'), 'reward-claim', p.id) : ''}
 ${c.titles.length ? `<select aria-label="${word('title')}">${['', ...c.titles].map((k) => `<option value="${esc(k)}" ${p.communityTitle === k ? 'selected' : ''}>${word(k || 'none')}</option>`).join('')}</select> ${action('title', p.id)}` : ''}</div>`
       : '',
   )
   .join('')}
 </details>`
}
export async function shareLink(action) {
  const field = document.querySelector('#ref-link'),
    url = field.value,
    status = document.querySelector('#ref-status')
  try {
    if (action === 'qr') {
      const { qrcode } = await import('./vendor/qrcode.js')
      const qr = qrcode(0, 'M')
      qr.addData(url)
      qr.make()
      status.innerHTML = qr.createSvgTag(4, 16)
    } else if (action === 'share') await navigator.share({ title: 'Eichenwacht', url })
    else {
      await navigator.clipboard.writeText(url)
      status.textContent = word('copied')
    }
  } catch {
    field.focus()
    field.select()
  }
}
