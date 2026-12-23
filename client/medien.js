// Keep narration from overlapping when visitors compare clips.
const films = document.querySelectorAll('video')
for (const film of films) {
  film.addEventListener('play', () => {
    for (const other of films) if (film !== other && !other.paused) other.pause()
  })
}
