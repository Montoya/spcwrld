import test from 'node:test'
import assert from 'node:assert/strict'
import {clear,nearest,places,start} from '../src/navigation.js'
import {booths,sources} from '../src/archive.js'
import {createWorld} from '../src/world.js'

// Build the real collision geometry and tour stops without a browser GPU.
const ctx=new Proxy({}, {get:(target,key)=>target[key]||(()=>ctx)})
ctx.getImageData=()=>({data:[]})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const {targets,obstacles,screens}=createWorld()
delete globalThis.document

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
 if(i>=33&&i!==41&&target?.key!==['kart','star','blast','sfc','gb','rumble','dd','press',null,'star','bass','reel','reel','sfc','sfc'][i-33])failures.push(name+' wrong demo')
 if([1,2,5].includes(i)&&target?.key!==({1:'dd',2:'stage',5:'reel'})[i])failures.push(name+' not in range')
 }
 assert.deepEqual(failures,[])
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
