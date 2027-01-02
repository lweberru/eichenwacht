import { languages } from './languages.js'
import { t } from './i18n.js'
import { battles, landscapes, overtures } from './recordings.js'
import { innTrack, innPrograms } from './innPrograms.js'
import { bossScores } from './bossScores.js'
import { bossMusic } from './rootMusic.js'

const current = document.documentElement.lang
const en = current === 'en'
const text = (de, english) => en ? english : t(de, current)
const room = document.querySelector('#hoerraum')
const find = selector => room.querySelector(selector)
const modes = find('.listen-modes'), options = find('.listen-options'), tracks = find('.listen-tracks')
const title = find('.record h3'), label = find('.record small'), note = find('.collection p')
const player = find('audio'), stopButton = find('.record button')
const trailer = document.querySelector('#preview-video')
const towns = ['Lichtfurt','Frostwacht','Dornhafen','Goldhain','Falkenfels','Weidenbrück','Hochquell']
const styles = [
  'Folk', 'Bluegrass', text('Stride-Walzer','Stride waltz'), text('Klavierpop','Piano pop'),
  'Folk', 'Hard Rock', text('Jazzwalzer','Jazz waltz'), 'Dream Pop',
  text('Keltischer Folkrock','Celtic folk rock'), text('Countrywalzer','Country waltz'), 'Folk', 'Swing',
  'Folk', text('Akustikpop','Acoustic pop'), 'Rockabilly', 'Jazz',
  'Folk', 'Country', 'Blues', 'Folk Punk',
  'Americana', 'Swing', 'Trip-Hop', 'Funk Rock',
  'Folk', 'Synthpop', 'Honky-Tonk', text('Rockballade','Rock ballad'),
]
const categories = [text('Orchester','Orchestra'),text('Wirtshaus','Tavern'),text('Weltboss','World boss'),text('Geräusche','Sounds'),text('Kampf','Battle')]
const pictures = ['schlosspark','gefaehrten','gegner','magie','mantikor']
const effects = [
  ['breath','Drachenatem','Dragon breath'], ['wing','Flügelschlag','Wingbeat'],
  ['roar','Brüllen','Roar'], ['fire','Feuerstoß','Fire blast'],
  ['blade','Schwert','Sword'], ['arrow','Bogenschuss','Bow shot'],
  ['hit','Treffer','Impact'], ['armor','Rüstung','Armour'],
  ['charge','Zauber laden','Spell charge'], ['ice','Eis','Ice'], ['storm','Blitz','Lightning'],
  ['stone','Steinboden','Stone steps'], ['wood','Holzdielen','Floorboards'], ['snow','Schnee','Snow'],
  ['grass','Gras','Grass'], ['water','Wasser','Water'],
]
const stages = [
  text('Annäherung','Approach'), text('Kampfbeginn','Engage'),
  text('65 % · Schlagwerk','65% · Drums'), text('30 % · Volles Orchester','30% · Full orchestra'),
]
const error = text('Wiedergabe fehlgeschlagen. Noch einmal antippen.', 'Playback failed. Tap to retry.')
let mode, bossIndex = 0, town = 0, lang = current, generation = 0, context, boss, timer, source
const lastVariant = new Map(), clips = new Map()
function button(parent, caption, fn) {
  const b = document.createElement('button')
  b.type = 'button'
  b.textContent = caption
  b.setAttribute('aria-pressed','false')
  b.onclick = () => { mark(parent,b); fn(b) }
  parent.append(b)
}
function mark(parent, active) {
  for (const b of parent.children) b.setAttribute('aria-pressed',String(b===active))
}
function select(items, index, name, change, redraw = true) {
  const list = document.createElement('select')
  list.setAttribute('aria-label',name)
  items.forEach(item => list.add(new Option(item)))
  list.selectedIndex = index
  list.onchange = () => { change(list.selectedIndex); if (redraw) show(mode) }
  options.append(list)
}
function stop() {
  generation++
  theatre?.release()
  song = timing = undefined
  pendingTime = 0
  title.lang = current
  lyric.textContent = ''
  stage.hidden = lyric.hidden = controls.hidden = true
  record.classList.remove('tavern')
  player.pause()
  player.removeAttribute('src')
  player.load()
  player.hidden = stopButton.hidden = true
  clearInterval(timer)
  boss?.reset()
  source?.stop()
  source = undefined
  mark(tracks,null)
  label.textContent = categories[mode]
}
stopButton.textContent = text('Stopp','Stop')
stopButton.onclick = stop
trailer?.addEventListener('play', () => mode === 1 ? player.pause() : stop())
player.onplay = () => trailer?.pause()
window.addEventListener('pagehide', () => { if (mode === 1) player.pause(); else stop() })
document.addEventListener('visibilitychange',()=> { if (document.hidden) { if (mode === 1) player.pause(); else stop() } })

