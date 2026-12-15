// Use only the visible page. A picture of a stationary grid would pass a
// texture-loading test, so compare the center of the projected screen.
import assert from 'node:assert/strict'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

export async function cubeCheck(browser,base){
 for(const mobile of [false,true]){
   const viewport=mobile?{width:390,height:844}:{width:1280,height:760}
   const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile})
   const errors=[],clips=[]
   const press=s=>page.locator(s)[mobile?'tap':'click']()
   const path=name=>join(tmpdir(),'sw-64dd-'+(mobile?'phone':'desktop')+'-'+name+'.png')
   page.setDefaultTimeout(14000)
   page.on('pageerror',e=>errors.push(e.message))
   page.on('request',r=>{
     if(r.method()!=='GET'&&r.method()!=='HEAD')errors.push(r.method()+' '+r.url())
     if(/(stadium-cube|nico-drive)\.mp4/.test(r.url()))clips.push(r.url())
   })
   await page.route('https://**/*',r=>r.abort())
   await Promise.all([
     page.waitForResponse(r=>r.url().endsWith('/signs/dd-demo.jpg')&&r.ok()),
     page.goto(new URL('#64dd',base).href)
   ])
   await page.locator('#load').waitFor({state:'hidden'})
   await page.locator('#action').waitFor()
   assert.match(await page.locator('#action').innerText(),/64DD/)
   // Sample a small region wholly inside the cube, clear of the kiosks.
   const frame=async name=>{
     const image=await page.screenshot({path:path(name)})
     return page.evaluate(async data=>{
       const im=new Image()
       im.src='data:image/png;base64,'+data
       await im.decode()
       const canvas=document.createElement('canvas')
       const ctx=canvas.getContext('2d')
       const y=innerWidth<innerHeight?innerHeight*.605:innerHeight*.662
       ctx.drawImage(im,innerWidth/2-24,y-24,48,48,0,0,16,16)
       return Array.from(ctx.getImageData(0,0,16,16).data)
     },image.toString('base64'))
   }
   const difference=(a,b)=>a.reduce((sum,v,i)=>sum+Math.abs(b[i]-v),0)/a.length
   const green=pixels=>pixels.filter((v,i)=>i%4===1&&v>pixels[i-1]+60&&v>pixels[i+1]+60).length
   const motion=async phase=>{
     await page.waitForTimeout(420)
     const a=await frame(phase+'-a')
     await page.waitForTimeout(730)
     const b=await frame(phase+'-b')
     assert.ok(difference(a,b)>5,phase+' must show different frames without any input')
     assert.ok(green(a)<20&&green(b)<20,'show photos should be restored')
   }
   await motion('default')
   assert.deepEqual(clips,[],'gallery video must stay unloaded until requested')
   await press('#action')
   await press('#dialog .original')
   for(const film of ['stadium-cube','nico-drive']){
     await page.waitForFunction(id=>{
       const v=document.querySelector('#viewer video')
       return v?.currentSrc.endsWith(id+'.mp4')&&!v.paused&&!v.muted&&v.currentTime>.15
     },film)
     await press('#viewer [data-next]')
   }
   assert.match(await page.locator('#viewer .credit').innerText(),/Club Nintendo/)
   assert.ok(await page.locator('#viewer video').evaluate(v=>v.hidden&&v.paused))
   await press('#viewer [data-dismiss]')
   await press('.tryPhoto summary')
   const input=page.locator('#photo')
   await input.setInputFiles({name:'invalid.jpg',mimeType:'image/jpeg',buffer:Buffer.from('invalid')})
   await page.locator('.tryPhoto [role=alert]').waitFor()
   // A solid green test swatch makes restoration observable at any angle.
   const swatch=await page.evaluate(()=>{
     const sheet=document.createElement('canvas')
     const g=sheet.getContext('2d')
     g.fillStyle='#00ff00'
     g.fillRect(0,0,sheet.width,sheet.height)
     return sheet.toDataURL().split(',')[1]
   })
   await input.setInputFiles({name:'swatch.png',mimeType:'image/png',buffer:Buffer.from(swatch,'base64')})
   await page.locator('#dialog').waitFor({state:'hidden'})
   await page.waitForTimeout(320)
   assert.ok(green(await frame('local'))>225,'the local photo should cover the visible faces')
   await press('#action')
   await press('.tryPhoto summary')
   await press('#reset')
   await motion('restored')
   assert.deepEqual(errors,[])
   await page.close()
   console.log(mobile?'Phone':'Desktop','64DD motion, gallery films, invalid file, local photo and reset passed')
 }
}

