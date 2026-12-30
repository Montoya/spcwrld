import {archive,illustration,figure,ads} from './printing.js'
import {booths} from './plan.js'
import {games} from './catalogue.js'
import {places,floorMap} from './wayfinding.js'
import {watchURL} from '../src/recordings.js'
import {films,gallery,footage} from './footage.js'

export {films}
const guide='https://www.virtual-boy.com/magazines/famitsu/famicom-space-world-95-official-guidebook/'
const jugemu='https://files.virtual-boy.com/magazine/974403/jugemu-no.10-february-1996-page-65-scaled.jpg'
const vg='https://www.ninretro.de/special-s178.html'
const journal='https://groups.google.com/g/z-netz.freizeit.consolen/c/u-_DLpBBB_8'
const vb='https://www.virtual-boy.com/interviews/hideyuki-nakanishi/'
const shows='https://www.gamezero.com/team-0/articles/industry/shoshinkai_1995/nu64-1.html'
const link=(href,text)=>`<a href="${href}" target="_blank" rel="noopener">${text} ↗</a>`
const jump=(key,text)=>`<button data-go="${key}" class="primary">${text} →</button>`
const name=key=>places.find(p=>p.key===key)?.name
const head=(tag,title)=>`<small>${tag}</small><h1 id="title">${title}</h1>`
const select=(key,text)=>`<button data-panel="${key}">${text}</button>`
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')

export const plates=[
 ['overlook','Looking across Makuhari','entrance','Nintendo Power 80 • p. 20','Rows of publisher booths sit below a second layer of suspended signs. Look up as you cross the central aisle to find the long blue pennants.','https://superluigibros.com/nintendo-power-80-super-mario-64-preview/'],
 ['bank','The first Nintendo 64s','n64','Video Games • January 1996','The long dark bank of monitors and pale blue carpet come from this photograph. The German report counted 100 units. The spacing and split between the two playable demos are estimates.',vg],
 ['rail','Waiting for a turn','game/mario-64','Video Games • January 1996','On public days a turn at a demo unit lasted about five minutes. Slanted white instruction cards and a waist-high rail run along the front of the consoles.',vg],
 ['case','Under acrylic','hardware','Video Games • January 1996','This display held a console with an empty slot. The gray controller and loose cartridge sat in front, with a printed control guide on the right. The working consoles in the demo rows used taller cartridges.',vg],
 ['controllers','The controller survey','colors','Jugemu 10 • p. 65','Visitors were asked to choose a controller color. This photograph shows seven samples. A Nintendo of America employee’s diary describes six colors planned for sale. The reconstruction follows the photograph.',jugemu],
 ['zones','Flags over the consoles','n64','Jugemu 10 • p. 65','Compare the black monitor banks in the N64 area with the seated Super Famicom stations. The lower photographs show XBAND, Virtual Boy and Satellaview. Jugemu places the modem beside Human’s wrestling demonstration.',jugemu],
 ['virtual-boy','A line of red viewfinders','vb','Dengeki Super Famicom • January 1996, p. 46','Designer Hideyuki Nakanishi remembered about ten Virtual Boys showing Bound High! in the Symbolic Zone. Each player looked into a private display beneath the illuminated nameplate.','https://files.virtual-boy.com/dengeki-sfc-1-519-96-no.-1-page-46.jpg'],
 ['lectern','Opening day','theater','Jugemu 10 • p. 65','On Friday, November 24, Hiroshi Yamauchi spoke from a white lectern. The guide marks 1,400 seats for this day. In the reconstruction you can return for the speech throughout your visit.',jugemu],
 ['plan-2','Hall 2 • The lecture hall','theater','Official guidebook • Floor plan','The left page has five straight seating banks and two angled sections. Below the central aisle, the Symbolic Zone groups Super Famicom, Game Boy and Virtual Boy. North points down.',guide],
 ['plan-1','Hall 1 • The new console','n64','Official guidebook • Floor plan','The guide marks the outline of the Nintendo 64 corner. It also shows the two banks of Satellaview desks and the common area for smoking and business meetings.',guide]
]
export function plate(i){
 const [file,title,key,credit,note,url]=plates[i]
 return head('Photo archive &nbsp; / &nbsp; '+(i+1)+' of '+plates.length,title)+
 `<section class="spread"><figure><img src="${archive(file)}" alt="${title}"></figure><article>
 ${link(url,credit)}<p>${note}</p>${file==='controllers'?link(journal,'Show diary'):file==='virtual-boy'?link(vb,'Developer interview'):''}
 <div class="choices">${jump(key,'Visit exhibit')}</div></article></section>
 <footer>${select('photo/'+(i+plates.length-1)%plates.length,'← Previous')}${select('guide','Show guide')}${select('photo/'+(i+1)%plates.length,'Next →')}</footer>`
}

