import { BufferGeometry, Float32BufferAttribute, SphereGeometry } from 'three'

// A slightly squared sphere describes the inflated shell. Use the same
// surface for the face and eyes so their edges follow the cheeks.
const exponent = 2.65
const power = v => Math.abs(v) ** exponent
function helmet() {
  const g = new SphereGeometry(1, 64, 40)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    const r = (power(x) + power(y) + power(z)) ** (-1 / exponent)
    p.setXYZ(i, x * r * 1.11, y * r * 1.04, z * r * .95)
  }
  g.computeVertexNormals()
  return g
}

// Trace each rounded rectangle on a grid over the front (+Z).
function patch(cx, w, h, corner, lift) {
  const points = [], indices = []
  function vertex(x, y) {
    x += cx
    y -= .055
    const z = .95 * (1 - power(x / 1.11) - power(y / 1.04)) ** (1 / exponent)
    points.push(x, y, z + lift)
  }
  vertex(0, 0)
  const cols = w < .1 ? 8 : 36, rows = 32
  for (let row = 0; row <= rows; row++) {
    const y = h * (row / rows - .5)
    const dy = Math.max(0, Math.abs(y) - (h / 2 - corner))
    const span = w / 2 - corner + Math.sqrt(Math.max(0, corner ** 2 - dy ** 2))
    for (let col = 0; col <= cols; col++) {
      vertex(span * (2 * col / cols - 1), y)
      if (row && col) {
        const i = row * (cols + 1) + col, below = i - cols - 1
        indices.push(below - 1, below, i, below - 1, i, i - 1)
      }
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(points, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

export function hudsonBalloons(b, front, hanger) {
  const shell = helmet()
  const face = patch(0, 1.73, 1.43, .47, .009)
  const eyes = [-.355, .355].map(x => patch(x, .093, .808, .046, .018))
  const tip = new SphereGeometry(.28, 24, 16)
  // Height, yaw and ceiling suspension are inferred. Both heads clear
  // the upper beam, including the rear antenna sockets.
  for (const side of [-1, 1]) {
    const color = side < 0 ? '#fffdfa' : '#202033'
    const y = 6.16, z = front + 1.59
    b.local(side * 3.77, 0, z, side < 0 ? -.12 : -.54, () => {
      for (const x of [-.35, .35]) hanger(x, y + .98, .014, '#687080')
      b.local(0, y, 0, 0, () => {
        b.item(shell, 0, 0, 0, 1, 1, 1, color)
        b.item(face, 0, 0, 0, 1, 1, 1, '#ffd095')
        for (const eye of eyes) b.item(eye, 0, 0, 0, 1, 1, 1, '#130f1a')
        // The antenna grows from the rear of the helmet, independently
        // of the two vertical suspension lines.
        b.ball(0, .58, -.78, .32, .33, .31, color)
        b.rod([0, .58, -.78], [0, 1.27, -1.16], .145, color)
        b.item(tip, 0, 1.27, -1.16, 1, 1, 1, '#ef3578')
      }, 1, .18)
    })
  }
}
