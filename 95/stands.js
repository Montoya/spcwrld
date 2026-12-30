import {trim,pachislot} from './details.js'
import {BoxGeometry,CatmullRomCurve3,TubeGeometry,Vector3} from 'three'
import {controller} from '../src/controller.js'
import {printed,transfer} from '../src/graphics.js'
import {white,ink,sign,colors,red} from '../src/art.js'
import {rigging} from '../src/rigging.js'
import {caption,picture,numberPlate,n64Logo,publisherDecal} from './printing.js'
import {monitorRow,sampleCart} from './n64-row.js'
import {controlsCard} from './controls-card.js'
import {virtualBoy,gameBoy,superGameBoy} from './devices.js'
import {booths,standFront} from './plan.js'
import {surveySite,surveyPose,cabinetSite,cabinetPose} from './wayfinding.js'
import {games} from './catalogue.js'

const pi=Math.PI,half=pi/2,metal='#b2bac7',black='#141620',ivory='#e8e7de',blue='#253985'
const game=id=>games.find(g=>g.id===id)

// The lead leaves the angled controller at the upper right, then loops
// around the back and down the left side to the color-matched plug.
const surveyCable=new TubeGeometry(new CatmullRomCurve3([
 [.156,.077,-.156],[.204,.075,-.207],[.203,.061,-.285],[.117,.042,-.322],
 [-.068,.021,-.312],[-.242,.01,-.23],[-.319,.009,-.084],[-.286,.009,.038],
 [-.28,.009,-.093],[-.293,.009,-.158],[-.347,.009,-.06],[-.337,.009,.062],
 [-.271,.02,.136]
].map(p=>new Vector3(...p))),64,.006,6)

function controllerCase({b,kit}){
 const {box,round,item,panel,block,local,shadow,stop,detail}=b
 const slope=.36, height=.94
 // Cut the cabinet top to the same angle as the display surface.
 const cabinet=new BoxGeometry(2.92,height,1.34)
 const vertices=cabinet.attributes.position
 for(let i=0;i<vertices.count;i++){
   if(vertices.getY(i)>0)vertices.setY(i,height/2-.03-vertices.getZ(i)*Math.tan(slope))
 }
 cabinet.computeVertexNormals()
 local(surveySite.x,0,surveySite.z,0,()=>{
   shadow(0,0,4.56,2.83)
   item(cabinet,0,height/2,0,1,1,1,'#323446')
   panel(0,.32,.673,2.17,.315,transfer('n64-word',white))
   box(0,1.36,-.745,3,.57,.08,blue)
   panel(0,1.536,-.703,2.94,.184,sign('3Dスティック　コントローラ　カラーアンケート',blue,white,16))
   kit.cover(0,.69,0,2.966,.794,1.394)
   // Jugemu 10, p. 65. Four samples across the rear, three in front.
   // Keep both rows and their contact shadows in the shelf's local frame.
   local(0,height,0,0,()=>{
     box(0,-.024,0,3,.048,1.48,'!#f5f5f3')
     box(0,.036,-.36,2.91,.072,.72,'#f5f5f3')
     const samples=['#ffd433','#198755','#1e85cc','#343e86','#191821','#b4b7c0','#e52330']
     for(const [i,color] of samples.entries()){
       const back=i<4
       local((back?i-1.5:i-5)*.697+.028,back?.072:0,back?-.355:.37,0,()=>{
         // Turn the pad and its shadows together, leaving the label facing the aisle.
         local(0,0,0,-pi/4,()=>{
           // Both the Z trigger and curved centre grip just touch the shelf.
           controller(b,color)(0,.0681,0,.135,.0202-half)
           shadow(0,0,.664,.572,.001)
           detail(12,()=>{
             shadow(0,.177,.156,.206,.001)
             for(const s of [-1,1])shadow(s*.2,.076,.165,.218,.001)
           })
         })
         detail(12,()=>{
           item(surveyCable,0,0,0,1,1,1,black)
           round(-.246,.022,.16,.06,.044,.077,color,0,.78)
           shadow(-.246,.16,.118,.123,.001)
           panel(0,.002,.307,.123,.061,sign(String.fromCharCode(65+i),white,ink,2),0,-half)
         })
       })
     }
   },1,slope)
   block(0,0,3.02,1.6)
   stop(0,.786,{key:'colors',title:'Controller color survey',pose:surveyPose()},3.6)
 })
}

