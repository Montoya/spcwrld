import * as T from 'three'
import {paint,still} from './art.js'
import {device} from './quality.js'

// Club Nintendo México, February 1997, p. 11. Each quadrilateral selects
// one photograph on the 632 × 472 scan, in BoxGeometry's TL, TR, BL, BR
// vertex order. The lower-left panel is a different demonstration.
const cap=[64,24,231,24,64,184,231,184]
const jacket=[441,14,546,97,356,109,446,198]
const group=[418,222,593,329,338,345,505,462]

export function createPhotoCube(){
 const gallery=new T.Scene()
 // The violet field and the changing angles follow 64 Mario Stadium,
 // 7:24–7:29. The original face order and rotation program are unknown.
 gallery.background=paint('dd-field',128,96,(ctx,w,h)=>{
   const field=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,77)
   field.addColorStop(0,'#725c94')
   field.addColorStop(.65,'#493a60')
   field.addColorStop(1,'#2c233b')
   ctx.fillStyle=field
   ctx.fillRect(0,0,w,h)
 }).map
 const lens=new T.PerspectiveCamera(33,4/3,.1,10)
 lens.position.z=4.8
 const light=new T.DirectionalLight(0xfff9f7,2.05)
 light.position.set(-3,4,6)
 gallery.add(light,new T.AmbientLight(0xeae8ff,1.75))
 const geometry=new T.BoxGeometry(1.51,1.51,1.51)
 const uv=geometry.attributes.uv
 const fullPhoto=uv.array.slice()
 // Repeat the three documented pictures on opposite faces. Even at a
 // corner, all visible sides show different pictures from the same scan.
 const faceOrder=[group,group,jacket,jacket,cap,cap]
 faceOrder.forEach((coords,side)=>{
   for(let i=0;i<4;i++)uv.setXY(side*4+i,coords[i*2]/632,1-coords[i*2+1]/472)
 })
 const portraits=uv.array.slice()
 const faces=new T.MeshLambertMaterial({emissive:0x20172b})
 const cube=new T.Mesh(geometry,faces)
 gallery.add(cube)
 const width=device.compact?320:512
 const display=new T.WebGLRenderTarget(width,width*.75)
 const surface=new T.MeshBasicMaterial({map:display.texture})
 const center=new T.Vector3(50.589,2.67,29.4)
 const projected=new T.Vector3()
 let personal=null,lastDraw=-Infinity,started
 function setPhoto(canvas=null){
   if(personal){
     faces.map=null
     personal.dispose()
   }
   personal=canvas?new T.CanvasTexture(canvas):null
   if(personal)personal.colorSpace=T.SRGBColorSpace
   uv.array.set(personal?fullPhoto:portraits)
   uv.needsUpdate=true
   lastDraw=-Infinity
 }
 function draw(renderer,now,camera){
   const distance=camera.position.distanceToSquared(center)
   if(camera.position.x>center.x||distance>1200||now-lastDraw<(distance>225?65:32))return
   projected.copy(center).project(camera)
   if(Math.abs(projected.z)>1||Math.abs(projected.x)>1.6||Math.abs(projected.y)>1.6)return
   const map=personal||still('dd-demo',(import.meta.env?.BASE_URL||'./')+'signs/dd-demo.jpg').map
   if(!map)return
   if(!faces.map)faces.needsUpdate=true
   faces.map=map
   lastDraw=now
   const t=(now-(started??=now))*.001
   cube.rotation.set(.65*Math.sin(t*.53+.78),t*.86+.56,.13*Math.sin(t*.78),'ZXY')
   const previous=renderer.getRenderTarget()
   renderer.setRenderTarget(display)
   renderer.render(gallery,lens)
   renderer.setRenderTarget(previous)
 }
 return {surface,draw,setPhoto}
}
