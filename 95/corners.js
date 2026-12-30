import {LatheGeometry, Vector2} from 'three'
import {paint, sign, white, ink} from '../src/art.js'
import {games} from './catalogue.js'

const half = Math.PI/2, steel = '#a3adbc', dark = '#242835'
const cobalt = '#213886', cyan = '#48b7de', paper = '#e4e2d7'

// Selected times from the Super Famicom Hour grid printed on p. 37.
// The fourth Zelda broadcast was a repeat on Saturday evening.
function timetable() {
  return paint('95:bs-schedule',768,816,c => {
    const rows = [
      ['12:10','天牌（観戦データ）','天牌（観戦データ）','天牌（観戦データ）'],
      ['13:10','ザ・心理ゲーム３','ピコピコパイレーツ','ピコピコパイレーツ'],
      ['14:10','鮫亀','ジグソーキッズ','ジグソーキッズ'],
      ['14:40','パネルでポン','鮫亀','鮫亀'],
      ['15:10','ガンガンガンチャン','ガンガンガンチャン','ガンガンガンチャン'],
      ['16:00','松本梨香＆三重野瞳','爆笑問題','タモリ'],
      ['17:00','裕木奈江','内田有紀','AK LIVE'],
      ['18:00','わいわいでＱ','BSゼルダ４（再）','ボンブリスカップ']
    ]
    const text = (s,x,y,size,max,color=ink) => {
      c.fillStyle=color
      c.font='bold '+size+'px "Hiragino Kaku Gothic ProN",sans-serif'
      c.textBaseline='middle'
      c.textAlign='center'
      c.fillText(s,x,y,max)
    }
    c.fillStyle='#f7f1d8'
    c.fillRect(0,0,768,816)
    c.fillStyle=cobalt
    c.fillRect(0,0,768,119)
    text('スーパーファミコンアワー番組表',384,63,49,710,white)
    for (let day=0; day<3; day++) text(['11/24  金','11/25  土','11/26  日'][day],225+day*210,159,30,176)
    for (let i=0; i<rows.length; i++) {
      const y=194+i*69
      c.fillStyle='#a6c9b6'
      c.fillRect(12,y,105,65)
      text(rows[i][0],64,y+34,28,89)
      for (let day=0; day<3; day++) {
        const x=121+210*day
        c.fillStyle=i===7 && day===1 ? '#ffdb60' : i%2 ? '#d5dbf3' : '#eeeef6'
        c.fillRect(x,y,206,65)
        text(rows[i][day+1],x+103,y+34,25,196)
      }
    }
    text('放送予定（一部）    1995.11.24 – 26',384,778,26,709)
  })
}

// Guide p. 36 shows a stand-mounted BS antenna and feed arm, tuner,
// selector and satellite receiver under the Super Famicom.
function antenna(b) {
  const {box,local,item,pole,rod,shadow,block} = b
  const profile = []
  for (let i=0; i<=12; i++) {
    const r=i/12
    profile.push(new Vector2(r,r*r*.34))
  }
  const back = profile.map(v => new Vector2(v.x,v.y-.035)).reverse()
  const bowl = new LatheGeometry([...profile,...back],40)
  shadow(0,0,2.1,2.1)
  box(0,.12,0,1.4,.22,1.23,dark)
  pole(0,1.46,0,.132,2.61,steel)
  for (const s of [-1,1]) rod([s*.59,.23,0],[0,1.32,0],.067,steel)
  pole(0,2.72,0,.48,.34,dark)
  local(0,2.88,0,.92,() => {
    item(bowl,0,0,0,1,1,1,'#efece0')
    rod([0,.21,.8],[0,.98,.68],.052,steel)
    rod([0,.98,.68],[0,1.08,.08],.052,steel)
    pole(0,1.06,.06,.23,.24,dark)
    pole(0,.933,.06,.16,.041,paper)
  },1,.94)
  block(0,0,1.66,1.72)
}

