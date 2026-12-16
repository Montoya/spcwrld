import { hudsonBalloons } from './hudson.js'
import { paint, sign, white, ink } from './art.js'
import { printed, wordmark, transfer, header } from './graphics.js'
import { partnerScreens, publisherDisplays, twistWall, hudsonUpper, humanStill } from './displays.js'

// Wall-mounted sets and lower raked monitors in the two Japanese floor
// reports. These dimensions interpolate between the photos and the plan.
export function publisherWalls(b, kit, surface, stream, counter, pedestal, { truss, tower }, hanger) {
  const { box, round, panel, pole, stop, block, shadow, local } = b
  const silver = '#c8cbd1', charcoal = '#171927', glass = '!#fffdf2'
  const front = -1.94

  function wall(p, color, rear, height = 3.92) {
    box(0, height / 2, -3.32, p.w, height, 2.76, color)
    b.wall(-3.32, p.w, height)
    box(0, .057, front + .023, p.w, .114, .046, charcoal)
    box(0, height - .44, front + .0535, p.w, .88, .107, glass)
    box(0, height - .893, front + .055, p.w, .026, .11, silver)
    box(0, height + .019, -3.258, p.w, .038, 2.908, silver)
    for (const side of [-1,1]) {
      const x = (p.w / 2 - .023) * side
      box(x, (height - .91 + .114) / 2, front + .0265, .046, height - .91 - .114, .053, silver)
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
    const caseWidth = width + .155, caseHeight = width * .75 + .14
    round(x, y, z + .042, caseWidth, caseHeight, .155, charcoal)
    // The moulded corners scale with the casing. Leave space for the rim
    // on larger tubes without enlarging the picture on small sets.
    const glassWidth = Math.min(width, caseWidth * .83)
    const glassHeight = glassWidth * .75
    const rim = caseWidth * .018, trim = '#070911'
    box(x, y, z + .121, glassWidth + 2 * rim, glassHeight + 2 * rim, .012, trim)
    surface(x, y, z + .13, glassWidth, id)
    for (const side of [-1, 1]) {
      box(x + side * (glassWidth + rim) / 2, y, z + .136, rim, glassHeight, .018, trim)
      box(x, y + side * (glassHeight + rim) / 2, z + .136, glassWidth + 2 * rim, rim, .018, trim)
    }
    box(x + glassWidth * .44, y - caseHeight * .469, z + .121, .034, .008, .007, '!#9aea72')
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
    for (const x of [-2.737, -2.272]) pole(x, 3.72, front + .161, .037, .217, charcoal)
    for (const s of [-1, 1]) {
      box(s * 4.39, 1.89, front + .043, 2.196, 3.752, .101, '#dedbd6')
      tower(s * 3.17, .018, 3.721, front + .331, .169, 9, .042)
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
    wall(p, '#38527c', 'jaleco-word', 4.16)
    const [id, platform, title] = publisherDisplays[8][0]
    const x = -1.461
    box(x, 2.276, front + .143, 2.102, 3.712, .21, glass)
    panel(x, 2.91, front + .26, 1.877, 1.927, printed('jaleco', .974))
    // The side-facing panel is visible on the edge of the Human photograph.
    const side = p.w / 2
    box(side - .047, 2.295, -2.32, .119, 2.212, .681, glass)
    panel(side + .024, 3.05, -2.32, .536, .461, sign('8', white, ink, 1.16), Math.PI / 2)
    panel(side + .024, 2.34, -2.32, .626, .644, printed('jaleco', .974), Math.PI / 2)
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
    truss(0, 3.175, front, p.w, 0, .034)
    truss(0, 5.116, front, p.w, 0, .04)
    hudsonBalloons(b, front, hanger)
    for (const s of [-1, 1]) {
      tower(s * 3.312, 3.435, 4.856, front, .115, 5, .044)
      panel(s * (p.w / 2 + .012), 2.5, -2.657, .784, .784, sign('12', ink, white, 1), s * Math.PI / 2)
    }
    // Preserve the transparent outlines of the corporate mark. The
    // supplied SVG has a centered 757.5685 by 150 view in a 1200 by 800 page.
    const bounds = [.109, .394, .782, .212]
    const raised = transfer('hudson-sign', '#fff8ed', bounds)
    panel(.028, 5.012, front + .194, 5.704, 1.031, raised)
    panel(.013, 5.055, front + .211, 5.704, 1.031, raised)
    panel(0, 5.089, front + .226, 5.704, 1.031, transfer('hudson-sign', '', bounds))
    box(0, 3.455, front - .145, p.w - .197, .05, .719, frame)
    // Club Nintendo México, p. 26, describes clips but supplies no frame.
    box(0, 3.167, front + .179, 2.13, .32, .056, frame)
    panel(0, 3.167, front + .214, 2.08, .276, sign('ボンバーマン64  映像紹介', ink, white, 7.54))
    // The broadcast shows the upper tier obliquely. Count and feeds inferred.
    hudsonUpper.forEach((id, i) => {
      const x = (i - 2) * 1.266
      box(x, 3.829, front - .217, 1.003, .702, .495, charcoal)
      monitor(x, 3.824, .761, id, front + .018)
    })
    for (const x of [-3.56, -1.78, 0, 1.78, 3.56]) {
      box(x, 1.615, front + .137, .278, 2.712, .338, '#242326')
      for (let j = 0; j < 7; j++) {
        const y = .989 + j * .29
        pole(x, y, front + .33, .208, .061, '#8b8582', Math.PI / 2)
        pole(x, y, front + .373, .156, .036, glass, Math.PI / 2)
      }
    }
    for (const [i, card] of ['dual', 'bomb', 'soccer', 'wrestling'].entries()) {
      const x = (i - 1.5) * 1.78
      const [id, platform] = publisherDisplays[12][i]
      monitor(x, 1.96, 1.192, id, depth - .115)
      // The information on the original circular light boxes is illegible.
      pole(x, 2.763, front + .068, .569, .106, frame, Math.PI / 2)
      pole(x, 2.763, front + .134, .521, .04, glass, Math.PI / 2)
      panel(x, 2.758, front + .167, .449, .096, printed('hudson', 4.68))
      box(x, .418, -1.44, 1.49, .828, .99, stone)
      local(x, 1.083, -1.454, 0, () => {
        box(0, 0, -.068, 1.48, .809, .141, stone)
        panel(0, 0, .007, 1.46, .803, marbling)
        if (card === 'wrestling') {
          panel(0, .14, .018, 1.17, .211, sign('プロレス', ink, white, 5.55))
          panel(0, -.122, .018, 1.17, .152, sign('Pro Wrestling Game', white, ink, 7.7))
        } else panel(0, 0, .018, .814, .771, printed('hudson-' + card + '-card', 1.055))
      }, 1, -.764)
      if (platform !== 'video') {
        round(x, .789, -.922, 1.48, .114, .587, frame)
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
    // Leave the photographed sumo bay intact. The SFC positions are inferred.
    displayBay(p, 1, -2.05, 'すごろく銀河戦記')
    displayBay(p, 2, 2.05, 'VSコレクション')
  }

  function videoSystem(p) {
    wall(p, '#173359', 'video-system')
    fascia('video-system', 0, 3.468, 3.298, .79)
    // Preserve the filmed pair. The guide identifies the mahjong video listing.
    printPanel(0, 1.91, 1.023, 1.041, 'mahjong-listing')
    panel(0, 1.237, front + .024, 1.26, .134, sign('本格4人打ち麻雀', white, ink, 9.4))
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
    monitor(-.924, 2.012, .864, publisherDisplays[p.id][1][0])
    station(p, 1, -.924)
    panel(-.924, 1.014, front + .016, .99, .472, printed('jss', 2.51, yellow))
    panel(-.924, 2.783, front + .016, .986, .189, wordmark(5.66))
    for (const [i, art] of ['cham-card','cav-card'].entries()) {
      panel(-1.179 + .51 * i, .455, front + .016, .486, .506, printed(art, .961))
    }
    // At 6:27 the large title separates the two Game Boy monitors.
    portable(p, 2, .228, yellow)
    portable(p, 3, 2.333, yellow)
    box(1.28, 2.16, front + .055, .938, .554, .058, silver)
    panel(1.28, 2.16, front + .092, .915, .531, printed('chalvo-word', 1.723, '#ffeb87'))
    // Mount the advertisement on the end panel, facing the cross aisle.
    panel(p.w / 2 + .012, 1.983, -3.32, 2.33, 1.279, printed('chalvo-card', 1.822), Math.PI / 2)
  }

  // Printed lineups and reports establish the titles but leave the furniture
  // unknown. Use shallow display panels and omit unverified controls.
  function displayBay(p, i, x, label) {
    const [id, platform, title] = publisherDisplays[p.id][i]
    const gb = platform === 'gb'
    panel(x, 2.664, front + .026, .956, .155,
      sign(gb ? 'ゲームボーイ' : 'スーパーファミコン', ink, white, 6.17))
    monitor(x, 2.065, gb ? .828 : .983, id)
    panel(x, 1.451, front + .026, 1.134, .19, sign(label, white, ink, 5.97))
    panel(x, 1.251, front + .026, 1.134, .137, sign(title, white, ink, 8.28))
    station(p, i, x)
  }

  function catalogueStand(p) {
    const labels = {
      11: ['ストリートファイターZERO2', 'ドナルドダックのマウイマラード', 'ピノキオ'],
      24: ['ガンプル', 'ダークロウ', 'シャイニングスコーピオン', 'ミランドラ', 'ピキーニャ', 'ミニ四駆GB'],
      27: ['忍たま乱太郎3', 'スーパーチャイニーズファイターGB']
    }[p.id]
    const count = p.id === 27 ? 3 : labels.length
    const step = p.w / count
    const brand = {11:'#184798',24:'#20222d',27:'#ac3034'}[p.id]
    const mid = front - .07
    box(0, 1.46, mid, p.w, 2.92, .14, '#faf9f6')
    b.wall(mid, p.w, 2.92)
    block(0, mid, p.w, .19)
    shadow(0, mid, p.w * 1.1, 1.24)
    box(0, .116, mid, p.w, .232, .19, brand)
    box(0, 2.903, mid, p.w, .044, .176, brand)
    for (let i = 0; i <= count; i++)
      box((i - count / 2) * step, 1.55, mid, .035, 2.65, .173, silver)
    const w = Math.min(3.6, p.w * .68)
    box(0, 3.302, mid, w, .784, .158, glass)
    for (const side of [-1, 1])
      panel(0, 3.302, mid + side * .088, w - .16, .63,
        header(p.id, (w - .16) / .63), side < 0 ? Math.PI : 0)
    labels.forEach((label, i) => {
      const x = p.id === 27 ? (i ? step : -step) : (i - (count - 1) / 2) * step
      displayBay(p, i, x, label)
    })
    if (p.id === 27) {
      // Three catalogue cells have no game picture. Keep them in print.
      panel(0, 2.66, front + .025, 1.987, .216, sign('出展ソフト一覧', brand, white, 9.2))
      const notices = [
        ['ウルトラ指南麻雀「兵」', 'SF   Ultra Shinan Mahjong'],
        ['プロ野球スター', 'SF   Pro Yakyū Star'],
        ['シェラザード伝説', 'GB   Scheherazade Densetsu']
      ]
      notices.forEach(([jp, en], i) => {
        const y = 2.328 - i * .477
        panel(0, y, front + .021, 1.987, .215, sign(jp, white, ink, 9.24))
        panel(0, y - .174, front + .021, 1.987, .132, sign(en, white, brand, 15.05))
      })
    }
  }

  // For stands without a clear elevation, use the modular panels visible
  // at Banpresto and Bottom Up. Only the printed matter is attributable.
  function partitions(p, height, trim, cuts, signWidth, signHeight, signX = 0) {
    const z = front - .065
    const edges = [-p.w / 2, ...cuts, p.w / 2]
    for (let i = 1; i < edges.length; i++) {
      const x = (edges[i - 1] + edges[i]) / 2
      box(x, height / 2, z, edges[i] - edges[i - 1] - .033, height, .13, '!#eff0f2')
    }
    for (const x of edges) box(x, height / 2, z, .035, height, .154, silver)
    box(0, .095, z, p.w, .19, .169, trim)
    box(0, height, z, p.w, .047, .176, trim)
    const y = height + signHeight / 2 + .106
    for (const side of [-1,1]) box(signX + side * signWidth * .345, height + .057, z, .042, .109, .045, charcoal)
    box(signX, y, z, signWidth, signHeight, .134, silver)
    for (const side of [-1,1]) {
      panel(signX, y, z + side * .074, signWidth - .042, signHeight - .042,
        header(p.id, (signWidth - .042) / (signHeight - .042)), side < 0 ? Math.PI : 0)
    }
    b.wall(z, p.w, height)
    block(0, z, p.w, .173)
    shadow(0, z, p.w * 1.1, 1.16)
  }

  function printPanel(x, y, w, h, art) {
    box(x, y, front + .021, w + .04, h + .04, .041, silver)
    panel(x, y, front + .049, w, h, printed(art, w / h))
  }

  function set(p, i, x, w, y = 1.94, controls = false) {
    const [id, platform, title] = publisherDisplays[p.id][i]
    const badge = platform === 'gb' ? 'ゲームボーイ' : platform === 'sfc' ? 'スーパーファミコン' : null
    const labelY = y + w * .375 + .235
    panel(x, labelY, front + .024, .938, .166, badge ? sign(badge, ink, white, 5.65) : wordmark(5.65))
    monitor(x, y, w, id)
    const labelW = Math.max(1.42, w + .28)
    panel(x, y - w * .375 - .219, front + .024, labelW, .174, sign(title, white, ink, labelW / .174))
    if (controls) local(x, 0, -2.429, 0, () => pedestal(platform, id, title, i))
    station(p, i, x)
  }

  function victor(p) {
    partitions(p, 2.99, '#254787', [-3.26, -.38, 1.65, 3.69], 4.09, .69)
    set(p, 0, -1.82, 1.76, 1.89)
    panel(-1.82, .714, front + .025, 1.36, .18, sign('ビデオ放映中', ink, white, 7.56))
    printPanel(-4.342, 1.848, 1.44, 1.42, 'victor-film')
    printPanel(.638, 1.63, 1.105, 2.06, 'victor-fishing')
    set(p, 1, 2.67, 1.27, 1.98, true)
    panel(4.57, 1.945, front + .021, 1.28, .245, sign('ふね太郎', ink, white, 5.22))
  }

  function mahjong(p) {
    const koei = p.id === 10
    const trim = koei ? '#116645' : '#223873'
    const x = koei ? -.635 : .738
    partitions(p, koei ? 2.86 : 2.736, trim, koei ? [.548] : [-1.81, -.497, 1.984], koei ? 2.1 : 2.63, .591, x)
    set(p, 0, x, koei ? 1.33 : 1.484, 1.83)
    printPanel(koei ? 1.236 : -1.153, 1.827, 1.052, 1.04, koei ? 'koei-listing' : 'athena-listing')
    panel(x, .855, front + .024, 1.755, .187, sign('ビデオ出展予定', trim, white, 9.38))
  }

  function gameBank(p) {
    partitions(p, 2.96, '#292639', [-1.32, 1.32], 3.11, .718)
    box(0, 1.45, front + .008, 2.575, 2.72, .016, '#383447')
    printPanel(-1.974, 1.836, 1.033, 1.016, 'hexen-listing')
    set(p, 0, 0, 1.604, 1.916, true)
    panel(1.965, 1.899, front + .024, .919, .19, sign('ヘクセン', ink, white, 4.84))
  }

  function sammy(p) {
    partitions(p, 3.117, '#167ea6', [-1.632, .695], 2.236, .662)
    set(p, 0, -.468, 1.239, 1.769, true)
    printPanel(-.468, 2.839, 1.61, .452, 'twin-head')
    printPanel(1.743, 1.817, 1.549, 1.34, 'slot-pad')
    panel(1.743, 1.004, front + .021, 1.57, .143, sign('実戦パチスロコントローラー', ink, white, 10.98))
  }

  function epoch(p) {
    partitions(p, 2.83, '#195093', [-1.233, 1.233], 2.693, .72)
    set(p, 0, 0, 1.412, 1.948, true)
    printPanel(-1.916, 1.978, 1.141, .508, 'epoch-title')
  }

  function coconuts(p) {
    partitions(p, 3.024, '#23716a', [-2.88, -.69, .69, 2.88], 3.735, .673)
    set(p, 0, -1.785, 1.052, 1.751, true)
    printPanel(-1.785, 2.735, 1.642, .457, 'pachio-head')
    printPanel(0, 1.883, 1.195, 1.165, 'puzzle-listing')
    set(p, 1, 1.785, 1.461)
  }

  function bandai(p) {
    partitions(p, 2.82, '#c52029', [-1.806, 0, 1.806], 1.08, 1.08)
    set(p, 0, -2.7, 1.053, 1.917, true)
    set(p, 1, .903, 1.053, 1.917, true)
    set(p, 2, 2.702, 1.053)
    printPanel(-.903, 1.86, 1.345, 1.641, 'bandai-ad')
  }

  function enix(p) {
    partitions(p, 2.947, '#10714d', [-2.221, -.904, .904, 2.221], 2.921, .74)
    set(p, 0, 0, 1.422, 2.013, true)
    set(p, 1, -3.201, 1.452)
    set(p, 2, 3.201, 1.336)
    panel(-3.201, .873, front + .024, 1.36, .18, sign('ビデオ放映中', ink, white, 7.56))
    printPanel(-1.564, 1.906, 1.171, 1.426, 'wonder-ad')
    printPanel(1.564, 1.906, 1.117, 1.101, 'dragon-quest-card')
  }

  function jwing(p) {
    partitions(p, 2.803, '#185fa2', [-2.227, -.282, 1.792], 2.575, .647, .754)
    set(p, 0, .754, 1.061, 1.956, true)
    printPanel(-1.254, 1.646, 1.675, 2.111, 'mini4-ad')
  }

  function banpresto(p) {
    // Famimaga 64, 13 December, p. 14. Five partition bays, with the
    // narrow sign standing above the rail on two short brackets.
    const h = 2.79, depth = .09, mid = front - depth / 2
    const edges = [-p.w / 2, -1.63, -.68, .36, 1.44, p.w / 2]
    const centers = edges.slice(1).map((right, i) => (edges[i] + right) / 2)
    for (const [i, x] of centers.entries()) {
      box(x, h / 2, mid, edges[i + 1] - edges[i] - .024, h, depth, '!#f4f4f6')
    }
    for (const x of edges) box(x, h / 2, mid, .026, h, .114, silver)
    box(0, h, mid, p.w, .025, .115, silver)
    box(0, .045, mid, p.w, .09, .115, silver)
    b.wall(mid, p.w, h)
    block(0, mid, p.w, .15)
    shadow(0, mid, p.w * 1.14, 1.02)
    for (const x of [-.68, .36]) box(x, h + .046, mid, .026, .092, .034, charcoal)
    box(-.16, 3.083, mid, 2.09, .419, .079, silver)
    box(-.16, 3.083, front, 2.055, .384, .023, glass)
    panel(-.16, 3.083, front + .018, 1.78, .178, printed('banpresto-jp', 10))

    // The right poster is cut off in the photo. Use the corresponding
    // illustrations and titles from Banpresto's December ad as stand-ins.
    for (const [x, game] of [[centers[2], 'knight'], [centers[4], 'dokyu']]) {
      panel(x, 1.91, front + .014, .754, .97, printed(game + '-art', .754 / .97))
      panel(x, 1.265, front + .014, .754, .32, printed(game + '-logo', .754 / .32))
    }
    const xs = [centers[0], centers[1], centers[3]]
    for (const [i, x] of xs.entries()) {
      const [id, platform, name] = publisherDisplays[p.id][i]
      monitor(x, 2.195, [.51, .555, .643][i], id)
      const heading = i ? sign('スーパーファミコン', ink, white, 5.62) : wordmark(5.62)
      panel(x, 2.618, front + .022, .59, .105, heading)
      panel(x, 1.773, front + .022, .704, .113, sign(name,white,ink,6.23))
      if (i) local(x, 0, -2.429, 0, () => pedestal(platform, id, name, i))
      station(p, i, x)
    }
  }

  return {
    3: tomy, 5: victor, 6: banpresto, 7: human, 8: jaleco, 10: mahjong, 11: catalogueStand,
    12: hudson, 13: bottomUp, 14: gameBank, 15: sammy, 17: epoch, 18: coconuts,
    19: bandai, 20: japanSystem, 21: enix, 22: mahjong, 23: videoSystem,
    24: catalogueStand, 26: jwing, 27: catalogueStand, portable
  }
}
