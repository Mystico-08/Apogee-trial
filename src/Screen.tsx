import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BufferGeometry, MathUtils, Mesh, PlaneGeometry, ShaderMaterial } from 'three'
import { createRainTexture, interiorStart, screenY, screenZ } from './rain'

const vertexShader = `
  varying vec3 worldPoint;
  varying vec2 glassPoint;
  void main() {
    worldPoint = (modelMatrix * vec4(position, 1.0)).xyz;
    glassPoint = position.xy - vec2(0.0, ${screenY});
    gl_Position = projectionMatrix * viewMatrix * vec4(worldPoint, 1.0);
  }
`

const fragmentShader = `
  uniform sampler2D rain;
  uniform float time;
  uniform float glass;
  varying vec3 worldPoint;
  varying vec2 glassPoint;

  void main() {
    // Intersect the viewing ray with sheets of code behind the glass. Each
    // sheet grows independently and fades as the camera passes through it.
    vec3 ray = worldPoint - cameraPosition;
    vec2 slope = ray.xy / -ray.z;
    vec3 color = vec3(0.002, 0.038, 0.024);
    for (int i = 0; i < 9; i++) {
      float layer = float(i);
      float z = 0.68 - layer * 0.92;
      float distanceToLayer = cameraPosition.z - z;
      float depth = max(0.0, min(cameraPosition.z, ${screenZ}) - z);
      float brightness = smoothstep(0.12, 1.15, distanceToLayer) * exp(-0.5 * depth);
      vec2 point = cameraPosition.xy + slope * distanceToLayer;
      vec2 uv = point / (1.45 + 0.22 * mod(layer, 3.0));
      uv += vec2(layer * 0.37, layer * 0.19 + time * (0.055 + 0.012 * layer));
      color += texture2D(rain, uv).rgb * brightness;
    }

    vec2 edge = glassPoint / vec2(0.7, 0.53);
    float vignette = smoothstep(0.45, 1.6, dot(edge, edge));
    float phase = glassPoint.y * 720.0;
    float scan = sin(phase) * (1.0 - smoothstep(1.5, 3.14, fwidth(phase)));
    color *= 1.0 - glass * (0.42 * vignette + 0.08 * scan);
    color += glass * vec3(0.035, 0.085, 0.062) * smoothstep(0.1, 0.55, glassPoint.y);
    gl_FragColor = vec4(color, 1.0);
  }
`

export default function Screen({ geometry: glass }: { geometry: BufferGeometry }) {
  const screen = useRef<Mesh<BufferGeometry, ShaderMaterial>>(null)
  const reducedMotion = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)'), [])
  const interior = useMemo(() => new PlaneGeometry(200, 200).translate(0, 0, -10), [])
  const uniforms = useMemo(() => ({
    rain: { value: createRainTexture() },
    time: { value: 0 },
    glass: { value: 1 },
  }), [])

  useEffect(() => () => {
    interior.dispose()
    uniforms.rain.value.dispose()
  }, [interior, uniforms])

  useFrame(({ camera, size }, delta) => {
    const mesh = screen.current!
    const remaining = camera.position.z - interiorStart(size.width / size.height)
    mesh.geometry = remaining <= 0 ? interior : glass
    mesh.material.uniforms.glass.value = MathUtils.smoothstep(remaining, 0, 0.65)
    if (!reducedMotion.matches) mesh.material.uniforms.time.value += delta
  })

  return (
    <mesh ref={screen} geometry={glass}>
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </mesh>
  )
}