// Game Catalogue II, 1:10–1:40. The neighboring case contains a loose
// cartridge, an unplugged grey controller, and a console with an empty slot.
function hardwareCase({b,kit}){
 const {box,panel,local,shadow,block,stop}=b
 local(cabinetSite.x,0,cabinetSite.z,0,()=>{
   shadow(0,0,2.47,2.01)
   box(0,.501,0,1.694,.97,1.318,'#343642')
   box(0,.994,0,1.704,.026,1.328,ivory)
   box(0,1.77,-.615,1.68,1.545,.082,'#e7e6e2')
   panel(0,2.069,-.571,.715,.612,n64Logo())
   panel(0,1.629,-.57,1.53,.121,sign('平成8年4月21日（日）発売予定　　25,000円',white,'#191826',12.6))
   box(-.316,1.023,.026,1.015,.032,1.062,'!#f9f9f8')
   kit.cover(-.316,1.039,.026,1.02,.494,1.066)
   local(-.316,1.039,.026,0,()=>{
     kit.console64(0,-.009,-.193,2.42,false,false)
     shadow(0,-.193,1.01,.721,.002)
     local(-.166,0,.232,-.28,()=>{
       kit.pad(0,.055,0,.108,.02-half)
       shadow(0,0,.56,.476,.001)
     })
     local(.248,0,.263,-.19,()=>{
       box(0,.043,0,.24,.028,.192,ivory,.287)
       box(0,.022,-.045,.206,.044,.079,'#dad9d4')
       // The underside of the loose shell sits flush with the angled riser.
       local(0,.043,0,0,()=>{
         local(0,.03215,.085,0,()=>sampleCart(b,false),1.65,-half)
       },1,.287)
       shadow(0,0,.356,.36,.002)
     })
   })
   local(.526,1.296,.102,0,()=>{
     box(0,0,0,.584,.71,.032,ivory)
     panel(0,.282,.017,.55,.093,sign('コントローラの使い方','#35694c',white,5.9))
     panel(0,0,.017,.568,.406,controlsCard())
     panel(0,-.272,.017,.475,.069,transfer('n64-word'))
   },1,-.67)
   panel(0,.643,.661,1.08,.157,transfer('n64-word',white))
   block(0,0,1.7,1.34)
   stop(0,.674,{key:'hardware',title:'Nintendo 64 hardware',pose:cabinetPose()},3.2)
 })
}

export function nintendo(ctx){
 const {b,station,crt,flag}=ctx
 const {box,panel,block,local,floor}=b
 const wallLogo=n64Logo()
 floor(39.5,-24,27,46,'#607ca1',.016)
 // Give distant tubes different fixed pictures. Only nearby sets animate.
 const slides=new Map()
 for(const ids of [['mario-64','mountain','fortress','water'],['kirby-64','checker']]){
   slides.set(ids[0],ids.map(id=>picture({...game(ids[0]),id})))
 }
 for(const [x,dir,lane] of [[26.3,1,0],[39.5,-1,1],[39.5,1,2],[52.7,-1,3]]){
   for(const [n,z] of [[12,-11.84],[13,-31.41]]){
     local(x,0,z,dir*half,()=>{
       const g=game(lane===2||lane===1&&z<-20?'kirby-64':'mario-64')
       monitorRow(ctx,n,g,lane,slides.get(g.id))
     })
   }
 }
 // In Game Catalogue II (1:15, 7:03) each tall logo cloth is followed
 // by two shorter pointed pennants, one white and the other blue.
 for(const x of [26.75,39.05,39.95,52.25]){
   for(const [start,count] of [[-4.64,11],[-23.55,12]]){
     for(let i=0;i<count;i++)flag(x,start-1.426*i,half,i%3?'n64-short':'n64',i%3===2)
   }
 }
 for(const x of [32.86,46.14]){
   for(const offset of [-.92,.92])flag(x+offset,-4.07,0,'n64-end')
   for(let i=0;i<4;i++)flag(x,-11-i*8.8,0,'show',true)
 }
 controllerCase(ctx)
 hardwareCase(ctx)
 const previews=games.filter(g=>g.platform==='N64'&&g.format==='Video')
 local(39.5,0,-46.76,0,()=>{
   box(0,3.66,0,26,7.3,.36,'#222838')
   block(0,.745,26,1.91)
   b.wall(0,26,7.3)
   box(0,4.55,.26,25.7,4.87,.2,'#e8ebed')
   panel(-7.75,4.55,.37,4.5,3.856,wallLogo)
   panel(2.54,4.55,.37,14.8,2.15,transfer('n64-word',black))
   for(let j=0;j<4;j++)box((j-1.5)*6.45,7.159,.243,6.45,.185,.11,'!'+colors[j])
   box(0,.417,.925,25.9,.817,1.55,'#313444')
   box(0,.836,.98,25.92,.09,1.54,ivory)
   for(const [i,g] of previews.entries()){
     const x=(i-(previews.length-1)/2)*2.32
     crt(x,1.493,1.443,1.272,g)
     panel(x,.558,1.711,1.923,.397,caption(g))
     station(x,1.764,g,'preview')
   }
 })
}

