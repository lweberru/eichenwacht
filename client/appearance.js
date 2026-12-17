export const options = {
  gender: ['Männlich', 'Weiblich', 'Divers'],
  race: ['Mensch', 'Waldelf', 'Bergzwerg', 'Flussork'],
  skin: ['Sand', 'Kupfer', 'Umbra', 'Elfenbein', 'Salbei', 'Schiefer'],
  hair: ['Kastanie', 'Schwarz', 'Gold', 'Silber', 'Rot', 'Indigo'],
  cut: ['Kurz', 'Zopf', 'Mähne', 'Bart'],
}
export const fields = {
  gender: 'Geschlecht',
  race: 'Volk',
  skin: 'Hautton',
  hair: 'Haarfarbe',
  cut: 'Frisur',
}
export const skins = [0xd88950, 0xb46034, 0x6a3728, 0xffd5a5, 0x8cad64, 0x799498]
export const hairs = [0x522611, 0x261d22, 0xeab551, 0xe4e1d3, 0xba451e, 0x553377]
export const outfits = [
  { name: 'Leinenhemd', price: 0, cloth: 0xbaa582 },
  { name: 'Wanderwams', price: 25, cloth: 0x724223 },
  { name: 'Waldläufermantel', price: 90, cloth: 0x285846 },
  { name: 'Seidenrobe', price: 165, cloth: 0x3e347d },
  { name: 'Seegewand', price: 110, cloth: 0x15426a },
  { name: 'Festkleid', price: 210, cloth: 0x992d54 },
  { name: 'Goldbrokat', price: 320, cloth: 0x721821 },
  { name: 'Kronenornat', cloth: 0x441457 },
]
export const boutiques = [
  { title: 'Nadel & Faden', x: 10, z: 5, stock: [1, 2, 3] },
  { title: 'Zur Seidengilde', x: 234, z: 76, stock: [1, 3, 4] },
  { title: 'Goldene Spule', x: -129, z: 201, stock: [2, 5, 6] },
]
export function appearance(values = {}) {
  return Object.fromEntries(
    Object.entries(options).map(([field, list]) => [
      field,
      Number.isInteger(values?.[field]) && list[values[field]] ? values[field] : 0,
    ]),
  )
}
export function dress(p, values, color) {
  p.look = appearance(values)
  if (Number.isInteger(color) && color >= 0 && color < 5) p.color = color
}
