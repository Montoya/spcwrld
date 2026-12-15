// One transparent texture for all four tournament lightboxes. Run with
// node scripts/tournament-print.mjs. No network or new artwork is needed.
// Dimensions and occlusion follow Nintendo's photos 7–8. Tire lettering
// follows the Japanese ad on the back cover of Famimaga 64, issue 11.
import { chromium } from 'playwright'
import { readFileSync, writeFileSync } from 'node:fs'

const data = (path, type) => 'data:' + type + ';base64,' + readFileSync(path).toString('base64')
const inputs = {
  kart: data('public/signs/race-kart.png', 'image/png'),
  tire: data('public/signs/redrawn/race-tire.webp', 'image/webp'),
  font: data('node_modules/@fontsource/barlow/files/barlow-latin-900-normal.woff2', 'font/woff2'),
}

async function print({ kart, tire, font }) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 936
  const c = canvas.getContext('2d')
  c.imageSmoothingQuality = 'high'
  const load = async source => {
    const image = new Image()
    image.src = source
    await image.decode()
    return image
  }
  const [driver, ring, type] = await Promise.all([
    load(kart), load(tire), new FontFace('Sign', 'url(' + font + ')').load(),
  ])
  document.fonts.add(type)

  c.save()
  c.translate(512, 587)
  c.fillStyle = '#fffdfa'
  c.beginPath()
  c.arc(0, 0, 354, 0, Math.PI * 2)
  c.fill()
  c.drawImage(ring, -512, -512, 1024, 1024)
  // Print the radial names separately to keep the Japanese roster
  // and the placement of the color keys legible at oblique angles.
  c.font = '49px Sign'
  c.textAlign = 'center'
  c.lineWidth = 1.5
  c.shadowColor = '#100711'
  c.shadowOffsetY = 3
  c.shadowBlur = 4
  const rad = Math.PI / 180
  for (const [name, angle, width, color] of [
    ['YOSHI', -111.5, 18.4, '#3294db'],
    ['PEACH', -89.5, 18, '#eb7894'],
    ['LUIGI', -67.6, 16.8, '#408647'],
    ['DONKEY KONG', -34.5, 35.4, '#f39b32'],
    ['KOOPA', 28.7, 19.9, '#4595d4'],
    ['WARIO', 55.1, 20.1, '#ffcc2e'],
    ['MARIO', 78.4, 18.8, '#df2026'],
    ['KINOPIO', 102.3, 23.2, '#8994d6'],
  ]) {
    c.save()
    c.rotate(angle * rad)
    c.fillStyle = c.strokeStyle = color
    c.beginPath()
    c.moveTo(0, -400)
    c.lineTo(10, -384)
    c.lineTo(-10, -384)
    c.closePath()
    c.fill()
    const step = width * rad / c.measureText(name).width
    let offset = -width * rad / 2
    for (const letter of name) {
      const advance = c.measureText(letter).width * step
      c.save()
      c.rotate(offset + advance / 2)
      c.translate(0, -407)
      c.scale(step * 423, 1)
      c.strokeText(letter, 0, 0)
      c.fillText(letter, 0, 0)
      c.restore()
      offset += advance
    }
    c.restore()
  }
  c.restore()

  // A die-cut around the contributor's original 250 × 310 print. Only
  // the outside paper is clipped. Keep the whites of the gloves, eyes,
  // and engine intact. The rectangular title covers the very bottom.
  c.save()
  c.translate(132, 3)
  c.scale(3.082, 3.082)
  const edge = new Path2D(`
    M 85,57 C 72,44 98,2 125,2.5 C 150,2 175,30 158,51
    Q 167,53 161,71 Q 160,76 157,77 L 155,91 L 165,93
    Q 167,90 175,93 L 182,96 Q 194,97 204,94
    C 210,93 212,102 205,104 L 205,106 Q 219,112 208,116
    Q 211,125 201,124 Q 198,136 192,127 L 191,123
    Q 180,128 171,122 Q 158,120 158,113 L 147,110 L 141,115
    Q 165,118 157,146 L 161,149 Q 173,145 174,157 L 173.5,179
    L 183,182 Q 199,172 219,186 C 240,206 256,232 243,246
    Q 241,250 217,263 Q 202,269 183,250 L 182,267 L 177,282
    Q 175,289 122,300 Q 113,302 105,291 L 81,254 L 75,254
    C 77,301 68,302 45,305 Q 15,313 11,298 Q 2,275 3,255
    Q 3,239 16,218 Q 21,209 48,208.5 L 42,204 L 21,200 L 22,195
    Q 12,173 39,166 Q 20,171 18,143 Q 16,124 31,124
    Q 48,119 53,137 L 56,132 Q 53,108 53,89 L 59,87
    L 58,79 Q 63,75 64,86 L 72,86 L 73,93 Q 81,91 92,91
    L 92,86 Q 80,82 79,65 Q 78,57 86,57 Z
    M 83,208 L 87,202 L 122,196 L 122,201 Z
    M 154,157 L 160,154 L 165,157 L 163,172 Z
  `)
  c.clip(edge, 'evenodd')
  c.drawImage(driver, 0, 0)
  c.restore()
  return canvas.toDataURL('image/webp', .95)
}

const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
try {
  const page = await browser.newPage()
  const url = await page.evaluate(print, inputs)
  const path = 'public/signs/redrawn/race-medallion.webp'
  writeFileSync(path, Buffer.from(url.split(',')[1], 'base64'))
  console.log(path)
} finally {
  await browser.close()
}
