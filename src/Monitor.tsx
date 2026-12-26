import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Html, useGLTF } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { BufferGeometry, Group, HemisphereLight, MathUtils, Mesh, PerspectiveCamera, PointLight, SpotLight } from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Screen from './Screen'
import { interiorStart, screenY, screenZ } from './rain'
import { ambientControls, cameraControls, doorControls, doorwayControls, fillControls, screenGlowControls, spotControls } from './theatreScene'

gsap.registerPlugin(ScrollTrigger)

const monitorStopStart = 0.50
const monitorStopEnd = 0.58
const monitorSnapPoint = (monitorStopStart + monitorStopEnd) / 2
const approachStart = 0.035

function setupShadows(model: Group) {
  model.traverse((object) => {
    if (!(object instanceof Mesh)) return
    object.receiveShadow = true
    object.castShadow = !object.name.endsWith('Light')
  })
}

// The model uses one mesh and texture atlas. The curved glass has its own UV island.
function splitMonitorGeometry(source: BufferGeometry) {
  const { position, uv } = source.attributes
  const index = source.getIndex()!
  const glassIndices: number[] = []
  const casingIndices: number[] = []
  for (let face = 0; face < index.count; face += 3) {
    const i = index.getX(face)
    const u = uv.getX(i)
    const v = uv.getY(i)
    const isGlass = u > 0.042 && u < 0.341 && v > 0.151 && v < 0.376 && position.getY(i) > -0.29
    const indices = isGlass ? glassIndices : casingIndices
    indices.push(i, index.getX(face + 1), index.getX(face + 2))
  }
  const casing = source.clone()
  casing.setIndex(casingIndices)
  const glass = new BufferGeometry()
  glass.setAttribute('position', casing.getAttribute('position'))
  glass.setIndex(glassIndices)
  return { casing, glass }
}

