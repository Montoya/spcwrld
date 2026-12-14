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
export function builder(scene){
 const batches=new Map(),obstacles=[],targets=[]
 const up=new T.Vector3(0,1,0)
 let base=new T.Matrix4()
 function local(x,y,z,rot,cb,scale=1,tilt=0){
 const prev=base
 base=base.clone().multiply(new T.Matrix4().makeRotationY(rot).setPosition(x,y,z))
 if(tilt)base.multiply(new T.Matrix4().makeRotationX(tilt))
 base.scale(new T.Vector3(scale,scale,scale))
 cb();base=prev
 }
 const point=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(base)
 function item(shape,x,y,z,w,h,d,material,rx=0,ry=0,rz=0,tint=null){
 const lit=typeof material==='string'&&material.startsWith('!')
 const mat=material.isMaterial?material:lit?bright:diffuse
 const geo=typeof shape==='string'?shapes[shape]:shape
 const color=mat===bright?material.slice(1):mat===diffuse?material:tint
 const rot=rx.isQuaternion?rx:new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
 const mx=new T.Matrix4().compose(new T.Vector3(x,y,z),rot,new T.Vector3(w,h,d)).premultiply(base)
 // Cull groups of detailed hardware outside the view instead of drawing
 // every controller in the entire hall on every frame.
 const tiled=tint!==null||['ball','round','pole'].includes(shape)
 const tile=tiled?Math.floor(mx.elements[12]/22)+':'+Math.floor(mx.elements[14]/22):''
 const key=geo.id+'-'+mat.id+'-'+tile
 if(!batches.has(key))batches.set(key,{geo,mat,items:[]})
 batches.get(key).items.push([mx,color])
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
 function stop(x,z,info,range=3.4){
 const p=point(x,0,z)
 targets.push({x:p.x,z:p.z,info,range})
 }
 function bake(){
 for(const {geo,mat,items} of batches.values()){
 const mesh=new T.InstancedMesh(geo,mat,items.length)
 items.forEach(([m,col],i)=>{mesh.setMatrixAt(i,m);if(col!==null)mesh.setColorAt(i,new T.Color(col))})
 scene.add(mesh)
 }
 batches.clear()
 }
 return {box,round,ball,pole,rod,panel,local,item,point,floor,shadow,block,stop,bake,obstacles,targets}
}
