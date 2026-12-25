// The Root King. 24 bars of 4/4, D dorian. Coordinates are eighth notes.
// All four parts play the same form. A distant call, the inverted answer,
// then a rising third verse over a shorter, syncopated pedal figure.
import { oath } from './score.mjs'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

const chords = {
  d: [38,45,53], c: [36,43,52], g: [43,50,59], a: [33,40,48], f: [41,48,57],
}
const changes = 'ddcgfdca' + 'ggdfcgda' + 'dfgcdgca'
const call = [
  [50,53,52,50], [45,50,53], [55,52,48], [50,55,59,57],
  [57,60,57], [53,52,50,45], [48,55,52], [52,48,45],
  [55,59,62], [64,62,59,55], [57,53,50], [53,57,60],
  [64,60,55,52], [55,59,57], [57,53,50], [52,57,60,64],
  [65,62,57,53], [57,60,65], [67,62,59,55], [55,60,64],
  [65,64,62,57], [59,62,67], [64,60,55,52], [52,48,45],
]
const layers = ['grove', 'pulse', 'drums', 'crown'].map(name =>
  ({name, bpm:120, meter:8, bars:24, events:[]}))
for (let b=0; b<24; b++) {
  const part = Math.floor(b/8), turn = b%8 === 7
  const [r,f,t] = chords[changes[b]]
  function n(layer, voice, midi, beat, length, velocity) {
    layers[layer].events.push({voice,midi,start:b*8+beat,length,velocity})
  }
  // Leave the upper register almost empty on approach.
  n(0,'bass',r>38 ? r-12 : r,0,7.9,69)
  n(0,'cello',f,0,7.8,53)
  n(0,'strings',r+24,0,7.85,27)
  if (b%4===0) n(0,'gong',60,0,7,33)
  if (b%4===1 || turn) {
    n(0,'horn',f,0,4.8,45)
    n(0,'horn',r<40 ? r+12 : r,5,2.85,56)
  }
  if (b%2) n(0,'harp',t+12,6,2,47)

  const ostinato = [[r,f,r+12,f,r,f,t,f],[r,r+12,f,t,r+12,f,r,f],[r,f,t,f,r+12,t,f,t]][part]
  ostinato.forEach((pitch,i)=>{
    if (turn && i===7) return
    n(1,'spic',pitch,i,.83,[98,53,58,86,67,54,84,53][i])
    if (i===0 || i===3 || i===6) n(1,'pizz',pitch+12,i,.92,71)
  })
  if (b%4!==3) n(1,'strings',t+12,0,b%2 ? 3.8 : 7.7,44)
  if (b%2) n(1,'strings',f+12,4,3.8,49)
  if (turn) for (const i of [4,5,6,7]) n(1,'spic',f+12,i+.5,.42,60+i*4)

  for (const i of [[0,3,6],[0,2,5,6],[0,3,4,6]][part]) {
    n(2,'timp',i===3 || i===5 ? f : r<41 ? r+12 : r,i,1.8,i ? 78 : 116)
    if (i===0 || i===6) n(2,'kick',60,i,2,i ? 70 : 104)
  }
  for(const i of [1,3,4,5,7]) n(2,'frame',60,i,.85,i===4 ? 76 : 50)
  if(b%4===0) n(2,'cymbal',60,0,7.5,b%8 ? 35 : 55)
  if(b%4===3) for(let j=0;j<(turn ? 8 : 4);j++) n(2,'snare',60,4+j*.5,.48,34+j*7)

  const line=call[b], at=line.length===4 ? [0,3,4,6,8] : [0,2,4,8]
  line.forEach((pitch,i)=>{
    const len=at[i+1]-at[i]-.07
    n(3,'horn',pitch,at[i],len,i ? 87 : 105)
    n(3,'strings',pitch+12,at[i],len,i ? 70 : 84)
    if(part===2 || b%4===2) n(3,'flute',pitch+12,at[i],len,58)
  })
  n(3,'cello',r+12,0,5.9,68)
  if(b%2===0) n(3,'horn',f,0,5.8,58)
  if(b%8===0) n(3,'bell',r+48,0,5,33)
}
for (const layer of [...layers,{...oath(true),name:'return',bpm:120}])
  writeFileSync(join(process.argv[2],layer.name+'.json'),JSON.stringify(layer))
