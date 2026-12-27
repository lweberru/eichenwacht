const labels = {
  tab: ['Empfehlungen', 'Referrals', 'Parrainages', 'Invitaciones'],
  accounts: ['Konten', 'Accounts', 'Comptes', 'Cuentas'],
  invited: ['Geworben', 'Referred', 'Parrainés', 'Invitados'],
  active: ['Davon aktiv geworden', 'Played actively', 'Devenus actifs', 'Con actividad'],
  started: ['Startboni', 'Starter gifts', 'Cadeaux de départ', 'Regalos iniciales'],
  stage1: ['30 min'],
  stage2: ['2 h'],
  stage3: ['5 h / 3 d'],
  rated: ['Konten mit Feedback', 'Accounts with feedback', 'Comptes avec avis', 'Cuentas con opinión'],
  feedbackPercent: ['Feedbackquote (%)', 'Feedback rate (%)', 'Taux d’avis (%)', 'Opiniones (%)'],
  feedbackPaid: ['Feedbackboni', 'Feedback gifts', 'Primes d’avis', 'Bonos por opinión'],
  paid: ['Gold ausgezahlt', 'Gold paid', 'Or versé', 'Oro otorgado'],
  pending: [
    'Offenes Gold aus Empfehlungen',
    'Referral gold pending',
    'Or de parrainage à retirer',
    'Oro pendiente por invitar',
  ],
  potions: ['Heiltränke', 'Potions', 'Potions', 'Pociones'],
  bread: ['Brot', 'Bread', 'Pain', 'Pan'],
  flags: ['Prüfhinweise', 'Review flags', 'À vérifier', 'Para revisar'],
  note: [
    'Bestehende Konten · Häufungen sind nur Hinweise, z. B. bei gemeinsamem Internetzugang.',
    'Current accounts · Clusters can reflect a shared network.',
    'Comptes existants · Les regroupements peuvent venir d’un réseau partagé.',
    'Cuentas existentes · Varias altas pueden deberse a una red compartida.',
  ],
  history: [
    'Tageswerte · 90 Tage',
    'Daily totals · 90 days',
    'Totaux journaliers · 90 jours',
    'Totales diarios · 90 días',
  ],
  visits: ['Linkaufrufe', 'Link visits', 'Visites du lien', 'Visitas al enlace'],
  gold: ['Gold', 'Gold', 'Or', 'Oro'],
}
const label = (k) =>
  labels[k]?.[['de', 'en', 'fr', 'es'].indexOf(document.documentElement.lang)] || labels[k]?.[0]
export function recommendations(send, el) {
  const tab = document.getElementById('referralTab'),
    panel = document.getElementById('referrals')
  tab.textContent = label('tab')
  function view(on) {
    tab.setAttribute('aria-pressed', String(on))
    panel.hidden = !on
    panel.replaceChildren()
    if (on) send({ op: 'recommendations' })
  }
  function render(data) {
    if (panel.hidden) return
    panel.replaceChildren()
    el(panel, 'h2', label('tab'))
    el(panel, 'p', label('note'))
    const grid = el(panel, 'div')
    grid.className = 'reward-grid'
    for (const key of Object.keys(labels).filter((key) => typeof data[key] === 'number')) {
      const box = el(grid, 'div', label(key))
      el(box, 'strong', data[key] ?? 0)
    }
    for (const item of data.review) el(panel, 'p', new Date(item.at).toLocaleString() + ' · ' + item.account)
    el(panel, 'h2', label('history'))
    for (const [date, row] of Object.entries(data.history).sort().reverse()) {
      const line = el(panel, 'div')
      line.className = 'fb-score'
      el(line, 'strong', date)
      for (const [key, n] of Object.entries(row)) el(line, 'span', label(key) + ' · ' + n)
    }
  }
  return { tab, view, render }
}
