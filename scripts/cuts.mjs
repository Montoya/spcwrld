// Run this against the dev server to inspect both sides of every loop.
// All diagnostics are injected in a Playwright page. No debug route is shipped.
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import reels from '../src/reels.json' with {type:'json'}
import {cornerPreviews,publisherDisplays,filmSeconds} from '../src/displays.js'

async function contactSheets(browser,base,compact=false){
 const page=await browser.newPage()
 await page.route('**/local-cut-check',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Check local clips</title>'}))
 await page.goto(new URL('local-cut-check',base).href)
 const list=Object.entries(reels).map(([key,entry])=>[key,filmSeconds(entry),compact?'mobile/':''])
 for(let start=0;start<list.length;start+=12){
   const chunk=list.slice(start,start+12)
   const output=await page.evaluate(async exams=>{
     const canvas=document.createElement('canvas')
     canvas.width=960
     canvas.height=120*Math.ceil(exams.length/2)
     const ctx=canvas.getContext('2d',{willReadFrequently:true})
     ctx.fillStyle='#161920';ctx.fillRect(0,0,canvas.width,canvas.height)
     ctx.fillStyle='white';ctx.font='14px monospace'
     const notes=[]
     for(const [i,[name,duration,folder]] of exams.entries()){
       const v=document.createElement('video')
       v.muted=true;v.playsInline=true;v.preload='auto'
       const wait=event=>new Promise((resolve,reject)=>{
         const timeout=setTimeout(()=>reject(Error(name+' timed out on '+event)),6000)
         v['on'+event]=()=>{clearTimeout(timeout);resolve()}
         v.onerror=()=>{clearTimeout(timeout);reject(Error(name+' '+v.error?.message))}
       })
       const loaded=wait('loadeddata')
       v.src='demos/'+folder+name+'.mp4'
       await loaded
       if(!v.videoWidth||Math.abs(v.duration-duration)>.1)throw Error(name+' unexpected duration '+v.duration)
       const x=i%2*480,y=Math.floor(i/2)*120
       const times=[.001,.18,v.duration-.18,v.duration-.006]
       for(const [j,t] of times.entries()){
         const ready=wait('seeked')
         v.currentTime=t
         await ready
         ctx.drawImage(v,x+118*j,y,116,87)
       }
       ctx.fillText(name+'  '+v.duration.toFixed(2)+'s  '+v.videoWidth+'×'+v.videoHeight,x+6,y+106)
       notes.push(name)
       v.removeAttribute('src');v.load()
     }
     return {image:canvas.toDataURL('image/jpeg',.93).split(',')[1],notes}
   },chunk)
   const file='/tmp/sw-cuts-'+(compact?'mobile-':'')+start/12+'.jpg'
   writeFileSync(file,Buffer.from(output.image,'base64'))
   console.log(file,output.notes.join(' '))
 }
 await page.close()
}

async function liveChecks(browser,base){
 const page=await browser.newPage({viewport:{width:1000,height:610}})
 page.setDefaultTimeout(15000)
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 page.on('response',r=>{if(r.status()>=400&&!r.url().startsWith('https:'))errors.push(r.status()+' '+r.url())})
 await page.route('https://**/*',r=>r.abort())
 await page.route('**/src/main.js*',async route=>{
   const res=await route.fetch()
   const body=await res.text()
   await route.fulfill({response:res,body:body+'\n'+`
     window.inspectScreens=()=>screens.map(s=>({id:s.id,chapter:s.chapter,
       source:s.material.map?.image?.src||'',active:s.playing||false,version:s.material.map?.version,
       inRange:Number.isFinite(s.rangeSquared)&&s.rangeSquared<26**2,visible:s.visible}))
     window.focusTarget=(id)=>{
       const s=screens.find(t=>t.id===id)
       if(!s)return false
       for(const distance of [2.3,2.65,3.1,1.95,1.55,1.31,3.5,4,4.5]){
         const p=s.p.clone().addScaledVector(s.n,distance)
         const a=Math.atan2(s.n.x,s.n.z)
         if(!clear(p.x,p.z,obstacles)||nearest(targets,p,a)?.still!==id)continue
         visit([p.x,p.z,a,Math.atan2(s.p.y-1.67,distance)])
         return true
       }
       return false
     }`})
 })
 await page.goto(base+'#mother-3')
 await page.waitForFunction(()=>window.inspectScreens)
 await page.waitForLoadState('networkidle')
 await page.keyboard.press('ArrowUp')
 const travel=async (hash,name)=>{
    await page.evaluate(h=>{location.hash=h},hash)
    if(name)await page.waitForFunction(n=>document.querySelector('#action span').textContent===n,name)
 }
 const playing=key=>Array.from(document.querySelectorAll('video.crt-video')).some(v=>v.src.endsWith('/'+key+'.mp4')&&v.readyState>=2&&!v.paused&&v.currentTime>.04)
 await page.waitForFunction(playing,'mother')
 await travel('zelda-64','Zelda 64')
 await page.waitForFunction(playing,'zelda')
 await travel('acclaim','Turok')
 await page.waitForFunction(playing,'turok')
 // Only the tubes within the current view should be playing. One of
 // the ten is across the hall, in the Nintendo video row.
 await page.waitForFunction(()=>{
   const visible=window.inspectScreens().filter(s=>s.chapter==='turok'&&s.inRange)
   return visible.length>=2&&visible.every(s=>/\/(reels|demos)\/turok\.(jpg|mp4)$/.test(s.source))
 })
 const panels=await page.evaluate(()=>window.inspectScreens().filter(s=>s.chapter==='turok'))
 assert.equal(panels.length,10)
 assert.deepEqual(new Set(panels.filter(p=>p.id!==539).map(s=>s.id)),new Set(publisherDisplays[9].map(d=>d[0])))
 const loop=await page.evaluate(async()=>{
   let v=Array.from(document.querySelectorAll('.crt-video')).find(v=>v.src.endsWith('turok.mp4'))
   const start=performance.now()
   let last=v.currentTime,min=last,max=last,wraps=0,wrong=0
   while(performance.now()-start<11500&&wraps<2){
     await new Promise(requestAnimationFrame)
     const t=v.currentTime
     if(last-t>v.duration/2)wraps++
     max=Math.max(max,t);min=Math.min(min,t);last=t
     if(window.inspectScreens().some(s=>s.chapter==='turok'&&s.inRange&&!/turok\.(jpg|mp4)$/.test(s.source)))wrong++
   }
   return {min,max,wraps,wrong}
 })
 console.log('Turok screens',panels.length,'loop test',loop)
 assert.equal(loop.wraps,2)
 assert.equal(loop.wrong,0)
 await page.screenshot({path:'/tmp/sw-cuts-acclaim.jpg',quality:91})
 // Visit every set directly to check the feed after culling and re-entry.
 for(const id of [...panels.map(s=>s.id),...cornerPreviews]){
   assert.ok(await page.evaluate(i=>window.focusTarget(i),id),'No walkable viewing point for '+id)
   await page.waitForFunction(i=>{
     const s=window.inspectScreens().find(s=>s.id===i)
     return s?.visible&&s.active&&s.source.endsWith('/'+s.chapter+'.mp4')&&s.version>0
   },id)
 }
 console.log('Checked all ten Turok tubes and four corner feeds at close range')
 await travel('game-boy')
 await page.waitForFunction(()=>document.querySelector('#mini b').textContent==='Symbolic Zone')
 await travel('super-famicom')
 await page.waitForFunction(()=>document.querySelector('#action span').textContent!==''&&document.querySelector('#mini b').textContent==='Symbolic Zone')
 for(const [key,r] of Object.entries(reels).filter(([,v])=>v.primary)){
   const choices=await page.evaluate(k=>window.inspectScreens().filter(s=>s.chapter===k).map(s=>s.id),key)
   const chosen=await page.evaluate(ids=>ids.find(id=>window.focusTarget(id)),choices)
   assert.ok(chosen,'No walkable viewing point for '+key)
   await page.waitForFunction(playing,key)
   await page.waitForFunction(k=>window.inspectScreens().some(s=>s.chapter===k&&s.active&&s.source.endsWith('/'+k+'.mp4')),key)
   const versions=await page.evaluate(k=>window.inspectScreens().filter(s=>s.chapter===k&&s.active).map(s=>s.version),key)
   assert.ok(versions.length&&versions.every(v=>v>0),'Uninitialized texture for '+key)
   await page.screenshot({path:'/tmp/sw-test-'+key+'.jpg',quality:89})
   await page.keyboard.press('e')
   if(key==='puyo'){
     assert.match(await page.locator('#dialog .credit').innerText(),/Compile Club/)
     await page.locator('#dialog [data-next]').click()
   }
   await page.locator('#dialog .original[data-movie]').waitFor()
   await page.locator('#dialog .original').click()
   await page.waitForFunction(k=>{
     const v=document.querySelector('#viewer video')
     return v?.currentTime>.06&&v.src.endsWith('/'+k+'.mp4')
   },key)
   await page.locator('#viewer [data-dismiss]').click()
   console.log(key,'on',choices.length,'tubes, inspected',chosen)
   if(key==='quest'){
     await page.locator('#shop-tape').click()
     const src=await page.locator('#projection iframe').getAttribute('src')
     assert.match(src,/NIsdzP9VHsA/)
     assert.match(src,/rel=0&start=138/)
     assert.ok(!src.includes('undefined'))
     await page.locator('#leave').click()
   }else await page.locator('#dialog .close').click()
 }
 assert.deepEqual(errors,[])
 await page.close()
}
export async function cuts(browser,base){
 await contactSheets(browser,base)
 await contactSheets(browser,base,true)
 await liveChecks(browser,base)
}
