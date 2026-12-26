import { MathUtils, PerspectiveCamera } from 'three'
import { screenY, screenZ } from './rain'
import { cameraControls } from './theatreScene'

export function updateCamera(camera: PerspectiveCamera, aspect: number, approach: number, enter: number) {
  const entryFov = MathUtils.clamp(64 / Math.min(aspect, 1), 64, 78)
  const cameraSettings = cameraControls.value
  const fov = MathUtils.lerp(entryFov, 40, approach) + cameraSettings.fovOffset
  if (camera.fov !== fov) {
    camera.fov = fov
    camera.updateProjectionMatrix()
  }
  // The door is offset from the table. Clear the jamb before turning toward the CRT.
  const doorway = 15.1 + MathUtils.clamp(1.8 / aspect, 2.55, 3.9)
  const align = MathUtils.smoothstep(approach, 0.26, 1)
  const halfHeight = Math.max(0.95, 0.85 / aspect)
  const desk = Math.min(9, halfHeight / (0.76 * Math.tan(MathUtils.degToRad(20))))
  const distance = desk * (1 - enter) ** 2 - 4 * enter ** 2
  camera.position.set(
    1.62 * (1 - align) + cameraSettings.offset.x,
    1.44 * (1 - align) + screenY * MathUtils.smoothstep(enter, 0, 0.4) + cameraSettings.offset.y,
    MathUtils.lerp(doorway, screenZ + distance, approach) + cameraSettings.offset.z,
  )
  if (approach < 1) {
    camera.lookAt(cameraSettings.target.x, screenY * (1 - align) + cameraSettings.target.y, screenZ + cameraSettings.target.z)
  } else {
    camera.lookAt(camera.position.x + cameraSettings.target.x, camera.position.y + cameraSettings.target.y, camera.position.z - 1 + cameraSettings.target.z)
  }
}
