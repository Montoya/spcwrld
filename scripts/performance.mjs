// Run after npm run build. No instrumentation ships with the exhibition.
import assert from 'node:assert/strict'
import { preview } from 'vite'
import {chapters} from '../src/archive.js'
import {statSync} from 'node:fs'
import {join} from 'node:path'

function observe() {
  performance.setResourceTimingBufferSize(2000)
  const stats = window.trial = { frames: [], tasks: [], playing: [], waits: [], canvases: new Set() }
  // Game Boy Gallery has two different recordings sharing the same title.
  const blobs=new WeakMap(),urls=new Map()
  const blob=Response.prototype.blob
  Response.prototype.blob=async function(){
    const data=await blob.call(this)
    blobs.set(data,this.url)
    return data
  }
  const create=URL.createObjectURL
  URL.createObjectURL=data=>{
    const url=create.call(URL,data)
    if(blobs.has(data))urls.set(url,blobs.get(data))
    return url
  }
  const getContext=HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext=function(...args) {
    if(args[0]==='2d')stats.canvases.add(this)
    return getContext.apply(this,args)
  }
  const ready = new MutationObserver(()=>{
    if(document.getElementById('load')?.hidden){
      stats.ready=performance.now()
      ready.disconnect()
    }
  })
  ready.observe(document,{subtree:true,attributes:true,attributeFilter:['hidden']})
  new PerformanceObserver(list=>{
    for(const task of list.getEntries())stats.tasks.push([task.startTime,task.duration])
  }).observe({type:'longtask',buffered:true})
  addEventListener('playing',e=>{
    if(e.target.matches('video.crt-video'))stats.playing.push([performance.now(),(urls.get(e.target.currentSrc)||e.target.currentSrc).split('/').pop()])
  },true)
  addEventListener('waiting',e=>{
    if(e.target.matches('video.crt-video')&&e.target.currentTime>.075)
      stats.waits.push([performance.now(),e.target.title,e.target.currentTime])
  },true)
  function frame(){
    stats.frames.push(performance.now())
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}

function startup() {
  const t=window.trial
  return {readyMs:Math.round(t.ready),canvasMB:Math.round([...t.canvases].reduce((n,c)=>n+c.width*c.height*4,0)/1e6),
    peakTaskMs:Math.max(0,...t.tasks.map(a=>a[1]))}
}

function transition({start,key}) {
  const {frames,tasks,playing}=window.trial
  const gaps=frames.map((n,i)=>i&&n>=start?n-frames[i-1]:0).filter(Boolean).sort((a,b)=>a-b)
  const vids=playing.filter(([at])=>at>start)
  return {firstPlayingMs:Math.round(vids.find(v=>v[1]===key+'.mp4')?.[0]-start),videos:vids.map(x=>x[1]),
    peakTaskMs:Math.max(0,...tasks.filter(([at])=>at>=start).map(a=>a[1])),
    p95GapMs:Math.round(gaps[Math.floor(.95*gaps.length)]), maxGapMs:Math.round(gaps.at(-1)),
    gapsOver100ms:gaps.filter(n=>n>100).length}
}

export async function performanceCheck(browser) {
  const slow=process.argv.includes('--slow')
  const budget=process.argv.includes('--budget')
  const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}})
  const base=server.resolvedUrls.local[0]
  const errors=[]
  const page=await browser.newPage({hasTouch:true,isMobile:true,deviceScaleFactor:3,viewport:{width:390,height:844}})
  try {
    page.on('pageerror',e=>errors.push(e.message))
    page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
    await page.addInitScript(observe)
    const paths=new Set()
    page.on('request',r=>paths.add(new URL(r.url()).pathname))
    if(slow) {
      const client=await page.context().newCDPSession(page)
      await client.send('Emulation.setCPUThrottlingRate',{rate:3})
      await client.send('Network.enable')
      await client.send('Network.emulateNetworkConditions',{offline:false,latency:80,downloadThroughput:1250000,uploadThroughput:500000})
    }
    await page.goto(new URL('#entrance',base).href,{waitUntil:'domcontentloaded',timeout:60000})
    await page.waitForFunction(()=>window.trial.ready)
    // networkidle can fire early while the first scene is still being built.
    await page.waitForTimeout(1400)
    const initial=await page.evaluate(startup)
    // Resource Timing omits pending requests. Count their full static file
    // sizes so a long queue cannot look like a light first visit.
    initial.report={}
    initial.requests=paths.size
    let total=0
    for(const path of paths){
      const cat=path.split('/')[1]||'index.html'
      const group=initial.report[cat]??={requests:0,bytes:0}
      const bytes=statSync(join('dist',path==='/'?'index.html':path)).size
      group.requests++
      group.bytes+=bytes
      total+=bytes
    }
    initial.bodyKB=Math.round(total/1000)
    console.log(slow?'Mobile, 10 Mbps, 80ms, 3x CPU slowdown':'Mobile, local',initial)
    if(budget){
      assert.ok(initial.bodyKB<5000,'Entrance transfer budget exceeded')
      assert.ok((initial.report.screens?.requests||0)<60,'Too many cabinet posters at the entrance')
      assert.equal(initial.report.demos,undefined)
    }
    await page.screenshot({path:'/tmp/sw-perf-entry.jpg',quality:90})
    await page.touchscreen.tap(200,389)
    for(const [slug,key] of [['star-fox-64','star'],['zelda-64','zelda'],['momotaro-dentetsu-happy','happy'],['shining-scorpion','scorpion'],['nintama-rantaro-3','nintama'],['game-boy-gallery','gallery'],['street-fighter-zero-2','zero2']]){
      const start=await page.evaluate(slug=>{
        const start=performance.now()
        location.hash='game/'+slug
        return start
      },slug)
      await page.waitForFunction(title=>Array.from(document.querySelectorAll('.crt-video')).some(v=>!v.paused&&v.currentTime>.2&&v.title===title),chapters[key][0],{timeout:20000})
      await page.waitForTimeout(1200)
      const result=await page.evaluate(transition,{start,key})
      console.log(slug,result)
      if(budget){
        assert.equal(await page.locator('video.crt-video').count(),1)
        assert.ok(result.videos.includes(key+'.mp4'))
        assert.ok(await page.locator('video.crt-video').evaluate(v=>v.currentSrc.startsWith('blob:')))
        assert.deepEqual(await page.evaluate(()=>window.trial.waits),[])
      }
      await page.screenshot({path:'/tmp/sw-perf-'+key+'.jpg',quality:90})
    }
    assert.deepEqual(errors,[])
  }finally{
    await page.close()
    await server.close()
  }
}
