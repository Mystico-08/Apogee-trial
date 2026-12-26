import { BufferGeometry } from 'three'

// The model uses one mesh and texture atlas. The curved glass has its own UV island.
export function splitMonitorGeometry(source: BufferGeometry) {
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
