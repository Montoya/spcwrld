import { writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { loadFloor } from './floor-model.mjs'
import { lineup, systems } from '../src/lineup.js'
import { signSource } from '../src/sign-sources.js'
import { signFile, redrawFile } from '../src/graphics.js'
import { releases } from '../src/releases.js'
import { booths, films, tvFilm } from '../src/archive.js'
import { pageRef, posterCredit, showingEvidence } from '../src/evidence.js'
import { retailFor, watchURL } from '../src/recordings.js'
import { reelFor, recordingURL } from '../src/displays.js'
import reels from '../src/reels.json' with { type: 'json' }

// Printed page numbers, in reading order within the publisher catalogue.
// A recording is evidence of an image. It cannot substitute for a listing.
const printed = {
  28: ['turok', 'maho-seiki-eltale', 'gunple', 'dark-law', 'pikiinya', 'milandra', 'mini-4wd-gb-lets-go', 'shining-scorpion', 'pro-mahjong-kiwame-64', 'j-league-dynamite-soccer-64',
       'pro-yakyuu-king', 'multi-racing-championship'],
  29: ['trouble-makers', 'wonder-project-j2', 'dragon-quest-iii', 'doraemon', 'street-fighter-zero-2',
       'donald-duck-in-maui-mallard', 'pinocchio', 'nintama-rantaro-3', 'super-chinese-fighter-gb'],
  30: ['hexen', 'pro-yakyu-netto-puzzle-stadium', 'blade-barrel', 'pachio-kun-game-gallery', 'mahjong-64', 'snoopy-no-hajimete-no-otsukai', 'goemon-5', 'perfect-striker',
       'powerful-pro-yakyuu-4', 'mahjong-master', 'pocket-puyo-puyo-tsu', 'jissen-pachi-slot-twin'],
  31: ['mini-4-boy', 'tetris-plus', 'ikazuchi-no-gotoku', 'st-andrews', 'morita-shogi-64', 'rev-limit',
       'wild-choppers', 'macross', 'midori-no-makibao', 'chameleon-twist', 'cavalry-battle-3000'],
  32: ['chalvo-55', 'star-fox-64', 'blast-corps', 'mario-kart-64', 'bass-fishing-no-1', 'super-donkey-kong-3',
       'kirby-no-kirakira-kids', 'game-boy-gallery', 'donkey-kong-land', 'soccer-64', 'dual-heroes'],
  33: ['super-bomberman-5', 'bomberman-b-daman', 'momotaro-dentetsu-happy', 'bomberman-gb-3',
       'crayon-shin-chan', 'gegege-no-kitaro', 'detective-conan', 'super-robot-spirits', 'dokyusei-2', 'dragon-knight-4', 'mission-impossible', 'fune-taro'],
  34: ['3d-shooting', 'human-grand-prix', '64-ozumo', 'sugoroku-ginga-senki', 'vs-collection'],
}
export const guidePages = new Map(
  Object.entries(printed).flatMap(([page, slugs]) => slugs.map((slug) => [slug, Number(page)]))
)

function link(label, url) {
  return '[' + label + '](' + url.replaceAll('(', '%28').replaceAll(')', '%29') + ')'
}
function media(game) {
  const reel = reels[reelFor(game.still)]
  if (!reel) {
    const retail = retailFor(game.still)
    return link(game.media, posterCredit(game.still).url) +
      (retail ? '<br>' + link('Retail gameplay on demand', watchURL(retail)) : '')
  }
  const tape = reel.source === 'tv' ? films[tvFilm] : films[0]
  const source = reel.url || tape.url
  return link(game.media, recordingURL(reel, source))
}
export function gameList(games) {
  const rows = [
    '# Games in the Space World ’96 walkthrough',
    '',
    '**' +
      games.length +
      ' distinct titles** across three systems. Repeated stations count once. The [game index](https://spaceworld.homerow.club/#games) and titles open the walkthrough. A dash marks a title absent from pages 28–34 of the official catalogue. Each screen links to its visual source. The release column covers the original platform, with Japanese dates where applicable. Open a title and press E for later names, translations and canceled projects.',
    '',
    'The 1996 column links to evidence about the original exhibit. “Playable demo” means someone reported or filmed hands-on play. “Listed as playable” comes from [Famimaga 64’s advance catalogue](https://archive.org/details/famimaga-64-issue-11-november-29th-1996/page/n6/mode/1up). A video preview could run elsewhere in the hall at the same time. “Play unconfirmed” means that the record does not establish whether visitors held a controller. No game software runs in the walkthrough.',
    '',
    'The [original catalogue cross-check](RESEARCH.md#catalogue-cross-check) also lists the six printed entries without a dedicated screen here. A † marks a listing that the reporters from [Club Nintendo México](https://archive.org/details/club-nintendo-ano-06-no-02-mexico/page/n29/mode/1up) had trouble locating and that we could not confirm on the floor. [64 Mario Stadium](https://archive.org/details/64-19961128?start=298) confirms the 64 Ōzumō display at Bottom Up. See the [research notes](RESEARCH.md) for editorial choices and titles discussed separately, including Super Mario 64 on disk.',
    '',
  ]
  for (const [system, label] of Object.entries(systems)) {
    const titles = games.filter((game) => game.system === system)
    rows.push(
      '## ' + label + ' · ' + titles.length,
      '',
      '| Title | Guide | Locations in the hall | At Space World ’96 | Screen source today | Release |',
      '| --- | --- | --- | --- | --- | --- |'
    )
    for (const game of titles) {
      let title = game.name
      if (title === 'Mother 3') title += ' / EarthBound 64'
      if (title === 'Zelda 64') title += ' / Ocarina of Time'
      if (title === 'Trouble Makers') title += ' / Mischief Makers'
      const history = releases[game.name]
      const format = link(game.showing.label, showingEvidence(game.showing)[0].url)
      const release = link(history.market, history.source) + (history.date ? '<br>' + history.date : '')
      const name = link(title, 'https://spaceworld.homerow.club/#game/' + game.slug) + (game.uncertain ? ' †' : '')
      const areas = [game.location, ...game.locations.filter((x) => x !== game.location)]
      const page = guidePages.get(game.slug)
      const guide = page ? link('p. ' + page, pageRef('swguide', 16 + Math.floor((page - 28) / 2)).url) : '—'
      rows.push(
        '| ' +
          [name, guide, areas.join('<br>'), format, media(game), release].join(' | ') +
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
    'Use the [floor map](https://spaceworld.homerow.club/) to visit a numbered booth. Open its notes and step back once from the first image for the mark and its source. Each booth number opens the original. The redraw link opens the separate artwork used inside the hall. See [redraws and source images](REDRAWS.md) for details.',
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
    const print = record.redraw ? link('Redraw', 'public/' + redrawFile(record.redraw)) + ' · ' : ''
    rows.push('| ' + [mark, name, source, evidence, print + record.caption].join(' | ') + ' |')
  }
  rows.push('', 'See [the research notes](RESEARCH.md) for additional signs, extraction methods and film credits. The [third-party rights notice](NOTICE.txt) applies to these materials.', '')
  return rows.join('\n')
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync('LOGOS.md', logoList())
  writeFileSync('GAMES.md', gameList(lineup(loadFloor())))
}
