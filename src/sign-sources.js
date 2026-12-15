// Source of the physical sign, distinct from the source of the game on
// the CRT. The same records feed the booth viewer and the printed index.
import { publisherMarks, redrawFor } from './graphics.js'
import { sources, guide, tvURL, stadiumURL, photoLink } from './archive.js'
import packaging from '../scripts/marks.json' with { type: 'json' }

const archive = 'https://archive.org/details/'
const commons = 'https://commons.wikimedia.org/wiki/File:'
const nico = sources.nico96[1]
const ad = (slug, leaf) => archive + slug + '/page/n' + (leaf - 1) + '/mode/1up'
const booklet = leaf => guide + '/page/n' + (leaf - 1) + '/mode/1up'
const stationery = 'https://www.virtual-boy.com/forums/t/1995-coconuts-japan-entertainment-press-kit/'
const closeup = (key) => {
  const url = packaging[key].url
  const prefix = 'https://archive.org/download/'
  return url.startsWith(prefix) ? archive + url.slice(prefix.length).split('/')[0] : url
}
const photo = 'Photographed sign'
const matched = 'Matched to a photograph'
const inferred = 'Position estimated'

// [mark credit, source of mark, type of evidence, caption, optional photograph]
const records = {
  1: ['NicoNico · 3:00', nico+'?start=180', photo,
    'The illuminated blue SETA lettering comes from the camera pan. The same lettering is repeated on the estimated rear panel.'],
  2: ['Konami wordmark', 'https://worldvectorlogo.com/logo/konami', matched,
    'The name on the curved white fascia uses the black, slanted lettering seen in the December television report.', tvURL+'?start=218'],
  3: ['64 Mario Stadium · 4:36', stadiumURL+'?start=276', photo,
    'This red TOMY sign was filmed above the black Macross wall and the blue Game Boy displays. The neighboring Macross title comes from a second camera.', nico+'?start=203'],
  4: ['Imagineer logo · 1992', commons+'Imagineer_Logo_1992.svg', matched,
    'The right side of Nintendo’s photograph shows the red emblem above the name. The walkthrough repeats the light box on the left.', photoLink(11)],
  5: ['Fune Tarō · Japanese box', 'https://gamesdb.launchbox-app.com/games/images/73291-fune-tarou', inferred,
    'Victor Interactive Software and its Pack-In-Soft label appear together on the back of the box. The TV quiz credits Pack-In-Soft for Mission: Impossible.', stadiumURL+'?start=705'],
  6: ['Famimaga 64 · 27 Dec 1996', ad('famimaga-64-issue-13-december-27th-1996',60), matched,
    'The Japanese name is taken from the advertisement. The mask sits to the left as in the photograph of booth 06.', ad('famimaga-64-issue-12-december-13th-1996-600dpi-ozidual',14)],
  7: ['Human Grand Prix II · manual', 'https://www.gamingalexandria.com/highquality/sfc/Human%20Grand%20Prix%20II/Human%20Grand%20Prix%20II%20-%20Manual.pdf#page=36', matched,
    'The back cover has the red outline and dot seen above Tomy. The height is estimated from the sightline across the stands.', nico+'?start=201'],
  8: ['Big Run · Japanese box', closeup('jaleco'), matched,
    'The broadcast shows the name above the wave symbol. The reconstructed panel follows that vertical arrangement.', tvURL+'?start=390'],
  9: ['Acclaim · official guide', booklet(10), matched,
    'The Japanese advertisement supplies both the company mark and the Turok title. The overhead cube appears in the French report.', 'https://www.abandonware-magazines.org/affiche_mag.php?mag=51&num=6971&album=oui'],
  10: ['Super Mahjong Taikai · box', closeup('koei'), inferred,
    'Koei’s white lettering and smile appear on green on this Japanese Super Famicom box. The guide advertises a Mahjong 64 video. Its installation is unconfirmed.'],
  11: ['Capcom wordmark', commons+'Capcom_logo.svg', inferred,
    'The exhibition guide prints the yellow and blue company name. The sign uses a scalable version of that mark.', booklet(5)],
  12: ['Hudson company mark', commons+'Hudson_Soft_Logo_SVG.svg', matched,
    'The suspended blue letters follow the truss filmed for television. The yellow desk labels use the December advertisement.', stadiumURL+'?start=343'],
  13: ['64 Mario Stadium · 5:02', stadiumURL+'?start=302', photo,
    'The camera looks up from the sumo listing to this narrow BOTTOM UP light box. The equipment below the picture is out of frame.'],
  14: ['Hexen · Japanese cartridge', closeup('gamebank'), inferred,
    'The joined GameBank lettering is taken from the Japanese cartridge label. The shape of the original sign is unknown.'],
  15: ['Jissen! Pachi-Slot Classic · box', closeup('sammy'), inferred,
    'The atom emblem and the Sammy name come from a Japanese Super Famicom box in the same series.'],
  16: ['Compile Club 61 · Dec 1996', ad('compile-club-1996-12-vol-61-game-magazine-scan-jp',48), inferred,
    'The full pink mark and yellow mascot come from Compile’s newsletter. The photograph in issue 63 shows the awards sign and two stations on the right. The raised sign above them is an estimate.', ad('compile-club-1997-02-vol-63-game-magazine-scan-jp',12)],
  17: ['Doraemon 2 · manual', closeup('epoch'), inferred,
    'The Japanese company name is from the cover of an Epoch Game Boy manual. The original sign color is unknown.'],
  18: ['Coconuts Japan · press kit', stationery, inferred,
    'This letterhead is dated 1 May 1995. No clear photograph has been located showing the sign at booth 18.'],
  19: ['Famimaga 64 · 15 Nov 1996', ad('famimaga-64-issue-10-november-15th-1996-600dpi-ozidual',2), inferred,
    'The red Bandai square comes from the advertisement for the two handheld games shown here.'],
  20: ['64 Mario Stadium · 6:25', stadiumURL+'?start=385', photo,
    'The Japanese name on the yellow stand comes directly from the television image. The smaller blue emblem below it comes from a December advertisement.'],
  21: ['Dragon Quest III · box', closeup('enix'), inferred,
    'This green Enix symbol and Japanese name appear together on the 1996 Super Famicom box. The arrangement above the monitor is inferred.'],
  22: ['Pro Mahjong Kiwame 3 · box', closeup('athena'), inferred,
    'The Athena mark comes from a Super Famicom box. The guide lists booth 22, but the proposed Nintendo 64 display is unconfirmed.'],
  23: ['NicoNico · 3:27', nico+'?start=207', photo,
    'The blue V and Japanese lettering were filmed head on. A second crew recorded the paired screens under this sign.', stadiumURL+'?start=322'],
  24: ['Famimaga 64 · 29 Nov 1996', ad('famimaga-64-issue-11-november-29th-1996',2), inferred,
    'The black ASCII lettering comes from an advertisement in the issue previewing the exhibition.'],
  25: ['64 Mario Stadium · 6:04', stadiumURL+'?start=364', photo,
    'The light blue KEMCO lettering comes from the shot over the handheld area. A darker version appears in the official guide.', booklet(24)],
  26: ['Mini 4 Boy · official guide', booklet(14), inferred,
    'J-Wing’s blue mark is printed below the Mini 4 Boy advertisement facing the Super Donkey Kong 3 page.'],
  27: ['Nintama Rantarō 2 · box', closeup('culture'), inferred,
    'The Culture Brain emblem is taken from the Japanese Super Famicom box of an earlier title in the series.'],
}

export function signSource(id) {
  const [name, url, date, caption, comparison] = records[id]
  const sign = publisherMarks[id]
  return { id: 'brand-' + id, sign, redraw: redrawFor(sign), name, url, date, ref: 'Publisher mark', caption, comparison }
}
