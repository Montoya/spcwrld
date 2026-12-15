import {paint,white,ink,sign} from './art.js'

// Scans of PRINTED signs and catalogue listings. See scripts/graphics.json
// for page, rotation and crop. Never used to generate gameplay imagery.
const sheets=new Map()
const vectorSigns=new Set(['imagineer','capcom','banpresto','n64-word','konami-word','hudson-sign','gameboy','sfc','sfc-mark'])
export const signFile=key=>{
 const name=parts[key]?.[0]||key
 return 'signs/'+name+(vectorSigns.has(name)?'.svg':'.jpg')
}
// World prints and archive plates are deliberately separate. A source
// card must never use a reconstruction as evidence for the sign.
export const redraws=new Set([
 'tomy-header','seta-front','bottom-up','kemco-front','jss-front','video-system',
 'race-title','race-legend','human-prize','banpresto-jp','jaleco','coconuts','compile-word','race-medallion',
 'compile','sammy','enix','jwing','epoch','puyo','human-front','bandai',
 'koei','gamebank','ascii','jss','chalvo-word',
 'victor','athena','culture','acclaim','turok','kemco'
])
const crops={
 // The small back sign uses just the central word from the front.
 tomy:['tomy-header',.372,.271,.25,.387],
 'jaleco-word':['jaleco',0,0,1,.293]
}
export const redrawFor=key=>crops[key]?.[0]||(redraws.has(key)?key:null)
export const redrawFile=name=>'signs/redrawn/'+name+'.webp'
function sheet(file){
 if(!sheets.has(file)){
   const photo=new Image()
   photo.decoding='async'
   photo.fetchPriority='low'
   photo.src=(import.meta.env?.BASE_URL||'./')+file
   sheets.set(file,photo)
 }
 return sheets.get(file)
}
// Fractional insets on the extracted page detail.
const parts={
 'compile-word':['compile',.009,.749,.982,.248],
 'acclaim-word':['acclaim',0,0,1,.689],
 'turok-word':['turok',0,.086,1,.902],
 'imagineer-word':['imagineer',0,.738,1,.262],
 'banpresto-mask':['banpresto',.086,.421,.83,.571]
}

// Retain the proportions of the printed piece even on a long fascia.
export function printed(key,aspect,paper=white){
 const redraw=redrawFor(key)
 const [source,x,y,sw,sh]=crops[key]||(!redraw&&parts[key])||[key,0,0,1,1]
 const width=key==='tomy-header'?2000:key==='race-medallion'?1024:
   Math.round(Math.min(1344,Math.max(redraw?640:384,aspect*320)))
 const height=Math.round(width/aspect)
 const cacheKey='print:'+key+':'+aspect+':'+paper
 const mat=paint(cacheKey,width,height,c=>{
   c.fillStyle=paper
   c.fillRect(0,0,width,height)
 },true)
 if(mat.name||typeof Image==='undefined')return mat
 mat.name=cacheKey
 const prepare=mat.onBeforeRender
 mat.onBeforeRender=()=>{
 prepare()
 const photo=sheet(redraw?redrawFile(redraw):signFile(source))
 const draw=()=>{
   const ctx=mat.map.image.getContext('2d')
   const w=sw*photo.width,h=sh*photo.height
   const factor=Math.min(width/w,height/h)
   ctx.save()
   ctx.translate((width-factor*w)/2,(height-factor*h)/2)
   ctx.imageSmoothingQuality='high'
   if(redraw&&paper===white&&key!=='tomy-header')ctx.globalCompositeOperation='multiply'
   if(key==='jss'){
     ctx.beginPath()
     ctx.ellipse(factor*w/2,factor*h/2,factor*w*.472,factor*h*.468,0,0,Math.PI*2)
     ctx.clip()
   }
   ctx.drawImage(photo,x*photo.width,y*photo.height,w,h,0,0,factor*w,factor*h)
   ctx.restore()
   mat.map.needsUpdate=true
 }
 if(photo.complete&&photo.naturalWidth)draw()
 else photo.addEventListener('load',draw,{once:true})
 }
 return mat
}

// Printed branding on the casings. Use alpha cutouts so the molded
// plastics show through the counters of the letters, even at an angle.
export function transfer(name,inkColor='',crop=[0,0,1,1]){
 const key=['vector',name,inkColor,...crop].join(':')
 const [width,height]=name==='konami-word'?[2048,374]:name==='n64-word'?[1036,150]:
   name==='hudson-sign'?[1512,273]:[768,name==='sfc-mark'?544:192]
 const mat=paint(key,width,height,()=>{},true)
 mat.alphaTest=.245
 if(mat.name||typeof Image==='undefined')return mat
 mat.name=key
 const prepare=mat.onBeforeRender
 mat.onBeforeRender=()=>{
 prepare()
 const image=new Image()
 image.onload=()=>{
   const [x,y,w,h]=crop
   const source=mat.map.image
   const ctx=source.getContext('2d')
   ctx.imageSmoothingQuality='high'
   ctx.drawImage(image,x*image.width,y*image.height,w*image.width,h*image.height,0,0,width,height)
   if(inkColor){
     ctx.globalCompositeOperation='source-in'
     ctx.fillStyle=inkColor
     ctx.fillRect(0,0,width,height)
   }
   mat.map.needsUpdate=true
 }
 image.src=(import.meta.env.BASE_URL||'./')+'signs/'+name+'.svg'
 }
 return mat
}

export const wordmark=(ratio=5.6)=>printed('n64-word',ratio)
// Extracts of period advertising. Print dimensions and sign positions
// remain estimates unless the stand itself appears in a photograph.
// Stands with their own architecture use the same sources directly.
export const publisherMarks={
 1:'seta-front',2:'konami-word',3:'tomy',4:'imagineer-word',5:'victor',6:'banpresto-jp',
 7:'human-front',8:'jaleco',9:'acclaim',10:'koei',11:'capcom',12:'hudson-sign',13:'bottom-up',
 14:'gamebank',15:'sammy',16:'compile',17:'epoch',18:'coconuts',19:'bandai',
 20:'jss-front',21:'enix',22:'athena',23:'video-system',24:'ascii',25:'kemco-front',
 26:'jwing',27:'culture'
}
export function header(id,ratio){
 return printed(publisherMarks[id],ratio)
}
const titles={kart:'kart',baseball:'baseball',soccer:'perfect'}
export function railCard(key,title){
 if(titles[key])return printed(titles[key],1.72,key==='soccer'?'#111014':white)
 return sign(title,white,ink,2.6,true)
}
