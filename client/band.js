import { innPosition, innPrograms, requestedSong, bandFee } from './innPrograms.js'
import { company, guestName } from './tavern.js'

const singer = company.findIndex(p => p.action === 'tambourine')
export const bandMember = guest => ['lute','drum','flute','fiddle','tambourine'].includes(guest?.action)
export const bandVoice = (venue, index) => venue + '-' + company[index].id

// The voice server registers this same finite set of lines in both languages.
export function bandLines(station, lang) {
  const en = lang === 'en'
  const songs = innPrograms[station].map(s => s[lang])
  const list = songs.map((name,i) => (en ? ['One','Two','Three','Four'] : ['Eins','Zwei','Drei','Vier'])[i] + '. ' + name + '.').join(' ')
  return {
    intro:en ? 'A request? Here is what we play. '+list+' Tell me the title or number.' :
      'Ein Musikwunsch? Wir haben vier Lieder für dich. '+list+' Sag mir den Titel oder die Nummer.',
    help:en ? 'Tell me the title or number. Say “list” to hear the songs again.' :
      'Nenn mir den Titel oder die Nummer. Mit „Liste“ hörst du alle Lieder noch einmal.',
    busy:en ? 'We promised to finish this request. Ask us again after the last verse.' :
      'Dieses Lied haben wir jemandem versprochen. Frag uns nach der letzten Strophe noch einmal.',
    playing:en ? 'Listen, we’re playing that one now! Pick another song.' :
      'Hör mal, das spielen wir gerade! Such dir ein anderes aus.',
    poor:en ? 'A few coins short? The innkeeper will trade a beer for one grain.' :
      'Das Gold reicht nicht. Die Wirtin schenkt uns für ein Getreide ein Bier aus.',
    empty:en ? 'No grain for the beer? Five gold will do.' :
      'Kein Getreide für den Krug? Für fünf Gold spielen wir auch.',
    expired:en ? 'Let’s start over. What would you like to hear?' :
      'Das Angebot ist abgelaufen. Was möchtest du hören?',
    done:en ? 'A fine choice! This one is for you.' : 'Eine gute Wahl! Dieses Lied ist für dich.',
    ...Object.fromEntries(songs.flatMap((name,i) => [
      ['pay'+i,en ? name+'! Five gold or a beer? The innkeeper takes one grain for a mug.' :
        name+'! Fünf Gold oder ein Bier? Für den Krug nimmt die Wirtin ein Getreide.'],
      ['gold'+i,en ? 'Shall we play '+name+' for five gold? Say “play it” or “cancel”.' :
        'Sollen wir „'+name+'“ für fünf Gold spielen? Sag „Ja, spielt los“ oder „Nein danke“.'],
      ['grain'+i,en ? 'A beer for one grain and we play '+name+'? Say “play it” or “cancel”.' :
        'Für ein Getreide bringt uns die Wirtin ein Bier. Sollen wir „'+name+'“ spielen? Sag „Ja, spielt los“ oder „Nein danke“.'],
    ])),
  }
}

const words = text => text.toLowerCase().replaceAll('ß','ss').normalize('NFD')
  .replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim()
const numbers = ['1|eins|ein|erste|ersten|erstes|one|first','2|zwei|zweite|zweiten|zweites|two|second',
  '3|drei|dritte|dritten|drittes|three|third','4|vier|vierte|vierten|viertes|four|fourth']
  .map(pattern => new RegExp('^(?:'+pattern+')$'))
const starts = /^(?:(?:hallo|hey|liebe|hello|dear) )?(?:band|musikanten|musiker|sangerin|musikwunsch|song request|musicians)\b/
const list = /\b(was (?:konnt|spielt) ihr|welche (?:lieder|stucke)|repertoire|liste|nochmal|noch einmal|wiederholen|what (?:songs|can you play)|which songs|list|repeat|again)\b/
export function bandCommand(text, station, active = false) {
  let input = words(text)
  if (!active && /^(?:spielt los|spielt es)$/.test(input)) return
  if (!active && !starts.test(input) && !/^(?:konnt ihr|spielt ihr|wurdet ihr|can you|could you) .*(?:lied|musik|stuck|anderes|song|tune|music)/.test(input) && !/^(?:was konnt ihr spielen|welche (?:lieder|stucke) (?:spielt|konnt) ihr|what songs (?:can|do) you play)\b/.test(input) &&
      !/^(?:spielt (?:mir |uns |bitte )?|ich (?:wunsche mir|hatte gern ein lied)|play (?:me |us )?a song)/.test(input)) return
  input = input.replace(starts,'').trim().replace(/^(?:bitte|please) | (?:bitte|please)$/g,'')
  if (/^(abbrechen|abbruch|nein|nein danke|schluss|tschuss|doch nicht|cancel|no|no thanks|never mind|goodbye)$/.test(input)) return 'cancel'
  // Only a standalone phrase can spend anything, never a partial match.
  if (/^(?:ja )?(?:spielt los|spielt es|musik ?frei|aufspielen)$|^(?:yes )?(?:play it|go ahead|confirm)$/.test(input)) return 'confirm'
  if (/\b(nicht|kein\w*|oder|nein|not|don t|or|no)\b/.test(input)) return 'help'
  const songs = innPrograms[station]
  const found = songs.filter(song => ['de','en'].some(lang => {
    const title = words(song[lang]).replace(/^(der|die|das|the|a) /,'')
    return (' '+input+' ').includes(' '+title+' ')
  }))
  if (found.length === 1) return 'song'+songs.indexOf(found[0])
  if (found.length > 1) return 'help'
  if (list.test(input) || !input || /(?:anderes lied|another song|anderes stuck|anderes spielen)/.test(input)) return 'list'
  const num = input.replace(/ bitten$/, '').replace(/^(?:wie ware es mit|wie wars mit|ich nehme bitte|how about|let s hear|can we have) /,'').replace(/^(?:(?:ich nehme|ich mochte|ich hatte gerne|ich hatte gern|ich wunsche mir|nehme|nehmt|spielt|spiel|bitte|mir|uns|das|den|die|lied|stuck|titel|nummer|nr|please|play|i want|i d like|the|song|number) )+/,'')
    .replace(/ (?:lied|stuck|song|one)$/,'')
  const index = numbers.findIndex(re => re.test(num))
  if (index >= 0) return 'song'+index
  const beer = /\b(bier|krug|getreide|beer|ale|grain)\b/.test(input)
  const gold = /\bgold\b/.test(input)
  if (beer !== gold) return beer ? 'grain' : 'gold'
  return 'help'
}

