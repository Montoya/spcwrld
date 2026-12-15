import { Shape } from 'three'
import { casting, outline } from './moulding.js'
import { transfer } from './graphics.js'
import { paint } from './art.js'

// Approximate dimensions in millimetres. See RESEARCH.md for the Japanese
// SHVC-001, SHVC-005 and MGB-001 photographs used to shape the mouldings.
const half = Math.PI / 2
const white = '#e3e1d9',
  grey = '#b4b3b3',
  graphite = '#535562',
  black = '#252631'
const front = '#d7d6cf',
  seam = '#777781',
  hole = '#11121b'
const ink = '#242739'
const nintendo = (color) => transfer('nintendo', color, [0.116, 0.193, 0.77, 0.617])
const superFamicom = (color) => transfer('sfc', color, [0.218, 0.172, 0.782, 0.387])

// Small silk-screened legends only. The cabinet and handheld displays use
// the same photographed or recorded material as the rest of the show.
function legends(id, w, h, entries, color = ink) {
  const material = paint('legends:' + id, 1024, Math.ceil((1024 * h) / w), (c, width, height) => {
    c.translate(width / 2, height / 2)
    c.scale(width / w, height / h)
    c.fillStyle = color
    c.textBaseline = 'middle'
    c.textAlign = 'center'
    for (const [text, x, y, size, max] of entries) {
      c.font = 'bold ' + size + 'px Arial, sans-serif'
      c.fillText(text, x, -y, max)
    }
  })
  material.alphaTest = 0.22
  return material
}

function cross(radius, arm) {
  const p = new Shape(),
    r = radius,
    a = arm,
    k = 0.86
  p.moveTo(-a + k, r)
  for (let j = 0; j < 4; j++) {
    const x = Math.cos(j * half),
      y = Math.sin(j * half)
    const v = (s, t) => [s * x + t * y, t * x - s * y]
    p.lineTo(...v(a - k, r))
    p.quadraticCurveTo(...v(a, r), ...v(a, r - k))
    p.lineTo(...v(a, a + k))
    p.quadraticCurveTo(...v(a, a), ...v(a + k, a))
    p.lineTo(...v(r - k, a))
    p.quadraticCurveTo(...v(r, a), ...v(r, a - k))
  }
  p.closePath()
  return p
}
function dPad(c, x, y, z, r, arm) {
  c.shape(x, y, z, cross(r + 0.55, arm + 0.52), 0.33, 0, hole, 3)
  c.shape(x, y, z + 0.15, cross(r, arm), 2.95, 0.62, '#2d2e36', 4)
  c.fine(() => {
    c.turn(
      x,
      y,
      z + 3.11,
      [
        [1.82, 0],
        [1.57, 0.12],
        [1.11, 0.05],
        [0, 0],
      ],
      '#171923',
      20
    )
    for (let i = 0; i < 4; i++) {
      const a = i * half
      c.plate(
        x + Math.sin(a) * r * 0.68,
        y + Math.cos(a) * r * 0.68,
        z + 3.14,
        1,
        r * 0.37,
        0.08,
        0.48,
        '#41424b',
        0,
        -a
      )
    }
  })
}
function button(c, x, y, z, r, color) {
  c.disk(x, y, z, r + 0.53, 0.18, hole, 26)
  c.turn(
    x,
    y,
    z + 0.1,
    [
      [r, 0],
      [r, 1.7],
      [r - 0.1, 2.15],
      [r - 0.44, 2.54],
      [r - 1.05, 2.75],
      [0, 2.84],
    ],
    color,
    30
  )
}
function functionKeys(c, x, y, z, scale, angle) {
  for (const sign of [-1, 1]) {
    c.plate(sign * x, y, z, 12 * scale, 5.3 * scale, 0.2, 2.65, hole, 0, angle)
    c.plate(sign * x, y, z + 0.09, 11.2 * scale, 4.54 * scale, 1.7, 2.27 * scale, '#41424a', 0.65, angle)
  }
}
function padCasting() {
  const c = casting()
  // A single continuous double-lobed case, with the shallow waist between
  // the grips drawn into the outline of both halves.
  const s = new Shape()
  s.moveTo(-42, 29)
  s.bezierCurveTo(-65, 29, -72, 12, -72, -1)
  s.bezierCurveTo(-72, -19, -57, -31, -42, -31)
  s.bezierCurveTo(-31, -31, -27, -24, -17, -24)
  s.lineTo(17, -24)
  s.bezierCurveTo(27, -24, 31, -31, 42, -31)
  s.bezierCurveTo(57, -31, 72, -19, 72, -1)
  s.bezierCurveTo(72, 12, 65, 29, 42, 29)
  s.lineTo(-42, 29)
  c.shape(0, 0, -9.5, s, 9, 3.6, '#c1c0ba', 10)
  c.shape(0, 0, -0.6, s, 1.5, 0, seam, 8)
  c.shape(0, 0, 0.45, s, 9.4, 2.8, front, 12)
  for (const side of [-1, 1]) {
    c.plate(39 * side, 27.3, -1.9, 32, 6.9, 7.1, 3.2, '#aaa9a4', 1.45, -0.054 * side)
  }
  c.disk(0, 27.3, 0.3, 3.65, 7.5, black, 16, -half)
  // The right field is printed dark grey. The two diagonal recesses
  // run from Y to X and B to A, nested under four separate caps.
  c.disk(42, -1, 9.83, 26.15, 0.16, '#6c707a', 54)
  for (const side of [-1, 1]) {
    c.plate(42 + side * 6.85, -1 - side * 6.85, 9.96, 32.25, 13.05, 0.38, 6.5, front, 0, Math.PI / 4)
  }
  for (const [x, y, color] of [
    [13.7, 0, '#dd1826'],
    [0, 13.7, '#1244d2'],
    [-13.7, 0, '#00825a'],
    [0, -13.7, '#ffbe13'],
  ]) {
    button(c, 42 + x, -1 + y, 10.33, 5.46, color)
  }
  c.turn(
    -42,
    -1,
    9.85,
    [
      [17.72, 0],
      [17.44, 0.23],
      [17.08, 0.16],
      [16.84, 0],
    ],
    '#969590',
    46
  )
  dPad(c, -42, -1, 9.88, 13, 4.21)
  functionKeys(c, 8.12, -5.1, 9.88, 1, 0.583)
  c.fine(() => {
    for (let k = 0; k < 3; k++) c.disk(0, 29.6 + k * 1.65, 0.3, 3.83, 0.68, '#4c4c52', 20, -half)
  })
  return c.finish()
}
const joypad = padCasting()

