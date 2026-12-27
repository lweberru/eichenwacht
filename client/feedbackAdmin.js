import { recommendations } from './recommendations.js'
import { feedbackText as textFor, scales } from './feedbackLanguage.js'
import { topics, levels, states } from './feedbackStats.js'

export function feedbackAdmin(en, send) {
  const t = textFor(document.documentElement.lang)
  const get = id => document.getElementById(id)
  const panel = get('feedbackPanel'), tab = get('feedbackTab'), traffic = get('traffic')
  const labels = en ? ['New','Read','In progress','Done'] : ['Neu','Gelesen','In Bearbeitung','Erledigt'].map(key=>t(key))
  const kind = { guest:t('Gast','Guest'), account:t('Spielkonto','Account') }
  let offset = 0, csv = null
  const el = (parent, tag, text) => {
    const child = document.createElement(tag)
    if (text !== undefined) child.textContent = text
    parent.append(child)
    return child
  }
  function button(parent, text, click) {
    const b = el(parent,'button',text)
    b.onclick = click
    return b
  }
  function menu(parent, title, options) {
    const select = el(el(parent,'label',title),'select')
    for (const [value,name] of options) select.add(new Option(name,value))
    return select
  }
  const filters = el(panel,'div')
  filters.className = 'options'
  const all = ['',t('Alle','All')]
  const fields = {
    days:menu(filters,t('Zeitraum','Period'),[7,30,90,180].map(n=>[n,n+t(' Tage',' days')])),
    kind:menu(filters,t('Zugang','Source'),[all,...Object.entries(kind)]),
    topic:menu(filters,t('Kategorie','Category'),[all,...Object.entries(topics).map(([k,v])=>[k,t(...v)])]),
    version:menu(filters,t('Version','Version'),[all]),
    state:menu(filters,t('Status','Status'),[all,...states.map((s,i)=>[s,labels[i]])]),
  }
  fields.days.value = '30'
  const results = el(panel,'div')
  function query(extra = {}) {
    const values = Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value]))
    send({ op:'feedbackReport', ...values, days:Number(values.days), offset, ...extra })
  }
  function refresh() { offset = 0; csv = null; query() }
  for (const field of Object.values(fields)) field.onchange = refresh
  button(filters,t('Aktualisieren','Refresh'),refresh)
  button(filters,'CSV ↓',()=>{ csv = []; query({ csv:true, offset:0 }) })
  const refs = recommendations(send,el)
  refs.tab.onclick = () => view(false,true)
  function view(show, referrals=false) {
    refs.view(referrals)
    panel.hidden = !show
    traffic.hidden = show || referrals
    tab.setAttribute('aria-pressed',String(show))
    get('visits').setAttribute('aria-pressed',String(!show && !referrals))
    if (show) refresh()
  }
  get('visits').textContent = t('Besucher','Visitors')
  get('visits').onclick = () => view(false)
  tab.onclick = () => view(true)
  function badge(n) { tab.textContent = t('Spielerfeedback','Player feedback') + (n ? ' · ' + n + t(' neu',' new') : '') }
  function download(rows) {
    const keys = ['at','kind','version','state',...Object.keys(topics),'liked','improve']
    const cell = v => {
      const s = String(v ?? '')
      return '"' + (/^[\s\uFEFF]*[=+@-]/.test(s) ? "'" : '') + s.replaceAll('"','""') + '"'
    }
    const lines = rows.map(r => keys.map(k=>cell(k==='at'?new Date(r.at).toISOString():r.ratings[k] ?? r[k])).join(';'))
    const url = URL.createObjectURL(new Blob(['\uFEFF'+[keys.join(';'),...lines].join('\r\n')],{ type:'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'Eichenwacht-Feedback.csv'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(url),5000)
  }
  function render(data) {
    if (data.csv) {
      if (!csv || csv.length !== data.offset) return
      csv.push(...data.items)
      if (csv.length < data.total) return query({ csv:true, offset:csv.length })
      download(csv)
      csv = null
      return
    }
    badge(data.unread)
    const version = fields.version.value
    fields.version.replaceChildren(new Option(all[1],''))
    for (const v of data.versions) fields.version.add(new Option(v,v))
    fields.version.value = version
    results.replaceChildren()
    el(results,'h2',data.count + t(' Rückmeldungen',' responses'))
    if (!data.count) return
    el(results,'p',t('Verteilung von 1 bis 5 Sternen. Änderung gegenüber dem gleich langen Vorzeitraum.','Distribution from 1 to 5 stars. Change from the previous period of the same length.'))
    for (const [key,score] of Object.entries(data.scores)) {
      if (!score.n) continue
      const row = el(results,'div')
      row.className = 'fb-score'
      const prev = data.previous?.[key].mean
      const delta = prev && score.mean ? score.mean-prev : null
      const change = delta === null ? '' : ' · '+(delta>0?'+':'')+delta.toFixed(2)
      el(row,'strong',t(...topics[key])+' ('+score.n+')')
      if (score.mean) el(row,'span','★ '+score.mean+change)
      el(row,'span',score.bins.map((n,i)=>(score.mean ? (i+1)+'★' : scales(document.documentElement.lang,levels)[i])+' '+n).join(' · '))
    }
    const key = fields.topic.value || 'overall'
    for (const [name,series] of [[t('Verlauf','History'),data.daily], [t('Versionsvergleich','Versions'),data.releases]]) {
      const block = el(results,'details')
      el(block,'summary',name+' · '+t(...topics[key]))
      for (const point of series) el(block,'p',point.key+' · '+(point.mean ? '★ '+point.mean : point.bins.join(' / '))+' (n='+point.n+')')
    }
    el(results,'h3',t('Einzelne Rückmeldungen','Individual responses'))
    for (const item of data.items) {
      const card = el(results,'article')
      el(card,'strong',new Date(item.at).toLocaleString(document.documentElement.lang)+' · '+kind[item.kind]+' · '+item.version)
      el(card,'p',Object.entries(item.ratings).map(([k,v])=>t(...topics[k])+' '+(k==='difficulty'?scales(document.documentElement.lang,levels)[v-1]:v+'★')).join(' · '))
      if (item.liked) el(card,'p',t('Gefällt mir · ','Likes · ')+item.liked)
      if (item.improve) el(card,'p',t('Verbesserung · ','Suggestions · ')+item.improve)
      const state = menu(card,'Status',states.map((s,i)=>[s,labels[i]]))
      state.value = item.state
      state.onchange = () => query({ id:item.id, mark:state.value })
    }
    if (offset) button(results,'←',()=>{ offset -= 20; query() })
    if (offset+20 < data.count) button(results,'→',()=>{ offset += 20; query() })
  }
  return {
    message(m) {
      if (m.recommendations) refs.render(m.recommendations)
      if (m.unread !== undefined) badge(m.unread)
      if (m.traffic) { get('tabs').hidden = false; view(false) }
      if (m.feedbackReport) render(m.feedbackReport)
      if (m.feedbackError) { csv = null; results.textContent = t('Abruf fehlgeschlagen.','Request failed.') }
    },
    clear() {
      refs.view(false)
      csv = null
      results.replaceChildren()
      get('tabs').hidden = panel.hidden = true
      fields.version.replaceChildren(new Option(all[1],''))
      badge(0)
    },
  }
}
