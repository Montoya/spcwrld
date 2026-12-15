import { sign, white, ink } from './art.js'
import { printed, wordmark, transfer } from './graphics.js'
import { partnerScreens, publisherDisplays, twistWall } from './displays.js'

// Wall-mounted sets and lower raked monitors in the two Japanese floor
// reports. These dimensions interpolate between the photos and the plan.
export function publisherWalls(b, kit, surface, stream, counter, pedestal) {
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
    fascia('macross', -1.651, 3.476, 1.552, .847, '#ece4cc')
    fascia('tomy', .426, 3.466, 1.249, .441)
    fascia('makibao', 1.944, 3.558, 1.482, .59)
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
    fascia('banpresto-mask', -1.263, 3.273, 1.016, .319, '#fff')
    fascia('banpresto-jp', .63, 3.268, 2.629, .342, '#fff')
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

  return {3: tomy, 6: banpresto, 13: bottomUp, 20: japanSystem, 23: videoSystem, portable}
}