function consoleCasting() {
  const c = casting()
  // SHVC-001. Rounded lower enclosure, central seam and stepped top.
  for (const x of [-73, 73]) for (const y of [-91, 91]) c.disk(x, y, 0, 9, 3, graphite, 16)
  c.plate(0, 0, 2, 198, 239, 26, 18, '#aaa9a8', 6)
  c.plate(0, 0, 27, 197, 239, 2.3, 17, seam)
  c.plate(0, 0, 28.5, 198, 239, 27, 18, '#cac9c5', 5.4)
  c.plate(0, 0, 53, 190, 232, 10, 14, front, 4.8)
  c.plate(0, 9, 62.9, 158, 166, 1.86, 10, seam)
  c.plate(0, 9, 64.24, 156.9, 164.6, 3.54, 9.3, '#a5a6a6', 1.6)
  // Cart socket, flush dust flaps and a grey Japanese cartridge.
  c.plate(0, 30, 67.66, 134, 25.7, 1.93, 11.2, graphite, 0.73)
  c.plate(0, 30, 69.32, 123.8, 21.9, 0.68, 9.9, black)
  c.plate(0, 39.7, 69.85, 110, 3.1, 1.1, 1.5, seam)
  c.plate(0, 20, 69.85, 110, 3.35, 1.1, 1.6, seam)
  c.plate(0, 38.15, 90, 109, 54, 16.3, 5.2, '#c2c1c1', 2.3, 0, half)
  c.plate(0, 22.11, 91.28, 107, 49, 1.9, 4.2, '#aaaaad', 0.8, 0, half)
  // No fabricated cartridge artwork. A plain recessed label bed.
  c.plate(0, 20.14, 95, 83, 35, 0.37, 3, seam, 0, 0, half)
  c.plate(0, 19.85, 95, 81.6, 33.96, 0.52, 2.4, '#cfcec7', 0, 0, half)
  // Power switch, eject paddle and reset button.
  for (const x of [-49, 49]) {
    c.plate(x, -42.4, 67.7, 27.3, 38, 1.35, 4, white, 0.6)
    c.plate(x, -42.4, 68.96, 23.9, 34.4, 0.55, 2.6, graphite)
    c.plate(x, -42.4, 69.41, 22.35, 33.18, 1.8, 2.25, '#73757d', 0.66)
  }
  c.plate(-49, -37, 71.12, 20.5, 17, 0.47, 1.85, black)
  c.plate(-49, -33, 71.37, 21.36, 8.1, 6.6, 1.8, '#3e404a', 1.23)
  c.plate(0, -42.4, 67.67, 57, 36, 1.78, 5, graphite)
  c.plate(0, -42.4, 69.25, 54.4, 34.4, 6.3, 4.26, grey, 2.8)
  c.plate(64, -96, 62.94, 9.8, 4.6, 1.32, 1.95, '#757579', 0.46)
  c.plate(64, -96, 64.19, 7.6, 2.84, 0.56, 1.4, '#ff3b2b')
  // Front plate and controller sockets, one with a period plug fitted.
  c.plate(0, -118, 28, 149, 33, 3.4, 15, '#b5b5b7', 0.9, 0, half)
  for (const x of [-34, 34]) {
    c.plate(x, -121.36, 28, 41.25, 17.8, 1.2, 5.6, seam, 0, 0, half)
    c.plate(x, -122.38, 28, 39.05, 15.2, 0.72, 4.9, hole, 0, 0, half)
  }
  c.plate(-34, -122.93, 28, 42, 18, 22, 3, black, 1.9, 0, half)
  c.disk(-34, -143.97, 28, 5.17, 11, black, 20, half)
  c.fine(() => {
    // Seven contacts separated into groups of four and three.
    for (const [x, width] of [
      [26.68, 22],
      [45.3, 14.64],
    ])
      c.plate(x, -123, 28, width, 10.7, 0.75, 2.35, front, 0, 0, half)
    for (const x of [19, 24, 29, 34, 40.3, 45.1, 49.8]) c.disk(x, -123.7, 28, 1.71, 0.41, black, 12, half)
    for (const x of [-62.6, 62.6]) c.disk(x, -121.36, 28, 4.6, 0.51, '#c5c6c5', 16, half)
    for (const s of [-1, 1]) {
      for (const [y, l] of [
        [103, 21.5],
        [-93, 38],
      ])
        c.plate(s * 73.4, y, 63, 0.61, l, 0.11, 0, '#878684')
      for (let i = 0; i < 6; i++) c.plate(s * 47.4, 20.25, 76 + i * 3, 6, 1.32, 1.54, 0.6, grey, 0, 0, half)
    }
    for (let k = 0; k < 4; k++) {
      c.plate(-49, -35.34 + k * 1.53, 77.8, 16.96, 0.62, 0.64, 0.28, '#60626c')
      c.disk(-34, -145.73 - k * 2.51, 28, 5.5, 1.34, graphite, 18, half)
      c.plate(-34, -128 - k * 3, 36.8, 35, 1.5, 0.75, 0.62, '#454550')
    }
  })
  return c.finish()
}
const consoleBody = consoleCasting()
function cordCasting() {
  const c = casting()
  c.tube(
    [
      [-0.0517, 1.0626, 1.685],
      [-0.0517, 1.0627, 1.702],
      [-0.063, 1.056, 1.719],
      [-0.075, 1.05, 1.701],
      [-0.064, 1.068, 1.69],
      [-0.026, 1.08, 1.689],
      [-0.006, 1.085, 1.702],
      [0, 1.078, 1.729],
    ],
    0.004,
    black,
    38
  )
  return c.finish()
}
const cord = cordCasting()