export function screening(i){
 const film=gallery[i]
 const chapters=film.chapters?.map(([start,label])=>{
   const time=Math.floor(start/60)+':'+String(start%60).padStart(2,'0')
   return `<a href="${watchURL({id:film.id,start})}" data-cue="${start}" target="_blank" rel="noopener"><bdi dir="ltr">${time}</bdi> <span>${label}</span></a>`
 }).join('')
 return head('Film gallery &nbsp; / &nbsp; '+(i+1)+' of '+gallery.length,film.title)+
 `<div class="viewer"></div>
 <div class="credit">${film.detail} ${link(watchURL(film),'YouTube')}</div>
 ${chapters?`<div class="chapters">${chapters}</div>`:''}
 <footer>${select('film/'+(i+gallery.length-1)%gallery.length,'← Previous')}${select('guide','Show guide')}${select('film/'+(i+1)%gallery.length,'Next →')}</footer>`
}
export function guidebook(){
 return head('第7回初心会ソフト展示会 &nbsp; / &nbsp; Chiba, Japan','Famicom Space World ’95')+
 `<p>On November 24, Nintendo presented its new console to the trade. Over the weekend, visitors could try two of its games. Across the hall, the Super Famicom, Game Boy and Virtual Boy still had a show of their own.</p>
 <div class="choices">${select('footage','▶ Games with footage')}${select('map','Search 164 titles')}${select('photo/8','Original floor plan')}</div>
 <h2>Film gallery</h2>
 <div class="gallery reels">${gallery.map(({cover,title},i)=>`<button data-panel="film/${i}"><img src="${archive(cover)}" alt=""><span>${title}</span></button>`).join('')}
 <button data-go="theater">Visit lecture hall →</button></div>
 <h2>From the show floor</h2>
 <div class="gallery">${plates.slice(0,8).map(([img,title],i)=>`<button data-panel="photo/${i}"><img src="${archive(img)}" alt="">${title}</button>`).join('')}</div>
 <details><summary>How the exhibition was reconstructed</summary>
 <p>The printed guide gives us 52 numbered stands and 150 software listings, plus 17 selections in the Symbolic Zone. The map retains the guide’s orientation and the empty space between facing islands. Photographs informed the overhead banners, console hardware, seats and lighting. We estimated the interiors, most publisher signs, visitors and station assignments. Some logos come from the project’s 1996 sign collection.</p>
 <p>Inspect a monitor marked ▶ for a preview, a TV segment or a recording from the floor. The monitors use period illustrations and title cards between screenings. “Playable” describes the 1995 event. The crowd, ambient recording and extra screenings bring several days together.</p>
 <p>${link(guide,'Official guide • scans by myhand')} · ${link(shows,'Game Zero reporting')} · ${link(journal,'Show diaries')} · ${link(vb,'Bound High! interview')} · ${link('https://www.virtual-boy.com/events/famicom-space-world-95/videos/','Video archive')}</p>
 <p>Independent historical reconstruction. The exhibits and recordings belong to their respective owners. Trade show ambience by gchase, CC0. ${link((import.meta.env?.BASE_URL||'/')+'NOTICE.txt','Credits and licenses')}</p></details>`
}
export function directory(pos,yaw,filter='All'){
 return head('Halls 2 &amp; 1 &nbsp; / &nbsp; Makuhari Messe','Floor map')+
 `<div class="atlas"><div class="map">${floorMap(pos,yaw)}<small>Choose a zone or numbered stand</small></div>
 <div class="find"><input type="search" id="query" placeholder="Find a game or booth…" aria-label="Find a game or booth">
 <div class="filter">${['All','N64','SFC','GB','VB','BS','Footage'].map(v=>`<button data-filter="${v}" aria-pressed="${v===filter}">${v}</button>`).join('')}</div>
 <section id="matches"></section></div></div>`
}
const allGames=games.slice().sort((a,b)=>a.title.localeCompare(b.title))
const aliases={
 'pocket-monsters':'pokemon ポケモン', 'kirby-64':'Kirby Ball 64', 'rockman-x3':'Mega Man X3',
 'kirby-super-star':'Kirby Super Star', 'mario-kart-64':'Mario Kart 64', 'blast-dozer':'Blast Corps',
 'phantasia':'Tales of Phantasia', 'dragon-quest-6':'Dragon Quest 6'
}
const hardware={N64:'Nintendo 64 ニンテンドウ64',SFC:'Super Famicom スーパーファミコン SNES',
 GB:'Game Boy ゲームボーイ',VB:'Virtual Boy バーチャルボーイ',BS:'Satellaview サテラビュー'}
