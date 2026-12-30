import * as T from 'three'
import {TessellateModifier} from 'three/addons/modifiers/TessellateModifier.js'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {paint,yellow} from './art.js'
import {transfer} from './graphics.js'

// Front-view landmarks on a 760 px pad. Compare the silhouette and control
// placement with Nintendo's photo of the 64DD truss and Edge (Jan. 1997).
const X=u=>(u-380)/200,Y=v=>(370-v)/200
const stickX=X(384),stickY=Y(412),crossX=X(157),crossY=Y(248)
const tau=2*Math.PI
const controls=[
 [383,267,.264,'#f32932','START'],[521,262,.285,'#00a467','B'],[572,315,.285,'#1864df','A'],
 [625,179,.215,yellow,'▲'],[584,220,.215,yellow,'◀'],[669,222,.215,yellow,'▶'],[628,262,.215,yellow,'▼']
]
const smooth=T.MathUtils.smootherstep
function shell(detail,distant=false){
 const outline=new T.Shape()
 outline.moveTo(X(380),Y(35))
 // One continuous silhouette, including the curved cutouts between grips.
 const right=[
 [430,35,480,46,511,59],[518,62,522,86,528,91],
 [599,103,654,97,698,162],[721,193,719,238,730,290],
 [755,386,737,515,710,560],[692,594,665,590,652,559],
 [633,505,610,432,602,395],[598,374,569,382,535,387],
 [499,390,486,409,480,440],[465,536,441,667,410,711],
 [403,723,393,731,380,731]]
 for(const [a,b,c,d,e,f] of right)outline.bezierCurveTo(X(a),Y(b),X(c),Y(d),X(e),Y(f))
 for(let i=right.length-1;i>=0;i--){
   const [a,b,c,d]=right[i], [, , , ,e,f]=right[i-1]||[0,0,0,0,380,35]
   outline.bezierCurveTo(-X(c),Y(d),-X(a),Y(b),-X(e),Y(f))
 }
 // The rim sits in a true opening. The bevel narrows this hole at the
 // back of the cup but stops outside the full diagonal of the stick gate.
 const opening=new T.Path()
 opening.absarc(stickX,stickY,.379,0,tau,false)
 outline.holes.push(opening)
 const raw=new T.ExtrudeGeometry(outline,{depth:.19,bevelSize:.072,bevelThickness:.185,
     bevelSegments:distant?1:detail?13:3,curveSegments:distant?2:detail?18:4})
 raw.translate(0,0,-.095)
 raw.deleteAttribute('normal')
 raw.deleteAttribute('uv')
 const geo=mergeVertices(distant?raw:new TessellateModifier(detail?.086:.39,14).modify(raw))
 const pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
   const grip=Math.max(0,-y)
   const tip=Math.min(1,grip*(Math.abs(x)>.8?1:.54))
   const flank=Math.max(0,Math.abs(x)-1.43)
   // Leave the button seats level. Form the shallow D-pad recess directly
   // in the plastic so it cannot intersect a separate disk at grazing angles.
   const dpad=1-smooth(Math.hypot(x-crossX,y-crossY),.33,.419)
   const bridge=(1-smooth(Math.abs(x),.49+.09*y,.57+.11*y))*smooth(y,.76,1.42)
   const front=smooth(z,0,.27)
   const sweep=.078*grip*grip+.37*flank*flank
   const depth=z*(1-.25*tip*tip)
   pos.setZ(i,depth-sweep+front*(.094*bridge-.024*dpad))
 }
 geo.computeVertexNormals()
 geo.name=distant?'Distant controller shell':detail?'Suspended controller shell':'Counter controller shell'
 return geo
}

