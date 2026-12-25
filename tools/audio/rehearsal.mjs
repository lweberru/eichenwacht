// Build the private, offline lyric sheet with a vocal import for rehearsal.
import { readFile,writeFile } from 'node:fs/promises'
import { lantern,seconds } from './score.mjs'
const [stage,backing,out] = process.argv.slice(2)
const song = lantern()
const cues = Array.from({length:16},()=>[])
for(const e of song.events.filter(n=>n.text))
  cues[Math.floor((e.start-24)/12)].push([seconds(song,e.start),seconds(song,e.start+e.length),e.text])
const lyrics = ['Erste Strophe','Refrain','Zweite Strophe'].map((title,i)=>{
  const lines = cues.slice(i*4,i*4+4).map(line=>line.map(c=>c[2]).join(' ').replaceAll('- ',''))
  return '<aside><h2>'+title+'</h2><p>'+lines.join('<br>')+'</p></aside>'
}).join('')
const template=await readFile(new URL('rehearsal.html',import.meta.url),'utf8')
await writeFile(out,template.replace('/*CUES*/[]',JSON.stringify(cues)).replace('<!--LYRICS-->',lyrics)
  .replace('STAGE_IMAGE',await readFile(stage,'base64')).replace('BAND_AUDIO',await readFile(backing,'base64')))
