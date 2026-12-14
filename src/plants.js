import * as T from 'three'

// The tree at the end of the Mario Kart row (Nintendo photo 10) has a
// fine, drooping canopy. The foliage on the Acclaim truss is broad ivy.
const pi=Math.PI
const twig=new T.CylinderGeometry(.246,.5,1,6)
const planter=new T.LatheGeometry([[.001,0],[.148,0],[.161,.01],[.219,.378],
 [.236,.384],[.24,.426],[.236,.44],[.205,.44],[.197,.376],[.18,.323]].map(p=>new T.Vector2(...p)),44)
const earth=new T.CylinderGeometry(.204,.202,.032,44)
const foliage=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:13,specular:'#1b211a'})
function leafShape(ivy){
 const faces=[],pts=[],colors=[]
 // The two sides of the blade fold down separately about the midrib.
 // Each pair is a distance from the stem and a half-width at that level.
 const rings=ivy?[[0,.02],[-.064,.273],[-.022,.422],[.119,.355],[.225,.27],
 [.178,.464],[.174,.58],[.332,.473],[.44,.371],[.458,.238],
 [.63,.206],[.791,.121],[1,.002]]:
 [[0,.01],[.106,.134],[.263,.205],[.458,.223],[.667,.176],[.86,.083],[1,.001]]
 // A triangular fan permits the re-entrant corners of each ivy lobe.
 if(ivy){
   pts.push(0,-.274,.139)
   colors.push(1.27,1.29,1.15)
   const border=[...rings,...rings.slice(1,-1).reverse().map(([y,x])=>[y,-x])]
   border.forEach(([y,x],i)=>{
     const edge=.69+.25*Math.sin(i*1.74)
     pts.push(x,-y,.045*Math.sin(i*2.45)+.067*y-.066*Math.abs(x))
     colors.push(edge,edge+.045,edge)
     faces.push(0,1+(i+1)%border.length,i+1)
   })
 }else{
   for(const [t,w] of rings){
     for(const s of [-1,-.035,.035,1]){
       const v=Math.abs(s)
       pts.push(w*s+t*t*.06,-t,.188*Math.sin(t*pi)-v*w*.29-.091*t*t)
       const tone=(1.09-.24*v)*(.75+.3*Math.sin(t*pi))
       colors.push(tone,tone+.022,tone*.91)
     }
   }
   for(let i=0;i<rings.length-1;i++)for(let j=0;j<3;j++){
     const n=i*4+j
     faces.push(n,n+4,n+1,n+1,n+4,n+5)
   }
 }
 const geo=new T.BufferGeometry()
 geo.name=ivy?'Ivy leaf':'Weeping fig leaf'
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(faces)
 geo.computeVertexNormals()
 return geo
}
const figLeaf=leafShape(false),ivyLeaf=leafShape(true)
const figColors=['#39712e','#518235','#327036','#71a038','#57862c','#87aa47','#316032']
const ivyColors=['#477637','#2a572c','#67904a','#3d692d','#33542d','#4b5c24','#679245','#6f752c']
const fallColors=['#aa8536','#ae713a','#8b7734','#bf9f48']
function randomFor(x,z){
 let seed=Math.floor(Math.abs(x*74971+z*53717)+511)
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
const pick=(a,r)=>a[Math.floor(r()*a.length)]
const between=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)

export function plants({item,rod,shadow,block,point,local}){
 function tree(x,z){
  const origin=point(x,0,z)
  const random=randomFor(origin.x,origin.z)
  local(x,0,z,random()*6,()=>{
   shadow(0,0,1.68,1.17)
   item(planter,0,.017,0,1,1,1,'#e8dfc9')
   item(earth,0,.4,0,1,1,1,'#39291c')
   const foot=[0,.4,0],fork=[.031,1.126,-.041],top=[-.037,2.126,.06]
   rod(foot,fork,.068,'#574333',twig)
   rod(fork,top,.044,'#624937',twig)
   for(let i=0;i<19;i++){
    const a=i*2.4,level=i/19,len=.25+.29*Math.sin(level*3.05)
    const stem=between(fork,top,level)
    const tip=[Math.cos(a)*len,1.41+.825*level+random()*.145,Math.sin(a)*len]
    const elbow=between(stem,tip,.58)
    elbow[1]+=.123
    rod(stem,elbow,.026,'#634529',twig)
    rod(elbow,tip,.016,'#725532',twig)
    for(let branch=-1;branch<=1;branch++){
      const start=between(elbow,tip,.49+random()*.33)
      const yaw=a+branch*.985
      const end=[start[0]+.18*Math.cos(yaw),start[1]-.051-random()*.184,start[2]+.155*Math.sin(yaw)]
      rod(start,end,.008,'#717334',twig)
      for(let j=0;j<7;j++){
        const p=between(start,end,j/6)
        const size=.116+.105*random()
        item(figLeaf,...p,size*(.74+random()*.48),size,size,foliage,
           -.37-random()*.98,yaw+j*2.4,(random()-.5)*1.4,pick(figColors,random))
      }
    }
   }
   block(0,0,.54,.54)
  })
 }
 function vine(x,y,z,length,radius,width=.175,fall=.1){
   const random=randomFor(x+y,z)
   const phase=random()*2*pi
   const count=Math.ceil(length/(width*.42))
   let prev=[x,y,z]
   for(let i=0;i<=count;i++){
     const t=i/count
     const a=t*8.4+phase
     const tip=[x+radius*Math.sin(a),y-t*length,z+.047*Math.cos(a*1.75)]
     if(i)rod(prev,tip,.009,'#495426',twig)
     for(let k=0;k<3;k++){
       const size=width*(.64+random()*.6)*(1-.27*t*t)
       const p=between(prev,tip,.1+k*.4)
       const col=pick(random()<fall?fallColors:ivyColors,random)
       item(ivyLeaf,...p,size*(.86+random()*.23),size,size,foliage,
          random()*1.07-.87,(random()-.5)*1.7,(i%2?1:-1)*(k-1)*(.53+random()*.8),col)
     }
     prev=tip
   }
 }
 function ivyCurtain(x,y,z,width,min,max,size=.17,fall=.13){
   const random=randomFor(x,y*31+z)
   const n=Math.max(2,Math.ceil(width/(size*.77)))
   for(let i=0;i<n;i++){
     const a=x+width*(i/(n-1)-.5)
     vine(a,y-random()*.034,z+random()*.058,min+random()*(max-min),.035+random()*.038,size,fall)
   }
 }
 return {tree,ivyCurtain}
}
