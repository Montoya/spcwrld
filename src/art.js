import {signText} from './sign-text.js'
import * as T from 'three'
import {pathFor} from './displays.js'
import {device} from './quality.js'
export const ink='#122665', white='#fffcee', red='#ee3035', yellow='#ffca16', blue='#1252ce', green='#13ab6d'
export const colors=[red,yellow,green,blue]
const cache=new Map()
export function paint(id,w,h,draw,defer=false){
 if(cache.has(id))return cache.get(id)
 const cn=document.createElement('canvas')
 const scale=device.compact&&Math.max(w,h)>360&&!id.startsWith('show-')?.6:1
 cn.width=cn.height=1
 function initialize(){
   cn.width=Math.round(w*scale);cn.height=Math.round(h*scale)
   const ctx=cn.getContext('2d')
   ctx.scale(cn.width/w,cn.height/h)
   draw(ctx,w,h)
 }
 const map=new T.CanvasTexture(cn)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=device.compact?2:8
 const mat=new T.MeshBasicMaterial({map})
 if(defer){
   mat.onBeforeRender=()=>{
     delete mat.onBeforeRender
     initialize()
     map.needsUpdate=true
   }
 }else initialize()
 cache.set(id,mat)
 return mat
}
function rect(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
function poly(c,color,...a){
 c.fillStyle=color;c.beginPath()
 for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1])
 c.fill()
}
function label(c,str,x,y,size,col,max,style='900'){
 c.fillStyle=col;c.font=style+' '+size+'px Barlow, "Hiragino Kaku Gothic ProN",sans-serif'
 c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y,max)
}
function checks(c,x,y,w,h,n=6){
 rect(c,white,x,y,w,h)
 for(let i=0;i<n;i++)for(let j=0;j<Math.ceil(w*n/h);j++)
 if((i+j)%2===0)rect(c,'#14162c',x+j*h/n,y+i*h/n,h/n+.3,h/n+.3)
}
export const check=()=>paint('check',256,128,(c,w,h)=>checks(c,0,0,w,h,4))
export function sign(str,bg=white,fg=ink,aspect=5,italic=false){
 const h=aspect<2?512:144,w=Math.round(h*aspect)
 return paint([str,bg,fg,w,italic].join(':'),w,h,c=>{
 rect(c,bg,0,0,w,h)
 label(c,str,w/2,h*.48,h*.85,fg,w*.91,italic?'italic 900':'900')
 },true)
}
// Repaint only visitor-facing labels. Archival artwork and bilingual signs
// stay fixed. Deferred canvases read the current language on first render.
const liveSigns=new Set()
let locale='en',translate=text=>text
export function translateSigns(language,t){
 locale=language
 translate=t
 for(const redraw of liveSigns)redraw()
}
function liveSign(kind,key,bg,fg,aspect,italic,prefix='',suffix=''){
 const id=JSON.stringify([kind,key,bg,fg,aspect,italic,prefix,suffix])
 const mat=paint(id,Math.round(144*aspect),144,(c,w,h)=>{
   const draw=()=>{
     rect(c,bg,0,0,w,h)
     const text=signText(kind,key,locale,translate)
     c.direction='ltr'
     label(c,prefix+'\u2068'+text+'\u2069'+suffix,w/2,h*.48,h*.85,fg,w*.91,italic?'italic 900':'900')
   }
   draw()
   liveSigns.add(()=>{draw();mat.map.needsUpdate=true})
 },true)
 return mat
}
export const titleCard=(title,bg=white,fg='#23242d',aspect=7.6,italic=false)=>
 liveSign('title',title,bg,fg,aspect,italic)
export const directionSign=(key,prefix='',suffix='')=>
 liveSign('direction',key,ink,white,9,false,prefix,suffix)
