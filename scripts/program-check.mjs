// Works against either the development server or a built preview. Keep
// third-party players offline and exercise the Archive fallback with real video.
import assert from 'node:assert/strict'
import { films, panelFilm, tvFilm, stadiumFilm } from '../src/archive.js'

export async function programCheck(browser, base) {
  const errors = []
  if (process.argv.includes('--online')) {
    for (const mobile of [false,true]) {
      const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1220,height:750},isMobile:mobile,hasTouch:mobile})
      page.on('pageerror',e=>errors.push(e.message))
      await page.goto(new URL('#theater',base).href)
      const press=selector=>page.locator(selector)[mobile?'tap':'click']()
      await press('#action')
      await press('[data-film="'+stadiumFilm+'"]')
      if(!mobile)await press('#sit')
      const film=page.locator('#projection video')
      await page.waitForFunction(()=>document.querySelector('#projection video')?.currentTime>.4,null,{timeout:30000})
      const data=await film.evaluate(v=>({src:v.currentSrc,duration:v.duration,mode:v.dataset.playback}))
      console.log('Stadium stream',mobile?'mobile':'desktop',data)
      assert.equal(data.mode,'stream')
      assert.ok(Math.abs(data.duration-1575)<1)
      await film.evaluate(v=>{v.currentTime=280})
      await page.waitForFunction(()=>{const v=document.querySelector('#projection video');return v.currentTime>280.4&&!v.seeking})
      await page.screenshot({path:'/tmp/sw-stadium-'+(mobile?'mobile':'desktop')+'.jpg',quality:92})
      await press('#leave')
      await page.close()
    }
  }
  const page = await browser.newPage({ viewport: {width:390,height:844}, isMobile:true, hasTouch:true })
  page.setDefaultTimeout(12000)
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('https://**/*', route => route.abort())
  const tap = selector => page.locator(selector).tap()
  const snap = label => page.screenshot({ path: '/tmp/sw-program-' + label + '.jpg', quality: 94 })
  const menu = page.locator('#dialog.quick-program')
  const buttons = menu.locator('[data-film]')
  const source = page.locator('#projection')
  await page.goto(new URL('#theater',base).href)
  await page.locator('#load').waitFor({state:'hidden'})
  for (const room of ['theater','press-room']) {
    if (room==='press-room') {
      await tap('#map')
      await tap('button[data-go="40"]')
    }
    await tap('#action')
    await menu.waitFor()
    assert.equal(await buttons.count(),films.length)
    assert.equal(await menu.locator('#sit,.seats,[data-seat],#synopsis').count(),0)
    const ids = await buttons.evaluateAll(items=>items.map(item=>Number(item.dataset.film)))
    assert.equal(ids[0],room==='press-room'?panelFilm:tvFilm)
    assert.equal(new Set(ids).size,films.length)
    for(const [width,height] of [[320,568],[568,320],[375,667],[844,390],[390,844]]){
      await page.setViewportSize({width,height})
      await page.waitForTimeout(120)
      await snap(room+'-'+width)
      const clipped = await menu.evaluate(dialog=>{
        const bounds=dialog.getBoundingClientRect()
        return [...dialog.querySelectorAll('[data-film]')].filter(button=>{
          const rect=button.getBoundingClientRect()
          const middle=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)
          return !button.contains(middle)||rect.height<44||rect.bottom>bounds.bottom||
                 rect.top<bounds.top||rect.right>bounds.right||button.scrollWidth>button.clientWidth
        }).map(button=>button.innerText)
      })
      assert.deepEqual(clipped,[],room+' '+width+' '+clipped)
    }
    await tap('.quick-program summary')
    await menu.locator('.archive .original img').evaluate(img=>img.decode())
    await tap('.quick-program summary')
    for (const [i,id] of ids.entries()) {
      if (i===4) await page.setViewportSize({width:844,height:390})
      await tap('[data-film="'+id+'"]')
      await page.locator('#theater').waitFor()
      assert.ok(await menu.isHidden())
      assert.ok((await page.locator('#bar>span').textContent()).startsWith('Row A'))
      const f=films[id]
      if (f.id) {
        const iframe = source.locator('iframe')
        const url = new URL(await iframe.getAttribute('src'))
        assert.equal(url.pathname,'/embed/'+f.id)
        assert.equal(url.searchParams.get('autoplay'),'1')
        assert.equal(url.searchParams.get('rel'),'0')
        assert.equal(Number(url.searchParams.get('start')),f.start||0)
      } else if(f.stream) {
        await page.waitForFunction(()=>document.querySelector('#projection video[data-playback="excerpt"]')?.currentTime>.1)
      } else {
        assert.match(await source.innerText(),/1 \/ 6/)
        await tap('#next')
        assert.match(await source.innerText(),/2 \/ 6/)
      }
      if(i===0||id===3)await snap(room+'-'+id+'-seated')
      if (i+1<ids.length) {
        await tap('#program')
        await menu.waitFor()
        assert.equal(await source.locator('video,iframe,.slide').count(),0)
      } else {
        await tap('#leave')
        assert.ok(await page.locator('#hud').isVisible())
        assert.equal(await source.locator('video,iframe,.slide').count(),0)
        assert.equal(await page.locator('#action span').textContent(),'Take a seat')
      }
    }
    await page.setViewportSize({width:390,height:844})
    console.log(room,ids.length,'one-tap programs in row A, notes, switching, and standing OK')
  }
  // Access the episode from a booth. When offline, return to the same
  // game and verify the fallback is the correct cut, not the first program.
  for (const [slug,title,key] of [
    ['macross','Macross','macross'],
    ['dual-heroes','Dual Heroes','dual96'],
    ['64-ozumo','64 Ōzumō','sumo96'],
    ['chameleon-twist','Chameleon Twist','twist'],
    ['blade-barrel','Blade & Barrel','blade96'],
    ['3d-shooting','3D Shooting','sonic'],
    ['mission-impossible','Mission: Impossible','mission'],
    ['game-boy-gallery','Game Boy Gallery','gallery96'],
  ]) {
    await page.evaluate(s=>location.hash='game/'+s,slug)
    await page.waitForFunction(name=>document.querySelector('#action span').textContent===name,title)
    await tap('#action')
    await tap('#stadium-screening')
    await page.waitForFunction(()=>document.querySelector('#projection video[data-playback="excerpt"]')?.currentTime>.1)
    const clip = source.locator('video')
    assert.ok((await clip.getAttribute('src')).endsWith('/demos/mobile/'+key+'.mp4'),slug)
    assert.match(await page.locator('#bar>span').innerText(),/^Row A/)
    await tap('#leave')
    await page.waitForFunction(name=>document.querySelector('#action span').textContent===name,title)
  }
  console.log('Eight episode jumps, local episode excerpts and return positions OK')
  await page.close()
  assert.deepEqual(errors,[])
}
