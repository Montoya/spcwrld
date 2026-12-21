import test from 'node:test'
import assert from 'node:assert/strict'
import {clear,nearest,places,start} from '../src/navigation.js'
import {booths,sources} from '../src/archive.js'
import {existsSync,readFileSync} from 'node:fs'
import {showingFor} from '../src/showings.js'
import {releaseFor} from '../src/releases.js'
import {evidenceFor,imageURL,showingEvidence,stamp} from '../src/evidence.js'
import * as T from 'three'
import {behindWall,builder} from '../src/model.js'
import {loadFloor} from '../scripts/floor-model.mjs'
import {gameList,guidePages} from '../scripts/catalogue.mjs'
import {lineup,matches} from '../src/lineup.js'

const floor=loadFloor()
const {targets,obstacles,screens}=floor
const directory=lineup(floor)

test('the foldout has 27 numbered publishers with sources',()=>{
 assert.equal(new Set(booths.map(b=>b.id)).size,27)
 for(const t of targets)if(!['stage','press'].includes(t.info.key)){
 assert.ok(t.info.refs.length>0&&t.info.refs.every(id=>sources[id]))
 }
 assert.deepEqual([...new Set(screens.filter(s=>s.clip!==undefined).map(s=>s.clip))].sort(),[0,1])
})

test('all jump points clear the scenery and face the intended exhibit',()=>{
 const failures=[]
 for(const [i,[name,[x,z,yaw]]] of places.entries()){
 if(!clear(x,z,obstacles))failures.push(name+' inside object')
 const target=nearest(targets,{x,z},yaw)
 if(i>=6&&i<33&&target?.id!==i-5)failures.push(name+' facing '+target?.name)
 if(i>=33&&i!==41&&target?.key!==['kart','star','blast','sfc','gb','rumble','dd','press',null,'star','bass','reel','reel','sfc','corner','tournament'][i-33])failures.push(name+' wrong demo')
 if([1,2,5].includes(i)&&target?.key!==({1:'dd',2:'stage',5:'reel'})[i])failures.push(name+' not in range')
 }
 assert.deepEqual(failures,[])
})

test('the single-sided Nintendo bank has no inspection prompts through its back',()=>{
 const row=targets.filter(t=>Math.abs(t.z-21.74)<.001&&t.x>26)
 assert.equal(row.length,15)
 for(const {x,info} of row){
   assert.ok(clear(x,18.68,obstacles))
   assert.equal(nearest(targets,{x,z:18.68},Math.PI),undefined)
   assert.ok(clear(x,23.29,obstacles))
   assert.equal(nearest(targets,{x,z:23.29},0),info)
 }
 // Check other orientations too, including the diagonal display.
 for(const target of targets.filter(t=>t.info.still)){
   assert.ok(target.face,target.info.title)
   const {p,n}=target.face
   const behind={x:p.x-.1*n.x,z:p.z-.1*n.z}
   const look=Math.atan2(behind.x-target.x,behind.z-target.z)
   assert.notEqual(nearest([target],behind,look),target.info)
 }
})

test('each diagonal tube faces the outer aisle and has an accessible source panel',()=>{
 const corner=targets.filter(t=>t.info.key==='corner')
 assert.equal(corner.length,4)
 assert.deepEqual(corner.map(t=>t.info.chapter),['shadows','bond','yoshi','kirby'])
 for(const {info} of corner){
   const tube=screens.find(s=>s.id===info.still)
   assert.equal(info.platform,'video')
   assert.ok(info.text.includes('unknown'))
   assert.ok(tube.n.x<-.7&&tube.n.z<-.7)
   const eye=tube.p.clone().addScaledVector(tube.n,3.93)
   assert.ok(clear(eye.x,eye.z,obstacles))
   assert.equal(nearest(targets,eye,Math.atan2(tube.n.x,tube.n.z)),info)
 }
})
test('every documented starting picture maps to exactly one physical display',async()=>{
 const {allStills}=await import('../src/displays.js')
 assert.equal(screens.length,allStills.length)
 assert.deepEqual(new Set(screens.map(s=>s.id)),new Set(allStills))
})

