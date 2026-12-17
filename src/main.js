import {gamepadReader} from './gamepad.js'
import './style.css'
import {initLanguage,languagePicker} from './localize.js'
import * as T from 'three'
import {createIcons,Map,Mouse,EyeOff,VolumeX,Volume2,Maximize,CircleQuestionMark,X,MapPin,Move,ChevronRight} from 'lucide'
import {youtubePlayer,retailFor,watchURL} from './recordings.js'
import {gallery} from './gallery.js'
import {showingFor} from './showings.js'
import {stamp,printSources,posterCredit,cutTimes,showingEvidence} from './evidence.js'
import {createWorld} from './world.js'
import {lineup} from './lineup.js'
import {stationNote,readingFor} from './station.js'
import {releaseFor} from './releases.js'
import {gameIndex} from './game-index.js'
import {rooms,seatPose} from './theater.js'
import {archiveScreen,cabinetCut} from './projection.js'
import {places,arrival,clear,zone,nearest,drawMini,floorMap,walkSpeed,fastSpeed} from './navigation.js'
import {sources,films,slides,chapters,panelFilm,floorFilm,tvFilm,shopFilm,stadiumFilm,stadiumCue,stadiumExcerpt,shopChapters,shopEnds,shopURL} from './archive.js'
import {pathFor,recordingURL} from './displays.js'
import {sequenceFor} from './paper.js'
import reels from './reels.json' with {type:'json'}
import {sequences} from './motion.js'
import {device,frameBudget} from './quality.js'
import {soundscape,crowdGain} from './sound.js'
import {televisionBank,clips} from './crt.js'

