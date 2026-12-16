// Node-injected diagnostics only, run on the Vite development server.
import assert from 'node:assert/strict'
import { shopChapters, shopEnds } from '../src/archive.js'
import { sequenceFor } from '../src/paper.js'

export async function exhibits(browser, base, online = false) {
  const questions = []
  const idFor = { '13-mini': 'shining-scorpion', '13-train': 'momotaro' }
  for (const mobile of [false, true]) {
    const viewport = mobile ? { width: 390, height: 844 } : { width: 1250, height: 724 }
    const page = await browser.newPage({ viewport, isMobile: mobile, hasTouch: mobile })
    page.setDefaultTimeout(16000)
    page.on('pageerror', (e) => questions.push(e.message))
    const requests = []
    page.on('request', (r) => {
      if (r.url().includes('youtube-nocookie.com/embed/')) requests.push(r.url())
    })
    if (!online) await page.route('https://**/*', (r) => r.abort())
    await page.route('**/src/main.js*', async (route) => {
      const res = await route.fetch()
      const body = await res.text()
      await route.fulfill({
        response: res,
        body:
          body +
          '\n' +
          `
      window.nearID=()=>current?.still
      window.eye=()=>[...pos.toArray(),yaw,pitch]
      window.flyTo=id=>{
        const s=screens.find(s=>s.id===id)
        const p=s.p.clone().addScaledVector(s.n,2.7),a=Math.atan2(s.n.x,s.n.z)
        if(!clear(p.x,p.z,obstacles)||nearest(targets,p,a)?.still!==id)return false
        visit([p.x,p.z,a,0]);return true
      }
      window.projectionError=()=>{
        const plate=document.querySelector('#projection iframe').getBoundingClientRect()
        const bottom=plate.bottom-document.querySelector('#bar').getBoundingClientRect().top
        const corners=[-1,1].map(sign=>{
          const p=closeup.p.clone().addScaledVector(closeup.n,-.005)
          p.addScaledVector(new T.Vector3(closeup.n.z,.75,-closeup.n.x),sign*closeup.width*.5).project(camera)
          return [Math.abs((p.x+1)*innerWidth/2-(sign>0?plate.right:plate.left)),
                  Math.abs((1-p.y)*innerHeight/2-(sign>0?plate.top:plate.bottom))]
        })
        return {w:plate.width,h:plate.height,bottom,err:Math.max(...corners.flat())}
      }
     `,
      })
    })
    const snap = async (name) =>
      page.screenshot({ path: '/tmp/sw-review-' + name + (mobile ? '-mobile' : '') + '.jpg', quality: 93 })
    const click = async (selector) => page.locator(selector)[mobile ? 'tap' : 'click']()
    const travel = async (hash, title) => {
      await page.evaluate((h) => {
        location.hash = h
      }, hash)
      await page.waitForFunction((name) => document.querySelector('#action span').textContent === name, title)
      await page.waitForTimeout(300)
    }
    await page.goto(new URL('#entrance',base).href)
    await page.waitForFunction(() => window.eye && document.querySelector('#load').hidden)
    await page.waitForLoadState('networkidle')
    assert.equal(requests.length, 0, 'No YouTube connection on arrival')
    await snap('arrival')
    await travel('compile', 'Pocket Puyo Puyo Tsū')
    await click('#action')
    assert.match(await page.locator('#dialog .credit').innerText(), /Compile Club/)
    await snap('compile')
    await click('#dialog .close')
    await travel('rev-limit', 'Rev Limit')
    await click('#action')
    await page.locator('#dialog .compare-film').scrollIntoViewIfNeeded()
    await snap('seta')
    assert.equal(requests.length, 0, 'No YouTube connection on inspect')
    await click('#dialog .compare-film')
    assert.match(
      await page.locator('#viewer iframe').getAttribute('src'),
      /embed\/Gjet-4S0gAI\?autoplay=1&playsinline=1&rel=0/
    )
    await checkOnline('Rev Limit')
    await snap('prototype')
    await click('#viewer [data-next]')
    assert.equal(await page.locator('#viewer iframe').count(), 0, 'Playback must stop on carousel changes')
    await click('#viewer [data-dismiss]')
    await click('#dialog .close')
    await travel('game/detective-conan', 'Detective Conan')
    const conanBefore = await page.evaluate(() => window.eye())
    const loaded = requests.length
    await click('#action')
    assert.equal(requests.length, loaded, 'No retail stream until requested')
    await click('#retail-tape')
    const retailURL = new URL(await page.locator('#projection iframe').getAttribute('src'))
    assert.equal(retailURL.pathname, '/embed/MnJejJLseoI')
    assert.equal(retailURL.searchParams.get('rel'), '0')
    await checkOnline('conan')
    await click('#local-cut')
    assert.equal(await page.locator('#projection iframe').count(), 0)
    assert.match(await page.locator('#projection .print-step img').getAttribute('src'), /guide-18-conan|conan/)
    const frame = page.locator('#projection .print-step img')
    const src = await frame.getAttribute('src')
    await click('#projection .print-step')
    await page.waitForFunction(() => document.querySelector('#projection img')?.naturalWidth > 0)
    assert.notEqual(await frame.getAttribute('src'), src)
    assert.match(await page.locator('#bar a').getAttribute('href'), /^https:/)
    assert.equal(await page.locator('#local-cut').textContent(), 'Retail footage')
    await click('#local-cut')
    assert.equal(await page.locator('#projection iframe').getAttribute('src'), retailURL.href)
    await click('#leave')
    assert.equal(await page.locator('iframe').count(), 0)
    assert.deepEqual(await page.evaluate(() => window.eye()), conanBefore)
    console.log('Detective Conan retail playback and period fallback OK')
    for (const id of mobile
      ? ['13-train', '13-mini']
      : ['13-train', '13-mini', '16-mini2', '13-dkk', '13-quest']) {
      const primary = sequenceFor(id)[0]
      if (idFor[id])
        await travel(idFor[id], id === '13-mini' ? 'Shining Scorpion' : 'Momotaro Dentetsu HAPPY')
      else assert.ok(await page.evaluate((s) => window.flyTo(s), id), 'visit ' + id)
      await page.waitForFunction((k) => window.nearID() === k, id)
      const before = await page.evaluate(() => window.eye())
      await click('#action')
      if (id === '13-mini') {
        await click('#dialog .compare-film')
        const race = new URL(await page.locator('#viewer iframe').getAttribute('src'))
        assert.equal(race.pathname, '/embed/inPmqWe5fpQ')
        assert.equal(race.searchParams.get('rel'), '0')
        await checkOnline('scorpion-race')
        await click('#viewer [data-next]')
        assert.match(await page.locator('#viewer iframe').getAttribute('src'), /embed\/mCUCU-JsABE/)
        await click('#viewer [data-dismiss]')
        await page.locator('#viewer iframe').waitFor({ state: 'detached' })
      }
      await page.locator('#shop-tape').scrollIntoViewIfNeeded()
      await snap('note-' + id)
      await click('#shop-tape')
      const url = new URL(await page.locator('#projection iframe').getAttribute('src'))
      assert.equal(url.pathname, '/embed/NIsdzP9VHsA')
      assert.equal(url.searchParams.get('rel'), '0')
      assert.equal(Number(url.searchParams.get('start')), shopChapters[primary])
      assert.equal(Number(url.searchParams.get('end')), shopEnds[primary] || 0)
      if (id === '13-train' || id === '13-mini') await checkOnline(id)
      for (const size of mobile
        ? [
            viewport,
            { width: 844, height: 390 },
            { width: 320, height: 568 },
            { width: 568, height: 320 },
            viewport,
          ]
        : [viewport]) {
        await page.setViewportSize(size)
        await page.waitForTimeout(230)
        const metrics = await page.evaluate(() => window.projectionError())
        const { w, h, bottom, err } = metrics
        assert.ok(
          w >= 200 && h >= 200 && bottom < 0 && err <= 6 && Math.abs(w / h - 4 / 3) < 0.01,
          JSON.stringify({ id, size, metrics })
        )
        assert.ok(
          await page.evaluate(
            () => document.querySelector('#bar div').getBoundingClientRect().right <= innerWidth
          ),
          'Playback controls fit'
        )
        if (id === '13-train') await snap('tube-' + size.width)
      }
      await click('#local-cut')
      assert.equal(await page.locator('#projection iframe').count(), 0)
      const local = page.locator('#projection video')
      const key = { '13-train': 'happy', '13-mini': 'scorpion', '13-quest': 'quest', '13-dkk': 'dkk' }[primary]
      assert.ok((await local.getAttribute('src')).endsWith('/demos/' + key + '.mp4'))
      await page.waitForFunction(() => document.querySelector('#projection video')?.currentTime > 0.15)
      if (key === 'scorpion') assert.match(await page.locator('#bar a').getAttribute('href'), /9aAsqUkTKLs\?start=8544$/)
      await snap('alternative-' + id)
      await click('#local-cut')
      assert.equal(await page.locator('#projection iframe').getAttribute('src'), url.href)
      assert.equal(await page.locator('#projection video, #projection img').count(), 0)
      if (mobile) await click('#leave')
      else await page.keyboard.press('Escape')
      await page.waitForFunction(() => document.querySelector('#theater').hidden)
      assert.deepEqual(await page.evaluate(() => window.eye()), before)
      assert.equal(await page.locator('iframe').count(), 0)
      if (id === '13-mini') {
        await click('#action')
        await click('#shop-full')
        const full = new URL(await page.locator('#projection iframe').getAttribute('src'))
        assert.equal(full.pathname, url.pathname)
        assert.equal(full.searchParams.get('rel'), '0')
        assert.ok(!full.searchParams.has('start') && !full.searchParams.has('end'))
        await checkOnline('full-shop-tape')
        await click('#local-cut')
        await page.waitForFunction(() => document.querySelector('#projection video')?.currentTime > 0.15)
        await click('#leave')
        assert.deepEqual(await page.evaluate(() => window.eye()), before)
      }
      console.log(
        mobile ? 'Mobile' : 'Desktop',
        id,
        'shop tape at',
        shopChapters[primary],
        's, aligned and returned'
      )
    }
    async function checkOnline(label) {
      if (!online) return
      try {
        const v = page.frameLocator('iframe').locator('video').first()
        await v.waitFor({ state: 'attached', timeout: 12000 })
        const state = await v.evaluate(async (e) => {
          const deadline = performance.now() + 15000
          while (performance.now() < deadline && !(e.readyState >= 2 && e.currentTime > 0.25 && !e.paused))
            await new Promise((r) => setTimeout(r, 300))
          return {
            ready: e.readyState,
            currentTime: e.currentTime,
            paused: e.paused,
            duration: e.duration,
            message: e.readyState < 2 ? document.body.innerText.slice(0, 240) : '',
          }
        })
        console.log(label, state)
        if (state.ready < 2 || state.paused) console.warn('Unconfirmed external stream', label)
        await snap('playing-' + label)
      } catch {
        console.warn('External player unavailable', label)
      }
    }
    await page.close()
  }
  assert.deepEqual(questions, [])
}
