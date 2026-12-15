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
 'race-title','race-legend','human-prize','banpresto-jp'
])
const crops={
 // The small back sign uses just the central word from the front.
 tomy:['tomy-header',.372,.271,.25,.387]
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
 'jaleco-word':['jaleco',.36,.228,.633,.532],
 'jaleco-emblem':['jaleco',.018,.019,.334,.939],
 'compile-word':['compile',.009,.749,.982,.248],
 'acclaim-word':['acclaim',0,0,1,.689],
 'turok-word':['turok',0,.086,1,.902],
 'imagineer-word':['imagineer',0,.738,1,.262],
 'banpresto-mask':['banpresto',.086,.421,.83,.571]
}

function mountTurok(c,photo,w,h){
 // The full 1996 ad is printed on black. Mat the lettering onto the white
 // suspended sign, leaving the small line above the title off the cube.
 c.save()
 c.scale(w/344,h/141)
 c.beginPath()
 const trim=[[3,53],[43,14],[129,14],[120,23],[133,17],[174,21],[206,17],
 [206,23],[222,15],[242,10],[265,17],[282,29],[313,19],[341,0],[341,54],
 [335,61],[341,63],[341,137],[307,111],[279,113],[273,101],[253,114],
 [227,116],[208,106],[207,120],[178,106],[173,104],[170,106],[85,106],[83,114],[44,137],[44,53]]
 for(const [x,y] of trim)c.lineTo(x,y)
 c.closePath()
 c.clip()
 c.drawImage(photo,0,0,344,141)
 c.restore()
 // The printed subtitle is white reversed out of black stock.
 c.save()
 c.filter='invert(1)'
 c.drawImage(photo,photo.width*82/344,photo.height*120/141,photo.width*227/344,photo.height*16/141,
  w*82/344,h*120/141,w*227/344,h*16/141)
 c.restore()
}

// Retain the proportions of the printed piece even on a long fascia.
export function printed(key,aspect,paper=white){
 const redraw=redrawFor(key)
 const [source,x,y,sw,sh]=crops[key]||(!redraw&&parts[key])||[key,0,0,1,1]
 const width=key==='tomy-header'?2000:Math.round(Math.min(1344,Math.max(384,aspect*320)))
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
   if(key==='jaleco-word')ctx.filter='grayscale(100%) contrast(225%)'
   // The thin, screened ink on these two scans disappears at aisle
   // distance. Reprint the same pixels on the board, preserving the
   // paper tone and the original letter shapes. Gallery scans stay raw.
   const overprint=key==='coconuts'||key==='compile-word'
   if(overprint){
     ctx.globalCompositeOperation='multiply'
     if(key==='compile-word')ctx.filter='contrast(118%)'
   }
   if(key==='culture'||key==='jaleco-emblem'){
     ctx.beginPath()
     ctx.ellipse(factor*w/2,factor*h/2,factor*w*.491,factor*h*.487,0,0,Math.PI*2)
     ctx.clip()
   }
   if(key==='turok')mountTurok(ctx,photo,factor*w,factor*h)
   else{
     const passes=overprint?2:1
     for(let i=0;i<passes;i++)ctx.drawImage(photo,x*photo.width,y*photo.height,w,h,0,0,factor*w,factor*h)
   }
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
 14:'gamebank',15:'sammy',16:'compile-word',17:'epoch',18:'coconuts',19:'bandai',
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
