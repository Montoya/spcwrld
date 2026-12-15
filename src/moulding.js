import * as T from 'three'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

// Model in millimeters with the control surface in XY and +Z toward the
// visitor. All occurrences of a part share a single, colored static mesh.
const plastic = new T.MeshPhongMaterial({ vertexColors: true, specular: 0x37373e, shininess: 35 })
const half = Math.PI / 2
export function outline(w, h, r, corner = r) {
  const s = new T.Shape(),
    x = w / 2,
    y = h / 2
  s.moveTo(-x + r, -y)
  s.lineTo(x - corner, -y)
  s.quadraticCurveTo(x, -y, x, -y + corner)
  s.lineTo(x, y - r)
  s.quadraticCurveTo(x, y, x - r, y)
  s.lineTo(-x + r, y)
  s.quadraticCurveTo(-x, y, -x, y - r)
  s.lineTo(-x, -y + r)
  s.quadraticCurveTo(-x, -y, -x + r, -y)
  return s
}

// Extrude inward from the dimensioned outline. The two end planes remain
// at z=0 and z=depth, independent of the treatment of the edge.
function solid(s, depth, r, steps) {
  const g = new T.ExtrudeGeometry(s, {
    depth: depth - 2 * r,
    bevelEnabled: r > 0,
    bevelSize: r,
    bevelThickness: r,
    bevelOffset: -r,
    bevelSegments: r > 1 ? 4 : 2,
    curveSegments: steps,
  })
  g.translate(0, 0, r)
  if (!r) return g
  g.deleteAttribute('uv')
  g.deleteAttribute('normal')
  const smooth = mergeVertices(g, 0.001)
  smooth.computeVertexNormals()
  return smooth
}
export function casting() {
  const elements = new Map()
  let layer = 'body'
  function group(name, cb) {
    const prev = layer
    layer = name
    cb()
    layer = prev
  }
  const fine = (cb) => group('fine', cb)
  const shell = (cb) => group('shell', cb)
  function add(g, x, y, z, color, roll = 0, pitch = 0, yaw = 0) {
    if (roll) g.rotateZ(roll)
    if (pitch) g.rotateX(pitch)
    if (yaw) g.rotateY(yaw)
    g.translate(x, y, z)
    g.deleteAttribute('uv')
    const c = new T.Color(color)
    const colors = new Float32Array(g.getAttribute('position').count * 3)
    for (let i = 0; i < colors.length; i += 3) c.toArray(colors, i)
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    if (!elements.has(layer)) elements.set(layer, [])
    elements.get(layer).push(g.index ? g : g.setIndex(Array.from({ length: colors.length / 3 }, (_, i) => i)))
  }
  function plate(x, y, z, w, h, d, corner, color, bevel = 0, roll = 0, pitch = 0, yaw = 0) {
    const g = corner
      ? solid(outline(w, h, corner), d, bevel, corner > 2 ? 6 : 3)
      : new T.BoxGeometry(w, h, d).translate(0, 0, d / 2)
    add(g, x, y, z, color, roll, pitch, yaw)
  }
  function shape(x, y, z, s, depth, bevel, color, steps = 9, roll = 0) {
    add(solid(s, depth, bevel, steps), x, y, z, color, roll)
  }
  function disk(x, y, z, r, depth, color, segments = 26, pitch = 0, yaw = 0) {
    const g = new T.CylinderGeometry(r, r, depth, segments).rotateX(half).translate(0, 0, depth / 2)
    add(g, x, y, z, color, 0, pitch, yaw)
  }
  function turn(x, y, z, profile, color, sides = 40) {
    const g = new T.LatheGeometry(
      profile.map((v) => new T.Vector2(...v)),
      sides
    )
    add(g.rotateX(half), x, y, z, color)
  }
  function tube(path, r, color, count) {
    const curve = new T.CatmullRomCurve3(path.map((p) => new T.Vector3(...p)))
    const g = new T.TubeGeometry(curve, count || path.length * 3, r, 9, false)
    add(g, 0, 0, 0, color)
  }
  function finish() {
    const pieces = [...elements].map(([kind, list]) => [kind, mergeGeometries(list)])
    elements.clear()
    return (b, tint, reach = 6.8) => {
      for (const [kind, g] of pieces) {
        const place = () => b.item(g, 0, 0, 0, 1, 1, 1, plastic, 0, 0, 0, kind === 'shell' ? tint : null)
        if (kind === 'fine') b.detail(reach, place)
        else place()
      }
    }
  }
  return { plate, shape, disk, turn, tube, finish, fine, shell }
}
