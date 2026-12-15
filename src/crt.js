import * as T from 'three'
import {device} from './quality.js'
import {crtTrim} from './sound.js'
import {clipBuffer} from './clip-buffer.js'
import {heldFrame,printDuration,showHeldFrame} from './motion.js'
import reels from './reels.json' with {type:'json'}
import {films,chapters,tvFilm} from './archive.js'

export const clips=[films[0],films[tvFilm]].map(f=>[f.stream,f.url,f.name])
export const demoPath=(chapter,compact=false)=>import.meta.env.BASE_URL+'demos/'+(compact?'mobile/':'')+chapter+'.mp4'

// Decode only the nearest visible tubes. Local excerpts are small enough to
// play without hitting either archive server when crossing a row of cabinets.
export function televisionBank(camera,screens,budget,audio){
 const {compact}=device
 const buffer=compact?clipBuffer():null
 const relative=new T.Vector3(),forward=new T.Vector3()
 const channels=Array.from({length:device.channels},()=>{
   const video=document.createElement('video')
   video.muted=true;video.loop=true;video.playsInline=true
   video.disablePictureInPicture=true;video.preload='none'
   video.hidden=true;video.className='crt-video'
   document.body.append(video)
   return {video,map:null,chapter:null,choice:null,waiting:false}
 })
 const playable=screens.filter(s=>s.chapter)
 let enabled=false
 function play(c){
   if(!c.video.paused||c.video.error||c.waiting||c.video.ended&&!c.video.loop)return
   const running=c.waiting=c.video.play()
   running.catch(()=>{}).finally(()=>{if(c.waiting===running)c.waiting=false})
 }
 function activate(){
   enabled=true
   for(const c of channels)if(c.choice&&!c.loading&&c.video.src)play(c)
 }
 function restore(t){
   if(!t?.playing)return
   const material=t.material
   material.map=t.sheet??material.userData.poster??null
   if(!material.map)material.color.set(0x111217)
   material.needsUpdate=true
   t.playing=false
 }
 function reset(c){
   const {video}=c
   video.muted=true
   video.pause()
   c.map?.dispose()
   c.map=null
   c.chapter=null
   c.waiting=c.loading=false
   c.holdStart=c.heardAt=null
   if(compact){
     buffer.cancel()
     if(video.hasAttribute('src')){
       video.removeAttribute('src')
       video.load()
     }
     if(c.objectURL)URL.revokeObjectURL(c.objectURL)
     c.objectURL=null
   }
 }
 function select(c,chapter){
   reset(c)
   const {video}=c
   c.chapter=chapter
   c.trim=crtTrim(chapter,compact)
   video.loop=!printDuration(chapter)
   video.title=chapters[chapter][0]
   if(!compact){
     video.src=demoPath(chapter)
     return
   }
   // Keep the original still or sampled reel on screen until this request
   // finishes. Ignore late responses when the visitor turns to a new title.
   const request=c.loading=buffer.read(demoPath(chapter,true))
   request.then(blob=>{
     if(request!==c.loading||!blob)return
     c.objectURL=URL.createObjectURL(blob)
     video.src=c.objectURL
   }).catch(()=>{
     if(request!==c.loading)return
     c.trim=crtTrim(chapter,false)
     video.src=demoPath(chapter)
   }).finally(()=>{
     if(request===c.loading)c.loading=false
   })
 }
 let candidate,changedAt
 function update(sound,paused,narration=true){
   const now=performance.now()
   const nearby=[]
   camera.getWorldDirection(forward)
   if(!paused&&enabled)for(const t of playable){
     if(t.visible===false)continue
     relative.subVectors(camera.position,t.p)
     t.dist=relative.length()
     if(t.dist>(t.chapter==='stage'?25:9.5)||relative.dot(t.n)<.1)continue
     const facing=-relative.dot(forward)/t.dist
     if(facing<.24)continue
     t.priority=t.dist+(1-facing)*7-(t.playing?.14:0)
     if(compact&&t.chapter===channels[0].chapter)t.priority-=.5
     nearby.push(t)
   }
   nearby.sort((a,b)=>a.priority-b.priority)
   const wanted=[]
   for(const t of nearby){
     if(wanted.length===budget.channels)break
     if(!wanted.some(o=>o.chapter===t.chapter))wanted.push(t)
   }
   if(compact){
     const next=wanted[0]?.chapter
     if(candidate!==next){candidate=next;changedAt=now}
     // Skim past a row without starting a download at every cabinet.
     if(next&&channels[0].chapter!==next&&now-changedAt<100)wanted.length=0
   }
   // Preserve playheads at station boundaries and avoid decoding the same
   // scene twice. Other monitors continue at their own sampled timecodes.
   const free=channels.slice()
   for(const t of wanted){
     const i=free.findIndex(c=>c.chapter===t.chapter)
     if(i>=0)free.splice(i,1)[0].next=t
   }
   for(const t of wanted){
     if(!channels.some(c=>c.next===t))free.shift().next=t
   }
   let nearest=null
   for(const c of channels){
     const {video}=c,t=c.next
     if(c.choice!==t)restore(c.choice)
     c.choice=t;c.next=null
     if(!t){
       if(!video.paused)video.pause()
       if(compact&&c.chapter&&(paused||now-c.lastSeen>750))reset(c)
       continue
     }
     c.lastSeen=now
     if(c.chapter!==t.chapter)select(c,t.chapter)
     if(c.loading)continue
     if(!video.loop&&video.ended){
       c.holdStart??=now
       const id=heldFrame(c.chapter,now-c.holdStart)
       if(id){
         showHeldFrame(t,id)
         t.playing=true
         if(!nearest||t.priority<nearest.choice.priority)nearest=c
         continue
       }
       video.currentTime=0
       c.holdStart=null
       t.playing=false
     }
     play(c)
     const running=!video.paused&&!video.error&&!video.seeking&&video.readyState>=3
     if(!running){restore(t);continue}
     if(!t.playing){
       if(!c.map){
         c.map=new T.VideoTexture(video)
         c.map.colorSpace=T.SRGBColorSpace
         // The decoder already has a frame. Three schedules its first upload
         // on the *next* callback, so upload this frame immediately as well.
         c.map.needsUpdate=true
       }
       t.material.map=c.map
       t.material.color.set(0xffffff)
       t.material.needsUpdate=true
       t.playing=true
       c.audibleAt=now+(compact?90:0)
     }
     if(!nearest||t.priority<nearest.choice.priority)nearest=c
   }
   let proximity=0
   for(const c of channels){
     const v=c.video
     let gain=0
     if(sound&&c===nearest&&now>=c.audibleAt&&!v.ended){
       const clip=reels[c.chapter]
       if(!clip.silent&&(narration||!clip.narrated)){
         // Join an already-running picture gently when turning towards a
         // monitor. Keep other soundtracks muted, even at a row boundary.
         c.heardAt??=now
         const ramp=Math.min(1,(now-c.heardAt)/120)
         const volume=Math.max(0,Math.min(1,(7-c.choice.dist)/5.5))
         // The crowd should recede equally beside a quiet source and a
         // loud one, regardless of the volume trim for that recording.
         proximity=volume*volume*ramp
         gain=proximity*c.trim
       }else c.heardAt=null
     }else c.heardAt=null
     audio.television(v,gain)
   }
   return proximity
 }
 return {activate,update,buffering:()=>!!(compact&&channels[0].loading)}
}
