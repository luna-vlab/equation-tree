import { Vector3 as V } from 'three'
import { treePaths } from './paths.js'
import { randomStream } from './placement.js'
import { addStem } from './trunk.js'
const tau = 2 * Math.PI
const { sin, cos, pow } = Math
export function evergreen() {
  const { line, words } = treePaths(1225)
  const rand = randomStream(7523)
  addStem(line, words)
  // Each whorl has its own azimuth. Upturned tips and pendant side shoots
  // define the gaps between boughs even in the orthographic portrait view.
  for (let level = 0; level < 16; level++) {
    const f = level / 16
    const n = Math.round(13 - 8 * f)
    for (let j = 0; j < n; j++) {
      const a = (tau * (j + rand() * 0.32)) / n + level * 2.39996
      const out = new V(sin(a), 0, cos(a)),
        side = new V(cos(a), 0, -sin(a))
      const span = (0.14 + 3.32 * pow(1 - f, 0.89)) * (0.85 + 0.16 * rand())
      const y = -3.62 + 8.78 * f + (rand() - 0.5) * 0.41
      const bow = rand() * 0.18 - 0.09
      const drop = 0.23 + rand() * 0.17
      const light = 0.72 + 0.4 * rand()
      const root = (t) =>
        out
          .clone()
          .multiplyScalar(span * t)
          .addScaledVector(side, span * bow * t * t)
          .add(
            new V(
              0,
              y +
                span * (-drop * t - 0.08 * sin(Math.PI * t) + 0.13 * t ** 5) +
                0.45 * f * t,
              0,
            ),
          )
      function green(v, r) {
        const b = light * (0.53 + 0.58 * r) * (0.18 + 1.04 * v)
        return [(0.03 + 0.36 * v ** 4) * b, 0.88 * b, (0.3 + 0.33 * v) * b]
      }
      line(root, (t, r) => green(t * 0.85, r), 0, -0.16)
      const pairs = Math.floor(4 + span * 3.4)
      for (let k = 0; k < pairs; k++)
        for (const sign of [-1, 1]) {
          const s = 0.07 + (0.87 * (k + rand() * 0.4)) / pairs
          const base = root(s)
          const length =
            (0.24 + span * 0.23) * (1 - 0.59 * s) * (0.82 + rand() * 0.34)
          const slope = rand() * 0.89 - 0.57
          const angle = sign * (0.3 + rand() * 0.56)
          const axis = out
            .clone()
            .multiplyScalar(cos(angle))
            .addScaledVector(side, sin(angle))
          const twig = (t) =>
            base
              .clone()
              .addScaledVector(axis, t * length)
              .add(
                new V(
                  0,
                  length *
                    (slope * t - 0.13 * sin(t * Math.PI) + 0.18 * t ** 4),
                  0,
                ),
              )
          line(twig, (t, r) => green(0.48 * s + 0.52 * t, r), 0, -0.06)
          for (let q = 0; q < 10; q++) {
            const u = (q + rand() * 0.6) / 10
            const start = twig(u)
            const dir = axis.clone().addScaledVector(side, q % 2 ? 0.82 : -0.82)
            const h = rand() * 0.95 - 0.65
            const reach = (0.12 + 0.34 * length) * (1 - 0.27 * u)
            line(
              (t) =>
                start
                  .clone()
                  .addScaledVector(dir, t * reach)
                  .add(new V(0, reach * (h * t + 0.25 * t * t), 0)),

              (t, r) => green(0.36 * s + 0.3 * u + 0.34 * t, r),
            )
          }
        }
    }
  }
  return words
}
