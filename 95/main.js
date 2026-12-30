import {visitors} from './visitors.js'
import './style.css'
import './entry.css'
import {welcome} from './entry.js'
import {initLanguage,languagePicker} from '../src/localize.js'
import * as T from 'three'
import {createIcons,Map,BookOpen,Mouse,VolumeX,Volume2,Maximize,CircleQuestionMark,X,ChevronRight} from 'lucide'
import {gamepadReader} from '../src/gamepad.js'
import {youtubePlayer,watchURL} from '../src/recordings.js'
import {device,frameBudget} from '../src/quality.js'
import {soundscape} from '../src/sound.js'
import {nearest,walkSpeed,fastSpeed} from '../src/navigation.js'
import {createWorld} from './world.js'
import {playback,screeningPlayer} from './playback.js'
import {start,destination,zone,floorMap,clear} from './wayfinding.js'
import {seats} from './theater.js'
import {project} from './projection.js'
import {archive} from './printing.js'
import {films,gallery,footage} from './footage.js'
import {plates,plate,guidebook,directory,matches,exhibit,illustrateDetail,program,rowOptions,help,screening} from './exhibits.js'

const $=s=>document.querySelector(s)
const icons=()=>createIcons({icons:{Map,BookOpen,Mouse,VolumeX,Volume2,Maximize,CircleQuestionMark,X,ChevronRight}})
const canvas=$('#world'),hud=$('#hud'),dialog=$('dialog'),main=$('main')
const action=$('#action'),hint=$('#hint'),stick=$('#stick'),projection=$('#projection')
const coarse=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
const budget=frameBudget(device)
document.body.classList.toggle('touch',coarse)
stick.hidden=!coarse
if(coarse)hint.textContent='Use the stick to walk. Swipe to look around.'
$('#full').hidden=!document.fullscreenEnabled
icons()
let renderer
try {
 renderer=new T.WebGLRenderer({canvas,antialias:!device.compact,powerPreference:'high-performance'})
}catch(error){
 $('#loading span').textContent='This walkthrough requires WebGL 2. Try a browser with hardware acceleration enabled.'
 throw error
}
await initLanguage(import.meta.glob('./locales/*.json',{import:'default'}))
await Promise.allSettled(['900 26px Barlow','italic 900 28px Barlow','700 18px Barlow'].map(v=>document.fonts.load(v)))
const {scene,targets,obstacles,updateBatches,screens}=createWorld()
const crowd=visitors()
scene.add(crowd.group)
const camera=new T.PerspectiveCamera(65,1,.04,184), pos=camera.position
const tv=playback(camera,screens)
const sound=soundscape(),readPad=gamepadReader()
const keys=new Set(),joy={x:0,z:0}
let yaw,pitch,drag,thumb,near,seat=0,film=null,standing=null,slide=0
let enabled=true,hidden=false,shown=true,panelKey='',last=0,moved=false,currentArea
const locked=()=>document.pointerLockElement===canvas
const idle=()=>dialog.open||film!==null||document.hidden
function release(){
 if(locked())document.exitPointerLock()
 keys.clear()
 thumb=drag=null
 joy.x=joy.z=0
 stick.firstElementChild.style.transform=''
}
function audio(){
 sound.mix(!enabled||film||document.hidden||main.querySelector('iframe,video') ? 0 : dialog.open ? .039 : .42)
}
function toggleSound(){
 enabled=!enabled
 if(enabled)sound.unlock()
 $('#sound').setAttribute('aria-pressed',enabled)
 $('#sound').innerHTML='<i data-lucide="'+(enabled?'volume-2':'volume-x')+'"></i>'
 icons()
 audio()
}
function resize(){
 const w=innerWidth,h=innerHeight
 const limit=Math.sqrt((device.compact?870000:3300000)/(w*h))
 renderer.setPixelRatio(Math.min(devicePixelRatio,limit,device.compact?1.35:1.8)*budget.scale)
 renderer.setSize(w,h,false)
 camera.aspect=w/h
 camera.fov=w<h?Math.min(101,Math.max(75,T.MathUtils.radToDeg(2*Math.atan(.465*h/w)))):65
 if(!film){camera.updateProjectionMatrix();return}
 yaw=pitch=0
 const space=$('#bar').getBoundingClientRect().top-9
 const {width,height,top,left,narrow}=project(camera,seat,w,h,space,!!film.id)
 projection.classList.toggle('narrow',narrow)
 Object.assign(projection.style,{width:width+'px',height:height+'px',top:top+'px',left:left+'px'})
}
function go([x,z,a,p]){
 pos.set(x,1.61,z)
 yaw=a;pitch=p
 release()
}
function leave(){
 if(!film)return
 stopPlayer(projection)
 film=null
 $('#cinema').hidden=true
 hud.hidden=hidden
 go(standing)
 resize();audio();canvas.focus()
}
function close(){
 stopPlayer(main)
 if(dialog.open)dialog.close()
 tv.activate()
 canvas.focus({preventScroll:true})
 audio()
}
function visit(key){
 const pose=destination(key,targets,innerWidth/innerHeight)
 if(!pose)return
 leave();close();go(pose)
 if(location.hash!=='#'+key){
   try{history.replaceState(null,'','#'+key)}catch{location.hash=key}
 }
}
function photo(step){
 slide=(slide+step+plates.length)%plates.length
 const [file,label,,,note]=plates[slide]
 projection.innerHTML=`<section class="slide"><img src="${archive(file)}" alt=""><h2>${label}</h2><p>${note}</p><div><button data-step="-1" aria-label="Previous photograph">←</button> ${slide+1} / ${plates.length} <button data-step="1" aria-label="Next photograph">→</button></div></section>`
}
function play(index){
 seat=Number($('#seat').value)
 close();release()
 standing=[pos.x,pos.z,yaw,pitch]
 film=films[index]
 hud.hidden=true
 $('#cinema').hidden=false
 $('#row').innerHTML=rowOptions(seat)
 $('#watch').hidden=!film.id
 if(film.id){
   $('#watch').href=watchURL(film)
   watch(film,film.title,projection)
 }else{slide=0;photo(0)}
 resize();audio()
 $('#leave').focus()
}
function show(html,key){
 release()
 tv.update(performance.now(),true)
 stopPlayer(main)
 panelKey=key
 dialog.className=key==='map'?'directory':key==='welcome'?'welcome':''
 main.innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 if(key!=='welcome')$('#close').focus({preventScroll:true})
 audio()
}
function stopPlayer(container){
 if(container===main)container=container.querySelector('.viewer')
 if(!container)return
 const video=container.querySelector('video')
 if(video){
   video.onended=null
   video.pause()
   video.removeAttribute('src')
   video.load()
 }
 container.replaceChildren()
}
function watch(clip,title,viewer=$('.viewer')){
 stopPlayer(viewer)
 if(clip.local){
   viewer.replaceChildren(screeningPlayer(clip.local,title))
 }else if(location.protocol==='file:'){
   // A local file has no web referrer for the YouTube player.
   viewer.innerHTML='<p>Open this recording on YouTube to watch it from the offline edition.</p>'
 }else viewer.replaceChildren(youtubePlayer(clip,title))
 audio()
}
function chooseClip(value){
 const still=value==='still'
 const clip=footage[near.game.id][still?0:Number(value)]
 $('.media figure').hidden=!still
 $('.viewer').hidden=still
 $('[data-clip="still"]').hidden=still
 main.querySelectorAll('[data-clip]:not([hidden])').forEach(button=>{
   if(button.dataset.clip==='still')return
   const selected=button.dataset.clip===(still?'0':value)
   button.setAttribute('aria-pressed',!still&&selected)
   button.classList.toggle('primary',selected)
 })
 $('.credit span').textContent=clip.credit
 $('.credit a').href=watchURL(clip)
 if(still){
   stopPlayer(main)
   $('[data-clip="0"]').focus({preventScroll:true})
   audio()
 }else watch(clip,near.game.title+' • '+clip.title)
}
function map(filter='All'){
 show(directory(pos,yaw,filter),'map')
 const input=$('#query')
 const results=()=>$('#matches').innerHTML=matches(input.value,filter)
 document.querySelectorAll('[data-filter]').forEach(button=>button.onclick=()=>{
   filter=button.dataset.filter
   document.querySelectorAll('[data-filter]').forEach(el=>el.setAttribute('aria-pressed',el===button))
   results()
 })
 results()
 input.oninput=results
 input.onkeydown=e=>{if(e.key==='Enter')$('#matches button')?.click()}
 if(!coarse)input.focus()
}
function toggleHud(){
 hidden=!hidden
 hud.hidden=hidden
 $('#restore').hidden=!hidden
}
function open(key){
 if(key==='map')return map()
 if(key==='footage')return map('Footage')
 if(key.startsWith('film/')){
   const index=Number(key.split('/')[1])
   show(screening(index),key)
   return watch(gallery[index],gallery[index].title)
 }
 if(key==='guide')return show(guidebook(),key)
 if(key==='help'){
   show(help(),key)
   $('#title').after(languagePicker())
   return
 }
 if(key==='hide'){close();return toggleHud()}
 if(key==='crowd'){shown=!shown;close();return}
 if(key.startsWith('photo/'))return show(plate(Number(key.split('/')[1])),key)
}
function inspect(){
 if(!near||hidden||idle())return
 if(near.key==='theater')return show(program(near.row),'theater')
 if(near.key==='meeting-point')return open('photo/8')
 if(near.key==='hardware')return open('photo/3')
 if(near.key==='colors')return open('photo/4')
 if(near.key==='xband')return show(`<small>Super Famicom &nbsp; / &nbsp; Peripheral</small><h1 id="title">XBAND</h1>
 <section class="spread"><figure><img src="${archive('xband')}" alt="The purple Super Famicom modem"></figure><article>
 <p>Long before home broadband, a telephone line could connect two players. Nissho Iwai’s purple modem plugged into the Super Famicom. The show guide advertised an April 1996 launch for ¥6,000.</p>
 <p>Jugemu places the bright marquee beside Human’s Super Fire Pro Wrestling X. The report names it as one of the titles supporting telephone play.</p><div class="choices"><button data-go="game/fire-pro">Go next door →</button><button data-panel="photo/5">See the booth photo →</button></div></article></section>`,'xband')
 show(exhibit(near),'exhibit')
 if(near.game?.report)return watch(near.game.report,near.game.report.title)
 illustrateDetail(near)
 const cut=footage[near.game?.id]?.findIndex(c=>c.local?.includes(near.cut||near.game.id))
 if(cut>=0)chooseClip(String(cut))
}
main.onclick=e=>{
 // Preserve the source link for offline readers and opening a new tab.
 const chapter=e.target.closest('[data-cue]')
 if(chapter&&location.protocol!=='file:'&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){
   e.preventDefault()
   const report=gallery[Number(panelKey.split('/')[1])]
   $('.credit a').href=chapter.href
   return watch({...report,start:Number(chapter.dataset.cue)},report.title)
 }
 const d=e.target.closest('[data-go],[data-panel],[data-film],[data-clip]')?.dataset
 if(d?.go)visit(d.go)
 if(d?.panel)open(d.panel)
 if(d?.film!==undefined)play(Number(d.film))
 if(d?.clip!==undefined)chooseClip(d.clip)
}
main.onkeydown=e=>{
 const g=e.target.closest('g[data-go]')
 if(g&&[' ','Enter'].includes(e.key)){e.preventDefault();visit(g.dataset.go)}
}
dialog.onclick=e=>{
 if(e.target!==dialog)return
 const r=dialog.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
}
dialog.onclose=()=>{
 if(!dialog.open)stopPlayer(main)
 audio()
}
$('#close').onclick=close
$('#map').onclick=$('#mini').onclick=()=>map()
$('#guide').onclick=()=>open('guide')
$('#help').onclick=()=>open('help')
$('#sound').onclick=toggleSound
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
action.onclick=inspect
$('#restore').onclick=toggleHud
$('#leave').onclick=leave
$('#row').onchange=e=>{seat=Number(e.target.value);resize()}
$('#program').onclick=()=>{leave();show(program(seat),'theater')}
projection.onclick=e=>{if(e.target.dataset.step)photo(Number(e.target.dataset.step))}