function pocketCasting() {
  const c = casting()
  // The Pocket's only long corner is at the speaker. The battery cover
  // and the narrower back shell sit behind the centre seam.
  c.shell(() => {
    c.shape(0, 0, -12.4, outline(77.2, 127.3, 5.45, 16.25), 11.95, 3.1, '#d8d8dd', 9)
    c.shape(0, 0, 0.05, outline(77.6, 127.6, 5.6, 16.42), 12.45, 2.74, '#ffffff', 10)
    c.plate(-3, -38, -13.24, 59, 35, 2.86, 3.8, '#babac1', 1)
  })
  c.shape(0, 0, -0.55, outline(76.75, 126.9, 5.19, 16.1), 0.72, 0, graphite, 7)
  // The 1996 first run has no LED. The silver version has its own lens.
  c.plate(0, 30, 12.42, 70.2, 59.7, 0.8, 2.9, graphite, 0.32)
  c.plate(0, 30, 13.16, 69.73, 59.26, 0.29, 2.72, '#191b25')
  c.plate(0, 30.75, 13.48, 50.15, 45.71, 0.29, 0.94, '#080d15')
  c.plate(0, 30.75, 13.76, 48.1, 43.7, 0.27, 0.81, '#6e7569')
  dPad(c, -20.3, -18.87, 12.58, 10.52, 3.7)
  for (const a of [-1, 1]) button(c, 20.75 + a * 7.3, -18.25 + a * 3.98, 12.58, 5.25, '#34323e')
  functionKeys(c, 6.84, -43.2, 12.6, 0.87, 0.352)
  // Volume, contrast, link port, power slider and headphone socket.
  for (const side of [-1, 1]) {
    c.disk(34.18 * side, 30, -1.41, 5.38, 3.74, black, 26)
    c.fine(() => {
      for (let j = -5; j <= 5; j++) {
        const a = j * 0.174
        c.disk((34.18 + Math.cos(a) * 5.27) * side, 30 + Math.sin(a) * 5.27, -1.5, 0.28, 3.92, seam, 7)
      }
    })
  }
  c.plate(-20, 62.5, 1.64, 15, 6, 1.33, 1.52, graphite, 0, 0, -half)
  c.plate(-23, 63.7, 1.65, 8.1, 4.4, 2.12, 0.94, black, 0.39, 0, -half)
  c.plate(38.52, 45, 1.24, 7.52, 10.76, 0.87, 1.41, seam, 0, 0, 0, half)
  c.plate(39.28, 45, 1.24, 5.3, 8.7, 0.41, 0.85, hole, 0, 0, 0, half)
  c.disk(3, -63.4, -1.1, 3.9, 1.15, graphite, 21, half)
  c.disk(3, -64.49, -1.1, 2.74, 0.34, black, 19, half)
  c.fine(() => {
    for (let j = -3; j <= 3; j++)
      for (let i = -3; i <= 3; i++) {
        if (i * i + j * j > 13) continue
        c.disk(24.43 + 2.31 * i, -45.24 + 2.31 * j, 12.51, 0.694, 0.12, '#252838', 10)
      }
  })
  return c.finish()
}
const pocket = pocketCasting()
function lensCasting() {
  const c = casting()
  c.plate(0, 30, 13.45, 69.25, 58.75, 0.17, 2.68, '#b9bac0')
  return c.finish()
}
const silverLens = lensCasting()
// Silver, red and blue are pictured together in the Space World booklet.
const colours = ['#c7cace', '#bd273e', '#2860be']

