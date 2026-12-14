import {demoPath} from './crt.js'
import {chapters} from './archive.js'

// Keep source-hosted controls intact. A short on-site excerpt remains
// available if the host times out, refuses a range request, or goes offline.
export function archiveScreen(container,film,from,chapter,describe){
 const start=from||film.start||0
 const fallback=chapter||(film.start===90?'timetrial':'kart')
 let timer,active
 function clear(){
   clearTimeout(timer)
   if(!active)return
   active.onerror=null;active.onplaying=null;active.onloadedmetadata=null
   active.pause();active.removeAttribute('src');active.load()
   active=null
 }
 function play(local){
   clear()
   const video=document.createElement('video')
   active=video
   video.controls=true;video.playsInline=true
   video.dataset.playback=local?'excerpt':'stream'
   video.title=local?chapters[fallback][0]:film.name
   container.replaceChildren(video)
   if(local){
     describe(video.title+' · Local excerpt')
     video.src=demoPath(fallback)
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
