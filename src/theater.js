import {sign,ink,white} from './art.js'
import {transfer} from './graphics.js'

// Each room uses local +Z from its screen to the back row. The same
// measurements drive geometry, collision, seat positions, and projection.
export const rooms={
 stage:{origin:[-43,26],yaw:Math.PI/2,screen:[.75,4.35,11.2],first:10.65,pitch:2.25,name:'Event theater'},
 press:{origin:[-49.67,15.06],yaw:0,screen:[.37,4.416,6.72],first:7.44,pitch:1.65,name:'Press room'}
}
export function seatPose(key,row){
 const room=rooms[key], [x,z]=room.origin
 const depth=room.first+room.pitch*row
 return {x:x+Math.sin(room.yaw)*depth,z:z+Math.cos(room.yaw)*depth,
  yaw:room.yaw,distance:depth-room.screen[0],height:room.screen[1],width:room.screen[2]}
}
export function seating(b,key){
 const {pole,box,round,block,stop,panel,shadow}=b
 const small=key==='press'
 const room=rooms[key],spacing=small?.797:1.08
 const color=small?'#414455':'#243766',steel='#888d99'
 const rows=small?[[0,5],[-4,2],[4,2]]:[[0,7],[-6.5,4],[6.5,4]]
 for(let j=0;j<5;j++){
   const d=room.first+j*room.pitch
   let number=0
   for(const [mid,n] of rows){
     for(let i=0;i<n;i++){
       const a=(mid+i-(n-1)/2)*spacing
       for(const s of [-1,1])for(const t of [-1,1])pole(a+s*spacing*.315,.256,d+t*.265,.036,.511,steel)
       round(a,.49,d,spacing*.84,.125,.675,color)
       round(a,.886,d+.298,spacing*.83,.735,.115,color,.12)
       panel(a,.959,d+.374,.287,.107,sign('ABCDE'[j]+' – '+(++number),white,ink,2.6))
       shadow(a,d,spacing*1.55,1.47)
     }
     block(mid*spacing,d,n*spacing,.767)
     stop(mid*spacing,d,{key,title:room.name,row:j},small?2.93:3.7)
   }
 }
}

// Famimaga 64 issue 12, p.16 and Club Nintendo México show a six-place
// panel under a projection screen. The entrance and relation to the
// tournament area are interpretive. The public map gives no coordinates.
export function pressRoom(b,halo){
 const {local,box,round,pole,rod,panel,block,stop,shadow,floor}=b
 const {origin:[x,z],screen:[depth,height,width]}=rooms.press
 const ivory='#e0d9ca',oak='#996b52',trim='#594439',metal='#858ca0'
 local(x,0,z,0,()=>{
  floor(0,10.2,11.26,20.4,'#514d57',.017)
  box(0,7.624,10.21,11.43,.25,20.45,'#cec9be')
  box(0,3.86,0,11.5,7.72,.24,ivory)
  block(0,0,11.5,.24)
  for(const s of [-1,1]){
    box(s*5.654,3.86,10.2,.236,7.72,20.58,ivory)
    box(s*5.51,.723,10.21,.093,1.46,20.28,oak)
    block(s*5.654,10.2,.236,20.55)
    for(let j=0;j<8;j++){
      const a=1.376+j*2.52
      box(s*5.48,3.762,a,.092,7.5,.085,'#afa794')
      box(s*5.46,.726,a,.096,1.46,.075,trim)
      if(j%2===0){
        box(s*2.504,7.465,a,.696,.09,1.84,'!#fdf4e2')
        halo(s*2.504,7.356,a,2.5)
      }
    }
    box(s*3.624,3.845,20.356,4.28,7.673,.26,ivory)
    block(s*3.624,20.356,4.28,.26)
    box(s*1.512,1.69,20.37,.148,3.4,.42,trim)
    for(let i=0;i<18;i++)box(s*4.817+(i-9)*.074,3.727,.25+(i%2)*.063,.087,7.428,.216,i%2?'#493c49':'#5e5063')
    // The press photograph leaves the fixtures below the speakers and
    // table out of view. Give each a simple support on the riser.
    box(s*4.41,.612,1.315,.531,.077,.514,trim)
    pole(s*4.41,.998,1.315,.089,.738,metal)
    box(s*4.41,2.27,1.315,.761,1.846,.514,'#25242b')
    for(let i=0;i<2;i++)pole(s*4.41,1.902+i*.797,1.585,.524,.045,'#37383c',Math.PI/2)
    box(s*2.984,.177,4.286,1.435,.355,.711,trim)
  }
  box(0,5.523,20.356,3.149,4.323,.26,ivory)
  panel(0,3.856,20.507,4.136,.726,sign('記者会見   PRESS ROOM',ink,white,5.7))
  panel(0,3.387,20.51,3.016,.23,sign('RECONSTRUCTED SETTING',white,ink,12))
  panel(0,3.75,20.2,1.84,.45,sign('出口  EXIT','#125548',white,4),Math.PI)
  box(0,.277,2.096,9.373,.554,3.761,'#624336')
  box(0,.556,2.1,9.389,.047,3.762,'#af7c5f')
  block(0,2.287,9.39,4.22)
  box(0,height,depth-.135,width+.214,4.867,.245,'#23242d')
  panel(0,height,depth,width,4.706,sign('','#d3d6d9'))
  panel(-1.953,7.171,.134,2.476,.358,transfer('n64-word'))
  panel(1.344,7.171,.134,3.968,.397,sign('パネルディスカッション',ivory,ink,10))
  box(0,1.31,2.724,8.27,.117,.826,ivory)
  box(0,.92,3.092,8.2,.69,.086,'#494654')
  for(const x of [-3.946,0,3.946])box(x,.92,2.446,.093,.69,.188,metal)
  for(let i=0;i<6;i++){
    const a=(i-2.5)*1.34
    round(a,1.416,1.746,.727,.894,.147,'#3a3841')
    round(a,1.02,2.09,.78,.137,.798,'#474655')
    for(const x of [-.275,.275])for(const z of [1.826,2.35])pole(a+x,.782,z,.037,.423,metal)
    pole(a,1.383,2.798,.15,.048,trim)
    rod([a,1.39,2.798],[a+.08,1.636,2.665],.022,metal)
    rod([a+.08,1.636,2.665],[a+.097,1.695,2.497],.055,'#1f222e')
    box(a-.184,1.471,3.046,.414,.197,.019,white,-.18)
    pole(a+.326,1.438,2.752,.078,.143,'#b9bec6')
    shadow(a,3.32,1.477,1.494)
  }
  seating(b,'press')
  stop(0,4.574,{key:'press',title:'Press room',row:0},3.08)
 })
}
