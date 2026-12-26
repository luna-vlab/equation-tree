import { Vector3 } from 'three'

// Width is measured in world units across the orthographic viewport.
export function aimCamera(camera, viewportWidth, { yaw, pitch, width, target }) {
    const direction = new Vector3(
      Math.sin(yaw) * Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(yaw) * Math.cos(pitch),
    )
    camera.position.copy(target).addScaledVector(direction, 22)
    camera.up.set(0, 1, 0)
    camera.lookAt(target)
    camera.zoom = viewportWidth / width
    camera.updateProjectionMatrix()
}
