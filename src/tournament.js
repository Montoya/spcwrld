import { DoubleSide, ExtrudeGeometry, PlaneGeometry, Shape, ShapeGeometry } from 'three'
import { paint, white, check } from './art.js'
import { printed } from './graphics.js'

// Local to the Event Zone, +Z points from the stage to the N64 aisle.
// The front-to-back span and offsets from the seats are estimates.
// Nintendo photos 7 and 8 and 64 Mario Stadium 1:16 give the proportions.
export const tournament = { x: -.93, near: 34.9, span: 12.4, beam: 5.87 }

// Display the top of Nintendo's *photograph* at its original aspect.
// The outline follows the physical perimeter of the sign in that photo.
// Both the image and the uncropped archive view use the same file.
function photoBoard() {
  const face = paint('tournament-photo-8', 582, 531, () => {}, true)
  if (!face.name && typeof Image !== 'undefined') {
    face.name = 'photo-8'
    const prepare = face.onBeforeRender
    face.onBeforeRender = () => {
      prepare()
      const img = new Image()
      img.onload = () => {
        const ctx = face.map.image.getContext('2d')
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(img, 151, 11, 194, 177, 0, 0, 582, 531)
        face.map.needsUpdate = true
      }
      img.src = import.meta.env.BASE_URL + 'references/8.jpg'
    }
  }
  const outline = new Shape()
  outline.moveTo(21, 0)
  outline.lineTo(19, 19)
  outline.bezierCurveTo(-20, 74, 13, 140, 77, 151)
  outline.bezierCurveTo(82, 181, 119, 184, 126, 153)
  outline.bezierCurveTo(196, 135, 217, 49, 151, 3)
  outline.lineTo(139, 0)
  outline.closePath()
  const front = new ShapeGeometry(outline, 36)
  const { position, uv } = front.attributes
  for (let i = 0; i < uv.count; i++) uv.setXY(i, position.getX(i) / 194, position.getY(i) / 177)
  const back = new ExtrudeGeometry(outline, { bevelEnabled: false, curveSegments: 36, depth: 1 })
  return { front, back, face }
}

// A single gently folded piece of cloth, held at the pole edge. Vary the
// angle of each mounting to match the flags caught at different angles.
function cloth() {
  const geo = new PlaneGeometry(1, 1, 24, 10)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + .5, y = p.getY(i)
    p.setXYZ(i, u * 1.94, y * 1.28 - .285 * u * u + .081 * Math.sin(5 * u),
      (.07 + .108 * u) * u * Math.sin(11 * u + 1.34 * y))
  }
  geo.computeVertexNormals()
  const material = check().clone()
  material.side = DoubleSide
  return { geo, material }
}

export function tournamentGate(b, halo) {
  const { box, pole, rod, block, local, panel, item, stop, shadow } = b
  const { x, near, span, beam } = tournament
  const r = span / 2, half = Math.PI / 2
  const metal = '#eff0f1', trim = '#abaeb6', base = '#777a84'
  const flag = cloth(), photo = photoBoard()
  const title = printed('race-title', 3.79)
  const legend = printed('race-legend', 7.05)
  const plinth = new Shape()
  plinth.moveTo(-2.44, 0)
  plinth.lineTo(-1.97, .764)
  plinth.lineTo(1.97, .764)
  plinth.lineTo(2.44, 0)
  plinth.closePath()
  const wedge = new ExtrudeGeometry(plinth, { depth: .24, bevelEnabled: false })

  function tower(a, d, k) {
    local(a, 0, d, 0, () => {
      box(0, .053, 0, 1.012, .106, 1.012, base)
      shadow(0, 0, 2.9, 2.4)
      block(0, 0, 1.012, 1.012)
      for (const i of [-1, 1]) for (const j of [-1, 1]) {
        pole(i * .352, beam / 2, j * .352, .084, beam, metal)
        pole(i * .352, .22, j * .352, .129, .26, trim)
      }
      for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
        const h = .558 + .97 * i
        box(0, h, s * .352, .71, .052, .061, metal)
        box(s * .352, h, 0, .061, .052, .71, metal)
      }
      box(0, beam + .075, 0, .928, .944, .928, metal)
      const angle = (a < 0 ? Math.PI : 0) + [.87, -.38, -.75, .6][k]
      local(0, beam + .53, 0, angle, () => {
        rod([0, 0, 0], [.245, 2.89, 0], .046, metal)
        pole(.245, 2.89, 0, .088, .1, white)
        item(flag.geo, .18, 2.134, 0, 1, 1, 1, flag.material, 0, 0, -.084)
      })
    })
  }

  // Four open, white lattice faces. The second title is visible beyond
  // the first one at 1:16. Repeat the detail on the obscured side.
  function side() {
    for (const face of [-1, 1]) for (const up of [-1, 1])
      box(0, up * .343, face * .292, span - .91, .065, .065, metal)
    const length = span - .92
    for (let j = 0; j < 18; j++) {
      const a = -length / 2 + j * length / 18
      const h = (j % 2 ? 1 : -1) * .341
      for (const z of [-.292, .292])
        rod([a, h, z], [a + length / 18, -h, z], .055, metal, 'box')
      if (j % 2) box(a, h, 0, .052, .052, .583, metal)
    }
    box(0, 0, 0, 6.13, .886, .738, metal)
    item(wedge, 0, .435, -.12, 1, 1, 1, metal)
    box(0, 1.751, 0, 4.51, 1.169, .269, metal)
    // The solid edge and separate faces keep the lightbox legible from
    // below and avoid z-fighting on shallow approaches.
    for (const s of [-1, 1]) {
      panel(0, 0, s * .379, 6.106, .868, legend, s < 0 ? Math.PI : 0)
      panel(0, 1.751, s * .144, 4.488, 1.154, title, s < 0 ? Math.PI : 0)
      box(s * 1.49, 1.371, -.169, .049, 1.859, .045, trim)
      rod([s * 3.278, .33, .137], [s * 3.278, .62, .418], .039, trim)
      pole(s * 3.278, .6, .452, .207, .303, '#575a68', -.56, 0, s * .61)
      pole(s * 3.355, .516, .515, .177, .016, '!#fffbdb', -.56, 0, s * .61)
      halo(s * 3.37, .5, .538, .56)
    }
    // Align the lower edge with the lightbox just as in photo 8.
    const scale = 2.853 / 194
    item(photo.back, -1.4265, 2.317, -.058, scale, scale, .115, '#c7c5be')
    item(photo.front, -1.4265, 2.317, .067, scale, scale, 1, photo.face)
    box(0, 3.327, -.087, .105, 1.998, .06, trim)
    pole(0, -.61, 0, .297, .372, '#161821')
    pole(0, -.806, 0, .24, .036, '!#fffbe2')
    halo(0, -.847, 0, .761)
  }

  local(x, 0, near - r, 0, () => {
    for (let i = 0; i < 4; i++) {
      tower(i % 2 ? r : -r, i >= 2 ? -r : r, i)
      const yaw = i * half
      local(Math.sin(yaw) * r, beam, Math.cos(yaw) * r, yaw, side)
    }
  })
  stop(x, near + 1.6, {
    key: 'tournament', title: 'Mario Kart 64 tournament', jp: '勝ち抜きトーナメントバトル  /  Event Zone',
    text: 'Look through the white truss to the stage. Nintendo advertised a knockout tournament for November 23 and a public recording of 64 Mario Stadium for November 24. The camera passes the flags at 1:16. The frame’s dimensions and its distance from the seats are estimates.',
    refs: ['gantry', 'tournament', 'stadium', 'photos', 'guide']
  }, 9.85)
}
