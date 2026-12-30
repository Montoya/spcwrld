import { booths } from './plan.js'
import { satelliteReport } from './footage.js'

// Famicom Space World ’95. A catalogue entry documents a proposed exhibit.
// Only mark hands-on play when there is separate evidence for it.
const guide = page => 'https://www.virtual-boy.com/magazines/famitsu/famicom-space-world-95-official-guidebook/scans/?view=' + page
const gameZero = page => 'https://www.gamezero.com/team-0/articles/industry/shoshinkai_1995/nu64-' + page + '.html'
// Computer and Video Games, issue 171, February 1996. Report from the show.
const cvg = page => 'https://www.nintendo64ever.com/scans/mags/Scan-Magazine-997-' + page + '.jpg'
const videoList = 'https://www.youtube.com/watch?v=NDuyk_JmUmk'
const vbReport = 'https://www.virtual-boy.com/events/famicom-space-world-95/'

// The new machine had its own area and its own preview reel. The titles
// below are separate from the 150 cards in the distributed software guide.
// Japanese labels include transliterations of working English titles.
const n64 = [
  ['mario-64', 'Super Mario 64', 'スーパーマリオ64', 'Playable', 'Visitors could try the new control stick before entering a level by stretching Mario’s face on the title screen. CVG reported the game was only half complete.', cvg(22)],
  ['kirby-64', 'Kirby Bowl 64', 'カービィボウル64', 'Playable', 'CVG reported that the prototype was about 20% complete. Visitors could ride down a checkered slope or join a four-player contest to knock rivals out of the arena.', cvg(18)],
  ['zelda-64', 'The Legend of Zelda 64', 'ゼルダの伝説64', 'Video', 'Link duels an armored opponent in the brief demonstration. The finished adventure would take another three years to reach stores.', videoList],
  ['mario-kart-64', 'Super Mario Kart R', 'スーパーマリオカートR', 'Video', 'The R in the working title disappeared before launch. Four drivers sharing one television made a good case for the four controller sockets.', gameZero(4)],
  ['wave-race', 'Wave Race 64', 'ウエーブレース64', 'Video', 'The early water racer featured futuristic boats. Game Zero singled out the way the water moved beneath them.', gameZero(4)],
  ['star-fox-64', 'Star Fox 64', 'スターフォックス64', 'Video', 'The Arwing appeared in the first round of previews. Reporters were already speculating about its connection to the shelved Super Famicom sequel.', gameZero(5)],
  ['pilotwings-64', 'Pilotwings 64', 'パイロットウイングス64', 'Video', 'The flight simulator appeared in the preview program. In June it joined Mario on Japanese shelves for the launch of the console.', gameZero(5)],
  ['body-harvest', 'Body Harvest', 'ボディハーベスト', 'Video', 'DMA Design’s alien invasion appeared on Nintendo’s first list of attractions. The game took until 1998 to reach players.', gameZero(5)],
  ['shadows', 'Star Wars: Shadows of the Empire', 'スター・ウォーズ 帝国の影', 'Video', 'The LucasArts preview focused on the battle of Hoth. Snowspeeders attack the walkers from The Empire Strikes Back.', cvg(18)],
  ['creator', 'Creator', 'クリエイター', 'Video', 'Software Creations used a dinosaur walking through volcanic terrain to introduce a suite of creative tools. The project evolved into Mario Artist: Paint Studio.', 'https://www.timeextension.com/features/the-making-of-mario-artist-paint-studio-the-japan-exclusive-mario-paint-successor'],
  ['buggy-boogie', 'Buggy Boogie', 'バギーブギー', 'Video', 'This vehicle project appeared under a working title alongside Mario Kart. It never reached the N64 in stores.', gameZero(5)],
  ['goldeneye', 'GoldenEye 007', 'ゴールデンアイ 007', 'Video', 'Producer Martin Hollis told CVG that his team visited the film set six times. The early footage already showed the first-person perspective.', cvg(19)],
  ['blast-dozer', 'Blast Dozer', 'ブラストドーザー', 'Video', 'Producer Martin Wakeley described clearing a route for a truck carrying a runaway nuclear reactor. Rare’s demolition game reached North America as Blast Corps.', cvg(19)],
].map(([id, title, jp, format, note, url]) => ({
  id, title, jp, publisher: 'Nintendo', platform: 'N64', format, note, url, booth: 0,
}))

// The guide uses red numbered dots for exhibitors. Zero denotes an unnumbered
// area. The order on each page is left to right, top to bottom (3 × 4).
const publishers = Object.fromEntries(booths.map(({ id, name }) => [id, name]))
publishers[0] = 'Nintendo'
publishers[51] = 'Bandai' // The guide credits Angel and Yutaka individually on three cards.

