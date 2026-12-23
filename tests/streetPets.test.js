import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../client/vendor/three.module.min.js'
import { streetPet } from '../client/streetPets.js'

test('Straßentiere teilen ihre Fellgeometrie, bewegen Kopf, Ohren und Schwanz aber unabhängig', () => {
  for (const kind of ['cat', 'dog']) {
    const coats = new Set()
    for (let i = 0; i < 4; i++) {
      const pet = streetPet(kind, i), other = streetPet(kind, i)
      assert.equal(pet.geometry, other.geometry)
      assert.equal(pet.material, other.material)
      assert.notEqual(pet.skeleton, other.skeleton)
      assert.ok(pet.isSkinnedMesh && pet.castShadow && pet.receiveShadow)
      assert.ok(pet.geometry.index.count / 3 < 4000)
      coats.add(pet.geometry)
      pet.animate(0.94, 0, 0)
      for (const name of ['head', 'earL', 'tail', 'tailTip']) {
        assert.notDeepEqual(pet.getObjectByName(name).rotation, other.getObjectByName(name).rotation)
      }
    }
    assert.equal(coats.size, 4)
  }
})

test('Pfoten bleiben während der Standphase ortsfest und heben zum nächsten Schritt ab', () => {
  for (const kind of ['cat', 'dog']) {
    const pet = streetPet(kind)
    const forward = new T.Vector3(0, 0, 1)
    pet.rotation.y = 1.17
    forward.applyQuaternion(pet.quaternion)
    const pawBones = ['FL', 'FR', 'BL', 'BR'].map(id => pet.getObjectByName('paw' + id))
    const vertex = new T.Vector3()
    // Follow the lowest sole vertex on each foot through the full skinning
    // transform, including the animal's size, turn and path through the scene.
    const { position, skinIndex } = pet.geometry.attributes
    const feet = pawBones.map(bone => {
      const index = pet.skeleton.bones.indexOf(bone)
      let sole
      for (let i = 0; i < position.count; i++) {
        if (skinIndex.getX(i) === index && position.getY(i) < 1e-6) sole = i
      }
      assert.notEqual(sole, undefined)
      return { sole, contacts: 0, airborne: 0, planted: null }
    })
    for (let step = 0; step < 200; step++) {
      const distance = step / 150
      pet.position.copy(forward).multiplyScalar(distance)
      pet.animate(step / 120, distance, 1)
      pet.updateMatrixWorld()
      for (const foot of feet) {
        pet.getVertexPosition(foot.sole, vertex).applyMatrix4(pet.matrixWorld)
        assert.ok(vertex.y >= -1e-6)
        if (vertex.y < 1e-7) {
          if (foot.planted) assert.ok(vertex.distanceTo(foot.planted) < 1e-5)
          else foot.planted = vertex.clone()
          foot.contacts++
        } else {
          foot.planted = null
          if (vertex.y > 0.03) foot.airborne++
        }
      }
    }
    for (const foot of feet) assert.ok(foot.contacts > 90 && foot.airborne > 10)
  }
})

test('Hunde und Katzen bleiben bei Übergängen zwischen Stand und Schritt innerhalb der Sichtgrenze', () => {
  for (const kind of ['cat', 'dog']) {
    const pet = streetPet(kind)
    const vertex = new T.Vector3()
    for (let i = 0; i <= 20; i++) {
      pet.animate(2 + i * 0.25, 1.4 + i * 0.073, i / 20)
      pet.updateMatrixWorld()
      for (let j = 0; j < pet.geometry.attributes.position.count; j++) {
        pet.getVertexPosition(j, vertex)
        assert.ok(vertex.y >= -1e-6 && pet.boundingSphere.containsPoint(vertex))
      }
    }
  }
})
