import {youtubePlayer} from './recordings.js'
import {evidenceFor,imageURL} from './evidence.js'
import {redrawFile} from './graphics.js'

// The note and the full-page viewer share a page number. Reading never
// starts a timer. Motion in the hall is independent of these controls.
export function gallery(host,subject){
 const pages=evidenceFor(subject)
 if(!pages.length||!host)return
 const viewer=document.querySelector('#viewer')
 let index=0
 let showRedraw=false
 // The game index opens the original guide directly. Leave its search
 // results intact while the full-size viewer is open.
 const small=host.matches('button')?null:document.createElement('section')
 const step=direction=>{
   showRedraw=false
   index=(index+pages.length+direction)%pages.length
   update()
 }
 function keys(e){
   if(e.target.closest('input,video,summary,select')||e.altKey||e.metaKey||e.ctrlKey)return
   if(e.key==='ArrowLeft'||e.key==='ArrowRight')step(e.key==='ArrowLeft'?-1:1)
   else if(viewer.open&&['+','=','-','0'].includes(e.key))zoom(e.key==='+'||e.key==='=')
   else return
   e.stopPropagation()
   e.preventDefault()
 }
 function zoom(on,event){
   const surface=viewer.querySelector('.original')
   if(!surface||surface.hidden)return
   const control=viewer.querySelector('[data-zoom]')
   const img=surface.querySelector('img')
   const bounds=img.getBoundingClientRect()
   const p=event?[(event.clientX-bounds.left)/bounds.width,(event.clientY-bounds.top)/bounds.height]:[.5,.5]
   surface.classList.toggle('magnified',on)
   control.textContent=on?'−':'+'
   control.setAttribute('aria-label',on?'Fit image':'Zoom in')
   control.setAttribute('aria-pressed',String(on))
   if(on){
     const scale=Math.min(surface.clientWidth/img.naturalWidth,surface.clientHeight/img.naturalHeight)
     // Allow the small print on a two-page spread to reach native size
     // on phones. Short archival stills still get a 2× enlargement.
     const width=Math.max(2*scale*img.naturalWidth,img.naturalWidth)
     img.style.setProperty('--zoom-width',Math.ceil(width)+'px')
     const x=surface.scrollWidth*p[0]-surface.clientWidth*.5
     const y=surface.scrollHeight*p[1]-surface.clientHeight*.5
     surface.scrollTo(x,y)
   }else surface.scrollTo(0,0)
 }
 function open(){
    viewer.onkeydown=keys
    attach(viewer,true)
    viewer.showModal()
    update()
    viewer.querySelector('[data-dismiss]').focus({preventScroll:true})
 }
 function attach(root,expanded){
   const many=pages.length>1
   root.innerHTML=`
    <div class="archive-strip">
     <span class="archive-label">From the archive</span>
     <span class="archive-buttons">
       <button type="button" data-prev aria-label="Previous source" ${many?'':'hidden'}>‹</button>
       <span data-count></span>
       <button type="button" data-next aria-label="Next source" ${many?'':'hidden'}>›</button>
       ${expanded?'<button type="button" data-zoom aria-label="Zoom in" aria-pressed="false">+</button><button type="button" data-dismiss aria-label="Close image viewer">×</button>':''}
     </span>
    </div>
    <${expanded?'div':'button type="button" aria-label="Enlarge source"'} class="original">
     <img draggable="false" alt="">
     ${expanded?'':'<span aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6"/></svg></span>'}
    </${expanded?'div':'button'}>
    ${expanded?'<video controls playsinline hidden preload="none"></video><div class="host-film" hidden></div>':''}
    <div class="credit" aria-live="polite">
      <a target="_blank" rel="noopener"></a><small></small>
      <button type="button" data-redraw hidden></button><p></p>
    </div>`
   const surface=root.querySelector('.original')
   const img=surface.querySelector('img')
   root.querySelector('[data-prev]').onclick=()=>step(-1)
   root.querySelector('[data-next]').onclick=()=>step(1)
   root.querySelector('[data-redraw]').onclick=()=>{
     showRedraw=!showRedraw
     update()
   }
   const magnified=()=>surface.classList.contains('magnified')
   let drag,swiped=false
   surface.onpointerdown=e=>{
     if(!e.isPrimary||e.button!==0)return
     drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:surface.scrollLeft,top:surface.scrollTop}
     swiped=false
     surface.setPointerCapture(e.pointerId)
   }
   surface.onpointermove=e=>{
     if(drag?.id!==e.pointerId||!magnified()||e.pointerType!=='mouse')return
     surface.scrollTo(drag.left+drag.x-e.clientX,drag.top+drag.y-e.clientY)
   }
   surface.onpointerup=e=>{
     if(drag?.id!==e.pointerId)return
     const dx=e.clientX-drag.x,dy=e.clientY-drag.y
     swiped=Math.hypot(dx,dy)>8
     if(!magnified()&&Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy)*1.5)step(dx>0?-1:1)
     drag=null
   }
   surface.onpointercancel=()=>{swiped=true;drag=null}
   surface.onclick=e=>{
     if(swiped&&e.detail!==0)return
     if(expanded){
       if(img.naturalWidth)zoom(!magnified(),e)
       return
     }
     open()
   }
   if(expanded){
     const movie=root.querySelector('video')
     root.onclose=()=>{
       movie.pause()
       root.querySelector('.host-film').replaceChildren()
     }
     root.querySelector('[data-dismiss]').onclick=()=>viewer.close()
     root.querySelector('[data-zoom]').onclick=()=>zoom(!magnified())
     root.onclick=e=>{if(e.target===root)viewer.close()}
   }
   img.onload=()=>{
     img.classList.remove('loading')
     if(expanded)root.querySelector('[data-zoom]').disabled=false
   }
   img.onerror=()=>{
     img.classList.remove('loading')
     img.alt='Preview unavailable. Open the source below.'
   }
 }
 function update(){
   const item=pages[index]
   const redrawn=showRedraw&&!!item.redraw
   if(viewer.open)zoom(false)
   for(const root of [small,viewer.open&&viewer].filter(Boolean)){
     root.querySelector('[data-count]').textContent=(index+1)+' / '+pages.length
     const label=root.querySelector('.archive-label')
     label.textContent=redrawn?'AI-assisted redraw':'From the archive'
     label.classList.toggle('redrawn',redrawn)
     const compare=root.querySelector('[data-redraw]')
     compare.hidden=!item.redraw
     compare.textContent=redrawn?'Show original':'Compare AI redraw'
     const img=root.querySelector('img')
     img.alt=redrawn?'Reconstructed sign based on '+item.name:item.caption
     img.classList.toggle('sign-plate',!!item.sign||redrawn)
     const url=redrawn?import.meta.env.BASE_URL+redrawFile(item.redraw):imageURL(item)
     const surface=root.querySelector('.original')
     if(root===small){
       const label=redrawn?'Enlarge redraw':item.youtube?'Play '+item.ref:item.video?'Play archival clip':'Enlarge source'
       surface.setAttribute('aria-label',label)
       surface.classList.toggle('comparison',!!item.youtube)
       if(item.youtube)surface.dataset.movie='▶  '+item.ref+' · YouTube'
       else if(item.video)surface.dataset.movie='▶  Play clip · '+item.duration+' s'
       else delete surface.dataset.movie
     }else{
       const movie=root.querySelector('video')
       const external=root.querySelector('.host-film')
       const motion=!!(item.video||item.youtube)
       surface.hidden=motion
       movie.hidden=!item.video
       external.hidden=!item.youtube
       external.replaceChildren()
       if(item.youtube){
         external.append(youtubePlayer(item.youtube,item.ref+' · '+item.name))
       }
       root.querySelector('[data-zoom]').hidden=motion
       root.querySelector('[data-dismiss]').setAttribute('aria-label',motion?'Close video viewer':'Close image viewer')
       if(item.video){
         movie.poster=url
         movie.title=item.caption
         movie.src=(import.meta.env.BASE_URL||'./')+(item.demo?'demos/':'references/')+item.video
         movie.play().catch(()=>{})
       }else movie.pause()
     }
     if(img.getAttribute('src')!==url){
       img.classList.add('loading')
       if(root===viewer)root.querySelector('[data-zoom]').disabled=true
       img.src=url
     }
     const a=root.querySelector('.credit a')
     a.textContent=(redrawn?'Source · ':'')+item.name+' ↗'
     a.href=item.url
     root.querySelector('.credit small').textContent=redrawn?'Reconstruction · ImageGen':item.date+' · '+item.ref
     root.querySelector('.credit p').textContent=redrawn?
       (item.redrawNote||'The walkthrough uses this redraw to make the lettering legible. Details of the print and placement are approximate.'):item.caption
   }
 }
 if(!small){
    host.onclick=open
    return
 }
 host.closest('dialog').onkeydown=keys
 small.className='archive'
 small.setAttribute('aria-label','Historical sources')
 host.replaceChildren(small)
 attach(small,false)
 update()
 // The format note can point directly at the relevant printed page.
 for(const button of host.closest('dialog').querySelectorAll('[data-proof]')){
   const position=pages.findIndex(item=>item.id===button.dataset.proof)
   if(position>=0)button.onclick=()=>{showRedraw=false;index=position;open()}
 }
 const comparison=pages.findIndex(p=>p.youtube)
 if(comparison>=0){
    const page=pages[comparison]
    const watch=document.createElement('button')
    watch.className='btn compare-film'
    watch.type='button'
    watch.textContent=page.ref==='Gameplay comparison'?'▶  Compare gameplay':('▶  '+page.ref)
    watch.setAttribute('aria-label',watch.textContent.slice(3)+' on YouTube')
    watch.addEventListener('click',()=>{showRedraw=false;index=comparison;open()})
    small.append(watch)
 }
}
