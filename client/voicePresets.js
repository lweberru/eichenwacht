// Verified German Piper MLS speaker indices from the pinned voice model,
// paired with browser SpeechSynthesis pitch fallbacks when offline.
export const ownVoices = [
  { id: '', label: 'Automatisch (nach Figur)', speaker: null, pitch: 1.0 },
  { id: 'f1', label: 'Weiblich · Warm & klar', speaker: 28, pitch: 1.06 },
  { id: 'f2', label: 'Weiblich · Hell & lebhaft', speaker: 10, pitch: 1.14 },
  { id: 'f3', label: 'Weiblich · Sanft & ruhig', speaker: 26, pitch: 1.03 },
  { id: 'f4', label: 'Weiblich · Bestimmt', speaker: 40, pitch: 0.99 },
  { id: 'f5', label: 'Weiblich · Jung & freundlich', speaker: 12, pitch: 1.17 },
  { id: 'm1', label: 'Männlich · Warm & offen', speaker: 25, pitch: 0.93 },
  { id: 'm2', label: 'Männlich · Tief & ruhig', speaker: 7, pitch: 0.81 },
  { id: 'm3', label: 'Männlich · Entschlossen', speaker: 13, pitch: 0.88 },
  { id: 'm4', label: 'Männlich · Jung & flink', speaker: 32, pitch: 0.97 },
  { id: 'm5', label: 'Männlich · Weise & gesetzt', speaker: 21, pitch: 0.86 },
]
export const ownVoiceById = Object.fromEntries(ownVoices.map((v) => [v.id, v]))

export const voiceSamples = new Map([
  ['Die Glocken von Lichtfurt rufen uns heim.', 'The bells of Lichtfurt are calling us home.'],
  ['Willkommen in Lichtfurt.', 'Welcome to Lichtfurt.'],
])
