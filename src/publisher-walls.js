import { paint, sign, white, ink } from './art.js'
import { printed, wordmark, transfer } from './graphics.js'
import { partnerScreens, publisherDisplays, twistWall, hudsonUpper, humanStill } from './displays.js'

// Wall-mounted sets and lower raked monitors in the two Japanese floor
// reports. These dimensions interpolate between the photos and the plan.
export function publisherWalls(b, kit, surface, stream, counter, pedestal, truss) {
  const { box, round, panel, pole, stop, block, shadow, local } = b
  const silver = '#c8cbd1', charcoal = '#171927', glass = '!#fffdf2'
  const front = -1.94

  function wall(p, color, rear, height = 3.92) {
    box(0, height / 2, -3.32, p.w, height, 2.76, color)
    b.wall(-3.32, p.w, height)
    box(0, .057, front + .012, p.w, .114, .068, charcoal)
    box(0, height - .44, front + .043, p.w, .88, .128, glass)
    box(0, height - .893, front + .04, p.w, .026, .14, silver)
    box(0, height + .019, -3.258, p.w, .038, 2.908, silver)
    for (const side of [-1,1]) {
      const x = (p.w / 2 - .023) * side
      box(x, (height - .91) / 2, front + .023, .046, height - .91, .06, silver)
      if (p.id === 8 && side > 0) continue // Jaleco has its own vertical number board.
      panel(side * (p.w / 2 + .01), height - .47, -2.546, .8, .8,
        sign(String(p.id).padStart(2, '0'), ink, white, 1), side * Math.PI / 2)
    }
    panel(0, height - .51, -4.714, p.w - .34, .8, printed(rear, (p.w - .34) / .8), Math.PI)
    shadow(0, -1.23, p.w * 1.56, 4.32)
    block(0, -2.53, p.w, 4.32)
  }

  function fascia(name, x, y, w, h, paper) {
    panel(x, y, front + .121, w, h, printed(name, w / h, paper))
  }

  function monitor(x, y, width, id, z = front) {
    round(x, y, z + .042, width + .155, width * .75 + .14, .155, charcoal)
    box(x, y, z + .121, width + .062, width * .75 + .053, .027, '#070911')
    surface(x, y, z + .145, width, id)
    box(x + width * .422, y - width * .375 - .048, z + .121, .034, .008, .007, '!#9aea72')
  }

  function station(p, i, x, z = -.28) {
    const [still, platform, displayTitle] = publisherDisplays[p.id][i]
    stop(x, z, { ...p, still, partner: partnerScreens[still], displayTitle, platform, ...stream(still) }, 4.9)
  }

  function portable(p, i, x, color = silver) {
    const [id] = publisherDisplays[p.id][i]
    box(x, 1.523, front + .025, 1.155, 2.994, .05, color)
    panel(x, 2.78, front + .067, .968, .185, sign('ゲームボーイ', ink, white, 5.23))
    monitor(x, 2.149, .906, id, front + .049)
    panel(x, 1.524, front + .069, .805, .144, transfer('gameboy', '#313490'))
    counter(x, 1.011, -.972, partnerScreens[id], .829, 'gb')
    station(p, i, x)
  }

  function tomy(p) {
    // sm9026786 at 3:21 and 64 Mario Stadium at 4:36. The red TOMY
    // lightbox bridges a black, star-speckled divider and a blue GB bank.
    const dark = '#121524', blue = '#81b7df'
    wall(p, dark, 'tomy')
    box(1.54, 1.526, front + .005, 2.478, 3.004, .018, blue)
    for (const x of [-.535, .307, 1.541]) {
      box(x, 1.521, front + .039, .036, 3.02, .079, silver)
    }
    // A single printed face. Never mount the three cropped source
    // photographs here, as their different backgrounds form visible seams.
    fascia('tomy-header', 0, 3.48, p.w - .012, .878, '#fdfbf4')
    // Pinpoints on the wall are physical decoration only. Both pictures
    // on the glass use independently timed frames of the original film.
    b.detail(12, () => {
      for (let i = 0; i < 179; i++) {
        const x = -2.728 + 2.98 * ((i * .618034) % 1)
        const y = .168 + 2.837 * ((i * .478349) % 1)
        const size = [.008, .017, .011, .007, .023][i % 5]
        pole(x, y, front + .008, size, .007, i % 4 ? '#a3a4b2' : glass, Math.PI / 2)
      }
    })
    panel(-.107, 2.085, front + .019, .704, .69, printed('macross-card', 1.02))
    const [id] = publisherDisplays[p.id][0]
    const x = -1.596
    panel(x, 2.827, front + .045, 1.014, .182, wordmark(5.57))
    monitor(x, 2.127, 1.377, id)
    counter(x, 1.012, -.976, partnerScreens[id], .884, 'video')
    station(p, 0, x)
    portable(p, 1, .923, blue)
    portable(p, 2, 2.148, blue)
  }

  function human(p) {
    // Video Games, January 1997, p. 30. The racing picture on the left
    // is smaller. The white console desk and the truss are partly hidden.
    wall(p, '#414047', 'human', 4.674)
    const [id] = publisherDisplays[7][0]
    // The gallery preserves the glare on the prize board in the original
    // PDF. The fascia uses a readable interpretation of the two lines.
    box(-.221, 3.464, front + .058, 3.35, .634, .115, '#242226')
    panel(-.221, 3.464, front + .129, 3.24, .603, printed('human-prize', 5.37, '#211d1c'))
    truss(0, 3.981, front + .331, 6.69, 0, .034)
    box(0, 3.994, front + .552, 2.845, .526, .065, glass)
    panel(0, 3.994, front + .593, 2.416, .35, wordmark(6.9))
    box(-2.503, 3.515, front + .219, .675, .535, .514, '#222024', .13, .245)
    for (const x of [-2.737, -2.272]) pole(x, 3.817, front + .264, .037, .256, charcoal)
    for (const s of [-1, 1]) {
      box(s * 4.39, 1.89, front + .043, 2.196, 3.752, .101, '#dedbd6')
      for (const a of [-.169, .169]) pole(s * 3.17 + a, 1.909, front + .216, .042, 3.807, silver)
      for (let j = 0; j < 9; j++) {
        const x = s * 3.17, dx = j % 2 ? .169 : -.169
        b.rod([x + dx, j * .406 + .083, front + .216],
          [x - dx, (j + 1) * .406 + .083, front + .216], .032, silver)
      }
    }
    monitor(.207, 2.143, 2.466, id)
    monitor(-2.043, 2.488, 1.352, humanStill)
    // Broad white console seen below the displays. The crowd hides the
    // controls. Use the covered Nintendo model in a recessed center tray.
    local(-.193, 0, -1.072, 0, () => {
      const shell = '#e9e7df'
      shadow(0, .074, 4.316, 1.895)
      box(0, .077, -.117, 2.777, .141, .845, '#656670')
      box(0, .397, -.13, 2.735, .656, .798, shell)
      box(0, .72, -.012, 3.044, .274, 1.073, shell)
      box(0, .861, .126, 1.27, .03, .786, charcoal)
      box(0, .991, -.432, 3.03, .378, .234, shell)
      for (const s of [-1,1]) {
        const x = s * 1.089
        round(x, .991, .003, .861, .371, 1.026, shell, .312)
        box(x, 1.12, .238, .601, .023, .086, charcoal, .312)
        for (let j = 0; j < 4; j++) {
          box(x, 1.146 + j * .012, .158 - j * .037, .439, .016, .012, '#87898d', .312)
        }
        round(s * 1.464, .995, .013, .117, .436, 1.031, shell, .312)
        box(s * 1.526, .834, .214, .008, .035, .251, silver, .31)
      }
      kit.display(0, .889, .008, false)
    })
    station(p, 0, .207)
    // The camera facing Tomy shows the reverse side of the Human sign.
    // The height and width of the supports are inferred from that sightline.
    for (const side of [-1, 1]) box(side * 1.438, 5.231, -3.772, .143, 1.178, .143, silver)
    box(0, 6.57, -3.772, 4.74, 1.712, .28, '#f7f5ed')
    for (const side of [-1, 1]) {
      panel(0, 6.57, -3.772 + side * .151, 4.638, 1.68,
        printed('human-front', 2.76, '#fff'), side < 0 ? Math.PI : 0)
    }
  }

  function jaleco(p) {
    // Game Catalogue II at 6:30. The exact position within the
    // stand is uncertain. Match the photographed vertical arrangement.
    wall(p, '#38527c', 'jaleco', 4.16)
    const [id, platform, title] = publisherDisplays[8][0]
    const x = -1.461
    box(x, 2.276, front + .143, 2.102, 3.712, .21, glass)
    panel(x, 3.615, front + .26, 1.772, .482, printed('jaleco-word', 3.68))
    panel(x, 2.587, front + .26, 1.306, 1.298, printed('jaleco-emblem', 1.006))
    // The side-facing panel is visible on the edge of the Human photograph.
    const side = p.w / 2
    box(side - .047, 2.295, -2.32, .119, 2.212, .681, glass)
    panel(side + .024, 3.05, -2.32, .536, .461, sign('8', white, ink, 1.16), Math.PI / 2)
    panel(side + .024, 2.61, -2.32, .605, .166, printed('jaleco-word', 3.64), Math.PI / 2)
    panel(side + .024, 2.154, -2.32, .565, .56, printed('jaleco-emblem', 1.01), Math.PI / 2)
    panel(1.03, 3.72, front + .12, 1.64, .32, transfer('gameboy', '#343494'))
    monitor(1.028, 2.088, 1.796, id)
    local(1.028, 0, -2.45, 0, () => pedestal(platform, id, title, 8))
    station(p, 0, 1.028)
  }

  // Japan, 28 November, 5:43–5:54. A high row of monitors and the
  // raised HUDSON letters are supported by a bare metal frame. Below,
  // vertical lamps and sloping instruction cards divide the desks.
  function hudson(p) {
    const stone = '#454343', frame = '#aeabb0', depth = front + .154
    const marbling = paint('hudson-stone', 256, 256, (ctx, w, h) => {
      ctx.fillStyle = stone
      ctx.fillRect(0, 0, w, h)
      // Mottled grey/brown laminate on the housings in the close-up.
      let seed = 1996
      const next = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296)
      for (let i = 0; i < 5400; i++) {
        ctx.fillStyle = ['#dcc69a1b', '#85827836', '#18171623'][i % 3]
        ctx.beginPath()
        ctx.ellipse(next() * w, next() * h, next() * 6, next() * 2, -.83, 0, Math.PI * 2)
        ctx.fill()
      }
    }, true)
    box(0, 1.506, -3.32, p.w, 3.012, 2.76, stone)
    b.wall(-3.32, p.w, 3.012)
    panel(0, 2.238, -4.716, 4.21, .837, printed('hudson', 5.03), Math.PI)
    panel(0, 1.52, front + .005, p.w, 2.933, marbling)
    box(0, .107, front + .038, p.w, .182, .164, charcoal)
    shadow(0, -1.187, p.w * 1.47, 4.76)
    block(0, -2.52, p.w, 4.39)
    truss(0, 3.175, front + .028, p.w, 0, .034)
    truss(0, 5.116, front, p.w, 0, .04)
    for (const s of [-1, 1]) {
      for (const offset of [-.115, .115]) {
        pole(s * 3.312 + offset, 4.188, front, .049, 2.449, frame)
      }
      for (let j = 0; j < 8; j++) {
        const start = 3.16 + j * .262, x = s * 3.312, dx = j % 2 ? .115 : -.115
        b.rod([x + dx, start, front], [x - dx, start + .262, front], .025, frame)
      }
      panel(s * (p.w / 2 + .012), 2.5, -2.657, .784, .784, sign('12', ink, white, 1), s * Math.PI / 2)
    }
    // Preserve the transparent outlines of the corporate mark. The
    // supplied SVG has a centered 757.5685 by 150 view in a 1200 by 800 page.
    const bounds = [.109, .394, .782, .212]
    const raised = transfer('hudson-sign', '#fff8ed', bounds)
    panel(.028, 5.012, front + .232, 5.704, 1.031, raised)
    panel(.013, 5.055, front + .268, 5.704, 1.031, raised)
    panel(0, 5.089, front + .294, 5.704, 1.031, transfer('hudson-sign', '', bounds))
    box(0, 3.455, front - .145, p.w - .197, .05, .719, frame)
    // The broadcast shows the upper tier obliquely. Count and feeds inferred.
    hudsonUpper.forEach((id, i) => {
      const x = (i - 2) * 1.266
      box(x, 3.829, front - .217, 1.003, .702, .495, charcoal)
      monitor(x, 3.824, .761, id, front + .018)
    })
    for (const x of [-3.568, -1.194, 1.194, 3.568]) {
      box(x, 1.615, front + .137, .278, 2.712, .338, '#242326')
      for (let j = 0; j < 7; j++) {
        const y = .989 + j * .29
        pole(x, y, front + .33, .208, .061, '#8b8582', Math.PI / 2)
        pole(x, y, front + .373, .156, .036, glass, Math.PI / 2)
      }
    }
    for (const [i, card] of ['bomb', 'dual', 'soccer'].entries()) {
      const x = (i - 1) * 2.384
      const [id, platform] = publisherDisplays[12][i]
      monitor(x, 1.96, 1.192, id, depth - .115)
      // The information on the original circular light boxes is illegible.
      pole(x, 2.763, front + .068, .569, .106, frame, Math.PI / 2)
      pole(x, 2.763, front + .134, .521, .04, glass, Math.PI / 2)
      panel(x, 2.758, front + .167, .449, .096, printed('hudson', 4.68))
      box(x, .418, -1.44, 1.777, .828, .99, stone)
      local(x, 1.083, -1.454, 0, () => {
        box(0, 0, -.068, 1.736, .809, .141, stone)
        panel(0, 0, .007, 1.721, .803, marbling)
        panel(0, 0, .018, .814, .771, printed('hudson-' + card + '-card', 1.055))
      }, 1, -.764)
      if (platform !== 'video') {
        round(x, .789, -.922, 1.744, .114, .587, frame)
        const cable = [[.27, .843, -1.136], [.232, .867, -.986], [.413, .86, -.89],
          [.205, .862, -.78], [.158, .869, -.949], [.064, .889, -.992], [.002, .882, -.924]]
        for (let j = 1; j < cable.length; j++) {
          const at = ([a, y, z]) => [x + a, y, z]
          b.rod(at(cable[j - 1]), at(cable[j]), .009, charcoal)
        }
        if (platform === 'sfc') kit.sfcPad(x, .909, -.806)
        else kit.pad(x, .916, -.816, .065, -1.34)
      }
      station(p, i, x)
    }
  }

  function bottomUp(p) {
    // The camera looks up from the title card to a set in a plain grey
    // wall. As at Goemon, the covered display unit has no play controls.
    wall(p, '#d8d8d4', 'bottom-up')
    fascia('bottom-up', 0, 3.465, 3.83, .56)
    for (const x of [-1.427,1.427]) box(x, 1.512, front + .013, .039, 3.019, .052, silver)
    box(0, 2.821, front + .064, 1.42, .25, .126, silver)
    panel(0, 2.826, front + .138, 1.385, .233, wordmark(5.94))
    monitor(0, 2.052, 1.479, publisherDisplays[p.id][0][0])
    panel(0, 1.044, front + .024, .785, .746, printed('sumo-card', 1.053))
    box(0, .49, -.843, .875, .98, .632, '#aeb2c1')
    box(0, .992, -.843, .936, .046, .684, white)
    box(0, .057, -.843, .916, .114, .663, charcoal)
    kit.display(0, 1.032, -.842, false, false)
    panel(0, .801, -.518, .779, .158, sign('ビデオ放映中', white, ink, 4.93))
    shadow(0, -.843, 1.928, 1.716)
    station(p, 0, 0)
  }

  function videoSystem(p) {
    wall(p, '#173359', 'video-system')
    fascia('video-system', 0, 3.468, 3.298, .79)
    for (const i of [0,1]) {
      const side = i * 2 - 1, x = side * 1.65
      box(side * (p.w / 2 - .212), 1.513, front + .172, .421, 3.026, .41, '#e9b541')
      monitor(x, 1.931, 1.739, publisherDisplays[p.id][i][0])
      station(p, i, x)
    }
  }
  function japanSystem(p) {
    // At 6:27 the crew looks along the yellow Game Boy wall, then up
    // three stacked monitors. Their exact distance apart is uncertain.
    const yellow = '#e9cd55'
    wall(p, yellow, 'jss-front')
    fascia('jss-front', 0, 3.467, 4.838, .781)
    box(-2.131, 1.516, front + .053, 1.492, 2.942, .18, charcoal)
    for (const [i, id] of twistWall.entries()) {
      monitor(-2.131, .601 + .915 * i, 1.035, id, front + .142)
    }
    station(p, 0, -2.131)
    monitor(-.617, 2.012, 1.103, publisherDisplays[p.id][1][0])
    station(p, 1, -.617)
    panel(-.641, 1.014, front + .046, 1.185, .472, printed('jss', 2.51, yellow))
    panel(-.641, 2.783, front + .046, 1.07, .189, wordmark(5.66))
    for (const [i, art] of ['cham-card','cav-card'].entries()) {
      panel(-.976 + .652 * i, .455, front + .041, .618, .643, printed(art, .961))
    }
    portable(p, 2, .896, yellow)
    portable(p, 3, 2.295, yellow)
    box(1.615, 4.351, front - .027, 2.469, .716, .142, silver)
    for (const x of [.584,2.643]) box(x, 3.939, front, .047, .163, .067, silver)
    panel(1.615, 4.351, front + .051, 2.436, .685, printed('chalvo-word', 3.56))
    // Mount the advertisement on the end panel, facing the cross aisle.
    panel(p.w / 2 + .012, 1.983, -3.32, 2.33, 1.279, printed('chalvo-card', 1.822), Math.PI / 2)
  }

  function banpresto(p) {
    // Famimaga 64, 13 December, p. 14. The photo shows one N64 set and
    // two SFC sets separated by a poster. Desks are below the frame.
    wall(p, '#e1dde6', 'banpresto', 3.749)
    fascia('banpresto-jp', .014, 3.285, 4.04, .455)
    for (const x of [-1.228, .015, 1.165]) box(x, 1.412, front + .018, .027, 2.824, .051, silver)
    const xs = [-1.84, -.607, 1.815]
    panel(.594, 1.684, front + .027, .981, 1.29, printed('banpresto-ad', .76))
    for (const [i, x] of xs.entries()) {
      const [id, platform, name] = publisherDisplays[p.id][i]
      monitor(x, 2.03, .931, id)
      const heading = i ? sign('スーパーファミコン', ink, white, 5.62) : wordmark(5.62)
      panel(x, 2.64, front + .022, .959, .171, heading)
      panel(x, 1.499, front + .022, 1.059, .17, sign(name,white,ink,6.23))
      if (i) local(x, 0, -2.429, 0, () => pedestal(platform, id, name, i))
      station(p, i, x)
    }
  }

  return {3: tomy, 6: banpresto, 7: human, 8: jaleco, 12: hudson, 13: bottomUp, 20: japanSystem, 23: videoSystem, portable}
}
