import * as T from 'three'
import {printFrame,sequenceFor} from './paper.js'
import {still} from './art.js'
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
const cols=8, width=224,height=168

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
 group.loading=true
 image.decoding='async'
 image.onload=()=>{
   if(!group.loading)return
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
 image.onerror=()=>{group.failed=true;group.loading=false}
 image.src=import.meta.env.BASE_URL+'reels/'+group.key+'.jpg'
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
   if(!groups.has(key))groups.set(key,{key,members:[],limit:key==='stage'?48:26})
   groups.get(key).members.push(s)
 }
 const relative=new T.Vector3(),forward=new T.Vector3()
 let last=-Infinity,lastPaper=-Infinity
 return (camera,now)=>{
   if(now-last<33)return
   last=now
   camera.getWorldDirection(forward)
   if(now-lastPaper>=150){
     lastPaper=now
     for(const s of paper){
       if(s.visible===false)continue
       relative.subVectors(camera.position,s.p)
       if(relative.lengthSq()>24**2||relative.dot(s.n)<=0||relative.dot(forward)>s.width*.54)continue
       const frame=printFrame(s.id,now)
       showHeldFrame(s,frame)
     }
   }
   for(const group of groups.values()){
     if(group.failed)continue
     const seen=group.members.some(s=>{
       if(s.visible===false)return false
       relative.subVectors(camera.position,s.p)
       const range=relative.lengthSq()
       return range<group.limit**2&&relative.dot(s.n)>0&&relative.dot(forward)<s.width*.54
     })
     if(!seen){
       if(group.live&&now-group.seenAt>3500)restore(group)
       continue
     }
     group.seenAt=now
     if(!group.live){
        if(!group.loading)loadSheet(group)
        continue
     }
     const extra=printDuration(group.key)
     const count=reelSize(group.key)
     const fps=reels[group.key].fps
     const duration=1000*count/fps
     for(const screen of group.members){
       const {sheet,material,id,playing}=screen
       if(playing)continue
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
 }
}
