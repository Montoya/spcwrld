import {sequenceFor} from './paper.js'

// A visitor inspects one screen at a time. Shared stalls and Nintendo banks
// still have an overall description for the map and the architecture.
const stationNotes = {
  '16-nintama': 'Culture Brain listed the third Nintama game on page 29. Compare the small image in the November guide with the February retail release playing here.',
  '17-seta': 'The guide lists the same golf game here and in the Nintendo 64 Zone. “St Andrews” is our short label for the Japanese title. We estimated the position of the two monitors beside the contest platform.',
  '17-hex': 'Compare the split-screen images in Joypad with the pictures in Famimaga 64. These period images stand in for the missing show footage. The optional gameplay comparison uses a later release.',
  '17-shogi': 'This cartridge had a built-in modem. Players could connect a phone line and face a distant shogi opponent.',
  '17-ika': 'The guide and a Japanese magazine preserve images of SETA’s Go board. It was one of two strategy games at this end of the stand.',
  '17-wild': 'The guide shows the helicopter’s instrument panel. Compare those gauges with the magazine stills and the later overseas recording.',
  '17-konb': 'The exhibition guide lists this baseball game alongside Konami’s soccer, mahjong and Goemon projects. The early pictures show the series moving to a 3D field.',
  '17-goemon': 'The guide and Famimaga 64 identify Goemon 5 as a video exhibit. The covered console is an estimate based on other stations. The original playback equipment is unknown.',
  '17-tomgb': 'The television camera caught two high Game Boy monitors and two angled desks beneath TOMY’s light box. We use the Japanese retail game to show the race in motion.',
  '16-mrc': 'Club Nintendo México saw the racer on video at Imagineer. The console under glass is an estimate. The screens use the period pictures until we can identify the film.',
  '16-jleague': 'Imagineer’s football game shared a stand with baseball and motor racing. The guide and French preview show this early visit to a J.League pitch.',
  '13-mini': 'The 1996 guide places this Super Famicom game here at ASCII and in the Symbolic Zone. The retail clip follows a walk through town. The magazine photographs show the workshop and races.',
  '18-fish': 'Victor’s catalogue listing shows this Super Famicom fishing game. Compare the small printed scenes with the later recording.',
  '18-knight': 'This was one of the two Super Famicom titles on Banpresto’s stand. The advertisement below shows both games together.',
  'swguide-18-dokyu1': 'Banpresto listed this Super Famicom conversion alongside Dragon Knight 4. The guide and a December advertisement preserve its early screens.',
  '18-bomb2': 'Hudson showed its fifth Super Famicom Bomberman here and in the Symbolic Zone. The excerpt comes from a Japanese television report.',
  'swguide-18-soccer1': 'The Hudson listing uses the working title Soccer 64. The images below come from the printed exhibition guide.',
  'swguide-18-shin1': 'Bandai’s full-page advertisement paired this handheld collection with its detective adventure. Both were on the December release schedule.',
  '17-cav': 'The catalogue and the publisher’s advertisement preserve this early Japan System Supply project. Its exact position on the wall is an estimate.',
  'swguide-18-chalvo1': 'The broadcast shows two angled Game Boy units under the Chalvo 55 sign. The source carousel includes the printed packaging and manual.',
  'swguide-17-snoopy1': 'The camera pans beneath the blue KEMCO sign to a pair of Game Boy screens. A December magazine preview supplies more views of Snoopy’s journey.'
}
export function stationNote(t) {
  if (t.upright) return 'The television crew filmed an upright with the console under a curved cover and a tethered controller to the right. The number and order of these kiosks are estimates.'
  if (t.key === 'reel' && !['promo','trouble','zelda','mother'].includes(t.chapter))
    return 'The sign above the monitor reads “Video playing.” This excerpt is from the preview shown in the gallery. The precise order of films in the hall is unknown.'
  if (t.id === 2 && t.chapter === 'mahjong') return 'Konami showed Mahjong Master under its curved white sign. The Japanese preview tape preserves a hand in progress.'
  return (t.id && stationNotes[sequenceFor(t.still)[0]]) || t.text || ''
}

export function readingFor(t) {
  if (t.id === 1 && t.chapter !== 'timetrial') return ['guide', ...(t.chapter === 'golf' ? ['games'] : ['report'])]
  if (t.key === 'reel' && !['promo','trouble','mother','zelda'].includes(t.chapter)) return ['clips','guide']
  const primary = sequenceFor(t.still)[0]
  if (['13-gallery','13-dk','13-kirby','17-compile','17-jwing','17-tomgb'].includes(primary)) return [...t.refs,'boyAds']
  return t.refs
}
