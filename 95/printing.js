import {paint,sign,white,ink} from '../src/art.js'
import {redrawFile} from '../src/graphics.js'
import {tubePicture} from '../src/tube.js'

export const archive=name=>new URL(`./archive/${name}.jpg`,import.meta.url).href
const subjects=['dragon-quest-6','magical-adventure-3','goemon','mario-rpg','bahamut-lagoon',
  'gun-hazard','shiren','phantasia','famista-5','kirby-super-star','fire-emblem','tengai-zero',
  'momotetsu','kirby-block-ball','pocket-monsters','bound-high','wario-land']
const images=new Map()
function use(file,fn){
 if(typeof Image==='undefined') return
 let im=images.get(file)
 if(!im){
   im=new Image()
   im.decoding='async'
   images.set(file,im)
   im.src=file
 }
 if(im.complete&&im.naturalWidth)fn(im)
 else im.addEventListener('load',()=>fn(im),{once:true})
}

function text(c,label,x,y,size,color,width,weight='900'){
 c.fillStyle=color
 c.font=weight+' '+size+'px Barlow, "Hiragino Kaku Gothic ProN", sans-serif'
 c.textAlign='center'
 c.textBaseline='middle'
 c.fillText(label,x,y,width)
}

// Coloured dots in the original guide give the booth number. Each plate
// here is just the illustration from one entry, in the same reading order.
export function figure(game,symbolic=false){
 if(game.report)return [game.report.cover]
 if(game.page){
   const n=symbolic?150+subjects.indexOf(game.id):(game.page-20)*12+game.index
   return ['listings',n%12*144,Math.floor(n/12)*108,144,108]
 }
 return press[game.id]
}
const press={
 'mario-64':['mario'],'mario-64-title':['mario-64-title'],
 'mountain':['mountain'],'fortress':['fortress'],'water':['water'],'checker':['checker'],
 'star-fox-64':['fox'],'creator':['creator'],'snow':['snow'],
 'buggy-boogie':['buggy'],'zelda-64':['zelda'],'blast-dozer':['dozer'],
 'kirby-64':['kirby'],
 'mario-kart-64':['kart'],
 'wave-race':['wave'],
 'pilotwings-64':['pilot'],
 'shadows':['hoth'],
 'body-harvest':['harvest'],
 'goldeneye':['bond'],
}
export function illustration(c,game,symbolic=false,after=()=>{}){
 const fig=figure(game,symbolic)
 if(!fig)return
 const [name,...box]=fig
 use(archive(name),im=>{
   c.drawImage(im,...box,0,0,c.canvas.width,c.canvas.height)
   after()
 })
}
export function picture(game,symbolic=false){
 const id='95-crt:'+game.id+':'+symbolic
 const mat=paint(id,320,240,(c,w,h)=>{
   const dark=game.platform==='VB'?'#290000':'#071b46'
   c.fillStyle=dark;c.fillRect(0,0,w,h)
   for(let y=0;y<240;y+=4){
     c.fillStyle='rgba(69,110,193,.12)'
     c.fillRect(0,y,w,1)
   }
   text(c,game.platform==='BS'?'サテラビュー':'NINTENDO⁶⁴',160,51,20,'#97beff',256)
   text(c,game.jp,160,109,34,white,296)
   text(c,game.title.toUpperCase(),160,158,19,'#ffd25c',292)
   text(c,game.platform==='BS'?'11.25    18:00':'1995   •   幕張メッセ',160,202,15,white,240)
 })
 if(!mat.name){
   mat.name=id
   illustration(mat.map.image.getContext('2d'),game,symbolic,()=>{mat.map.needsUpdate=true})
   tubePicture(mat,'95')
 }
 return mat
}

