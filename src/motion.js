import * as T from 'three'
import {printFrame,sequenceFor} from './paper.js'
import {still,requestStill} from './art.js'
import {device} from './quality.js'
import reels from './reels.json' with {type:'json'}
import {allStills,reelFor} from './displays.js'

export const reelSize=key=>reels[key]?.runs.reduce((n,[,count])=>n+count,0)??0
export const ticks=new Map()
// Allocate the screens evenly around each loop, including the publisher copies.
// A shared clock preserves their phase differences even if a display scrolls offscreen.
for(const key of Object.keys(reels)){
 const ids=allStills.filter(id=>reelFor(id)===key)
 ids.forEach((id,i)=>ticks.set(id,Math.floor(i*reelSize(key)/ids.length)))
}
export const frameAt=(id,ms)=>{
 const key=reelFor(id)
 return (ticks.get(id)+Math.floor(ms*reels[key].fps/1000))%reelSize(key)
}

// One image on the GPU per nearby title. Each CRT has a separate UV transform
// on the same texture source. Half-texel insets keep neighboring frames out.
const cols=8,width=device.compact?96:224,height=width*3/4

// The shortest promo excerpts alternate with contemporary press images.
// Durations here describe the museum presentation, not the 1996 edit.
const hold=2450
export const printDuration=key=>(reels[key]?.stills?.length||0)*hold
export const heldFrame=(key,elapsed)=>reels[key]?.stills?.[Math.floor(elapsed/hold)]
export function showHeldFrame(screen,id){
  const picture=still(id).userData.poster
  if(!picture||screen.material.map===picture)return
  if(!screen.material.map)screen.material.needsUpdate=true
  screen.material.color.set(0xffffff)
  screen.material.map=picture
}
function loadSheet(group){
 const image=new Image()
 group.loading=image
 image.decoding='async'
 image.fetchPriority='low'
 image.onload=()=>{
   if(group.loading!==image)return
   const rows=Math.ceil(reelSize(group.key)/cols)
   if(image.width!==cols*width||image.height!==rows*height){group.failed=true;group.loading=false;return}
   const base=new T.Texture(image)
   base.colorSpace=T.SRGBColorSpace
   base.generateMipmaps=false
   base.minFilter=T.LinearFilter
   base.repeat.set((width-1)/image.width,(height-1)/image.height)
   group.members.forEach((s,i)=>{
      const tex=i===0?base:base.clone()
      tex.needsUpdate=true
      s.sheet=tex
   })
   group.live=true;group.loading=false
 }
 image.onerror=()=>{if(group.loading===image){group.failed=true;group.loading=false}}
 image.src=import.meta.env.BASE_URL+'reels/'+(device.compact?'mobile/':'')+group.key+'.jpg'
}
function restore(group){
 for(const s of group.members){
   if(s.sheet){
     if(s.material.map===s.sheet){
        s.material.map=s.material.userData.poster??null
        if(!s.material.map)s.material.color.set(0x111217)
        s.material.needsUpdate=true
     }
     s.sheet.dispose()
     s.sheet=null
   }
 }
 if(group.loading)group.loading.removeAttribute('src')
 group.live=false;group.loading=false
}
export function sequences(screens){
 const groups=new Map(),paper=[]
 for(const s of screens){
   const key=reelFor(s.id)
   if(!reels[key]){
     if(sequenceFor(s.id).length>1)paper.push(s)
     continue
   }
   if(!groups.has(key))groups.set(key,{key,members:[],limit:(key==='stage'?48:26)*(device.compact?.58:1)})
   groups.get(key).members.push(s)
 }
 const relative=new T.Vector3(),forward=new T.Vector3()
 let last=-Infinity,lastPaper=-Infinity
 const ranked=[]
 const compact=device.compact
 return (camera,now,buffering=false)=>{
   if(now-last<33)return
   last=now
   camera.getWorldDirection(forward)
   // Don't enqueue every picture in the exhibition behind a slow first
   // visit. The mesh visibility test also accounts for intervening walls.
   for(const s of screens){
     s.rangeSquared=Infinity
     if(s.visible===false)continue
     relative.subVectors(camera.position,s.p)
     if(relative.dot(s.n)<=0||relative.dot(forward)>s.width*.54)continue
     const range=relative.lengthSq()
     s.rangeSquared=range
     if(range<Math.max(compact?34:60,42*s.width)**2&&!s.sheet&&!s.playing)
       requestStill(s.material,s.id)
   }
   if(now-lastPaper>=150){
     lastPaper=now
     for(const s of paper){
       if(s.rangeSquared>24**2)continue
       showHeldFrame(s,printFrame(s.id,now))
     }
   }
   // Favor the nearest sampled sets. Do not start a new batch of downloads
   // when the live video needs the connection. Existing loops keep moving.
   ranked.length=0
   let loading=0
   for(const group of groups.values()){
     if(group.failed)continue
     if(group.loading)loading++
     let closest=Infinity
     for(const s of group.members)if(!s.playing)closest=Math.min(closest,s.rangeSquared)
     if(closest<group.limit**2){
       group.priority=closest*(group.live||group.loading?.8:1)
       ranked.push(group)
     }
   }
   ranked.sort((a,b)=>a.priority-b.priority)
   if(compact&&ranked.length>3)ranked.length=3
   for(const group of ranked){
     group.seenAt=now
     if(!group.live){
        if(!group.loading&&loading<(compact?1:3)&&!(compact&&buffering)){
          loadSheet(group)
          loading++
        }
        continue
     }
     const extra=printDuration(group.key)
     const count=reelSize(group.key)
     const fps=reels[group.key].fps
     const duration=1000*count/fps
     for(const screen of group.members){
       const {sheet,material,id,playing}=screen
       if(playing||!Number.isFinite(screen.rangeSquared))continue
       let f
       if(extra){
         const loop=duration+extra
         const elapsed=(now+loop*ticks.get(id)/count)%loop
         const insert=heldFrame(group.key,elapsed-duration)
         if(insert){showHeldFrame(screen,insert);continue}
         f=Math.min(count-1,Math.floor(elapsed*fps/1000))
       }else f=frameAt(id,now)
       sheet.offset.set(((f%cols)*width+.5)/sheet.image.width,
          1-((Math.floor(f/cols)+1)*height-.5)/sheet.image.height)
       if(material.map!==sheet){
         material.map=sheet;material.color.set(0xffffff);material.needsUpdate=true
       }
     }
   }
   for(const group of groups.values()){
     if((group.live||group.loading)&&now-group.seenAt>(compact?1600:3500))restore(group)
   }
 }
}
