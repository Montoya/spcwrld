// Visual inspection against the Vite development server. These views use the
// same camera, movement, collision checks and renderer as a regular visit.
// No camera controls or debug hooks are exposed in the production build.
import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
import {places} from '../src/navigation.js'
import {booths} from '../src/archive.js'

const half=Math.PI/2
const spotChecks={
 entry:[29.5,29.5,-half,.157],
 plant:[1.128,24.24,.082,-.209],
 branch:[-.691,22.794,-.936,-.02],
 vista:[-.703,27.79,-1.321,.044],
 queue:[24.78,29.68,.356,-.075],
 four:places[47][1],
 trouble:[21.98,14.933,Math.PI,-.026],
 troubleLeft:[21.98,14.933,Math.PI+.935,.086],
 troubleWall:[29.14,12.481,Math.PI+.462,.023],
 wallMid:[36.95,14.047,Math.PI,.089],
 wallRight:[44.537,14.68,Math.PI-.905,.075],
 wallFar:[48.78,12.464,Math.PI-.733,.073],
 wallFront:[35.75,23.88,-.096,.051],
 fourSide:[5.455,11.386,Math.PI-.323,.065],
 fourBack:[-1.224,18.312,-1.276,.039],
 corner:[27.967,33.529,-3.442,-.08],
 diagonal:[21.97,26.541,1.021,-.121],
 consoles:[9.01,23.35,.237,-.283],
 drive:[44.751,29.4,-half,.23],
 upright:[47.601,23.77,-1.695,-.032],
 north:[46.2,5.057,-1.04,.11],
 south:[-37.298,4.92,1.341,.092],
 aisle:[45.32,6.335,1.688,.092],
 backdrop:[23.15,-15.35,.923,.129],
 acclaim:[42.91,-16.741,Math.PI,.433],
 ivyside:[46.43,-15.505,3.348,.152],
 ivy:[42.89,-14.636,3.331,.213],
 cube:[39.374,-16.713,3.608,.643],
 humanDesk:[26.027,-15.238,Math.PI,-.246,41],
 humanAisle:[31.368,-16.456,Math.PI-.35,.12],
 humanRight:[24.46,-16.12,Math.PI-.419,.486,18],
 humanLeft:[27.33,-16.12,Math.PI+.419,.486,18],
 humanEdge:[20.311,-13.957,Math.PI+.946,.65,31],
 hudsonRight:[38.992,-15.776,-.266,.574,37],
 hudsonLeft:[34.39,-15.967,.296,.582,34],
 hudsonEdge:[41.42,-15.749,.552,.527,38],
 humanSign:[26.007,-16.744,Math.PI,.278,28],
 konami:[33.605,2.022,-.053,-.003],
 konamisign:[33.605,3.52,-.053,.367,42],
 konamiRight:[37.877,.124,.441,.464,27],
 konamiLeft:[25.354,.124,-.452,.464,27],
 konamiSeam:[26.353,-1.641,-.35,.928,31],
 konamiReturn:[37.018,-1.622,.417,.936,31],
 konamibend:[37.402,2.908,.715,.348],
 goemon:[34.84,2.31,0,-.112],
 racing:[10.585,2.381,.15,-.137],
 imagineer:[.861,4.36,-.625,.183],
 opposite:[44.85,-23.77,1.684,.111],
 seam:[51.172,-22.92,.687,.114],
 rumble:[48.63,26.865,-half,-.214],
 press:[-49.623,33.322,.064,.075],
 pressDesk:[-49.67,21.42,0,.16],
 pressSide:[-44.672,20.03,.932,.043,43],
 lamps:[27.412,12.213,.022,1.036],
 banks:[23.83,26.33,-1.035,.672],
 flags:[-36.32,18.28,1.553,.617,58],
 stageLights:[-35.63,25.371,1.527,.818,48],
 gb:[-40.139,-15.086,1.005,-.068],
 gbfront:[-38.1,-19.4,half,.087],
 gbsign:[-41.8,-19.4,half,.345,26],
 kartEnd:[-1.02,38.431,-half-.266,.051],
 kart:[14.78,35.66,Math.PI,-.206],
 bass:[-32.25,-24.32,0,-.078],
 mother:[13.34,36.613,Math.PI,.021],
 zelda:[6.14,36.613,Math.PI,.021],
 sfc:[-15.223,-17.73,2.012,.072],
 // Last two values are a tighter lens and eye height for inspection only.
 desk:[-22.38,-25.377,.593,-.568],
 shvc:[-22.38,-25.377,.525,-.485,25,1.647],
 joypad:[-22.38,-25.377,.697,-.557,12,1.61],
 pocket:[9.2,-30.72,Math.PI,-.431,17,1.64],
 blue:[3.65,-34.01,0,-.402,16,1.665],
 silver:[2.30,-30.764,Math.PI,-.39,16,1.59],
 handheld:[-43.48,-18.575,half,-.615,15,1.522],
 terminals:[9.2,-31.74,Math.PI,-.151],
 stage:[-14.987,25.94,half,.11],
 tournament:places[48][1],
 racePrint:[-1.376,26.93,half,.857,20],
 raceRim:[-3.212,23.98,half+.531,.916,27],
 raceSign:[-1.93,27.2,half,.659,45],
 raceSide:[-9.74,14.25,Math.PI+.487,.364],
 raceAisle:[14.564,29.456,half-.093,.177],
 raceUnder:[-13.423,28.926,half-.109,.335],
 raceWide:[39.21,29.351,half-.068,-.035,36,5.24],
 raceBack:[-31.18,26.43,-half,.273],
 long:[40.77,28.332,half,.084],
 theater:[-31.238,23.02,1.883,.109]
}
export async function walkthrough(browser,url){
 const edges=process.argv.includes('--edges')
 const base=join(tmpdir(),edges?'sw-edges':'sw-tour')
 mkdirSync(base,{recursive:true})
 const page=await browser.newPage({viewport:{width:1060,height:600}})
 const failures=[]
 page.on('pageerror',e=>failures.push(e.message))
 page.on('response',r=>{if(r.status()>=400)failures.push(r.status()+' '+r.url())})
 await page.route('https://**/*',r=>r.abort())
 await page.route('**/src/main.js*',async r=>{
   const res=await r.fetch()
   const body=await res.text()
   await r.fulfill({response:res,body:body+'\n'+`
    window.auditVisit=async pose=>{
       if(!clear(pose[0],pose[1],obstacles))return false
       visit(pose)
       resize()
       if(pose[4]){
          camera.fov=pose[4]
          camera.updateProjectionMatrix()
          pos.y=pose[5]??1.67
       }
       tv.activate()
       hud.hidden=true
       for(let i=0;i<3;i++)await new Promise(requestAnimationFrame)
       return {position:pos.toArray(),current:current?.displayTitle||current?.title,triangles:renderer.info.render.triangles,calls:renderer.info.render.calls}
    }`})
 })
 await page.goto(new URL('#entrance',url).href)
 await page.waitForFunction(()=>!!window.auditVisit)
 await page.waitForLoadState('networkidle')
 // Look back along each fascia at both exposed edges, including seams
 // hidden from the straight-on map poses. Then inspect the other aisle.
 const entries=edges?booths.flatMap(({id,name,x,z,w,dir})=>{
   const views=[]
   for(const side of [-1,1]){
     const dx=side*dir*(w/2+.73), dz=dir*1.64
     const aim=Math.atan2(dx,dir*3.46)
     views.push([id+(side<0?'L':'R')+' '+name,[x+dx,z+dz,aim,.251]])
   }
   const along=Math.min(w*.49,3.888)
   views.push([id+'B '+name,[x+along,z-dir*7.15,Math.atan2(along,-dir*2.48),.31]])
   return views
 }):[...Object.entries(spotChecks),...booths.map(b=>[String(b.id)+' '+b.name,places[b.id+5][1]])]
 const group=process.argv.slice(process.argv.indexOf('--tour')+1).filter(s=>s!=='--edges')
 const captures=[]
 for(const [name,pose] of entries){
   if(group.length&&!group.includes(name.split(' ')[0]))continue
   const result=await page.evaluate(p=>window.auditVisit(p),pose)
   if(!result){failures.push('Position blocked: '+name);continue}
   await page.waitForTimeout(250)
   const frame=await page.screenshot({type:'jpeg',quality:94,path:join(base,name.split(' ')[0]+'.jpg')})
   console.log(name,result.current||'walkway',result.triangles,'triangles',result.calls,'calls')
   captures.push([name,frame.toString('base64')])
 }
 assert.ok(captures.length)
 await page.close()
 const sheet=await browser.newPage()
 for(let i=0;i<captures.length;i+=12){
   const out=await sheet.evaluate(async views=>{
     const canvas=document.createElement('canvas')
     canvas.width=1200; canvas.height=250*Math.ceil(views.length/3)
     const ctx=canvas.getContext('2d')
     ctx.fillStyle='#131720';ctx.fillRect(0,0,canvas.width,canvas.height)
     ctx.fillStyle='white';ctx.font='16px system-ui'
     for(const [n,[name,jpeg]] of views.entries()){
       const image=new Image()
       image.src='data:image/jpeg;base64,'+jpeg
       await image.decode()
       const x=n%3*400,y=Math.floor(n/3)*250
       ctx.drawImage(image,x,y,400,226)
       ctx.fillText(name,x+7,y+244)
     }
     return canvas.toDataURL('image/jpeg',.9).split(',')[1]
   },captures.slice(i,i+12))
   writeFileSync(join(base,'sheet-'+(i/12)+'.jpg'),Buffer.from(out,'base64'))
 }
 await sheet.close()
 console.log(captures.length+' views saved to '+base)
 assert.deepEqual(failures,[])
 assert.equal(captures.length,group.length?new Set(group).size:entries.length,'Missing camera views')
}
