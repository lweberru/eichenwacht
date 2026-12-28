import { keepsakes, progress } from './keepsakes.js'
import { regions } from './reputation.js'
import { floors, species } from './depths.js'
import { words } from './runeLore.js'
import { innStories } from './tavern.js'
import { innSongs } from './innPrograms.js'
import { herbs } from './arcana.js'
import { bosses } from './finds.js'
import { gear } from './gear.js'
import { catalog } from './martialEconomy.js'
import { language, t } from './i18n.js'
import { distinctions, deedGoals, earnedTitle } from './distinctions.js'

const flags = {
  extremeEvents:'Verschiedene extreme Siege',
  events: 'Gemeinsame Siege',
  heists: 'Diebesauftrag unentdeckt abgegeben',
  champions: 'Champions mit voller Beutechance',
  healing: 'Andere geheilt · Lebenspunkte',
  fish: 'Erfolgreich eingeholt',
  solo: 'Kronenschatz im Soloverlies',
}
const day = stamp => Number.isFinite(stamp) ? ' · ' + new Date(stamp).toISOString().slice(0,10) : ''
const animals = Object.entries(species).filter(([,v]) => v.tame)
const treasures = Object.entries(gear).filter(([,v]) => v.tier >= 4 && !v.stone)

// Only trusted catalogue names enter the markup. An old save can prove a
// discovery but only the first actual event can provide its date.
export function collections(p,d,martial,lang = language()) {
  const { names, recipes } = catalog(martial)
  const list = (key,title,entries) => ({
    key, title, rows:entries.map(([id,label,proof]) => {
      const entry = d[key]?.[id]
      const stamp = Number.isFinite(entry) ? entry : undefined
      return { label, stamp, done:!!proof || entry === true || Number.isFinite(stamp) }
    }),
  })
  return [
    list('towns','Besuchte Orte',regions.map(({name}) => [name,name,p.visitedTowns?.includes(name)])),
    list('fame','Orte mit mindestens 300 Ruf',regions.map(({name}) =>
      [name,name+' · '+(p.localFame?.[name] || 0),(p.localFame?.[name] || 0) >= 300])),
    list('floors','Entdeckte Verliesebenen',floors.map(f => [f.x,f.hall,p.seals?.[f.x]])),
    list('vaults','Geöffnete Kronenschätze',floors.filter(f => f.vault).map(f => [f.x,f.hall])),
    list('tamed','Selbst gezähmte Tierarten',animals.map(([id,v]) => [id,v.name])),
    list('bosses','Weltbosse mit voller Beutechance',Object.entries(bosses)),
    list('legendary','Legendäre und mythische Funde',treasures.map(([id,v]) => [id,v.name])),
    list('words','Entdeckte Runenwörter',words.map(w => [w.id,lang==='en'?w.en:w.name,p.knownWords?.includes(w.id)])),
    list('plants','Gepflückte Pflanzen',Object.entries(herbs).map(([id,v]) => [id,v[0]])),
    list('recipes','Ausprobierte Rezepte',Object.keys(recipes).map(id => [id,names[id]])),
    list('stories','Abgeschlossene Wirtshausgeschichten',innStories.map((v,i) =>
      [i,v.title,p.innTales?.[i] >= v.steps.length])),
    list('songs','Bei der Band dabei · je 10 Sekunden',innSongs.map(v => [v.id,v[lang]])),
  ]
}

export function deedsPanel(p,d,martial) {
  const summary = '<div class="deed-book"><button data-go="quests">Auftragsbuch</button> '
  if (!d) return summary+'<p>…</p></div>'
  const titles = Object.entries(deedGoals).map(([id,goal]) => {
    const earned = earnedTitle(d,id), selected = p.distinction === id
    const name = distinctions[id][0]
    const choice = earned ? '<button data-distinction="'+(selected?'':id)+'" aria-pressed="'+selected+'">'+
      (selected?'✓ ':'')+name+'</button>' : '<b>'+name+'</b>'
    return '<div>'+choice+'<br><span>'+flags[id]+'</span> · '+Math.floor(d[id]||0)+'/'+goal+day(d.goals?.[id])+'</div>'
  }).join('')
  const groups = collections(p,d,martial)
  const rewards = Object.entries(keepsakes).map(([id,[slot,name,,,,kind]])=>{
    const {count,goal}=progress(p,d,id)
    const selected=p.keepsakes?.[slot]===id
    const label=flags[kind] || groups.find(g=>g.key===kind).title
    return '<div><button data-keepsake="'+id+'" aria-pressed="'+selected+'"'+(count<goal?' disabled':'')+'>'+
      (selected?'✓ ':'')+name+'</button><br><span>'+label+'</span> · '+count+'/'+goal+'</div>'
  }).join('')
  const lists = groups.map(({key,title,rows}) => {
    const count = rows.filter(r=>r.done).length
    return '<details data-fame="deeds-'+key+'"><summary><span>'+title+'</span><b>'+count+'/'+rows.length+'</b></summary>'+
      rows.map(row=>'<div class="'+(row.done?'earned':'missing')+'">'+(row.done?'✓':'○')+
        ' <span>'+t(row.label)+'</span>'+day(row.stamp)+'</div>').join('')+'</details>'
  }).join('')
  return summary+'<p>Haken ohne Datum stammen aus älteren Spielständen. Wo frühere Nachweise fehlen, zählt der Fortschritt seit Einführung des Abenteuerbuchs.</p>'+
    '<button data-go="map">Karte</button> <button data-go="guidebook">Bestiarium</button>'+
    '<details data-fame="keepsakes"><summary>Erinnerungsstücke</summary>'+
    '<p>Je ein Umhang, ein Rückenschmuck und ein Geschirr beim Reiten. Antippen zum Anlegen oder Ablegen. Nur Aussehen, keine Boni.</p>'+
    '<div class="deed-titles">'+rewards+'</div><button data-go="armory">Ausrüstung</button></details>'+
    '<h3>Ehrentitel</h3><p>Tippe auf einen verdienten Titel, um ihn zu tragen oder abzulegen.</p>'+
    '<div class="deed-titles">'+titles+'</div>'+lists+'</div>'
}
