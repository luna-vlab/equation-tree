import * as THREE from 'three'
import symbols from '../assets/math.json' with { type: 'json' }

export function layerOf(word) {
  return word.group === 0 ? (word.trunk ? 'trunk' : 'foliage')
    : ['foliage', 'star', 'garland', 'ornaments'][word.group]
}

// Fixed individual tilt of the compact text at the base of the tree.
export function baseSeed({ mid }) {
  const hash = Math.sin(mid.x * 253 + mid.y * 79 + mid.z * 173) * 43758.545
  return hash - Math.floor(hash)
}

export function treeBuffers(words) {
  const model = new THREE.InstancedBufferGeometry()
  const plane = new THREE.PlaneGeometry(1, 1, 6, 1)
  model.index = plane.index
  model.setAttribute('position', plane.attributes.position)
  model.setAttribute('uv', plane.attributes.uv)
  const sizes = { surface: 3, base: 3, center: 3, axis: 3, ink: 3, box: 4, shape: 3 }
  const storage = {}
  for (const [name, size] of Object.entries(sizes)) {
    storage[name] = new Float32Array(words.length * size)
    model.setAttribute(name, new THREE.InstancedBufferAttribute(storage[name], size))
  }
  words.forEach((word, i) => {
    const { mid, dir, id, length, group, color } = word
    storage.base.set([word.packed ? 1 : 0, word.packed ? baseSeed(word) : 0, word.trunk ? 1 : 0], i * 3)
    word.surface?.toArray(storage.surface, i * 3)
    mid.toArray(storage.center, i * 3)
    dir.toArray(storage.axis, i * 3)
    storage.ink.set(color, i * 3)
    storage.box.set(symbols[id].rect, i * 4)
    storage.shape.set([length, length / symbols[id].aspect, group], i * 3)
  })
  model.instanceCount = words.length
  return model
}