// The same listing may appear at a publisher and in the Symbolic Zone.
// The latter has a separate photograph in the opening pages of the guide.
function desk(ctx,g,symbol=false){
 const {b,kit,station,crt}=ctx
 const {box,local,panel,shadow,block}=b
 if(g.platform==='VB'){
   local(0,0,1.142,0,()=>{
     // The two eyepieces show one image. Register the midpoint of the pair.
     const screen=ctx.display(0,1.47,.3743,.11,g,picture(g,symbol))
     screen.headset=true
     virtualBoy(b,screen.material,g)
   })
   shadow(0,1.101,1.73,1.73)
   block(0,1.12,.94,1.13)
   station(0,1.66,g,symbol?'vb':'publisher',1.04)
   return
 }
 box(0,1.104,.503,1.186,.216,.981,'#464b58')
 const screen=crt(0,1.627,.92,.876,g,symbol)
 if(g.id==='pocket-monsters'){
   // Keep the one working title on the overhead strip. The tall adapter
   // stands between two smaller cards on the step underneath the CRT.
   panel(-.369,1.108,1.002,.393,.107,sign('12月21日 発売予定',white,'#a11f27',4))
   panel(.369,1.108,1.002,.393,.107,sign('GAME FREAK ・ 任天堂',white,ink,4))
 }else panel(0,1.102,1.002,1.085,.206,caption(g))
 if(g.id==='yamasa')pachislot(b)
 else if(g.id==='pocket-monsters')local(0,0,-.158,0,()=>superGameBoy(b,kit))
 else if(g.platform==='GB')local(0,0,1.428,0,()=>{
   screen.handheld=b.point(0,1.17,0)
   gameBoy(b,screen.material)
 })
 else local(0,0,-.158,0,()=>kit.sfc())
 station(0,1.832,g,symbol?g.platform.toLowerCase():'publisher')
}

