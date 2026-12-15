// Shared dimensions for the box trusses. Keep the four posts of each
// upright centered under the two pairs of longitudinal rails.
const rise = .26, depth = .17
const silver = '#d4d8e4', steel = '#8996ab'

export function rigging({ local, box, pole, rod }) {
  function truss(x, y, z, length, yaw = 0, gauge = .06) {
    local(x, y, z, yaw, () => {
      for (const h of [-rise, rise]) for (const d of [-depth, depth]) {
        box(0, h, d, length - gauge, gauge, gauge, silver)
      }
      // End plates belong to the two endpoints, independent of bracing
      // pitch. Mirror the intermediate plates around the beam’s center.
      const span = length - gauge
      const count = 2 * Math.ceil(span / 1.3)
      for (const end of [-1, 1]) {
        box(end * span / 2, 0, 0, gauge, rise * 2, depth * 2, steel)
      }
      const faces = length > 24 ? [depth] : [depth, -depth]
      for (let i = 0; i < count; i++) {
        const a = span * (i / count - .5), h = i % 2 ? rise : -rise
        for (const d of faces) rod([a, h, d], [a + span / count, -h, d], gauge * .8, silver, 'box')
        if (i && i % 2 === 0) box(a, 0, 0, gauge, rise * 2, depth * 2, steel)
      }
    })
  }

  // The left corner of the Human booth photo shows braces on both
  // visible faces. The opposite upright and the hidden faces are inferred.
  function tower(x, bottom, top, z, halfWidth, bays, gauge) {
    const height = top - bottom
    for (const facing of [-1, 1]) {
      for (const side of [-1, 1]) {
        pole(x + side * halfWidth, bottom + height / 2, z + facing * depth, gauge, height, silver)
      }
      for (let i = 0; i < bays; i++) {
        const a = bottom + height * i / bays, b = bottom + height * (i + 1) / bays
        const s = i % 2 ? 1 : -1
        const p = x + facing * halfWidth, q = z + facing * depth
        rod([x + s * halfWidth, a, q], [x - s * halfWidth, b, q], gauge * .68, silver, 'box')
        rod([p, a, z + s * depth], [p, b, z - s * depth], gauge * .68, silver, 'box')
      }
    }
    for (const y of [bottom, top]) box(x, y, z, halfWidth * 2 + gauge, .036, depth * 2 + gauge, steel)
  }

  return { truss, tower }
}