test('all jumps connect to the start via walkable half-meter steps',()=>{
 const visited=new Set()
 const todo=[start]
 while(todo.length){
 const [x,z]=todo.pop(),k=x*1000+z
 if(visited.has(k)||!clear(x,z,obstacles))continue
 visited.add(k)
 for(const [dx,dz] of [[0,.5],[0,-.5],[.5,0],[-.5,0]])todo.push([x+dx,z+dz])
 }
 for(const [name,[x,z]] of places){
 const cell=Math.round(x*2)*500+Math.round(z*2)/2
 assert.ok(visited.has(cell),name+' is isolated')
 }
})
test('walls and seats stop the visitor',()=>{
 for(const [x,z] of [[56,0],[0,-45],[0,44],[-56,0],[-32.35,26],[14,21]]){
 assert.equal(clear(x,z,obstacles),false)
 }
})

test('one index entry per title across the hall, with both print and search aliases',()=>{
 assert.equal(directory.length,79)
 assert.deepEqual(['n64','sfc','gb'].map(system=>directory.filter(t=>t.system===system).length),[41,22,16])
 assert.equal(directory.filter(t=>t.video).length,21)
 assert.deepEqual(directory.filter(t=>t.uncertain).map(t=>t.name),['Mahjong 64','Pro Mahjong Kiwame 64'])
 assert.equal(new Set(directory.map(game=>game.slug)).size,directory.length)
 assert.equal(readFileSync('GAMES.md','utf8'),gameList(directory),'Run node scripts/catalogue.mjs to refresh the directory')
 for(const [query,expected] of [['earthbound 64','Mother 3'],['ocarina','Zelda 64'],['seTa rev','Rev Limit'],['ozumo','64 Ōzumō'],['shining','Shining Scorpion'],['Mischief Makers','Trouble Makers'],['Enix Yuke','Trouble Makers'],['トラブルメーカーズ','Trouble Makers']]){
   assert.deepEqual(directory.filter(t=>matches(t,query)).map(t=>t.name),[expected])
 }
 assert.equal(screens.length,265)
 assert.equal(screens.filter(s=>s.chapter).length,227)
 for(const [key,count] of [['scorpion',5],['snoopy',4],['tetris',1],['sugoroku',1],['vscollection',1],['nintama',1],['chinese',1]]){
   assert.equal(screens.filter(s=>s.chapter===key).length,count,key)
 }
 assert.ok(directory.every(game=>game.pose&&game.location&&game.media))
})

test('real station overlays connect their release notes and 1996 evidence to the right gallery',()=>{
 const titles=new Set()
 for(const {info:t} of targets){
   if(!t.still||t.chapter==='promo')continue
   const title=t.displayTitle||t.title
   titles.add(title)
   assert.ok(releaseFor(t)?.note,title)
   const record=showingFor(t)
   assert.ok(record?.note&&record.sources.length,title)
   const items=evidenceFor(t)
   const ids=new Set(items.map(item=>item.id))
   assert.equal(ids.size,items.length,title)
   for(const proof of showingEvidence(record)){
     assert.equal(new URL(proof.url).protocol,'https:',title)
     if(proof.id)assert.ok(ids.has(proof.id),title+' lacks '+proof.id)
   }
   for(const item of items){
     assert.ok(existsSync('public/'+imageURL(item)),title+' '+item.id)
     if(item.video)assert.ok(existsSync('public/'+(item.demo?'demos/':'references/')+item.video),item.video)
   }
 }
 assert.equal(titles.size,directory.length)
 assert.equal(stamp(8543.2),'2:22:23.2')
 assert.equal(stamp(337),'5:37')
})