export function symbolic(ctx){
 const {b,flag,halo}=ctx
 const {box,pole,local,block,shadow,floor,panel,detail}=b
 floor(-40.5,27,27,46,'#657799',.015)
 // Back-to-back desks, pale metal folding chairs and overhead ID flags.
 const sfc=games.filter(g=>g.symbolic&&g.platform==='SFC')
 const gb=games.filter(g=>g.symbolic&&g.platform==='GB')
 for(const [z,entries,type] of [[11.22,sfc.slice(0,7),'sfc'],[22.52,sfc.slice(7),'sfc'],[33.82,gb,'gb']]){
   const n=entries.length===2?12:entries.length*2
   const w=n*1.61
   for(const side of [1,-1]){
     local(-40.5,0,z,side===1?0:pi,()=>{
       box(0,.518,.91,w,.953,1.819,ivory)
       box(0,.975,.926,w,.07,1.85,metal)
       box(0,.773,1.833,w,.18,.03,blue)
       box(0,.237,1.833,w,.34,.023,'#58637b')
       box(0,1.834,.06,w,1.71,.121,'#676d7a')
       box(0,2.424,.462,w,.503,.943,ivory)
       box(0,2.172,.874,w,.066,.162,'!#f6fcff')
       block(0,.933,w,1.87)
       shadow(0,1.66,w*1.4,4.6)
       for(let i=0;i<n;i++){
         const x=(i-(n-1)/2)*1.61, g=entries[Math.floor(i*entries.length/n)]
         local(x,0,0,0,()=>{
           desk(ctx,g,true)
           panel(0,2.42,.946,1.56,.323,caption(g))
           shadow(0,2.326,1.32,1.21)
           box(0,.529,2.38,.466,.081,.462,'#c2c8ce')
           box(0,.834,2.598,.461,.234,.063,ivory,.114)
           for(const s of [-1,1]){
             box(s*.213,.471,2.422,.027,.918,.026,metal,.398)
             box(s*.213,.288,2.415,.026,.598,.026,metal,-.568)
           }
           block(0,2.389,.486,.534)
           if(i%3===1)halo(0,2.123,.954,.86)
         })
       }
     })
   }
   for(let j=-4;j<=4;j++)flag(-40.5+j*2.45,z,0,type,j%2!==0)
 }
 floor(-40.5,45.788,26,7.9,'#503443',.021)
 local(-40.5,0,47.44,pi,()=>{
   box(0,1.742,.23,21.24,3.45,.368,'#24202a')
   box(0,2.913,.484,21.42,.867,.345,black)
   for(const s of [-1,0,1])panel(6.83*s,2.932,.669,4.52,.711,sign('VIRTUAL BOY',black,'#ff242c',6.36,true))
   box(0,2.425,.54,21.42,.06,.366,'!#f71628')
   block(0,.28,21.24,.529)
   for(let i=0;i<12;i++){
     local((i-5.5)*1.716,0,0,0,()=>desk(ctx,game(i<10?'bound-high':'wario-land'),true))
   }
   for(const side of [-1,1]){
     for(let i=0;i<=4;i++)pole(side*(2+i*2.1),.45,3.6,.06,.88,metal)
     box(side*6.2,.9,3.6,8.43,.066,.065,metal)
     block(side*6.2,3.6,8.46,.07)
   }
   for(let i=-3;i<=3;i++)flag(i*3.08,.67,0,'vb',i%2!==0)
 })
}

const marks={1:'jss',2:'human',6:'culture',10:'capcom',15:'athena',17:'banpresto-jp',
 18:'imagineer-word',21:'bottom-up',24:'epoch',25:'kemco',27:'jwing',28:'tomy',
 29:'enix',30:'hudson-sign',31:'compile-word',34:'konami-word',35:'acclaim-word',
 38:'sammy',43:'victor',45:'ascii',47:'koei',50:'coconuts'}
const decals={51:'bandai',52:'takara'}
const fronts={
 1:['#13285b','#66d0dd'],2:[black,'#f1363e'],3:['#197362','#ffe166'],5:['#093694',red],
 6:['#164d9c','#ffd439'],7:['#00604e','#dacf6a'],8:[black,red],10:['#1646b5','#ffd837'],
 14:['#143655','#b88549'],17:['#173d98',red],18:['#132472','#72bcfc'],19:['#df2321','#ffe225'],
 23:['#191928','#e82131'],29:['#203269','#a6955d'],30:['#2256bb','#ffbd24'],31:['#119894','#ffe161'],
 32:['#142575','#109adc'],34:[black,'#f44b27'],40:['#c81b34',white],45:['#153294',red],
 47:['#b71b2c','#f3c956'],51:['#de1527',white],52:['#1446a8','#36e3e9']
}
const palette=[['#2066b5','#f19325'],['#8e2450','#ffc747'],['#245161','#27bda7'],['#294293','#f24f4d'],['#544083','#c889e1']]
function standTitle(p,tone){
 if(decals[p.id])return publisherDecal(decals[p.id])
 if(marks[p.id])return printed(marks[p.id],4.3)
 if(p.id===40)return sign('namco',white,tone,4.3)
 return sign(p.name.toUpperCase(),white,tone,4.3,[5,7,19,23,32].includes(p.id))
}

