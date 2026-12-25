// Seven original ensemble scores. Pitches are semitone offsets from the
// bass tonic, rhythms are eighth notes, including fractional subdivisions.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { bossScores } from '../../client/bossScores.js'

// Each chord symbol names a root, a fifth and a third (or suspension).
const chords = {
  i:[0,7,3], I:[0,7,4], b:[1,8,5], d:[2,9,5], m:[3,10,7],
  s:[5,12,8], S:[5,12,9], v:[7,14,10], V:[7,14,11],
  a:[-4,3,0], f:[-2,5,2], q:[0,7,5], h:[-5,2,-1],
}

// The finale phrases answer the quieter approach calls. Different periods
// keep the melody moving against the repeating accompaniment.
const books = {
  dragon: {
    tonic:36, harmony:'iiab iVbi mmfs aiVb iiis affV ssma biVi',
    calls:[[7,12,13,12],[12,7,4],[12,15,12],[8,7,5,1]],
    melody:[[12,15,19,24],[19,20,19,15],[15,12,7],[13,17,20,19],
      [19,15,12,7],[11,14,19],[20,17,13,8],[7,12,15,19]],
    rhythm:[[0,2,3,5],[0,1,3,4]], hits:[0,2.5,3,5], lead:'horn', solo:'horn',
    end:[12,15,19,24,23,19,17,16,14,12],
  },
  golem: {
    tonic:38, harmony:'iqbi aifs iqbV iimm asVi',
    calls:[[12,7],[1,8,1],[3,7,12],[14,13,7]],
    melody:[[12,7,12],[14,17,12,7],[13,8,13],[15,12,7],
      [12,15,20,19],[15,14,12],[10,14,17],[17,15,8,5]],
    rhythm:[[0,2,4,7],[0,3,4,6]], hits:[0,3,4,6.5], lead:'horn', solo:'cello',
    end:[7,12,16,19,12],
  },
  troll: {
    tonic:35, harmony:'iifasV iffmsV aasiVi',
    calls:[[7,3,0],[10,5,2],[8,3,5],[7,11,7]],
    melody:[[7,12,15,12,7],[7,10,12,15],[14,17,14,10],
      [12,8,3,8,12],[17,12,8,5],[7,11,14,19,14]],
    rhythm:[[0,2,4,6,8],[0,1,4,6,9]], hits:[0,2,4,6,7.5,9], lead:'cello', solo:'horn',
    end:[7,10,14,16,12],
  },
  wyrm: {
    tonic:37, harmony:'ibiv sasV mmvb iabV isiV aVbi',
    calls:[[19,20,15],[13,8],[12,7,3],[11,14,7]],
    melody:[[19,20,19,15],[17,13,8],[15,12,7,3],[10,14,19],
      [20,17,12,8],[15,12,8],[12,17,20],[19,14,11,7]],
    rhythm:[[0,1.5,2,4],[0,2,3,5]], hits:[0,1.5,3.5,5], lead:'fiddle', solo:'flute',
    end:[19,20,19,16,14,12],
  },
  orcChief: {
    tonic:34, harmony:'iifi msfV sias fmiV ibfi asVi',
    calls:[[0,7,10],[5,10,5],[7,3,0],[11,7]],
    melody:[[12,12,7,10],[12,15,19],[17,14,10,5],[7,12,15],
      [15,19,22,19],[17,12,8],[10,14,17,14],[11,14,7]],
    rhythm:[[0,2,4,5.5],[0,1,2,4]], hits:[0,1.5,2,4,5,6], lead:'horn', solo:'horn',
    end:[12,7,10,15,16,14,12],
  },
  drake: {
    tonic:40, harmony:'ifSi mfdv iSmf dSiV mmSS fiSv ifdS mSVI',
    calls:[[19,14,12],[22,17,14],[21,17,12],[14,19]],
    melody:[[19,24,26,27],[26,22,17],[21,24,21,17],[19,15,12],
      [15,19,22,27],[26,22,17],[17,14,9,14],[10,14,19]],
    rhythm:[[0,2,3,4],[0,1,2,4]], hits:[0,2,4,5.5], lead:'strings', solo:'fiddle',
    end:[19,24,26,28,21,19,14,12],
  },
  bear: {
    tonic:33, harmony:'iiSm fSiV mfSi dSvI',
    calls:[[0,3,7],[7,12,10],[9,5,0],[3,7,10,7]],
    melody:[[12,15,19,15],[12,10,7],[9,12,17,21],[19,15,10],
      [10,14,17,14],[12,9,5],[7,12,15,19],[14,11,7]],
    rhythm:[[0,3,4,6],[0,2,5,6]], hits:[0,3,4,5.5,7], lead:'horn', solo:'cello',
    end:[12,15,21,19,12],
  },
}

