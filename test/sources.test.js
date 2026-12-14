import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,existsSync} from 'node:fs'
import {allStills,reelFor,fileFor,titleFor,stations,setaUpper} from '../src/displays.js'
import {sequenceFor,printFrame,printSets,portablePairs} from '../src/paper.js'
import {collectionItems,evidenceFor,posterCredit,imageURL} from '../src/evidence.js'
import {frameAt,reelSize} from '../src/motion.js'
import {sailProfile} from '../src/banners.js'
import {banks} from '../src/rows.js'
import reels from '../src/reels.json' with {type:'json'}
import scans from '../scripts/scans.json' with {type:'json'}
const bytes=path=>readFileSync('public/'+path)
const sha=path=>createHash('sha256').update(bytes(path)).digest('hex')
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
     const source=scans[pub+'-'+leaf]?.[1]
     assert.ok(source?.[slug.replace(/\d+$/,'')]?.[Number(slug.match(/\d+$/)[0])-1],id)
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
   assert.ok(entry.excerpt[0]>=entry.from&&entry.excerpt[1]<=entry.to&&entry.excerpt[0]<entry.excerpt[1],key)
   assert.equal(bytes('reels/'+key+'.jpg').readUInt16BE(0),0xffd8)
 }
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
