import {booths,standFront,xbandSite,xbandPose} from './plan.js'

const pi=Math.PI
export const start=[31,-2.15,-.126,.148]
export const surveySite={x:39.5,z:-2.6}
export const cabinetSite={x:surveySite.x+2.39,z:surveySite.z}
export function cabinetPose(aspect=16/9){
 const distance=Math.max(1.86,Math.min(3.04,1.23/aspect))
 return [cabinetSite.x,cabinetSite.z+distance,0,-Math.atan(.29/distance)]
}
// Back up on narrow screens to keep the outer samples in view, then
// aim at the same point on the display from either end of the range.
export function surveyPose(aspect=16/9){
 const distance=Math.max(1.81,Math.min(3.23,2.55/aspect))
 return [surveySite.x,surveySite.z+distance,0,-Math.atan(.694/distance)]
}
const areas=[
 ['n64','Nintendo 64',start,26,-41,27,40,'#2462bd','NINTENDO 64'],
 ['preview','Video previews',[39.5,-41.38,0,.228],26,-47,27,6,'#264885','VIDEO PREVIEWS'],
 ['theater','Lecture hall',[-40.5,-2.1,0,.08],-54,-47,27,46,'#7558a8','LECTURE HALL'],
 ['sfc','Super Famicom',[-40.5,5.23,pi,.128],-54,4,27,24,'#167365','SUPER FAMICOM'],
 ['gb','Game Boy',[-40.5,28.3,pi,.063],-54,28,27,11,'#347777','GAME BOY'],
 ['vb','Virtual Boy',[-40.5,40.56,pi,.112],-54,39,27,11,'#a02a42','VIRTUAL BOY'],
 ['bs','Satellaview',[15.5,-6.7,0,.109],11.4,-27.9,8.2,24.7,'#18668e','BS'],
 ['meet','Business meetings',[39.5,5.1,pi,.045],26,4,27,17,'#6b637b','MEETINGS'],
]
export const places=[
 ...areas.map(([key,name,pose])=>({key,name,pose})),
 {key:'hardware',name:'Nintendo 64 hardware',pose:cabinetPose()},
 {key:'colors',name:'Controller survey',pose:surveyPose()},
 {key:'xband',name:'XBAND modem',pose:xbandPose},
 {key:'meeting-point',name:'Meeting point',pose:[-14.85,51.89,pi,.114]},
 {key:'entrance',name:'North entrance',pose:[-8,52.76,0,.055]},
 ...booths.map(standFront).map(p=>({key:'booth/'+p.id,name:p.name,booth:p,
   pose:[p.x+p.dir*4.29,p.z,p.dir*pi/2,.214]}))
]
export function clear(x,z,obstacles){
 if(Math.abs(x)>58.92||Math.abs(z)>55.01)return false
 return !obstacles.some(([a,b,c,d])=>x>a-.29&&x<c+.29&&z>b-.29&&z<d+.29)
}
// Publishers and Nintendo sometimes exhibited the same title. Use a
// separate address for the second copy to keep return trips unambiguous.
export function destination(key,targets,aspect){
 if(key==='hardware')return cabinetPose(aspect)
 if(key==='colors')return surveyPose(aspect)
 const [type,id]=key.split('/')
 if(type==='game'||type==='symbol'||type==='satellite'){
   const copies=targets.filter(t=>t.info.game?.id===id)
   const site=type==='symbol'?['sfc','gb','vb']:type==='satellite'?['bs']:['publisher']
   const target=copies.find(t=>site.includes(t.info.key))
   return (target||(type==='game'&&copies[0]))?.info?.pose
 }
 return places.find(p=>p.key===key)?.pose
}
export function zone(x,z){
 if(z>-.95&&z<4)return 'Central aisle'
 if(x>25&&z<0)return z< -40?'Video previews':'Nintendo 64'
 if(x< -26&&z<0)return 'Lecture hall'
 if(x< -26&&z>0)return z<28?'Super Famicom':z<39?'Game Boy':'Virtual Boy'
 if(x>25&&z<22&&z>0)return 'Business meetings'
 if(x>8&&x<25&&z<0&&z> -29)return 'Satellaview'
 if(z>50&&x> -22&&x< -9)return 'Meeting point'
 if(z>50)return 'North entrance'
 return 'Publisher booths'
}
export function floorMap(pos,yaw,mini=false){
 const rect=(x,z,w,d,color)=>`<rect x="${x}" y="${z}" width="${w}" height="${d}" fill="${color}" rx=".39"/>`
 const text=(x,z,s,size=2.18)=>mini?'':`<text x="${x}" y="${z}" font-size="${size}" text-anchor="middle" dominant-baseline="central">${s}</text>`
 const link=(key,label,body)=>mini?body:`<g role="button" tabindex="0" aria-label="${label}" data-go="${key}"><title>${label}</title>${body}</g>`
 const arrow=mini?'M0 -7 5 5 0 3 -5 5Z':'M0 -3.3 2.6 2.5 0 1.44 -2.6 2.5Z'
 return `<svg viewBox="-61 -57 122 114" aria-label="Floor plan, north at the bottom">
 ${rect(-60,-56,120,112,'#182747')+rect(-59,-.95,118,4.9,'#365077')}
 ${areas.map(([key,name,,x,z,w,d,c,label])=>link(key,name,rect(x,z,w,d-.26,c)+text(x+w/2,z+d/2,label,2.21))).join('')}
 <g pointer-events="none">${[-1,1].map(dir=>rect(39.5+dir*6.5-5.56,-38,1.84,32,'#0b214362')+rect(39.5+dir*6.5+3.72,-38,1.84,32,'#0b214362')).join('')}</g>
 ${booths.map(standFront).map(p=>link('booth/'+p.id,p.id+' '+p.name,rect(p.x-2.15,p.z-p.w/2,4.3,p.w-.166,'#536c94')+text(p.x,p.z,p.id,2.45))).join('')}
 ${link('xband','XBAND modem',rect(xbandSite.x-2.15,xbandSite.z-xbandSite.w/2,4.3,xbandSite.w-.16,'#6c499b')+text(xbandSite.x,xbandSite.z,'XB',1.96))}
 ${text(0,1.44,'CENTRAL AISLE',2.12)+text(-31,53,'HALL 2     •     NORTH ↓',2.07)+text(31,53,'HALL 1     •     NORTH ↓',2.07)}
 <g id="${mini?'pin':'location'}" transform="translate(${pos.x} ${pos.z}) rotate(${-yaw*180/pi})" pointer-events="none">
 <path d="M0 0 -13 -17 A21 21 0 0 1 13 -17 Z" fill="#ffdc4652"/>
 <path d="${arrow}" fill="#ffdb3a" stroke="#142141" stroke-width="${mini?1.4:.6}"/></g></svg>`
}