// Revolve an outer-to-inner cross-section around local Z, including the
// closing sector. At the gate we blend from a circle to an exact octagon.
function turn(profile,segments){
 const p=[],uv=[],faces=[],row=profile.length
 for(let i=0;i<segments;i++){
   const a=tau*i/segments
   const oct=Math.cos(Math.PI/8)/Math.cos(a%(Math.PI/4)-Math.PI/8)
   for(const [radius,z,gate=0] of profile){
     const r=radius*(1+gate*(oct-1)),x=r*Math.cos(a),y=r*Math.sin(a)
     p.push(x,y,z)
     uv.push(.5+x,.5+y)
   }
   for(let j=0;j<row-1;j++){
     const l=i*row+j,r=((i+1)%segments)*row+j
     if(profile[j][0])faces.push(l,r,l+1)
     if(profile[j+1][0])faces.push(r,r+1,l+1)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(faces)
 g.computeVertexNormals()
 return g
}
function plastic(color,specular='#222126'){
 return new T.MeshPhongMaterial({color,shininess:32,specular})
}
const caps=new Map()
function buttonFinish(color,legend){
 if(caps.has(legend))return caps.get(legend)
 // The legend and the filleted edge share a single continuous surface.
 // UVs are projected straight onto the cap, with no separate label planes.
 const {map}=paint('pad:'+legend,256,256,(c,w,h)=>{
   c.fillStyle=color
   c.fillRect(0,0,w,h)
   c.translate(w/2,h/2)
   const arrow='▲◀▼▶'.indexOf(legend)
   const mark=()=>{
     if(arrow<0){
       c.textAlign='center';c.textBaseline='middle'
       c.font=legend==='START'?'900 57px Barlow, sans-serif':'900 162px Barlow, sans-serif'
       c.fillText(legend,0,-5,legend==='START'?202:140)
     }else{
       c.beginPath();c.moveTo(0,-70);c.lineTo(68,50);c.lineTo(-68,50);c.closePath();c.fill()
     }
   }
   if(arrow>=0)c.rotate(-arrow*Math.PI/2)
   c.fillStyle='#ffffff63';c.translate(0,5);mark()
   c.fillStyle='#10092657';c.translate(0,-5);mark()
 })
 const m=plastic(0xffffff,'#484040')
 m.map=map
 m.name='Button '+legend
 caps.set(legend,m)
 return m
}
function cross(detail){
 // A single rounded plus avoids the overlapping faces of two crossed boxes.
 const shape=new T.Shape()
 const h=.105,r=.29
 ;[[-h,r],[h,r],[h,h],[r,h],[r,-h],[h,-h],[h,-r],[-h,-r],[-h,-h],[-r,-h],[-r,h],[-h,h]]
 .forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y))
 shape.closePath()
 const g=new T.ExtrudeGeometry(shape,{depth:.051,bevelSize:.016,bevelThickness:.022,bevelSegments:detail?6:1})
 g.deleteAttribute('normal')
 g.deleteAttribute('uv')
 const geo=mergeVertices(g)
 const p=geo.attributes.position
 for(let i=0;i<p.count;i++){
   const d=Math.hypot(p.getX(i),p.getY(i))
   p.setZ(i,p.getZ(i)+.014*smooth(d,.067,.28)-.011*(1-smooth(d,0,.11)))
 }
 geo.computeVertexNormals()
 return geo
}
function controllerParts(detail){
 const n=detail?96:16
 const bowl=turn([
   [.395,.199],[.395,.278],[.392,.286],[.385,.292],
   [.37,.29],[.344,.282],[.305,.262,.23],[.266,.232,.7],
   [.247,.215,1],[.237,.208,1],[.23,.194,1],[.228,.117,1],[0,.117]
 ],n)
 bowl.name='Stick well'
 // Shade the floor under the pivot. No disc or shell spans the opening.
 const colors=[]
 const vertices=bowl.attributes.position
 for(let i=0;i<vertices.count;i++){
   const depth=vertices.getZ(i)
   const shade=new T.Color('#262533').lerp(new T.Color('#777783'),smooth(depth,.156,.281))
   colors.push(shade.r,shade.g,shade.b)
 }
 bowl.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const cap=turn(detail?
   [[.481,0],[.499,.03],[.5,.62],[.496,.745],[.478,.853],[.454,.936],[.414,.982],[.36,1],[0,1]]:
   [[.495,0],[.5,.75],[.452,.944],[.397,1],[0,1]],detail?72:16)
 cap.name='Rounded button'
 const pivot=turn([[.208,.114],[.208,.158],[.197,.203],[.177,.24],[.145,.273],[.112,.293],[.067,.305],[0,.306]],n)
 const thumb=[[.062,.265],[.056,.375],[.052,.442],[.06,.469],[.098,.477],
 [.142,.491],[.163,.514],[.17,.537],[.17,.571],[.165,.588],[.152,.595]]
 if(detail){
  // Concentric ridges are part of the thumb surface.
  for(const r of [.132,.1,.068,.036])thumb.push([r+.014,.588],[r+.007,.595],[r,.597],[r-.007,.593],[r-.013,.587])
 }
 thumb.push([.015,.586],[.011,.574],[0,.574])
 return {body:shell(detail),bowl,cap,pivot,thumb:turn(thumb,n),cross:cross(detail),
   socket:turn([[.567,0],[.567,.008],[.556,.012],[.52,.016],[.48,.016],[.465,.009],[0,.009]],detail?64:16),
   disc:new T.CylinderGeometry(.5,.5,1,detail?64:16).rotateX(Math.PI/2)}
}
const large=controllerParts(true),small=controllerParts(false),silhouette=shell(false,true)
const caseColor=plastic('#e3d6be'),padColor=plastic('#c2c3c9')
const rim=plastic(0xffffff,'#262630')
rim.vertexColors=true
const gray=plastic('#555560'),dark=plastic('#252532'),light=plastic('#dfdfe0')
const black='#21222c',shellGray='#c2c3c9'
const arrow=new T.ShapeGeometry(new T.Shape([
 new T.Vector2(0,.256),new T.Vector2(-.047,.177),new T.Vector2(.047,.177)
]))
const inset=new T.TorusGeometry(.273,.006,8,64)
const badge=new T.PlaneGeometry(.853,.225,8,10)
const points=badge.attributes.position
for(let i=0;i<points.count;i++)points.setZ(i,.094*smooth(1.3+points.getY(i),.76,1.42))
export function controller({item,local,round,box,lod},shellColor=padColor){
 return function pad(x,y,z,scale,tilt=0,rumble=false){
   const big=scale>1
   function full(parts){
     const disc=(a,b,c,d,h,col)=>item(parts.disc,a,b,c,d,d,h,col)
     item(parts.body,0,0,0,1,1,1,big?caseColor:shellColor)
     round(0,.85,-.318,1.055,1.02,.29,'#a1a3ae')
     round(0,.051,-.326,.415,.495,.23,'#676873',-.35)
     if(rumble){
       round(0,1.06,-.765,.957,1.04,.704,shellGray)
       round(0,.941,-.981,.837,.818,.32,'#aeafb6')
       box(0,1.38,-1.111,.5,.079,.083,'#666773')
     }
     for(const s of [-1,1])round(s*1.065,1.327,-.125,.86,.19,.22,'#535663',0,0,-s*.15)
     item(badge,0,1.3,.284,1,1,1,transfer('nintendo','#837e7d'))
     item(parts.cross,crossX,crossY,.238,1.072,1.072,.66,dark)
     item(parts.cross,crossX,crossY,.289,1,1,1,gray)
     if(big){
       disc(crossX,crossY,.36,.106,.008,'#45454f')
       for(let i=0;i<4;i++)item(arrow,crossX,crossY,.379,1,1,1,'#73727a',0,0,i*Math.PI/2)
       item(inset,1.233,.748,.279,1,1,1,'#928878')
     }
     for(const [u,v,r,col,txt] of controls){
       const a=X(u),b=Y(v)
       item(parts.socket,a,b,.273,r,r,1,'#494952')
       item(parts.cap,a,b,.279,r,r,r*.295,buttonFinish(col,txt))
     }
     disc(stickX,stickY,-.186,.688,.059,shellGray)
     item(parts.bowl,stickX,stickY,0,1,1,1,rim)
     item(parts.pivot,stickX,stickY,0,1,1,1,dark)
     item(parts.thumb,stickX,stickY,0,1,1,1,light)
     if(big)disc(stickX,stickY,.577,.022,.01,black)
   }
   local(x,y,z,0,()=>{
     if(big)lod(35,()=>full(large),()=>full(small))
     else lod(12,()=>full(small),()=>{
       item(silhouette,0,0,0,1,1,1,shellColor)
       for(const roll of [0,Math.PI/2])box(crossX,crossY,.3,.205,.65,.09,gray,0,0,roll)
       item(small.disc,stickX,stickY,.229,.792,.792,.12,dark)
       for(const [u,v,r,col] of controls)item(small.disc,X(u),Y(v),.312,r,r,.091,col)
     })
   },scale,tilt)
 }
}
