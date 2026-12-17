// Run against npm run dev, or set BASE_URL to a preview build.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const base=process.env.BASE_URL||'http://127.0.0.1:5173/'
const browser=await chromium.launch({
 channel:process.env.CHROME_CHANNEL||'chrome',
 args:['--enable-unsafe-swiftshader']
})
const details=process.argv.includes('--details')
const errors=[]
const deadline=setTimeout(()=>{console.error('Timed out during a browser check');process.exit(1)},210000)
try{
 if(process.argv.includes('--gamepad')){
   const {gamepadCheck}=await import('./gamepad-check.mjs')
   await gamepadCheck(browser,base)
 }else if(process.argv.includes('--languages')){
   const {localizationCheck}=await import('./localization-check.mjs')
   await localizationCheck(browser,base)
 }else if(process.argv.includes('--share')){
   const {shareImage}=await import('./share-image.mjs')
   await shareImage(browser,base)
 }else if(process.argv.includes('--history')){
   const {historyCheck}=await import('./history-check.mjs')
   await historyCheck(browser,base)
 }else if(process.argv.includes('--marks')){
   const {marksCheck}=await import('./marks-check.mjs')
   await marksCheck(browser,base)
 }else if(process.argv.includes('--approach')){
   const {approachCheck}=await import('./approach.mjs')
   await approachCheck(browser,base)
 }else if(process.argv.includes('--performance')){
   const {performanceCheck}=await import('./performance.mjs')
   await performanceCheck(browser)
 }else if(process.argv.includes('--programs')){
   const {programCheck}=await import('./program-check.mjs')
   await programCheck(browser,base)
 }else if(process.argv.includes('--index')){
   const {indexCheck}=await import('./index-check.mjs')
   await indexCheck(browser,base)
 }else if(process.argv.includes('--exhibits')){
   const {exhibits}=await import('./exhibits.mjs')
   await exhibits(browser,base,process.argv.includes('--online'))
 }else if(process.argv.includes('--cube')){
   const {cubeCheck}=await import('./cube-check.mjs')
   await cubeCheck(browser,base)
 }else if(process.argv.includes('--sound')){
   const {soundCheck}=await import('./sound-check.mjs')
   await soundCheck(browser,base)
 }else if(process.argv.includes('--cuts')){
   const {cuts}=await import('./cuts.mjs')
   await cuts(browser,base)
 }else if(process.argv.includes('--tour')){
   const {walkthrough}=await import('./walkthrough.mjs')
   await walkthrough(browser,base)
 }else for(const mobile of [false,true]){
 if(mobile&&details)break
 const page=await browser.newPage({deviceScaleFactor:details?1.75:1,viewport:mobile?{width:390,height:844}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile})
 page.setDefaultTimeout(20000)
 // Meter the real crowd output without depending on a speaker or microphone.
 if(!details)await page.addInitScript(()=>{
   window.AudioContext=class extends AudioContext{
    constructor(...args){
      super(...args)
      const create=this.createGain.bind(this)
      this.createGain=()=>{
        const gain=create()
        const meter=this.createAnalyser()
        meter.fftSize=4096
        gain.connect(meter)
        const data=new Float32Array(meter.fftSize)
        window.crowdMeter=()=>{
          meter.getFloatTimeDomainData(data)
          const power=data.reduce((s,n)=>s+n*n,0)/data.length
          return {gain:gain.gain.value,rms:Math.sqrt(power),state:this.state}
        }
        this.createGain=create
        return gain
      }
    }
   }
 })
 page.on('pageerror',err=>errors.push(err.message))
 page.on('response',resp=>{if(resp.request().resourceType()==='media'&&resp.status()>=400)console.warn('Playback request',resp.status(),new URL(resp.url()).hostname)})
 page.on('console',msg=>{if(msg.text().includes('Shader Error'))errors.push(msg.text())})
 if(!process.env.MEDIA)await page.route('https://**/*',route=>route.abort())
 await page.goto(base)
 await page.locator('#load').waitFor({state:'hidden'})
 const capture=async label=>{console.log('Capture',label);return page.screenshot({path:'/tmp/sw-'+(mobile?'mobile':'desktop')+'-'+label+'.jpg',quality:92,timeout:12000})}
 await page.waitForLoadState('networkidle')
 await page.waitForTimeout(520)
 assert.equal(await page.locator('#aim').count(),0)
 await capture('welcome')
 const locked=()=>document.pointerLockElement===document.getElementById('world')
 const releaseMouse=async()=>{
   await page.keyboard.press('Escape')
   await page.waitForFunction(()=>!document.pointerLockElement,null,{timeout:4000})
   assert.ok(await page.locator('#lockTip').isHidden())
 }
 const start=page.getByRole('button',{name:'Start',exact:true})
 if(mobile)await start.tap()
 else await start.click()
 assert.equal(await page.locator('#dialog').isVisible(),false)
 if(mobile)assert.equal(await page.evaluate(locked),false)
 else{
   await page.waitForFunction(locked)
   await releaseMouse()
 }
 await capture('arrival')
 const mouseLook=async(dx,dy)=>{
   await page.locator('#world').click()
   await page.waitForFunction(locked)
   // Move with no mouse buttons pressed.
   await page.mouse.move(640+dx,360+dy,{steps:6})
   await releaseMouse()
 }
 if(!mobile&&!details){
  // Sight lines along a bank and from a player facing its CRT.
  const marker=()=>page.locator('#mini canvas').evaluate(c=>c.toDataURL())
  const before=await marker()
  await page.mouse.move(640,360)
  await page.mouse.down()
  await page.waitForFunction(locked)
  await page.mouse.up()
  await page.locator('#lockTip').waitFor({state:'visible'})
  assert.equal(await page.locator('#lockTip').innerText(),'Press ESC to exit mouse lock')
  assert.equal(await page.locator('#aim').count(),0)
  await capture('locked')
  await page.mouse.move(335,247,{steps:6})
  await page.waitForFunction(src=>document.querySelector('#mini canvas').toDataURL()!==src,before)
  await page.locator('#lockTip').waitFor({state:'hidden',timeout:5000})
  assert.ok(await page.evaluate(locked))
  assert.equal(await page.locator('#aim').count(),0)
  await capture('free-look')
  await releaseMouse()
  assert.equal(await page.locator('#aim').count(),0)
  const after=await marker()
  await page.mouse.move(667,453)
  await page.waitForTimeout(110)
  assert.equal(await marker(),after,'Camera should stay still when unlocked')
  await capture('along')
  await page.locator('#map').click()
  await page.locator('button[data-go="0"]').click()
 }
 const jump=async n=>{
  await page.locator('#map').click()
  await page.locator('button[data-go="'+n+'"]').click()
 }
 if(details){
   const inspect=async(label,width=1280,height=720)=>{
     await page.keyboard.press('i')
     await page.locator('#viewTip').waitFor({state:'hidden'})
     await page.screenshot({path:'/tmp/sw-detail-'+label+'.jpg',quality:96,clip:{x:640-width/2,y:360-height/2,width,height}})
     await page.keyboard.press('i')
     console.log('Close-up',label)
   }
   await jump(1)
   await page.keyboard.down('w')
   await page.waitForTimeout(720)
   await page.keyboard.up('w')
   await mouseLook(24,-230)
   await inspect('controller',640,650)
   await jump(39)
   await mouseLook(-384,-605)
   await inspect('controller-side',670,680)
   await jump(37)
   await inspect('game-boy',1152,585)
   await jump(9)
   await inspect('imagineer',1144,676)
   await jump(14)
   await inspect('acclaim')
   await mouseLook(-86,-278)
   await inspect('cube')
   await jump(0)
   await mouseLook(663,66)
   await page.keyboard.down('w')
   await page.waitForTimeout(950)
   await page.keyboard.up('w')
   await mouseLook(-85,75)
   await inspect('row')
   await jump(4)
   await mouseLook(612,-36)
   await inspect('north')
   await jump(15)
   await page.keyboard.down('d')
   await page.waitForTimeout(1050)
   await page.keyboard.up('d')
   await mouseLook(-470,-160)
   await inspect('publisher-side')
   await jump(44)
   await inspect('mother')
   await jump(45)
   await inspect('zelda')
   await page.close()
   continue
 }
 await page.locator('#hideUi').click()
 assert.ok(await page.locator('#hud').evaluate(el=>el.inert))
 await page.locator('#world').click()
 assert.ok(!await page.locator('#hud').evaluate(el=>el.inert))
 if(mobile){
 const pad=await page.locator('#stick').boundingBox()
 assert.ok(pad&&pad.width>=100)
 const game=await page.context().newCDPSession(page)
 const touch=(type,touchPoints)=>game.send('Input.dispatchTouchEvent',{type,touchPoints})
 const finger={x:pad.x+pad.width/2,y:pad.y+3}
 await touch('touchStart',[{x:finger.x,y:pad.y+pad.height/2}])
 await page.waitForTimeout(800)
 assert.equal(await page.evaluate(()=>getSelection().isCollapsed),true)
 await touch('touchMove',[finger])
 await page.locator('#action').waitFor({state:'visible'})
 await touch('touchEnd',[])
 await page.waitForFunction(()=>!document.querySelector('#stick div').style.transform)
 assert.match(await page.locator('#action').innerText(),/64DD/)
 console.log('Touch walk reached the 64DD')
 }else{
 await page.locator('#world').click()
 await page.waitForFunction(()=>document.pointerLockElement===document.getElementById('world'))
 await page.keyboard.down('w')
 await page.locator('#action').waitFor({state:'visible'})
 await page.keyboard.up('w')
 await page.keyboard.press('e')
 await page.locator('.tryPhoto summary').waitFor()
 assert.equal(await page.evaluate(()=>Boolean(document.pointerLockElement)),false)
 await page.keyboard.press('Escape')
 console.log('Pointer lock, WASD, inspect and unlock passed')
 }
 await jump(1)
 await page.waitForFunction(()=>window.crowdMeter?.().rms>.00005)
 console.log('Crowd after first interaction',await page.evaluate(()=>window.crowdMeter()))
 await capture('drive')
 await page.locator('#action').click()
 await page.waitForFunction(()=>document.querySelector('#dialog .original img')?.naturalWidth>0)
 await capture('comparison')
 // The two film excerpts and the magazine scan precede the booth photos.
 for(let i=0;i<4;i++)await page.locator('#dialog [data-next]').click()
 await page.locator('#dialog button.original').click()
 await page.waitForFunction(()=>document.querySelector('#viewer .original img')?.naturalWidth>0)
 assert.match(await page.locator('#viewer .credit').innerText(),/Edge/)
 await capture('viewer')
 await page.locator('#viewer [data-zoom]').click()
 assert.ok(await page.locator('#viewer .original').evaluate(el=>el.scrollHeight>el.offsetHeight||el.scrollWidth>el.offsetWidth),'Zoom should expose more detail')
 await page.locator('#viewer [data-zoom]').click()
 await page.keyboard.press('ArrowLeft')
 assert.match(await page.locator('#viewer .credit').innerText(),/Nintendo of America/)
 await page.locator('#viewer [data-dismiss]').click()
 await page.locator('#dialog .close').click()
 if(!mobile){
 await mouseLook(0,-147)
 await capture('giant')
 // Walk toward the truss and inspect the statue from below.
 await page.keyboard.down('w')
 await page.waitForTimeout(740)
 await page.keyboard.up('w')
 await mouseLook(0,-148)
 await capture('giant-near')
 for(const [place,dx,dy] of [[38,435,-625],[39,-386,-600]]){
   await jump(place)
   await mouseLook(dx,dy)
   await capture('giant-'+place)
 }
 }
 await jump(12)
 await page.locator('#action').click()
 assert.match(await page.locator('figure').innerText(),/EGM|Human/)
 await page.locator('.close').click()
 await jump(7)
 await capture('booth')
 await page.locator('#action').click()
 assert.match(await page.locator('figure').innerText(),/Perfect Striker/)
 await page.waitForFunction(()=>document.querySelector('#dialog .original img')?.naturalWidth>0)
 await capture('inspector')
 if(process.env.MEDIA){
 await page.locator('#screening').click()
 await page.waitForFunction(()=>{
 const v=document.querySelector('#projection video')
 return v&&!v.paused&&!v.seeking&&v.currentTime>309&&v.currentTime<360
 },null,{timeout:50000}).catch(async err=>{
 console.warn('Full theater transfer',await page.locator('#projection').evaluate(p=>{const v=p.querySelector('video');return v?[v.readyState,v.currentTime,v.error?.message]:p.innerText}))
 throw err
 })
 console.log('Internet Archive preview tape playing from the selected chapter')
 await capture('stream')
 await page.locator('#leave').click()
 }else{
   await page.locator('#screening').click()
   await page.waitForFunction(()=>document.querySelector('#projection video[data-playback="excerpt"]')?.currentTime>.3)
   assert.match(await page.locator('#projection video').getAttribute('src'),/soccer.mp4/)
   await capture('fallback')
   await page.locator('#leave').click()
 }
 await jump(40)
 await capture('press')
 await page.locator('#action').click()
 assert.match(await page.locator('.eyebrow').innerText(),/press room/i)
 const chooseReading=async row=>{
   if(mobile){
     assert.equal(await page.locator('[data-seat],#sit').count(),0)
     await page.locator('[data-film="3"]').tap()
   }else{
     await page.locator('[data-film="3"]').click()
     await page.locator('[data-seat="'+row+'"]').click()
     await page.locator('#sit').click()
   }
   await page.locator('#projection .slide').waitFor()
   assert.ok((await page.locator('#bar>span').textContent()).startsWith('Row '+(mobile?'A':'ABCDE'[row])))
 }
 await chooseReading(0)
 await page.waitForFunction(()=>window.crowdMeter().rms<.00001)
 await capture('press-slide')
 await page.locator('#leave').click()
 await jump(2)
 await capture('stage')
 await page.locator('#action').click()
 await capture('program')
 if(process.env.MEDIA&&!mobile){
   await page.locator('[data-film="6"]').click()
   await page.locator('#sit').click()
   await page.waitForFunction(()=>{
     const v=document.querySelector('#projection video')
     return v&&(!v.paused&&v.currentTime>90||v.dataset.playback==='excerpt'&&v.currentTime>.3)
   },null,{timeout:35000})
   console.log('TV report',await page.locator('#projection video').evaluate(v=>[v.dataset.playback,v.currentTime]))
   await capture('report')
   await page.locator('#program').click()
 }
 await chooseReading(1)
 await capture('slide')
 for(let i=0;i<5;i++)await page.locator('#next').click()
 assert.match(await page.locator('.slide').innerText(),/modem/)
 await capture('slide6')
 await page.locator('#leave').click()
 await jump(5)
 await page.locator('#action').waitFor()
 await capture('wall')
 {
 const middle=mobile?{x:148,y:392,width:92,height:64}:{x:578,y:334,width:124,height:72}
 const before=await page.screenshot({clip:middle})
 assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'true')
 await page.waitForFunction(()=>Array.from(document.querySelectorAll('video.crt-video')).some(v=>!v.muted&&v.volume>0))
 await page.locator('#sound').click()
 assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'false')
 await page.waitForFunction(()=>window.crowdMeter().rms<.00001)
 await page.waitForFunction(()=>Array.from(document.querySelectorAll('.crt-video')).every(v=>v.muted))
 await page.locator('#sound').click()
 await page.waitForFunction(()=>Array.from(document.querySelectorAll('video.crt-video')).some(v=>v.currentTime>0&&!v.muted&&v.volume>0&&v.volume<.74))
 await page.waitForFunction(()=>Array.from(document.querySelectorAll('video.crt-video')).some(v=>v.title==='Nintendo promo'&&v.currentTime>1&&!v.paused))
 const firstMovieFrame=await page.screenshot({clip:middle})
 await capture('live')
 assert.equal(await page.evaluate(()=>Array.from(document.querySelectorAll('video.crt-video')).some(v=>v.readyState>=2&&!v.paused)),true)
 await page.waitForFunction(()=>Array.from(document.querySelectorAll('video.crt-video')).some(v=>v.title==='Nintendo promo'&&v.currentTime>2.4&&!v.paused))
 const secondMovieFrame=await page.screenshot({clip:middle})
 await capture('live2')
 await page.waitForFunction(()=>window.crowdMeter().rms>.00004&&window.crowdMeter().gain<.65)
 console.log('Crowd near active CRT',await page.evaluate(()=>window.crowdMeter()))
 assert.ok(!before.equals(secondMovieFrame)&&!firstMovieFrame.equals(secondMovieFrame),'Visible CRT picture should advance in the browser')
 await jump(2)
 await page.waitForFunction(()=>Array.from(document.querySelectorAll('video.crt-video')).every(v=>v.muted&&(v.paused||v.title.includes('four players'))))
 console.log('Confirmed on-screen playback, proximity audio and out-of-range pause')
 }
 console.log(mobile?'Mobile':'Desktop','exhibits, map and screenings passed')
 await jump(33)
 await capture('pad')
 if(!mobile){
 await mouseLook(0,-313)
 await capture('fins')
 await jump(33)
 await mouseLook(0,223)
 await page.keyboard.down('w')
 await page.waitForTimeout(500)
 await page.keyboard.up('w')
 await capture('hardware')
 }
 if(!mobile){
 for(const [i,label] of [[37,'gb'],[36,'sfc'],[38,'rumble'],[39,'cases'],[14,'acclaim'],[6,'seta'],[9,'imagineer'],[30,'kemco'],[4,'aisle'],[41,'long'],[42,'dome']]){
 await jump(i)
 if(i===9){
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('.crt-video')).some(v=>v.title==='Pro Yakyuu King'&&!v.paused&&v.currentTime>.35))
  await capture('imagineer')
  await page.keyboard.down('d')
  await page.waitForTimeout(300)
  await page.keyboard.up('d')
  await mouseLook(-105,0)
  await capture('imagineer-side')
 }else{
  if(i===37)await page.waitForTimeout(380)
  await capture(label)
 }
 }
 }
 if(!mobile){
   for(const [i,id,title] of [[44,'mother','Mother 3'],[45,'zelda','Zelda 64']]){
     await jump(i)
     await page.waitForFunction(id=>[...document.querySelectorAll('.crt-video')].some(v=>v.src.endsWith('/'+id+'.mp4')&&v.currentTime>.05&&!v.paused),id)
     await capture(id+'-clip')
     const film=page.locator('video[title="'+title+'"].crt-video')
     assert.equal(await film.evaluate(v=>v.loop&&v.muted),true)
     assert.equal(await film.evaluate(v=>v.videoWidth/v.videoHeight),4/3)
     await page.locator('#action').click()
     assert.equal(await page.locator('#dialog h2').innerText(),title)
     await page.locator('#dialog .original[data-movie]').click()
     await page.waitForFunction(()=>document.querySelector('#viewer video')?.currentTime>.1)
     await capture(id+'-reference')
     await page.locator('#viewer [data-next]').click()
     await page.waitForFunction(()=>document.querySelector('#viewer video')?.currentTime>.1)
     await page.locator('#viewer [data-dismiss]').click()
     await page.locator('#dialog .close').click()
   }
 }
 await jump(43)
 await page.locator('#action').click()
 assert.match(await page.locator('#dialog h2').innerText(),/Bass Fishing/)
 assert.match(await page.locator('figure small').innerText(),/printed frames/i)
 await page.locator('#dialog .original[data-movie]').click()
 await page.waitForFunction(()=>document.querySelector('#viewer video')?.currentTime>.1)
 await capture('bass-reference')
 await page.locator('#viewer [data-next]').click()
 assert.ok(await page.locator('#viewer video').evaluate(v=>v.paused&&v.hidden))
 await page.locator('#viewer [data-dismiss]').click()
 await page.locator('#dialog .close').click()
 assert.ok(await page.locator('.crt-video').evaluateAll(videos=>videos.every(v=>!v.src.includes('bass'))))
 await capture('bass')
 await jump(25)
 await page.locator('#action').click()
 assert.match(await page.locator('#dialog h2').innerText(),/Chameleon Twist/)
 assert.match(await page.locator('figure small').innerText(),/november 1996 broadcast/i)
 await page.locator('#dialog #stadium-screening').waitFor()
 await page.locator('#dialog .close').click()
 await jump(29)
 await page.locator('#action').click()
 assert.match(await page.locator('#dialog h2').innerText(),/Shining Scorpion/)
 assert.match(await page.locator('figure small').innerText(),/Japanese retail gameplay/i)
 await page.waitForFunction(()=>document.querySelector('#dialog .original img')?.naturalWidth>0)
 await capture('scorpion')
 await page.locator('#dialog .close').click()
 if(process.env.MEDIA){
  await jump(1)
  await page.locator('#action').click()
  await page.locator('#recording').click()
  const embed=page.locator('#projection iframe')
  assert.match(await embed.getAttribute('src'),/1ZXA2pzrLlo/)
  await page.locator('iframe').waitFor()
 if(!mobile){
   try{
    await page.frameLocator('#projection iframe').locator('video').first().waitFor({state:'attached',timeout:12000})
    const state=await page.frameLocator('#projection iframe').locator('video').first().evaluate(v=>({paused:v.paused,time:v.currentTime,ready:v.readyState}))
    console.log('Panel embed',state)
    await page.waitForTimeout(1800)
   }catch{console.warn('The video host did not supply an embedded player')}
 }
 await capture('panel')
  await page.locator('#leave').click({noWaitAfter:true})
  console.log('Clicked stand up')
  await page.locator('#theater').waitFor({state:'hidden',timeout:8000})
  await page.locator('#map').click({timeout:8000})
  await page.locator('#dialog.map').waitFor({timeout:8000})
  console.log('Returned to the hall')
 }
 await page.close()
 }
 assert.deepEqual(errors,[])
}catch(error){console.error(error);throw error}finally{await browser.close();clearTimeout(deadline)}
