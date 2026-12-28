import { herbs } from './arcana.js'
import { depthAt } from './depths.js'
import { features } from './herbWords.js'
import { searchRadius, flowerColor, uses } from './herbLore.js'
import { rank, herbChance } from './progression.js'
import { t } from './i18n.js'

const ids = Object.keys(herbs)
export const waitForSearch = s => Math.max(0, Math.ceil(((s.me.searchReady || 0)-s.now)/1000))
export function herbBook(s,book,art) {
  const p = s.me, level = rank(p,'herb'), wait = waitForSearch(s)
  const inside = p.room || depthAt(p)
  const stop = inside || p.mount || p.boat || p.trip || p.death || s.duel
  const reason = stop ? 'Suche draußen zu Fuß nach Kräutern.' : p.sp<5 ? 'Zu wenig Ausdauer' : ''
  const known = id => book?.counts[id] || book?.known.includes(id)
  const search = id => '<button data-forage="'+id+'"'+(reason || wait?' disabled':'')+'>' +
    t(id==='all'?'Alle Arten suchen':'Art suchen') + (wait?' · '+wait+' s':'')+'</button>'
  return '<section class="herb-pages" translate="no"><b>'+t('Kräuterkunde')+' '+level+' · '+searchRadius(level)+' m</b>'+
    '<small>'+t('Arten entdeckt')+' '+(book?ids.filter(known).length:'…')+'/'+ids.length+' · '+t('Pflückchance')+' '+herbChance(level)+' %</small>'+
    '<p>'+t(reason || 'Steh drei Sekunden still. Prüfe und pflücke die Pflanze selbst.')+'</p>'+
    '<small>5 '+t('Ausdauer')+' · 30 s '+t('Abklingzeit')+'</small><div class="herb-ops">'+search('all')+
    (inside?'':'<button data-atlas="all">'+t('Kräutervorkommen')+'</button>')+'</div>'+
    ids.map(id=>{
      const [name,,habitat] = herbs[id]
      const count = book?.counts[id]
      const areas = book?.areas.filter(a=>a.id===id).length
      return '<article style="--bloom:'+flowerColor(id)+'"><header>'+art(id)+'<div><strong>'+t(name)+'</strong><small>'+
        (count?t('Ernten seit Einführung')+' · '+count:known(id)?t('Früher entdeckt'):book?t('Noch kein eigener Fund'):'…')+'</small></div></header>'+
        '<p>'+t(habitat)+' · '+t(features[id][0])+'</p><small>'+t('Alchemie')+' · '+uses(id).map(v=>t(v)).join(', ')+'</small>'+
        '<div class="herb-ops">'+search(id)+(areas && !inside?'<button data-atlas="'+id+'">'+t('Fundgebiete')+' · '+areas+'</button>':'')+'</div></article>'
    }).join('')+'</section>'
}

export function atlasPanel(p,book,filter) {
  const choices = ['all',...ids].map(id=>{
    const areas = book?.areas.filter(a=>id==='all' || a.id===id)
    return '<button data-atlas="'+id+'" aria-pressed="'+(filter===id)+'">'+
      (id==='all'?t('Alle Arten'):'<span style="color:'+flowerColor(id)+'">●</span> '+t(herbs[id][0]))+
      ' · '+(areas?.length ?? '…')+'</button>'
  })
  return '<strong id="survey"></strong><section translate="no"><p>'+t('Eigene frühere Funde. Pflanzen können bereits abgeerntet sein.')+'</p>'+
    '<small>'+t('Kartografie')+' '+rank(p,'map')+' · '+(rank(p,'map')<25?48:12)+' m'+
    (rank(p,'map')>=50?' · '+t('Ernten im Gebiet'):'')+(rank(p,'map')>=75?' · '+t('Goldrand ab drei Ernten.'):'')+'</small>'+
    '<div class="panel-tabs herb-ops">'+choices.join('')+'</div>'+
    (book && !book.areas.some(a=>filter==='all'||a.id===filter)?'<p>'+t('Noch keine Fundgebiete verzeichnet.')+'</p>':'')+
    '<button data-go="herbal">'+t('Kräuterbuch')+'</button></section>'
}

export function paintHerbs(g,X,Z,k,areas) {
  if (!areas?.length) return
  g.save()
  for (const a of areas) {
    const x = X(a.x,a.z), y = Z(a.z,a.x), r = Math.max(8,k*a.size*0.71)
    if (x+r<0 || y+r<0 || x-r>g.canvas.width || y-r>g.canvas.height) continue
    const color = a.id ? flowerColor(a.id) : '#afffd6'
    g.beginPath()
    g.arc(x,y,r,0,Math.PI*2)
    g.fillStyle = color+'44'
    g.fill()
    g.strokeStyle = a.rich ? '#ffdb69' : color
    g.lineWidth = a.rich ? 5 : 2
    g.stroke()
    if (a.count && r>=15) {
      g.font='bold 20px sans-serif'
      g.textAlign='center'
      g.lineWidth=4
      g.strokeStyle='#152229'
      g.strokeText(a.count,x,y+7)
      g.fillStyle='#fff'
      g.fillText(a.count,x,y+7)
    }
  }
  g.restore()
}