const flagColor={sfc:'#294db1',vb:'#aa131b',gb:'#333e87',bs:'#1269bb'}
const words={sfc:'SUPER FAMICOM',vb:'VIRTUAL BOY',gb:'GAME BOY',bs:'サテラビュー'}
function folds(c,w,h){
 const g=c.createLinearGradient(0,0,w,0)
 for(let i=0;i<=10;i++)g.addColorStop(i/10,i%2?'#182e5319':'#ffffff0d')
 c.fillStyle=g;c.fillRect(0,0,w,h)
}
// These marks follow the edge of the print on the coloured cabinets.
// The shared Bandai art already has the narrow white border around the red.
export function publisherDecal(name){
 const bandai=name==='bandai'
 const key='95-'+name
 const mat=paint(key,bandai?665:728,bandai?656:272,()=>{})
 mat.alphaTest=.4
 if(!mat.name){
   mat.name=key
   const file=bandai?(import.meta.env?.BASE_URL||'./')+redrawFile(name):new URL('./takara.svg',import.meta.url).href
   use(file,image=>{
     const c=mat.map.image.getContext('2d')
     const {width,height}=mat.map.image
     c.resetTransform() // width and height already include the compact texture scale
     if(bandai){
       c.beginPath()
       c.roundRect(0,0,width,height,height*.105)
       c.clip()
     }
     c.drawImage(image,0,0,width,height)
     mat.map.needsUpdate=true
   })
 }
 return mat
}
export function n64Logo(cloth=false,pointed=false){
 const key=pointed?'95-end':cloth?'95-n64-flag':'95-n64-wall'
 const w=cloth?640:1024,h=pointed?1056:cloth?1220:877
 const mat=paint(key,w,h,c=>{
   if(!cloth)return
   if(pointed){
     c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w,823);c.lineTo(w/2,h);c.lineTo(0,823);c.closePath()
     c.clip()
   }
   c.fillStyle='#fafafa';c.fillRect(0,0,w,h)
 })
 mat.alphaTest=cloth?.4:.245
 if(!mat.name){
   mat.name=key
   use(new URL('./n64-pennant.png',import.meta.url).href,image=>{
     const c=mat.map.image.getContext('2d')
     c.imageSmoothingQuality='high'
     if(cloth){
       c.drawImage(image,100,pointed?304:400,440,440*image.naturalHeight/image.naturalWidth)
       folds(c,w,h)
     }else c.drawImage(image,0,0,w,h)
     mat.map.needsUpdate=true
   })
 }
 return mat
}
export function pennant(type,blue){
 if(type==='n64'||type==='n64-end')return n64Logo(true,type==='n64-end')
 // The aisle signs have a white rectangular foot below a blue point.
 // Game Catalogue II, 2:51 and Game Zero, 0:08.
 if(type==='show')return paint('95-show-flag',480,840,(c,w,h)=>{
   c.fillStyle='#fafafa';c.fillRect(0,0,w,h)
   c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w,518);c.lineTo(240,606);c.lineTo(0,518);c.closePath()
   c.fillStyle='#234698';c.fill()
   text(c,'ファミコン',240,128,58,white,382)
   text(c,'スペースワールド',240,221,72,white,437)
   text(c,'’95',240,383,196,white,364)
   c.fillStyle='#cf3038';c.fillRect(65,690,350,7)
   text(c,'第7回初心会ソフト展示会',240,741,34,'#222345',432)
   folds(c,w,h)
 })
 const key='95-flag:'+type+blue
 const mat=paint(key,320,610,(c,w,h)=>{
   const color=flagColor[type]||'#324d9a', edge=blue||type==='n64-short'?508:h
   c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w,edge);c.lineTo(160,h);c.lineTo(0,edge);c.closePath()
   c.clip();c.fillStyle=blue?color:'#fafafa';c.fillRect(0,0,w,h)
   if(type==='n64-short'){
     c.save();c.translate(158,228);c.rotate(-.49)
     for(const [j,line] of ['ファミコン','スペース','ワールド’95'].entries()){
       text(c,line,0,(j-1)*79,49,blue?white:'#344783',286)
     }
     c.restore()
     c.fillStyle=blue?white:'#344783';c.fillRect(37,469,246,4)
   }else if(blue){
     for(let j=0;j<3;j++){
       c.beginPath();c.moveTo(0,46+j*69);c.lineTo(320,-133+j*69)
       c.lineWidth=31;c.strokeStyle='#e7ebf9';c.stroke()
     }
     text(c,words[type],160,278,37,white,290)
   }else{
     text(c,words[type],160,268,38,color,283)
     if(type==='sfc')for(const [i,col] of ['#2877c1','#269457','#dc272e','#f1bd35'].entries()){
       c.fillStyle=col;c.beginPath();c.ellipse(132+i%2*56,184+Math.floor(i/2)*42,26,18,-.25,0,Math.PI*2);c.fill()
     }
     if(type==='vb'){
       c.fillStyle='#130e13';c.fillRect(37,146,246,80)
       text(c,'VIRTUAL BOY',160,186,40,'#f61c25',231)
     }
     if(type==='bs')text(c,'BS',160,150,129,color,223,'italic 900')
   }
   folds(c,w,h)
 })
 mat.alphaTest=.4
 return mat
}
export function caption(game,ratio=4.8){
 return paint('95-label:'+game.id+ratio,576,120,c=>{
   c.fillStyle=white;c.fillRect(0,0,576,120)
   text(c,game.jp,288,42,42,'#171b32',554)
   text(c,game.title,288,88,27,ink,550,'700')
 },true)
}
export function banner95(){
 return paint('95-entrance',1440,260,(c,w,h)=>{
   c.fillStyle='#202d79';c.fillRect(0,0,w,h)
   text(c,'第 7 回  初 心 会 ソ フ ト 展 示 会',720,55,44,white,850)
   text(c,'ファミコン スペースワールド’95',720,165,102,'#ffe053',1350)
 })
}
export function numberPlate(p){
 return paint('95-no'+p.id,148,148,c=>{
   c.fillStyle='#f9faf0';c.fillRect(0,0,148,148)
   c.fillStyle='#d7223a';c.beginPath();c.arc(74,74,63,0,2*Math.PI);c.fill()
   text(c,p.id,74,69,81,white,107)
 },true)
}

// Reduced headline details from contemporary guide advertisements. The
// placements are interpretive, distinct from the guide's listing images.
export const ads={
 'harvest-moon':['harvest-title',406,164,12],
 'parodius':['parodius',479,283,11],
 'tengai-zero':['hudson',950,420,17],
 'tokimeki':['tokimeki',791,763,35],
 'koryu':['koryu',478,201,18],
 'gokinjo':['gokinjo',270,164,33],
 'yamasa':['sammy',279,211,32]
}
export function adPrint(id){
 const [file,width,height]=ads[id]
 const mat=paint('95-print-'+file,width,height,c=>{
   c.fillStyle=white
   c.fillRect(0,0,width,height)
 })
 if(!mat.name){
   mat.name=file
   use(archive(file),image=>{
     mat.map.image.getContext('2d').drawImage(image,0,0,width,height)
     mat.map.needsUpdate=true
   })
 }
 return mat
}

// Place the two leaves at their documented orientation (north below).
export function guidePlan(){
 const mat=paint('show-95-guide-plan',659,635,c=>{
   c.fillStyle=white
   c.fillRect(0,0,659,635)
 })
 if(!mat.name){
   mat.name='plan'
   for(const [leaf,x,width] of [[2,0,406],[1,406,253]]){
     use(archive('plan-'+leaf),im=>{
       const c=mat.map.image.getContext('2d')
       c.drawImage(im,x,0,width,635)
       mat.map.needsUpdate=true
     })
   }
 }
 return mat
}