function track(caption, url) {
  button(tracks,caption,() => {
    title.textContent = caption
    player.hidden = false
    const id = ++generation
    player.src = url
    player.play().catch(() => { if (generation === id) label.textContent = error })
  })
}
function gain(dest, value) {
  const node = context.createGain()
  node.gain.value = value
  node.connect(dest)
  return node
}
async function live(index, caption) {
  trailer?.pause()
  title.textContent = caption
  label.textContent = text('Lädt …','Loading …')
  stopButton.hidden = false
  const id = ++generation
  try {
    context ??= new (window.AudioContext || window.webkitAudioContext)()
    await context.resume()
    if (generation !== id) return
    if (mode === 2) {
      const score = bossScores[bossIndex]
      boss ??= bossMusic(context, window, context.destination, gain, () => {})
      clearInterval(timer)
      if (boss.failed || boss.celebrating) boss.reset()
      let won = false
      function tick() {
        if (boss.failed) { stop(); label.textContent = error; return }
        if (!boss.schedule(score, Math.min(4,index+1))) {
          if (won) stop()
          return
        }
        if (index === 4 && !won) won = boss.win(score)
        label.textContent = text(score.title, score.en)
      }
      timer = setInterval(tick,100)
      tick()
    } else {
      source?.stop()
      const key = effects[index][0]
      if (!clips.has(key)) {
        const response = await fetch('./foley/'+key+'.mp3')
        if (!response.ok) throw Error(key)
        clips.set(key,await context.decodeAudioData(await response.arrayBuffer()))
      }
      if (generation !== id) return
      const previous = lastVariant.get(key)
      const n = previous == null ? 0 : (previous+1+Math.floor(Math.random()*4))%5
      lastVariant.set(key,n)
      label.textContent = text('Variante ','Take ')+(n+1)+' / 5'
      source = context.createBufferSource()
      source.buffer = clips.get(key)
      source.connect(context.destination)
      source.onended = () => {
        if (generation !== id) return
        source = undefined
        stopButton.hidden = true
        mark(tracks,null)
      }
      source.start(0,2*n,2)
    }
  } catch {
    if (generation === id) { stop(); label.textContent = error }
  }
}
const local = (de,en,fr,es) => ({ de,en,fr,es })[current] || de
const genres = ['Folk', 'Country', 'Jazz', 'Pop', 'Rock']
const family = [0,1,2,3, 0,4,2,3, 4,1,0,2, 0,3,4,2, 0,1,2,4, 1,2,3,4, 0,3,1,4]
const record = find('.record')
const stage = document.createElement('div')
stage.className = 'listen-stage'
const photo = new Image(), canvas = document.createElement('canvas')
photo.alt = ''
photo.loading = 'lazy'
canvas.hidden = true
const play = document.createElement('button')
play.type = 'button'
play.textContent = '▶'
play.onclick = () => playSong(0)
stage.append(photo, canvas, play)
record.prepend(stage)
const lyric = document.createElement('div'), controls = document.createElement('div')
lyric.className = 'listen-line'
controls.className = 'listen-cues'
player.before(lyric)
player.after(controls)
const verse = local('Strophe','Verse','Couplet','Estrofa')
const chorus = local('Refrain','Chorus','Refrain','Estribillo')
const animate = local('3D-Bühne','3D stage','Scène 3D','Escenario 3D')
const unavailable = local('3D nicht verfügbar','3D unavailable','3D indisponible','3D no disponible')
function control(caption, fn) {
  const b = document.createElement('button')
  b.type = 'button'
  b.className = 'btn btn-sm'
  b.textContent = caption
  b.onclick = fn
  controls.append(b)
  return b
}
let song, timing, theatre, animated = false, queue = [], pendingTime = 0
const jumps = [verse, chorus].map((caption, i) => control(caption, () => {
  const line = timing.lines.find(([, part]) => part === (i ? 'C' : '1'))
  playSong(Math.max(0, line[0] * timing.bar - .42))
}))
const toggle = control(animate, () => {
  animated = !animated
  updateStage()
})
async function updateStage() {
  const id = generation
  toggle.setAttribute('aria-pressed', String(animated))
  if (!animated) return theatre?.release()
  if (!timing) return
  toggle.textContent = animate + ' …'
  try {
    const { createStage } = await import('./listeningStage.js')
    if (generation !== id || !animated) return
    theatre ??= createStage(canvas, player)
    await theatre.show(song.id, timing)
    if (generation === id) toggle.textContent = animate
  } catch {
    if (generation !== id) return
    animated = false
    theatre?.release()
    toggle.textContent = unavailable
    toggle.setAttribute('aria-pressed', 'false')
  }
}
function sing() {
  const t = player.currentTime
  const line = timing?.lyrics.find(([a,,b]) => t >= a && t < b)
  const value = line?.[1] || ''
  if (lyric.textContent !== value) lyric.textContent = value
}
player.addEventListener('timeupdate',sing)
player.addEventListener('seeked',sing)
player.addEventListener('loadedmetadata', () => {
  if (song && pendingTime) player.currentTime = pendingTime
  pendingTime = 0
})
function playSong(time, paused = false) {
  const url = new URL(innTrack(song.id, lang), document.baseURI).href
  if (player.src !== url) {
    pendingTime = time
    player.src = url
    if (paused) player.load()
  } else if (player.readyState) player.currentTime = time
  else pendingTime = time
  player.hidden = false
  play.hidden = true
  const id = generation
  if (!paused) player.play().catch(e => {
    if (generation === id && e.name !== 'AbortError') label.textContent = error
  })
}
function choose(next, start, paused) {
  const id = ++generation
  theatre?.stop()
  song = next
  timing = undefined
  lyric.textContent = ''
  title.lang = lyric.lang = lang
  title.textContent = song[lang]
  play.hidden = !player.hidden
  play.setAttribute('aria-label', local('Abspielen','Play','Écouter','Reproducir') + ' · ' + song[lang])
  const index = Number(song.id) - 1
  label.textContent = towns[Math.floor(index / 4)] + ' · ' + styles[index]
  photo.src = '/home/band-' + song.id + '.webp'
  mark(tracks, tracks.children[queue.indexOf(song)])
  toggle.textContent = animate
  for (const b of [...jumps, toggle]) b.disabled = true
  if (start !== undefined) playSong(start, paused)
  const path = innTrack(song.id, lang).replace('.mp3', '.json')
  fetch(new URL(path, document.baseURI)).then(r => {
    if (!r.ok) throw Error('Timing')
    return r.json()
  }).then(data => {
    if (id !== generation) return
    timing = data
    for (const b of [...jumps, toggle]) b.disabled = false
    sing()
    updateStage()
  }).catch(() => {
    if (id === generation) toggle.textContent = unavailable
  })
}
player.addEventListener('ended', () => {
  const next = queue[queue.indexOf(song) + 1]
  if (song && next) choose(next, 0)
})
function programme() {
  tracks.replaceChildren()
  queue = innPrograms[town] ?? innPrograms.flat().filter(s => family[Number(s.id)-1] === town - towns.length)
  for (const s of queue) {
    const duration = Math.floor(s.duration/60) + ':' + String(s.duration%60).padStart(2,'0')
    button(tracks, s[lang], () => choose(s, 0))
    const b = tracks.lastChild
    b.lang = lang
    const info = document.createElement('span')
    info.textContent = styles[Number(s.id)-1] + ' · ' + duration
    info.lang = current
    b.append(info)
  }
}
function tavern() {
  const city = text('Ort','Town')
  const style = local('Stil','Style','Style','Estilo')
  select([...towns.map(t=>city+' · '+t), ...genres.map(g=>style+' · '+g)], town, city+' / '+style, value=>town=value)
  const codes = Object.keys(languages)
  select(Object.values(languages), codes.indexOf(lang), text('Gesang','Vocals'), value => {
    lang = codes[value]
    programme()
    choose(song, player.hidden ? undefined : pendingTime || player.currentTime, player.paused)
  }, false)
  programme()
  choose(queue[0])
  note.textContent = local('28 Lieder aus sieben Schänken. Beim Sprachwechsel bleibt die Stelle erhalten.',
    '28 songs from seven taverns. Switch languages without losing your place.',
    '28 chansons de sept tavernes. Changez de langue sans perdre le fil.',
    '28 canciones de siete tabernas. Cambia de idioma sin perder el punto de escucha.') + ' ' +
    local('Gesang mit','Vocals with','Chant avec','Voces con') + ' CHiAKi (DiffSinger).'
}

