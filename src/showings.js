// Evidence for what visitors could do in November 1996. Neither a video
// texture nor a modeled controller establishes whether a game was playable.
// A source is an archive.js key or a [publication, scan leaf / time] pair.
export const formatGroups = {
  play: 'Playable',
  planned: 'Play planned',
  video: 'Video',
  unknown: 'Unconfirmed',
}

function entry(group, label, note, ...sources) {
  return {group, label, note, sources}
}
const played = (...args) => entry('play', 'Playable demo', ...args)
const planned = (...args) => entry('planned', 'Listed as playable', ...args)
const film = (...args) => entry('video', 'Video only', ...args)
const preview = (...args) => entry('video', 'Video preview', ...args)
const listed = (...args) => entry('video', 'Listed for video', ...args)
const unknown = (...args) => entry('unknown', 'Play unconfirmed', ...args)
const missing = (...args) => entry('unknown', 'Display unconfirmed', ...args)
const fam = page => ['fam11', page]
const guide = leaf => ['swguide', leaf]
const club = leaf => ['mex97', leaf]
const tv = sec => ['tv', sec]
const stadium = sec => ['stadium', sec]
const symbol = guide(13)

// The key to the pink プレイOK and green ビデオ出展 labels is on p. 7.
// An unmarked entry in Nintendo's catalogue is not a promise of play.
export const showings = {
  'Mario Kart 64': played(
    'Dan Owsen describes the queues for the play stations. Four competitors also shared a single screen in the tournament.',
    'report', stadium(1239)),
  'Star Fox 64': played(
    'Visitors tried the vibration pack with an unfinished version of Star Fox. Nintendo also demonstrated four-player dogfights.',
    'report', tv(498)),
  'Blast Corps': played(
    'Nintendo demonstrated the vibration pack in this game under its Japanese name, Blast Dozer. Owsen describes feeling each collision.',
    'report', ['vg02',7]),
  'St Andrews': played(
    'Owsen describes trying to get the ball out of the rough. Famimaga 64 marks the golf demo at SETA as playable. The show guide also lists it in the Nintendo 64 Zone.',
    'report', fam(38), guide(12)),
  'Perfect Striker': played(
    'Club Nintendo México describes a multiplayer match. The TV crew also filmed players at Konami’s angled screens.',
    club(21), tv(218), fam(26)),
  'Pro Yakyuu King': played(
    'A TV presenter and a visitor play side by side in the Nintendo row. Famimaga 64 also lists a playable version for Imagineer.',
    tv(194), fam(34)),
  'Wonder Project J2': played(
    'Nintendo Magazine System photographed a player at the game. Famimaga 64 lists a playable demo at Enix.',
    ['nms53',44], fam(28)),
  'Rev Limit': played(
    'SETA held a time trial. Dan Owsen tried two tracks. A British reporter saw only video, so access may have depended on when visitors arrived.',
    tv(427), 'report', fam(42), ['nms53',57]),
  'Wild Choppers': played(
    'Owsen describes getting used to the controls. The Club Nintendo México team also reported on how the helicopter handled.',
    'report', club(24), fam(43)),
  'Morita Shogi 64': planned(
    'Famimaga 64 marked this playable at SETA. A camera caught the modem cartridge and a match on a monitor, but the shot does not show who was playing.',
    fam(43), ['nico',195]),
  'Ikazuchi no Gotoku': planned(
    'Famimaga 64 marked the Go game playable at SETA. We have yet to find an account of a visitor trying it.',
    fam(42)),
  'Powerful Pro Yakyuu 4': played(
    'Owsen describes how easy it was to hit the ball. The Japanese preview also marks this game playable at Konami.',
    'report', fam(16)),
  'Mahjong Master': planned(
    'Famimaga 64 listed a playable version at Konami. The surviving preview tape by itself cannot confirm that visitors played it.',
    fam(27)),
  'Turok': played(
    'Acclaim advertised eight play stations and a 60-inch monitor. Owsen describes how the controls felt after some practice.',
    'report', guide(10), fam(48)),
  'Dual Heroes': played(
    'The show guide lists a video. Nintendo Magazine System photographed a visitor playing the game and reported a playable demo at Hudson.',
    ['nms53',45], ['nms53',54], guide(18)),
  'Blade & Barrel': entry('play', 'Playable on 22 Nov only',
    'Owsen reports hands-on play on the first day, reserved for trade and press. On both public days, 23 and 24 November, Kemco showed video only. The model follows the public days.',
    'report', fam(44)),
  'Human Grand Prix': played(
    'Owsen describes trying the race and shifting gears. Human’s illuminated prize sign is visible in the German booth photograph.',
    'report', ['vg01',31]),
  'Doraemon': played(
    'The German show report explicitly describes a playable demo at Epoch. Owsen also describes trying the controls.',
    ['vg02',13], 'report', fam(46)),
  'Hexen': planned(
    'Famimaga 64 marked GameBank’s demo playable. Owsen describes the frame rate and split-screen mode, without saying whether visitors held the controller.',
    fam(47), 'report', ['joy',31]),
  'Multi Racing Championship': film(
    'The Club Nintendo México report starts at the foot of page 21 and continues on page 22. The reporters saw only video. The earlier Famimaga 64 preview said the format was undecided.',
    club(24), club(23), fam(37)),
  'J.League Dynamite Soccer 64': unknown(
    'Famimaga 64 said Imagineer had yet to decide the format. The later Mexican report describes seeing the game, but does not say who controlled it.',
    fam(37), club(24)),
  'Goemon 5': film(
    'Club Nintendo México saw an edited preview. The catalogue and the Japanese advance report both identify a video exhibit at Konami.',
    club(22), guide(17), fam(20)),
  'Trouble Makers': film(
    'Club Nintendo México describes a video-only showing. Enix’s listing on page 29 carries the green video mark.',
    club(28), guide(16)),
  '3D Shooting': film(
    'Owsen saw Sonic Wings Assault only on video. Nintendo’s guide lists it as 3D Shooting at Video System.',
    'report', guide(19)),
  'Mission: Impossible': film(
    'Owsen saw only a film. Both Japanese listings also give video as the format.',
    'report', fam(50), guide(18)),
  '64 Ōzumō': preview(
    'The guide specifies video. The TV camera follows the game’s placard up to a screen beneath Bottom Up’s sign. It does not show a controller.',
    stadium(298), guide(19), fam(49)),
  'Macross': preview(
    'The official guide marks this as video. A camera filmed the title over the TOMY monitor. No hands-on version is documented.',
    guide(17), ['nico',203]),
  'Super Robot Spirits': preview(
    'The December Famimaga 64 report describes the video and shows the Banpresto booth. The original film has yet to be located.',
    ['fam12',14], guide(18)),
  'Chameleon Twist': preview(
    'Both catalogues specify video. 64 Mario Stadium shows a bank of upper monitors at Japan System Supply. The nearby handheld desks belong to a different game.',
    fam(48), stadium(385), guide(17)),
  'Cavalry Battle 3000': listed(
    'The guide and Famimaga 64 both specify video at Japan System Supply. We have not located the actual reel.',
    guide(17), fam(48)),
  'Soccer 64': listed(
    'Both Japanese listings specify a video presentation at Hudson. The game’s position on the reconstructed stand is an estimate.',
    guide(18), fam(47)),
  'Mahjong 64': missing(
    'The guide lists a video at Koei. Club Nintendo México reported difficulty finding it. The screening remains unconfirmed.',
    club(30), guide(17)),
  'Pro Mahjong Kiwame 64': missing(
    'Famimaga 64 marks booth 22 with ビデオ上映 (video screening). Club Nintendo México reported difficulty finding this game. The planned screening remains unconfirmed.',
    fam(49), guide(16), guide(8), club(30)),
  'Zelda 64': film(
    'Nintendo’s Dan Owsen explicitly says Zelda was shown only on video. The Japanese TV report shows the preview running on a monitor in the hall.',
    'report', tv(636), ['nms53',51]),
  'Mother 3': preview(
    'Next Generation reported a brief appearance on tape. A Japanese TV crew filmed the preview playing on the floor. No hands-on demo is documented for 1996.',
    ['next26',20], tv(627)),
  'Yoshi’s Island 64': film(
    'Owsen describes seeing only brief glimpses on video. Club Nintendo México includes it among the Nintendo previews.',
    'report', club(18)),
  'Kirby’s Air Ride': preview(
    'Club Nintendo México covered this in its 1996 video roundup. The playable build mentioned in the same article was at the previous year’s show.',
    club(19), club(18)),
  'GoldenEye 007': preview(
    'Club Nintendo México groups this title with Nintendo’s video presentations. The surviving compilation also contains a short sequence.',
    club(18), 'clips'),
  'Shadows of the Empire': preview(
    'This excerpt survives on Nintendo’s compilation. We have not established a playable station or the exact monitor that carried it.',
    'clips', club(21)),

  'Bass Fishing No. 1': played(
    'Game Catalogue II shows its presenter fishing with a controller, then cuts back to the catch on the monitor.',
    tv(682), stadium(147)),
  'Game Boy Gallery': played(
    'The presenter tries Manhole on the angled Game Boy desk. The camera moves from the game to the controller in her hands.',
    tv(762), stadium(768)),
  'Kirby no Kirakira Kids': played(
    'The Club Nintendo México team recalls spending quite a while playing and trying to work out the rules of the different modes.',
    club(35), symbol),
  'Pocket Puyo Puyo Tsū': entry('play', 'Playable tournament',
    'Compile ran a Game Boy competition. Its newsletter describes the crowd and shows the winners beside the play desks.',
    ['cc63',12], guide(17)),
}