export function bandDialogue(send, refresh, close) {
  let stage, member, index, payment, ticket, request = 0, pending
  function reset(guest) {
    request++
    member = bandMember(company[guest]) ? guest : singer
    stage = 'intro'
    index = payment = ticket = pending = undefined
  }
  function change(next) {
    stage = next
    request++
    refresh()
  }
  function cancel(state) {
    if (ticket || pending) send({op:'band',venue:state.me.room?.venue,request,action:'cancel'})
    reset()
  }
  function choose(action, state) {
    const room = state.me.room
    if (action === 'cancel') return close()
    if (pending) return
    if (stage === 'done' && action !== 'list') return
    if (ticket && (action === 'list' || /^song[0-3]$/.test(action))) {
      send({op:'band',venue:room.venue,request,action:'cancel'})
    }
    if (action === 'list') {
      reset(member)
      return refresh()
    }
    const now = innPosition(room.station,state.now,state.innShow)
    if (requestedSong(room.station,state.now,state.innShow)) {
      index = ticket = payment = undefined
      return change('busy')
    }
    if (/^song[0-3]$/.test(action)) {
      index = Number(action.at(-1))
      ticket = payment = undefined
      if (now.index === index) {
        index = undefined
        return change('playing')
      }
      return change('pay'+index)
    }
    if (index == null) return change('help')
    if (action === 'gold' || action === 'grain') {
      payment = action
      ticket = undefined
    } else if (action !== 'confirm' || !ticket) return change(ticket ? payment+index : 'pay'+index)
    pending = ++request
    send({op:'band',venue:room.venue,request,action:ticket?'confirm':'offer',index,payment,ticket})
  }
  function result(data, state) {
    if (!pending || data.request !== pending || data.venue !== state.me.room?.venue) return
    pending = undefined
    ticket = data.ticket
    if (!['confirm','poor','empty','done'].includes(data.status)) index = undefined
    change(data.status === 'confirm' ? payment+index : data.status)
  }
  function view(state,lang,read) {
    const { station, venue } = state.me.room
    const songs = innPrograms[station], en = lang === 'en'
    const current = innPosition(station,state.now,state.innShow).index
    const busy = requestedSong(station,state.now,state.innShow)
    const lines = bandLines(station,lang)
    if (busy && stage !== 'done' && !pending) {
      stage = 'busy'
      index = ticket = payment = undefined
    } else if (!busy && stage === 'busy') stage = 'intro'
    const line = lines[stage]
    const button = (op,label,off=false) => '<button data-band="'+op+'" '+(off?'disabled':'')+'>'+label+'</button>'
    const bag = state.me.bag
    const display = line === lines.intro
      ? en ? 'Which tune would you like? Tell me the title or number.' : 'Was dürfen wir für dich spielen? Nenn mir den Titel oder die Nummer.'
      : line
    let body = '<div class="visit-intro"><small>'+(en?'On stage':'Auf der Bühne')+'</small><h3>'+
      guestName(member,station)+'</h3><p translate="no">'+display+'</p>'+read(bandVoice(venue,member),line)+'</div>'
    if (!busy && stage !== 'done') {
      if (ticket) body += button('confirm',en?'Play it!':'Ja, spielt los!')+' '
      else if (index != null) {
        body += button('gold',bandFee.gold+' Gold · '+(bag.gold||0)+' '+(en?'available':'verfügbar'),!(bag.gold>=bandFee.gold))+' '+
          button('grain',(en?'Beer · 1 grain':'Bier · 1 Getreide')+' · '+(bag.grain||0)+' '+(en?'available':'verfügbar'),!(bag.grain>=bandFee.grain))+' '
      } else {
        body += '<div class="band-songs" translate="no">'+songs.map((song,i) =>
          button('song'+i,'<b>'+(i+1)+'</b> '+song[lang]+'<small>'+(i===current?(en?'Playing':'Läuft') :
            Math.floor(song.duration/60)+':'+String(song.duration%60).padStart(2,'0'))+'</small>',i===current)).join('')+'</div>'
      }
      if (index != null) body += button('list',en?'All songs':'Alle Lieder')+' '
    } else body += '<p translate="no">♫ '+songs[stage==='done' ? index : current][lang]+'</p>'
    return '<section class="band-talk">'+body+button('cancel',stage==='done'||busy?(en?'Close':'Schließen'):(en?'Cancel':'Abbrechen'))+'</section>'
  }
  function position(state) {
    const station = state.me.room.station
    return requestedSong(station,state.now,state.innShow)?.id || innPosition(station,state.now,state.innShow).index
  }
  return {reset, cancel, choose, result, view, position, get revision(){return request}}
}