function publisher(ctx,p){
 const {b,halo}=ctx
 const {box,panel,shadow,pole,block,local,detail}=b
 const entries=games.filter(g=>g.booth===p.id)
 const {w,id}=p
 const [tone,accent]=fronts[id]||palette[id%palette.length]
 const logo=standTitle(p,tone)
 const big=w>12, open=[2,10,18,30,34,45].includes(id)
 const decal=decals[id], bandai=id===51
 const aspect=decal?logo.map.image.width/logo.map.image.height:4.3
 const badge=(x,y,z,h,yaw)=>panel(x,y,z,h*aspect,h,logo,yaw)
 const high=big?3.84:3.14+(id%3)*.233
 const band=big?1.14:.824
 const top=high+band/2
 const logoHeight=Math.min((w-1.74)/aspect,band*(decal?.83:4.16/4.3))
 const n=Math.max(entries.length,Math.floor((w-.46)/1.84))
 const pitch=(w-.43)/n
 const facade=bandai?1.2:id%3===0?1.679:id%3===1?1.01:1.36
 trim(ctx,p,entries,top,facade,tone,accent,badge)
 // The angled facets at aisle ends are visible in the printed plan.
 const corner=[1,4,9,10,13,18,22,27,28,29,30,31,32,41,50].includes(id)
 shadow(0,0,w*1.39,5.43)
 box(0,high*.5,-1.18,w,high,1.23,tone)
 if(corner){
   box(0,high*.48,-.245,w-1.12,high*.96,.65,tone)
   for(const s of [-1,1])box(s*(w/2-.536),high*.475,-.509,.72,high*.95,.72,tone,0,pi/4)
 }else box(0,high*.48,-.225,w,high*.96,.72,tone)
 block(0,-.84,w,1.92)
 if(open){
   const {truss,tower}=rigging(b)
   truss(0,high-band/2-.382,facade-.257,w-.179)
   for(const s of [-1,1])tower(s*(w/2-.185),0,high,facade-.257,.13,6,.039)
 }else{
   // Keep the canopy and posts behind the shallow sign bands.
   const inset=decal?1.49-facade:0
   box(0,high-.512,.219-inset,w-.077,.248,2.435,tone)
   for(const s of [-1,1])box(s*(w/2-.112),high/2,.632-inset,.216,high,1.489,tone)
 }
 for(const s of [-1,1]){
   block(s*(w/2-.143),.799,.289,1.62)
   badge(s*(w/2+.012),high-(bandai?.56:.79),-.91,bandai?.65:.36,s*half)
 }
 box(0,high,facade-.14,w-.017,band,.29,decal?'!'+white:white)
 box(0,top+.041,facade-.076,w,.088,.424,tone)
 box(0,high-band*.5-.048,facade-.068,w,.116,.414,accent)
 badge(0,high,facade+.017,logoHeight)
 panel(-w/2+.428,high,facade+.018,.638,.638,numberPlate(p))
 if(big){
   const head=id===51?'BANDAI    /    ANGEL    /    YUTAKA':p.jp
   panel(w*.335,high,facade+.019,w*.257,.426,sign(head,white,tone,9.02))
   // Offset the free-standing badges opposite their raised TV walls.
   local(decal?-w*.322:0,top,decal?facade-.14:-.64,0,()=>{
     const span=bandai?.61:1.65
     for(const x of [-span,span])pole(x,.481,.002,.094,1.03,metal)
     box(0,1.36,0,bandai?2.01:decal?4.68:5.94,bandai?1.99:1.499,.443,tone)
     for(const s of [-1,1])badge(0,1.36,s*.235,bandai?1.87:1.317,s>0?0:pi)
   })
 }
 for(let i=0;i<n;i++){
   const g=entries[Math.floor(i*entries.length/n)]
   local((i-(n-1)/2)*pitch,0,0,0,()=>{
     box(0,2.362,.206,pitch-.009,.414,.122,ivory)
     panel(0,2.365,.277,Math.min(1.89,pitch-.042),Math.min(1.89,pitch-.042)/4.8,caption(g))
     if(g.platform!=='VB'){
       box(0,.482,.913,pitch-.01,.936,1.769,tone)
       box(0,.964,.938,pitch-.004,.09,1.818,ivory)
       box(0,.146,1.795,pitch-.01,.094,.029,accent)
       badge(0,decal?.563:.607,1.814,bandai?.49:decal?.4:.277)
       block(0,.94,pitch,1.825)
       detail(9,()=>{
         // Stacked handbills on the counter.
         box(-.437,1.031,1.453,.233,.044,.323,white,0,.154)
         panel(-.437,1.056,1.42,.198,.15,picture(g),.154,-half)
       })
     }
     desk(ctx,g)
     if(i%2===0){
       pole(0,high-band*.5-.153,facade,.156,.174,black,.294)
       pole(0,high-band*.5-.233,facade-.027,.134,.028,'!#fff8d4',.294)
       halo(0,high-band*.5-.253,facade-.027,.687)
     }
   })
 }
}

export function publishers(ctx){
 for(const p of booths.map(standFront))ctx.b.local(p.x,0,p.z,p.dir*half,()=>publisher(ctx,p))
}
