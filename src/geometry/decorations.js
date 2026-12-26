import { Vector3 as V } from 'three'
import { treePaths } from './paths.js'
const tau = 2 * Math.PI
const { sin, cos } = Math
export function decorations() {
  const { line, words } = treePaths(244)
  const gold = (_, r) => [1.62, 0.77 + r * 0.19, 0.135 + 0.13 * r]
  // Layered star contours on a shallow double pyramid.
  const point = (i, r, z) =>
    new V(sin((i * Math.PI) / 5) * r, 5.54 + cos((i * Math.PI) / 5) * r, z)
  for (const sign of [-1, 1])
    for (let j = 1; j <= 10; j++)
      for (let i = 0; i < 10; i++) {
        const r = (0.63 * j) / 10,
          z = sign * (10 - j) * 0.028
        const a = point(i, i % 2 ? r * 0.43 : r, z)
        const b = point(i + 1, i % 2 ? r : r * 0.43, z)
        line((t) => a.clone().lerp(b, t), gold, 1)
      }
  // Swags on the exterior of the canopy.
  function strand(t, offset = 0) {
    const a = tau * (4.12 * t + 0.016)
    const radius = 0.36 + 2.92 * t + offset
    return new V(
      radius * sin(a),
      4.63 - 9.18 * t - 0.22 * cos(4 * a),
      radius * cos(a),
    )
  }
  for (let j = 0; j < 3; j++)
    line(
      (t) => strand(t, j * 0.022).add(new V(0, j * 0.031, 0)),

      gold,
      2,
    )
  for (let i = 0; i < 32; i++) {
    const t = Math.sqrt((i + 0.18) / 32)
    const center = strand(t, 0.02)
    const radius = 1.18 * (0.12 + 0.049 * t)
    const tilt = ((i % 5) - 2) * 0.26 + 0.15
    center.y -= radius + 0.028
    const first = words.length
    for (let j = -4; j <= 4; j++) {
      const lat = j * 0.31,
        r = radius * cos(lat)
      line(
        (u) =>
          center
            .clone()
            .add(
              new V(
                r * sin(u * tau) * cos(tilt) - radius * sin(lat) * sin(tilt),
                radius * sin(lat) * cos(tilt) + r * sin(u * tau) * sin(tilt),
                r * cos(u * tau),
              ),
            ),

        (u, v) => {
          const light =
            0.4 + 0.5 * v + 0.42 * sin(lat) + 0.24 * cos(tau * u + 0.65)
          const hues = [
            [2.3, 0.085, 0.14],
            [0.11, 0.54, 2.4],
            [1.15, 0.19, 2.3],
          ]
          return hues[i % 3].map((c) => c * Math.max(0.19, light))
        },
        3,
      )
    }
    for(let j=first;j<words.length;j++){
      const word=words[j]
      word.surface=word.mid.clone().sub(center).normalize()
    }
  }
  return words
}
