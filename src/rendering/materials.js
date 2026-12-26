import * as T from 'three'
import { vertex, fragment } from './shaders.js'

// Reflection, depth-writing text, and additive halo.
export function createPasses(atlas, antialias) {
  return [0, 1, 2].map(index => new T.ShaderMaterial({
    uniforms: {
      atlas: { value: atlas },
      depthFloor: { value: .51 },
      enabled: { value: new T.Vector3(1, 1, 1) },
      bodyVisible: { value: 1 },
      trunkVisible: { value: 1 },
      focus: { value: 0 },
      glow: { value: +(index === 2) },
      mirror: { value: +(index === 0) },
    },
    vertexShader: vertex,
    fragmentShader: fragment,
    depthWrite: index === 1,
    transparent: index !== 1,
    alphaToCoverage: index === 1 && antialias,
    blending: index === 1 ? T.NormalBlending : T.AdditiveBlending,
    side: index === 0 ? T.BackSide : T.FrontSide,
  }))
}

export function applyLayers(passes, visible) {
  for (const m of passes) {
    m.uniforms.enabled.value.set(+visible.star, +visible.garland, +visible.ornaments)
    m.uniforms.bodyVisible.value = +visible.foliage
    m.uniforms.trunkVisible.value = +visible.trunk
  }
}
