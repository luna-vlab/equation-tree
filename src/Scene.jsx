import React, { useMemo, useEffect, useLayoutEffect, useRef } from 'react'
import { useThree, useLoader, useFrame } from '@react-three/fiber'
import * as T from 'three'
import { buildTree } from './geometry/buildTree.js'
import { treeBuffers, layerOf } from './rendering/model.js'
import { createPasses, applyLayers } from './rendering/materials.js'
import { aimCamera } from './controls/orbit.js'
import { newOrbit, setView, framingWidth, zoom, bindGestures } from './controls/interaction.js'
import { defaults, depthPresets, presets } from './config.js'
import image from './assets/math.png'

let master
function getWords(density) {
  // Generate the master artwork once. Each smaller density is a stable
  // prefix of its ordered foliage plus all decorative instances.
  master ??= buildTree('High')
  const n = presets[density]
  const accents = master.filter(w => w.group !== 0)
  return master.slice(0, n - accents.length).concat(accents)
}

export default function Scene({ density, depth, visible, view, mode, autoRotate, api, onCounts, onViewChange }) {
  const { gl, camera, invalidate, size } = useThree()
  const atlas = useLoader(T.TextureLoader, image)
  const words = useMemo(() => getWords(density), [density])
  const geometry = useMemo(() => treeBuffers(words), [words])
  const passes = useMemo(() => createPasses(atlas, gl.getContext().getContextAttributes().antialias), [atlas, gl])
  const orbit = useRef(newOrbit())
  const modeRef = useRef(mode)
  const interacting = useRef(false)
  const changed = useRef(onViewChange)
  const latestAim = useRef(null)

  function aim() {
    const c = orbit.current
    aimCamera(camera, size.width, { ...c, width: framingWidth(c.width, size.width, size.height) })
    for (const m of passes)
      m.uniforms.focus.value = T.MathUtils.smoothstep(2.45 - c.width, 0, 1.35)
    invalidate()
  }
  useLayoutEffect(() => {
    latestAim.current = aim
    modeRef.current = mode
    changed.current = onViewChange
  })
  useLayoutEffect(() => {
    if (view.name !== 'Custom') setView(orbit.current, view.name)
    aim()
  }, [view])
  useLayoutEffect(() => {
    for (const m of passes) m.uniforms.depthFloor.value = depthPresets[depth]
    applyLayers(passes, visible)
    aim()
  }, [depth, visible, passes, size, geometry])
  useLayoutEffect(() => {
    const counts = { foliage: 0, trunk: 0, star: 0, garland: 0, ornaments: 0 }
    for (const w of words) counts[layerOf(w)]++
    onCounts(counts)
  }, [words, onCounts])
  useEffect(() => {
    const node = gl.domElement
    return bindGestures(node, camera, orbit.current, {
      aim: () => latestAim.current(), mode: modeRef, interacting,
      changed: name => changed.current(name || 'Custom'),
    })
  }, [gl, camera])
  useLayoutEffect(() => {
    api.current = {
      zoom(factor) { zoom(orbit.current, factor); changed.current('Custom'); latestAim.current() },
    }
    return () => { api.current = null }
  }, [api, gl])
  useEffect(() => { if (autoRotate) invalidate() }, [autoRotate, invalidate])
  useFrame((_, delta) => {
    if (!autoRotate) return
    if (!interacting.current) {
      orbit.current.yaw += .082 * Math.min(delta, .05)
      aim()
    }
    invalidate()
  })
  useEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => () => passes.forEach(m => m.dispose()), [passes])
  return <>
    <color attach="background" args={[defaults.background]} />
    {passes.map((material, i) => <mesh key={i} geometry={geometry} material={material}
      frustumCulled={false} renderOrder={i} visible={i !== 0 || visible.reflection} />)}
  </>
}