// Shoshinkai’s selection in the unnumbered Symbolic Zone (guide pp. 8–10).
const highlights = {
  8: ['dragon-quest-6', 'magical-adventure-3', 'goemon', 'mario-rpg', 'bahamut-lagoon'],
  9: ['gun-hazard', 'shiren', 'phantasia', 'famista-5', 'kirby-super-star', 'fire-emblem'],
  10: ['tengai-zero', 'momotetsu', 'kirby-block-ball', 'pocket-monsters', 'bound-high', 'wario-land'],
}
const symbolicPages = Object.fromEntries(Object.entries(highlights).flatMap(([page, ids]) =>
  ids.map(id => [id, Number(page)])))

// The four satellite-compatible Super Famicom cartridges also appeared in
// the Satellaview corner (p. 37). Keep one record for each, indexed as BS.
const pages = {
  20: [
    [49, 'super-shogi', 'Super Shogi 3: Kitaihei', 'スーパー将棋3〜棋太平〜', 'I’Max promoted faster play against a computer opponent in the third entry of its shogi series.'],
    [49, 'ball-bullet-gun', 'Ball Bullet Gun', 'ボール ブレット ガン', 'I’Max promised over 60 types of guns for this simulation of team survival games. The screenshot shows a map and an equipment panel.'],
    [35, 'quarterback', 'NFL Quarterback Club ’96', 'NFLクォーターバッククラブ’96', 'Acclaim’s American football game promised a chance to develop a custom player and send him onto the field.'],
    [35, 'big-hurt', 'Big Hurt Baseball', 'BIG HURT ベースボール', 'Frank Thomas lent his nickname to Acclaim’s baseball game. The guide showed a view from behind the batter.'],
    [35, 'wrestlemania', 'WrestleMania: The Arcade Game', 'レッスルマニア・ジ・アーケードゲーム', 'The catalogue paired Acclaim’s arcade wrestling conversion with a shot of the ring.'],
    [35, 'revolution-x', 'Revolution X', 'レボリューションX', 'Acclaim previewed the arcade shooter featuring the rock band Aerosmith.'],
    [45, 'rpg-maker-2', 'RPG Maker 2', 'RPGツクール2', 'The Satellaview stand showed how a game made at home could receive extra data, including material made with ASCII’s music editor.', 'BS'],
    [45, 'kanaderu', 'Ongaku Tsukuru: Kanaderu', '音楽ツクール かなでーる', 'Look for the staff and piano keys in the catalogue. This tentative title was part of ASCII’s group of home creation tools.'],
    [45, 'sound-novel', 'Sound Novel Maker', 'サウンドノベルツクール', 'ASCII’s editor let players write interactive fiction and choose sound effects to accompany each scene.'],
    [45, 'derby-bs', 'Derby Stallion BS', 'ダービースタリオンBS', 'The satellite demonstration proposed updating data on breeding stock without replacing the horse-racing cartridge.', 'BS'],
    [45, 'tower-dream', 'Tower Dream', 'タワードリーム', 'A board game about buying lots and constructing buildings. ASCII showed a board arranged around a central city block.'],
    [45, 'best-shot', 'Best Shot Pro Golf', 'ベストショット プロゴルフ', 'Alongside its creation tools, ASCII promoted a simulation about developing a professional golfer.'],
  ],
  21: [
    [46, 'battletech', 'BattleTech 3050', 'バトルテック 3050', 'ASK Kodansha’s guide entry showed a giant combat machine from a high, angled viewpoint.'],
    [13, 'dokapon', 'Dokapon Gaiden', 'ドカポン外伝 〜炎のオーディション〜', 'Asmik’s board game spin-off combined travel around a map with contests against the other players.'],
    [13, 'lennus-2', 'Lennus II', 'レナスII −封印の使徒−', 'The sequel to Lennus shared Asmik’s catalogue space with Dokapon. A fantasy battle filled its preview panel.'],
    [15, 'family-games', 'Athena no Kateiban', 'アテナの家庭盤 〜ファミリーゲームス〜', 'Athena packaged five board games for family play on a shared TV.'],
    [15, 'virtual-bowling', 'Virtual Bowling', 'バーチャルボウリング', 'Athena used a view down a bowling lane to show depth. The guide listed a price of ¥5,300. The game reached Japanese stores on December 22, 1995.', 'VB'],
    [16, 'tom-jerry', 'Tom and Jerry 2', 'トムとジェリー2 〜トムVSジェリー〜', 'Altron’s page showed the cartoon rivals in a side-scrolling chase. The projected release was still months away.'],
    [18, 'anubis', 'Getsumen no Anubis', '月面のアヌビス', 'One of two illustrated adventures from Imagineer. Its story unfolds on the moon.'],
    [18, 'zakuro', 'Zakuro no Aji', 'ざくろの味', 'Imagineer placed this Japanese horror adventure beside its lunar science-fiction story.'],
    [18, 'god', 'G.O.D.', 'G・O・D 〜目覚めよと呼ぶ声が聴こえ〜', 'Imagineer pictured the adventurers facing an enormous whale in this role-playing game set in Japan.'],
    [18, 'gt-racing', 'GT Racing', 'GTレーシング', 'The guide caught Imagineer’s racing game at the mode selection screen.'],
    [18, 'simcity', 'SimCity Limited', 'シムシティLimited', 'Imagineer used this working title for its city-building preview, illustrated with an overhead view of the town.'],
    [18, 'doom', 'Doom', 'ドゥーム', 'Imagineer’s deep red screenshot showed what a first-person PC shooter could look like on the Super Famicom.'],
  ],
  22: [
    [26, 'cooly-skunk', 'Cooly Skunk', 'クーリースカンク', 'Visit previewed a skunk riding a snowboard on the Super Famicom. The familiar PlayStation version came later.'],
    [29, 'dark-half', 'Dark Half', 'ダークハーフ', 'Enix promoted a role-playing story told from opposing perspectives, switching between the hero and his enemy.'],
    [29, 'dragon-quest-6', 'Dragon Quest VI', 'ドラゴンクエストVI 幻の大地', 'One of the 13 Super Famicom selections in the Symbolic Zone. The guide advertised a December 9 launch at ¥11,400.'],
    [29, 'magatama', 'Magatama Densetsu', '勾玉伝説', 'The guide advertised an action adventure set in ancient Japan, with a swordsman facing a large creature in the snow.'],
    [29, 'guruguru', 'Mahojin Guru Guru 2', '魔法陣グルグル2', 'The second role-playing adaptation of the fantasy comedy appeared in Enix’s lineup for the following spring.'],
    [24, 'doraemon-4', 'Doraemon 4', 'ドラえもん4 のび太と月の王国', 'Epoch listed this lunar adventure beside another Doraemon game bound for a different system.'],
    [24, 'doraemon-vb', 'Doraemon: Obake Land', 'ドラえもん のび太のドキドキ！おばけランド', 'Epoch proposed a haunted amusement park for the headset. The planned March 1996 release was canceled.', 'VB'],
    [33, 'theme-park', 'Theme Park', 'テーマパーク', 'Electronic Arts Victor presented the park-building simulation with a view of paths winding between rides.'],
    [14, 'lodoss', 'Record of Lodoss War', 'ロードス島戦記', 'Kadokawa brought its fantasy novel series to the guide as an isometric role-playing game.'],
    [10, 'maui', 'Donald Duck in Maui Mallard', 'ドナルドダックのマウイマラード', 'Capcom listed this tentative title with a production notice where a screenshot would usually appear.'],
    [10, 'pinocchio', 'Pinocchio', 'ピノキオ', 'Another Capcom project listed under a working title with no screenshot in the guide.'],
    [10, 'final-fight', 'Final Fight Tough', 'ファイナルファイト タフ', 'The third Final Fight game used the name Tough in Japan. Capcom showed a street fight in its catalogue panel.'],
  ],
  23: [
    [10, 'magical-adventure-3', 'Mickey & Donald: Magical Adventure 3', 'ミッキーとドナルド マジカルアドベンチャー3', 'The Symbolic Zone featured the third game in Capcom’s series. Donald joined Mickey as a partner.'],
    [10, 'rockman-x3', 'Rockman X3', 'ロックマンX3', 'The Japanese name for Mega Man X3. Capcom’s panel advertised a December 1 release, just days after the show.'],
    [6, 'chinese-world', 'Super Chinese World 3', 'スーパーチャイニーズワールド3', 'Culture Brain highlighted its combat system in this martial arts adventure.'],
    [6, 'nintama-2', 'Nintama Rantaro 2', '忍たま乱太郎2', 'A production notice filled this panel. The neighboring Game Boy entry already had a picture.'],
    [6, 'nintama-gb', 'Nintama Rantaro GB', '忍たま乱太郎GB', 'Culture Brain advertised a handheld companion to its Super Famicom ninja series.', 'GB'],
    [11, 'fishing', 'Fishing Koshien', 'フィッシング甲子園', 'King Records presented its fishing simulation with a view across the water from a boat.'],
    [37, 'blizzard-yuki', 'Bishojo Wrestler Retsuden', '美少女レスラー列伝 ブリザードYuki乱入!!', 'KSS combined wrestling management with action inside the ring.'],
    [37, 'yokai', 'Mizuki Shigeru no Yokai Hyakki Yako', '水木しげるの妖怪百鬼夜行', 'The board in this KSS game takes players around Japan in pursuit of supernatural creatures.'],
    [37, 'mujinto', 'Mujinto Monogatari', '無人島物語', 'KSS previewed a survival simulation about managing resources on a deserted island.'],
    [37, 'wedding-peach', 'Wedding Peach', 'ウェディングピーチ 〜じゃ魔ピーパニック〜', 'The guide illustrated this handheld puzzle game with a grid of hearts.', 'GB'],
    [47, 'angelique', 'Angelique Premium Box', 'アンジェリーク プレミアムBOX', 'Koei’s special edition promised extras for players raising a candidate to rule the universe.'],
    [47, 'eiketsuden', 'Sangokushi Eiketsuden', '三國志英傑伝', 'Koei showed a turn-based battle from its adaptation of the Three Kingdoms story.'],
  ],
  24: [
    [47, 'tenshoki', 'Nobunaga’s Ambition: Tenshoki', '信長の野望・天翔記', 'The historical strategy series led this page of the guide with a portrait and a map of rival territories.'],
    [50, 'pachio', 'Pachio-kun Special 3', 'パチ夫くんSPECIAL3', 'Coconuts Japan’s third Special game used a brightly colored pachinko board as its preview image.'],
    [50, 'ice-hockey', 'Fighting Ice Hockey', 'ファイティングアイスホッケー', 'Coconuts Japan also listed an ice hockey simulation with a view along the rink.'],
    [50, 'proteus', 'Proteus Zone', 'プロテウスゾーン', 'The guide listed a three-dimensional shooter but printed a production notice in place of a screenshot. The project was later canceled.', 'VB'],
    [25, 'p-man', 'P-Man GB', 'P-マン GB', 'KEMCO’s handheld platform adventure appeared next to the publisher’s Virtual Boy baseball preview.', 'GB'],
    [25, 'virtual-baseball', 'Virtual Pro Baseball ’96', 'バーチャルプロ野球’96', 'KEMCO advertised updated player data for its second season of stereoscopic baseball. The sequel, also known as Virtual League Baseball 2, was canceled.', 'VB'],
    [34, 'goemon', 'Ganbare Goemon: Kirakira Dochu', 'がんばれゴエモン きらきら道中', 'Konami sent Goemon’s party into space. The guide also promoted four-player play with a multitap.'],
    [34, 'stable-star', 'Stable Star', '厩舎物語 Stable Star', 'Konami’s horse-racing preview showed the management side, with a screen full of statistics.'],
    [34, 'parodius', 'Jikkyō Oshaberi Parodius', '実況おしゃべりパロディウス', 'Konami’s guide advertisement drew attention to the commentary, two-player mode and save feature.'],
    [34, 'max-voltage', 'Power Pro Wrestling ’96', '実況パワープロレスリング’96 マックスボルテージ', 'Konami used the subtitle Max Voltage for the wrestling entry in its sports lineup.'],
    [34, 'power-baseball', 'Powerful Pro Baseball 3', '実況パワフルプロ野球3', 'The catalogue showed a pitch from behind the batter in the third edition of Konami’s baseball game.'],
    [34, 'maruko', 'Chibi Maruko-chan', 'ちびまる子ちゃん めざせ！南のアイランド!!', 'A party game with the cast of the animated series. The guide placed it in Konami’s December lineup.'],
  ],
  25: [
    [34, 'tokimeki', 'Tokimeki Memorial', 'ときめきメモリアル 〜伝説の樹の下で〜', 'Konami devoted a two-page advertisement to this Super Famicom edition and its spring release plans.'],
    [31, 'puyo-2', 'Super Puyo Puyo 2', 'す〜ぱ〜ぷよぷよ通', 'Count the four narrow playfields across the top of the picture. Compile added a mode for four people to play together.'],
    [38, 'yamasa', 'Jissen Pachislot: Yamasa Densetsu', '実戦パチスロ必勝法！山佐伝説', 'Sammy’s slot machine simulation appeared alongside a separate guide listing for a dedicated lever controller.'],
    [38, 'pachinko-2', 'Jissen Pachinko Hisshoho! 2', '実戦パチンコ必勝法！2', 'The other Sammy preview switched from spinning reels to a pachinko playfield.'],
    [19, 'oekaki', 'O-chan no Oekaki Logic', 'おーちゃんのお絵かきロジック', 'This Sunsoft puzzle game used numbers along the edges of a grid to reveal a hidden picture.'],
    [19, 'pachinko-4', 'Hissatsu Pachinko Collection 4', '必殺パチンココレクション4', 'Sunsoft previewed the fourth game in its collection with a close view of a decorated machine.'],
    [27, 'horai', 'The Adventure of Horai High School', '蓬莱学園の冒険！', 'J-Wing’s lone Super Famicom card on this page depicts a school adventure with a large cast of students.'],
    [27, 'deathmount', 'Out of the Deathmount', 'OUT OF THE DEATHMOUNT', 'The guide described a near-future shooter in which players would aim two guns at enemies at different depths. The planned March 1996 release was canceled.', 'VB'],
    [27, 'j-league', 'J.League 3D Stage', 'Jリーグ3Dステージ', 'J-Wing listed its soccer game under a working title, with a production notice in place of a picture. The game was later canceled.', 'VB'],
    [27, 'virtual-lab', 'Virtual Lab', 'バーチャルLAB', 'The guide pictured tubes falling into a container. This puzzle game reached Japanese shops on December 8, 1995.', 'VB'],
    [23, 'mario-rpg', 'Super Mario RPG', 'スーパーマリオRPG', 'Nintendo and Square shared credit for this collaboration. The guide’s Symbolic Zone section also illustrated it with a different scene.', 'SFC', 'Nintendo / Square'],
    [23, 'bahamut-lagoon', 'Bahamut Lagoon', 'バハムート ラグーン', 'The guide paired Square’s airborne tactical adventure with a winter release date. Players would raise dragons to fight alongside them.'],
  ],
  26: [
    [23, 'gun-hazard', 'Front Mission: Gun Hazard', 'フロントミッションシリーズ ガンハザード', 'This side story moved Front Mission’s machines into side-view action. It also earned a place in the Symbolic Zone.'],
    [32, 'energy-breaker', 'Energy Breaker', 'エナジーブレイカー', 'Taito’s fantasy adventure used a high diagonal view to show the terrain around each character.'],
    [32, 'chaos-seed', 'Chaos Seed', 'カオスシード 〜風水回廊記〜', 'Taito introduced a dungeon-building game where the player designs and defends the underground rooms.'],
    [32, 'jinsei', 'Daibakusho Jinsei Gekijo', '大爆笑人生劇場 〜ずっこけサラリーマン編〜', 'Taito turned an office worker’s career into a board game, complete with a route through a miniature city.'],
    [52, 'arabian-nights', 'Arabian Nights', 'アラビアンナイト 〜砂漠の精霊王〜', 'Takara’s role-playing preview took place in a desert kingdom and featured a spirit king.'],
    [52, 'okuman', 'Super Okuman Choja Game', 'スーパー億万長者ゲーム', 'Takara’s business board game was advertised for November 24, the day of the trade show.'],
    [52, 'princess-maker', 'Princess Maker', 'プリンセスメーカー 〜Legend of Another World〜', 'The guide used the English subtitle Legend of Another World for Takara’s child-raising simulation.'],
    [52, 'pu-taro', 'Kuma no Pu-taro', 'クマのプー太郎 〜宝さがしだ大入ゲームバトル！〜', 'A collection of games built around a treasure hunt, listed with Takara’s handheld titles.', 'GB'],
    [52, 'king-of-fighters', 'The King of Fighters', '熱闘 ザ・キング・オブ・ファイターズ', 'Takara’s handheld adaptation reduced arcade fighters to small figures with oversized heads.', 'GB'],
    [52, 'toshinden', 'Battle Arena Toshinden', '熱闘 闘神伝', 'The guide paired this compact version of the arena fighter with Takara’s other Game Boy fighting game.', 'GB'],
    [3, 'shiren', 'Shiren the Wanderer', '不思議のダンジョン2 風来のシレン', 'Chunsoft’s second Mystery Dungeon game also occupied the inside cover. Its changing dungeon layouts were a central selling point.'],
    [3, 'shiren-gb', 'Shiren the Wanderer GB', '風来のシレンGB', 'The handheld project shared its page with the Super Famicom game. Both panels showed a view down into a dungeon.', 'GB'],
  ],
  27: [
    [7, 'augusta-3', 'Masters New: Harukanaru Augusta 3', 'MASTERS New 遙かなるオーガスタ3', 'T&E Soft showed off the golf course with a view from the trees looking out across the green.'],
    [7, 'polygo', 'Polygo Block', 'ポリゴブロック', 'Visitors reportedly tried rotating pieces in three dimensions. The Japanese release was canceled, but Nintendo published 3-D Tetris in North America on March 22, 1996.', 'VB'],
    [5, 'motteke', 'Motteke Oh! Dorobo', 'もってけOh！ドロボー', 'Data East’s board game sent rival thieves across a map in pursuit of valuables.'],
    [22, 'mask', 'The Mask', 'MASK マスク', 'Toho advertised a Super Famicom action game based on the film, with a Japanese release planned for spring.'],
    [48, 'madou', 'Madō Monogatari', '魔導物語 〜はなまる大幼稚園児〜', 'The cast of Puyo Puyo returned for Tokuma’s role-playing game, this time with a kindergartner as the lead.'],
    [28, 'chacha', 'Akazukin Chacha', '赤ずきんチャチャ', 'Tomy previewed a role-playing adaptation of the anime about a young witch and her friends.'],
    [28, 'disneyland', 'Tokyo Disneyland: Mystery Tour', '東京ディズニーランド ミッキーのシンデレラ城ミステリーツアー', 'Tomy based its handheld action game on an attraction at Tokyo Disneyland.', 'GB'],
    [28, 'njpw', 'New Japan Pro Wrestling', '新日本プロレスリング 激闘伝説', 'Tomy’s Virtual Boy entry put the viewer just outside a wrestling ring. Its planned December 1995 release was canceled.', 'VB'],
    [4, 'super-bass', 'JB: The Super Bass', 'JB ザ・スーパーバス', 'Naxat promoted the inclusion of more than 700 anglers in its competitive fishing simulation.'],
    [4, 'jumpin-derby', 'Jumpin’ Derby', 'Jumpin’ Derby', 'The guide pictured the horses leaping a fence together in Naxat’s action-oriented racing game.'],
    [40, 'famista-5', 'Super Famista 5', 'スーパーファミスタ5', 'This tentative title was Namco’s sports selection in the Symbolic Zone. The guide pictured the batter waiting at home plate.'],
    [40, 'phantasia', 'Tales of Phantasia', 'テイルズ オブ ファンタジア', 'Namco promoted the size of its 48-megabit cartridge in the Symbolic Zone section. The guide listed a December 15 release.'],
  ],
  28: [
    [1, 'bound-high', 'Bound High!', 'BOUND HIGH', 'Visitors could try this bouncing-ball game alongside Wario Land in the Symbolic Zone. The team finished the game and manual, but the advertised February release was canceled.', 'VB'],
    [41, 'parlor-cr', 'Parlor! Parlor! IV CR', 'Parlor！パーラー！IV CR', 'Telenet’s CR edition appeared beside another pachinko simulation. The two cards show different machine designs.'],
    [41, 'parlor-3', 'Parlor! Parlor! 3', 'Parlor！パーラー！3', 'The third numbered entry from Telenet featured five pachinko brands.'],
    [9, 'ys-5', 'Ys V: Kefin', 'イースV 失われた砂の都ケフィン', 'Nihon Falcom’s next Ys game featured a lost desert city. The guide advertised it for the end of December.'],
    [0, 'kirby-super-star', 'Kirby Super Deluxe', '星のカービィ スーパーデラックス', 'The Symbolic Zone preview used a working title and listed a February launch. Players in North America would know it as Kirby Super Star.'],
    [0, 'fire-emblem', 'Fire Emblem: Hikari o Tsugu Mono', 'ファイアーエムブレム 光をつぐもの', 'The working subtitle meant “Heir to the Light.” Nintendo later released this Super Famicom game as Genealogy of the Holy War.'],
    [0, 'kirby-block-ball', 'Kirby’s Block Ball', 'カービィのブロックボール', 'One of just two Game Boy selections in the Symbolic Zone. The preview showed Kirby bouncing through a field of blocks.', 'GB'],
    [0, 'pocket-monsters', 'Pocket Monsters', 'ポケットモンスター', 'The show presented Pokémon Red and Green under one name, Pocket Monsters. The TV footage shows Green running on a Super Game Boy. The guide described link cable trading, listed December 21, 1995 as the tentative release date and credited only Game Freak and Nintendo. The final release also credited Creatures.', 'GB'],
    [0, 'wario-land', 'Virtual Boy Wario Land', 'バーチャルボーイ ワリオランド アワゾンの秘宝', 'Visitors could move between near and distant platforms on a headset in the Symbolic Zone. Nintendo released the game in Japan on December 1, 1995.', 'VB'],
    [42, 'gokinjo', 'Gokinjo Bokentai', 'ごきんじょ冒険隊', 'Pioneer LDC’s role-playing game followed a kindergartner exploring the neighborhood. Its full-page advertisement appears on page 33.'],
    [36, 'isozuri', 'Isozuri: Rito-hen', '磯釣り −離島篇−', 'The first of two fishing games in Pack-In-Video’s lineup featured anglers working the rocky coastline.'],
    [36, 'umi', 'Umi no Nushi Tsuri', '海のぬし釣り', 'This ocean fishing adventure shared its catalogue page with the publisher’s island fishing simulation.'],
  ],
  29: [
    [36, 'harvest-moon', 'Harvest Moon', '牧場物語', 'Pack-In-Video’s farming game appeared as Bokujō Monogatari. The show guide also devoted an advertisement to the passing seasons and life on the farm.'],
    [36, 'monstania', 'Monstania', 'モンスタニア', 'Pack-In-Video previewed a fantasy adventure set on an island inhabited by mysterious creatures.'],
    [12, 'koryu', 'Koryu no Mimi', '黄龍の耳', 'VAP’s manga adaptation appeared in a side-view action scene on a city street.'],
    [12, 'double-yakuman', 'Virtual Double Yakuman', 'バーチャル ダブル役満', 'VAP proposed a headset version of its mahjong series with a view across the table toward an opponent. The Virtual Boy edition was canceled.', 'VB'],
    [30, 'zenki', 'Kishin Doji Zenki', '鬼神童子ZENKI 電影雷舞', 'Hudson’s action game carried a release date of November 24, coinciding with the industry event.'],
    [30, 'takada', 'Saikyo Takada Nobuhiko', '最強 高田延彦', 'This Hudson title put the Japanese professional wrestler’s name on the cover and the player in the ring.'],
    [30, 'same-game', 'Same Game', '鮫亀', 'Hudson’s guide picture shows rows of faces. A satellite download could turn the same puzzle into a set of Mario tiles.', 'BS'],
    [30, 'momotetsu', 'Super Momotaro Dentetsu DX', 'スーパー桃太郎電鉄DX', 'Hudson’s railway board game joined the Symbolic Zone. Its guide panel shows a train surrounded by towns on the map.'],
    [30, 'tengai-zero', 'Tengai Makyo Zero', '天外魔境ZERO', 'Hudson highlighted events that change with real time in this Super Famicom role-playing game.'],
    [30, 'doremi', 'DoReMi Fantasy', 'ドレミファンタジー ミロンのドキドキ大冒険', 'Hudson’s musical adventure returned Milon to a side-scrolling world of platforms and bubbles.'],
    [30, 'vb-bomberman', 'Virtual Bomberman', 'バーチャルボンバーマン', 'The guide advertised a February 1996 release for Hudson’s new Bomberman game. The project was later canceled.', 'VB'],
    [51, 'sd-puzzle', 'SD Gundam Puzzle', 'SDガンダムパズル', 'Two tall playfields and miniature robots illustrated this tentative puzzle title from Bandai.'],
  ],
  30: [
    [51, 'gnext', 'SD Gundam G Next', 'SDガンダム GNEXT', 'Bandai also brought this strategy cartridge to the Satellaview area to promote extra maps and new mobile suits.', 'BS'],
    [51, 'z-gundam', 'Mobile Suit Z Gundam', '機動戦士Zガンダム', 'The guide showed a tactical map for this adaptation of the televised series.'],
    [51, 'shonin', 'Shonin yo, Taishi o Idake!!', '商人よ、大志を抱け!!', 'Bandai included a merchant board game among its many animated-series adaptations.'],
    [51, 'gundam-wing', 'Mobile Suit Gundam Wing', '新機動戦記ガンダムW', 'The preview showed two giant machines in a side-view duel. Bandai advertised the game for spring.'],
    [51, 'hyper-dimension', 'Dragon Ball Z: Hyper Dimension', 'ドラゴンボールZ Hyper Dimension', 'A flash fills the center of Bandai’s preview image for its next Dragon Ball fighting game.'],
    [51, 'sailor-panic', 'Sailor Moon SuperS: Fuwa Fuwa Panic', '美少女戦士セーラームーンSuperS ふわふわパニック', 'The first of two Sailor Moon listings on the page was a competitive puzzle game.'],
    [51, 'dimension-war', 'SD Gundam Dimension War', 'SDガンダム DIMENSION WAR', 'Bandai’s strategy game made elevation part of combat. It launched in Japan on December 22, 1995, the same day as Virtual Bowling.', 'VB'],
    [51, 'rai', 'Ginga Sengoku Gun’yuden Rai', '銀河戦国群雄伝 ライ', 'Bandai and Angel promoted a strategy game about fleets at war across a galaxy.', 'SFC', 'Bandai / Angel'],
    [51, 'sailor-fight', 'Sailor Moon SuperS: Shuyaku Sodatsusen', '美少女戦士セーラームーンSuperS 全員参加!! 主役争奪戦', 'In the second Sailor Moon listing, the cast faced off in a fighting game from Bandai and Angel.', 'SFC', 'Bandai / Angel'],
    [51, 'yatterman', 'New Yatterman', 'NEWヤッターマン 難題かんだいヤジロベエ', 'Bandai and Yutaka advertised a series of action challenges against the Doronbo gang from the animated series.', 'SFC', 'Bandai / Yutaka'],
    [17, 'ackman', 'Go Go Ackman 3', 'GO GO ACKMAN3', 'Banpresto’s third Ackman game shared the page with another side-scrolling action preview.'],
    [17, 'great-battle', 'The Great Battle V', 'ザ・グレイトバトルV', 'Banpresto illustrated this crossover with a shootout viewed from behind the player.'],
  ],
  31: [
    [17, 'tsukikomori', 'Tsukikomori', '晦 −つきこもり−', 'The guide illustrated Banpresto’s horror story with a photographic portrait.'],
    [17, 'traverse', 'Traverse: Starlight & Prairie', 'TRAVERSE Starlight & Prairie', 'Banpresto’s fantasy adventure emphasized the freedom to explore its terrain and choose a route through the story.'],
    [17, 'oni', 'Bakumatsu Korinden Oni', '幕末降臨伝ONI', 'The latest Oni role-playing adventure took place near the end of Japan’s shogunate.'],
    [17, 'farland', 'Farland Story 2', 'ファーランドストーリー2', 'Banpresto’s second Farland Story entry showed opposing characters on a side-view battlefield.'],
    [17, 'masou', 'Masou Kishin', '魔装機神 スーパーロボット大戦外伝', 'The guide introduced this tactical game as a side story in the Super Robot Wars series.'],
    [8, 'beasts', 'Beasts & Blades', '聖獣魔伝 ビースト＆ブレイド', 'BPS’s strategy game gave the player control of a party of creatures on a diagonal battlefield.'],
    [8, 'idaten', 'Taikyoku Igo: Idaten', '対局囲碁 韋駄天', 'BPS promoted a traditional game of Go alongside its racing and shooting titles.'],
    [8, 'touge', 'Toge Densetsu: Saisoku Battle', '峠・伝説 最速バトル', 'BPS stacked two riders’ views of the road on one screen for this motorcycle race.'],
    [8, 'faceball', 'Niko-chan Battle', 'ニコちゃんバトル', 'The guide listed Faceball under its Japanese title, Niko-chan Battle. The Virtual Boy edition was canceled.', 'VB'],
    [43, 'gunman', 'Virtual Gunman', 'バーチャルガンマン', 'Victor Entertainment planned a futuristic shooting game with five stages and a host of attackers. Its March 1996 release was canceled.', 'VB'],
    [2, 'fire-pro', 'Super Fire Pro Wrestling X', 'スーパーファイヤープロレスリングX', 'The whole ring is visible from above. Jugemu placed this demonstration beside XBAND, the modem that let opponents wrestle over a phone line.'],
    [2, 'henry', 'Sora Tobu Henry', '空とぶヘンリー', 'Human described enemies approaching from deep in the scene as well as the edges. The studio’s flying game was nearly complete when it was canceled.', 'VB'],
  ],
  32: [
    [44, 'igo-club', 'Igo Club', '囲碁倶楽部', 'Hect offered an opponent for a match of Go and records of past matches to study.'],
    [44, 'breeder', 'Thoroughbred Breeder III', 'サラブレッドブリーダーIII', 'The guide emphasized races in different countries for the third game in Hect’s simulation series.'],
    [21, 'virtual-block', 'Virtual Block', 'バーチャル・ブロック', 'Visitors reportedly tried this block breaker in 3D. The guide promised a large boss at the end of each stage. The game was later canceled.', 'VB'],
    [39, 'soccer', '’96 High School Soccer Championship', '’96全国高校サッカー選手権', 'Magical Company’s soccer preview put the player in charge of a high school team aiming for the national championship.'],
    [39, 'shogi-saikyo', 'Shogi Saikyo II', '将棋最強II 実戦対局編', 'Magical Company’s second shogi title focused on learning by playing matches.'],
    [20, 'alnam', 'Alnam no Kiba', 'アルナムの牙 獣族十二神徒伝説', 'Right Stuff presented a Super Famicom role-playing adventure about warriors who transform into beasts.'],
  ],
}