function look(dx,dy,factor){
 yaw-=dx*factor
 pitch=T.MathUtils.clamp(pitch-dy*factor,-1.32,1.31)
 moved=true
}
canvas.onpointerdown=e=>{
 if(idle()||e.button!==0)return
 if(locked()){inspect();return}
 canvas.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,dist:0}
}
canvas.onpointermove=e=>{
 if(idle())return
 if(locked()){look(e.movementX,e.movementY,.00235);return}
 if(e.pointerId!==drag?.id)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 drag.dist+=Math.hypot(dx,dy)
 drag.x=e.clientX;drag.y=e.clientY
 look(dx,dy,e.pointerType==='touch'?.005:.0038)
}
function captureMouse(){
 try{canvas.requestPointerLock?.()?.catch(()=>{})}catch{ /* Drag remains available. */ }
}
canvas.onpointerup=e=>{
 if(e.pointerId!==drag?.id)return
 const tap=drag.dist<5
 drag=null
 if(!tap)return
 if(near&&!hidden)inspect()
 else if(e.pointerType==='mouse')captureMouse()
}
canvas.onpointercancel=()=>drag=null
const moveStick=e=>{
 if(thumb!==e.pointerId)return
 const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2
 const d=Math.max(r.width*.34,Math.hypot(x,z))
 joy.x=x/d;joy.z=z/d
 stick.firstElementChild.style.transform='translate('+joy.x*32+'px,'+joy.z*32+'px)'
}
stick.onpointerdown=e=>{thumb=e.pointerId;stick.setPointerCapture(thumb);moveStick(e)}
stick.onpointermove=moveStick
stick.onlostpointercapture=e=>{
 if(thumb===e.pointerId){thumb=null;joy.x=joy.z=0;stick.firstElementChild.style.transform=''}
}
window.addEventListener('pointerdown',tv.activate)
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(!e.repeat)tv.activate()
 if(film){
   if(e.key==='Escape')leave()
   if(film&&!film.id&&e.target.tagName!=='SELECT'&&['ArrowLeft','ArrowRight'].includes(e.key))photo(e.key==='ArrowRight'?1:-1)
   return
 }
 if(dialog.open){
   if(panelKey.startsWith('photo/')&&['ArrowLeft','ArrowRight'].includes(e.key)){
     const i=Number(panelKey.split('/')[1])
     open('photo/'+(i+plates.length+(e.key==='ArrowRight'?1:-1))%plates.length)
   }
   return
 }
 if(e.code.startsWith('Arrow'))e.preventDefault()
 keys.add(e.code)
 if(e.repeat)return
 if(e.code==='KeyI'){toggleHud();return}
 if(e.code==='KeyV')toggleSound()
 if(hidden)return
 if(e.code==='KeyE')inspect()
 if(e.code==='KeyM')map()
 if(e.code==='KeyG')open('guide')
 if(e.code==='KeyH')open('help')
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',release)
window.addEventListener('resize',resize)
document.addEventListener('visibilitychange',()=>{
 release()
 if(document.hidden)tv.update(performance.now(),true)
 audio()
})
const held=code=>Number(keys.has(code))
function step(dt,pad){
 const x=held('KeyD')-held('KeyA')+joy.x+(pad?.x||0)
 const z=held('KeyS')-held('KeyW')+joy.z+(pad?.z||0)
 const dx=held('ArrowRight')-held('ArrowLeft')+(pad?.lookX||0)
 const dy=held('ArrowDown')-held('ArrowUp')+(pad?.lookY||0)
 if(dx||dy)look(dx,dy,dt*1.83)
 if(!x&&!z)return
 moved=true
 const speed=(held('ShiftLeft')||held('ShiftRight')?fastSpeed:walkSpeed)*dt/Math.max(1,Math.hypot(x,z))
 const tx=pos.x+(x*Math.cos(yaw)+z*Math.sin(yaw))*speed
 const tz=pos.z+(z*Math.cos(yaw)-x*Math.sin(yaw))*speed
 if(clear(tx,pos.z,obstacles))pos.x=tx
 if(clear(pos.x,tz,obstacles))pos.z=tz
}
function prompt(){
 const current=nearest(targets,pos,yaw)
 if(near!==current){
   near=current
   action.hidden=!near
   if(near)action.querySelector('span').textContent=near.key==='theater'?'Take a seat · Row '+seats[near.row].label:(near.game?.report||footage[near.game?.id]?'▶ ':'')+near.title
 }
 hint.hidden=!!near||moved
 const area=zone(pos.x,pos.z)
 if(currentArea!==area){
   currentArea=area
   $('#where').textContent=area
 }
 $('#pin').setAttribute('transform','translate('+pos.x+' '+pos.z+') rotate('+(-yaw*180/Math.PI)+')')
}
function pollPad(){
 if(document.hidden||!document.hasFocus())return null
 try {
   return readPad(navigator.getGamepads?.()?.find(p=>p?.connected))
 }catch{
   return null // The embedding page may disable the Gamepad API.
 }
}
// At rest, redraw occasionally for asynchronously decoded print images.
// Movement and changes in the projected screen always render immediately.
const previousView=new T.Matrix4(),view=new T.Matrix4()
let drawn=-Infinity,oldCrowd=false
function render(now){
 const dt=Math.min(.046,(now-last)*.001)
 last=now
 const pad=pollPad()
 if(pad?.back){if(film)leave();else if(dialog.open)close();else release()}
 if(pad?.pressed){
   if(dialog.open&&panelKey==='welcome')$('#start').click()
   else if(dialog.open&&panelKey==='theater')play(0)
   else if(dialog.open&&panelKey==='exhibit')$('[data-clip="0"]')?.click()
   else if(film&&!film.id)photo(1)
   else inspect()
 }
 if(budget.observe(now,idle()))resize()
 if(!idle()){step(dt,pad);prompt()}
 camera.rotation.set(pitch,yaw,0,'YXZ')
 camera.updateMatrixWorld()
 view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 const movedCamera=!previousView.equals(view)
 if(movedCamera)updateBatches(camera)
 const videoChanged=tv.update(now,idle())
 if(!videoChanged&&shown===oldCrowd&&!movedCamera&&now-drawn<142)return
 previousView.copy(view)
 oldCrowd=shown
 drawn=now
 crowd.group.visible=shown
 if(shown)crowd.updateBatches(camera)
 renderer.render(scene,camera)
}
function arrive(){
 leave();close()
 go(destination(location.hash.slice(1),targets,innerWidth/innerHeight)||start)
}
window.addEventListener('hashchange',arrive)
arrive()
$('#radar').innerHTML=floorMap(pos,yaw,true)
resize()
if(!location.hash){
 show(welcome(coarse),'welcome')
 $('.welcome .choices').prepend(languagePicker())
 $('#start').onclick=e=>{
   sound.unlock()
   close()
   if(e.pointerType==='mouse'||(!e.pointerType&&e.detail&&!coarse))captureMouse()
 }
}
render(performance.now())
$('#loading').hidden=true
renderer.setAnimationLoop(render)
