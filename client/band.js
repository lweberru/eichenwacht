import { languages } from './languages.js'
import { t } from './i18n.js'
import { innPosition, innPrograms, innSongs, requestedSong, bandFee } from './innPrograms.js'
import { company, guestName } from './tavern.js'

const singer = company.findIndex(p => p.action === 'tambourine')
export const bandMember = guest => ['lute','drum','flute','fiddle','tambourine'].includes(guest?.action)
export const bandVoice = (venue, index) => venue + '-' + company[index].id

// The voice server registers this same finite set of lines in both languages.
export function bandLines(station, lang) {
  const en = lang === 'en'
  const songs = innPrograms[station].map(s => s[lang])
  if (lang === 'fr' || lang === 'es') {
    const fr = lang === 'fr'
    const list = songs.map((name,i) => (i+1) + '. ' + name + '.').join(' ')
    const lines = Object.fromEntries(Object.entries(bandLines(station,'de')).map(([key,line]) => [key, t(line,lang)]))
    const confirm = fr ? ' Dis « jouez » ou « annuler ».' : ' Di « tocad » o « cancelar ».'
    lines.intro = fr ? 'Une envie ? Voici nos quatre chansons. '+list+' Donne-moi le titre ou le numéro.'
      : '¿Alguna petición? Estas son nuestras cuatro canciones. '+list+' Dime el título o el número.'
    lines.help = fr ? 'Dis un titre, un numéro ou « liste ».' : 'Di el título, el número o « lista ».'
    songs.forEach((name,i) => {
      lines['pay'+i] = name + (fr ? ' ! Cinq pièces d’or ou une bière contre un grain ?' : '. ¿Cinco monedas de oro o una cerveza por un grano?')
      lines['gold'+i] = (fr ? 'On joue '+name+' pour cinq pièces d’or ?' : '¿Tocamos '+name+' por cinco monedas de oro?') + confirm
      lines['grain'+i] = (fr ? 'On joue '+name+' pour une bière contre un grain ?' : '¿Tocamos '+name+' por una cerveza a cambio de un grano?') + confirm
    })
    return lines
  }
  const list = songs.map((name,i) => (en ? ['One','Two','Three','Four'] : ['Eins','Zwei','Drei','Vier'])[i] + '. ' + name + '.').join(' ')
  return {
    intro:en ? 'A request? Here is what we play. '+list+' Tell me the title or number.' :
      'Ein Musikwunsch? Wir haben vier Lieder für dich. '+list+' Sag mir den Titel oder die Nummer.',
    help:en ? 'Tell me the title or number. Say “list” to hear the songs again.' :
      'Nenn mir den Titel oder die Nummer. Mit „Liste“ hörst du alle Lieder noch einmal.',
    unavailable:en ? 'I lost the thread. Try again, or choose from our four songs.' :
      'Jetzt habe ich den Faden verloren. Versuch es noch einmal oder wähle eines unserer vier Lieder.',
    wait:en ? 'One moment, please. Ask again in a moment.' : 'Einen Augenblick bitte. Frag gleich noch einmal.',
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
const numbers = ['1|un|uno|premier|premiere|primera|primero|eins|ein|erste|ersten|erstes|one|first','2|deux|deuxieme|dos|segunda|segundo|zwei|zweite|zweiten|zweites|two|second',
  '3|trois|troisieme|tres|tercera|tercero|drei|dritte|dritten|drittes|three|third','4|quatre|quatrieme|cuatro|cuarta|cuarto|vier|vierte|vierten|viertes|four|fourth']
  .map(pattern => new RegExp('^(?:'+pattern+')$'))
const starts = /^(?:(?:bonjour|hola|salut|hallo|hey|liebe|hello|dear) )?(?:groupe|banda|musiciens|musicos|bands?|musikanten|musiker|sangerin|musikwunsch|song request|musicians)\b/
const list = /\b(was (?:konnt|spielt) ihr|welche (?:lieder|stucke)|repertoire|lista|chansons|canciones|liste|nochmal|noch einmal|wiederholen|what (?:songs|can you play)|which songs|list|repeat|again)\b/
export function bandCommand(text, station, active = false) {
  let input = words(text)
  if (!active && /^(?:spielt los|spielt es)$/.test(input)) return
  if (!active && !starts.test(input) && !/^(?:jouez|jouez nous|chantez|tocad|cantad|toca|podeis tocar|pouvez vous jouer) (?:une |una |la |le |el )?(?:chanson|cancion|musique|musica|morceau|numero)\b/.test(input) && !/^(?:konnt ihr|spielt ihr|wurdet ihr|can you|could you) .*(?:lied|musik|stuck|anderes|song|tune|music)/.test(input) && !/^(?:was konnt ihr spielen|welche (?:lieder|stucke) (?:spielt|konnt) ihr|what songs (?:can|do) you play)\b/.test(input) &&
      !/^(?:spielt (?:mir |uns |bitte )?|ich (?:wunsche mir|hatte gern ein lied)|play (?:me |us )?a song)/.test(input)) return
  input = input.replace(starts,'').trim().replace(/^(?:bitte|please) | (?:bitte|please)$/g,'')
  if (/^(annuler|annule|non merci|non|cancelar|cancela|no gracias|abbrechen|abbruch|nein|nein danke|schluss|tschuss|doch nicht|cancel|no|no thanks|never mind|goodbye)$/.test(input)) return 'cancel'
  // Only a standalone phrase can spend anything, never a partial match.
  if (/^(?:ja )?(?:spielt los|spielt es|musik ?frei|aufspielen)$|^(?:yes )?(?:play it|go ahead|confirm)$|^(?:oui )?(?:jouez|jouez la|confirmer)$|^(?:si )?(?:tocad|tocadla|confirmar)$/.test(input)) return 'confirm'
  if (/^(?:en |de l )?or$/.test(input)) return 'gold'
  if (/\b(pas|jamais|non|sin|nunca|nicht|kein\w*|oder|nein|not|don t|or|no)\b/.test(input)) return 'help'
  const songs = innPrograms[station]
  const found = songs.filter(song => Object.keys(languages).some(lang => {
    const title = words(song[lang]).replace(/^(der|die|das|the|a) /,'')
    return (' '+input+' ').includes(' '+title+' ')
  }))
  if (found.length === 1) return 'song'+songs.indexOf(found[0])
  if (found.length > 1) return 'help'
  if (list.test(input) || !input || /(?:anderes lied|another song|anderes stuck|anderes spielen)/.test(input)) return 'list'
  const num = input.replace(/ bitten$/, '').replace(/^(?:wie ware es mit|wie wars mit|ich nehme bitte|how about|let s hear|can we have) /,'').replace(/^(?:(?:ich nehme|ich mochte|ich hatte gerne|ich hatte gern|ich wunsche mir|nehme|nehmt|spielt|spiel|bitte|mir|uns|das|den|die|lied|stuck|titel|nummer|nr|jouez|chanson|cancion|numero|la|le|tocad|toca|quiero|please|play|i want|i d like|the|song|number) )+/,'')
    .replace(/ (?:lied|stuck|song|one)$/,'')
  const index = numbers.findIndex(re => re.test(num))
  if (index >= 0) return 'song'+index
  const beer = /\b(biere|cerveza|grano|bier|krug|getreide|beer|ale|grain)\b/.test(input)
  const gold = /\b(gold|oro)\b/.test(input) || /^(?:en |de l )?or$/.test(input)
  if (beer !== gold) return beer ? 'grain' : 'gold'
  return 'help'
}

// Only short, unambiguous choices take the shortcut. "Would you play that
// one for less gold?" or a title with a dedication belongs to the musician.
export function bandIntent(text,station,active) {
  const cmd = bandCommand(text,station,active)
  if (!cmd || cmd==='confirm' || cmd==='cancel') return cmd
  const phrase = words(text).replace(starts,'').trim().replace(/^(?:bitte|please) | (?:bitte|please)$/g,'')
  if (!phrase || /^(liste|nochmal|noch einmal|list|repeat|again|eure liste|was konnt ihr spielen|welche lieder spielt ihr|what songs can you play)$/.test(phrase)) return 'list'
  if (cmd==='gold' && /^(ich (nehme|zahl|zahle) (mit )?|in |with )?gold$/.test(phrase)) return cmd
  if (cmd==='grain' && /^(ich spendiere |ich spend hier |ich nehme )?(ein |a )?(bier|beer|getreide|grain)( fur die band| for the band)?$/.test(phrase)) return cmd
  if (/^song[0-3]$/.test(cmd)) {
    const song = innPrograms[station][Number(cmd.at(-1))]
    if (Object.keys(languages).some(code=>words(song[code])===phrase) ||
        /^(?:(?:ich nehme|nummer|lied|das|the|number|song|play|spielt|bitte) )*(?:[1-4]|ein[se]|erste|deux|deuxieme|dos|segunda|segundo|zwei|zweite|trois|troisieme|tres|tercera|tercero|drei|dritte|quatre|quatrieme|cuatro|cuarta|cuarto|vier|vierte|one|two|three|four|first|second|third|fourth)(?: lied| song| one)?$/.test(phrase)) return cmd
  }
  return 'talk'
}

const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')

export function bandDialogue(send, refresh, close) {
  let stage, member, index, payment, ticket, request = 0, pending, answer, last, song, chat
  function reset(guest) {
    request++
    member = bandMember(company[guest]) ? guest : singer
    stage = 'intro'
    index = payment = ticket = pending = answer = last = song = chat = undefined
  }
  function change(next) {
    stage = next
    request++
    refresh()
  }
  function cancel(state) {
    if (chat || ticket || pending) send({op:'band',venue:state.me.room?.venue,request,action:'cancel'})
    reset()
  }
  function choose(action, state, text) {
    const room = state.me.room
    if (action === 'cancel') return close()
    if (pending) return
    function dispatch(action,extra) {
      pending = ++request
      send({op:'band',venue:room.venue,request,action,index,payment,ticket,...extra})
    }
    if (action === 'talk') {
      chat = true
      last = text
      dispatch('talk',{text,member})
      ticket = answer = undefined
      return change('thinking')
    }
    if (action === 'list' || /^song[0-3]$/.test(action)) {
      const guest = member
      cancel(state)
      member = guest
      if (action === 'list') return refresh()
    }
    if (requestedSong(room.station,state.now,state.innShow)) {
      index = ticket = payment = undefined
      return change('busy')
    }
    if (/^song[0-3]$/.test(action)) {
      index = Number(action.at(-1))
      if (innPosition(room.station,state.now,state.innShow).index === index) {
        index = undefined
        return change('playing')
      }
      return change('pay'+index)
    }
    if (action === 'confirm' && ticket) return dispatch('confirm')
    if (action === 'gold' || action === 'grain') {
      if (answer?.prices && ticket) {
        if (answer.prices.gold) dispatch('switch',{payment:action})
        return
      }
      if (index!=null) {
        payment = action
        ticket = undefined
        return dispatch('offer')
      }
      if (text) return choose('talk',state,text)
    }
    change(index==null?'help':'pay'+index)
  }
  function result(data, state) {
    if (!pending || data.request !== pending || data.venue !== state.me.room?.venue) return
    pending = undefined
    ticket = data.ticket
    answer = data.status==='reply' ? data : undefined
    if (data.song) song = innSongs.find(t=>t.id===data.song)
    if (answer) payment = data.payment
    if (!['confirm','poor','empty','done'].includes(data.status)) index = undefined
    change(data.status === 'confirm' ? payment+index : data.status)
  }
  function view(state,lang,read) {
    const { station, venue } = state.me.room
    const songs = innPrograms[station], en = lang === 'en'
    const current = innPosition(station,state.now,state.innShow).index
    const busy = requestedSong(station,state.now,state.innShow)
    const lines = bandLines(station,lang)
    if (busy && stage !== 'done' && !pending && (stage!=='reply' || ticket)) {
      stage = 'busy'
      index = ticket = payment = answer = undefined
    } else if (!busy && stage === 'busy') stage = 'intro'
    const waiting = stage==='thinking'
    const line = waiting ? (en?'Thinking…':'Überlegt …') : answer?.line || lines[stage]
    const button = (op,label,off=false) => '<button type="button" data-band="'+op+'" '+(off?'disabled':'')+'>'+label+'</button>'
    const bag = state.me.bag
    const display = (lang==='fr'||lang==='es') ? (waiting?t(line,lang):line) : line === lines.intro
      ? en ? 'Which tune would you like? Tell me the title or number.' : 'Was dürfen wir für dich spielen? Nenn mir den Titel oder die Nummer.'
      : line
    let body = '<div class="visit-intro"><small>'+(en?'On stage':'Auf der Bühne')+'</small><h3>'+
      guestName(member,station)+'</h3>'+
      (last && (waiting||answer) ? '<p class="band-you" translate="no">'+escape(last)+'</p>' : '')+
      '<p translate="no">'+escape(display)+'</p>'+(waiting?'':read(bandVoice(venue,member),line))+'</div>'
    if (!waiting && !busy && stage!=='done') {
      if (ticket) {
        const prices = answer?.prices || bandFee
        const enough = (bag[payment]||0)>=prices[payment]
        body += button('confirm',en?'Play it!':'Ja, spielt los!',!enough)+' '
        if (!enough) body += '<small>'+(en?'Not enough in your bag.':'Zu wenig im Rucksack.')+'</small> '
        if (answer && prices.gold) body += payment==='gold' ?
          button('grain',prices.grain+(en?' beer':' Bier')) : button('gold',prices.gold+' Gold')
      } else if (index != null) {
        body += button('gold',bandFee.gold+' Gold · '+(bag.gold||0)+' '+(en?'available':'verfügbar'),!(bag.gold>=bandFee.gold))+' '+
          button('grain',(en?'Beer · 1 grain':'Bier · 1 Getreide')+' · '+(bag.grain||0)+' '+(en?'available':'verfügbar'),!(bag.grain>=bandFee.grain))+' '
      }
      if (ticket || index!=null || answer) body += button('list',en?'All songs':'Alle Lieder')
    } else if (!waiting && (stage==='done'||busy)) {
      const track = stage==='done' ? song : busy
      body += '<p translate="no">♫ '+track[state.innShow?.sing||lang]+'</p>'
    }
    if (!waiting) {
      const hint = en?'Talk to the band…':t('Mit der Band reden …',lang)
      body += '<form class="band-chat" translate="no"><input maxlength="260" autocomplete="off" aria-label="'+hint+
        '" placeholder="'+hint+'"><button type="submit">'+(en?'Say':t('Sagen',lang))+'</button></form>'
      if (stage==='intro'||index!=null||ticket)
        body += '<small translate="no">'+(en?'Ask for a song from another inn, request a language or negotiate the price.':
          t('Frag nach Liedern aus anderen Orten, wünsche dir eine Sprache oder verhandle den Preis.',lang))+'</small>'
      if (!ticket && index==null && !answer && !busy && stage!=='done')
        body += '<div class="band-songs" translate="no">'+songs.map((item,i) =>
          button('song'+i,'<b>'+(i+1)+'</b> '+item[lang]+'<small>'+(i===current?(en?'Playing':t('Läuft',lang)) :
            Math.floor(item.duration/60)+':'+String(item.duration%60).padStart(2,'0'))+'</small>',i===current)).join('')+'</div>'
    }
    return '<section class="band-talk">'+body+button('cancel',stage==='done'||busy?(en?'Close':'Schließen'):(en?'Cancel':'Abbrechen'))+'</section>'
  }
  function position(state) {
    const station = state.me.room.station
    return requestedSong(station,state.now,state.innShow)?.id || innPosition(station,state.now,state.innShow).index
  }
  return {reset, cancel, choose, result, view, position, get revision(){return request}}
}