const catalogue = Object.entries(pages).flatMap(([number, entries]) =>
  entries.map(([booth, id, title, jp, note, platform = 'SFC', publisher = publishers[booth]], index) => {
    const page = Number(number)
    const symbolicPage = symbolicPages[id]
    let format = symbolicPage || platform === 'BS' ? 'Exhibit' : 'Listed'
    let url = guide(platform === 'BS' ? 37 : symbolicPage || page)
    if (id === 'pocket-monsters') url = 'https://bulbapedia.bulbagarden.net/wiki/Nintendo_Space_World#1995'
    if (['bound-high', 'wario-land', 'polygo', 'virtual-block'].includes(id)) {
      format = id === 'polygo' || id === 'virtual-block' ? 'Reported playable' : 'Playable'
      url = vbReport
    }
    return {
      id, title, jp, publisher, platform, format, note, url, booth, page, index,
      symbolic: Boolean(symbolicPage), symbolicPage,
    }
  }))

export const games = [
  ...n64,
  ...catalogue,
  {
    id: 'bs-zelda', title: 'BS The Legend of Zelda', jp: 'BSゼルダの伝説',
    publisher: 'Nintendo', platform: 'BS', format: 'Broadcast', booth: 0,
    note: 'The show guide scheduled a repeat of episode four at 6 p.m. on Saturday, November 25. The booth received live satellite programs during visiting hours.',
    url: guide(37), report: satelliteReport,
  },
]