function MonitorModel() {
  const { nodes } = useGLTF(`${import.meta.env.BASE_URL}models/old-crt-computer-monitor.glb`)
  const monitor = nodes.Mesh as Mesh
  const surfaces = useMemo(() => splitMonitorGeometry(monitor.geometry), [monitor.geometry])
  useEffect(() => () => {
    surfaces.casing.dispose()
    surfaces.glass.dispose()
  }, [surfaces])
  const interior = useGLTF(`${import.meta.env.BASE_URL}models/interogation-room.glb`)
  const aspect = useThree(({ size }) => size.width / size.height)
  const group = useRef<Group>(null)
  const room = useRef<Group>(null)
  const casing = useRef<Mesh>(null)
  const ambientLight = useRef<HemisphereLight>(null)
  const ceilingLight = useRef<SpotLight>(null)
  const fillLight = useRef<PointLight>(null)
  const doorwayLight = useRef<PointLight>(null)
  const screenLight = useRef<PointLight>(null)
  const travel = useRef({ approach: 0, enter: 0, door: 0 })
  const rotation = useRef(0)

  useLayoutEffect(() => {
    const path = travel.current
    const context = gsap.context(() => {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      gsap.timeline({
        scrollTrigger: {
          trigger: '.page',
          start: 'top top',
          end: 'bottom bottom',
          scrub: reducedMotion ? true : 0.55,
          snap: {
            snapTo: (progress) =>
              progress >= monitorStopStart && progress <= monitorStopEnd ? monitorSnapPoint : progress,
            inertia: false,
            delay: 0.12,
            duration: reducedMotion ? 0 : { min: 0.12, max: 0.25 },
            ease: 'power1.out',
          },
        },
      })
        .to(path, { door: 1, duration: 0.12, ease: 'sine.out' }, 0)
        .to(path, { approach: 1, duration: monitorStopStart - approachStart, ease: 'sine.inOut' }, approachStart)
        .to(path, { enter: 1, duration: 1 - monitorStopEnd, ease: 'power1.in' }, monitorStopEnd)
    })
    return () => context.revert()
  }, [])

  useFrame(({ camera }) => {
    if (!(camera instanceof PerspectiveCamera)) return
    const { approach, enter, door } = travel.current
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
    const doorSettings = doorControls.value
    interior.nodes.Door.rotation.set(0, MathUtils.lerp(doorSettings.closedAngle, doorSettings.openAngle, door), 0)
    const ambient = ambientControls.value
    ambientLight.current!.intensity = ambient.intensity
    ambientLight.current!.color.set(ambient.color)
    ambientLight.current!.groundColor.set(ambient.groundColor)
    const spot = spotControls.value
    ceilingLight.current!.position.set(spot.position.x, spot.position.y, spot.position.z)
    ceilingLight.current!.color.set(spot.color)
    ceilingLight.current!.intensity = spot.intensity
    ceilingLight.current!.angle = spot.angle
    ceilingLight.current!.penumbra = spot.penumbra
    const fill = fillControls.value
    fillLight.current!.position.set(fill.position.x, fill.position.y, fill.position.z)
    fillLight.current!.color.set(fill.color)
    fillLight.current!.intensity = fill.intensity
    const doorwayFill = doorwayControls.value
    doorwayLight.current!.position.set(doorwayFill.position.x, doorwayFill.position.y, doorwayFill.position.z)
    doorwayLight.current!.color.set(doorwayFill.color)
    doorwayLight.current!.intensity = doorwayFill.intensity
    doorwayLight.current!.distance = doorwayFill.distance
    const screenGlow = screenGlowControls.value
    screenLight.current!.position.set(screenGlow.position.x, screenGlow.position.y, screenGlow.position.z)
    screenLight.current!.color.set(screenGlow.color)
    screenLight.current!.intensity = screenGlow.intensity
    const turn = 1 - MathUtils.smoothstep(enter, 0, 0.3)
    group.current!.rotation.y = rotation.current * turn
    room.current!.visible = camera.position.z > interiorStart(aspect)
    casing.current!.visible = room.current!.visible
  }, -1)

  return (
    <>
      <hemisphereLight ref={ambientLight} intensity={0.42} groundColor="#516565" />
      <group ref={room}>
        {/* The room uses centimeters. Its table is 81.27 cm high and 64 cm behind the origin. */}
        <primitive
          object={interior.scene}
          scale={1 / 25}
          position={[0, -0.955 - 81.27 / 25, 64 / 25]}
          onUpdate={setupShadows}
        />
        <spotLight
          ref={ceilingLight}
          castShadow
          position={[-0.8, 5.1, -1]}
          color="#dbedff"
          intensity={76}
          angle={1.18}
          penumbra={0.72}
          shadow-mapSize={[1024, 1024]}
          shadow-normalBias={0.015}
          shadow-bias={-0.0002}
        />
        <pointLight ref={fillLight} position={[-1.6, 4.85, 6.4]} color="#bce8e4" intensity={34} />
        <pointLight ref={doorwayLight} position={[3.9, 2.5, 16.5]} color="#b0dddb" intensity={26} distance={9} />
        <pointLight ref={screenLight} position={[0, 0, 1.25]} color="#13ff75" intensity={0.75} />
      </group>
      <group ref={group} onPointerMove={({ buttons, movementX, stopPropagation }) => {
        if (buttons !== 1 || travel.current.enter > 0.3) return
        stopPropagation()
        rotation.current = MathUtils.clamp(rotation.current + movementX * 0.005, -0.65, 0.65)
      }}>
        <mesh ref={casing} geometry={surfaces.casing} material={monitor.material} castShadow receiveShadow />
        <Screen geometry={surfaces.glass} />
      </group>
    </>
  )
}

export default function Monitor() {
  return (
    <section aria-label="Scroll through the room and into the CRT monitor" className="monitor-viewer">
      <Canvas
        shadows
        camera={{ position: [1.62, 1.44, 17.65], fov: 64, near: 0.01 }}
        fallback={<p>WebGL is required to view the monitor.</p>}
      >
        <Suspense fallback={<Html center><span role="status">Loading room…</span></Html>}>
          <MonitorModel />
        </Suspense>
      </Canvas>
    </section>
  )
}
