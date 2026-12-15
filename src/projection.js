import {demoPath} from './crt.js'
import {device} from './quality.js'
import {chapters} from './archive.js'
import {sequenceFor} from './paper.js'
import {pathFor} from './displays.js'
import {posterCredit} from './evidence.js'
import reels from './reels.json' with {type:'json'}

// A second, explicitly selected program for a cabinet. Replace the iframe
// completely before starting a clip or a slide. No overlay on the host.
export function cabinetCut(container,screen,describe,credit){
 const {chapter,id}=screen
 const reel=reels[chapter]
 if(reel){
   const video=document.createElement('video')
   video.controls=true
   video.playsInline=true
   video.loop=true
   video.dataset.playback='excerpt'
   video.title=reel.title
   video.poster=pathFor(id)
   video.src=demoPath(chapter)
   container.replaceChildren(video)
   credit(reel.url+'?start='+Math.floor(reel.excerpt[0]))
   describe(reel.title+' · '+(reel.label||'Later gameplay recording'))
   video.play().catch(()=>{})
   return ()=>{video.pause();video.removeAttribute('src');video.load()}
 }
 const ids=sequenceFor(id)
 let index=ids.indexOf(id)
 const next=document.createElement('button')
 next.className='print-step'
 next.ariaLabel='Next period screenshot'
 const img=document.createElement('img')
 next.append(img)
 container.replaceChildren(next)
 function show(){
   const frame=ids[index]
   img.src=pathFor(frame)
   img.alt='Period screenshot '+(index+1)+' of '+ids.length
   credit(posterCredit(frame).url)
   describe('Period screenshots · '+(index+1)+' / '+ids.length+' · Tap picture to advance')
 }
 next.onclick=()=>{index=(index+1)%ids.length;show()}
 show()
}

// Keep source-hosted controls intact. A short on-site excerpt remains
// available if the host times out, refuses a range request, or goes offline.
export function archiveScreen(container,film,from,chapter,describe){
 const start=from||film.start||0
 const excerpt=!chapter&&film.excerpt
 const fallback=chapter||(film.start===90?'timetrial':'kart')
 let timer,active
 function clear(){
   clearTimeout(timer)
   if(!active)return
   active.onerror=null;active.onplaying=null;active.onloadedmetadata=null;active.oncanplay=null
   active.pause();active.removeAttribute('src');active.load()
   active=null
 }
 function play(local){
   clear()
   const video=document.createElement('video')
   active=video
   video.controls=true;video.playsInline=true
   video.dataset.playback=local?'excerpt':'stream'
   video.title=local&&!excerpt?chapters[fallback][0]:film.name
   if(film.poster)video.poster=import.meta.env.BASE_URL+'references/'+film.poster+'.jpg'
   container.replaceChildren(video)
   if(local){
     describe(video.title+' · Local excerpt')
     video.src=excerpt?import.meta.env.BASE_URL+'references/'+film.excerpt+'.mp4':demoPath(fallback,device.compact)
     video.onerror=()=>{
       container.innerHTML='<div class="slide"><p>This recording could not play. Open the original with Source or return to the program.</p></div>'
     }
     const notice=document.createElement('div')
     notice.className='stream-notice'
     notice.textContent='Archive unavailable. Playing the short excerpt. '
     const retry=document.createElement('button')
     retry.textContent='Retry stream'
     retry.onclick=()=>play(false)
     notice.append(retry)
     container.append(notice)
   }else{
     describe(film.name)
     video.onerror=()=>play(true)
     video.onloadedmetadata=()=>{
       if(start&&Math.abs(video.currentTime-start)>1)video.currentTime=start
     }
     video.onplaying=()=>clearTimeout(timer)
     video.oncanplay=()=>{if(video===active)clearTimeout(timer)}
     timer=setTimeout(()=>{if(video===active&&video.readyState<3)play(true)},18000)
     video.src=film.stream+(start?'#t='+start:'')
   }
   video.play().catch(()=>{})
 }
 play(false)
 return clear
}
