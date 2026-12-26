import { lettering } from './placement.js'
import symbols from '../assets/math.json' with { type: 'json' }

// Group IDs are also used in the shader .
export function treePaths(seed) {
  return lettering(seed, symbols, {
    em: 0.033,
    compactOnly: group => group === 3,
    widthLimit: (group, point) => group === 3 ? 4.2 :
      group === 0 && point.y < -1.3 ? 40 : 8,
  })
}
