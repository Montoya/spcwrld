import assert from 'node:assert/strict'

// Test the public directory and links, including search with the same keys
// that control movement, against either Vite or the production preview.
export async function indexCheck(browser, base) {
  const errors = []
  for (const mobile of [false, true]) {
    const viewport = mobile ? { width: 390, height: 844 } : { width: 1280, height: 760 }
    const page = await browser.newPage({ viewport, isMobile: mobile, hasTouch: mobile })
    page.setDefaultTimeout(15000)
    page.on('pageerror', (e) => {
      errors.push(e.message)
      console.error(e.message)
    })
    page.on('request', (r) => {
      if (r.url().includes('/embed/')) errors.push('Unexpected embed ' + r.url())
    })
    const press = async (selector) => page.locator(selector)[mobile ? 'tap' : 'click']()
    const snap = async (name) =>
      page.screenshot({
        path: '/tmp/sw-index-' + name + '-' + page.viewportSize().width + '.jpg',
        quality: 94,
      })
    await page.goto(new URL('#games', base).href)
    await page.locator('#load').waitFor({ state: 'hidden' })
    const items = page.locator('button[data-game]:visible')
    await page.waitForFunction(() =>
      [...document.querySelectorAll('.catalogue-grid img')].every(
        i => i.getBoundingClientRect().top > innerHeight || i.naturalWidth
      )
    )
    assert.equal(await items.count(), 68)
    await snap('all')
    for (const [system, n] of [
      ['n64', 39],
      ['sfc', 15],
      ['gb', 14],
      ['all', 68],
    ]) {
      await press('[data-system=' + system + ']')
      assert.equal(await items.count(), n)
    }
    const format=page.getByLabel('Exhibit format in 1996')
    for(const [group,example] of [['play','dual-heroes'],['planned','hexen'],['video','zelda-64'],['unknown','tetris-plus']]){
      await format.selectOption(group)
      assert.ok(await items.count())
      assert.ok(await page.locator('[data-game="'+example+'"]').isVisible())
      assert.equal(await page.locator('button[data-game]:visible:not([data-kind='+group+'])').count(),0)
    }
    await format.selectOption('play')
    await press('[data-system=gb]')
    assert.ok(await page.locator('[data-game=pocket-puyo-puyo-tsu]').isVisible())
    assert.ok(!(await page.locator('[data-game=zelda-64]').isVisible()))
    await snap('playable')
    await press('[data-system=all]')
    await format.selectOption('all')
    assert.equal(await items.count(),68)
    const input = page.locator('input[type=search]')
    await input.pressSequentially('moth')
    assert.equal(await items.count(), 1)
    await input.fill('Earthbound')
    assert.equal(await items.first().getAttribute('data-game'), 'mother-3')
    await snap('earthbound')
    await press('[data-guidebook]')
    const guide = page.locator('#viewer .original img')
    for (const leaf of [12, 13, 15, 16, 17, 18, 19]) {
      if (leaf !== 12) await press('#viewer [data-next]')
      await guide.evaluate((image) => image.decode())
      assert.ok((await guide.getAttribute('src')).endsWith('swguide-' + leaf + '.jpg'))
      if (leaf === 16) {
        await snap('catalogue')
        await press('#viewer [data-zoom]')
        assert.ok(await guide.evaluate((image) => image.clientWidth >= image.naturalWidth))
        await press('#viewer [data-zoom]')
      }
    }
    await press('#viewer [data-dismiss]')
    assert.equal(await input.inputValue(), 'Earthbound')
    assert.equal(await items.count(), 1)
    await input.press('Enter')
    await page.waitForFunction(() => document.querySelector('#action span').textContent === 'Mother 3')
    await snap('mother')
    await press('#map')
    await snap('map')
    await press('#browse-games')
    await input.fill('Ocarina')
    await press('[data-game=zelda-64]')
    await page.waitForFunction(() => document.querySelector('#action span').textContent === 'Zelda 64')
    await press('#map')
    await press('#browse-games')
    await input.fill('Mischief Makers')
    assert.equal(await items.count(),1)
    await press('[data-game=trouble-makers]')
    await page.waitForFunction(()=>document.querySelector('#action span').textContent==='Trouble Makers')
    await press('#action')
    assert.match(await page.locator('#dialog .intro').innerText(),/Mischief Makers/)
    const picture=page.locator('#dialog .evidence .original img')
    for(const [i,key] of ['swguide-trouble','mex97-trouble','vhs-519','swguide-rows','fam11-rows'].entries()){
      if(i)await press('#dialog .evidence [data-next]')
      await picture.evaluate(image=>image.decode())
      assert.ok((await picture.getAttribute('src')).endsWith(key+'.jpg'))
      await snap('trouble-'+i)
      if(i===2){
        await press('#dialog .evidence .original')
        await page.waitForFunction(()=>{
          const v=document.querySelector('#viewer video')
          return v?.currentSrc.endsWith('/trouble.mp4')&&v.currentTime>.05
        })
        await press('#viewer [data-dismiss]')
      }
    }
    // Test the archive cue and the local cut when the off-site tape is unavailable.
    await page.route('https://**/*', route=>route.abort())
    await press('#screening')
    await page.waitForFunction(()=>{
      const v=document.querySelector('#projection video[data-playback="excerpt"]')
      return v?.currentSrc.endsWith('/trouble.mp4')&&v.currentTime>.05
    })
    assert.match(await page.locator('#bar>span').innerText(),mobile?/^Row A/:/^Row C/)
    assert.match(await page.locator('#bar a').getAttribute('href'),/1996\?start=519$/)
    await press('#leave')
    await page.waitForFunction(()=>document.querySelector('#action span').textContent==='Trouble Makers')
    await press('#map')
    await press('#browse-games')
    await input.fill('Not a game')
    assert.equal(await items.count(), 0)
    await input.fill('')
    for (const size of mobile
      ? [{ width: 320, height: 568 }, { width: 568, height: 320 }, { width: 844, height: 390 }, viewport]
      : [{ width: 868, height: 665 }, viewport]) {
      await page.setViewportSize(size)
      await page.waitForTimeout(200)
      await snap('all')
      const first = await items.first().boundingBox()
      assert.ok(first.y + first.height <= size.height, 'First game is clipped at ' + size.width)
      assert.ok(
        await page.evaluate(
          () => document.querySelector('#dialog').scrollWidth <= document.querySelector('#dialog').clientWidth
        ),
        'Index overflows at ' + size.width
      )
    }
    await press('[data-system=sfc]')
    await press('[data-game=momotaro-dentetsu-happy]')
    await page.waitForFunction(
      () => document.querySelector('#action span').textContent === 'Momotaro Dentetsu HAPPY'
    )
    for (const [slug, expected] of [
      ['macross', 'Macross'],
      ['64-ozumo', '64 Ōzumō'],
      ['chalvo-55', 'Chalvo 55'],
      ['super-robot-spirits', 'Super Robot Spirits'],
      ['rev-limit', 'Rev Limit'],
      ['turok', 'Turok'],
      ['pocket-puyo-puyo-tsu', 'Pocket Puyo Puyo Tsū'],
      ['game-boy-gallery', 'Game Boy Gallery'],
      ['shining-scorpion', 'Shining Scorpion'],
    ]) {
      await page.evaluate((slug) => {
        location.hash = 'game/' + slug
      }, slug)
      await page.waitForFunction(
        (expected) => document.querySelector('#action span').textContent === expected,
        expected
      )
    }
    await press('#map')
    await press('button[data-go="47"]')
    await page.locator('#action').waitFor()
    await snap('corner')
    await press('#action')
    assert.match(await page.locator('#dialog .intro').innerText(), /remain unknown/)
    const plate = page.locator('#dialog .evidence .original img')
    for (const leaf of ['swguide-corner', 'fam11-corner', 'mex97-15']) {
      if (leaf !== 'swguide-corner') await press('#dialog .evidence [data-next]')
      await plate.evaluate((img) => img.decode())
      assert.ok((await plate.getAttribute('src')).endsWith(leaf + '.jpg'))
      if (leaf === 'swguide-corner') {
        await snap('corner-sources')
        await press('#dialog .evidence .original')
        await page.locator('#viewer .original img').evaluate((img) => img.decode())
        await press('#viewer [data-zoom]')
        await press('#viewer [data-dismiss]')
      }
    }
    await press('#dialog .close')
    await page.evaluate(() => (location.hash = 'preview-corner'))
    await page.locator('#action').waitFor()
    await press('#action')
    assert.match(await page.locator('#dialog .intro').innerText(), /four units on a diagonal/)
    await press('#dialog .close')
    await press('#map')
    await press('button[data-go="48"]')
    const atGate = () => page.waitForFunction(() =>
      document.querySelector('#action span').textContent === 'Mario Kart 64 tournament')
    await atGate()
    await snap('gate')
    await press('#action')
    await page.locator('#dialog .original img').evaluate(img=>img.decode())
    assert.match(await page.locator('#dialog .original img').getAttribute('src'),/references\/8\.jpg$/)
    await snap('gate-photo')
    await press('#dialog [data-redraw]')
    await page.locator('#dialog .original img').evaluate(img=>img.decode())
    assert.match(await page.locator('#dialog .original img').getAttribute('src'),/race-title\.webp$/)
    await press('#dialog .archive-buttons [data-next]')
    await press('#dialog .original')
    await page.waitForFunction(()=>document.querySelector('#viewer video')?.currentTime>.05)
    assert.match(await page.locator('#viewer video').getAttribute('src'),/stadium-tournament\.mp4$/)
    await press('#viewer [data-dismiss]')
    await press('#stadium-screening')
    await page.waitForFunction(()=>document.querySelector('#projection video[data-playback="excerpt"]')?.currentTime>.05)
    assert.match(await page.locator('#projection video').getAttribute('src'),/stadium-tournament\.mp4$/)
    assert.match(await page.locator('#bar a').getAttribute('href'),/19961128\?start=76$/)
    await press('#leave')
    await atGate()
    console.log(mobile ? 'Mobile' : 'Desktop', '68 games, map links, corner, tournament photos, clip and broadcast cue OK')
    await page.close()
  }
  assert.deepEqual(errors, [])
}
