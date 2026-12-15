import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {radial,carpet} from './art.js'

const shapes={
 box:new T.BoxGeometry(),panel:new T.PlaneGeometry(),
 round:new RoundedBoxGeometry(1,1,1,1,.09),
 ball:new T.SphereGeometry(.5,12,8),pole:new T.CylinderGeometry(.5,.5,1,12),
 cone:new T.CylinderGeometry(.31,.5,1,14)
}
const diffuse=new T.MeshLambertMaterial(),bright=new T.MeshBasicMaterial()
// Keep the draw-call sharing of an InstancedMesh while culling cells inside
// a batch. Copy contiguous spans only as the set of visible cells changes.
// The original transforms stay immutable, including rotations of sloped desks.
function bakeBatch(scene,{geo,mat,items,range}){
 const mesh=new T.InstancedMesh(geo,mat,items.length)
 // Keep transparent acrylic and camera-facing glow planes sorted together.
 const cull=range<Infinity||!mat.transparent||items.some(([, ,level])=>level)
 const grouped=new Map(),tmp=new T.Box3()
 if(cull&&!geo.boundingBox)geo.computeBoundingBox()
 const size=range<Infinity?Math.min(3,range/2):4.5
 for(const [matrix,color,level] of items){
   const p=matrix.elements
   const cell=level||(cull?Math.floor(p[12]/size)+':'+Math.floor(p[14]/size)+':'+Math.floor(p[13]/4):'')
   if(!grouped.has(cell))grouped.set(cell,{bounds:new T.Box3(),parts:[],visible:false,level})
   const part=grouped.get(cell)
   part.parts.push([matrix,color])
   if(cull)part.bounds.union(tmp.copy(geo.boundingBox).applyMatrix4(matrix))
 }
 let index=0
 const cells=Array.from(grouped.values())
 for(const cell of cells){
   cell.start=index
   for(const [matrix,color] of cell.parts){
     mesh.setMatrixAt(index,matrix)
     if(color!==null)mesh.setColorAt(index,new T.Color(color))
     index++
   }
   cell.end=index
   delete cell.parts
 }
 scene.add(mesh)
 if(!cull)return
 mesh.frustumCulled=false
 mesh.visible=false
 function inView({level,bounds},frustum,eye,walls){
   if(level&&level.near!==(level.center.distanceToSquared(eye)<level.squared))return false
   return frustum.intersectsBox(bounds)&&(range===Infinity||bounds.distanceToPoint(eye)<range)
     &&!behindWall(bounds,eye,walls)
 }
 if(cells.length===1){
   return (frustum,eye,walls)=>{mesh.visible=inView(cells[0],frustum,eye,walls)}
 }
 const attributes=[mesh.instanceMatrix,mesh.instanceColor].filter(Boolean).map(a=>{
   a.setUsage(T.DynamicDrawUsage)
   return {attribute:a,data:a.array.slice(),stride:a.itemSize}
 })
 return (frustum,eye,walls)=>{
   let changed=false
   for(const cell of cells){
     const visible=inView(cell,frustum,eye,walls)
     if(visible!==cell.visible){cell.visible=visible;changed=true}
   }
   if(!changed)return
   let count=0
   for(const {attribute,data,stride} of attributes){
     count=0
     for(const {visible,start,end} of cells){
       if(!visible)continue
       attribute.array.set(data.subarray(start*stride,end*stride),count*stride)
       count+=end-start
     }
     if(count){
       attribute.clearUpdateRanges()
       attribute.addUpdateRange(0,count*stride)
       attribute.needsUpdate=true
     }
   }
   mesh.count=count
   mesh.visible=count>0
 }
}


// Every recorded wall is an opaque rectangle parallel to X. A cell can
// be skipped only when its entire box projects inside ONE wall. Test the
// extremes at both depths, so doorways, tops and edges remain visible.
export function behindWall({min,max},eye,walls){
 for(const wall of walls){
   const z=wall.z-eye.z
   if((z>0?min.z<=wall.z:max.z>=wall.z)||Math.abs(z)<.02)continue
   const a=z/(min.z-eye.z),b=z/(max.z-eye.z)
   const left=min.x-eye.x,right=max.x-eye.x,top=max.y-eye.y,bottom=min.y-eye.y
   if(eye.x+Math.min(a*left,b*left)>wall.left&&eye.x+Math.max(a*right,b*right)<wall.right&&
      eye.y+Math.max(a*top,b*top)<wall.top&&eye.y+Math.min(a*bottom,b*bottom)>wall.bottom)return true
 }
 return false
}