function group(titles, note, ...sources) {
  for (const name of titles) showings[name] = unknown(note, ...sources)
}
group(['Gunple','Dark Law','Milandra','Pikiinya','Shining Scorpion'],
  'Club Nintendo México describes five Super Famicom games at ASCII. The report does not establish which visitors could play. The display order is estimated.',
  club(32), club(33), guide(16))
group(['Mini 4WD GB Let’s & Go!!'],
  'The Game Boy racer appears in the guide and the Mexican report. Its position beside the Super Famicom games is an estimate.',
  club(36), guide(16))
group(['Sugoroku Ginga Senki','VS Collection'],
  'The guide lists both Super Famicom games. Club Nintendo México describes VS Collection and a board game it calls Sugoroku Wars, likely the guide’s Sugoroku Ginga Senki. The side displays are inferred.',
  club(34), guide(19))
group(['Super Chinese Fighter GB'],
  'The Game Boy roundup names this game and Scheherazade Densetsu. The guide supplies a picture only for the fighting game. The stand layout is estimated.',
  club(37), guide(16))
group(['Pro Wrestling Game'],
  'Club Nintendo México describes a preliminary Hudson wrestling project. This display uses its two printed pictures. The title is descriptive and the original presentation format is unknown.',
  club(26), club(28))
