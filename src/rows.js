import {TorusGeometry,CylinderGeometry} from 'three'
import {bannerRun} from './banners.js'
import {rowAssignments,titleFor,cornerPreviews} from './displays.js'
import {portablePairs,olderBanks} from './paper.js'
import {wordmark,railCard,transfer,printed} from './graphics.js'
import {feature,chapters} from './archive.js'
import {sign,white,ink,portableCard,previewTitle} from './art.js'
const pi=Math.PI,half=pi/2
const bend=.116,diameter=.052
const postBase=new CylinderGeometry(.47,.5,1,40)
const chainLink=new TorusGeometry(.0154,.0043,4,8)
chainLink.name='Queue link'
const elbow=new TorusGeometry(bend,diameter/2,10,16,half)
const black='#252427',silver='#c1c2c3',edge='#e9e7df',rail='#ecede4'

// Traced from the official foldout. The illustrations indicate cabinet
// counts and direction, not precise spacing, hardware or game allocations.
export const banks=[
 // center, angle, pitch between cabinets, sequence, initial color, banner direction
 [11.9,19.7,0,1.44,rowAssignments[0],0,1],
 [37,19.7,0,1.44,rowAssignments[1],2,-1],
 [11.9,39.1,pi,1.44,rowAssignments[2],1,-1],
 [37.72,39.1,pi,1.44,rowAssignments[3],3,1],
 [14.78,18.49,pi,1.44,rowAssignments[4],0,0],
 ...olderBanks.map((bank,i)=>[-27.6,(i<2?-27.85:-10.05)-(i%2)*1.21,(i%2)*pi,1.86,bank.map(id=>['sfc',id]),i,i%2?0:-1])
]
export function buildRows(b,stands,crt,surface,stream,pedestal,halo,plant){
 const {local,item,box,round,pole,rod,block,panel,stop,shadow}=b
 // In the overhead shot at 1:37 queues run along the cabinets. Leave
 // crosswalks at the ends and center so every stool has a clear approach.
 function queue(left,right,z){
   const span=right-left
   const bays=Math.ceil(span/2.15)
   const step=span/bays
   for(let n=0;n<=bays;n++){
     const x=left+n*step
     shadow(x,z,.878,.79)
     item(postBase,x,.054,z,.364,.071,.364,'#d7d9d4')
     pole(x,.103,z,.103,.078,'#d0d2d0')
     pole(x,.493,z,.048,.81,rail)
     pole(x,.87,z,.065,.101,'#d9dad8')
     pole(x,.934,z,.075,.029,white)
     if(!n)continue
     // From across the aisle keep the same sag and endpoints without
     // drawing dozens of links whose openings are smaller than a pixel.
     const point=t=>[step*(t-.5),-.65*t*(1-t),0]
     local(x-step*.5,.877,z,0,()=>b.lod(13,()=>{
       const count=Math.ceil(step/.039)
       for(let i=0;i<count;i++){
         const t=(i+.5)/count
         const angle=Math.atan2((2*t-1)*.65,step)
         item(chainLink,...point(t),1.56,1,1,rail,i%2?.33:1.19,0,angle)
       }
     },()=>{
       for(let i=0;i<8;i++)rod(point(i/8),point((i+1)/8),.019,rail,'box')
     }))
   }
   block((left+right)/2,z,span+.205,.123)
 }
 function station(key,id,i,stride){
   const isSfc=key==='sfc',video=key==='reel'
   const platform=video?'video':isSfc?'sfc':'n64'
   const game=feature(key),title=titleFor(id)||game.title
   const info={...(isSfc&&title==='Bass Fishing No. 1'?feature('bass'):game),title,still:id,platform,...stream(id)}
   if(info.chapter==='mother'){
     info.jp='Video preview'
     info.refs=['m96','tv','fam','motherTV','next','rediscovery','timeline','vg','egm']
     info.text='Look for the stage, a desert chase, a forest path and three towering machines. These four shots flash by in under two seconds. A crew also filmed a crowded room on a CRT between the racing games. The Nintendo 64 version of Mother 3 was later cancelled.'
   }else if(info.chapter==='zelda'){
     info.jp='Video preview'
     info.refs=['z96','zManual','zCompare','report','tv','fam','next','nms','vg2']
     info.text='Look at the top right during the skeleton fight. The preview has just two icons, a bomb counter at 99 and a sword. The 1998 game added an action prompt and three item slots for the C buttons. Compare the two layouts in the gallery.'
   }else if(info.chapter==='trouble'){
     info.jp='ゆけゆけ!! トラブルメーカーズ  /  Enix'
     info.refs=['guide','advance','club','vg2']
     info.text='Enix previewed the game later known as Mischief Makers. The green stamp on page 29 means “video exhibit.” Club Nintendo México reported seeing it on video only. All three scenes in the surviving clip appear in their article. The exact monitor is unknown.'
   }else if(title==='Shining Scorpion'){
     info.jp='ミニ四駆 シャイニングスコーピオン'
     info.refs=['symbolic','scorpion','club']
     info.text='Look for the Space World ’96 stamp in the November Famimaga 64 preview. Free Battle, Story and Race modes appear down the left side. The show guide lists this Super Famicom game twice, here in the Symbolic Zone and under ASCII at booth 24.'
   }else if(info.chapter==='happy'){
     info.jp='桃太郎電鉄HAPPY'
     info.refs=['symbolic','shopMirror']
     info.text='Hudson’s railway game appears beside the Game Boy section on page 23 of the guide. The CRT shows a 1996 Hudson promotion. You can compare it with the chapter at 3:58 on Nintendo’s shop tape. We don’t know which edit visitors saw.'
   }
   // A high bank of CRT receivers. The fascia names the platform.
   // Smaller strips carry each title, as in the Japanese broadcast.
   box(0,.62,.62,stride-.012,1.204,.081,'#484749')
   box(0,.084,.664,stride,.135,.009,'#201f24')
   box(0,1.211,.633,stride,.043,.266,silver)
   for(const s of [-1,1]){
     box(s*(stride/2-.009),1.15,.646,.019,2.3,.087,silver)
     rod([s*(stride/2-.047),1.234,.722],[s*(stride/2-.012),1.428,.645],.013,silver)
   }
   crt(0,1.694,.801,.977,id)
   box(0,2.447,.058,stride,.208,1.371,white)
   box(0,2.573,.053,stride,.043,1.41,edge)
   if(i%2===0){
     if(isSfc)panel(.13,2.441,.748,1.166,.106,transfer('sfc',ink,[.218,.172,.782,.387]))
     else panel(.13,2.441,.748,1.178,.143,wordmark(8.2))
   }
   box(0,2.264,.735,1.045,.159,.078,edge)
   const plaque=info.chapter==='mother'||info.chapter==='zelda'
     ? previewTitle(title)
     : sign(video?'ビデオ放映中':title,white,video?'#23242d':ink,7.6,!video)
   panel(0,2.262,.777,1.039,.146,plaque)
   if(isSfc){
     box(.353,1.116,.665,.596,.107,.01,white)
     panel(.353,1.116,.673,.555,.0917,transfer('sfc'))
   }else panel(.353,1.116,.669,.596,.107,wordmark())
   if(!video){
    pedestal(platform,id,title,i,key)
    box(0,.984,2.001,.24,.082,.13,'#1a1a20')
    panel(0,.871,2.096,.315,.184,title==='Shining Scorpion'?printed('mini',1.712):railCard(key,title),0,-.246)
    // The count and seat locations are inferred from individual bays.
    const z=i%2?2.574:2.48
    stands.stool(-.064,z)
    block(-.064,z,.413,.42)
   }
   shadow(0,.5,2.57,2.74)
   stop(0,2.04,info,video?4.4:3.4)
 }
 // The guide and Famimaga 64 agree on a diagonal bank set into a quarter
 // circle. No seats or controller shelves are drawn here. Keep the three
 // unidentified small squares low, as sections of the front boundary.
 function previewCorner(){
   const bay=1.47,span=bay*4,centerX=4.27,centerZ=16.59,yaw=-3*pi/4
   local(centerX,0,centerZ,yaw,()=>{
     shadow(0,.04,8.03,2.93)
     box(0,1.26,-.088,span,2.52,1.174,'#373741')
     box(0,.103,.502,span,.165,.036,'#17181e')
     box(0,1.133,.538,span,.055,.233,silver)
     box(0,2.355,-.015,span,.282,1.405,white)
     box(0,2.52,-.011,span,.055,1.46,edge)
     for(let i=0;i<=4;i++){
       const x=(i-2)*bay
       box(x,1.176,.541,.046,2.126,.119,silver)
       if(i===4)continue
       const still=cornerPreviews[i],media=stream(still),mid=x+bay/2
       crt(mid,1.702,.751,1.059,still)
       if(i%2===0)panel(x+bay,2.387,.699,1.15,.166,wordmark(6.92))
       box(mid,2.212,.743,1.038,.121,.079,edge)
       panel(mid,2.212,.785,.892,.113,sign('ビデオ放映中',white,'#23242d',7.6))
       panel(mid+.321,1.015,.517,.596,.107,wordmark())
       stop(mid,1.05,{...feature('corner'),still,title:chapters[media.chapter][0],
         platform:'video',...media},4.45)
     }
     for(const side of [-1,1]){
       box(side*(span/2+.023),1.275,0,.067,2.541,1.372,edge)
     }
   })
   // Collision rectangles stay axis-aligned. Cover the diagonal housing
   // in short steps so neither end blocks the perpendicular aisle.
   for(let step=-10;step<=10;step++){
     const offset=step*.204
     block(centerX+offset,centerZ-offset,1.13,1.13)
   }
   const edgePoint=(i,y)=>[6.83-5.99*Math.cos(i*pi/48),y,19.031-5.99*Math.sin(i*pi/48)]
   for(let i=0;i<=24;i++){
     const [x,,z]=edgePoint(i,0)
     if(i%4===0){
       pole(x,.459,z,.058,.858,rail)
       pole(x,.054,z,.214,.061,silver)
     }
     if(i)rod(edgePoint(i-1,.883),edgePoint(i,.883),.057,rail)
     block(x,z,.408,.408)
   }
   local(...edgePoint(12,0),yaw,()=>{
     box(0,.092,0,1.835,.129,.43,'#65666d')
     for(let i=-1;i<=1;i++){
       const x=i*.615
       round(x,.472,0,.599,.681,.528,edge)
       box(x,.481,.261,.531,.536,.019,silver)
       box(x,.481,.274,.492,.498,.012,'#e5e5e2')
       pole(x,.837,-.031*i*i,.045,.115,rail)
     }
     shadow(0,.045,3.217,1.183)
   })
 }
 previewCorner()
 for(const [index,[x,z,r,stride,contents,offset,along]] of banks.entries()){
  const count=contents.length,w=count*stride
  local(x,0,z,r,()=>{
   shadow(0,0,w*1.22,5)
   // One uninterrupted cabinet back behind the separate bay fronts.
   box(0,1.168,0,w-.005,2.336,1.202,'#363638')
   b.wall(0,w-.005,2.336)
   for(let i=0;i<count;i++){
    const [key,id]=contents[i]
    local((i-(count-1)/2)*stride,0,0,0,()=>station(key,id,i,stride))
   }
   // In the Nintendo photo and at 03:14 in the TV report, one continuous
   // tube wraps around each end of the row and returns to the cabinet.
   // Its span must not depend on which TVs have controller stands.
   const edgeX=w/2-.046,front=1.961,y=.982
   const reach=edgeX-bend
   rod([-reach,y,front],[reach,y,front],diameter,rail)
   for(const side of [-1,1]){
    const a=side*edgeX
    box(side*(w/2-.006),1.301,.063,.068,2.565,1.381,edge)
    // Game Catalogue II at 1:59–2:01 pans from this badge around
    // the white end of the Mario Kart bank to the controller stands.
    if(index===2&&side===1){
      box(w/2+.042,1.706,.064,.026,.954,1.077,'#78787b')
      panel(w/2+.061,1.706,.064,1.054,.932,printed('n64',1.131),half)
    }
    item(elbow,side*reach,y,front-bend,1,1,1,rail,half,side>0?0:-half)
    rod([a,y,.638],[a,y,front-bend],diameter,rail)
    pole(a,y,.666,.092,.039,silver,half)
   }
   block(0,.686,w,2.65)
   // Only one set of panels where cabinets are back to back. The separate
   // short video row backs onto the long bank for its last eleven bays.
   if(along){
    if(index===0){
     local(-stride*5.5,0,.04,0,()=>bannerRun(b,halo,{count:4,stride,height:2.595,depth:1.38,offset:2,along}))
     local(stride*2,0,-.605,0,()=>bannerRun(b,halo,{count:11,stride,height:2.595,depth:2.433,offset,along}))
    }else{
     const shared=index>4
     local(0,0,shared?-.605:.054,0,()=>bannerRun(b,halo,{count,stride,height:2.595,depth:shared?2.43:1.394,offset,along}))
    }
   }
   if(index>4){
    box(0,2.73,.72,2.9,.39,.062,white)
    panel(0,2.73,.756,2.156,.356,transfer('sfc'))
   }
   if(index<4){
     plant(-w/2-.37,1.968)
     for(const side of [-1,1]){
       const a=side*(w/2-1.178),b=side*1.381
       queue(Math.min(a,b),Math.max(a,b),4.69)
     }
   }
  })
 }
 // The 20 Game Boy symbols occupy the short wall of the Symbolic Zone.
 // Each is a pair of screens, not a handheld mounted on a Nintendo 64 desk.
 local(-45.94,0,-19.4,half,()=>{
  const stride=1.65,w=portablePairs.length*stride
  box(0,1.488,0,w,2.976,1.205,'#babac0')
  box(0,2.852,.684,w,.244,.189,'#f6f5ed')
  // Consoles+ p. 36 shows one wide centre board down to the bottom of
  // the white strip. In Game Catalogue II at 12:33 the small marks are
  // centred between pairs of cabinets. Leave the centre pair to the board.
  const boardWidth=3.98,markWidth=.88
  box(0,3.148,.775,boardWidth,.836,.11,'#f6f5ed')
  panel(0,3.148,.836,2.59,.453,transfer('gameboy'))
  for(let i=1;i<portablePairs.length;i+=2){
   const x=(i-portablePairs.length/2)*stride
   if(Math.abs(x)>(boardWidth+markWidth)/2)panel(x,2.852,.784,markWidth,.154,transfer('gameboy'))
  }
  portablePairs.forEach(([upper,lower],i)=>{
   local((i-(portablePairs.length-1)/2)*stride,0,0,0,()=>{
    const title=titleFor(lower)
    const info={...feature('gb'),title,platform:'gb',still:lower,partner:upper,...stream(lower)}
    box(.818,1.4,.608,.012,2.737,.028,'#9796a0')
    box(0,2.216,.619,.879,.69,.061,black)
    for(const side of [-1,1])box(side*.523,2.216,.625,.073,.692,.051,'#33353e')
    surface(0,2.217,.653,.817,upper)
    box(0,1.55,.621,.826,.52,.032,'#cdc9c4')
    panel(0,1.55,.643,.816,.51,portableCard(title))
    stands.counter(0,1.039,1.073,lower,.843,'gb')
    stop(0,1.517,info,3.78)
   })
  })
  block(0,.543,w,2.128)
 })
}