export function matches(query,platform){
 const norm=s=>s.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}\u3099\u309a]/gu,'')
 const q=norm(query)
 const row=(id,title,tag,video)=>`<button data-go="${id}"><small>${tag}</small>${escape(title)}${video?'<b aria-label="Footage available" title="Footage available">▶</b>':'<b>→</b>'}</button>`
 const placesFound=places.filter(p=>(platform==='All'||(p.key==='bs'&&(platform==='Footage'||platform==='BS')))&&
   norm([p.name,p.booth?.jp,p.booth?.id,p.key==='bs'?'サテラビュー Panel de Pon パネルでポン':''].join(' ')).includes(q))
 const titles=allGames.filter(g=>(platform==='All'||platform===g.platform||(platform==='Footage'&&footage[g.id]))&&
   norm([g.title,g.jp,g.id,g.platform,g.publisher,g.booth||'',aliases[g.id],hardware[g.platform],g.booth?'':'任天堂'].join(' ')).includes(q))
 return placesFound.map(({key,name,booth})=>row(key,name,booth?'#'+booth.id:'Area',key==='bs')).join('')+
   titles.map(g=>row('game/'+g.id,g.title,g.platform,footage[g.id])).join('')||'<p>No matches in this catalogue.</p>'
}
function media(g,fig){
 const still=`<figure>${fig?'<canvas id="detail" width="480" height="360" aria-label="Archival illustration"></canvas>':'<strong>BS • 18:00</strong>'}</figure>`
 const clips=footage[g.id]
 if(!clips)return still
 return `<div class="media">
 ${still}<div class="viewer" hidden></div>
 <div class="choices">${clips.map((c,i)=>`<button data-clip="${i}" class="${i?'':'primary'}" aria-pressed="false">▶ ${c.title}</button>`).join('')}
 <button data-clip="still" hidden>Show still</button></div>
 <div class="credit"><span>${clips[0].credit}</span> ${link(watchURL(clips[0]),'YouTube')}</div>
 </div>`
}
export function exhibit({game:g,key}){
 if(g.report)return head('Famicom Space World ’95',g.report.title)+`<section class="spread">
 <div class="media"><div class="viewer"></div>
 <div class="credit">${g.report.detail} ${link(watchURL(g.report),'YouTube')}</div></div>
 <article><h2>Panel de Pon</h2><p>Visitors play head-to-head at the Satellaview booth in this Japanese TV report from Makuhari.</p>
 <small>On the broadcast schedule</small><h2>${g.title}</h2><p>${g.note}</p>
 ${link(g.url,'Guidebook p. 37')}<div class="choices">${select('guide','Show guide')}${select('map','Floor map')}</div></article></section>`
 const special=['sfc','gb','vb'].includes(key)
 const publisher=booths.find(p=>p.id===g.booth)
 const label=key==='publisher'?'Stand '+g.booth+' &nbsp; / &nbsp; '+publisher.name:special?'Symbolic Zone':name(key)
 const same=games.filter(o=>o.booth===g.booth&&g.booth!==0&&o!==g)
 const fig=figure(g,special)
 const related=g.id==='fire-pro'?jump('xband','Next door · XBAND'):publisher&&key!=='publisher'?jump('game/'+g.id,'Stand '+g.booth):
   g.symbolic&&key==='publisher'?jump('symbol/'+g.id,'Symbolic Zone'):
   g.platform==='BS'&&key!=='bs'?jump('satellite/'+g.id,'Satellaview'):''
 const page=special?g.symbolicPage:g.page
 const source=page?link(guide+'scans/?view='+page,'Guidebook p. '+page):''
 const ad=ads[g.id]
 return head(label,g.title)+`<section class="spread">
 ${media(g,fig)}
 <article><small>${g.platform} &nbsp; / &nbsp; ${g.format} in 1995</small><h2 lang="ja">${g.jp}</h2>
 <p>${g.note}</p>${source} ${!page||!g.url.endsWith('view='+page)?link(g.url,'Source'):''}
 <div class="choices">${related}${select('map','Floor map')}${footage[g.id]?select('footage','More games with footage'):''}</div></article></section>
 ${ad?`<details><summary>${g.id==="yamasa"?"See the dedicated pachislot controller":"View the original printed headline"}</summary><figure><img src="${archive(ad[0])}" alt="Guidebook detail from page ${ad[3]}"></figure>${link(guide+"scans/?view="+ad[3],"Guidebook p. "+ad[3])}</details>`:""}
 ${same.length?`<h2>Also at stand ${g.booth}</h2><div class="choices">${same.map(o=>jump('game/'+o.id,o.title)).join('')}</div>`:''}`
}
export function illustrateDetail(info){
 const canvas=document.querySelector('#detail')
 if(canvas)illustration(canvas.getContext('2d'),info.game,['sfc','gb','vb'].includes(info.key))
}
export function program(row){
 return head('November 24 &nbsp; / &nbsp; Lecture hall','Take a seat')+
 `<p>Game Zero preserved part of the opening address. The television coverage, floor report, interview and photographs are additional screenings for this reconstruction.</p>
 <label>Choose a row <select id="seat">${rowOptions(row)}</select></label>
 <div class="films">${films.map(({title,detail},i)=>`<button data-film="${i}"><b>▶</b><span>${title}<small>${detail}</small></span></button>`).join('')}</div>
 <small>Super Mario Stadium excerpts and photographs work offline. Use the YouTube link under the screen for the original recordings.</small>`
}
export function rowOptions(current){
 return Array.from({length:35},(_,i)=>`<option value="${i}" ${i===current?'selected':''}>${String(i+1).padStart(2,'0')}${i===0?' · Front':i===34?' · Back':''}</option>`).join('')
}
export function help(){
 return head('Visitor information','Exploring the show')+
 `<p>Step close to a monitor and inspect it. Look for ▶ to watch footage of the game. The map has a Footage filter, and the show guide collects longer films and photos. Take a seat in the lecture hall to watch on the big screen.</p>
 <dl>${[['Walk','WASD or left stick'],['Run','Hold Shift'],['Look','Drag, arrow keys or right stick'],['Capture mouse','Click the exhibition, Esc to release'],['Inspect or sit','E or gamepad A'],['Map / show guide','M / G'],['Ambience','V'],['Hide controls','I'],['Back','Esc or gamepad B']].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>
 <p>On touchscreens, use the thumbstick to walk and swipe anywhere else to look around.</p>
 <div class="choices">${select('crowd','Toggle visitors')}${select('hide','Hide controls')}${jump('n64','Return to entrance aisle')}</div>`
}
