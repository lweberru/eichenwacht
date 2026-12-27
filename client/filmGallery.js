const en = document.documentElement.lang === 'en'
const label = (de, english) => en ? english : de
const films = [
  ['weltspiel', 'Lichtfurt entdecken', 'Exploring Lichtfurt', 'DE'],
  ['merlespiel', 'Kommt Merle mit?', 'Will Merle join?', 'DE'],
  ['frostspiel', 'Vier gegen den Frosttroll', 'Four against the frost troll', 'DE'],
  ['einstieg', 'Kurzfilm · Willkommen', 'Short · Welcome', 'DE'],
  ['merle', 'Kurzfilm · Regionsruf', 'Short · Regional chat', 'DE'],
  ['frost', 'Kurzfilm · Frosttroll', 'Short · Frost troll', 'DE'],
  ['streifzug', 'Streifzug durchs Reich', 'Across the realm', 'EN'],
  ['krug', 'The Seventh Mug', 'The Seventh Mug', 'EN'],
].map(([key, de, english, lang]) => ({
  title: label(de, english) + ' · ' + lang,
  src: '/filme/' + key + '.mp4', poster: '/filme/' + key + '.jpg',
}))

const library = document.querySelector('#film-list')
if (library) {
  for (const film of films) {
    const link = document.createElement('a')
    link.href = film.src
    link.textContent = film.title
    library.append(link)
  }
}

const video = document.querySelector('#preview-video')
if (video) {
  films.unshift({ title: label('Die Spielwelt in 27 Sekunden', 'The world in 27 seconds'), poster: video.poster, src: video.querySelector('source').src })
  for (const [key, de, english] of [
    ['01-Trailer', 'Offizieller Trailer', 'Official trailer'],
    ['02-Aldren', 'Eine Frage an Aldren', 'A question for Aldren'],
    ['03-Feuerkugel', 'Feuerkugel', 'Fireball'],
    ['04-Team', 'Im Team', 'Teamwork'],
    ['05-Chat', 'Sprachen im Chat', 'Chat languages'],
    ['06-Browser', 'Im Browser spielen', 'Playing in your browser'],
  ]) {
    const path = '/presse/Eichenwacht-' + key + (en ? '-EN' : '-DE')
    films.push({ title: label(de, english), src: path + '.mp4', poster: path + '.jpg' })
  }

  const controls = document.querySelector('#film-controls')
  const select = controls.querySelector('select')
  const toggle = controls.querySelector('#rotate')
  films.forEach(({ title }, i) => select.add(new Option((i + 1) + ' · ' + title, i)))
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let rotating = !motion.matches
  let visible = false
  let timer
  function schedule() {
    clearTimeout(timer)
    toggle.textContent = rotating ? label('Wechsel stoppen', 'Stop rotation') : label('Bilder wechseln', 'Rotate previews')
    toggle.disabled = !video.paused
    if (rotating && visible && !document.hidden && video.paused) timer = setTimeout(() => change(1), 9000)
  }
  function stop() {
    rotating = false
    schedule()
  }
  function change(delta) {
    const i = (select.selectedIndex + delta + films.length) % films.length
    select.selectedIndex = i
    const film = films[i]
    video.poster = film.poster
    video.setAttribute('aria-label', film.title)
    video.src = film.src
    schedule()
  }
  for (const el of [video, select]) {
    el.addEventListener('focus', stop)
    el.addEventListener('pointerdown', stop)
  }
  video.addEventListener('play', stop)
  video.addEventListener('pause', schedule)
  select.onchange = () => { stop(); change(0) }
  for (const button of controls.querySelectorAll('[data-step]')) {
    button.onclick = () => { stop(); change(Number(button.dataset.step)) }
  }
  toggle.onclick = () => { rotating = !rotating; schedule() }
  motion.addEventListener('change', stop)
  document.addEventListener('visibilitychange', schedule)
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= 0.4
    schedule()
  }, { threshold: 0.4 }).observe(video)
  controls.hidden = false
  schedule()
}
