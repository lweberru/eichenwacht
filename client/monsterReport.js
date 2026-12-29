import { trials } from './trialSummary.js'

export function monsterReport(t, lang, expanded) {
  const families = {
    pack: t('Rudel', 'Packs', 'Meutes', 'Manadas'),
    solitary: t('Einzeljäger', 'Solitary hunters', 'Chasseurs solitaires', 'Cazadores solitarios'),
    ambush: t('Hinterhalt', 'Ambushers', 'Embuscades', 'Emboscadas'),
    heavy: t('Schwergewichte', 'Heavyweights', 'Colosses', 'Colosos'),
    fighter: t('Krieger', 'Warriors', 'Guerriers', 'Guerreros'),
    marksman: t('Fernkämpfer', 'Shooters', 'Tireurs', 'Tiradores'),
    caster: t('Magier', 'Casters', 'Mages', 'Magos'),
    swarm: t('Schwärme', 'Swarms', 'Essaims', 'Enjambres'),
    water: t('Wasserjäger', 'Water hunters', 'Chasseurs aquatiques', 'Cazadores acuáticos'),
    boss: t('Weltbosse', 'World bosses', 'Boss mondiaux', 'Jefes de mundo'),
  }
  const number = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 })
  const table = (
    title,
    offset,
    format,
  ) => `<div class="la-metrics"><div><span>${title}</span><b>S13</b><b>M2+</b></div>
  ${Object.entries(families)
    .map(([key, label]) => {
      const row = trials[key]
      return `<div><span>${label} · ${row[0]}</span><b>${format(row[offset], row[0])}</b><b>${format(row[offset + 3], row[0])}</b></div>`
    })
    .join('')}</div>`
  return `<details class="la-monsters" ${expanded ? 'open' : ''}><summary>${t('Monster im Vergleich · 9 Familien und Weltbosse', 'Monster trials · 9 families and world bosses', 'Comparatif · 9 familles et boss mondiaux', 'Comparativa · 9 familias y jefes de mundo')}</summary>
 <p>${t('M2+ berücksichtigt bis zu 20 Sekunden Kampfverlauf. Labortest vom 29.12.2026 mit identischen Starts. Die Zahl neben der Familie zählt Kämpfe je Modell. S7 spielt solo, zu viert oder mit zwei Teams gegen Weltbosse. Auf dem Wasser startet die Gruppe in Booten.', 'M2+ considers up to 20 seconds of combat history. Lab test on 29 Dec 2026 with identical starts. Counts show fights per model. S7 plays solo, in parties of four or with two parties against world bosses. Water trials start in boats.', 'M2+ tient compte des 20 dernières secondes du combat. Essai du 29 décembre 2026 à départs identiques. Chaque nombre indique les combats par modèle. S7 joue seul, à quatre ou à deux équipes contre les boss mondiaux. Les combats aquatiques commencent en bateau.', 'M2+ tiene en cuenta hasta 20 segundos de combate previo. Prueba del 29 de diciembre de 2026 con salidas idénticas. Las cifras indican combates por modelo. S7 juega solo, en grupos de cuatro o con dos equipos contra jefes de mundo. Las pruebas acuáticas comienzan en barca.')}</p>
 ${table(t('Siege der Spieler', 'Player wins', 'Victoires des joueurs', 'Victorias de jugadores'), 1, (v) => v)}
 ${table(t('Gefallene Spieler', 'Player deaths', 'Joueurs morts', 'Muertes de jugadores'), 2, (v) => v)}
 ${table(t('Mittlere Dauer', 'Mean duration', 'Durée moyenne', 'Duración media'), 3, (v, n) => number.format((v * 0.05) / n) + ' s')}
 </details>`
}
