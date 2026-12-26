import { getProject } from '@theatre/core'

const sheet = getProject('Apogee Room').sheet('Room and Monitor')

// GSAP supplies scroll progress. Theatre supplies the values used along that path.
export const cameraControls = sheet.object('Camera', {
  offset: { x: 0, y: 0, z: 0 },
  target: { x: 0, y: 0, z: 0 },
  fovOffset: 0,
})

export const doorControls = sheet.object('Door', {
  closedAngle: 0.38,
  openAngle: 1.98,
})

export const spotControls = sheet.object('Lights / Ceiling spotlight', {
  position: { x: -0.8, y: 5.1, z: -1 },
  color: '#dbedff',
  intensity: 76,
  angle: 1.18,
  penumbra: 0.72,
})

export const fillControls = sheet.object('Lights / Room fill', {
  position: { x: -1.6, y: 4.85, z: 6.4 },
  color: '#bce8e4',
  intensity: 34,
})

export const doorwayControls = sheet.object('Lights / Doorway', {
  position: { x: 3.9, y: 2.5, z: 16.5 },
  color: '#b0dddb',
  intensity: 26,
  distance: 9,
})

export const screenGlowControls = sheet.object('Lights / Screen glow', {
  position: { x: 0, y: 0, z: 1.25 },
  color: '#13ff75',
  intensity: 0.75,
})

export const ambientControls = sheet.object('Lights / Ambient', {
  color: '#ffffff',
  groundColor: '#516565',
  intensity: 0.42,
})
