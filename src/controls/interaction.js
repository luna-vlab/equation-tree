import { MathUtils, Vector3 } from 'three'

const minWidth = .36, maxWidth = 22
export const viewPresets = {
  Full: { target: [0, 0, 0], width: 8.45 },
  Branch: { target: [-.10, -3.16, 2.67], width: 1.56 },
  Detail: { target: [-.10, -3.16, 2.67], width: .98 },
}

export function framingWidth(width, viewportWidth, viewportHeight) {
  // Widen the world-space view on landscape displays without cropping the tree.
  return width * Math.max(1, viewportWidth / Math.max(1, viewportHeight) / (9 / 16))
}
export function newOrbit() {
  return { yaw: 0, pitch: 0, width: viewPresets.Full.width, target: new Vector3() }
}
export function setView(orbit, name) {
  const preset = viewPresets[name]
  orbit.yaw = 0
  orbit.pitch = 0
  orbit.width = preset.width
  orbit.target.fromArray(preset.target)
}
export function zoom(orbit, factor) {
  if (Number.isFinite(factor) && factor > 0) orbit.width = MathUtils.clamp(orbit.width * factor, minWidth, maxWidth)
}
export function rotate(orbit, dx, dy) {
  orbit.yaw -= dx * .009
  orbit.pitch = MathUtils.clamp(orbit.pitch + dy * .007, -1.42, 1.42)
}
export function pan(orbit, dx, dy, camera, width, height) {
  const scale = framingWidth(orbit.width, width, height) / Math.max(1, width)
  orbit.target.add(new Vector3(-dx * scale, dy * scale, 0).applyQuaternion(camera.quaternion))
  // Keep the inspection camera near the artwork.
  orbit.target.clampScalar(-18, 18)
}

// One pointer orbits (or pans in Pan mode); two pointers pinch and pan.
export function bindGestures(node, camera, orbit, { aim, mode, interacting, changed }) {
  const touches = new Map()
  function down(e) {
    if (e.button !== 0 && e.button !== 1 && e.button !== 2) return
    node.focus({ preventScroll: true })
    try { node.setPointerCapture(e.pointerId) } catch {}
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY })
    interacting.current = true
  }
  function move(e) {
    const old = touches.get(e.pointerId)
    if (!old) return
    const next = { x: e.clientX, y: e.clientY }
    const dx = next.x - old.x, dy = next.y - old.y
    touches.set(e.pointerId, next)
    const w = node.clientWidth, h = node.clientHeight
    if (touches.size === 2) {
      const other = [...touches.entries()].find(([id]) => id !== e.pointerId)[1]
      const oldDist = Math.hypot(old.x - other.x, old.y - other.y)
      const dist = Math.hypot(next.x - other.x, next.y - other.y)
      if (oldDist > 1 && dist > 1) zoom(orbit, oldDist / dist)
      pan(orbit, dx / 2, dy / 2, camera, w, h)
    } else if (touches.size === 1) {
      if (mode.current === 'Pan' || e.shiftKey || (e.buttons & 6)) pan(orbit, dx, dy, camera, w, h)
      else rotate(orbit, dx, dy)
    }
    changed()
    aim()
  }
  function end(e) {
    touches.delete(e.pointerId)
    interacting.current = touches.size > 0
  }
  function wheel(e) {
    e.preventDefault()
    const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? node.clientHeight : 1)
    zoom(orbit, Math.exp(MathUtils.clamp(dy, -600, 600) * .0016))
    changed()
    aim()
  }
  function keydown(e) {
    const directions = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }
    if (directions[e.key]) {
      e.preventDefault()
      const [dx, dy] = directions[e.key]
      if (e.shiftKey || mode.current === 'Pan') pan(orbit, dx, dy, camera, node.clientWidth, node.clientHeight)
      else rotate(orbit, dx, dy)
    } else if (e.key === '+' || e.key === '=') zoom(orbit, .8)
    else if (e.key === '-') zoom(orbit, 1.25)
    else if (e.key.toLowerCase() === 'r') { setView(orbit, 'Full'); aim(); changed('Full'); return }
    else return
    e.preventDefault()
    changed()
    aim()
  }
  const events = { pointerdown: down, pointermove: move, pointerup: end, pointercancel: end, lostpointercapture: end,
    wheel, keydown, contextmenu: e => e.preventDefault() }
  node.tabIndex = 0
  node.setAttribute('aria-label', 'Interactive equation tree. Arrow keys to rotate, Shift and arrows to pan, plus or minus to zoom, R to reset.')
  for (const [name, fn] of Object.entries(events)) node.addEventListener(name, fn, { passive: false })
  return () => {
    for (const [name, fn] of Object.entries(events)) node.removeEventListener(name, fn)
  }
}
