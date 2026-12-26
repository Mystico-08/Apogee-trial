import { CanvasTexture, RepeatWrapping } from 'three'

const glyphs = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿ'

export const screenY = 0.25
export const screenZ = 0.811

// Switch surfaces only when the entire viewport is already within the glass.
export function interiorStart(aspect: number) {
  return screenZ + 0.65 / Math.max(1, aspect)
}

// A tile of luminous trails shared by all the depth layers inside the CRT.
export function createRainTexture() {
  const canvas = document.createElement('canvas')
  const cell = 24
  const count = 40
  canvas.width = canvas.height = count * cell
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = 'black'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.font = 'bold 20px monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.shadowColor = '#17ff80'
  ctx.shadowBlur = 6

  for (let column = 0; column < count; column++) {
    const head = Math.floor(Math.random() * count)
    const length = 6 + Math.floor(Math.random() * 18)
    for (let i = 0; i < length; i++) {
      const row = (head - i + count) % count
      ctx.fillStyle = i === 0 ? '#d1ffe0' : '#18ff76'
      ctx.globalAlpha = (1 - i / length) ** 1.6
      const glyph = glyphs[Math.floor(Math.random() * glyphs.length)]
      ctx.fillText(glyph, (column + 0.5) * cell, (row + 0.5) * cell)
    }
  }

  const texture = new CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = RepeatWrapping
  return texture
}
