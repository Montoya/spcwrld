import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,existsSync} from 'node:fs'
import {publisherMarks,signFile} from '../src/graphics.js'
import {booths,stadiumCue,stadiumExcerpt} from '../src/archive.js'
import {logoList} from '../scripts/catalogue.mjs'
import {allStills,reelFor,fileFor,pathFor,titleFor,stations,setaUpper,filmCuts} from '../src/displays.js'
import {comparisonsFor} from '../src/recordings.js'
import {shopChapters,shopEnds,shopFilm,shopURL,films} from '../src/archive.js'
import {sequenceFor,printFrame,printSets,portablePairs} from '../src/paper.js'
import {collectionItems,evidenceFor,posterCredit,imageURL} from '../src/evidence.js'
import {frameAt,reelSize} from '../src/motion.js'
import {sailProfile} from '../src/banners.js'
import {banks} from '../src/rows.js'
import reels from '../src/reels.json' with {type:'json'}
import scans from '../scripts/scans.json' with {type:'json'}
import photos from '../scripts/photographs.json' with {type:'json'}
const bytes=path=>readFileSync('public/'+path)
const sha=path=>createHash('sha256').update(bytes(path)).digest('hex')
test('link previews use the published entrance image at its actual size',()=>{
 const {homepage}=JSON.parse(readFileSync('package.json','utf8'))
 const html=readFileSync('index.html','utf8')
 const meta=Object.fromEntries([...html.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]*)"/g)].map(m=>[m[1],m[2]]))
 assert.ok(html.includes('<link rel="canonical" href="'+homepage+'">'))
 assert.equal(meta['og:url'],homepage)
 assert.equal(meta['twitter:card'],'summary_large_image')
 assert.equal(meta['og:image'],new URL('space-world-96.jpg',homepage).href)
 assert.equal(meta['twitter:image'],meta['og:image'])
 assert.ok(meta['og:image:alt']&&meta['og:image:alt']===meta['twitter:image:alt'])
 const photo=bytes('space-world-96.jpg')
 assert.equal(photo.readUInt16BE(0),0xffd8)
 const frame=photo.indexOf(Buffer.from([0xff,0xc0]))
 assert.ok(frame>0,'expected a baseline JPEG from the entrance capture')
 const size=[photo.readUInt16BE(frame+7),photo.readUInt16BE(frame+5)]
 assert.deepEqual(size,[1200,630])
 assert.deepEqual(size,[Number(meta['og:image:width']),Number(meta['og:image:height'])])
})
test('printed frames use the same original scans as the archive',()=>{
 for(const id of printSets.flat()){
   assert.equal(pathFor(id),'./screens/'+fileFor(id))
   assert.equal(pathFor(id),imageURL({poster:id}))
 }
})
test('every documentary image is available and all starting pictures are distinct',()=>{
 const primary=new Set(allStills)
 assert.equal(primary.size,allStills.length)
 const pictures=new Set([...allStills.flatMap(sequenceFor),...Object.values(reels).flatMap(r=>r.stills||[])])
 const hashes=new Map()
 for(const id of pictures){
   const file='screens/'+fileFor(id)
   const hash=sha(file)
   assert.ok(!hashes.has(hash),file+' duplicates '+hashes.get(hash))
   hashes.set(hash,file)
   const page=posterCredit(id)
   assert.ok(page.name&&page.ref&&new URL(page.url).protocol==='https:',file)
   if(typeof id==='string'&&!/^\d|^egm|^tv-/.test(id)){
     const [pub,leaf,slug]=id.split('-')
     const key=pub+'-'+leaf, photo=photos[key]
     if(photo?.screens[slug]){
       const [width,height,...points]=photo.screens[slug]
       assert.equal(width*3,height*4)
       assert.equal(points.length,4)
       assert.ok(points.every(([x,y])=>x>=0&&x<photo.crop[2]&&y>=0&&y<photo.crop[3]))
       assert.ok(existsSync('public/references/'+photo.detail+'.jpg'))
     }else{
       const source=scans[key]?.[1]
       assert.ok(source?.[slug.replace(/\d+$/,'')]?.[Number(slug.match(/\d+$/)[0])-1],id)
     }
   }
 }
})
test('all gallery pages have an attributable source, caption, and readable local JPEG',()=>{
 const pages=[...collectionItems,...allStills.flatMap(still=>evidenceFor({still}))]
 for(const item of pages){
   assert.ok(item.caption&&item.name&&item.date&&item.ref,item.id)
   assert.equal(new URL(item.url).protocol,'https:')
   assert.ok(existsSync('public/'+imageURL(item)),item.id)
   const data=bytes(imageURL(item))
   assert.equal(data.readUInt16BE(0),0xffd8)
   assert.equal(data.readUInt16BE(data.length-2),0xffd9)
 }
})
test('each movie has a local recording, a sampled sheet and distinct time offsets',()=>{
 for(const [key,entry] of Object.entries(reels)){
   const ids=allStills.filter(id=>reelFor(id)===key)
   assert.ok(ids.length,key)
   for(const instant of [0,1770,34003]){
     const frames=ids.map(id=>frameAt(id,instant))
     assert.equal(new Set(frames).size,ids.length,key)
     assert.ok(frames.every(f=>f>=0&&f<reelSize(key)),key)
   }
   const mp4=bytes('demos/'+key+'.mp4')
   assert.equal(mp4.toString('ascii',4,8),'ftyp')
   assert.ok(mp4.includes('vide'),key)
   assert.equal(mp4.includes('soun'),!entry.silent,key)
   const cuts=filmCuts(entry)
   for(const [start,end] of cuts)assert.ok(start>=entry.from&&end<=entry.to&&start<end,key)
   assert.ok(entry.fps>0,key)
   for(const [start,n] of entry.runs){
     assert.ok(Number.isInteger(n)&&n>0,key)
     const last=start+(n-1)/entry.fps
     // The VHS has additional in-title shots outside the playable excerpt.
     // Cropped broadcasts and individual transfers use only the edited shots.
     assert.ok(start>=entry.from&&last<entry.to,key)
     if(entry.source)assert.ok(cuts.some(([a,b])=>start>=a&&last<b),key)
   }
   const mobile=bytes('demos/mobile/'+key+'.mp4')
   assert.ok(mobile.length<=mp4.length||mobile.length<1500000,key)
   assert.equal(mobile.toString('ascii',4,8),'ftyp',key)
   assert.ok(mobile.includes('vide')&&mobile.includes('mdat'),key)
   assert.equal(mobile.includes('soun'),!entry.silent,key)
   assert.ok(mobile.indexOf('moov')<mobile.indexOf('mdat'),'Mobile movie needs fast start: '+key)
   // All sampled textures have eight columns. The mobile set shares the
   // exact layout and timecodes with the 224 by 168 originals.
   for(const [folder,cell] of [['',224],['mobile/',96]]){
     const atlas=bytes('reels/'+folder+key+'.jpg')
     assert.equal(atlas.readUInt16BE(0),0xffd8)
     const header=atlas.indexOf(Buffer.from([0xff,0xc0]))
     assert.ok(header>0,key)
     assert.equal(atlas.readUInt16BE(header+7),cell*8,key)
     assert.equal(atlas.readUInt16BE(header+5),cell*.75*Math.ceil(reelSize(key)/8),key)
   }
 }
})
test('every publisher has a local source image and a credited gallery entry for its sign',()=>{
 assert.equal(Object.keys(publisherMarks).length,booths.length)
 assert.equal(readFileSync('LOGOS.md','utf8'),logoList(),'Update sign sources with node scripts/catalogue.mjs')
 const distinct=new Set()
 for(const {id} of booths){
   const plate=evidenceFor({id}).at(-1)
   assert.equal(plate.id,'brand-'+id)
   assert.ok(plate.name&&plate.caption&&plate.date&&plate.ref)
   assert.ok(plate.sign&&plate.sign===publisherMarks[id])
   assert.ok(imageURL(plate).endsWith(signFile(plate.sign)))
   assert.equal(new URL(plate.url).protocol,'https:')
   if(plate.comparison)assert.equal(new URL(plate.comparison).protocol,'https:')
   const path=signFile(plate.sign)
   distinct.add(sha(path))
   const data=bytes(path)
   if(path.endsWith('.svg'))assert.match(data.toString(),/<svg[\s>]/i)
   else assert.equal(data.readUInt16BE(0),0xffd8)
 }
 assert.equal(distinct.size,booths.length)
})
test('eight 64 Mario Stadium excerpts are linked to their own broadcast segments',()=>{
 const broadcast=Object.keys(reels).filter(key=>reels[key].source==='stadium')
 assert.equal(broadcast.length,8)
 for(const chapter of broadcast){
   const r=reels[chapter]
   assert.equal(stadiumExcerpt({chapter}),chapter)
   assert.ok(stadiumCue({chapter})<=r.excerpt[0])
   assert.ok(r.narrated&&!r.silent,chapter+' keeps the source commentary')
 }
 assert.equal(stadiumExcerpt({id:25,chapter:'blade'}),'blade96')
 assert.equal(stadiumExcerpt({chapter:'gallery'}),'gallery96')
 assert.equal(stadiumExcerpt({id:25,chapter:null}),null)
 assert.equal(reelFor(524),'dual')
 assert.equal(reelFor(527),'dual96')
})
test('only the silent source transfers lack sound, and broadcast and promo voices are identified',()=>{
 assert.deepEqual(Object.keys(reels).filter(key=>reels[key].silent).sort(),['mother','zelda'])
 for(const key of ['bomb','gallery','happy','fune','bida','timetrial','kart','power']){
   assert.ok(reels[key].narrated,key)
 }
 for(const key of ['snoopy','scorpion','tetris','turok','dora']){
   assert.ok(!reels[key].narrated&&!reels[key].silent,key)
 }
})
test('the Japanese Shining Scorpion footage stops before Power WGP 2',()=>{
 const clip=reels.scorpion
 assert.ok(clip.excerpt[0]>=8543.1&&clip.excerpt[1]<=8552.9)
 assert.equal(clip.primary,'13-mini')
 assert.equal(clip.filename,'9aAsqUkTKLs.webm')
 for(const still of allStills.filter(id=>sequenceFor(id)[0]==='13-mini')){
   assert.equal(reelFor(still),'scorpion')
   const items=evidenceFor({still})
   assert.equal(items[0].video,'scorpion.mp4')
   assert.deepEqual(items.filter(item=>item.youtube).map(item=>item.youtube.id),['inPmqWe5fpQ','mCUCU-JsABE'])
   assert.ok(items.some(item=>item.id==='vgl-scorpion'&&item.url.endsWith('?start=8544')))
   assert.ok(items.some(item=>item.id==='fam11-82'))
 }
})
test('Culture Brain uses the third Nintama segment between the second game and Special',()=>{
 const clip=reels.nintama
 assert.equal(reelFor('16-nintama'),'nintama')
 assert.ok(clip.excerpt[0]>9343.1&&clip.excerpt[1]<9352.9)
 assert.equal(clip.filename,'9aAsqUkTKLs.webm')
 const gallery=evidenceFor({id:27,still:'16-nintama'})
 assert.equal(gallery[0].video,'nintama.mp4')
 const frame=gallery.find(item=>item.id==='vgl-nintama')
 assert.ok(frame.url.endsWith('?start=9344'))
 assert.doesNotMatch(frame.caption,/1996 cartridge/)
 assert.ok(gallery.some(item=>item.id==='swguide-16'))
})
test('the 64DD gallery opens with the two show-floor films and their photographic reference',()=>{
 const gallery=evidenceFor({key:'dd'})
 assert.equal(gallery[0].video,'stadium-cube.mp4')
 assert.ok(gallery[0].url.endsWith('64-19961128?start=444'))
 assert.equal(gallery[1].video,'nico-drive.mp4')
 assert.ok(gallery[1].url.endsWith('niconico-sm9026786?start=166'))
 assert.equal(gallery[2].id,'mex97-13')
 for(const item of gallery.slice(0,2)){
   const film=bytes('references/'+item.video)
   assert.ok(film.includes('avc1')&&film.includes('mp4a'))
 }
 assert.equal(new Set(gallery.map(i=>i.id)).size,gallery.length)
 assert.match(films[0].desc,/9:39.*Super Mario 64, Pilotwings 64 and Wave Race 64/)
})
test('comparison recordings and shop tape cues stay separate from floor feeds',()=>{
 assert.equal(shopURL,'https://www.youtube.com/watch?v='+films[shopFilm].id)
 assert.deepEqual(shopChapters,{'13-dkk':37,'13-quest':138,'13-train':238,'13-mini':337})
 const cues=Object.entries(shopChapters)
 for(const [i,[id,start]] of cues.entries()){
   assert.equal(sequenceFor(id)[0],id)
   if(i<cues.length-1)assert.ok(shopEnds[id]>start&&shopEnds[id]<cues[i+1][1])
 }
 for(const still of [529,530])assert.equal(comparisonsFor({still})[0].id,'Gjet-4S0gAI')
 assert.deepEqual([529,530].map(reelFor),['rev','timetrial'])
 assert.equal(reelFor('13-train'),'happy')
 assert.equal(reels.happy.input,'hudson96')
 assert.equal(sequenceFor('13-mini').length,13)
 assert.equal(reelFor('13-bass'),undefined)
 assert.equal(reels.turok.excerpt[1],543.26)
})
test('paper sequences cannot show the same frame on two monitors in one set',()=>{
 for(const set of printSets){
   const tubes=allStills.filter(id=>set.includes(id))
   for(let tick=0;tick<set.length;tick++){
     const frames=new Set(tubes.map(id=>printFrame(id,tick*2700)))
     assert.equal(frames.size,tubes.length,set[0])
   }
 }
 for(const id of setaUpper.filter(Boolean))assert.ok(allStills.includes(id))
 for(const [a,b] of portablePairs)assert.equal(titleFor(a),titleFor(b))
 for(const id of stations.gb.concat(stations.sfc))assert.ok(titleFor(id))
})
test('the guidebook banks retain their cabinet counts and transverse banner supports',()=>{
 assert.deepEqual(banks.map(([, , , ,row])=>row.length),[15,15,15,14,11,10,10,10,10])
 assert.equal(portablePairs.length,20)
 for(const [, , , , , ,direction] of banks)assert.ok([0,1,-1].includes(direction))
 assert.ok(sailProfile(0)[0]<.05&&sailProfile(1)[0]>1)
 assert.ok(sailProfile(.5)[0]<.5)
})
test('ASCII identifies the January retail clips and preserves the November guide',()=>{
 for(const [id,key] of [['gunple','gunple'],['miland','milandra'],['piki','pikiinya']]){
   const still='swguide-16-'+id+'1'
   assert.equal(reelFor(still),key)
   const gallery=evidenceFor({id:24,still})
   assert.equal(gallery[0].video,key+'.mp4')
   assert.match(gallery[0].caption,/retail game released on 31 January 1997/)
   assert.ok(gallery.some(item=>item.id==='swguide-16'))
 }
 for(const id of ['darklaw','minigb'])assert.ok(!reelFor('swguide-16-'+id+'1'))
})
test('Hudson pairs the two views across SETA',()=>{
 const gallery=evidenceFor({id:12,still:'18-bomb2'})
 for(const id of ['image1','plus37'])assert.match(gallery.find(item=>item.id===id).caption,/Bomberman/)
})