group(['Pinocchio'],
  'Club Nintendo México names Pinocchio among three games at Capcom. The guide also places it in the Symbolic Zone. Hands-on access remains uncertain.',
  club(32), symbol, guide(16))
group(['Mahō Seiki Eltale'],
  'The guide lists Imagineer’s RPG. Club Nintendo México covers it alongside the baseball game, but does not describe a playable build. The side monitor is an estimate.',
  guide(16), club(23))
group(['Pro Yakyū Nettō Puzzle Stadium'],
  'Club Nintendo México reports that Coconuts Japan presented this baseball puzzle game. Its screen image fills a gap in the guide, which printed a placeholder. Hands-on access is unknown.',
  club(34), guide(17))
group(['GeGeGe no Kitarō'],
  'The guide places this handheld game in the Symbolic Zone and lists it under Bandai. The handheld roundup names all three titles. A second display at Bandai is inferred.',
  symbol, guide(18), club(37))
group(['Dragon Quest III'],
  'The guide places the game in the Symbolic Zone and lists it under Enix. The report covers the game but does not establish a second cabinet at the publisher stand.',
  symbol, guide(16), club(31))
group(['Bomberman B-Daman','Momotaro Dentetsu HAPPY',
       'Super Donkey Kong 3','Bomberman GB 3','Donkey Kong Land'],
  'The guide lists this title in the Symbolic Zone. The photographs show play stations in the row, but do not settle whether visitors could play this particular game.',
  symbol)
group(['Super Bomberman 5'],
  'The guide lists this game in the Symbolic Zone and at Hudson. The broadcast shows gameplay, but does not establish which visitors could play it.',
  symbol, tv(719))
group(['Street Fighter Zero 2','Donald Duck in Maui Mallard'],
  'Club Nintendo México identifies the three Super Famicom games at Capcom. The report does not specify which had hands-on demos.',
  club(32), guide(16))
group(['Dōkyūsei 2','Dragon Knight 4'],
  'Club Nintendo México reports that Banpresto presented both Elf games. The photograph leaves the screen order and hands-on access uncertain.',
  club(33), club(34), ['fam12',14], guide(18))
group(['Fune Tarō','Detective Conan','Crayon Shin-chan'],
  'The game appears in the official catalogue without a video mark. The listing alone cannot confirm that visitors could play it.',
  guide(18))
group(['Jissen Pachi-Slot Twin','Tetris Plus','Mini 4 Boy','Pachio-kun Game Gallery'],
  'The game appears in the official catalogue without a video mark. The listing alone cannot confirm that visitors could play it.',
  guide(17))
group(['Nintama Rantarō 3'],
  'The catalogue identifies this game at Culture Brain. The Mexican report also lists it, but neither confirms hands-on play.',
  guide(16), club(34))
group(['Midori no Makibaō'],
  'The TV crew caught two handheld desks at TOMY. The guide identifies the horse racing game, but this shot does not show a visitor playing it.',
  stadium(276), guide(17))
group(['Chalvo 55'],
  'The broadcast shows the title between two angled Game Boy desks. The view is too brief to verify hands-on play.',
  stadium(385), guide(18))
group(['Snoopy no Hajimete no Otsukai'],
  'The broadcast shows Kemco’s Game Boy screens. The guide gives just one handheld title, but the footage does not clearly show a visitor playing it.',
  stadium(364), guide(17))

// The title directory reports the whole event. A station must also tell
// visitors when the screen they are facing was a separate viewing display.
const alsoPlayable = {'Rev Limit':'SETA',Turok:'Acclaim','Dual Heroes':'Hudson'}
export function showingFor(t) {
  const title=t.displayTitle||t.title
  const record=showings[title]
  if(!t.still || !record)return undefined
  if(t.key==='corner')return preview('The plans show four units here. The film selection is an interpretation. '+record.note, guide(8), ...record.sources)
  if(t.key==='reel'&&alsoPlayable[title])
    return entry('video','Video here · Playable at '+alsoPlayable[title],
      'This monitor shows a preview from the compilation. '+record.note, ...record.sources, 'clips')
  if(t.id===9 && t.platform==='video')
    return entry('video','Big screen · 8 play stations',record.note,...record.sources)
  return record
}
