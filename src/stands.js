import {sign,white,ink,blue,yellow,red,rankings,timeTrial} from './art.js'
import {printed,wordmark,transfer} from './graphics.js'
import {BoxGeometry,PlaneGeometry} from 'three'
import {plants} from './plants.js'
import {publisherDisplays,setaUpper} from './displays.js'
const half=Math.PI/2

// These exceptions to the common stand follow photographs. The miniature
// control layouts, rigging and measurements are approximate.
export function exhibitionStands(b,kit,surface,stream,halo,glass){
 const {box,pole,round,rod,local,block,stop,panel,shadow}=b
 function stool(x,z,y=.52){
 pole(x,.04,z,.49,.064,'#848e9b')
 pole(x,y/2,z,.06,y,'#e1e4ed')
 pole(x,y,z,.485,.088,'#e3dcd1')
 pole(x,y+.044,z,.461,.046,'#fcf2d6')
 shadow(x,z,.86,.86)
 }
 function counter(x,y,z,id,w=1,platform='n64',face){
 // Keep the contact shadow on the floor, outside the raised CRT's frame.
 shadow(x,z,w*2.1,2)
 local(x,y,z,0,()=>{
  // The plinth must finish below the sloping glass, including the
  // shallower handheld cabinets. Keep its front behind the bezel.
  const dark=platform==='video'
  const baseHeight=y-.325
  box(0,baseHeight/2-y,-.208,w*1.13,baseHeight,w*.74,dark?'#1b1d25':'#a6abb7')
  box(0,.063-y,-.185,w*1.16,.115,w*.81,'#586071')
  local(0,0,0,0,()=>{
   round(0,0,-.27,w*1.25,w*1.01,.505,dark?'#1b1d25':'#c9cbd2')
   box(0,0,-.011,w*1.047,w*.796,.048,'#262837')
   surface(0,0,.016,w,id,{face})
   for(const s of [-1,1])for(let i=0;i<7;i++)box(s*w*.43+i*.011-.035,-w*.445,-.013,.006,.054,.014,'#656b77')
  },1,-.735)
  const lip=w*.38
  box(0,-.329,lip,w*1.23,.066,.255,dark?'#282936':'#d2d4dd')
  if(platform!=='video'){
   const wire=[[.052,-.328,lip-.062],[.114,-.271,lip-.10],[.084,-.238,lip-.148],[.034,-.197,lip-.144],platform==='gb'?[0,-.222,lip-.048]:[0,-.221,lip-.074]]
   for(let i=1;i<wire.length;i++)rod(wire[i-1],wire[i],.009,'#1a1c26')
   if(platform==='gb')kit.sfcPad(0,-.248,lip+.02)
   else{
    round(0,-.272,lip+.027,.125,.075,.165,'#646573')
    kit.pad(0,-.203,lip+.034,.062,-1.21)
   }
  }
 })
 }
 const {ivyCurtain}=plants(b)
 function column(x,y,z,height,spread){
   box(x,y+height/2,z,spread*.73,height,.36,'#203825')
   ivyCurtain(x,y+height,z+.18,spread*.64,height*.78,height*.97,.179,.15)
   ivyCurtain(x,y+height,z+.25,spread*.52,height*.23,height*.73,.142,.285)
 }
 function exhibit(p,i,x,z,range=4.6){
 const [id,platform,displayTitle]=publisherDisplays[p.id][i]
 stop(x,z,{...p,still:id,platform,displayTitle,...stream(id)},range)
 }
 function acclaim(p){
 // Consoles+ 61 p. 36 shows the foliage wall, a white suspended cube
 // and a large TV at one side. Edge 40 p. 7 shows the raked monitors.
 const dark='#182d23'
 box(0,2.024,-3.66,p.w,4.05,2.09,dark)
 b.wall(-3.66,p.w,4.04)
 box(0,1.946,-2.565,p.w-.09,3.892,.22,'#223d2b')
 box(0,3.875,-2.369,p.w-.3,.314,.46,'#292c23')
 for(const s of [-1,1]){
  box(s*(p.w/2-.065),2.03,-3.28,.13,4.06,2.74,dark)
  column(s*4.88,.16,-2.06,3.93,.672)
 }
 ivyCurtain(.04,4.002,-2.216,p.w-.4,.227,.475,.185,.365)
 // Dense overlapping strands on the back wall, completely behind the sign.
 ivyCurtain(1.35,3.68,-2.378,6.083,1.687,3.18,.158,.104)
 // The guide specifies eight stations and one 60-inch (4:3) monitor.
 const screenX=-3.447
 box(screenX,1.854,-2.04,2.69,3.58,.815,'#19261e')
 box(screenX,1.876,-1.604,1.633,1.305,.09,'#111a14')
 surface(screenX,1.876,-1.545,1.36,publisherDisplays[9][8][0])
 box(screenX,3.43,-1.377,2.364,.637,.43,white)
 panel(screenX,3.43,-1.145,2.318,.612,printed('turok',3.79))
 for(const x of [screenX-1.133,screenX+1.133])column(x,.069,-1.53,3.16,.478)
 ivyCurtain(screenX,3.085,-1.441,1.641,.177,.425,.164,.27)
 ivyCurtain(screenX,1.267,-1.465,1.819,.479,1.003,.173,.17)
 ivyCurtain(screenX,3.831,-1.582,2.15,.35,.481,.147,.23)
 for(const x of [-1.86,4.539])column(x,.13,-2.041,3.63,.31)
 column(1.326,.13,-2.041,2.51,.31)
 box(1.29,3.188,-2.026,3.208,.803,.775,'#161618')
 panel(1.29,3.188,-1.625,3.157,.785,printed('acclaim',4.02,'#161618'))
 for(let i=0;i<8;i++){
  const a=1.33+(i-3.5)*.806
  counter(a,1.137,-.871,publisherDisplays[9][i][0],.629)
  exhibit(p,i,a,-.355)
 }
 // Small sign in front of the video wall. The wording is from the ad.
 box(-2.63,.535,-.855,.602,.925,.041,'#14150f',-.18)
 box(-2.63,.048,-.787,.632,.096,.298,'#14150f')
 panel(-2.63,.752,-.791,.563,.226,printed('turok-word',2.49,'#14150f'),0,-.18)
 panel(-2.63,.527,-.824,.54,.098,sign('1日3回','#14150f',white,4.2),0,-.18)
 for(let i=0;i<4;i++)box(-2.63,.391-i*.043,-.856-i*.008,.42,.006,.008,'#a2b8ab')
 exhibit(p,8,screenX,-.33)
 local(.764,5.577,-.685,.254,()=>{
  box(0,0,0,2.12,1.956,2.12,'!#fffef1')
  for(let i=0;i<4;i++)local(0,0,0,i*half,()=>{
    panel(0,0,1.071,2.07,1.925,printed(i%2?'n64':'turok',2.07/1.925))
  })
  for(const s of [-1,1])for(const t of [-1,1]){
    pole(.89*s,3.674,.89*t,.012,5.44,'#6b7278')
    rod([s*.995,-.95,t*.968],[s*1.707,-1.641,-1.507],.013,'#c2c6b1')
  }
 })
 block(0,-2.49,p.w,4.46)
 shadow(0,-1,p.w*1.5,4.7)
 }
 function seta(p){
 const silver='#b7b8bf',purple='#373c91'
 box(0,2.085,-3.683,p.w,4.17,2.046,silver)
 b.wall(-3.683,p.w,4.16)
 box(0,3.448,-2.1635,p.w,.294,.993,purple)
 box(0,3.983,-2.205,p.w+.032,.776,1.45,white)
 panel(0,4.007,-1.464,1.647,.761,printed('seta-front',2.164,'#23242c'))
 box(0,3.976,-4.726,1.888,.856,.084,'#191b27')
 panel(0,3.976,-4.775,1.832,.814,printed('seta-front',2.25,'#151620'),Math.PI)
 for(let i=0;i<8;i++){
  pole((i-3.5)*1.335,3.278,-1.91,.182,.049,'!#fff8e3')
  halo((i-3.5)*1.335,3.19,-1.91,.748)
 }
 for(const i of [0,1,3,4]){
  const a=(i<2?-1:1)*(i===0||i===4?4.48:2.937)
  const [id,platform,title]=publisherDisplays[1][i]
  round(a,1.572,-2.384,1.526,3.11,.71,'#d3cfc7')
  box(a,2.155,-2.034,1.13,.897,.082,'#22212e')
  const face=i<2?glass:undefined // Ikazuchi and Morita, both screens per station
  surface(a,2.156,-1.986,1.042,setaUpper[i],{face})
  panel(a,1.613,-1.982,1.187,.181,sign(title,white,ink,6.25))
  counter(a,1.11,-1.294,id,.822,platform,face)
  exhibit(p,i,a,-.44)
 }
 // The guide lists a second shogi title. Put its catalogue card over the
 // strategy pair without replacing the filmed modem demo or time trial.
 box(-3.71,2.945,-2.002,1.419,.649,.084,silver)
 panel(-4.118,2.945,-1.951,.566,.55,printed('habu-listing',1.029))
 panel(-3.41,3.023,-1.951,.762,.147,sign('最強羽生将棋',purple,white,5.18))
 panel(-3.41,2.862,-1.951,.762,.128,sign('カタログ掲載',white,ink,5.95))
 box(0,1.723,-2.225,3.948,3.279,1.644,silver)
 panel(0,1.711,-1.391,3.911,3.277,timeTrial())
 box(0,1.981,-1.372,2.012,1.606,.082,'#222333')
 surface(0,1.981,-1.319,1.93,publisherDisplays[1][2][0])
 box(0,.121,-.997,3.934,.238,2.17,'#2648a1')
 for(let i=0;i<8;i++)box((i-3.5)*.492,.157,.098,.492,.097,.022,i%2===0?red:white)
 panel(-1.443,2.332,-1.364,.672,.886,rankings())
 for(const s of [-1,1])box(s*1.11,3.155,-1.308,.293,.242,.363,'#252843')
 pole(-1.182,.681,-.823,.077,.933,silver)
 round(-1.182,1.123,-.86,.654,.111,.483,blue)
 kit.pad(-1.023,1.206,-.775,.061,-1.292)
 rod([-1.02,1.22,-.858],[-1.173,1.155,-1.447],.012,'#1d2030')
 stool(-1.495,-.383,.826)
 exhibit(p,2,0,.1)
 block(0,-2.41,p.w,4.6)
 block(0,-.312,3.934,.893)
 shadow(0,-1,p.w*1.6,5.1)
 }
 function compile(p){
   // Compile Club 63, p. 10. The photograph stops after the second bank
   // on the right. The pair at left and the colors are interpretive.
   const whiteCase='#eeece7',green='#157058',navy='#16273e',metal='#a1a7b6'
   const stations=publisherDisplays[p.id]
   const width=p.w
   box(0,1.949,-3.557,width,3.898,2.197,whiteCase)
   b.wall(-3.557,width,3.897)
   box(0,4.118,-2.998,width+.034,.44,3.33,green)
   box(0,3.527,-2.006,width+.025,.822,.915,whiteCase)
   for(const side of [-1,1]){
     const edge=side*(width/2-.44)
     box(edge,1.551,-1.997,.886,3.103,1.012,green)
     panel(edge,2.552,-1.482,.771,.767,sign('16',green,white,1))
     panel(edge,3.526,-1.527,.722,.134,transfer('gameboy'))
     panel(side*(width/2+.012),2.419,-3.045,1.727,.752,printed('compile',2.31),side*half)
   }
   // A low awards platform and freestanding backdrop. Its size follows
   // the width of the winners in the photo. The visible sign reads 表彰式.
   box(0,.107,-1.482,6.569,.21,3.01,navy)
   box(0,.22,-1.45,6.536,.025,2.99,'#3e5279')
   box(0,.069,.226,4.483,.135,.421,'#575c6c')
   box(0,1.753,-2.216,6.386,3.04,.451,'#262b37')
   box(0,1.017,-1.953,6.236,1.52,.098,whiteCase)
   panel(0,2.388,-1.971,3.854,.938,sign('表 彰 式','#262b37',white,4.1))
   panel(0,1.088,-1.895,2.529,.957,printed('puyo',2.642,'#7aaf84'))
   // The upper edge is outside the awards photograph. Use the complete
   // newsletter mark on a raised light box facing the visitor aisle.
   box(0,4.072,-1.437,4.362,1.943,.254,green)
   box(0,4.072,-1.294,4.262,1.849,.034,'!#fffdf4')
   panel(0,4.072,-1.265,4.235,1.824,printed('compile',4.235/1.824))
   panel(0,2.714,-4.668,5.28,.678,printed('compile-word',5.28/.678),Math.PI)
   for(const side of [-1,1]){
     box(side*3.146,1.662,-1.965,.061,2.785,.087,metal)
     for(let j=0;j<3;j++){
       const x=side*(1.178+2.316*j)
       pole(x,3.09,-1.686,.207,.093,metal)
       pole(x,3.039,-1.686,.18,.026,'!#fffbe8')
       halo(x,3.026,-1.682,.836)
     }
   }
   for(let i=0;i<4;i++){
     const a=[-6.002,-4.252,4.252,6.002][i]
     const [upper]=stations[i*2],[lower]=stations[i*2+1]
     local(a,0,-2.206,0,()=>{
       box(0,1.54,.013,1.736,3.08,.527,whiteCase)
       box(0,2.193,.298,1.247,.899,.069,navy)
       surface(0,2.193,.341,1.092,upper)
       for(const s of [-1,1]){
         box(.644*s,2.195,.305,.044,.918,.067,metal)
         for(let j=0;j<9;j++)box(.576*s,2.36-j*.043,.337,.037,.014,.006,'#777c83')
       }
       panel(0,2.872,.288,1.223,.242,sign('ゲームボーイ',navy,white,5.06))
       box(0,1.511,.31,1.069,.371,.059,metal)
       panel(0,1.505,.351,.953,.356,printed('puyo',2.68,'#7aaf84'))
       counter(0,1.027,.968,lower,.925,'gb')
       stop(0,1.503,{...p,still:lower,partner:upper,platform:'gb',displayTitle:p.title,...stream(lower)},4.7)
     })
   }
   exhibit(p,4,0,.36,5)
   block(0,-2.488,width,4.425)
   block(0,-.097,6.58,1.064)
   shadow(0,-.88,width*1.44,5.65)
 }
 function konami(p){
 const col='#d9dbe0'
 // The lower shell, recessed upper wall and curved fascia meet at
 // a stepped joint. No part of either gray end overlaps the white return.
 const back=-4.67,front=-1.81,seam=-2.72,ledge=2.844,top=3.74
 box(0,ledge/2,(back+front)/2,p.w,ledge,front-back,col)
 box(0,(ledge+top)/2,(back+seam)/2,p.w,top-ledge,seam-back,col)
 b.wall((back+seam)/2,p.w,top)
 // The broadcast at 3:38 shows the black wordmark following a bowed
 // white lightbox. Bend the sign and the vinyl on the same radius.
 const radius=16
 const bow=x=>Math.sqrt(radius*radius-x*x)-radius
 function curved(geometry){
   const points=geometry.attributes.position
   for(let i=0;i<points.count;i++){
     // Bend only the front. The flat back butts up to the recessed wall.
     if(points.getZ(i)>=0)points.setZ(i,points.getZ(i)+bow(points.getX(i)))
   }
   geometry.computeVertexNormals()
   return geometry
 }
 const face=-.72
 const lightbox=curved(new BoxGeometry(p.w,1.508,face-seam,64))
 lightbox.name='Konami curved lightbox'
 b.item(lightbox,0,ledge+.754,(face+seam)/2,1,1,1,'!#f7f5ed')
 b.item(curved(new PlaneGeometry(5.61,1.025,48)),0,3.598,face+.018,1,1,1,transfer('konami-word'))
 for(const x of [-3.62,-1.79,0,1.79,3.62]){
   const z=face+bow(x)
   rod([x,4.36,z-.254],[x,4.495,z+.21],.036,'#acaba6')
   pole(x,4.443,z+.217,.206,.121,'#bcbdb9',-.42)
   pole(x,4.385,z+.246,.188,.024,'!#fffdea',-.42)
   halo(x,4.32,z+.22,.62)
 }
 for(const s of [-1,1]){
   const postFace=face+bow(p.w/2)-.058
   box(s*(p.w/2-.219),ledge/2,postFace-.324,.38,ledge,.648,'#bec0ca')
   box(s*(p.w/2-.22),1.438,postFace+.012,.259,2.652,.064,'!#d4f9ff')
   for(let i=0;i<4;i++){
     const x=s*(i+.5)*1.019
     pole(x,2.838,face+bow(x)-.35,.155,.044,'!#fffce9')
   }
 }
 for(let i=0;i<4;i++){
   const [id,platform,title]=publisherDisplays[2][i]
   const a=(i-1.5)*2.081
   box(a,1.394,-1.752,2.04,2.789,.495,'#e7e7e3')
   box(a,1.991,-1.497,1.237,1.019,.083,'#171b25')
   surface(a,1.991,-1.444,1.143,id)
   panel(a,2.645,-1.474,1.502,.189,sign(title,white,ink,7))
   panel(a,1.323,-1.498,1.246,.16,platform==='video'?sign('ビデオ放映中',white,ink,7.8):wordmark(7.8))
   // The guide identifies Goemon as a film. Keep its covered hardware
   // display without a controller, and make the inference clear in the note.
   local(a,0,-2.133,0,()=>{
    box(0,.519,1.535,.832,1.038,.683,col)
    kit.display(0,1.05,1.426,false,platform!=='video')
   })
   exhibit(p,i,a,-.26,4.9)
 }
 block(0,-2.482,p.w,4.512)
 shadow(0,-1,p.w*1.5,4.7)
 }
 return {acclaim,compile,konami,seta,counter,stool}
}