test('Mother 3 opens with the CRT edit and keeps both gallery recordings separate',()=>{
 const clips=evidenceFor({key:'reel',chapter:'mother',still:560}).slice(0,3)
 assert.equal(reels.mother.stills,undefined)
 const files=clips.map(item=>(item.demo?'demos/':'references/')+item.video)
 assert.deepEqual(files,['demos/mother.mp4','references/floor-previews.mp4','references/mother.mp4'])
 assert.notEqual(sha(files[0]),sha(files[2]))
 assert.ok(bytes(files[1]).includes('soun'))
 assert.equal(Number((reelSize('mother')/reels.mother.fps).toFixed(1)),clips[0].duration)
})

test('Bottom Up pairs both retail loops with the November guide',()=>{
 for(const [key,duration] of [['sugoroku',9.6],['vscollection',20]]){
   const still='swguide-19-'+key+'1'
   assert.equal(reelFor(still),key)
   const gallery=evidenceFor({id:13,still})
   assert.equal(gallery[0].video,key+'.mp4')
   assert.equal(gallery[0].duration,duration)
   assert.ok(gallery.some(item=>item.id==='swguide-19'))
 }
 const vs=reels.vscollection
 assert.deepEqual(filmCuts(vs).map(([a,b])=>b-a),[5,5,5,5])
 assert.deepEqual(vs.runs,filmCuts(vs).map(([a,b])=>[a,(b-a)*vs.fps]))
})