function satellaview({b,kit,crt,station,flag,halo}) {
  const {local,floor,panel,box,pole,round,block,shadow,detail} = b
  const titles = games.filter(g => g.platform==='BS' && g.id!=='bs-zelda')
  const broadcast = games.find(g => g.id==='bs-zelda')
  // The map places a dish at the south end, two banks of eight desks
  // and a separate counter facing the transverse aisle. Assignments
  // within the banks are inferred from the four guide entries.
  floor(15.5,-15,8,28,'#496292',.015)
  local(15.5,0,-26.15,0,() => antenna(b))
  for (const z of [-23.35,-19.22,-15.09]) flag(15.5,z,half,'bs')
  for (const side of [-1,1]) {
    for (let i=0; i<8; i++) {
      const game=titles[i%titles.length]
      local(15.5,0,-23.85+i*1.32,side*half,() => {
        box(0,.451,.975,1.308,.88,1.931,paper)
        box(0,.871,.982,1.315,.055,1.955,cobalt)
        box(0,.508,1.947,1.307,.093,.015,cyan)
        box(0,1.008,.498,1.308,.221,.97,dark)
        crt(0,1.459,.905,.72,game)
        panel(0,1.012,.992,1.18,.168,sign(game.jp,white,ink,7))
        // The shared console's acrylic foot and controller cradle sit
        // at 1.003 m. The receiver doubles as a support for the console.
        round(0,.951,1.452,.396,.107,.417,'#b7b8b8')
        round(0,.943,1.794,.239,.12,.142,steel)
        kit.sfc()
        detail(8,() => {
          panel(0,.961,1.663,.25,.039,sign('Satellaview','#b7b8b8',dark,6.4))
          box(.161,.952,1.664,.022,.01,.005,'!#f44424')
          box(0,.955,1.123,.31,.098,.227,steel)
          for (const x of [-.09,0,.09]) pole(x,.955,1.239,.043,.012,dark,half)
        })
        shadow(0,2.39,1.2,1.12)
        pole(0,.059,2.379,.45,.086,dark)
        pole(0,.307,2.379,.084,.45,steel)
        pole(0,.557,2.379,.487,.104,'#343c54')
        block(0,2.379,.49,.49)
        station(0,1.975,game,'bs')
      })
    }
  }
  block(15.5,-19.23,3.92,10.56)
  local(15.5,0,-9.31,0,() => {
    shadow(0,0,7.46,3.5)
    box(0,.484,0,5.32,.95,1.704,paper)
    box(0,.848,0,5.36,.093,1.72,cobalt)
    box(0,.983,0,5.41,.057,1.77,steel)
    box(0,1.811,-.816,5.37,1.82,.091,cobalt)
    box(0,2.964,-.569,5.49,.568,.623,cobalt)
    const header=sign('サテラビュー   SATELLAVIEW',cobalt,white,12.3)
    panel(0,2.973,-.251,5.26,.428,header)
    panel(0,2.973,-.887,5.26,.428,header,Math.PI)
    box(0,2.633,-.55,5.45,.068,.589,'!#effbff')
    for (const x of [-2,0,2]) halo(x,2.624,-.32,.61)
    crt(0,1.643,.691,1.327,broadcast)
    panel(0,.532,.864,2.46,.326,sign('パネルでポン　対戦中',white,ink,7.6))
    box(1.716,1.831,.217,1.448,1.556,.107,dark)
    panel(1.716,1.834,.276,1.406,1.492,timetable())
    for (const x of [1.25,2.18]) box(x,1.03,.217,.088,.067,.31,steel)
    // BS tuner, input selector and a diagram of the signal path.
    for (let i=0; i<2; i++) {
      const y=1.124+i*.228
      box(-1.743,y,.253,1.21,.217,.672,dark)
      box(-1.832,y,.593,.633,.092,.026,'#0a181b')
      panel(-1.83,y,.61,.46,.061,sign(i?'BS TUNER':'AV SELECT','#0a181b','#aaffcb',7.5))
      for (let n=0; n<3; n++) pole(-1.402+n*.083,y,.595,.047,.022,steel,half)
    }
    // Keep the signal path clear of the foreground TV at the entrance.
    panel(-2.06,2.124,-.759,1.14,.221,sign('衛星データ放送',cobalt,white,5.16))
    panel(-2.06,1.867,-.759,1.14,.151,sign('St.GIGA  →  BS  →  SFC',cobalt,white,7.55))
    block(0,0,5.41,1.77)
    station(0,.914,broadcast,'bs')
  })
}

