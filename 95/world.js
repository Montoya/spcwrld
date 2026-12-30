import {xband} from './xband.js'
import * as T from 'three'
import {builder} from '../src/model.js'
import {hardware} from '../src/hardware.js'
import {rigging} from '../src/rigging.js'
import {plants} from '../src/plants.js'
import {sign,white,ink,radial} from '../src/art.js'
import {tubeFace,tubePicture} from '../src/tube.js'
import {pennant,picture,banner95,guidePlan} from './printing.js'
import {footage} from './footage.js'
import {theater} from './theater.js'
import {corners,meetingPoint} from './corners.js'
import {nintendo,symbolic,publishers} from './stands.js'

const pi=Math.PI, half=pi/2, steel='#8e9cb1', dark='#262d41'
function hall({b,halo,flag,tree}){
 const {box,panel,pole,local,block,floor}=b
 const {truss}=rigging(b)
 floor(0,0,120,112.5,'#939ba6',-.01)
 floor(0,1.5,119,4.95,'#556582',.005)
 for(const s of [-1,1]){
   box(0,.017,1.5+s*2.3,118.8,.008,.065,white)
   for(const [x,z,w,yaw] of [[0,-56.25*s,120,s===1?0:pi],[-60*s,0,112.5,s*half]]){
     local(x,0,z,yaw,()=>{
       box(0,7,-.28,w,14,.57,'#505568')
       box(0,3.9,.01,w,7.8,.12,'#bcc4cb')
       for(let u=-w/2;u<w/2;u+=7.5){
         box(u,6,.23,.4,12,.46,steel)
         box(u+3.75,.37,.11,7.45,.74,.14,'#737f8f')
         for(let j=0;j<6;j++)box(u+.64+j*1.24,9.65,.13,1.17,2.59,.14,'!#afc5df')
       }
       for(const y of [8,11.2])box(0,y,.22,w,.46,.53,'#34415b')
     })
   }
 }
 // Service doors and entrances at opposite ends of each of the two halls.
 for(const x of [-32,32])for(const s of [-1,1]){
   local(x,0,s*55.65,s<0?0:pi,()=>{
     box(0,2.59,0,11.5,5.2,.29,dark)
     for(let i=0;i<6;i++){
       const u=(i-2.5)*1.86
       box(u,2.07,.16,1.81,4.1,.12,'#67869e')
       box(u,1.2,.26,1.79,.07,.08,steel)
       box(u,1.95,.26,.06,3.9,.06,steel)
     }
     panel(0,4.62,.165,10.97,.96,sign((s>0?'北口  NORTH':'南口  SOUTH')+'    '+(x>0?'1':'2'),'#027869',white,11))
     for(const t of [-1,1])tree(t*6.75,1.02)
   })
 }
 box(0,14.32,0,121,.54,114,'#202537')
 for(let z=-52;z<56;z+=8){
   truss(0,12.69,z,119)
   for(let x=-55;x<=55;x+=10){
     pole(x,12.25,z,.88,.32,dark)
     pole(x,12.06,z,.75,.08,'!#fff5e4')
     halo(x,12,z,4.2)
   }
 }
 for(let x=-56;x<60;x+=8){
   box(x,13.46,0,.29,.63,112,'#454a60')
   box(x,13.14,0,.58,.08,112,'#717d93')
 }
 for(const z of [-47,-27,-7,11,31,50]){
   box(0,6.51,z,.72,13,.79,'#a5afba')
   box(0,1.01,z,.785,2,.85,'#687587')
   block(0,z,.82,.85)
 }
 for(const z of [-49,1.5,51])for(const x of [-23.5,-8,8,23.5])flag(x,z,0,'show',true)
 for(const x of [-45,-15,15,45]){
   local(x,0,1.5,half,()=>{
     for(const s of [-1,1])pole(5*s,10.37,0,.035,6.97,steel)
     box(0,6,0,10.9,2,.12,ink)
     for(const s of [-1,1])panel(0,6,.07*s,10.82,1.95,banner95(),s>0?0:pi)
   })
 }
}