test('published game list distinguishes 72 catalogue entries from seven additional displays',()=>{
 const listed=directory.filter(game=>guidePages.has(game.slug))
 assert.equal(guidePages.size,72)
 assert.deepEqual(['n64','sfc','gb'].map(key=>listed.filter(g=>g.system===key).length),[34,22,16])
 const extra=directory.filter(game=>!guidePages.has(game.slug))
 assert.ok(extra.every(game=>game.video))
 assert.deepEqual(extra.map(game=>game.slug),['goldeneye-007','kirbys-air-ride','mother-3','pro-wrestling-game','shadows-of-the-empire','yoshis-island-64','zelda-64'])
})

test('publisher revisions preserve duplicate placements, monitor order and uncertain formats',()=>{
 const row=id=>targets.filter(t=>t.info.id===id).sort((a,b)=>a.x-b.x).map(t=>t.info.displayTitle)
 assert.deepEqual(row(11),['Street Fighter Zero 2','Donald Duck in Maui Mallard','Pinocchio'])
 assert.deepEqual(row(12),['Dual Heroes','Super Bomberman 5','Soccer 64','Pro Wrestling Game'])
 assert.deepEqual(row(13),['Sugoroku Ginga Senki','64 Ōzumō','VS Collection'])
 assert.deepEqual(row(24),['Gunple','Dark Law','Shining Scorpion','Milandra','Pikiinya','Mini 4WD GB Let’s & Go!!'])
 assert.deepEqual(row(27),['Nintama Rantarō 3','Super Chinese Fighter GB'])
 assert.ok(directory.find(t=>t.name==='Pinocchio').locations.includes('Symbolic Zone'))
 assert.equal(directory.find(t=>t.name==='Pro Wrestling Game').showing.group,'unknown')
 for(const [index,name] of [[25,'Chameleon Twist'],[29,'Shining Scorpion']]){
   const [x,z,yaw]=places[index][1]
   assert.equal(nearest(targets,{x,z},yaw).displayTitle,name)
 }
})

test('the additional publisher screens preserve the original locations and the two listing-only titles',()=>{
 const booth=id=>targets.filter(t=>t.info.id===id).map(t=>t.info.displayTitle)
 assert.deepEqual(booth(23),['3D Shooting','3D Shooting'])
 assert.equal(booth(1).length,5)
 for(const [title,id,other] of [
  ['Mahō Seiki Eltale',4],['Pro Yakyū Nettō Puzzle Stadium',18],
  ['GeGeGe no Kitarō',19,'Symbolic Zone'],['Dragon Quest III',21,'Symbolic Zone'],
  ['Trouble Makers',21,'Nintendo previews']
 ]){
   assert.ok(booth(id).includes(title))
   const game=directory.find(g=>g.name===title)
   if(other)assert.ok(game.locations.includes(other))
   else assert.equal(game.showing.group,'unknown')
 }
 assert.ok(matches(directory.find(g=>g.name==='Mahō Seiki Eltale'),'Quest 64'))
 for(const [id,source] of [[1,'swguide-17'],[23,'swguide-19']]){
   const station=targets.find(t=>t.info.id===id)
   assert.ok(evidenceFor(station.info).some(e=>e.id===source))
 }
})

test('Athena separates the mapped booth and planned screening from a confirmed showing',()=>{
 const athena=targets.filter(t=>t.info.id===22)
 assert.equal(athena.length,1)
 const info=athena[0].info
 assert.equal(info.displayTitle,'Pro Mahjong Kiwame 64')
 assert.equal(showingFor(info).label,'Display unconfirmed')
 const ids=evidenceFor(info).map(e=>e.id)
 for(const id of ['swguide-8','swguide-16','fam11-49','mex97-30'])assert.ok(ids.includes(id))
})

