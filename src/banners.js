import * as T from 'three'
import {fin} from './art.js'

// The long edge of each fabric panel spans the depth of the cabinet.
// Aisle photographs show the twin strips curling up *along* the row,
// with the high end on two narrow uprights, not over the players' heads.
const steps=18
export const sailProfile=t=>[.034+1.36*t*t,1.09-2.18*t*(1.47-.47*t)]
const cloth=new T.PlaneGeometry(1,1,1,steps)
const pos=cloth.attributes.position
for(let i=0;i<pos.count;i++){
 const [y,z]=sailProfile(pos.getY(i)+.5)
 pos.setY(i,y)
 pos.setZ(i,z)
}
cloth.computeVertexNormals()

export function bannerRun(b,halo,{count,stride,height,depth,offset=0,along=1}){
 const {local,box,pole,item,rod}=b
 const span=Math.floor(count/2)
 for(let i=0;i<span;i++){
  const x=(i-(span-1)/2)*stride*2
  // In panel coordinates +Z points toward the low end. Rotate 90 degrees
  // about vertical so the cloth reads broadside from the end of the run.
  local(x,height,0,along*Math.PI/2,()=>{
   const color=(i+offset)%4
   const width=depth-.086
   const stretch=Math.min(1.16,stride*.635)
   const [top,end]=sailProfile(1)
   const steel='#aea88f'
   item(cloth,0,0,0,width,1,stretch,fin(color))
   box(0,top,end*stretch,width+.074,.033,.038,steel)
   box(0,.035,-end*stretch,width+.044,.038,.034,steel)
   for(const side of [-1,1]){
     pole(side*(width/2-.058),top/2,stretch*end,.023,top,steel)
     const sideX=side*width*.28
     pole(sideX,.049,.052,.144,.108,'#69615b')
     pole(sideX,.108,.052,.129,.023,'!#fffbde')
     halo(sideX,.146,.052,.644)
   }
   for(let j=0;j<steps;j++){
     const [y,z]=sailProfile(j/steps),[ny,nz]=sailProfile((j+1)/steps)
     rod([0,y+.004,z*stretch],[0,ny+.004,nz*stretch],.012,'#836c51','box')
   }
  })
 }
}