export function builder(scene){
 const batches=new Map(),obstacles=[],targets=[],walls=[]
 const up=new T.Vector3(0,1,0)
 let base=new T.Matrix4(),range=Infinity,level=null
 // Both versions of a prop must switch at the same distance. Group all
 // pieces by the prop origin, independent of their materials and bounds.
 function lod(limit,near,far){
   const saved=level,center=point(0,0,0),squared=limit*limit
   try{
     level={center,squared,near:true}
     near()
     level={center,squared,near:false}
     far()
   }finally{level=saved}
 }
 // Only the smallest hardware and relief details disappear at a distance.
 function detail(limit,cb){
   const previous=range
   range=Math.min(range,limit)
   try{cb()}finally{range=previous}
 }
 function local(x,y,z,rot,cb,scale=1,tilt=0){
 const prev=base
 base=base.clone().multiply(new T.Matrix4().makeRotationY(rot).setPosition(x,y,z))
 if(tilt)base.multiply(new T.Matrix4().makeRotationX(tilt))
 base.scale(new T.Vector3(scale,scale,scale))
 try{cb()}finally{base=prev}
 }
 const point=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(base)
 function item(shape,x,y,z,w,h,d,material,rx=0,ry=0,rz=0,tint=null){
 const lit=typeof material==='string'&&material.startsWith('!')
 const mat=material.isMaterial?material:lit?bright:diffuse
 const geo=typeof shape==='string'?shapes[shape]:shape
 const color=mat===bright?material.slice(1):mat===diffuse?material:tint
 const rot=rx.isQuaternion?rx:new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
 const mx=new T.Matrix4().compose(new T.Vector3(x,y,z),rot,new T.Vector3(w,h,d)).premultiply(base)
 const key=geo.id+'-'+mat.id+'-'+range
 if(!batches.has(key))batches.set(key,{geo,mat,range,items:[]})
 batches.get(key).items.push([mx,color,level])
 }
 const box=(...a)=>item('box',...a),round=(...a)=>item('round',...a),ball=(...a)=>item('ball',...a)
 const pole=(x,y,z,r,h,col,...rot)=>item('pole',x,y,z,r,h,r,col,...rot)
 const panel=(x,y,z,w,h,mat,ry=0,rx=0)=>item('panel',x,y,z,w,h,1,mat,rx,ry)
 function rod(a,b,r,col,shape='pole'){
 const v=new T.Vector3(...b).sub(new T.Vector3(...a))
 const p=new T.Vector3(...a).addScaledVector(v,.5)
 item(shape,p.x,p.y,p.z,r,v.length(),r,col,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
 }
 function floor(x,z,w,d,color,y=0){
 const m=carpet(color).clone()
 m.map=m.map.clone();m.map.repeat.set(w/1.5,d/1.5)
 panel(x,y,z,w,d,m,0,-Math.PI/2)
 }
 function shadow(x,z,w,d,y=.036){panel(x,y,z,w,d,radial('shadow'),0,-Math.PI/2)}
 function block(x,z,w,d){
 const p=point(x-w/2,0,z-d/2),q=point(x+w/2,0,z+d/2)
 obstacles.push([Math.min(p.x,q.x),Math.min(p.z,q.z),Math.max(p.x,q.x),Math.max(p.z,q.z)])
 }
 // Called only for solid, unbroken back walls on the booth rows.
 function wall(z,width,height){
   const a=point(-width/2,.01,z),b=point(width/2,height-.01,z)
   if(Math.abs(a.z-b.z)>.001)return
   const bounds=new T.Box3().setFromPoints([a,b])
   walls.push({z:a.z,left:bounds.min.x+.01,right:bounds.max.x-.01,bottom:a.y,top:b.y,bounds})
 }
 function stop(x,z,info,range=3.4){
 const p=point(x,0,z)
 targets.push({x:p.x,z:p.z,info,range})
 }
 function bake(screens=[]){
   // A prompt sits at the rail while its screen can be a meter behind
   // it. Keep the actual glass plane for rejecting visitors at the back.
   const displayById=new Map(screens.map(s=>[s.id,s]))
   for(const target of targets){
     const screen=displayById.get(target.info.still)
     if(screen)target.face={p:screen.p,n:screen.n}
   }
   // Make the same conservative visibility check available to the media
   // scheduler. A 4:3 picture fits a sphere of radius 5/8 of the width.
   const pictures=screens.map(s=>{
     const bounds=new T.Box3().setFromCenterAndSize(s.p,new T.Vector3().setScalar(s.width*1.25+.02))
     if(s.handheld)bounds.union(new T.Box3().setFromCenterAndSize(s.handheld,new T.Vector3(.17,.23,.17)))
     return {s,bounds}
   })
   const updates=[...batches.values()].map(batch=>bakeBatch(scene,batch)).filter(Boolean)
   batches.clear()
   const frustum=new T.Frustum(),previous=new T.Matrix4(),projection=new T.Matrix4()
   return camera=>{
     projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
     if(projection.equals(previous))return
     previous.copy(projection)
     frustum.setFromProjectionMatrix(projection)
     const eye=camera.position
     const blockers=walls.filter(w=>Math.abs(w.z-eye.z)<24&&frustum.intersectsBox(w.bounds))
     for(const update of updates)update(frustum,eye,blockers)
     for(const {s,bounds} of pictures)s.visible=frustum.intersectsBox(bounds)&&!behindWall(bounds,eye,blockers)
   }
 }
 return {box,round,ball,pole,rod,panel,local,item,point,floor,shadow,block,stop,wall,lod,detail,bake,obstacles,targets}
}
