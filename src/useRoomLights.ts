import { useLayoutEffect, useRef } from 'react'
import type { HemisphereLight, PointLight, SpotLight } from 'three'
import { ambientControls, doorwayControls, fillControls, screenGlowControls, spotControls } from './theatreScene'

export function useRoomLights() {
  const ambientLight = useRef<HemisphereLight>(null)
  const ceilingLight = useRef<SpotLight>(null)
  const fillLight = useRef<PointLight>(null)
  const doorwayLight = useRef<PointLight>(null)
  const screenLight = useRef<PointLight>(null)

  useLayoutEffect(() => ambientControls.onValuesChange((ambient) => {
    const light = ambientLight.current!
    light.intensity = ambient.intensity
    light.color.set(ambient.color)
    light.groundColor.set(ambient.groundColor)
  }), [])

  useLayoutEffect(() => spotControls.onValuesChange((spot) => {
    const light = ceilingLight.current!
    light.position.set(spot.position.x, spot.position.y, spot.position.z)
    light.color.set(spot.color)
    light.intensity = spot.intensity
    light.angle = spot.angle
    light.penumbra = spot.penumbra
  }), [])

  useLayoutEffect(() => fillControls.onValuesChange((fill) => {
    const light = fillLight.current!
    light.position.set(fill.position.x, fill.position.y, fill.position.z)
    light.color.set(fill.color)
    light.intensity = fill.intensity
  }), [])

  useLayoutEffect(() => doorwayControls.onValuesChange((doorwayFill) => {
    const light = doorwayLight.current!
    light.position.set(doorwayFill.position.x, doorwayFill.position.y, doorwayFill.position.z)
    light.color.set(doorwayFill.color)
    light.intensity = doorwayFill.intensity
    light.distance = doorwayFill.distance
  }), [])

  useLayoutEffect(() => screenGlowControls.onValuesChange((screenGlow) => {
    const light = screenLight.current!
    light.position.set(screenGlow.position.x, screenGlow.position.y, screenGlow.position.z)
    light.color.set(screenGlow.color)
    light.intensity = screenGlow.intensity
  }), [])

  return { ambientLight, ceilingLight, fillLight, doorwayLight, screenLight }
}
