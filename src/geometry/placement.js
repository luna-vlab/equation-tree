// Park–Miller stream. Keep the tree's seeded colors and branching repeatable.
export function randomStream(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}

// Count sorted entries at or below a threshold.
function upperBound(values, threshold) {
  let low = 0, high = values.length
  while (low < high) {
    const pivot = (low + high) >>> 1
    if (values[pivot] <= threshold) low = pivot + 1
    else high = pivot
  }
  return low
}

// Map distance along a sampled polyline back to the input curve parameter.
// Repeated samples have zero length and are skipped by the upper bound.
export function arcTable(curve, segments) {
  if (!Number.isInteger(segments) || segments < 1) throw new RangeError('Invalid subdivision count')
  const distances = new Float64Array(segments + 1)
  let previous = curve(0).clone()
  for (let i = 1; i <= segments; i++) {
    const point = curve(i / segments)
    distances[i] = distances[i - 1] + point.distanceTo(previous)
    previous.copy(point)
  }
  const length = distances[segments]
  if (!Number.isFinite(length)) throw new RangeError('Invalid curve coordinates')
  function parameter(distance) {
    if (distance <= 0) return 0
    if (distance >= length) return 1
    const end = upperBound(distances, distance)
    const start = end - 1
    const fraction = (distance - distances[start]) / (distances[end] - distances[start])
    return (start + fraction) / segments
  }
  return { length, parameter }
}

// Index each pool once so short gaps can be filled without rejection sampling.
function widthIndex(entries) {
  entries.sort((a, b) => a.width - b.width)
  const widths = entries.map(entry => entry.width)
  const rank = new Map(entries.map((entry, i) => [entry.id, i]))
  return (limit, last, draw) => {
    const count = upperBound(widths, limit)
    const skip = rank.get(last) ?? Infinity
    const choices = count - Number(skip < count)
    if (!choices) return null
    const index = Math.floor(draw() * choices)
    return entries[index + Number(index >= skip)]
  }
}

export function lettering(seed, symbols, { em, widthLimit, compactOnly }) {
  if (!(em > 0 && Number.isFinite(em))) throw new RangeError('Invalid type scale')
  const entries = symbols.map(({ emWidth, ornament }, id) => {
    if (!(emWidth > 0 && Number.isFinite(emWidth))) throw new RangeError('Invalid expression width')
    return { id, width: emWidth, ornament }
  })
  const compact = widthIndex(entries.filter(entry => entry.ornament))
  const all = widthIndex(entries)
  const draw = randomStream(seed)
  const words = []

  function line(curve, shade, group = 0, priority = 0) {
    // Long spiral strands and closed latitude rings need finer sampling.
    const divisions = [24, 1, 2048, 96][group] ?? 64
    const arc = arcTable(curve, divisions)
    const pick = compactOnly(group) ? compact : all
    let cursor = 0
    while (cursor < arc.length) {
      const origin = curve(arc.parameter(cursor))
      const cap = Math.min(widthLimit(group, origin), (arc.length - cursor) / em)
      const entry = pick(cap, words.at(-1)?.id, draw)
      if (!entry) break
      const length = entry.width * em
      const center = cursor + length * 0.5
      const t = arc.parameter(center)
      // A short local chord gives the orientation even on a closed ring.
      const reach = Math.min(length * 0.25, arc.length / 64)
      const dir = curve(arc.parameter(center + reach)).sub(curve(arc.parameter(center - reach)))
      if (dir.lengthSq() > 0) {
        words.push({
          id: entry.id, mid: curve(t), dir: dir.normalize(), group, length,
          color: shade(t, draw()), order: priority + draw(),
        })
      }
      cursor += length * 1.12
    }
  }
  return { words, line }
}
