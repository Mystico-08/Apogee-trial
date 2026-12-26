import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Html, useGLTF } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Group, MathUtils, Mesh, PerspectiveCamera } from 'three'
import Screen from './Screen'
import NextSceneScreen from './NextSceneScreen'
import { interiorStart } from './rain'
import { doorControls } from './theatreScene'
import { updateCamera } from './cameraPath'
import { splitMonitorGeometry } from './monitorGeometry'
import { useRoomTravel } from './useRoomTravel'
import { useRoomLights } from './useRoomLights'

function setupShadows(model: Group) {
  model.traverse((object) => {
    if (!(object instanceof Mesh)) return
    object.receiveShadow = true
    object.castShadow = !object.name.endsWith('Light')
  })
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
  const { ambientLight, ceilingLight, fillLight, doorwayLight, screenLight } = useRoomLights()
  const travel = useRoomTravel()
  const rotation = useRef(0)

  useFrame(({ camera }) => {
    if (!(camera instanceof PerspectiveCamera)) return
    const { approach, enter, door } = travel.current
    updateCamera(camera, aspect, approach, enter)
    const doorSettings = doorControls.value
    interior.nodes.Door.rotation.set(0, MathUtils.lerp(doorSettings.closedAngle, doorSettings.openAngle, door), 0)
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
      <NextSceneScreen />
    </section>
  )
}
