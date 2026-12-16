// Approach a cabinet using the actual touch stick. Delay the clip while
// keeping the rest of the page online. Run against the Vite dev server.
import assert from 'node:assert/strict'

export async function approachCheck(browser,base){
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2})
 const errors=[]
 page.setDefaultTimeout(12000)
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/src/main.js*',async route=>{
   const response=await route.fetch()
   const body=await response.text()
   await route.fulfill({response,body:body+ `
     window.moveToPose=visit
     window.eye=()=>pos.toArray()
     window.display=()=>screens.filter(s=>s.chapter==='dkk'&&s.visible)
       .map(s=>[s.material.map?.isVideoTexture?'video':s.material.map?'still':'empty',s.playing])
   `})
 })
 let started,unblock
 const requested=new Promise(r=>{started=r})
 const gate=new Promise(r=>{unblock=r})
 await page.route('**/demos/mobile/dkk.mp4',async route=>{
   started()
   await gate
   await route.continue()
 })
 await page.goto(new URL('#entrance',base).href)
 await page.waitForFunction(()=>!!window.eye)
 const video=page.locator('.crt-video')
 assert.equal(await video.count(),1)
 const client=await page.context().newCDPSession(page)
 const stick=await page.locator('#stick').boundingBox()
 const input=(type,touchPoints=[])=>client.send('Input.dispatchTouchEvent',{type,touchPoints})
 await page.evaluate(()=>moveToPose([-30.39,-14.90,0,-.03]))
 await page.waitForTimeout(280)
 const finger={x:stick.x+stick.width/2,y:stick.y+5}
 await input('touchStart',[finger])
 await page.waitForFunction(()=>eye()[2]<-19)
 await Promise.race([requested,page.waitForTimeout(3300).then(()=>{throw Error('Missing download on approach')})])
 await page.waitForFunction(()=>eye()[2]<-23.6)
 await input('touchEnd')
 await page.waitForFunction(()=>display().some(([kind])=>kind==='still'))
 assert.ok(await video.evaluate(v=>v.muted&&v.paused))
 await page.screenshot({path:'/tmp/sw-approach-loading.jpg',quality:92})
 await page.evaluate(()=>{
   window.stalls=[]
   const v=document.querySelector('.crt-video')
   v.addEventListener('waiting',()=>{if(v.currentTime>.05)stalls.push(v.currentTime)})
 })
 unblock()
 await page.waitForFunction(()=>display().some(([kind])=>kind==='video')&&!document.querySelector('.crt-video').muted)
 const report=await video.evaluate(async v=>{
   const start=v.currentTime,began=performance.now()
   await new Promise(r=>setTimeout(r,3100))
   const {totalVideoFrames,droppedVideoFrames}=v.getVideoPlaybackQuality()
   return {end:eye(),stalls,progress:v.currentTime-start,elapsed:(performance.now()-began)/1000,totalVideoFrames,droppedVideoFrames}
 })
 console.log('Walked up to a delayed Super Famicom clip',report)
 assert.deepEqual(report.stalls,[])
 assert.ok(report.progress>report.elapsed-.3)
 await page.screenshot({path:'/tmp/sw-approach-playing.jpg',quality:92})
 // A late response for Zelda may never replace the new station's film.
 let late
 const hold=new Promise(r=>{late=r})
 await page.route('**/demos/mobile/zelda.mp4',async route=>{
   await hold
   await route.continue().catch(()=>{})
 })
 const seen=page.waitForRequest('**/demos/mobile/zelda.mp4')
 await page.evaluate(()=>location.hash='game/zelda-64')
 await seen
 await page.evaluate(()=>location.hash='game/street-fighter-zero-2')
 await page.waitForFunction(()=>document.querySelector('.crt-video').title==='Street Fighter Zero 2')
 late()
 await page.waitForFunction(()=>document.querySelector('.crt-video').currentTime>.6)
 assert.equal(await video.evaluate(v=>v.title),'Street Fighter Zero 2')
 assert.ok(await video.evaluate(v=>!v.muted&&!v.paused))
 await page.close()
 const desk=await browser.newPage({viewport:{width:1440,height:900},hasTouch:true})
 desk.on('pageerror',e=>errors.push(e.message))
 await desk.goto(new URL('#game/zelda-64',base).href)
 await desk.locator('#load').waitFor({state:'hidden'})
 await desk.locator('#world').tap()
 await desk.waitForFunction(()=>[...document.querySelectorAll('.crt-video')].filter(v=>!v.paused&&v.currentTime>.25).length>=2)
 const active=await desk.locator('.crt-video').evaluateAll(videos=>videos.filter(v=>!v.paused).map(v=>v.title))
 assert.ok(new Set(active).size>=2)
 console.log('Touchscreen desktop live clips',active)
 await desk.close()
 assert.deepEqual(errors,[])
}