// Text transcribed from the five Game Boy listings in the foldout, p. 23.
// The information cards on the back wall are visible at 12:33 in the TV report.
const portableLabels={
 'Kirby no Kirakira Kids':['カービィのきらきらきっず','任天堂'],
 'Donkey Kong Land':['ドンキーコングランド','任天堂'],
 'Game Boy Gallery':['ゲームボーイギャラリー','任天堂'],
 'Bomberman GB 3':['ボンバーマンGB3','ハドソン'],
 'GeGeGe no Kitarō':['ゲゲゲの鬼太郎 妖怪創造主現る！','バンダイ']
}
export function portableCard(title){
 const [jp,issuer]=portableLabels[title]
 return paint('gb-card:'+title,560,350,(c,w,h)=>{
   rect(c,'#f3f0ea',0,0,w,h)
   label(c,jp,w/2,88,43,'#a72c21',w-48)
   label(c,title,w/2,153,36,'#292839',w-60,'700')
   rect(c,'#b7b4b5',58,208,w-116,2)
   label(c,issuer,w/2,266,31,'#222333',w-88)
 })
}
// ZZT32's transcription of the cover lettering. The NOA archive shows
// it stacked on tall flags (photo 7) and in one line at the stage (9).
const eventImages = new Map()
export function banner(layout='rig'){
 const [w,h]=layout==='vertical'?[576,1080]:layout==='stage'?[2016,180]:[1776,444]
 const mat=paint('show-'+layout,w,h,c=>{
   if(layout==='stage'){
     poly(c,white,0,h/2,91,0,w-91,0,w,h/2,w-91,h,91,h)
   }else{
     rect(c,white,0,0,w,h)
     if(layout==='vertical'){
       rect(c,ink,54,0,w-108,268)
       rect(c,ink,54,h-246,w-108,246)
       label(c,'任天堂',w/2,128,53,white,330)
     }
   }
 })
 if(layout==='stage')mat.alphaTest=.45
 if(mat.name||typeof Image==='undefined')return mat
 mat.name='event-'+layout
 const key=layout==='rig'?'spaceworld96':'lettering'
 if(!eventImages.has(key)){
   const image=new Image()
   image.src=(import.meta.env.BASE_URL||'./')+'signs/'+key+'.svg'
   eventImages.set(key,image)
 }
 const image=eventImages.get(key)
 const draw=()=>{
   const c=mat.map.image.getContext('2d')
   c.imageSmoothingQuality='high'
   if(layout==='rig')c.drawImage(image,57,27,w-114,390)
   else{
     const drawPart=([x,y,a,b],left,top,width)=>c.drawImage(image,x*6,y*6,a*6,b*6,left,top,width,width*b/a)
     const nintendo=[0,0,239,36],kana=[0,40,248,60],year=[57,105,133,74]
     if(layout==='vertical'){
       drawPart(nintendo,35,329,506)
       drawPart(kana,29,418,518)
       drawPart(year,81,563,414)
     }else{
       drawPart(nintendo,173,29,846)
       drawPart(kana,1026,42,600)
       drawPart(year,1633,34,198)
     }
   }
   mat.map.needsUpdate=true
 }
 if(image.complete&&image.naturalWidth)draw()
 else image.addEventListener('load',draw,{once:true})
 return mat
}
// The blue wedge, gold text and white wings follow the NOA 64DD photograph.
export function driveBackdrop(){
 return paint('drive-wall',1536,768,(c,w,h)=>{
 rect(c,'#eeeae1',0,0,w,h)
 poly(c,'#173985',176,0,w-176,0,w/2+86,h,w/2-86,h)
 label(c,'進化する',w/2-190,101,58,'#ffe68e',222)
 label(c,'体験コーナー',w/2,166,47,'#ffe68e',512)
 })
}
export function carpet(col){
 const size=device.compact?256:512
 const m=paint('floor'+col,size,size,(c,w,h)=>{
 rect(c,col,0,0,w,h)
 const data=c.getImageData(0,0,w,h)
 for(let i=0;i<data.data.length;i+=4){
 const v=(Math.random()-.5)*52+Math.cos(i/121)*2
 for(let j=0;j<3;j++)data.data[i+j]+=v
 }
 c.putImageData(data,0,0)
 for(let i=0;i<w;i+=4)rect(c,'#10214510',i,0,1,h)
 rect(c,'#09132923',0,0,2,h);rect(c,'#09132920',0,0,w,2)
 })
 m.map.wrapS=m.map.wrapT=T.RepeatWrapping
 return m
}
export function radial(kind){
 const m=paint(kind,128,128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64)
 const col=kind==='shadow'?'6,10,28':'255,221,166'
 const stops=kind==='shadow'?[.72,.55,.19,0]:[.95,.3,.09,0]
 stops.forEach((v,i)=>g.addColorStop([0,.22,.58,1][i],'rgba('+col+','+v+')'))
 rect(c,g,0,0,128,128)
 })
 m.transparent=true;m.depthWrite=false
 if(kind==='halo')m.blending=T.AdditiveBlending
 return m
}
// Documentary images only. Keep the screen dark if a local image fails.
export function still(id,url,defer=false){
 const key='document:'+id
 if(!cache.has(key))cache.set(key,new T.MeshBasicMaterial({color:0x111217}))
 const m=cache.get(key)
 if(!defer)requestStill(m,id,url)
 return m
}
export function requestStill(m,id,url){
 if(m.userData.requested||typeof Image==='undefined')return
 m.userData.requested=true
 const img=new Image()
 img.decoding='async'
 img.fetchPriority='low'
 img.onload=()=>{
 const t=new T.Texture(img)
 t.colorSpace=T.SRGBColorSpace
 t.anisotropy=device.compact?1:4;t.needsUpdate=true
 m.userData.poster=t
 if(m.map)return
 m.map=t;m.color.set(0xffffff);m.needsUpdate=true
 }
 img.src=url||pathFor(id)
}
// Structural signs observed in the Japanese broadcast. None of these
// painted panels is used for a CRT picture.
export function timeTrial(){
 return paint('time-trial',1250,1060,(c,w,h)=>{
 rect(c,'#d9d3cb',0,0,w,h)
 poly(c,'#c93024',160,0,1100,0,836,h,372,h)
 poly(c,yellow,293,0,967,0,908,165,340,165)
 label(c,'レブ・リミット',624,97,99,'#231919',540,'italic 900')
 for(let i=0;i<3;i++){
 const a=154-i*29,y=727+i*116
 poly(c,yellow,620-a,y,620+a,y,620,y+79-i*11)
 }
 c.save()
 c.translate(1087,274);c.rotate(-.342)
 for(const [t,y] of [['TIME',0],['TRIAL!!',76]]){
 label(c,t,4,y+5,90,ink,267,'italic 900')
 label(c,t,0,y,90,'#fff8ae',267,'italic 900')
 }
 c.restore()
 })
}
export function rankings(){
 return paint('timelist',384,510,(c,w,h)=>{
 rect(c,white,0,0,w,h)
 label(c,'TIME TRIAL',192,38,42,green,358,'italic 900')
 rect(c,ink,13,71,w-26,3)
 label(c,'11:00    /    13:00',192,113,47,ink,346)
 for(let i=0;i<10;i++){
 label(c,String(i+1),38,175+i*32,21,ink,44,'700')
 rect(c,'#9c9788',18,190+i*32,w-36,2)
 }
 for(const a of [62,260])rect(c,'#9c9788',a,158,2,322)
 })
}
export function fin(i){
 const mat=paint('fin'+i,256,192,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,0,h)
 g.addColorStop(0,['#cb1537','#ff9f12','#299635','#2933ba'][i])
 g.addColorStop(.63,['#ee2145','#ffbf0b','#47bb49','#404ad5'][i])
 g.addColorStop(1,['#f54142','#ffda4b','#72c665','#475ce8'][i])
 c.fillStyle=g;c.fillRect(0,0,w,h)
 for(const x of [68,189]){
 const r=c.createRadialGradient(x,127,0,x,127,68)
 r.addColorStop(0,'rgba(255,245,180,.76)')
 r.addColorStop(.35,'rgba(255,230,126,.36)')
 r.addColorStop(1,'rgba(255,240,157,0)')
 c.fillStyle=r;c.fillRect(0,0,w,h)
 }
 for(let a=0;a<w;a+=3)rect(c,'#00052b0f',a,0,1,h)
 })
 mat.side=T.DoubleSide
 return mat
}
