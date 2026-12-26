import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../client/vendor/three.module.min.js'
import { avatarDyes, avatarProfile, bodyMask, cloakBraid, portraitMask } from '../client/avatarColors.js'
import { resolveHeroKey } from '../client/realisticHero.js'
import { colors } from '../client/world.js'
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

test('The trim stays on the garment in all 24 bind poses and armour has a separate shader', () => {
  for (const [race, waist] of [0.55, 0.54, 0.446, 0.503].entries()) {
    for (const gender of [0, 1]) {
      const programs = []
      for (const weapon of ['archery', 'magic', 'blade']) {
        const kit = { look: { gender, race }, armorTier: weapon === 'blade' ? 0 : undefined }
        const key = resolveHeroKey('', kit, weapon)
        const profile = avatarProfile(key)
        const body = new T.Mesh(new T.PlaneGeometry(), new T.MeshStandardMaterial({ map: new T.Texture() }))
        avatarDyes(body, null, key)
        const shader = { uniforms: {}, vertexShader: '#include <uv_vertex>', fragmentShader: '#include <map_fragment>' }
        body.material.onBeforeCompile(shader)
        const cut = shader.uniforms.cut.value
        assert.equal(cut.x, waist, key)
        assert.ok(bodyMask(profile, 0.04, waist - cut.w, 0.05)[3] > 0.85, key)
        assert.equal(bodyMask(profile, 0.04, 0.925, 0.05)[3], 0, key)
        assert.equal(bodyMask(profile, 0.04, 0.16, 0.05)[3], 0, key)
        assert.equal(shader.fragmentShader.includes('#define EW_PLATE'), profile.knight)
        programs.push(body.material.customProgramCacheKey())
      }
      assert.equal(programs[0], programs[1])
      assert.notEqual(programs[1], programs[2])
    }
  }
})

test('All five preview accents reach the cloak without changing its base colour or another player', () => {
  const material = new T.MeshStandardMaterial({ color: 0x4c6044, map: new T.Texture() })
  const accent = { value: new T.Vector4() }
  const setDyes = avatarDyes(null, null, 'elf-knight-f', accent)
  const shader = { uniforms: {}, vertexShader: '#include <begin_vertex>', fragmentShader: '#include <map_fragment>' }
  cloakBraid(material, accent)
  material.onBeforeCompile(shader)
  const applied = shader.uniforms.accentDye.value
  const other = { value: new T.Vector4() }
  avatarDyes(null, null, 'elf-knight-f', other)(3, 5, 7, 0)
  const before = other.value.clone()
  for (const [i, color] of colors.entries()) {
    setDyes(3, 5, 7, i)
    const rgb = applied.toArray().slice(0, 3).map(c => Math.round(c * 255))
    assert.deepEqual(rgb, color.slice(1).match(/../g).map(c => parseInt(c, 16)))
    assert.ok(applied.w >= 0.9)
    assert.equal(material.color.getHex(), 0x4c6044)
    assert.deepEqual(other.value, before)
  }
  setDyes()
  assert.equal(applied.w, 0)
})

test('Only mounted cloaks bend over the saddle and each rider controls their own fold', () => {
  const versions = [undefined, { value: 0.3 }, { value: 1 }].map(saddle => {
    const material = new T.MeshStandardMaterial()
    const shader = {
      uniforms: {},
      vertexShader: '#include <beginnormal_vertex>\n#include <begin_vertex>',
      fragmentShader: '#include <map_fragment>',
    }
    cloakBraid(material, { value: new T.Vector4() }, saddle)
    material.onBeforeCompile(shader)
    assert.equal(shader.uniforms.saddle, saddle)
    assert.equal(shader.vertexShader.includes('transformed.z -='), !!saddle)
    return material.customProgramCacheKey()
  })
  assert.notEqual(versions[0], versions[1])
  assert.equal(versions[1], versions[2])
})