function show(index) {
  mode = index
  stop()
  find('.record').style.setProperty('--cover','url(/home/'+pictures[mode]+'.jpg)')
  options.replaceChildren()
  tracks.replaceChildren()
  tracks.classList.toggle('compact', mode !== 1)
  if (mode === 0) {
    for (const song of overtures) track(text(song.de,song.en), song.path)
    for (const song of Object.values(landscapes)) {
      if (!overtures.includes(song)) track(text(song.de,song.en), song.path)
    }
    track(text('Drachenhort · Geräuschszene','Dragon lair · Soundscape'),'./recordings/lair.mp3')
    note.textContent = text('Vom Marktplatz bis zum Eispass. Hör dir die KI-generierten Aufnahmen für Eichenwacht an.',
      'From the market square to the ice pass. Listen to the AI-generated recordings for Eichenwacht.')
  } else if (mode === 4) {
    for (const list of Object.values(battles)) {
      for (const song of list) track(text(song.de,song.en), song.path)
    }
    note.textContent = text('Je zwei KI-generierte Stücke für das offene Land, den Norden und die Verliese.',
      'Two AI-generated tracks each for the open country, the north and the dungeons.')
  } else if (mode === 1) {
    record.classList.add('tavern')
    stage.hidden = lyric.hidden = controls.hidden = false
    tavern()
    return
  } else {
    let list
    if (mode === 2) {
      select(bossScores.map(s=>text(s.title,s.en)), bossIndex, text('Weltboss','World boss'), value=>bossIndex=value)
      const score = bossScores[bossIndex]
      list = [...stages, text('Sieg · '+score.victory,'Victory · '+score.victoryEn)]
    } else list = effects.map(e=>text(e[1],e[2]))
    list.forEach((s,i)=>button(tracks,s,()=>live(i,s)))
    note.textContent = mode === 2 ? text('Wähle einen Boss und seine Kampfphase. Neue Instrumente setzen zum nächsten Takt ein.',
      'Choose a boss and a battle phase. Instruments join on the next bar.') :
      text('Tippe dasselbe Geräusch erneut an, um eine andere Variante zu hören.',
        'Tap a sound again to hear a different take.')
  }
  title.textContent = tracks.firstChild.textContent
}
categories.forEach((name,index)=>button(modes,name,()=>show(index)))
mark(modes, modes.children[1])
show(1)
