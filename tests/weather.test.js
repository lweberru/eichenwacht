import test from 'node:test'
import assert from 'node:assert/strict'
import { forecast, winter, localWeather, precipitationRates, weatherMinutes } from '../client/climate.js'
import { piers, towns } from '../client/land.js'
import { villages } from '../client/provinces.js'
import { precipitation } from '../client/precipitation.js'
import { Scene } from '../client/vendor/three.module.min.js'

test('Wetteranteil und Dauer sind unabhängig, die bisherige Abfolge bleibt der Standard', () => {
  const cycle = (minutes, rate) => Array.from({ length: 20 }, (_, i) => {
    const rules = { precipitation: rate, weatherInterval: minutes }
    const start = i * (minutes ?? 2) * 60000
    const sky = forecast(start, rules)
    assert.equal(forecast(start + (minutes ?? 2) * 60000 - 1, rules), sky)
    assert.equal(forecast(start + (minutes ?? 2) * 1200000, rules), sky)
    return sky
  })
  assert.equal(cycle().join(' '),
    'sun sun wind rain sun sun sun wind storm rain sun sun sun sun wind rain sun sun sun sun')
  for (const minutes of weatherMinutes)
    for (const rate of precipitationRates)
      assert.equal(cycle(minutes, rate).filter(s => s === 'rain' || s === 'storm').length * 5, rate)
})

test('Schneefall und Schneesturm gelten auch am Hafen der Eisbucht', () => {
  for (const p of [towns[1], villages[1], piers[1], piers[3]]) {
    assert.ok(winter(p.x,p.z))
    assert.equal(localWeather(p, 'rain', {}), 'Schneefall')
    assert.equal(localWeather(p, 'storm', {}), 'Schneesturm')
  }
  for (const p of [towns[0], towns[2], towns[3], towns[4], villages[0], piers[0], piers[2]]) {
    assert.equal(winter(p.x,p.z), false)
    assert.equal(localWeather(p, 'rain', { rain: 'Regen' }), 'Regen')
  }
})

test('Ein wiederverwendeter 3D-Niederschlag mit Tiefentest und reduziertem Aufwand auf niedrig', () => {
  const scene = new Scene()
  const render = precipitation(scene)
  render(towns[0], 'sun', true, 0, 0, 0, false)
  assert.equal(scene.children.length, 0)
  render(towns[0], 'rain', true, 0, 1, 0, false)
  const [mesh] = scene.children
  assert.ok(mesh.material.depthTest && !mesh.material.depthWrite)
  const { geometry, material } = mesh
  assert.equal(material.uniforms.snow.value, 0)
  const full = geometry.instanceCount
  render(towns[1], 'rain', true, 4, 2, 0, true)
  assert.equal(material.uniforms.snow.value, 1)
  assert.ok(geometry.instanceCount > 0 && geometry.instanceCount < full)
  render(towns[1], 'storm', true, 4, 3, 0, false)
  assert.equal(material.uniforms.storm.value, 1)
  assert.ok(geometry.instanceCount <= geometry.attributes.drop.count)
  assert.equal(scene.children.length, 1)
  assert.equal(scene.children[0].geometry, geometry)
  render(towns[1], 'storm', false, 4, 4, 0, false)
  assert.equal(mesh.visible, false)
  render(towns[0], 'wind', true, 0, 5, 0, false)
  assert.equal(mesh.visible, false)
})
