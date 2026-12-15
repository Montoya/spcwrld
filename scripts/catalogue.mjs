import { writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { loadFloor } from './floor-model.mjs'
import { lineup, systems } from '../src/lineup.js'
import { signSource } from '../src/sign-sources.js'
import { signFile } from '../src/graphics.js'
import { booths, films, tvFilm } from '../src/archive.js'
import { pageRef, posterCredit } from '../src/evidence.js'
import { reelFor } from '../src/displays.js'
import reels from '../src/reels.json' with { type: 'json' }

// Printed page numbers, in reading order within the publisher catalogue.
// A recording is evidence of an image. It cannot substitute for a listing.
const printed = {
  28: ['turok', 'shining-scorpion', 'pro-mahjong-kiwame-64', 'j-league-dynamite-soccer-64',
       'pro-yakyuu-king', 'multi-racing-championship'],
  29: ['trouble-makers', 'wonder-project-j2', 'dragon-quest-iii', 'doraemon', 'street-fighter-zero-2',
       'donald-duck-in-maui-mallard', 'pinocchio', 'nintama-rantaro-3'],
  30: ['hexen', 'blade-barrel', 'pachio-kun-game-gallery', 'mahjong-64', 'snoopy-no-hajimete-no-otsukai', 'goemon-5', 'perfect-striker',
       'powerful-pro-yakyuu-4', 'mahjong-master', 'pocket-puyo-puyo-tsu', 'jissen-pachi-slot-twin'],
  31: ['mini-4-boy', 'tetris-plus', 'ikazuchi-no-gotoku', 'st-andrews', 'morita-shogi-64', 'rev-limit',
       'wild-choppers', 'macross', 'midori-no-makibao', 'chameleon-twist', 'cavalry-battle-3000'],
  32: ['chalvo-55', 'star-fox-64', 'blast-corps', 'mario-kart-64', 'bass-fishing-no-1', 'super-donkey-kong-3',
       'kirby-no-kirakira-kids', 'game-boy-gallery', 'donkey-kong-land', 'soccer-64', 'dual-heroes'],
  33: ['super-bomberman-5', 'bomberman-b-daman', 'momotaro-dentetsu-happy', 'bomberman-gb-3',
       'crayon-shin-chan', 'gegege-no-kitaro', 'detective-conan', 'super-robot-spirits', 'dokyusei-2', 'dragon-knight-4', 'mission-impossible', 'fune-taro'],
  34: ['3d-shooting', 'human-grand-prix', '64-ozumo'],
}
export const guidePages = new Map(
  Object.entries(printed).flatMap(([page, slugs]) => slugs.map((slug) => [slug, Number(page)]))
)

function link(label, url) {
  return '[' + label + '](' + url.replaceAll('(', '%28').replaceAll(')', '%29') + ')'
}
function media(game) {
  const reel = reels[reelFor(game.still)]
  if (!reel) return link(game.media, posterCredit(game.still).url)
  const tape = reel.source === 'tv' ? films[tvFilm] : films[0]
  const source = reel.url || tape.url
  return link(
    game.media,
    source + (source.includes('archive.org/') ? '?start=' + Math.floor(reel.excerpt[0]) : '')
  )
}
export function gameList(games) {
  const rows = [
    '# Games in the Space World ’96 walkthrough',
    '',
    '**' +
      games.length +
      ' distinct titles** across three systems. Repeated stations count once. The [game index](http://127.0.0.1:5173/#games) and title links open the local walkthrough. Page links open the official publisher catalogue. A dash marks a preview absent from pages 28–34. The last column links to the picture or recording used at that stop.',
    '',
    '“Demo station” means a controller is on the reconstructed stand. “Video preview” means the selected screen is for viewing. No game software runs in this museum. A title may have appeared in several formats during the three days. The surviving records establish some placements more confidently than others.',
    '',
    'The [original catalogue cross-check](RESEARCH.md#catalogue-cross-check) also lists the 16 printed entries without a dedicated screen here. A † marks a listing that the reporters from [Club Nintendo México](https://archive.org/details/club-nintendo-ano-06-no-02-mexico/page/n29/mode/1up) had trouble locating and that we could not confirm on the floor. [64 Mario Stadium](https://archive.org/details/64-19961128?start=298) confirms the 64 Ōzumō display at Bottom Up. See the [research notes](RESEARCH.md) for editorial choices and titles discussed separately, including Super Mario 64 on disk.',
    '',
  ]
  for (const [system, label] of Object.entries(systems)) {
    const titles = games.filter((game) => game.system === system)
    rows.push(
      '## ' + label + ' · ' + titles.length,
      '',
      '| Title | Guide | Locations in the hall | Selected display | Screen source |',
      '| --- | --- | --- | --- | --- |'
    )
    for (const game of titles) {
      let title = game.name
      if (title === 'Mother 3') title += ' / EarthBound 64'
      if (title === 'Zelda 64') title += ' / Ocarina of Time'
      if (title === 'Trouble Makers') title += ' / Mischief Makers'
      const name = link(title, 'http://127.0.0.1:5173/#game/' + game.slug) + (game.uncertain ? ' †' : '')
      const areas = [game.location, ...game.locations.filter((x) => x !== game.location)]
      const page = guidePages.get(game.slug)
      const guide = page ? link('p. ' + page, pageRef('swguide', 16 + Math.floor((page - 28) / 2)).url) : '—'
      rows.push(
        '| ' +
          [name, guide, areas.join('<br>'), game.video ? 'Video preview' : 'Demo station', media(game)].join(' | ') +
          ' |'
      )
    }
    rows.push('')
  }
  return rows.join('\n')
}
export function logoList() {
  const rows = [
    '# Publisher signs at Space World ’96',
    '',
    'Use the [local floor map](http://127.0.0.1:5173/) to visit a numbered booth. Open its notes and step back once from the first image for the mark and its source. Each booth number below opens the corresponding local image file.',
    '',
    '**Photographed sign** means the front sign was extracted from a recording at the show. **Matched to a photograph** means a clearer version of the lettering or symbol was used to match a photo or broadcast. **Position estimated** means the company mark is documented, but its appearance at this location is uncertain. Dimensions and mounting details are reconstructed throughout.',
    '',
    '| Booth | Exhibitor | Mark source | Evidence | Reconstruction |',
    '| --- | --- | --- | --- | --- |',
  ]
  for (const { id, name } of booths) {
    const record = signSource(id)
    const mark = link(String(id).padStart(2, '0'), 'public/' + signFile(record.sign))
    const source = link(record.name, record.url)
    const evidence = record.comparison ? link(record.date, record.comparison) : record.date
    rows.push('| ' + [mark, name, source, evidence, record.caption].join(' | ') + ' |')
  }
  rows.push('', 'See [the research notes](RESEARCH.md) for additional signs, extraction methods and film credits. The [third-party rights notice](NOTICE.txt) applies to these materials.', '')
  return rows.join('\n')
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync('LOGOS.md', logoList())
  writeFileSync('GAMES.md', gameList(lineup(loadFloor())))
}
