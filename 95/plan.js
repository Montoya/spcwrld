// Famicom Space World ’95 Official Guidebook, 会場配置図, scans 12–13.
// https://www.virtual-boy.com/events/famicom-space-world-95/images/1049363/
// Makuhari halls 2 (left) and 1 (right) each span 60 × 112.5 m. North
// points down the page (+Z). Align the two scans at the transverse aisle,
// allowing for the missing paper at the fold by continuing the 16 m pitch
// between islands. These are rounded estimates of stand footprints.
//
// Each row gives the booth number, names and south/north limits in metres.
// The fronts face ±X. Rotate a local stand by dir * PI/2 about Y so that
// its width runs along the aisle and the depth points out into the aisle.
function row(x,dir,stands){
  return stands.map(([id,name,jp,south,north])=>({
    id,name,jp,x,z:(south+north)/2,w:north-south,d:3.6,dir
  }))
}

export const booths=[
  // Across from the Symbolic Zone
  ...row(-18.7,-1,[
    [4,'Naxat','ナグザット',8.5,18.9],
    [3,'Chunsoft','チュンソフト',19,27.1],
    [2,'Human','ヒューマン',27.2,39.7],
    [1,'Japan System Supply','日本システムサプライ',39.8,45.2]
  ]),
  ...row(-13.3,1,[
    [5,'Data East','データイースト',5.5,13.5],
    [6,'Culture Brain','カルチャーブレーン',13.6,21.6],
    [7,'T&E Soft','ティーアンドイーソフト',21.7,32.4],
    [8,'BPS','ビーピーエス',32.5,41.4],
    [9,'Nihon Falcom','日本ファルコム',41.5,46.8]
  ]),
  ...row(-2.7,-1,[
    [13,'Asmik','アスミック',8.5,16.7],
    [12,'VAP','バップ',16.8,22.1],
    [11,'King Records','キングレコード',22.2,30.2],
    [10,'Capcom','カプコン',30.3,46.4]
  ]),
  ...row(2.7,1,[
    [14,'Kadokawa Shoten','角川書店',5.5,19.8],
    [15,'Athena','アテナ',19.9,27.9],
    [16,'Altron','アルトロン',28,36],
    [17,'Banpresto','バンプレスト',36.1,46.8]
  ]),
  // The catalogue identifies the publishers whose names fall in the fold.
  ...row(13.3,-1,[
    [22,'Toho','東宝',8.5,13.8],
    [21,'Bottom Up','ボトムアップ',13.9,19.2],
    [20,'Right Stuff','ライトスタッフ',19.3,24.6],
    [19,'Sunsoft','サン電子',24.7,32.7],
    [18,'Imagineer','イマジニア',32.8,48.9]
  ]),
  ...row(18.7,1,[
    [23,'Square','スクウェア',5.5,21.6],
    [24,'Epoch','エポック社',21.7,27],
    [25,'KEMCO','コトブキシステム',27.1,35.1],
    [26,'Visit','ヴィジット',35.2,40.5],
    [27,'J-Wing','J・ウイング',40.6,48.6]
  ]),
  // Shorter islands between the meeting tables and North Entrance 1
  ...row(29.3,-1,[
    [29,'Enix','エニックス',24.6,40.7],
    [28,'Tomy','トミー',40.8,48.8]
  ]),
  ...row(34.7,1,[
    [30,'Hudson','ハドソン',28.6,44.7]
  ]),
  ...row(45.3,-1,[
    [32,'Taito','タイトー',24.6,40.7],
    [31,'Compile','コンパイル',40.8,48.8]
  ]),
  // Across from the 24 November lecture stage and seating
  ...row(-18.7,-1,[
    [36,'Pack-In-Video','パック・イン・ビデオ',-45.5,-38.3],
    [35,'Acclaim Japan','アクレイムジャパン',-38.2,-30.2],
    [34,'Konami','コナミ',-30.1,-14],
    [33,'Electronic Arts Victor','エレクトロニック・アーツ・ビクター',-13.9,-3.2]
  ]),
  ...row(-13.3,1,[
    [37,'KSS','ケイエスエス',-45.5,-38.3],
    [38,'Sammy','サミー工業',-38.2,-27.5],
    [39,'Magical Company','魔法',-27.4,-19.4],
    [40,'Namco','ナムコ',-19.3,-3.2]
  ]),
  ...row(-2.7,-1,[
    [45,'ASCII','アスキー',-45.5,-29.4],
    [44,'Hect','ヘクト',-29.3,-21.3],
    [43,'Victor Entertainment','ビクターエンタテインメント',-21.2,-16.8],
    [42,'Pioneer LDC','パイオニアLDC',-16.7,-7.8],
    [41,'Telenet Japan','日本テレネット',-7.7,-2.4]
  ]),
  ...row(2.7,1,[
    [46,'ASK Kodansha','アスク講談社',-45.5,-40.2],
    [47,'Koei','光栄',-40.1,-32.1],
    [48,'Tokuma Shoten Intermedia','徳間書店インターメディア',-32,-26.7],
    [49,'I’Max','アイマックス',-26.6,-15.9],
    [50,'Coconuts Japan','ココナッツジャパンエンターテイメント',-15.8,-5.1]
  ]),
  // The Satellaview corner occupies the rest of this island.
  ...row(13.3,-1,[
    [51,'Bandai / Angel / Yutaka','バンダイ・エンジェル・ユタカ',-45.5,-29.4]
  ]),
  ...row(18.7,1,[
    [52,'Takara','タカラ',-45.5,-29.4]
  ])
].sort((a,b)=>a.id-b.id)

// Jugemu no. 10 p. 65 explicitly puts Human's Fire Pro Wrestling X
// next to XBAND. Booth 2 spans both displays in the printed plan. The
// division of the frontage and which end faced Chunsoft are estimates.
const human=booths.find(b=>b.id===2)
const span=6.88
export const xbandSite={x:human.x,z:human.z-(human.w-span)/2,w:span}
export const standFront=p=>p.id===2?{...p,z:p.z+span/2,w:p.w-span}:p
export const xbandPose=[xbandSite.x-3.57,xbandSite.z,-Math.PI/2,.07]