const $=sel=>document.querySelector(sel)
const canvas=$('#world'),dialog=$('dialog'),main=$('main'),hud=$('#hud'),stick=$('#stick')
const icons=()=>createIcons({icons:{Map,Mouse,EyeOff,VolumeX,Volume2,Maximize,CircleQuestionMark,X,MapPin,Move,ChevronRight}})
icons()
await initLanguage()
const budget=frameBudget(device)
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0||innerWidth<=650
// A direct screening link should land in the same row as a mobile program tap.
const defaultSeat=touch?0:2
document.body.classList.toggle('touch',touch)
if(!document.fullscreenEnabled)$('#full').hidden=true
let renderer
try{
 renderer=new T.WebGLRenderer({canvas,antialias:!device.compact,alpha:true,powerPreference:'high-performance'})
}catch(e){
 $('#load span').textContent='This exhibition needs WebGL 2. Try a browser with hardware acceleration turned on.'
 throw e
}
await Promise.all(['900 22px Barlow','italic 900 22px Barlow','700 22px Barlow'].map(v=>document.fonts.load(v)))
const {scene,updateBatches,photoCube,screens,obstacles,targets}=createWorld()
const directory=lineup({targets,screens,obstacles})
const camera=new T.PerspectiveCamera(68,1,.045,158)
const audio=soundscape()
const tv=televisionBank(camera,screens,budget,audio)
const animateScreens=sequences(screens)
const mini=$('#mini canvas').getContext('2d')
const pos=camera.position
let redraw=true,room='stage',stopStream,closeup
let yaw,pitch,current,watching=false,seat=defaultSeat,film=panelFilm,returnTo,ambient=true,narration=true
let quiet=false,hideTimer
function interfaceMode(hide){
 quiet=hide
 hud.classList.toggle('quiet',hide)
 hud.inert=hide
 const tip=$('#viewTip')
 clearTimeout(hideTimer)
 tip.textContent=touch?'Tap to show the interface':'Press I or click to show the interface'
 tip.hidden=!hide
 if(hide)hideTimer=setTimeout(()=>tip.hidden=true,2200)
}
$('#hideUi').onclick=()=>{interfaceMode(true);canvas.focus({preventScroll:true})}
const keys=new Set(),joy={x:0,y:0}
const locked=()=>document.pointerLockElement===canvas
let fallbackLook=false,pendingLock=false,tipTimer
function resetLook(){
 pendingLock=false
 fallbackLook=false
 clearTimeout(tipTimer)
 $('#lockTip').hidden=true
 hud.classList.remove('captured','walking')
}
function release(){
 resetLook()
 if(locked())document.exitPointerLock()
 keys.clear()
 joy.x=joy.y=0;stick.firstElementChild.style.transform=''
 drag=null;thumb=null
}
function visit([x,z,a,p]){
 pos.set(x,1.67,z);yaw=a;pitch=p
}
function resize(){
 redraw=true
 const w=innerWidth,h=innerHeight
 const cap=device.compact?Math.min(1.35,Math.sqrt(860000/(w*h))):1.75
 renderer.setPixelRatio(Math.min(devicePixelRatio,cap)*budget.scale)
 renderer.setSize(w,h,false)
 camera.aspect=w/h
 camera.fov=w<h?Math.min(101,Math.max(75,T.MathUtils.radToDeg(2*Math.atan(.465*h/w)))):65
 if(watching){
 // For a close-up the lens and player share the physical 4:3 screen.
 // Measure the bottom controls after layout, including the phone safe area.
 const pose=closeup?{width:closeup.width,height:closeup.p.y,distance:.86*closeup.width}:seatPose(room,seat)
 const aspect=closeup?4/3:16/9
 const space=$('#bar').getBoundingClientRect().top-9
 const targetWidth=closeup?Math.min(w*.856,h*.96):Math.min(w*(.96-seat*.017),h*(1.315-seat*.056))
 const minHeight=films[film].id?200:0
 const width=Math.min(w,Math.max(Math.min(minHeight*aspect,w),Math.min(targetWidth,aspect*(space-10))))
 const height=Math.max(minHeight,width/aspect)
 const f=width*pose.distance/pose.width
 camera.fov=T.MathUtils.radToDeg(2*Math.atan(.5*h/f))
 const top=Math.max(0,Math.min(space-height,(h-height)/2-(h<500?15:0)))
 Object.assign($('#projection').style,{width:width+'px',height:height+'px',left:(w-width)/2+'px',top:top+'px'})
 camera.updateProjectionMatrix()
 // Shift the lens vertically so the screen stays rectangular from each seat.
 camera.projectionMatrix.elements[9]=((pose.height-pos.y)*f/pose.distance+top+height/2-h/2)*2/h
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
 }else camera.updateProjectionMatrix()
}
const requestedPose=()=>directory.find(game=>location.hash==='#game/'+game.slug)?.pose||arrival(location.hash)
visit(requestedPose());resize()
window.addEventListener('hashchange',()=>{
 if(dialog.open&&dialog.classList.contains('welcome'))close()
 if(!watching&&!dialog.open){
   if(location.hash==='#games')openGames()
   else visit(requestedPose())
 }
})
window.addEventListener('resize',resize)
function show(html,cls=''){
 release();interfaceMode(false);dialog.className=cls;main.innerHTML=html
 dialog.onkeydown=null
 for(const el of main.querySelectorAll('[data-subject]'))gallery(el,{key:el.dataset.subject})
 if(!dialog.open)dialog.showModal()
 document.body.classList.toggle('reading-note',cls==='exhibit')
 dialog.scrollTop=0
}
function close(){dialog.close();canvas.focus({preventScroll:true})}
dialog.addEventListener('close',()=>document.body.classList.remove('reading-note'))
$('.close').onclick=close
dialog.onclick=e=>{
 if(e.target!==dialog)return
 const r=dialog.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
}
const link=(url,title)=>`<a href="${url}" target="_blank" rel="noopener">${title} ↗</a>`
const refs=ids=>'<div class="references">'+ids.map(id=>link(sources[id][1],sources[id][0])).join('')+'</div>'
function showFormat(t) {
 const record=showingFor(t)
 if(!record)return ''
 const evidence=showingEvidence(record).map(({name,url,id,ref})=>id?
   '<button type="button" data-proof="'+id+'" aria-haspopup="dialog">'+name+' · '+ref+'</button>':link(url,name)).join('')
 return '<details class="showing" data-kind="'+record.group+'"><summary><span>In 1996</span><b>'+
   record.label+'</b></summary><p>'+record.note+'</p><div class="proof">'+evidence+'</div></details>'
}
function gameHistory(t,chip,release) {
 if(!release)return chip+'<p class="intro">'+stationNote(t)+'</p>'
 const {dateLabel,territories,source,note}=release
 const meta='<div class="release-meta">'+chip+link(source,dateLabel)+'</div>'
 const about=territories?'<p class="release-market">'+territories+'</p>':''
 const intro='<p class="'+(t.key==='corner'?'station-note':'intro')+'">'+note+'</p>'
 // The corner’s screen assignments are speculative. Show that caveat up front.
 const caveat=t.key==='corner'?'<p class="intro">'+stationNote(t)+'</p>':''
 return meta+about+showFormat(t)+caveat+intro
}
function comparison(key){
 return '<div class="evidence" data-subject="'+key+'"></div>'
}
const title=(label,name)=>`<small class="eyebrow">${label}</small><h2>${name}</h2>`
function go(n){
 close();visit(places[n][1]);tv.activate()
}
function openMap(){
 show(mapHeading(false)+`
 <div class="map-layout"><div>${floorMap(pos,yaw)}
 <p>Select a zone or booth to move there. The yellow arrow marks your position. North is on the right, as in the ${link(sources.guide[1],'1996 guide')}.</p>
 </div><div class="list">${places.map(([name,,num],i)=>`<button data-go="${i}"><span>${num}</span>${name}</button>`).join('')}</div></div>`,'map')
 $('#browse-games').onclick=openGames
 main.querySelectorAll('[data-go]').forEach(el=>{
 el.onclick=()=>go(+el.dataset.go)
 if(el.tagName==='g')el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();go(+el.dataset.go)}}
 })
}
function mapHeading(games){
 return `<small class="eyebrow">Makuhari Messe  /  Chiba, Japan</small>
 <div class="map-title"><h2>${games?'Game index':'Floor map'}</h2>
 <button class="btn" id="browse-games">${games?'← Floor map':'Games · '+directory.length+' →'}</button></div>`
}
function openGames(){
 show(mapHeading(true)+'<section class="catalogue"></section>','map')
 $('#browse-games').onclick=openMap
 gameIndex($('.catalogue'),directory,game=>{close();visit(game.pose);tv.activate()})
}
$('#map').onclick=$('#mini').onclick=openMap
function help(){
 show(title('Visitor guide  /  22–24 November 1996','Space World ’96')+`
 <p>Welcome to Makuhari Messe in Chiba. The Nintendo 64 had already made its debut the previous year. At the eighth Shoshinkai exhibition, visitors queued to race four at a time and tried a controller that could shake.</p>
 <h3>Exploring the hall</h3>
 <p>Click once inside the hall to lock the mouse. Move the mouse to look around and press Esc to free your cursor. Walk with WASD, hold Shift to move faster, or use the arrow keys to walk and turn. On touchscreens, use the left stick and swipe to look.</p>
 <p>Face a nearby station and press E or tap its prompt. M opens the floor map. Choose Games to search all ${directory.length} titles, including video previews. H opens this guide and F full screen. Press I or use the crossed eye to hide the interface. Click or tap to restore it. Approach a theater row to take a seat.</p>
 <div class="row"><button class="btn primary" id="tour">Floor map</button><button class="btn" id="visitStage">Event theater</button><button class="btn" id="visitPress">Press room</button></div>
 <h3>Hall sound</h3>
 <label class="sound-choice"><input id="narration" type="checkbox" ${narration?'checked':''} aria-describedby="narration-hint">Play sound on narrated CRT clips</label>
 <p id="narration-hint" class="note">The voices in TV reports and promotional tapes share a track with music and game effects. Uncheck to mute that whole track on nearby screens. The theater and gallery keep their own sound.</p>
 <p>Sound starts automatically or on your first interaction. Use the speaker (V) to mute or restore the hall. Only one nearby CRT is audible at a time. The Mother 3 and Zelda 64 transfers are silent. Their galleries include a TV report with sound.</p>
 <h3>What the evidence shows</h3>
 <p>The guidebook places the zones, 27 exhibitors and stage. Contemporary photos show the colored fins, hanging banners, separate covered console stands and the truss-mounted giant controller. The public guide calls the event Space World ’96. Nintendo also used Shoshinkai for the trade show.</p>
 <p>Open a game’s “In 1996” note for accounts of hands-on play, video presentations and uncertain displays. A playable demo means a visitor could try the game at the show. In the walkthrough, the CRTs play recordings and sequences of stills.</p>
 <p>Choose Games on the map, then View 1996 catalogue to read the original listings. The guide lists 78 titles on pages 28–34. The walkthrough has stops for 72 of them. Six video previews and Hudson’s wrestling project bring the total to 79. A listing alone cannot tell us what visitors actually found.</p>
 <p>Dimensions, the exact game at each station, the 64DD location, seating and lighting are interpretations. The empty hall combines three days. Hardware sizes are enlarged for legibility. We apply the covered pedestal design to playable N64 stations, though few publisher stands were photographed. The illustrated cards on Nintendo 64 pedestals use the corresponding guide listings. Prints on the booths come from the exhibition guide where available. The CRTs use footage and frames from the preview tape, Japanese television, the official guide and contemporary press. Some also show later gameplay recordings. The individual station notes identify them and link to the original sources. After interaction, nearby CRTs play short local excerpts from these recordings. Other sets run sampled sequences or show a documented still. Exact screen assignments are interpretive. The screening program is curated for this reconstruction.</p>
 <p>The crowd ambience is a later field recording by ${link('https://freesound.org/people/gchase/sounds/144045/','gchase · Freesound 144045')} (CC0). It evokes a trade show. Nearby CRTs play audio from the credited recordings. We don’t know how loud the real displays were.</p>
 <h3>License and credits</h3>
 <p>The original code is open source under the MIT License. Third-party images, footage, sound, artwork and logos are excluded from that license. Copyrights and trademarks remain with their respective owners. This independent project has no affiliation with or endorsement from Nintendo or the exhibitors.</p>
 <p>${link(import.meta.env.BASE_URL+'NOTICE.txt','License scope and third-party notices')}</p>
 ${comparison('hall')}${refs(Object.keys(sources))}
 <div class="references">${films.filter(f=>f.type!=='Reading').map(f=>link(f.url||'https://www.youtube.com/watch?v='+f.id,f.name)).join('')}</div>`)
 $('main h2').after(languagePicker())
 $('#narration').onchange=e=>{narration=e.target.checked}
 $('#tour').onclick=openMap;$('#visitStage').onclick=()=>go(2);$('#visitPress').onclick=()=>go(40)
}
$('#help').onclick=help
function inspect(){
 if(!current)return
 const t=current
 if(t.key==='stage'||t.key==='press'){
 room=t.key;seat=t.row;film=room==='press'?panelFilm:tvFilm
 program();return
 }
 const cue=t.chapter
 const timeTrial=cue==='timetrial'
 const episode=stadiumCue(t)
 const gameID=sequenceFor(t.still)[0]
 const shopTime=shopChapters[gameID]
 const retail=retailFor(t.still)
 const headline=t.displayTitle||t.title
 const label=t.id?'Booth '+String(t.id).padStart(2,'0')+'  /  '+t.name:t.jp
 const platform={n64:'Nintendo 64',sfc:'Super Famicom',gb:'Game Boy',video:'Nintendo 64'}[t.platform]
 const chip=platform?'<span class="format">'+platform+'</span>':''
 let detail='',actions=''
 if(t.key==='dd'){
   detail=`<details class="tryPhoto"><summary>Try the photo cube</summary><p class="note">The spinning cube uses three photos from the show, repeated on opposite faces. Choose a photo to put it on all six sides. It stays in this tab until you reset the cube or reload.</p><input id="photo" type="file" aria-label="Choose a photo for the cube" accept="image/jpeg,image/png,image/webp"><div class="row"><button class="btn" id="reset">Restore show photos</button></div></details>`
 }
 if(t.key==='dd'||t.key==='rumble'||timeTrial||t.key==='star'||t.key==='blast'){
   actions+='<button class="btn primary" id="recording">'+(timeTrial?'Watch SETA’s time trial':'Watch Miyamoto and the 64DD')+'</button>'
 }
 if(episode!==undefined){
   actions+='<button class="btn '+(actions?'':'primary')+'" id="stadium-screening">Watch 64 Mario Stadium · '+stamp(episode)+'</button>'
 }
 if(t.still){
   const chapter=chapters[cue]
   const [,,,which=0]=chapter||[]
   const print=printSources(t)
   const still=posterCredit(t.still,headline)
   const length=sequenceFor(t.still).length
   const source=reels[cue]
   const individual=!!source?.primary
   const type=individual?(source.label||'Later gameplay recording'):source?.credit?(source.stills?'Promo and '+source.stills.length+' stills':'Silent promo'):chapter?(which?'TV report':'Preview tape'):length===1?'Printed still':length+' printed frames'
   const seconds=chapter?reels[cue].excerpt[0]:null
   const credit=cue==='mother'?link(sources.tv[1]+'?start=642',sources.tv[0])+link(source.url,source.credit):source?.credit?link(recordingURL(source),source.credit):chapter?link(clips[which][1]+'?start='+Math.floor(seconds),clips[which][2]+' · '+stamp(seconds)):link(still.url,still.name+' · '+still.ref)
   const pages=print.slice(individual?0:1).map(item=>link(item.url,item.name+' · '+item.ref)).join('')
   detail+='<figure><img width="152" src="'+pathFor(t.still)+'" alt="Archival frame of '+headline+'"><figcaption><small>'+type+'</small><p>'+headline+'</p>'+credit+'</figcaption></figure>'
   if(source?.source==='stadium'){
     detail+='<p class="note">This CRT plays '+cutTimes(source)+' from the 28 November broadcast with its original TV audio. The voices belong to the program. The theater shows the full episode.</p>'
   }else if(individual){
     detail+='<p class="note">The CRT plays '+cutTimes(source)+' from this recording'+(source.narrated?' with its original narration':'')+'. The exact game build shown here in 1996 is unverified.</p>'
   }else if(chapter){
     actions+='<button class="btn '+(actions?'':'primary')+'" id="screening">Watch in the theater</button>'
     const note=cue==='mother'?null:cue==='zelda'?'This 8.5-second transfer has no audio. For the broadcast with sound, watch the Japanese report in the theater.':which?'The CRT retains the Japanese TV commentary. Watch the full segment in the theater.':'The footage comes from a Japanese preview tape. The exact feed at this station is unknown.'
     if(note)detail+='<p class="note">'+note+'</p>'
   }else{
     detail+='<p class="note">'+(length>1?'This screen cycles through period screenshots. The sequence and timing are reconstructed.':'Only one verified picture is available for this screen. It stays still.')+'</p>'
   }
   if(retail){
     detail+='<p class="note">On request, this CRT plays '+link(watchURL(retail),retail.author+'’s recording')+' of the Japanese Game Boy release on YouTube. Choose 1996 stills to return to the printed images.</p>'
   }
   if(shopTime){
     actions+='<button class="btn primary" id="shop-tape">Shop tape on CRT · '+stamp(shopTime)+'</button>'+
       '<button class="btn" id="shop-full" aria-label="Play the full shop tape from the beginning on this CRT">Full tape</button>'
     detail+='<p class="note">This game appears at '+stamp(shopTime)+' in a four-game '+link(shopURL+'&t='+shopTime+'s','shop tape from 1996')+'. If the YouTube chapter stalls, try Full tape or choose '+(source?'Local clip':'1996 stills')+' below the player. There’s also a '+link(sources.shopMirror[1],'Niconico transfer')+'. The show’s exact edit is unknown.</p>'
   }
   if(pages)detail+='<div class="paper-links">'+pages+'</div>'
 }
 const release=releaseFor(t)
 const context=release&&t.key!=='corner'?'<p class="station-note">'+stationNote(t)+'</p>':''
 const extra=(actions?'<div class="row">'+actions+'</div>':'')+context+detail
 const releaseLinks=release?'<div class="references">'+link(release.source,'Release history')+
   (release.extraSource?link(release.extraSource,'Additional release record'):'')+
   (release.retrospective?link(release.retrospective.url,release.retrospective.title):'')+'</div>':''
 const playRetail=retail?'<button type="button" class="btn primary" id="retail-tape">Watch retail footage on this CRT · YouTube</button>':''
 show(title(label,headline)+gameHistory(t,chip,release)+playRetail+'<div class="evidence"></div>'+extra+
   '<details class="reading"><summary>Sources and further reading</summary>'+releaseLinks+refs(readingFor(t))+'</details>','exhibit')
 gallery($('.evidence'),t)
 if($('#recording'))$('#recording').onclick=()=>{room=timeTrial?'stage':'press';film=timeTrial?tvFilm:panelFilm;seat=defaultSeat;sit(timeTrial?402:0)}
 if($('#stadium-screening'))$('#stadium-screening').onclick=()=>{
   room='stage';film=stadiumFilm;seat=defaultSeat
   if(t.key==='tournament')sit(episode,null,null,{...films[film],excerpt:'stadium-tournament',poster:'stadium-76.2'})
   else sit(episode,stadiumExcerpt(t))
 }
 if(retail)$('#retail-tape').onclick=()=>sit(0,null,screens.find(s=>s.id===t.still),retail)
 if($('#shop-tape')){
   const screen=screens.find(s=>s.id===t.still)
   const tape=films[shopFilm]
   $('#shop-tape').onclick=()=>sit(shopTime,null,screen,{...tape,name:headline+' · 1996 shop tape',end:shopEnds[gameID]})
   $('#shop-full').onclick=()=>sit(0,null,screen,tape)
 }
 if($('#screening'))$('#screening').onclick=()=>{room='stage';film=chapters[cue][3]?tvFilm:0;seat=defaultSeat;sit(reels[cue].reportStart??chapters[cue][1],cue)}
 if($('#photo')){
   const input=$('#photo')
   input.onchange=async ()=>{
     const file=input.files[0]
     if(!file)return
     let pic
     try{
       pic=await createImageBitmap(file,{imageOrientation:'from-image'})
       if(!dialog.open||!input.isConnected||input.files[0]!==file)return
       const size=Math.min(pic.width,pic.height)
       const face=document.createElement('canvas')
       face.width=face.height=512
       face.getContext('2d').drawImage(pic,(pic.width-size)/2,(pic.height-size)/2,size,size,0,0,512,512)
       photoCube.setPhoto(face)
       close()
     }catch{
       if(dialog.open&&input.isConnected&&input.files[0]===file&&!input.nextElementSibling?.matches('[role="alert"]'))
         input.insertAdjacentHTML('afterend','<p role="alert">Choose a JPEG, PNG or WebP picture.</p>')
     }finally{pic?.close()}
   }
   $('#reset').onclick=()=>{photoCube.setPhoto();close()}
 }
}
$('#action').onclick=inspect
function program(){
 const press=room==='press'
 const order=press?[panelFilm,3,stadiumFilm,tvFilm,floorFilm,0,1,2,shopFilm]:[tvFilm,stadiumFilm,0,shopFilm,1,2,floorFilm,panelFilm,3]
 const roomNote=`<p class="note">${press?'The six places at the table follow the press photographs. The room location and seating are estimated.':'This stage hosted the public tournament. The film program and audience seating are additions to the reconstruction.'} Full videos require a connection to the host.</p>${comparison(room)}`
 const choices=order.map(i=>{
   const {name,type,duration}=films[i]
   const label=`${name}<small>${type} · ${duration}</small>`
   return `<button data-film="${i}" class="${!touch&&film===i?'active':''}">${label}</button>`
 }).join('')
 const list=`<div class="list">${choices}</div>`
 if(touch){
   const notes=order.map(i=>`<p class="note"><strong>${films[i].name}</strong> ${films[i].desc}</p>`).join('')
   show(title(rooms[room].name,'Choose a program')+list+
     `<details><summary>Program notes and sources</summary>${roomNote}${notes}</details>`,'quick-program')
   // Start playback inside the tap so mobile browsers see the user gesture.
   main.querySelectorAll('[data-film]').forEach(el=>el.onclick=()=>{
     film=Number(el.dataset.film)
     seat=defaultSeat
     sit()
   })
   return
 }
 show(title(rooms[room].name+'  /  Curated screenings','Take a seat')+list+`
 <p id="synopsis">${films[film].desc}</p>
 <h3>Row</h3><div class="seats">${[0,1,2,3,4].map(n=>`<button class="${n===seat?'selected':''}" data-seat="${n}">${'ABCDE'[n]}</button>`).join('')}</div>
 <div class="row"><button class="btn primary" id="sit">${films[film].type==='Reading'?'Read panel notes':'Watch from row '+'ABCDE'[seat]}</button></div>
 ${roomNote}`)
 main.querySelectorAll('[data-film]').forEach(el=>el.onclick=()=>{film=+el.dataset.film;program()})
 main.querySelectorAll('[data-seat]').forEach(el=>el.onclick=()=>{seat=+el.dataset.seat;program()})
 $('#sit').onclick=()=>sit()
}
function slide(i){
 const [who,subject,body]=slides[i]
 $('#projection').innerHTML=`<div class="slide"><small>${i+1} / ${slides.length} · ${who}</small><h2>${subject}</h2><p>${body}</p><div class="row">${i?'<button class="btn" id="prev">← Back</button>':''}<button class="btn primary" id="next">${i+1<slides.length?'Next →':'Return to program'}</button></div></div>`
 if(i)$('#prev').onclick=()=>slide(i-1)
 $('#next').onclick=()=>i+1<slides.length?slide(i+1):changeFilm()
}
function sit(from=0,chapter=null,screen=null,f=films[film]){
 close();release()
 returnTo=[pos.x,pos.z,yaw,pitch]
 watching=true;hud.hidden=true;$('#theater').hidden=false
 audio.mix(0)
 closeup=screen
 $('#theater').classList.toggle('closeup',!!screen)
 $('#leave').firstChild.textContent=screen?'Back to aisle ':'Stand up '
 $('#program').hidden=!!screen
 const alternate=$('#local-cut')
 alternate.hidden=!screen
 alternate.textContent=screen?.chapter?'Local clip':'1996 stills'
 alternate.onclick=null
 const describe=label=>$('#bar span').textContent=(screen?'':'Row '+'ABCDE'[seat]+'  /  ')+label
 describe(f.name)
 pitch=0
 if(screen){
   pos.copy(screen.p).addScaledVector(screen.n,.86*screen.width)
   yaw=Math.atan2(screen.n.x,screen.n.z)
 }else{
   const pose=seatPose(room,seat)
   pos.set(pose.x,1.24,pose.z);yaw=pose.yaw
 }
 resize()
 const start=Math.floor(from||f.start||0)
 const url=f.url||'https://www.youtube.com/watch?v='+f.id
 const source=$('#bar a')
 const originalURL=f.stream&&from?url+'?start='+start:f.id&&from?url+'&t='+start+'s':url
 source.href=originalURL
 source.textContent=screen?'YouTube ↗':'Source ↗'
 if(f.stream){
 stopStream=archiveScreen($('#projection'),f,from,chapter,describe)
 }else if(f.id){
 const container=$('#projection')
 const tape=()=>{
   stopStream?.()
   stopStream=null
   container.replaceChildren(youtubePlayer({...f,start},f.name))
   describe(f.name)
   source.href=originalURL
   if(screen){
     source.textContent='YouTube ↗'
     alternate.textContent=screen.chapter?'Local clip':'1996 stills'
     alternate.onclick=()=>{
       alternate.onclick=tape
       alternate.textContent=retailFor(screen.id)?'Retail footage':'Shop tape'
       source.textContent='Source ↗'
       stopStream=cabinetCut(container,screen,describe,url=>source.href=url)
       resize()
     }
     resize()
   }
 }
 tape()
 }else slide(0)
}
function stand(){
 stopStream?.();stopStream=null
 $('#projection').replaceChildren()
 closeup=null
 $('#local-cut').onclick=null
 watching=false;hud.hidden=false;$('#theater').hidden=true
 visit(returnTo);resize()
}
function changeFilm(){stand();program()}
$('#leave').onclick=stand;$('#program').onclick=changeFilm
$('#sound').onclick=()=>{
 ambient=!ambient
 if(ambient){audio.unlock();tv.activate()}
 else{audio.mix(0);tv.update(false,false)}
 const el=$('#sound')
 el.title=ambient?'Mute sound (V)':'Enable sound (V)'
 el.setAttribute('aria-pressed',String(ambient))
 el.setAttribute('aria-label',el.title)
 el.innerHTML='<i data-lucide="'+(ambient?'volume-2':'volume-x')+'"></i>';icons()
}
function fullscreen(){
 if(document.fullscreenElement)document.exitFullscreen()
 else document.documentElement.requestFullscreen?.().catch(()=>{})
}
$('#full').onclick=fullscreen
let drag=null,thumb=null
const turn=(x,y,s)=>{
 yaw-=x*s;pitch=T.MathUtils.clamp(pitch-y*s,-1.36,1.36)
}
function lookTip(message){
 const el=$('#lockTip')
 clearTimeout(tipTimer)
 el.textContent=message
 el.hidden=false
 tipTimer=setTimeout(()=>el.hidden=true,2300)
}
function unavailable(){
 if(!pendingLock||locked()||watching||dialog.open)return
 pendingLock=false
 // A browser or embedding frame can disallow native pointer lock. Use
 // button-free movement inside the viewport, still released with Escape.
 fallbackLook=true
 hud.classList.add('captured','walking')
 lookTip('Mouse lock unavailable here. Move to look. Press ESC to stop.')
}
function captureMouse(){
 if(locked()||fallbackLook||pendingLock)return
 canvas.focus({preventScroll:true})
 pendingLock=true
 if(!canvas.requestPointerLock){unavailable();return}
 try{canvas.requestPointerLock()?.catch(unavailable)}catch{unavailable()}
}
// Keep the lock request in the Start gesture, just like a click in the hall.
function welcome(){
 show(`<h2><img src="./signs/spaceworld96.svg" alt="Nintendo 64 Space World ’96" width="358" height="84"></h2>
 <div class="eyebrow">Makuhari Messe · Nov 22–24, 1996</div>
 <p>This is a virtual re-creation of the Space World '96 expo in Japan. It was built from videos, magazine clippings, and eyewitness accounts of the show. You can walk around and experience it like you were there! You can also interact with each game to learn more information about it and see the source material.</p>
 <div class="welcome-actions"><button class="btn primary" id="start" autofocus>Start <span aria-hidden="true">▶</span></button></div>`,'welcome')
 $('.welcome-actions').prepend(languagePicker())
 $('#start').onclick=e=>{
   close()
   if(e.pointerType==='mouse'||(!e.pointerType&&matchMedia('(pointer:fine)').matches))captureMouse()
   tv.activate()
 }
}
canvas.onpointerdown=e=>{
 if(e.button!==0||watching||dialog.open||drag)return
 tv.activate()
 if(e.pointerType==='mouse'){
   if(quiet){interfaceMode(false);return}
   captureMouse()
   return
 }
 $('#swipe').hidden=true
 drag={x:e.clientX,y:e.clientY,id:e.pointerId,travel:0}
 canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 drag.travel+=Math.abs(dx)+Math.abs(dy)
 turn(dx,dy,.005)
 drag.x=e.clientX;drag.y=e.clientY
}
canvas.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return
 if(drag.travel<6&&quiet)interfaceMode(false)
 drag=null
}
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
document.addEventListener('mousemove',e=>{
 if((locked()||fallbackLook)&&!watching&&!dialog.open)turn(e.movementX,e.movementY,.00215)
})
document.addEventListener('pointerlockchange',()=>{
 if(locked()){
   if(!pendingLock||watching||dialog.open){document.exitPointerLock();return}
   pendingLock=false
   fallbackLook=false
   hud.classList.add('captured','walking')
   lookTip('Press ESC to exit mouse lock')
 }else{
   resetLook()
   keys.clear()
 }
})
document.addEventListener('pointerlockerror',unavailable)
stick.oncontextmenu=e=>e.preventDefault()
stick.onpointerdown=e=>{
 e.preventDefault()
 if(thumb!==null)return
 tv.activate();thumb=e.pointerId;stick.setPointerCapture(thumb);stick.onpointermove(e)
}
stick.onpointermove=e=>{
 if(thumb!==e.pointerId)return
 const r=stick.getBoundingClientRect(),radius=r.width*.33
 const dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2
 const scale=Math.max(radius,Math.hypot(dx,dy))
 joy.x=dx/scale;joy.y=dy/scale
 stick.firstElementChild.style.transform='translate('+joy.x*radius+'px,'+joy.y*radius+'px)'
}
stick.onlostpointercapture=()=>{thumb=null;joy.x=joy.y=0;stick.firstElementChild.style.transform=''}
window.addEventListener('blur',release)
window.addEventListener('keydown',e=>{
 if(e.code==='Escape'&&(locked()||fallbackLook||pendingLock)){
   release()
   return
 }
 if($('#viewer').open)return
 if(dialog.open){
   if(e.target instanceof HTMLInputElement)return
   if(!e.repeat&&((e.code==='KeyM'&&dialog.className==='map')||(e.code==='KeyE'&&dialog.className==='exhibit')))close()
   return
 }
 if(watching){if(e.code==='Escape'&&!document.fullscreenElement)stand();return}
 if(e.metaKey||e.altKey||e.ctrlKey||e.repeat)return
 if(e.code==='KeyI'){interfaceMode(!quiet);return}
 if(quiet&&e.code==='Escape')interfaceMode(false)
 keys.add(e.code)
 if(e.code==='KeyM')openMap()
 if(e.code==='KeyH')help()
 if(e.code==='KeyF')fullscreen()
 if(e.code==='KeyE')inspect()
 if(e.code==='KeyV')$('#sound').click()
 if(e.code.startsWith('Arrow')||/^Key[WASD]$/.test(e.code))tv.activate()
})
window.addEventListener('keyup',e=>keys.delete(e.code))
const down=(...codes)=>Number(codes.some(c=>keys.has(c)))
const readPad=gamepadReader()
const hints=$('#hints')
const defaultHints=[...hints.children]
let padMoving=false,padIndex,padTimer
function padChanged(pad,message){
 padIndex=pad?.index??null
 padMoving=false
 readPad(null)
 document.body.classList.toggle('gamepad',!!pad)
 $('#action kbd').textContent=pad?'A':'E'
 $('#leave kbd').textContent=pad?'B':'Esc'
 if($('#start span'))$('#start span').textContent=pad?'Ⓐ':'▶'
 if(pad){
   hud.classList.remove('walking')
   hints.innerHTML='<span><kbd>L</kbd> Move</span>'+
     (pad.axes.length>=4?'<span><kbd>R</kbd> Look</span>':'')+
     '<span><kbd>A</kbd> Interact</span><span><kbd>B</kbd> Back</span>'
 }else hints.replaceChildren(...defaultHints)
 const tip=$('#padTip')
 clearTimeout(padTimer)
 tip.hidePopover?.()
 tip.textContent=message
 tip.hidden=false
 tip.showPopover?.()
 padTimer=setTimeout(()=>{tip.hidePopover?.();tip.hidden=true},2300)
}
function pollPad(){
 let pad
 try{
   const pads=navigator.getGamepads?.()
   pad=pads?.find(p=>p?.connected&&p.index===padIndex)??pads?.find(p=>p?.connected)
 }catch{
   // Embedded pages can be denied access by Permissions Policy.
   return null
 }
 // The first poll runs after the welcome dialog enters the top layer.
 if(padIndex===undefined&&!pad)padIndex=null
 if((pad?.index??null)!==padIndex){
   padChanged(pad,!pad?'Gamepad disconnected':padIndex===undefined?'Gamepad detected':'Gamepad connected')
 }
 const input=readPad(pad)
 if(!input||document.hidden||!document.hasFocus())return null
 if(input.back){
   if($('#viewer').open)$('#viewer').close()
   else if(dialog.open)close()
   else if(watching)stand()
   else if(quiet)interfaceMode(false)
   else release()
   return null
 }
 if(input.pressed){
   if($('#viewer').open)return null
   if(dialog.open){
     if(dialog.classList.contains('welcome')){close();tv.activate()}
     else (main.querySelector('#sit')||main.querySelector('[data-film]'))?.click()
   }else if(watching)$('#projection #next')?.click()
   else inspect()
   return null
 }
 return input
}
function walk(dt,pad){
 const moving=!!(pad&&(pad.x||pad.z||pad.lookX||pad.lookY))
 if(moving&&!padMoving)tv.activate()
 padMoving=moving
 if(pad)turn(pad.lookX,pad.lookY,dt*1.88)
 yaw+=dt*1.88*(down('ArrowLeft')-down('ArrowRight'))
 const x=down('KeyD')-down('KeyA')+joy.x+(pad?.x??0)
 const z=down('KeyS','ArrowDown')-down('KeyW','ArrowUp')+joy.y+(pad?.z??0)
 if(!x&&!z)return
 hud.classList.add('walking')
 const d=dt*(down('ShiftLeft','ShiftRight')?fastSpeed:walkSpeed)/Math.max(1,Math.hypot(x,z))
 const dx=d*(Math.cos(yaw)*x+Math.sin(yaw)*z),dz=d*(Math.cos(yaw)*z-Math.sin(yaw)*x)
 if(clear(pos.x+dx,pos.z,obstacles))pos.x+=dx
 if(clear(pos.x,pos.z+dz,obstacles))pos.z+=dz
}
let prev=performance.now(),lastMap=''
function frame(now,pad){
 const dt=Math.min(.065,(now-prev)/1000);prev=now
 if(budget.observe(now,watching||dialog.open||document.hidden))resize()
 if(watching&&!redraw)return
 redraw=false
 if(!watching&&!dialog.open){
 walk(dt,pad)
 const mapKey=[pos.x,pos.z,yaw].join(',')
 if(lastMap!==mapKey){
 drawMini(mini,pos.x,pos.z,yaw)
 $('#mini b').textContent=zone(pos.x,pos.z)
 lastMap=mapKey
 const next=nearest(targets,pos,yaw)
 if(current!==next){
 current=next;$('#action').hidden=!current
 if(current)$('#action span').textContent=['stage','press'].includes(current.key)?'Take a seat':current.displayTitle||current.title
 }
 }
 }
 camera.rotation.set(pitch,yaw,0,'YXZ')
 camera.updateMatrixWorld()
 updateBatches(camera)
 const proximity=tv.update(ambient&&!dialog.open,watching||document.hidden,narration)
 if(!watching){photoCube.draw(renderer,now,camera);animateScreens(camera,now,tv.buffering())}
 audio.mix(crowdGain(ambient&&!watching&&!document.hidden,dialog.open,zone(pos.x,pos.z)==='Press room',proximity))
 renderer.render(scene,camera)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)tv.update(false,true)})
frame(prev)
$('#load').hidden=true
renderer.setAnimationLoop(now=>frame(now,pollPad()))
if(location.hash==='#games')openGames()
else if(!location.hash)welcome()