export function classicHardware(b, cover) {
  const { round, local, panel, detail } = b
  function sfcPad(x, y, z) {
    // Inclined captive rest on both the handheld wall and the SFC desks.
    round(x, y - 0.033, z, 0.154, 0.032, 0.086, '#565962')
    round(x, y - 0.024, z - 0.007, 0.164, 0.014, 0.081, '#42444b', 0.35)
    local(
      x,
      y,
      z,
      0,
      () => {
        b.lod(
          12,
          () => joypad(b),
          () => {
            // At this distance the thumb buttons occupy about one pixel.
            b.box(0, 1, 0, 84, 52, 15, front)
            for (const side of [-1, 1]) b.pole(42 * side, -1, 0, 59, 18, front, half)
            b.pole(42, -1, 9.1, 50, 1, graphite, half)
            for (const roll of [0, half]) b.box(-42, -1, 10.4, 8, 26, 3, black, 0, 0, roll)
          }
        )
        detail(5.75, () => {
          panel(-17.7, 18.45, 10.03, 9.11, 6.52, transfer('sfc-mark', ink))
          panel(-0.12, 19.45, 10.05, 23.8, 4.72, nintendo(ink))
          panel(2.75, 14.04, 10.05, 29.55, 2.96, superFamicom(ink))
          panel(
            0,
            -13.3,
            10.09,
            34,
            4,
            legends('select', 34, 4, [
              ['SELECT', -8.22, 0, 2.52, 12],
              ['START', 8.24, 0, 2.52, 12],
            ])
          )
          panel(
            42,
            -1,
            10.21,
            50,
            50,
            legends(
              'abxy',
              50,
              50,
              [
                ['A', 22.83, 0, 3.6, 4],
                ['B', 0, -22.83, 3.6, 4],
                ['X', 0, 22.83, 3.6, 4],
                ['Y', -22.83, 0, 3.6, 4],
              ],
              white
            )
          )
        })
      },
      0.00212,
      -1.22
    )
  }
  function sfc() {
    round(0, 1.012, 1.452, 0.396, 0.017, 0.409, '#363746')
    local(
      0,
      1.02,
      1.452,
      0,
      () => {
        b.lod(
          14,
          () => consoleBody(b),
          () => {
            b.round(0, 0, 32, 198, 239, 61, front)
            b.box(0, 9, 64, 157, 165, 6, grey)
            b.box(0, 30, 91, 109, 17, 52, front)
            b.box(0, -118, 28, 142, 5, 19, seam)
            for (const side of [-1, 1]) b.box(49 * side, -42, 69, 25, 36, 5, graphite)
          }
        )
        detail(6, () => {
          panel(58, 73, 68.01, 23.55, 16.84, transfer('sfc-mark'))
          panel(-45, -87.32, 63.22, 39.23, 7.7, nintendo(ink))
          panel(-34.92, -96.46, 63.23, 59.52, 5.6, superFamicom(ink))
          panel(
            0,
            -52,
            71.49,
            128,
            7,
            legends(
              'switch',
              128,
              7,
              [
                ['POWER', -49, 0, 3.95, 16],
                ['RESET', 49, 0, 3.95, 16],
              ],
              white
            )
          )
          panel(0, -50, 75.8, 38, 7, legends('eject', 38, 7, [['EJECT', 0, 0, 4.14, 23]], white))
          panel(0, 19.03, 95, 28, 6.9, transfer('nintendo', '#83838c'), 0, half)
        })
      },
      0.00152,
      -half
    )
    cover(0, 1.02, 1.467, 0.382, 0.199, 0.422)
    detail(11, () => cord(b))
    sfcPad(0, 1.052, 1.794)
  }
  function gb(x, y, z, i, image) {
    const n = i % colours.length,
      col = colours[n]
    round(x, 1.016, z, 0.17, 0.026, 0.194, '#454850')
    round(x, 1.062, z - 0.039, 0.068, 0.092, 0.062, '#4f515c')
    round(x, y - 0.024, z - 0.032, 0.104, 0.158, 0.027, '#313440', -0.61)
    local(
      x,
      y,
      z,
      0,
      () => {
        b.lod(
          11,
          () => {
            pocket(b, col)
            if (n === 0) silverLens(b)
          },
          () => {
            b.round(0, 0, 0, 77.6, 127.6, 25, col)
            b.box(0, 30, 13.1, 70, 59, 1, graphite)
          }
        )
        // Same live texture as its demonstration monitor, seen through an LCD.
        b.item('panel', 0, 30.75, 14.17, 47.2, 42.48, 1, image, 0, 0, 0, '#c0c7be')
        detail(5, () => {
          const color = n === 0 ? ink : '#dde1e8'
          panel(0, -5.66, 12.76, 20, 4.93, transfer('nintendo', color))
          panel(-6.28, 4.28, 13.88, 35.64, 4.03, transfer('pocket', n === 0 ? ink : '#dadde4'))
          panel(
            0,
            -50.19,
            12.81,
            28,
            4,
            legends(
              'portable' + color,
              28,
              4,
              [
                ['SELECT', -6.87, 0, 2, 11],
                ['START', 6.87, 0, 2, 11],
              ],
              color
            )
          )
          panel(
            20.75,
            -21,
            12.81,
            25,
            23,
            legends(
              'buttons' + color,
              25,
              23,
              [
                ['B', -7.3, -8.8, 2.5, 3],
                ['A', 7.3, -0.82, 2.5, 3],
              ],
              color
            )
          )
        })
      },
      0.00178,
      -0.61
    )
  }
  return { sfc, sfcPad, gb }
}