export function createWorld(){
 const scene=new T.Scene(), b=builder(scene), kit=hardware(b)
 const {box,round,pole,point,local,panel,item}=b
 scene.background=new T.Color('#727d90')
 scene.fog=new T.FogExp2('#8e9bb2',.012)
 scene.add(new T.HemisphereLight(0xfff6ec,0x9bade3,1.72))
 const sun=new T.DirectionalLight(0xfff2db,2.35)
 sun.position.set(8,18,7);scene.add(sun)
 const fill=new T.DirectionalLight(0xc7deff,1)
 fill.position.set(-6,6,-10);scene.add(fill)
 const bulbs=[]
 const halo=(x,y,z,size)=>bulbs.push([point(x,y,z),size])
 function flag(x,z,angle,type,blue=false){
   const short=type==='n64-short',end=type==='n64-end',row=short||end||type==='n64'
   const top=row?5.84:7.645,w=short?1.16:row?1.64:1.84,h=short?2.27:end?2.7:row?3.42:3.5
   local(x,0,z,angle,()=>{
     for(const s of [-1,1]){
       pole((w/2-.12)*s,(top+14)/2,0,.022,14-top,steel)
       panel(0,top-h/2,.009*s,w,h,pennant(type,blue),s>0?0:pi)
     }
     box(0,top,0,w+.12,.058,.057,steel)
   })
 }
 function station(x,z,game,zone,distance=1.45,cut){
   const p=point(x,0,z),v=point(x,0,z+distance),n=v.clone().sub(p).normalize()
   const info={key:zone,title:game.report?.title||game.title,game,cut,
     pose:[v.x,v.z,Math.atan2(n.x,n.z),zone==='vb'?-.08:-.103]}
   b.stop(x,z,info,3.16)
   b.targets.at(-1).face={p:point(x,0,z-.12),n}
 }
 // Keep the paper illustrations and non-video sets batched. Each recorded
 // display needs its own map slot, shared by both levels of detail.
 const screens=[]
 function display(x,y,z,width,game,print,tubes=1){
   const report=game?.report?.local[0]
   if(!report&&!footage[game?.id])return {material:print}
   const p=point(x,y,z),n=point(x,y,z+1).sub(p).normalize()
   const material=tubePicture(print.clone(),'95',tubes)
   material.userData.poster=print.map
   const screen={id:report||game.id,p,n,width,material,visible:false}
   screens.push(screen)
   return screen
 }
 const face=tubeFace()
 // Keep the full curved screen within arm's reach. Distant CRTs use
 // every fourth vertex of the same tube, including its rounded corners.
 const farFace=face.clone(),indices=[]
 for(let y=0;y<32;y+=4)for(let x=0;x<40;x+=4){
   const i=y*41+x
   indices.push(i,i+164,i+4,i+164,i+168,i+4)
 }
 farFace.setIndex(indices)
 function crt(x,y,z,w,game,symbol=false,mat=picture(game,symbol)){
   const screen=display(x,y,z,w,game,mat)
   const black=game?.platform==='N64'&&game.format==='Playable'
   local(x,y,z,0,()=>{
     round(0,0,-.42,1.133,.88,.69,black?'#1b1c23':'#3c4250')
     round(0,0,-.125,1.228,.945,.212,black?'#111218':'#292c35')
     round(0,0,-.048,1.045,.81,.091,'#11131c')
     const glass=geo=>item(geo,0,0,0,1,.75,1,screen.material)
     b.lod(7.2,()=>glass(face),()=>glass(farFace))
     box(.39,-.425,-.015,.033,.012,.01,'!#87fb85')
     b.detail(9,()=>{
       for(const side of [-1,1])for(let j=0;j<9;j++)
         box(side*.559,-.21+j*.049,-.017,.043,.014,.009,'#101321')
       for(let i=0;i<4;i++)box(.237+i*.031,-.424,-.017,.022,.02,.014,'#777a80')
       box(0,-.423,-.019,.114,.02,.01,'#9a9c9f')
     })
   },w)
   return screen
 }
 const ctx={b,kit,station,crt,display,halo,flag,...plants(b)}
 hall(ctx)
 theater(b,halo)
 corners(ctx)
 meetingPoint(ctx,guidePlan())
 xband(ctx)
 nintendo(ctx)
 symbolic(ctx)
 publishers(ctx)
 const glow=radial('halo')
 glow.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
     vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
     mvPosition.xy+=position.xy*instanceMatrix[0].x;
     gl_Position=projectionMatrix*mvPosition;`)
 }
 for(const [p,size] of bulbs)panel(p.x,p.y,p.z,size,size,glow)
 return {scene,screens,updateBatches:b.bake(screens),obstacles:b.obstacles,targets:b.targets}
}
