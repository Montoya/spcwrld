import {booths} from './archive.js'
export const walkSpeed=4.25*1.35
export const fastSpeed=7.4*1.35
export const start=[29.5,29.5,-Math.PI/2,.157]
export const places=[
 ['Nintendo 64 Zone',start,'64'],
 ['64DD demonstration',[41.93,29.4,-Math.PI/2,.329],'DD'],
 ['Event theater',[-20.7,26,Math.PI/2,.07],'▶'],
 ['Symbolic Zone',[-28,-19,0,.08],'SF'],
 ['Publisher booths',[31,6,0,.11],'EX'],
 ['Video previews',[17.66,14.44,Math.PI,.03],'V'],
 ...booths.map(p=>[p.name,[p.x+(p.id===2?-p.w/8:p.id===3?-1.03:p.id===20?2.8:p.id===16?3.87:p.id===27?-1.21:0),p.z+p.dir*(p.id<=4?3.83:p.id===16?3.82:p.id===7?3.68:[8,12,20,25].includes(p.id)?3.51:2.48),p.id===16?.322:p.id===20?Math.PI-.28:p.dir===1?0:Math.PI,p.id===4?.214:p.id===9?.225:p.id===16?.136:p.id===25?.153:p.id===12?.209:p.id===7?.239:p.id===8?.163:.111],String(p.id).padStart(2,'0')]),
 ['Mario Kart 64',[14.78,35.53,Math.PI,-.078],'MK'],
 ['Star Fox 64',[6.14,23.29,0,-.078],'SF'],
 ['Blast Corps',[32.68,23.29,0,-.078],'BC'],
 ['Super Famicom',[-28.53,-24.32,0,-.076],'16'],
 ['Game Boy',[-42.35,-18.575,Math.PI/2,-.077],'GB'],
 ['Vibration pack',[48.38,26.865,-Math.PI/2,-.255],'VP'],
 ['64DD cases',[47.96,31.935,-Math.PI/2,-.249],'DD'],
 ['Press room',[-49.67,31.55,0,.125],'PR'],
 ['Tournament aisle',[42.5,29.3,Math.PI/2-.044,.07],'↩'],
 ['Upright kiosk',[48.23,25.34,-Math.PI/2,-.047],'64'],
 ['Bass Fishing No. 1',[-32.25,-24.32,0,-.078],'SF'],
 ['Mother 3 / EarthBound 64',[13.34,35.53,Math.PI,.033],'V'],
 ['Zelda 64',[6.14,35.53,Math.PI,.033],'V'],
 ['Momotaro Dentetsu HAPPY',[-22.95,-24.32,0,-.076],'SF'],
 ['Four-screen corner',[.693,13.013,-3*Math.PI/4,-.065],'IV'],
 ['Mario Kart tournament',[2.52,26.93,Math.PI/2,.345],'MK']
]
// Stable links open the same poses as the map, with no automatic dialog
// or unrequested YouTube connection. Regular visits still begin in the aisle.
export const landmarks={
 'mother-3':44,'earthbound-64':44,'zelda-64':45,'super-famicom':36,'game-boy':37,'tournament':48,'tomy':8,'human':12,'konami':7,'sammy':20,'enix':26,'epoch':22,'j-wing':31,'bandai':24,'seta':6,
 momotaro:46,'shining-scorpion':36,compile:21,'rev-limit':6,'64dd':1,'acclaim':14,'press-room':40,'theater':2,'bass-fishing':43,'preview-corner':47
}
export function arrival(hash){
 const key=hash.slice(1).toLowerCase()
 if(key==='seta-golf')return [booths[0].x+2.937,booths[0].z+2.68,0,-.093]
 return Object.hasOwn(landmarks,key)?places[landmarks[key]][1]:start
}
export function zone(x,z){
 if(z>15&&z<35.5&&x< -44)return 'Press room'
 if(z>12)return x>0?'Nintendo 64 Zone':'Event Zone'
 if(z>2.1)return 'Main aisle'
 return x< -10?'Symbolic Zone':'Publisher booths'
}
export function clear(x,z,blocks){
 if(Math.abs(x)>54.6||Math.abs(z)>43.1)return false
 return !blocks.some(([a,b,c,d])=>x>a-.3&&x<c+.3&&z>b-.3&&z<d+.3)
}
export function nearest(targets,{x,z},yaw){
 let best=null,score=Infinity
 for(const t of targets){
 const dx=t.x-x,dz=t.z-z,d=Math.hypot(dx,dz)
 if(d>t.range)continue
 if(t.face){
   const {p,n}=t.face
   if((x-p.x)*n.x+(z-p.z)*n.z<=0)continue
 }
 const dot=(-dx*Math.sin(yaw)-dz*Math.cos(yaw))/(d||1)
 if(dot<.53&&!['stage','press'].includes(t.info.key))continue
 const distance=d+(1-dot)*1.2
 if(distance<score){best=t;score=distance}
 }
 return best?.info
}
export function floorMap(pos,yaw){
 const rect=(x,z,w,d,fill)=>`<rect x="${x}" y="${z}" width="${w}" height="${d}" rx=".45" fill="${fill}"/>`
 const text=(x,z,t,size=2.2)=>`<text x="${x}" y="${z}" text-anchor="middle" dominant-baseline="central" font-size="${size}">${t}</text>`
 const group=(i,shape)=>`<g data-go="${i}" tabindex="0" role="button" aria-label="${places[i][0]}">${shape}</g>`
 return `<svg viewBox="-59 -47 118 94" aria-label="Clickable hall plan with north on the right">
 ${rect(-55,-43,110,86,'#202c43')}
 ${rect(-55,1,110,11,'#663442')+text(0,6,'MAIN AISLE',2.3)+text(45,6,'NORTH →')+text(-45,6,'← SOUTH')}
 ${group(0,rect(0,13,51,26,'#1c50b4')+text(33,21,'NINTENDO 64',3.25)+text(33,25,'ZONE'))}
 ${group(1,rect(46.9,21,5.7,16,'#d82842')+text(49.75,29,'DD'))}
 ${group(2,rect(-49,13,43,26,'#584cad')+rect(-47,18,6,16,'#302d62')+text(-31,25,'EVENT',2.83)+text(-31,28,'THEATER',2.83))}
 ${group(48,rect(-20.5,20.73,12.4,12.4,'#292659')+text(-14.3,28.2,'KART',2.34)+Array.from({length:12},(_,i)=>rect(-18.5+i%6*1.4,22.13+Math.floor(i/6)*1.4,1.42,1.42,(i+Math.floor(i/6))%2?'#fff':'#111520')).join(''))}
 ${group(40,rect(-55,15,10.9,20.5,'#725790')+text(-49.7,24.3,'PRESS',2.2)+text(-49.7,27,'ROOM',2.2))}
 ${group(3,rect(-49,-37,37,36,'#0c806f')+text(-28,-19,'SYMBOLIC ZONE',3))}
 ${group(37,rect(-47.5,-35,4.9,32,'#134753')+text(-45,-19,'GB'))}
 ${group(47,'<path d="M.6 19.1 A6.1 6.1 0 0 1 6.7 13 L6.7 15.3 L2.9 19.1Z" fill="#6f58ac"/>'+[0,1,2,3].map(i=>`<rect transform="translate(${1.97+i*1.13} ${18.01-i*1.13}) rotate(-45)" x="-.63" y="-.53" width="1.26" height="1.06" rx=".17" fill="#fffbea"/>`).join(''))}
 ${group(5,rect(6.5,14,17,4,'#4869a1')+text(15,16,'VIDEO',1.9))}
 ${group(36,rect(-38,-31,21,5,'#166056')+text(-27.5,-28.5,'SUPER FAMICOM',1.8)+rect(-38,-13,21,5,'#166056')+text(-27.5,-10.5,'SUPER FAMICOM',1.8))}
 ${booths.map((p,i)=>group(i+6,rect(p.x-p.w/2,p.z-(p.dir>0?5.8:0),p.w,5.8,'#586d94')+text(p.x,p.z-p.dir*2.9,p.id))).join('')}
 <path transform="translate(${pos.x} ${pos.z}) rotate(${-yaw*180/Math.PI})" d="M0 -3.4L2.6 2.7 0 1.6 -2.6 2.7Z" fill="#ffdb36" stroke="#000" stroke-width=".4" pointer-events="none"/>
 </svg>`
}
export function drawMini(c,x,z,yaw){
 c.clearRect(0,0,380,240)
 c.save();c.translate(190,120)
 c.scale(3.15,2.54)
 const area=(x,z,w,h,col)=>{c.fillStyle=col;c.fillRect(x,z,w,h)}
 area(-55,-43,110,86,'#27334b')
 area(-55,2,110,9,'#904453')
 area(-49,-37,37,36,'#1c816f')
 area(0,13,51,26,'#265ab9')
 area(-49,13,43,26,'#6552aa')
 area(-55,15,11,20.5,'#977db6')
 for(const p of booths)area(p.x-p.w/2,p.z-(p.dir>0?5.6:0),p.w-.45,5.6,'#8293ae')
 for(const [u,v,w,d] of [[-47,-33,3,28],[-37,-30,19,5],[-37,-13,19,5],[-46,18,5,16],[49,21,3.5,16],[1,19,22,3.5],[26,19,22,3.5],[1,36.7,22,3.5],[27.7,36.7,20,3.5],[7,17,16,2]])area(u,v,w,d,'#0f203e90')
 c.save()
 c.translate(4.27,16.59);c.rotate(-Math.PI/4)
 for(let i=0;i<4;i++)area(-2.92+i*1.49,-.51,1.27,1.02,'#e4e7fd')
 c.restore()
 for(let i=0;i<5;i++)area(-34+3*i,17,1.6,18,'#c5c6fa88')
 c.strokeStyle='#d4cfff';c.lineWidth=.45;c.strokeRect(-20.5,20.73,12.4,12.4)
 c.restore()
 c.save();c.translate(190+x*3.15,120+z*2.54);c.rotate(-yaw)
 c.fillStyle='#ffed7655';c.beginPath();c.moveTo(0,0);c.arc(0,0,48,-2.28,-.86);c.fill()
 c.fillStyle='#ffdf28';c.lineWidth=3;c.strokeStyle='#071127';c.lineJoin='round'
 const arrow=new Path2D('M0 -17 L13 13 L0 8 L-13 13 Z')
 c.stroke(arrow);c.fill(arrow);c.restore()
}
