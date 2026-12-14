import * as T from 'three'
import {printed,wordmark} from './graphics.js'
import {controller} from './controller.js'
import {sign,white,ink,red,yellow,blue,green} from './art.js'

const black='#222632',shellGray='#c2c3c9',half=Math.PI/2
const acrylic=new T.MeshBasicMaterial({color:'#acdfff',transparent:true,opacity:.105,depthWrite:false})
const edge=new T.MeshBasicMaterial({color:'#dcfaff',transparent:true,opacity:.59,depthWrite:false})
const dome=new T.SphereGeometry(.5,36,18,0,Math.PI*2,0,Math.PI/2)
const bubble=new T.MeshPhongMaterial({color:'#a7c2ff',specular:'#f9feff',shininess:72,transparent:true,opacity:.182,depthWrite:false})
const sheen=new T.MeshBasicMaterial({color:'#eefaff',transparent:true,opacity:.18,depthWrite:false})
export function hardware(b){
 const {local,item,box,round,pole,ball,panel,rod,shadow}=b
 const pad=controller(b)
 function console64(x,y,z,scale=1,dd=false,cart=true){
 local(x,y,z,0,()=>{
 // 260 × 190 mm footprint. Front edge points towards local +Z.
 const shell='#353643',low='#242531'
 if(dd){
 round(0,.041,0,.26,.082,.196,low)
 round(0,.045,.099,.211,.056,.01,black)
 box(0,.046,.105,.166,.009,.003,'#03040a')
 pole(.092,.045,.107,.012,.004,white,half)
 box(0,.076,.1,.025,.004,.005,'!#e01f16')
 }
 local(0,dd?.083:0,0,0,()=>{
 round(0,.028,0,.257,.047,.187,low)
 round(0,.051,0,.253,.033,.184,shell)
 for(const s of [-1,1]){
 for(const d of [-1,1]){
 pole(s*.102,.027,d*.073,.054,.046,low)
 pole(s*.102,.054,d*.073,.055,.018,shell)
 }
 round(s*.104,.07,-.007,.037,.012,.151,shell)
 round(s*.102,.077,.045,.021,.007,.028,s===1?'#505365':black)
 for(let i=0;i<10;i++)box(s*.129,.034,-.048+i*.01,.003,.015,.004,'#11121a')
 }
 ball(0,.061,-.004,.24,.046,.179,shell)
 round(0,.079,-.036,.136,.012,.042,black)
 if(cart){
 round(0,.099,-.036,.115,.038,.019,'#8b8e90')
 panel(0,.1,-.026,.082,.022,wordmark(3.73))
 }
 round(0,.082,.038,.075,.007,.046,'#484955')
 for(let i=0;i<7;i++)box(0,.086,.027+i*.0035,.06,.001,.0015,black)
 for(const a of [-.101,-.051,.051,.101]){
 pole(a,.037,.099,.028,.012,'#b0b2b8',half)
 pole(a,.037,.106,.022,.004,'#272730',half)
 for(let n=-1;n<=1;n++)pole(a+n*.005,.037,.108,.0025,.001,'#adaeaa',half)
 }
 round(0,.044,.094,.036,.032,.005,black)
 panel(0,.044,.097,.031,.027,printed('n64',1.148))
 box(0,.016,.096,.009,.003,.003,'!#ff3629')
 })
 },scale)
 }
 function cover(x,y,z,w,h,d){
 box(x,y+h/2,z,w,h,d,acrylic)
 for(const s of [-1,1]){
 box(x+s*w/2,y+h,z,.004,.004,d,edge)
 box(x,y+h,z+s*d/2,w,.004,.004,edge)
 for(const t of [-1,1])box(x+s*w/2,y+h/2,z+t*d/2,.004,h,.004,edge)
 }
 box(x-w*.22,y+h/2,z+d/2,.014,h*.93,.001,sheen,0,0,-.29)
 box(x-w*.155,y+h/2,z+d/2,.005,h*.93,.001,sheen,0,0,-.29)
 }
 function display(x,y,z,rumble,controller=true){
 local(x,y,z,0,()=>{
 round(0,0,0,.46,.027,.35,'#22242b')
 console64(0,.014,0,1.42,false,controller)
 cover(0,.014,0,.44,.218,.335)
 if(!controller)return
 // A cable loops from the left socket over the lip of the acrylic plinth.
 pole(-.143,.066,.164,.029,.032,black,half)
 const wire=[[-.143,.066,.177],[-.162,.049,.209],[-.188,.021,.282],[-.177,.006,.362],[-.145,.009,.379],[-.113,.028,.318],[-.084,.066,.244],[-.032,.097,.212],[0,.125,.232]]
 for(let i=1;i<wire.length;i++)rod(wire[i-1],wire[i],.009,black)
 round(0,.031,.341,.142,.063,.132,'#565963')
 pad(0,.086,.351,.072,-1.25,rumble)
 })
 }
 // These uprights differ from the long row of conventional pedestals.
 // The TV close-up shows a single curved dome and a separate pad cradle.
 function upright(){
   shadow(0,0,1.92,1.87)
   round(0,.099,0,1.04,.182,.924,'#25283b')
   round(0,.71,-.097,.697,1.24,.605,'#474955')
   round(0,1.583,-.242,.674,2.52,.422,'#373740')
   for(const s of [-1,1]){
    rod([s*.318,.603,-.091],[s*.554,2.715,-.051],.144,'#c2c6cf')
    for(let j=0;j<4;j++)box(s*.495,2.01-.034*j,.025,.064,.015,.01,'#1b2232')
   }
   ball(0,2.788,-.118,1.25,.506,.831,'#1e2333')
   ball(0,2.81,.182,.844,.274,.253,'#185093')
   panel(0,2.8,.312,.604,.147,sign('NINTENDO ⁶⁴','#185093',white,4.7,true))
   round(0,2.51,.015,1.081,.241,.276,'#171a2c')
   pole(0,1.006,.237,.803,.124,'#34364b')
   for(let i=0;i<4;i++)box(-.077+i*.05,1.323,.01,.045,.139,.083,[red,blue,green,yellow][i])
   console64(0,1.072,.255,1.525)
   item(dome,0,1.072,.251,.667,.634,.667,bubble)
   for(const side of [-1,1]) {
     rod([side*.329,1.076,.238],[side*.318,1.168,.245],.009,edge)
     rod([side*.318,1.168,.245],[side*.283,1.226,.25],.008,edge)
   }
   ball(-.147,1.313,.406,.046,.026,.02,sheen)
   round(.474,1.162,.206,.124,.254,.178,'#676b7b')
   pad(.456,1.145,.366,.069,-.279,true)
   const cable=[[.48,1.203,.334],[.528,1.041,.368],[.53,.708,.413],[.455,.631,.412],[.381,.678,.38],[.348,.988,.265]]
   for(let i=1;i<cable.length;i++)rod(cable[i-1],cable[i],.011,black)
 }
 function driveStand(){
 // The NOA close-up shows a loose drive and disk at left and a drive
 // installed under the console on the right, inside one clear case.
 local(0,0,1.73,0,()=>{
 for(const s of [-1,1])pole(s*.66,.472,0,.884,.944,'#1c3993')
 box(0,.472,0,1.38,.944,.9,'#e3e5e2')
 box(0,.947,0,1.39,.024,.91,'!#e4fff3')
 box(0,.828,.452,1.38,.244,.007,'!#d1efe8')
 panel(0,.816,.461,.631,.193,sign('NINTENDO ⁶⁴   ディスクドライブ',white,ink,4.4))
 panel(0,.476,.454,.364,.194,sign('64DD',white,ink,2.1,true))
 cover(0,.956,0,1.398,.403,.866)
 console64(.281,.964,-.073,1.47,true,false)
 round(-.283,1.026,.047,.38,.124,.283,'#2c2c34')
 round(-.283,1.027,.186,.314,.082,.017,'#23222b')
 box(-.283,1.027,.197,.263,.012,.005,'#090911')
 pole(-.147,1.028,.198,.017,.007,white,half)
 round(-.283,1.027,.26,.165,.011,.162,'#8d8f94')
 box(-.283,1.034,.281,.131,.002,.07,black)
 shadow(0,0,3.45,1.82)
 })
 }
 // MPEG Special vol. 4 at 3:51 shows a second, stepped right-hand case.
 function driveRack(){
 local(2.535,0,1.354,0,()=>{
 box(0,.365,0,1.38,.73,1.03,'#eeeae6')
 box(0,.931,-.245,1.38,.405,.54,'#eeeae6')
 for(let i=0;i<2;i++){
 const z=.255-i*.502,y=.73+i*.404
 for(const s of [-1,1])console64(s*.314,y,z,1.97,true,false)
 cover(0,y,z,1.38,.409,.51)
 box(0,y+.201,z+.255,1.374,.406,.004,new T.MeshBasicMaterial({color:'#191726',opacity:.32,transparent:true,depthWrite:false}))
 }
 box(0,1.658,-.379,1.378,.244,.213,white)
 panel(0,1.657,-.269,1.357,.19,sign('NINTENDO ⁶⁴    ディスクドライブ',white,ink,7))
 shadow(0,0,2.32,1.71)
 })
 }
 function rumbleCase(){
 local(-2.535,0,1.354,0,()=>{
 box(0,.49,0,1.38,.98,.935,'#2160a3')
 box(0,.986,0,1.38,.033,.941,'!#edf4ff')
 cover(0,1.004,0,1.369,.66,.918)
 // The broadcast at 8:37 shows an inclined pad on a small clear stand,
 // its coiled cable, and a loose pack with a separate caption card.
 local(.103,1.339,-.073,-.435,()=>{
   pad(0,0,0,.151,-.42,true)
   round(0,-.326,-.073,.267,.024,.216,'#c0c6ce')
   round(0,-.31,-.076,.216,.019,.157,edge)
   for(const side of [-1,1]){
     const a=.066*side
     rod([a,-.312,-.095],[a,-.032,-.064],.024,'#99a6ae')
     rod([a,-.311,-.095],[a,-.127,.031],.018,edge)
     rod([a,-.127,.031],[a,-.091,.053],.021,'#b3bbc4')
   }
   round(0,-.126,.019,.193,.029,.057,'#a9b4c3')
   const cable=[[0,.224,-.121],[-.015,.256,-.169],[-.124,.227,-.193],[-.224,.08,-.182],[-.272,-.195,-.166],[-.338,-.313,-.123]]
   for(let i=1;i<cable.length;i++)rod(cable[i-1],cable[i],.013,black)
 })
 let end
 for(let i=0;i<=96;i++){
   const a=i*Math.PI/8
   const start=[-.259+.105*Math.sin(a),1.024+.00093*i+.012*Math.sin(2*a),-.273+.052*Math.cos(a)]
   if(end)rod(end,start,.013,black)
   end=start
 }
 rod(end,[-.442,1.022,-.133],.013,black)
 round(-.473,1.023,-.136,.079,.042,.047,black)
 local(-.302,1.011,.19,-.39,()=>{
   round(0,.041,.01,.212,.064,.207,shellGray)
   round(0,.095,-.019,.199,.095,.151,'#b4b6be',.32)
   box(0,.037,.114,.147,.017,.012,'#424152')
 })
 box(.339,1.046,.297,.322,.103,.015,white,-.71)
 panel(.339,1.047,.309,.315,.098,sign('振動パック',white,ink,3.24),0,-.71)
 panel(0,.773,.472,1.31,.216,sign('NINTENDO ⁶⁴    振動パック',white,ink,6))
 shadow(0,0,2.32,1.71)
 })
 }
 function sfc(){
 round(0,1.048,1.428,.367,.101,.29,'#b4b6bd')
 round(0,1.099,1.416,.274,.042,.221,'#898f98')
 round(0,1.139,1.38,.184,.072,.03,'#bebdc2')
 for(const a of [-1,1])box(.1*a,1.118,1.469,.052,.027,.041,'#656674')
 cover(0,1.005,1.43,.433,.2,.34)
 sfcPad(0,1.062,1.782)
 }
 function sfcPad(x,y,z){
 local(x,y,z,0,()=>{
 round(0,0,0,.235,.113,.04,'#dadbe1')
 for(const a of [-1,1])pole(.09*a,0,0,.14,.043,'#c7cad1',half)
 for(const a of [0,half])box(-.09,0,.025,.083,.026,.017,black,0,0,a)
 for(let i=0;i<4;i++)pole(.09+.032*Math.cos(i*half),.028*Math.sin(i*half),.026,.025,.021,[red,blue,green,yellow][i],half)
 for(const a of [-1,1])round(.018*a,-.012,.024,.023,.008,.006,'#414753',0,0,.5)
 },1,-1.22)
 }
 function gb(x,y,z,i){
 round(x,1.023,z,.155,.04,.193,'#515560')
 round(x,1.071,z-.048,.074,.099,.053,'#444a53')
 local(x,y,z,0,()=>{
 const col=['#b2b7bf',red,blue,yellow,black][i%5]
 round(0,0,0,.138,.231,.035,col)
 round(0,.044,.017,.125,.106,.012,black)
 box(-.037,-.042,.022,.044,.014,.012,black)
 box(-.037,-.042,.023,.014,.044,.012,black)
 for(const s of [-1,1])pole(.037+.015*s,-.04-.007*s,.022,.02,.014,'#373240',half)
 for(const a of [-1,1])box(.013*a,-.084,.02,.018,.006,.007,black,0,0,.3)
 },1,-.61)
 }
 return {pad,upright,driveStand,driveRack,rumbleCase,display,sfc,sfcPad,gb,cover,console64}
}
