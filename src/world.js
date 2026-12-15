import * as T from 'three'
import {publisherWalls} from './publisher-walls.js'
import {exhibitionStands} from './stands.js'
import {buildRows} from './rows.js'
import {rooms,seating,pressRoom} from './theater.js'
import {tournamentGate} from './tournament.js'
import {builder} from './model.js'
import {rigging} from './rigging.js'
import {colors,ink,white,red,blue,yellow,green,driveBackdrop,sign,check,banner,still,radial} from './art.js'
import {booths,feature,chapters} from './archive.js'
import {uprightBank,publisherDisplays,kemcoStill,stageStill,reelFor} from './displays.js'
import {printed,header,transfer} from './graphics.js'
import {plants} from './plants.js'
import {hardware} from './hardware.js'

const pi=Math.PI,half=pi/2,steel='#8996ab',dark='#21263b',silver='#d4d8e4',charcoal='#101326'

export function createWorld(){
 const scene=new T.Scene()
 const b=builder(scene)
 const kit=hardware(b)
 const {box,round,ball,pole,rod,panel,local,item,point,floor,shadow,block,stop}=b
 const screens=[]
 scene.fog=new T.FogExp2('#8291ae',.0115)
 scene.add(new T.HemisphereLight(0xfff6ec,0x9bade3,1.72))
 const sun=new T.DirectionalLight(0xfff2db,2.35)
 sun.position.set(8,18,7);scene.add(sun)
 const fill=new T.DirectionalLight(0xc7deff,1)
 fill.position.set(-6,6,-10);scene.add(fill)
 const bulbs=[]
 function halo(x,y,z,size){
 bulbs.push([point(x,y,z),size])
 }
 const riggingKit=rigging(b)
 const {truss}=riggingKit
 const {tree:plant}=plants(b)
 // Hanging hardware is inferred. The ceiling underside is at 14.15 m.
 function hanger(x,from,gauge,color,base=0){
   const top=14.18-base
   pole(x,(top+from)/2,0,gauge,top-from,color)
 }
 function hall(){
 floor(0,0,112,88,'#979fad',-.008)
 floor(26,26.6,52,26.5,'#536f8c',.01)
 floor(-30,-19,37.5,37.5,'#496b9c',.01)
 floor(-27,26,43,26,'#4f5c8e',.01)
 floor(0,6.3,110,9,'#bf3043',.012)
 for(const z of [2,10.6])box(0,.021,z,110,.01,.09,'!'+white)
 box(0,14.4,0,114,.5,89,'#25283b')
 for(const s of [-1,1]){
 for(const [x,z,w,r] of [[0,-44*s,112,s===1?0:pi],[-56*s,0,88,half*s]]){
 local(x,0,z,r,()=>{
 box(0,7,-.22,w,14,.46,'#808697')
 for(let k=-w/2;k<w/2;k+=4){
 box(k+2,4.5,.03,3.96,8.9,.12,'#bac0c7')
 box(k+2,11,.03,3.8,2.8,.2,'#566886')
 for(let i=0;i<4;i++)box(k+i+.5,11,.148,.92,2.55,.04,'!#b3d5f4')
 if(k%8===0)box(k,6.9,.38,.62,13.8,.74,'#929cad')
 }
 box(0,9.35,.38,w,.45,.9,'#465168')
 box(0,.28,.13,w,.55,.15,'#5b667e')
 })
 }
 // The wall piers reach 0.75 m into the hall. Keep the entire door frame
 // on their aisle side, including the illuminated sign above the doors.
 local(-s*(56-.91),0,0,s*half,()=>{
 box(0,3,-.11,15,6,.53,dark)
 box(0,5.27,.216,14.38,1.47,.158,'#354658')
 for(let i=-3;i<=3;i++){
 box(i*2,2.2,.21,1.86,4.4,.12,'#577693')
 box(i*2,1.3,.32,1.87,.12,.16,steel)
 }
 panel(0,5.27,.313,14,1.32,sign(s===1?'南口  1    SOUTH ENTRANCE':'北口  1    NORTH ENTRANCE',green,white,9))
 })
 }
 for(let x=-54;x<=54;x+=9){
 truss(x,12.6,0,88,half,.11)
 for(let z=-40;z<=40;z+=10){
 // Crosspiece spans both lower rails, with the stem bolted underneath.
 box(x,12.34,z,.474,.085,.106,steel)
 pole(x,11.91,z,.085,.886,dark)
 item('cone',x,11.42,z,1.14,.46,1.14,'#353743')
 pole(x,11.17,z,1.03,.08,'!#fffef4')
 halo(x,11.05,z,3.8)
 }
 }
 for(let z=-44;z<=44;z+=4){
 box(0,13.88,z,112,.25,.18,steel)
 if(z%12===0)truss(0,12.1,z,112,0,.09)
 }
 for(let x=-45;x<=45;x+=15)for(const z of [-35,-7,4,19,39.8]){
 if((x===15||x===-45)&&z>10)continue
 local(x,0,z,half,()=>{
 for(const s of [0,pi])panel(0,7.95,0,2.3,4.32,banner('vertical'),s)
 box(0,10.16,0,2.5,.09,.1,dark)
 for(const d of [-1,1])hanger(d,10.16,.025,steel)
 })
 }
 }
 function surface(x,y,z,width,id){
   const p=point(x,y,z+.005)
   const material=still(id,undefined,true)
   panel(x,y,z,width,width*.75,material)
   screens.push({p,n:point(x,y,z+1.005).sub(p),id,width,material,...stream(id)})
 }
 function stream(id){
   const chapter=reelFor(id)
   if(!chapters[chapter])return {}
   return {chapter,clip:chapters[chapter][3]??0}
 }
 function crt(x,y,z,width,id){
 // Deep dark CRT cases with rounded mouldings and an inset four-to-three tube.
 const h=width*.75
 round(x,y,z-width*.38,width*1.23,h*1.32,width*.73,'#232329')
 round(x,y,z-width*.018,width*1.081,h*1.125,width*.072,'#101018')
 surface(x,y,z+.031,width,id)
 for(let i=0;i<6;i++)box(x+width*.566,y+h*(i*.05-.16),z-.008,width*.048,.011,.025,'#090914')
 box(x+width*.46,y-h*.583,z-.006,.031,.013,.02,'!#85e87a')
 }
 function pedestal(platform,id,label,index,card){
 const w=.63
 box(0,.49,1.56,w,.96,.61,'#888992')
 box(0,.065,1.56,w+.08,.12,.7,dark)
 box(0,.977,1.58,w+.075,.052,.68,white)
 for(const side of [-1,1])box(side*(w/2-.026),.53,1.873,.019,.875,.012,silver)
 shadow(0,1.66,1.41,1.18)
 shadow(0,1.54,.71,.53,1.006)
 if(platform==='gb'){
 const screen=screens.find(s=>s.id===id)
 screen.handheld=point(0,1.124,1.54)
 kit.gb(0,1.124,1.54,index,screen.material)
 }else if(platform==='sfc')kit.sfc()
 else kit.display(0,1.01,1.461,label==='Star Fox 64'||label==='Blast Corps',platform!=='video')
 if(platform==='video')panel(0,.788,1.878,.563,.11,sign('ビデオ放映中',white,ink,5.12))
 if(card&&platform==='n64'){
   // Nintendo's Mario Kart photo shows a portrait-format illustrated
   // card behind each cover. Mount the matching Nov. 1996 guide listing.
   local(0,1.343,1.169,0,()=>{
     box(0,0,0,.26,.335,.015,white)
     panel(0,0,.011,.252,.326,printed('card-'+card,.773))
   },1,-.31)
   for(const x of [-.102,.102])rod([x,.99,1.27],[x,1.196,1.217],.012,steel)
 }
 // Captive wiring from the console to the TV cabinet.
 rod([0,.89,1.273],[0,.68,.49],.026,blackCable)
 block(0,1.58,w+.08,.72)
 }
 const blackCable='#13141b'
 function demo(){
 // A documented live photo demonstration. Render it *inside* the screen so
 // that visitors passing the end of the row see an ordinary flat display.
 const display=new T.WebGLRenderTarget(512,384)
 const gallery=new T.Scene()
 gallery.background=new T.Color('#090f20')
 const lens=new T.PerspectiveCamera(33,4/3,.1,10)
 lens.position.z=4.8
 const archiveFace=new T.MeshBasicMaterial()
 const cube=new T.Mesh(new T.BoxGeometry(1.51,1.51,1.51),archiveFace)
 gallery.add(cube)
 // The full four-view image is visible in Club Nintendo México, p. 11.
 // The partly obscured diagram on p. 10 stays in the source viewer.
 const recorded=()=>still('dd-demo',(import.meta.env?.BASE_URL||'./')+'signs/dd-demo.jpg')
 const surface=new T.MeshBasicMaterial({color:0x080909})
 function setPicture(map){
   if(!map||surface.map===map)return
   if(!surface.map)surface.needsUpdate=true
   surface.map=map
   surface.color.set(0xffffff)
 }
 let lastDraw=-Infinity
 function drawCube(renderer,now,camera){
 if(now-lastDraw<40)return
 if(camera.position.x>50.6||camera.position.distanceToSquared(center)>1200)return
 // A large margin lets the screen animate out to the edge of the view.
 const v=center.clone().project(camera)
 if(v.z>1||Math.abs(v.x)>1.6||Math.abs(v.y)>1.6)return
 lastDraw=now
 if(cube.material===archiveFace){
   setPicture(recorded().map)
   return
 }
 setPicture(display.texture)
 cube.rotation.set(.34*Math.sin(now*.00047),now*.00045,.1)
 renderer.setRenderTarget(display)
 renderer.render(gallery,lens)
 renderer.setRenderTarget(null)
 }
 const center=new T.Vector3(50.58,2.67,29.4)
 local(51.65,0,29.4,-half,()=>{
 box(0,2.76,0,17.59,5.52,1.6,white)
 panel(0,2.76,.812,11,5.52,driveBackdrop())
 panel(.875,4.797,.826,2.715,.393,transfer('n64-word','#ffe68e'))
 box(0,2.67,.919,3.62,2.77,.262,charcoal)
 panel(0,2.67,1.061,3.36,2.52,surface)
 // The giant pad straddles a braced goalpost truss at the top of the wall.
 truss(0,7.26,.39,8.65,0,.07)
 truss(0,6.03,.39,8.65,0,.06)
 for(const s of [-1,1]){
 for(const x of [s*3.35,s*3.93]){
 pole(x,6.23,.36,.074,2.58,silver)
 pole(x,3.76,.846,.047,7.52,silver)
 for(let i=1;i<=7;i++)rod([x,i+.42,.36],[x,i+.42,.85],.043,silver)
 }
 for(let k=0;k<4;k++)rod([s*(k%2?3.35:3.93),5.48+k*.29,.36],[s*(k%2?3.93:3.35),5.77+k*.29,.36],.038,silver)
 rod([s*1.45,7.26,.36],[s*1.45,7.38,1.35],.15,steel)
 for(const k of [0,1])rod([s*3.35,7.48-k*1.22,.82],[s*3.93,7.48-k*1.22,.82],.054,silver)
 panel(s*5.89,4.114,.824,1.272,1.089,printed('n64',1.17))
 plant(s*8.963,1.611)
 }
 kit.pad(0,7.29,1.35,1.255,.18)
 // Four domed units are visible on the left in sm9026786 at 2:40.
 // The far end of the opposite bank is cropped. Mirror the visible side.
 uprightBank.forEach(([key,id],i)=>{
   const x=(i<4?-1:1)*(4.061+(i%4)*1.304)
   local(x,0,1.292,0,()=>{
     kit.upright()
     crt(0,1.943,.252,.75,id)
     const info={...feature(key),still:id,platform:'n64',upright:true,...stream(id)}
     panel(0,2.505,.173,.855,.138,sign(info.title,charcoal,white,5.7))
     block(0,.168,1.253,1.115)
     stop(.08,.732,info,3.49)
   })
 })
 kit.driveStand()
 kit.driveRack()
 kit.rumbleCase()
 block(2.535,1.354,1.378,1.05)
 block(-2.535,1.354,1.378,1.05)
 stop(2.535,1.91,feature('dd'),3.9)
 stop(-2.535,1.91,feature('rumble'),3.9)
 shadow(0,1,17,6)
 block(0,.1,17.58,1.95);block(0,1.71,2.2,1.03)
 stop(0,2.32,feature('dd'),7.6)
 })
 return {cube,drawCube}
 }
 function rig(x,z){
 const base=z>18?1.14:0
 local(x,base,z,half,()=>{
 box(0,8.25,0,13.2,3.4,.23,ink)
 for(const s of [-1,1]){
 panel(0,8.25,s*.123,13,3.24,banner(),s===1?0:pi)
 hanger(s*5.7,9.88,.05,dark,base)
 box(s*5.7,10.45,0,.094,.056,.41,steel)
 }
 truss(0,10.19,0,14)
 for(const i of [-6,-3,0,3,6]){
 rod([i,9.93,.17],[i,10.025,.37],.062,dark)
 pole(i,9.89,.37,.36,.36,dark)
 pole(i,9.7,.37,.31,.026,'!#fffde3')
 halo(i,9.63,.37,1.42)
 }
 })
 }
 const stands=exhibitionStands(b,kit,surface,stream,halo)
 const walls=publisherWalls(b,kit,surface,stream,stands.counter,pedestal,riggingKit)
 function publisher(p){
 const {id,w,x,z,dir}=p
 local(x,0,z,dir<0?pi:0,()=>{
 if(walls[id])return walls[id](p)
 if(id===1)return stands.seta(p)
 if(id===2)return stands.konami(p)
 if(id===9)return stands.acclaim(p)
 if(id===16)return stands.compile(p)
 const col=id===4?'#24285b':id===25?'#6c6153':['#12479b','#e22839','#117e80','#4a469b','#da5021','#216dba'][id%6]
 const big=id===4||id===25
 const h=id===4?6.47:id===25?5.01:3.74
 // Butt the rear wall, fascia and top trim together. Their outer side
 // faces used to share the same plane over part of their area.
 const seam=-2.78,back=-4.66,frontFace=-1.65,roof=h+.05
 box(0,roof/2,(back+seam)/2,w,roof,seam-back,col)
 b.wall((back+seam)/2,w,roof)
 // Give booths a rear fascia and lighting so they read from either cross aisle.
 box(0,h-.62,back-.026,w-.35,.93,.052,white)
 panel(0,h-.62,-4.724,w-.38,.9,id===25?printed('kemco',(w-.38)/.9):header(id,(w-.38)/.9),pi)
 for(const k of [-1,1]){
 box(k*(w/2-.1),h/2,-4.68,.12,h,.06,steel)
 }
 box(0,.17,back-.048,w,.33,.096,dark)
 for(let k=0;k<4;k++)box(-w*.375+k*w/4,roof+.045,(back+frontFace)/2,w/4,.09,frontFace-back,colors[k])
 box(0,.54,-2.255,w,1.08,1.05,'#d9deea')
 box(0,1.104,-2.225,w+.012,.048,1.11,white)
 box(0,.95,-1.72,w,.075,.025,col)
 box(0,h-1.088,-2.18,w-.4,.04,.18,'!#fff7d2')
 shadow(0,-1,w*1.48,5)
 box(0,roof-.56,(seam+frontFace)/2,w,1.12,frontFace-seam,white)
 const headerH=id===4?.72:id===25?.81:.92
 const logo=id===25?printed('kemco-front',3.69,'#ffffff'):header(id,(w-1.26)/headerH)
 panel(.55,h-(id===4?.43:id===25?.424:.49),-1.63,id===25?2.99:w-1.26,headerH,logo)
 panel(-w/2+.57,h-.49,frontFace+.024,1,1,sign(String(id).padStart(2,'0'),col,white,1))
 const lineup=publisherDisplays[id]
 for(let i=0;i<lineup.length;i++){
 if(id===25&&i>=2){
    walls.portable(p,i,i===2?-4.041:4.041)
    continue
 }
 const [idImage,platform,title]=lineup[i]
 const a=id===4?(i-1)*5.59:id===25?(i-.5)*2.6:(i-(lineup.length-1)/2)*Math.min(w/lineup.length,4.1)
 const info={...p,still:idImage,platform,displayTitle:title,...stream(idImage)}
 if(id===4&&i===1){
 // Four displays formed one picture. Keep their dividers in front of the film.
 // Put the picture in front of both solid panels. The original -1.18
 // lay exactly on their front faces and caused depth fighting on motion.
 const front=-1.51+.66/2,picture=front+.028,bezel=picture+.026
 box(0,(5.27+1.276)/2,-1.51,5.76,5.27-1.276,.66,'#1b2343')
 box(0,.638,-1.51,5.76,1.276,.66,'#d04928')
 surface(0,3.056,picture,4.48,idImage)
 // The thin dividers meet at the middle and terminate at the frame.
 // Avoid overlapping coplanar faces over the moving picture.
 for(const s of [-1,1]){
   box(s*2.257,3.056,front+.03,.038,3.424,.082,dark)
   box(0,3.056+s*1.696,front+.03,4.476,.034,.082,dark)
   box(s*1.1265,3.056,bezel,2.227,.026,.028,dark)
 }
 box(0,3.056,bezel,.026,3.36,.028,dark)
 }else if(id===25){
 crt(a,2.016,-1.081,1.56,idImage)
 }else{
 if(id===4){
   // The right wing in the NOA photograph has the stacked, red 1992
   // Imagineer emblem on a square white lightbox over the small CRT.
   box(a,3.273,-2.566,3.31,4.244,.401,'#a33c19')
   box(a,4.216,-2.252,2.982,2.19,.242,'!#f7f5ed')
   panel(a,4.216,-2.12,2.604,1.636,printed('imagineer',2.604/1.636,'#f7f5ed'))
 }
 crt(a,1.86,-2.037,1.26,idImage)
 panel(a,1.025,-1.691,1.59,.143,sign(title,white,ink,8,true))
 if(platform==='video'&&idImage!=='16-mrc'){
    box(a,.821,-1.704,1.134,.182,.088,white)
    panel(a,.821,-1.653,1.11,.16,sign('ビデオ放映中',white,ink,6.94))
 }
 }
 // Club Nintendo México, pp. 21–22, identifies a film at Imagineer.
 // Retain the covered console as at Goemon, without play controls.
 if(platform!=='video'||idImage==='16-mrc')local(a,0,-2.43,0,()=>pedestal(platform,idImage,title,id+i))
 stop(a,-.38,info,id<=4?4.86:3.94)
 }
 for(const a of [-1,1]){
 box((w/2-.109)*a,(1.128+roof-1.12)/2,-2.3,.17,roof-1.12-1.128,.93,silver)
 panel(a*(w/2+.016),h/2,-3.72,1.77,h-.2,sign(String(id).padStart(2,'0'),col,white,.52,true),a*half)
 }
 if(id===25){
 stop(0,-.38,{...p,still:kemcoStill,platform:'video',displayTitle:'Blade & Barrel',...stream(kemcoStill)},3.94)
 // The photo tour shows two upper screens and a smaller, lower screen.
 box(0,1.517,-1.736,5.52,2.96,.487,'#d6d2c3')
 box(0,.728,-1.383,1.28,.953,.278,charcoal)
 surface(0,.728,-1.23,1.109,kemcoStill)
 panel(0,2.052,-1.473,.651,.557,printed('n64',1.169))
 box(0,3.363,-1.746,4.456,1.36,.689,charcoal)
 panel(0,3.363,-1.391,4.427,1.356,printed('blade',3.265,charcoal))
 local(-2.95,0,-.63,0,()=>plant(0,0),.675)
 }
 if(big){
 truss(0,h+.4,-2,w)
 for(let i=-1;i<=1;i++){
 pole(w*.34*i,h+.08,-1.8,.25,.18,'!#ffffed')
 halo(w*.34*i,h,-1.68,1.8)
 }
 }
 block(0,-2.61,w,4.38)
 })
 }
 function stage(){
 const {origin:[x,z],yaw}=rooms.stage
 local(x,0,z,yaw,()=>{
 box(0,4.5,0,24,9,1,'#c5bbaf')
 box(0,.4,2,23,.8,5.1,'#c3bcae')
 // Nintendo photo 8 places the tournament wording on the freestanding
 // frame in front of the stage. Photo 9 shows the event title here.
 box(0,.404,4.56,22.983,.787,.031,'#1c397c')
 box(0,4.35,.5,11.61,6.72,.45,charcoal)
 panel(0,4.35,.74,11.2,6.3,sign('',charcoal))
 surface(0,4.35,.75,8.4,stageStill)
 truss(0,9.25,0,24)
 panel(0,8.34,.56,14,1.25,banner('stage'))
 for(let i=-5;i<=5;i++){
 rod([i*2,9.51,.17],[i*2,9.17,1.015],.084,steel)
 pole(i*2,8.95,.92,.44,.58,dark,.4)
 halo(i*2,8.66,.806,1.62)
 }
 for(const s of [-1,1]){
 box(s*8,4.3,.67,3.1,7.8,.38,white)
 panel(s*8,4.26,.875,2.95,5.53,banner('vertical'))
 box(s*10,2.9,2.8,1.48,4.2,1.3,charcoal)
 for(let i=0;i<3;i++)pole(s*10,1.57+i*1.29,3.46,1.09,.09,'#353847',half)
 rod([s*8.95,4.39,.82],[s*8.95,4.39,1.25],.124,steel)
 for(let flag=0;flag<2;flag++){
 const offset=flag===0?.17:-.18
 rod([s*8.95,4.39,1.211],[s*(9.423+offset*8),7.741,1.225],.043,silver)
 item('panel',s*(9.41+offset*6.6),6.785,1.25+flag*.036,2.45,1.651,1,check(),0,0,s*offset)
 }
 }
 block(0,2.05,24,5.1)
 seating(b,'stage')
 tournamentGate(b,halo)
 stop(0,4.65,{key:'stage',title:'Event theater',row:0},6)
 for(const s of [-1,1]){
 for(let i=0;i<5;i++){
 pole(s*10,1,8+i*4,.083,2,silver)
 pole(s*10,.13,8+i*4,.48,.21,dark)
 }
 box(s*10,1.72,16,.09,.32,16,red)
 block(s*10,16,.14,16.1)
 }
 })
 }
 hall()
 buildRows(b,stands,crt,surface,stream,pedestal,halo,plant)
 for(const p of booths)publisher(p)
 stage()
 pressRoom(b,halo)
 const {cube,drawCube}=demo()
 // Photo 7 shows an open sightline from the 64DD end to the flags.
 rig(43,29.4);rig(-16,6);rig(29,6)
 // Overhead directories at both gaps in the display banks.
 function directory(x,z,a,front,back){
 local(x,0,z,a,()=>{
 for(const s of [-1,1])hanger(s*3.8,5.38,.043,steel)
 box(0,4.9,0,9,1.06,.18,dark)
 panel(0,4.9,.1,8.9,.97,sign(front,ink,white,9))
 panel(0,4.9,-.1,8.9,.97,sign(back,ink,white,9),pi)
 for(let i=0;i<4;i++)box(-3.36+2.24*i,4.35,0,2.24,.09,.15,'!'+colors[i])
 })
 }
 directory(27,13,0,'↑   PUBLISHER BOOTHS    01 – 27','NINTENDO 64 ZONE    ↑')
 directory(-28,9,0,'↑   GAME BOY    /    SUPER FAMICOM','EVENT THEATER    ↑')
 directory(-11,-19,half,'↑   SYMBOLIC ZONE','PUBLISHER BOOTHS    ↑')
 // Soft light around lamps on a single camera-facing instanced plane.
 const glow=radial('halo')
 glow.onBeforeCompile=shader=>{
 shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
 vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
 mvPosition.xy+=position.xy*instanceMatrix[0].x;
 gl_Position=projectionMatrix*mvPosition;`)
 }
 for(const [p,size] of bulbs)panel(p.x,p.y,p.z,size,size,glow)
 const updateBatches=b.bake(screens)
 return {scene,updateBatches,cube,drawCube,screens,obstacles:b.obstacles,targets:b.targets}
}
