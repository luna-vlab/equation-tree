import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { arcTable, lettering } from '../src/geometry/placement.js'

const point = x => new Vector3(x, 0, 0)
const pool = [{ emWidth: 1, ornament: true }, { emWidth: 2, ornament: true }, { emWidth: 4 }]
const setup = () => lettering(17, pool, {
  em: 0.1, widthLimit: () => 4, compactOnly: group => group === 3,
})
test('inverse length handles nonlinear speed, endpoints and stationary spans', () => {
  const arc = arcTable(t => point(3 * t ** 2), 128)
  assert.equal(arc.length, 3)
  for (let i = 0; i <= 100; i++) {
    const distance = 3 * i / 100
    assert.ok(Math.abs(3 * arc.parameter(distance) ** 2 - distance) < 0.00005)
  }
  const pause = arcTable(t => point(Math.max(0, t - 0.5)), 16)
  assert.equal(pause.parameter(0.25), 0.75)
  assert.throws(() => arcTable(t => point(t), 0))
})
test('closed ring has correct circumference, even spacing and unit directions', () => {
  const ring = t => new Vector3(Math.cos(2*Math.PI*t), Math.sin(2*Math.PI*t), 0)
  assert.ok(Math.abs(arcTable(ring, 96).length - 2*Math.PI) < 0.0012)
  const { words, line } = setup()
  line(ring, () => [1,1,1], 3)
  assert.ok(words.length > 30)
  let offset = 0
  for (const [i, word] of words.entries()) {
    assert.ok(word.id < 2)
    if (i) assert.notEqual(word.id, words[i - 1].id)
    assert.ok(Math.abs(word.dir.length() - 1) < 1e-10)
    assert.ok(Math.abs(word.dir.dot(word.mid)) < 1e-10)
    assert.ok(word.mid.distanceTo(ring((offset + word.length/2)/(2*Math.PI))) < 0.0012)
    assert.ok(offset + word.length <= 2*Math.PI)
    offset += 1.12 * word.length
  }
})
test('degenerate and too-short curves stay empty, seeded placement repeats', () => {
  function sample() {
    const { line, words } = setup()
    line(() => point(0), () => [])
    line(t => point(0.01*t), () => [])
    assert.equal(words.length, 0)
    line(t => point(12*t), () => [1,1,1])
    assert.ok(words.length > 20)
    for (const w of words) assert.ok(w.mid.x + w.length/2 <= 12)
    return words
  }
  assert.deepEqual(sample(), sample())
})
