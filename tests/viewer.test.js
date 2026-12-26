import test from 'node:test'
import assert from 'node:assert/strict'
import { OrthographicCamera, Vector3 } from 'three'
import { buildTree } from '../src/geometry/buildTree.js'
import { presets, depthPresets, allLayers } from '../src/config.js'
import { treeBuffers, layerOf } from '../src/rendering/model.js'
import { newOrbit, setView, rotate, zoom, pan, framingWidth } from '../src/controls/interaction.js'
import { aimCamera } from '../src/controls/orbit.js'
import { createPasses, applyLayers } from '../src/rendering/materials.js'
import symbols from '../src/assets/math.json' with { type: 'json' }
import catalog from '../data/equations.json' with { type: 'json' }

test('catalog and texture records match', () => {
  assert.equal(catalog.length, 350)
  assert.equal(new Set(catalog.map(w => w.id)).size, 350)
  assert.deepEqual(catalog.map(w => w.id), symbols.map(w => w.id))
  for (const s of symbols) assert.ok(s.rect.every(x => x >= 0 && x <= 1))
})

const high = buildTree('High')
const accents = high.filter(w => w.group !== 0)
for (const [name, count] of Object.entries(presets)) {
  test(name + ' geometry contains all expressions and ordered instances', () => {
    const words = buildTree(name)
    assert.equal(words.length, count)
    assert.equal(new Set(words.map(w => w.id)).size, 350)
    assert.equal(words.filter(w => w.packed).length, 168)
    assert.deepEqual(words, high.slice(0, count - accents.length).concat(accents))
    const geometry = treeBuffers(words)
    assert.equal(geometry.instanceCount, count)
    for (const name of ['surface', 'base', 'center', 'axis', 'ink', 'box', 'shape'])
      assert.equal(geometry.attributes[name].count, count)
    assert.equal(words.filter(w => layerOf(w) === 'star').length, 276)
    assert.equal(words.filter(w => layerOf(w) === 'garland').length, 818)
    assert.equal(words.filter(w => layerOf(w) === 'ornaments').length, 1726)
    geometry.dispose()
  })
}
test('view controls, bounds and landscape framing', () => {
  const orbit = newOrbit()
  assert.equal(framingWidth(8.45, 540, 960), 8.45)
  assert.ok(framingWidth(8.45, 1000, 600) > 8.45)
  setView(orbit, 'Branch')
  assert.equal(orbit.width, 1.56)
  rotate(orbit, 50, 1000)
  assert.equal(orbit.pitch, 1.42)
  zoom(orbit, .0001)
  assert.equal(orbit.width, .36)
  zoom(orbit, 1000)
  assert.equal(orbit.width, 22)
  setView(orbit, 'Full')
  const camera = new OrthographicCamera(-270, 270, 480, -480, .01, 65)
  aimCamera(camera, 540, orbit)
  assert.deepEqual(camera.position, new Vector3(0, 0, 22))
  pan(orbit, 10, 10, camera, 540, 960)
  assert.ok(orbit.target.x < 0 && orbit.target.y > 0)
  setView(orbit, 'Full')
  assert.deepEqual(orbit.target, new Vector3())
})
test('three render passes have independent layer visibility and no time uniforms', () => {
  const passes = createPasses(null, true)
  assert.deepEqual(passes.map(m => [m.depthWrite, m.alphaToCoverage, m.uniforms.mirror.value, m.uniforms.glow.value]),
    [[false, false, 1, 0], [true, true, 0, 0], [false, false, 0, 1]])
  applyLayers(passes, { ...allLayers, foliage: false, star: false, ornaments: false })
  for (const m of passes) {
    assert.equal(m.uniforms.bodyVisible.value, 0)
    assert.equal(m.uniforms.trunkVisible.value, 1)
    assert.deepEqual(m.uniforms.enabled.value.toArray(), [0, 1, 0])
    assert.ok(!('time' in m.uniforms))
    m.dispose()
  }
  assert.equal(depthPresets.Lush, .51)
})
