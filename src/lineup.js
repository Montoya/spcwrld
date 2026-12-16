import { clear, nearest, places } from './navigation.js'
import { sequenceFor } from './paper.js'
import { showings } from './showings.js'
import { releases } from './releases.js'
import reels from './reels.json' with { type: 'json' }

export const systems = { n64: 'Nintendo 64', sfc: 'Super Famicom', gb: 'Game Boy' }
const aliases = {
  'Mother 3': 'Mother 64 EarthBound 64 Earth Bound マザー3',
  'Zelda 64': 'The Legend of Zelda Ocarina of Time ゼルダの伝説',
  'Kirby’s Air Ride': 'Kirby 64 Air Ride',
  'Shadows of the Empire': 'Star Wars',
  'Yoshi’s Island 64': 'Yoshi’s Story',
  'Goemon 5': 'Mystical Ninja',
  'Blade & Barrel': 'Knife Edge',
  'Trouble Makers': 'Mischief Makers Yuke Yuke!! Go! Go! ゆけゆけ!!トラブルメーカーズ Treasure Enix エニックス',
  '3D Shooting': 'AeroFighters Assault Sonicwings Sonic Wings Assault',
  Macross: 'Another Dimension マクロス',
  'Blast Corps': 'Blast Dozer',
  'St Andrews': 'St. Andrews Eikou no Saint',
  'Perfect Striker': 'J.League',
  Turok: 'Dinosaur Hunter',
  'Street Fighter Zero 2': 'Street Fighter Alpha 2',
  'Super Donkey Kong 3': 'Donkey Kong Country 3',
  'Shining Scorpion': 'Mini 4WD Let’s & Go',
  'Bass Fishing No. 1': 'Itoi',
  'Game Boy Gallery': 'Game & Watch',
  'Momotaro Dentetsu HAPPY': 'Momotarō 桃太郎電鉄HAPPY Hudson',
  'Donkey Kong Land': 'Donkey Kong Land 2',
  'Pocket Puyo Puyo Tsū': 'Pocket Puyo Puyo 2 Tsuu',
  'Kirby no Kirakira Kids': 'Kirby’s Star Stacker',
}
const uncertain = new Set(['Mahjong 64', 'Pro Mahjong Kiwame 64'])
const fold = (s) =>
  s
    .normalize('NFD')
    .toLowerCase()
    .replace(/[\u0300-\u036f’']/gu, '')
const slug = (s) =>
  fold(s)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-$/, '')
export function matches(game, search, localized = []) {
  const query = fold(search).trim()
  if (!query) return true
  const terms = fold(
    [
      game.name,
      ...localized,
      aliases[game.name],
      releases[game.name]?.aliases,
      game.system,
      systems[game.system],
      game.showing?.label,
      ...game.locations,
      ...game.publishers,
    ].join(' ')
  )
  return query.split(/\s+/).every((word) => terms.includes(word))
}
function position(t, screens) {
  const s = screens.get(t.still)
  const { p, n } = s
  const distance = 2.72
  const yaw = Math.atan2(n.x, n.z)
  // On the two-level sets face the space between the two monitors.
  const height = t.partner ? 1.54 : p.y
  const pitch = Math.atan2(height - 1.67, distance) - 0.035
  return [p.x + n.x * distance, p.z + n.z * distance, yaw, pitch]
}

function locationOf(t) {
  if (t.id) return 'Booth ' + String(t.id).padStart(2, '0') + ' · ' + t.name
  if (t.platform === 'video') return 'Nintendo previews'
  return t.platform === 'n64' ? 'Nintendo 64 Zone' : 'Symbolic Zone'
}

// An index of this reconstruction. Count a title once across repeated CRTs,
// multiple publishers, paired Game Boy cabinets and the preview aisle.
// The hardware demonstration, theater and compilation tape are separate.
export function lineup({ targets, screens, obstacles }) {
  const games = new Map(),
    byId = new Map(screens.map((s) => [s.id, s]))
  // Reuse hand-placed views where the map already has one.
  const views = new Map()
  for (const [, pose] of places) {
    const [x, z, yaw] = pose
    const info = nearest(targets, { x, z }, yaw)
    // The wide Victor and Coconuts stands open between two displays.
    // Use a centered close-up for direct title links on narrow phones.
    if (info?.still && ![5,18].includes(info.id)) views.set(info, pose)
  }
  for (const { info: t } of targets) {
    // The corner repeats four tape chapters for context. Keep game links at the original row.
    if (!t.still || t.chapter === 'promo' || t.key === 'corner') continue
    const name = t.displayTitle || t.title
    const video = t.platform === 'video'
    const system = video ? 'n64' : t.platform
    const key = system + '/' + name
    if (!games.has(key))
      games.set(key, { name, system, slug: slug(name), locations: [], publishers: [], rank: -1 })
    const game = games.get(key)
    const location = locationOf(t)
    if (!game.locations.includes(location)) game.locations.push(location)
    if (t.name && !game.publishers.includes(t.name)) game.publishers.push(t.name)
    const pose = views.get(t) || position(t, byId)
    const rank = (video ? 0 : 4) + (views.has(t) ? 2 : 0) + (t.id ? 0 : 1)
    if (game.rank >= rank) continue
    const [x, z, yaw] = pose
    if (!clear(x, z, obstacles) || nearest(targets, { x, z }, yaw) !== t) continue
    const record = reels[t.chapter]
    const media =
      record?.label ||
      (!record
        ? sequenceFor(t.still).length > 1
          ? 'Period stills'
          : 'Single still'
        : record.source === 'capture'
        ? 'Later gameplay'
        : record.source === 'tv'
        ? 'Television footage'
        : 'Period footage')
    Object.assign(game, {
      rank,
      pose,
      location,
      media,
      video,
      still: t.still,
      showing: showings[name],
      uncertain: uncertain.has(name),
    })
  }
  return Array.from(games.values()).sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }))
}
