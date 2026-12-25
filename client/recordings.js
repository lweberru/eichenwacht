export const overtures = [
  { path:'./recordings/oath.mp3', de:'Der Eid unter der Eiche', en:'The Oath Beneath the Oak' },
  { path:'./recordings/market.mp3', de:'Lichtfurt', en:'Lichtfurt' },
  { path:'./recordings/king.mp3', de:'Der Wurzelkönig', en:'The Root King' },
]

// These are streams, never decoded into the effect or instrument banks.
export const landscapes = {
  market: overtures[1],
  crown: { path:'./recordings/crown.mp3', de:'Die Tore von Goldhain', en:'The Gates of Goldhain' },
  wood: { path:'./recordings/wood.mp3', de:'Unter den alten Eichen', en:'Under the Ancient Oaks' },
  coast: { path:'./recordings/coast.mp3', de:'Segel vor Dornhafen', en:'Sails off Dornhafen' },
  frost: { path:'./recordings/frost.mp3', de:'Die Wacht am Eispass', en:'Watch at the Ice Pass' },
  mist: { path:'./recordings/mist.mp3', de:'Lichter im Moor', en:'Lights on the Moor' },
}

// Same keys as the three combat programmes in music.js. Stream only the
// current recording. The local arrangements remain available offline.
export const battles = {
  fight: [
    { path:'./recordings/thorn.mp3', de:'Die Dornengarde', en:'The Thorn Guard' },
    { path:'./recordings/ford.mp3', de:'Überfall an der Furt', en:'Ambush at the Ford' },
  ],
  frostFight: [
    { path:'./recordings/ice.mp3', de:'Frostspeere', en:'Frost Spears' },
    { path:'./recordings/wolf.mp3', de:'Wolfsbanner', en:'Wolf Banner' },
  ],
  deepFight: [
    { path:'./recordings/vault.mp3', de:'Die Gruftwache', en:'The Crypt Guard' },
    { path:'./recordings/ember.mp3', de:'Aschenschwur', en:'Ashen Oath' },
  ],
}
