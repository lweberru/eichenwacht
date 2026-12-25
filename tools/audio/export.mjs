import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { oath, lantern, lanternRefrain, seconds } from './score.mjs'

const out = process.argv[2]
if (!out) throw Error('Ausgabeordner fehlt')
await mkdir(out, { recursive:true })
// General MIDI audition patches, independent of the actual studio instruments.
// The vocal melody is a guide track. Mute it when recording the singer.
const patches = { horn:60, cello:42, strings:48, harp:46, fiddle:40, flute:73,
  spic:45, bell:9, timp:47, vocal:53 }
const drums = { frame:64, tamb:54, cymbal:49 }
const be = (n, size=4) => Array.from({length:size}, (_,i)=>n >>> (8*(size-1-i)) & 255)
function variable(n) {
  const b = [n & 127]
  while ((n >>>= 7)) b.unshift(128 | (n & 127))
  return b
}
const meta = (type, text) => {
  const bytes = Buffer.from(text)
  return [255,type,...variable(bytes.length),...bytes]
}
function midi({ name, bpm, meter, events, bars }) {
  const tracks = []
  function add(track) {
    let last = 0
    const bytes = track.sort(([a],[b])=>a-b).flatMap(([beat,...msg])=>{
      const tick = Math.round(beat*240)
      const delta = variable(tick-last)
      last=tick
      return [...delta,...msg]
    })
    bytes.push(...variable(bars*meter*240-last),255,47,0)
    tracks.push(...Buffer.from('MTrk'),...be(bytes.length),...bytes)
  }
  add([[0,...meta(3,name)], [0,255,81,3,...be(Math.round(60000000/bpm),3)],
    [0,255,88,4,...(meter===6 ? [6,3,36,8] : [4,2,24,8])]])
  const voices = [...new Set(events.map(e=>e.voice))]
  let next=0
  for (const voice of voices) {
    const channel = drums[voice] ? 9 : next++
    const track = [[0,...meta(3,voice)]]
    if (channel !== 9) track.push([0,192+channel,patches[voice]])
    for (const e of events.filter(e=>e.voice===voice)) {
      if(e.text) track.push([e.start,...meta(5,e.text)])
      const key = drums[voice] ?? e.midi
      track.push([e.start,144+channel,key,e.velocity],[e.start+e.length,128+channel,key,0])
    }
    add(track)
  }
  return Buffer.from([...Buffer.from('MThd'), ...be(6),0,1,...be(voices.length+1,2),1,224,...tracks])
}
for(const [id,song] of Object.entries({eid:oath(), sieg:oath(true), krug:lantern(), refrain:lanternRefrain()})) {
  const save = (suffix,data)=>writeFile(join(out,id+suffix),data)
  await save('.mid',midi(song))
  await save('.json',JSON.stringify(song))
  if (song.events.some(e => e.text)) {
    await save('-gesang.mid',midi({...song,events:song.events.filter(e=>e.text)}))
    const lines = song.events.filter(e=>e.text).map(e=>[
      seconds(song,e.start).toFixed(4),seconds(song,e.start+e.length).toFixed(4),e.midi,e.text])
    await save('.tsv',['Start_s\tEnde_s\tMIDI\tSilbe',...lines.map(row=>row.join('\t'))].join('\n')+'\n')
  }
}

// A singer can print this part or mark breaths in a notation program.
// The short note-off gaps in the performance are not notated as extra rests.
function singerPart(song) {
  const part = ['<?xml version="1.0" encoding="UTF-8"?>',
    '<score-partwise version="4.0"><work><work-title>'+song.name+'</work-title></work>',
    '<part-list><score-part id="P1"><part-name>Gesang</part-name></score-part></part-list><part id="P1">']
  let continuing = false
  for (let b=0;b<song.bars;b++) {
    part.push('<measure number="'+(b+1)+'">')
    if (!b) part.push('<attributes><divisions>2</divisions><key><fifths>0</fifths><mode>dorian</mode></key>'+
      '<time><beats>6</beats><beat-type>8</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>',
      '<direction><direction-type><metronome><beat-unit>quarter</beat-unit><beat-unit-dot/><per-minute>72</per-minute>'+
      '</metronome></direction-type><sound tempo="'+song.bpm+'"/></direction>')
    const section = {0:'Vorspiel',4:'Strophe 1',12:'Refrain',20:'Strophe 2',28:'Refrain'}[b]
    if (section) part.push('<direction><direction-type><words>'+section+'</words></direction-type></direction>')
    let beat = 0
    for (const e of song.events.filter(e=>e.text && Math.floor(e.start/6)===b)) {
      const length = Math.round(e.length)
      if (e.start%6 !== beat) throw Error('Einsatz prüfen')
      const pitch = 'C D EF G A B'[e.midi%12]
      if (pitch === ' ') throw Error('Vorzeichen ergänzen')
      const split = e.text.endsWith('-')
      const syllabic = continuing ? split ? 'middle' : 'end' : split ? 'begin' : 'single'
      continuing = split
      part.push('<note><pitch><step>'+pitch+'</step><octave>'+(Math.floor(e.midi/12)-1)+'</octave></pitch>',
        '<duration>'+length+'</duration><type>'+({1:'eighth',2:'quarter',4:'half'})[length]+'</type>',
        '<lyric><syllabic>'+syllabic+'</syllabic><text>'+e.text.replace(/-$/,'')+'</text></lyric></note>')
      beat += length
    }
    if (beat<6) part.push('<note><rest'+(beat ? '' : ' measure="yes"')+'/><duration>'+(6-beat)+'</duration></note>')
    part.push('</measure>')
  }
  return [...part,'</part></score-partwise>'].join('\n')
}
await writeFile(join(out,'krug.musicxml'), singerPart(lantern()))