test('each game link faces a visible, reachable screen on desktop and portrait phones',()=>{
 for(const aspect of [16/9,390/844]){
   const cam=new T.PerspectiveCamera(aspect>1?65:90,aspect,.045,158)
   for(const {pose:[x,z,yaw,pitch],name,still} of directory){
     assert.ok(clear(x,z,obstacles),name)
     const info=nearest(targets,{x,z},yaw)
     assert.equal(info?.displayTitle||info?.title,name)
     assert.equal(info.still,still)
     cam.position.set(x,1.67,z)
     cam.rotation.set(pitch,yaw,0,'YXZ')
     cam.updateMatrixWorld()
     floor.updateBatches(cam)
     const screen=screens.find(s=>s.id===still)
     assert.ok(screen.visible,name)
     const center=screen.p.clone().project(cam)
     assert.ok(Math.abs(center.x)<1&&Math.abs(center.y)<1&&center.z<1,name)
   }
 }
})

test('partial cover, gaps, tall displays and both sides of a wall remain safe',()=>{
 const walls=[{left:-2,right:2,bottom:0,top:3,z:0}]
 const eye=new T.Vector3(0,1.6,2)
 const hidden=(x,y,z,w=1,h=1,d=1)=>behindWall(new T.Box3().setFromCenterAndSize(new T.Vector3(x,y,z),new T.Vector3(w,h,d)),eye,walls)
 assert.ok(hidden(0,1,-2))
 assert.ok(!hidden(0,1,.15))
 assert.ok(!hidden(0,1,1))
 assert.ok(!hidden(0,3.9,-1,1,2))
 assert.ok(!hidden(-3.7,1,-2))
 assert.ok(!hidden(3.7,1,-2))
 eye.z=-2
 assert.ok(hidden(0,1,2))
 assert.ok(!hidden(0,1,-4))
 eye.z=0
 assert.ok(!hidden(0,1,-4))
})

test('near and distant hardware swap together even across material batches',()=>{
 const scene=new T.Scene(),b=builder(scene)
 const camera=new T.PerspectiveCamera(60,1,.045,100)
 for(const z of [0,-5])b.local(0,0,z,0,()=>{
   b.lod(12,()=>{
     b.box(0,0,0,1,1,1,'#fff')
     b.pole(0,.5,0,.1,.2,'#000')
   },()=>b.box(0,0,0,1,1,1,'!#fff'))
 })
 const update=b.bake()
 for(const [z,near] of [[3,2],[7,1],[12,0],[11,1],[6,2]]){
   camera.position.z=z
   camera.updateMatrixWorld()
   update(camera)
   const count=predicate=>scene.children.filter(m=>m.visible&&predicate(m)).reduce((n,m)=>n+m.count,0)
   assert.equal(count(m=>m.geometry.type==='CylinderGeometry'),near)
   assert.equal(count(m=>m.material.isMeshBasicMaterial),2-near)
   assert.equal(count(m=>m.geometry.type==='BoxGeometry'),2)
 }
})

test('the map and the scene keep hardware stops intact',()=>{
 const booths=screens.filter(s=>s.handheld)
 assert.equal(booths.length,5)
 // Tomy has the sloping monitor pairs from the footage, rather than
 // an extra freestanding Game Boy Pocket on a pedestal.
 const tomy=targets.map(t=>t.info).filter(t=>t.id===3)
 assert.equal(tomy.length,3)
 assert.ok(tomy.every(t=>t.partner&&screens.some(s=>s.id===t.partner)))
 for(const screen of booths){
   assert.ok(screen.handheld.distanceTo(screen.p)>.5)
   assert.ok(screen.p.y>screen.handheld.y)
 }
 assert.ok(floor.scene.children.some(x=>x.geometry?.name==='Suspended controller shell'&&x.geometry.index.count/3>50000))
})

test('the stage filters four quadrants with gentler curvature than cabinet CRTs',()=>{
 const stage=screens.find(s=>s.chapter==='stage').material.defines
 const cabinet=screens.find(s=>s.material.defines?.TUBE_GRID==='1.0').material.defines
 assert.equal(stage.TUBE_GRID,'2.0')
 assert.ok(stage.TUBE_CURVE>0&&stage.TUBE_CURVE<cabinet.TUBE_CURVE)
})