const register = {bass:28, timp:40, cello:36, spic:36, horn:43, strings:55,
  flute:60, fiddle:60, harp:45, pizz:48, bell:76}
function pitch(voice, key) {
  const low = register[voice]
  while (key < low) key += 12
  while (key > low + (voice === 'bass' ? 11 : 25)) key -= 12
  return key
}

export function compose(score) {
  const {type,bpm,meter:M,bars,ending} = score
  const book = books[type]
  const harmony = book.harmony.replaceAll(' ','')
  if (harmony.length !== bars || book.end.length !== ending) throw Error(type)
  const parts = ['grove','pulse','drums','crown','return'].map(name =>
    ({name,bpm,meter:M,bars:name === 'return' ? ending : bars,events:[]}))
  for (let b=0;b<bars;b++) {
    const turn = (b+1)%book.melody.length === 0
    const [root,fifth,third] = chords[harmony[b]]
    const mid = b>=bars/3 && b<bars*2/3
    function n(layer, voice, offset, at, length, velocity) {
      const midi = register[voice] ? pitch(voice, book.tonic+offset) : 60
      parts[layer].events.push({voice,midi,start:b*M+at,length:Math.min(length,M-at),velocity})
    }
    function phrase(layer, voice, notes, beats, lift, power) {
      notes.forEach((v,i)=>{
        const at = beats[i], len = (beats[i+1] ?? M)-at
        n(layer,voice,v+lift,at,len*.95,power+(i ? 0 : 11))
      })
    }
    // Approach. The high winds, forge bells and low brass are landmarks
    // audible before the first blow. Leave room for the environment.
    n(0,'bass',root,0,M-.07,63)
    n(0,'cello',fifth,0,M-.12,42)
    if (b%2===0 || turn) {
      const line = book.calls[Math.floor(b/2)%book.calls.length]
      phrase(0,book.solo,line,line.map((_,i)=>M*i/line.length),12,47)
    }
    if (b%4===0) n(0,type==='drake'?'bell':'gong',root+48,0,M,33)
    if (b%2) n(0,'strings',third+24,0,M-.12,32)

    // The active accompaniment and drum accents are specific to each fight.
    const r=root, f=fifth, t=third
    const pulse = (voice, notes, step=1, power=70) => notes.forEach((note,i)=>{
      if (note==null) return
      const accent=book.hits.includes(i*step)
      n(1,voice,note,i*step,step*.86,power+(accent?19:-(i%3)*7))
    })
    switch (type) {
      case 'dragon':
        pulse('spic',mid?[r,t,f,t,f,r+12]:[r,f,r+12,r,t,f],1,81)
        pulse('pizz',[r+12,null,f+12,t+12,null,f+12])
        n(1,'horn',f,0,2.7,62)
        if (b%2) n(0,'horn',r+12,3,2.9,51)
        break
      case 'golem':
        for (const i of [0,4]) {
          n(0,'bell',i?f+36:r+48,i,3.4,39)
          n(1,'spic',r,i,1.2,110)
          n(1,'spic',f,i+.5,.8,83)
          n(1,'pizz',r+12,i+2.5,1.25,79)
          n(2,'gong',0,i,4,72)
        }
        n(1,'horn',t+12,mid?1:3,3.8,56)
        break
      case 'troll':
        pulse('spic',[r,null,f,r,r+12,null,r,f,t,f],1,87)
        n(1,'horn',f,0,3.7,68)
        n(1,'horn',r+12,6,3.7,75)
        n(2,'snare',0,6,1,87)
        break
      case 'wyrm':
        for(const [i,note] of [r+24,t+24,f+24].entries()) n(0,'harp',note,i*1.5,2.8,46)
        pulse('pizz',[r+12,f,t+12,f,r+12,f],1,86)
        pulse('spic',[r,null,null,f,null,t],1,85)
        if (b%2) n(1,'fiddle',f+24,2,3.9,66)
        break
      case 'orcChief':
        pulse('spic',[r,f,r,t,r,f,r+12],1,88)
        for(const i of [0,2,4]) {
          n(1,'horn',i===4?f:r,i,1.45,69)
          n(2,'snare',0,i+.5,.75,83)
        }
        n(2,'frame',0,6.5,.45,79)
        break
      case 'drake':
        pulse('harp',[r+12,f+12,t+12,r+24,t+12,f+12],1,80)
        pulse('spic',[r,null,f,t,r+12,f],1,77)
        n(0,'bell',t+48,4,1.9,45)
        n(1,'flute',f+24,mid?2:0,3.7,54)
        n(2,'tamb',0,2,1.5,62)
        break
      case 'bear':
        pulse('spic',[r,null,f,r+12,r,null,t,f],1,91)
        n(1,'fiddle',t+24,1,2.6,64)
        n(1,'fiddle',f+24,4,3.8,61)
        n(0,'horn',r+12,0,4.7,45)
        break
    }
    if (b%2===0) n(1,'strings',t+24,0,M*.74,46)
    for (const [j,at] of book.hits.entries()) {
      n(2,'timp',j%2?f:r,at,1.55,j===0?112:76)
      if (j%2===0) n(2,'kick',0,at,2,j?74:109)
      if (j || mid) n(2,'frame',0,at,.8,mid?82:65)
    }
    if (b%book.melody.length===0) n(2,'cymbal',0,0,M,53)
    if (turn || b===bars-1) for(let j=0;j<6;j++) n(2,'snare',0,M-3+j*.5,.48,42+j*9)

    const line=book.melody[b%book.melody.length]
    const beats=line.length===3 ? [0,Math.floor(M/3),Math.floor(M*.67)] : book.rhythm[b%2]
    phrase(3,book.lead,line,beats,book.lead==='fiddle'?12:0,92)
    phrase(3,book.lead==='horn'?'strings':'horn',line,beats,book.lead==='horn'?12:0,mid?55:76)
    if (b>=bars*2/3 || turn) phrase(3,'flute',line,beats,12,59)
    n(3,'strings',t+24,0,M-.2,49)
    n(3,'cello',r+12,0,M*.68,72)
    if (b%4===0) n(3,'cymbal',0,0,M,33)
  }
  // Victory opens with the boss's own call, now answered in major.
  for (let b=0;b<ending;b++) {
    const last=b===ending-1
    const lead=book.end[b]
    function note(voice,key,at,len,v) {
      parts[4].events.push({voice,midi:register[voice]?pitch(voice,book.tonic+key):60,
        start:b*M+at,length:len,velocity:v})
    }
    const root=last?0:b===ending-2?7:[0,0,5,7][b%4]
    note('bass',root,0,M-.1,79)
    note('horn',lead,0,last?M*.68:M*.89,96)
    note('strings',lead+12,0,M*.85,76)
    note('cello',root+7,0,M*.8,67)
    note('bell',lead+36,0,M*.6,50)
    if (last || !b) note('cymbal',0,0,M,52)
    note('timp',root,0,2,88)
    if (last) note('strings',28,0,M*.74,53)
    else for (const [j,k] of [root,root+7,root+12].entries())
      note('harp',k+12,j*M/3,M/3,77)
  }
  return parts
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  for (const score of bossScores.filter(s=>s.type!=='treant')) {
    const dir=join(process.argv[2],score.type)
    mkdirSync(dir,{recursive:true})
    for (const part of compose(score)) writeFileSync(join(dir,part.name+'.json'),JSON.stringify(part))
  }
}
