import {phaseFor, sampleAt, reelPlayer} from './reel-player.js'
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
 ids.forEach((id,i)=>ticks.set(id,phaseFor(i,reelSize(key),ids.length)))
}
export const frameAt=(id,ms)=>{
 const key=reelFor(id)
 return sampleAt(ticks.get(id),ms,reels[key].fps,reelSize(key))
}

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
function reelFrame({key,count,fps},screen,now){
 const extra=printDuration(key)
 if(!extra)return frameAt(screen.id,now)
 const duration=1000*count/fps,loop=duration+extra
 const elapsed=(now+loop*ticks.get(screen.id)/count)%loop
 const insert=heldFrame(key,elapsed-duration)
 if(insert){showHeldFrame(screen,insert);return}
 return Math.min(count-1,Math.floor(elapsed*fps/1000))
}
export function sequences(screens){
 const groups=new Map(),paper=[]
 for(const s of screens){
   const key=reelFor(s.id)
   if(!reels[key]){
     if(sequenceFor(s.id).length>1)paper.push(s)
     continue
   }
   if(!groups.has(key))groups.set(key,{
     key,members:[],count:reelSize(key),fps:reels[key].fps,limit:key==='stage'?48:26,
     url:import.meta.env.BASE_URL+'reels/'+(device.compact?'mobile/':'')+key+'.jpg'
   })
   groups.get(key).members.push(s)
 }
 const relative=new T.Vector3(),forward=new T.Vector3()
 let last=-Infinity,lastPaper=-Infinity
 const compact=device.compact
 const animate=reelPlayer([...groups.values()],compact,reelFrame)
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
   animate(now,buffering)
 }
}
