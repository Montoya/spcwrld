// Run against the dev server or a local preview. An AAC track in an MP4
// does not guarantee audible sound. Check the decoded samples in Chrome.
import assert from 'node:assert/strict'
import reels from '../src/reels.json' with {type:'json'}
import {filmSeconds} from '../src/displays.js'
import {crtTrim} from '../src/sound.js'

async function measureClips(browser,base){
 const page=await browser.newPage()
 await page.route('**/check-sound',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Audio test</title>'}))
 await page.goto(new URL('check-sound',base).href)
 const clips=Object.entries(reels).filter(([,reel])=>!reel.silent)
 for(const dir of ['','mobile/']){
   const measurements=await page.evaluate(async ({keys,dir})=>{
     const decoder=new OfflineAudioContext(1,1,24000)
     const levels=[]
     for(const key of keys){
       const response=await fetch('demos/'+dir+key+'.mp4')
       if(!response.ok)throw Error(key+' unavailable')
       const audio=await decoder.decodeAudioData(await response.arrayBuffer())
       const samples=audio.getChannelData(0)
       let energy=0
       for(const sample of samples)energy+=sample*sample
       levels.push({key,db:10*Math.log10(energy/samples.length),duration:audio.duration})
     }
     return levels
   },{dir,keys:clips.map(([key])=>key)})
   for(const {key,db,duration} of measurements){
     assert.ok(db>-50,dir+key+' has no audible content')
     assert.ok(Math.abs(duration-filmSeconds(reels[key]))<.12,dir+key+' audio duration '+duration)
   }
   const db=measurements.map(m=>m.db)
   console.log(dir||'desktop',measurements.length,'soundtracks decoded, mean levels',Math.min(...db).toFixed(1),'to',Math.max(...db).toFixed(1),'dBFS')
 }
 await page.close()
}
// Exercise the Web Audio fallback used when the phone cannot set video.volume.
// Feed a real decoded clip through the cabinet gain node, independent of the
// crowd and the machine's system volume.
async function fixedVolumeCheck(browser,base) {
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 page.setDefaultTimeout(12000)
 await page.route('https://**/*',r=>r.abort())
 await page.addInitScript(()=>{
   const proto=HTMLMediaElement.prototype
   const native=Object.getOwnPropertyDescriptor(proto,'volume')
   Object.defineProperty(proto,'volume',{...native,set(value){
     if(!this.classList.contains('crt-video'))native.set.call(this,value)
   }})
   const connect=AudioNode.prototype.connect
   AudioNode.prototype.connect=function(...args){
     if(this instanceof MediaElementAudioSourceNode&&args[0] instanceof GainNode){
       const fader=args[0]
       const meter=this.context.createAnalyser()
       const data=new Float32Array(meter.fftSize)
       connect.call(fader,meter)
       window.tubeOutput=()=>{
         meter.getFloatTimeDomainData(data)
         return {gain:fader.gain.value,signal:data.some(n=>Math.abs(n)>.0002)}
       }
     }
     return connect.apply(this,args)
   }
 })
 await page.goto(new URL('#game/macross',base).href)
 await page.locator('#load').waitFor({state:'hidden'})
 await page.locator('#world').tap()
 await page.waitForFunction(()=>window.tubeOutput?.().signal)
 assert.equal(await page.locator('.crt-video').evaluate(v=>v.volume),1)
 const peak=await page.evaluate(()=>window.tubeOutput().gain)
 assert.ok(peak>0&&peak<=crtTrim('macross',true)+.001)
 await page.locator('#sound').tap()
 await page.waitForFunction(()=>window.tubeOutput().gain<.001&&!window.tubeOutput().signal)
 await page.locator('#sound').tap()
 await page.waitForFunction(()=>window.tubeOutput().signal)
 await page.close()
 console.log('Fixed-volume phone simulation · decoded sound, gain, mute and resume OK')
}

export async function soundCheck(browser,base){
 await measureClips(browser,base)
 await fixedVolumeCheck(browser,base)
 for(const mobile of [false,true]){
   const viewport=mobile?{width:390,height:844}:{width:1280,height:760}
   const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile})
   page.setDefaultTimeout(12000)
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.route('https://**/*',r=>r.abort())
   const press=s=>page.locator(s)[mobile?'tap':'click']()
   const snap=label=>page.screenshot({path:'/tmp/sw-sound-'+label+'-'+viewport.width+'.jpg',quality:93})
   const playing=title=>page.waitForFunction(t=>Array.from(document.querySelectorAll('.crt-video')).some(
     v=>v.title===t&&!v.paused&&v.currentTime>.18&&v.readyState>=2),title)
   const audible=title=>page.waitForFunction(t=>{
     const live=Array.from(document.querySelectorAll('.crt-video')).filter(v=>!v.muted&&v.volume>.01&&!v.paused)
     return t?live.length===1&&live[0].title===t:live.length===0
   },title)
   const visit=async (slug,name,sound=true)=>{
     await page.evaluate(s=>location.hash='game/'+s,slug)
     await playing(name)
     await audible(sound?name:null)
   }
   await page.goto(new URL('#game/macross',base).href)
   await page.locator('#load').waitFor({state:'hidden'})
   assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'true')
   await press('#help')
   assert.ok(await page.locator('#narration').isChecked())
   await page.locator('#narration').evaluate(el=>el.scrollIntoView({block:'center'}))
   await snap('preferences')
   await press('#dialog .close')
   if(mobile)await press('#world')
   else await page.keyboard.press('ArrowUp')
   await playing('Macross')
   await audible('Macross')
   await press('#help')
   await press('.sound-choice')
   assert.ok(!(await page.locator('#narration').isChecked()))
   await press('#dialog .close')
   await playing('Macross')
   await audible(null)
   await page.waitForTimeout(300)
   await audible(null)
   await visit('shining-scorpion','Shining Scorpion')
   await snap('scorpion')
   await press('#sound')
   await audible(null)
   await press('#sound')
   await audible('Shining Scorpion')
   await visit('snoopy-no-hajimete-no-otsukai','Snoopy no Hajimete no Otsukai')
   await snap('snoopy')
   await visit('momotaro-dentetsu-happy','Momotaro Dentetsu HAPPY',false)
   await press('#help')
   assert.ok(!(await page.locator('#narration').isChecked()))
   await press('.sound-choice')
   await press('#dialog .close')
   await audible('Momotaro Dentetsu HAPPY')
   await visit('macross','Macross')
   await visit('zelda-64','Zelda 64',false)
   await visit('mother-3','Mother 3',false)
   await visit('nintama-rantaro-3','Nintama Rantarō 3')
   await snap('nintama')
   await visit('tetris-plus','Tetris Plus')
   await page.close()
   assert.deepEqual(errors,[])
   console.log(viewport.width+'px · commentary, single audible CRT, retail clips, master mute and silent transfers OK')
 }
}
