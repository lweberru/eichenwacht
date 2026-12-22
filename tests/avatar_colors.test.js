import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../client/vendor/three.module.min.js'
import { avatarDyes, avatarProfile, bodyMask, portraitMask } from '../client/avatarColors.js'
import { resolveHeroKey } from '../client/realisticHero.js'
import { options } from '../client/appearance.js'

test('All 24 avatar variants have protected eyes, distinct skin and hair, and undyed metal', () => {
  const keys = new Set()
  for (const race of options.race.keys()) {
    for (const gender of [0, 1]) {
      for (const weapon of ['archery', 'magic', 'blade']) {
        const kit = { look: { gender, race }, armorTier: weapon === 'blade' ? 0 : undefined }
        const key = resolveHeroKey('', kit, weapon)
        keys.add(key)
        const profile = avatarProfile(key)
        assert.equal(profile.race, race)
        assert.equal(profile.female, !!gender)
        const eyeY = profile.hood ? 101 : gender ? [87, 86, 93, 90][race] : [94, 94, 96, 95][race]
        assert.ok(portraitMask(profile, 100, eyeY - 21)[0] > 0.96, key)
        for (const side of [-1, 1]) {
          const eye = portraitMask(profile, 100 + side * (race === 2 ? 23 : 21), eyeY)
          assert.deepEqual(eye, [0, 0, 0, 0], key)
          if (race === 3) assert.equal(portraitMask(profile, 100 + side * 23, gender ? 123 : 133)[0], 0)
        }
        if (profile.hood) {
          assert.equal(portraitMask(profile, 100, 25)[2], 1)
          assert.ok(portraitMask(profile, 100, 163)[1] > 0.4)
        } else assert.equal(portraitMask(profile, 100, 25)[1], 1)
        if (profile.knight) assert.deepEqual(bodyMask(profile, 0.03, 0.67, 0.065), [0, 0, 0, 0])
        else assert.ok(bodyMask(profile, 0.22, 0.39, 0.04)[0] > 0.99)
        assert.deepEqual(bodyMask(profile, 0.04, 0.08, 0.025), [0, 0, 0, 0])
      }
    }
  }
  assert.equal(keys.size, 24)
})

test('Model clones share the UV masks but retain independent dyes through preview changes', () => {
  const mesh = () => new T.Mesh(new T.PlaneGeometry(1, 2), new T.MeshStandardMaterial({ map: new T.Texture() }))
  const compile = (part) => {
    const shader = { uniforms: {}, vertexShader: '#include <uv_vertex>', fragmentShader: '#include <map_fragment>' }
    part.material.onBeforeCompile(shader)
    return shader.uniforms
  }
  const body = mesh(), face = mesh()
  for (const key of ['uv1', 'uv2']) face.geometry.setAttribute(key, face.geometry.getAttribute('uv'))
  const dye = avatarDyes(body, face, 'elf-mage')
  const copy = new T.Mesh(body.geometry, body.material.clone())
  const copyFace = new T.Mesh(face.geometry, face.material.clone())
  avatarDyes(copy, copyFace, 'elf-mage')(0, 0, 0, 0)
  const original = compile(face), other = compile(copyFace)
  assert.equal(original.portraitMask.value, other.portraitMask.value)
  assert.equal(original.bodyAtlas.value, body.material.map)
  assert.equal(compile(body).hairDye, original.hairDye)
  assert.equal(body.geometry.getAttribute('dyeMask').count, body.geometry.getAttribute('position').count)
  const keys = ['skinDye', 'hairDye', 'clothDye', 'accentDye']
  const before = keys.map((k) => other[k].value.clone())
  dye(4, 3, 5, 1)
  keys.forEach((key, index) => {
    assert.notDeepEqual(original[key].value, before[index])
    assert.deepEqual(other[key].value, before[index])
  })
  dye()
  for (const key of keys) assert.equal(original[key].value.w, 0)
})