// The guide draws one bordered common area, 喫煙コーナー / 商談スペース.
// Furniture, refreshments and the open sections of the rail are estimates.
function meetings({b}) {
  const {floor,box,local,pole,block,shadow,panel,detail} = b
  floor(39.5,12.5,27,17,'#8e8583',.016)
  for (const s of [-1,1]) {
    const edge=12.5+s*8.04
    for (const x of [32.7,46.3]) {
      for (const t of [-1,0,1]) pole(x+t*5.62,.481,edge,.065,.951,steel)
      box(x,.916,edge,11.25,.084,.079,steel)
      box(x,.489,edge,11.24,.78,.035,'#6b7786')
      block(x,edge,11.29,.09)
    }
    const x=39.5+s*13.02
    for (const z of [7.7,17.3]) {
      for (const t of [-1,1]) pole(x,.477,z+t*3.21,.069,.945,steel)
      box(x,.914,z,.083,.083,6.47,steel)
      box(x,.489,z,.036,.783,6.44,'#6b7786')
      block(x,z,.09,6.47)
    }
  }
  // One long sight line from either entrance to the two-sided sign.
  for (const x of [35.59,43.41]) {
    pole(x,2.02,12.5,.106,4,steel)
    pole(x,.076,12.5,.423,.144,dark)
    block(x,12.5,.415,.415)
  }
  box(39.5,3.67,12.5,8.39,1.18,.18,'#364251')
  for (const side of [-1,1]) {
    const yaw=side<0 ? Math.PI : 0
    panel(39.5,3.87,12.5+side*.095,8.24,.594,sign('喫煙コーナー　／　商談スペース',white,dark,13.9),yaw)
    panel(39.5,3.342,12.5+side*.095,7.14,.334,sign('SMOKING AREA     /     BUSINESS MEETINGS','#364251',white,18),yaw)
  }
  for (let i=0; i<6; i++) for (let j=0; j<4; j++) {
    const x=29.21+i*4.115, z=6.77+j*3.815
    const yaw=(i+j)%2 ? .233 : -.233
    local(x,0,z,yaw,() => {
      shadow(0,0,3.9,3.12)
      box(0,.736,0,1.934,.072,.807,'#c0c2bf')
      box(0,.776,0,1.944,.028,.823,'#e7e4d9')
      for (const side of [-1,1]) for (const t of [-1,1]) {
        box(side*.823,.363,t*.311,.044,.681,.044,steel)
        const u=side*.497, v=t*.733
        box(u,.46,v,.46,.09,.46,'#506071')
        box(u,.741,v+.191*t,.464,.354,.076,'#455569',t*.106)
        for (const h of [-.181,.181]) {
          box(u+h,.391,v+.168*t,.025,.75,.026,steel,t*.094)
          box(u+h,.227,v-.17*t,.025,.408,.026,steel)
        }
      }
      detail(14,() => {
        pole(0,.813,0,.196,.046,steel)
        pole(0,.838,0,.147,.009,'#514f4e')
        if ((i+j)%3===0) return
        const side=i%2?1:-1
        box(.58*side,.799,.11,.236,.016,.321,white,0,yaw)
        box(.58*side,.808,.042,.179,.007,.075,ink,0,yaw)
        pole(-.42*side,.841,.131,.086,.103,white)
        pole(-.42*side,.895,.131,.067,.005,'#7e4a2b')
      })
    })
    block(x,z,2.37,2.36)
  }
}

export function corners(context) {
  satellaview(context)
  meetings(context)
}

// 待ち合わせスペース occupies its own rectangle near North Entrance 2.
// The plan marks its limits. The meeting sign, benches and directory
// boards give the visitor places to wait and read the actual plan.
export function meetingPoint({b,tree,halo},plan){
 const {box,panel,local,floor,pole,block,shadow,stop}=b
 floor(-14.85,53.05,13.96,3.37,'#687d95',.016)
 local(-14.85,0,54.58,Math.PI,()=>{
   const w=12.36
   for(const x of [-5.97,-1.55,1.55,5.97]){
     pole(x,1.804,0,.097,3.547,steel)
     pole(x,.049,0,.476,.086,dark)
   }
   box(0,3.449,0,w,.79,.347,cobalt)
   panel(0,3.45,.18,10.99,.61,sign('待ち合わせスペース      MEETING POINT      •      北口  2',cobalt,white,18))
   box(0,3.027,0,w,.054,.369,'!#f5f7ff')
   for(const x of [-5,-2,2,5])halo(x,2.989,.118,.976)
   box(0,1.719,0,3.027,2.51,.155,cobalt)
   panel(0,1.715,.089,2.46,2.36,plan)
   for(const side of [-1,1]){
     const x=side*3.714
     box(x,.848,.098,3.89,.467,.106,'#32508e',-.11)
     box(x,.488,.36,3.916,.142,.599,'#4267b2')
     for(const dx of [-1.63,1.63]){
       box(x+dx,.286,.34,.093,.5,.14,steel)
       box(x+dx,.056,.34,.143,.054,.66,dark)
     }
     shadow(x,.34,4.944,1.844)
     panel(x,2.089,.028,3.851,.432,sign(side===1?'← 1–9     シンボリックゾーン':'10–27    ソフト制作会社  →',white,ink,9))
     box(x,2.089,0,3.96,.576,.046,white)
     tree(side*6.69,.34)
   }
   block(0,.212,w,.984)
   stop(0,.75,{key:'meeting-point',title:'Original floor plan',pose:[-14.85,51.89,Math.PI,.114]})
 })
}
