import * as T from 'three'
import {heldFrame,printDuration,showHeldFrame} from './motion.js'
import reels from './reels.json' with {type:'json'}
import {films,chapters,tvFilm} from './archive.js'

export const clips=[films[0],films[tvFilm]].map(f=>[f.stream,f.url,f.name])
export const demoPath=chapter=>import.meta.env.BASE_URL+'demos/'+chapter+'.mp4'

// Decode only the nearest visible tubes. Local excerpts are small enough to
// play without hitting either archive server when crossing a row of cabinets.
export function televisionBank(camera,screens,touch,audio){
 const relative=new T.Vector3(),forward=new T.Vector3()
 const channels=Array.from({length:touch?2:3},()=>{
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
   c.waiting=true
   c.video.play().catch(()=>{}).finally(()=>{c.waiting=false})
 }
 function activate(){
   enabled=true
   for(const c of channels)if(c.choice)play(c)
 }
 function restore(t){
   if(!t?.playing)return
   const material=t.material
   material.map=t.sheet??material.userData.poster??null
   if(!material.map)material.color.set(0x111217)
   material.needsUpdate=true
   t.playing=false
 }
 function update(sound,paused){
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
     nearby.push(t)
   }
   nearby.sort((a,b)=>a.priority-b.priority)
   const wanted=[]
   for(const t of nearby){
     if(wanted.length===channels.length)break
     if(!wanted.some(o=>o.chapter===t.chapter))wanted.push(t)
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
       continue
     }
     if(c.chapter!==t.chapter){
       // Different recordings have different native resolutions. Never
       // re-bind a GPU texture containing pixels from the previous station.
       c.map?.dispose()
       c.map=null
       c.chapter=t.chapter
       video.muted=true
       c.holdStart=null
       video.loop=!printDuration(t.chapter)
       video.title=chapters[t.chapter][0]
       video.src=demoPath(t.chapter)
       video.load()
     }
     if(!video.loop&&video.ended){
       const now=performance.now()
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
     const running=!video.paused&&!video.error&&!video.seeking&&video.readyState>=2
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
     }
     if(!nearest||t.priority<nearest.choice.priority)nearest=c
   }
   let loudest=0
   for(const c of channels){
     const v=c.video
     const gain=sound&&c===nearest&&!reels[c.chapter]?.silent&&!v.ended?Math.max(0,Math.min(1,(7-c.choice.dist)/5.5))**2*.74:0
     audio.television(v,gain)
     loudest=Math.max(loudest,gain)
   }
   return loudest
 }
 return {activate,update}
}
