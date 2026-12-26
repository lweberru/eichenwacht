import { avatarFit } from '../client/avatarFit.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from '../client/vendor/three.module.min.js'
import { GLTFLoader } from '../client/vendor/GLTFLoader.js'
import { attachRegalia, drawInscription } from '../client/avatarRegalia.js'
import { gear } from '../client/gear.js'

// Use the shipped geometry and skeletons. Node needs no WebP decoder for fitting.
const loader = new GLTFLoader().register((parser) => ({
  name: 'omit-test-textures',
  beforeRoot() {
    for (const material of parser.json.materials) delete material.pbrMetallicRoughness?.baseColorTexture
  },
}))

async function avatar(name, race) {
  const raw = readFileSync(new URL('../client/art/avatars/hero-' + name + '.glb', import.meta.url))
  const { scene: model } = await loader.parseAsync(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length), '')
  const bones = new Map()
  model.traverse((part) => {
    if (part.isBone) bones.set(part.name, part)
  })
  return (tiers, relicGlow = 0, inscription = null) => {
    const worn = {}
    const joint = (key) => bones.get(key).getWorldPosition(new T.Vector3())
    attachRegalia({
      fit: avatarFit(name), race, tiers, relicGlow, bones, joint, inscription,
      attachWorld(bone, item, x, y, z) {
        item.position.copy(joint(bone.name)).add(new T.Vector3(x, y, z))
        item.userData.joint = bone.name
        worn[item.name] = item
      },
    })
    return worn
  }
}

test('Regalia fits all 24 shipped bodies and leaves space for chest runes', async () => {
  for (const [race, prefix] of ['', 'elf-', 'dwarf-', 'orc-'].entries()) {
    for (const style of ['ranger', 'knight', 'mage']) {
      for (const female of [false, true]) {
        const name = prefix + style + (female ? '-f' : '')
        const height = female ? 2.3 : 2.4
        const wear = await avatar(name, race)
        const { helm, chain, amulet, ring, armorRune } = wear({ helm: 0, amulet: 4, ring: 1 }, 0, new T.Mesh())
        assert.equal(helm.userData.joint, 'head', name)
        assert.ok(helm.position.y > height * 0.9 && helm.position.y < height, name)
        assert.ok(helm.scale.z > height * 0.035 && helm.scale.z < height * 0.14, name)
        assert.equal(chain.userData.joint, 'spine_03', name)
        assert.equal(amulet.userData.joint, 'spine_03', name)
        assert.ok(amulet.position.y - amulet.scale.y > armorRune.position.y + 0.0475, name)
        assert.ok(amulet.position.z > 0 && armorRune.position.z > 0, name)
        assert.equal(ring.userData.joint, 'ring_01_l', name)
        assert.ok(ring.position.y / height > 0.3 && ring.position.y / height < 0.57, name)
        assert.ok(ring.position.x / height > 0.17 && ring.position.x / height < 0.32, name)
      }
    }
  }
})

test('Only worn pieces appear, with distinct designs per tier and relic, reused on re-equip', async () => {
  const wear = await avatar('knight', 0)
  assert.deepEqual(wear({}), {})
  for (const place of ['helm', 'ring', 'amulet']) {
    const designs = new Set()
    for (const item of Object.values(gear).filter((entry) => entry.place === place)) {
      const tiers = { [place]: item.tier }
      const worn = wear(tiers, item.glow)
      assert.deepEqual(Object.keys(worn).sort(), place === 'amulet' ? ['amulet', 'chain'] : [place])
      const piece = worn[place]
      assert.ok(piece.geometry.attributes.color.count > 0)
      assert.equal(piece.geometry, wear(tiers, item.glow)[place].geometry)
      designs.add(piece.geometry)
    }
    assert.ok(designs.size >= (place === 'ring' ? 6 : 5))
  }
})

test('The four rune inscriptions have distinct strokes and glow without installed fonts', () => {
  const scripts = new Set()
  for (const text of ['ᚲ ᚱ ᚲ', 'ᛁ ᛇ ᛁ', 'ᛉ ᛟ ᛉ', 'ᚨ ᛜ ᚨ']) {
    const strokes = [], points = []
    const context = {
      beginPath() {},
      moveTo(x, y) { points.push([x, y]) },
      lineTo(x, y) { points.push([x, y]) },
      stroke() { strokes.push(this.strokeStyle) },
    }
    drawInscription(context, [text, 'gold', 'white'])
    assert.deepEqual(strokes, ['gold', 'white'])
    assert.ok(points.length >= 6 && points.every(([x, y]) => x > 0 && x < 256 && y > 0 && y < 96))
    scripts.add(JSON.stringify(points))
  }
  assert.equal(scripts.size, 4)
})
