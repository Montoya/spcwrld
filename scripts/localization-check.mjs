import assert from 'node:assert/strict'
import {languages} from '../src/language.js'

export async function localizationCheck(browser,base) {
  const page = await browser.newPage({locale:'ja-JP',viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  const errors = []
  page.on('pageerror', e=>errors.push(e.message))
  await page.route('https://**/*',route=>route.abort())
  await page.goto(base)
  const welcome = page.locator('.welcome[open]')
  await welcome.waitFor()
  const picker = page.locator('.language-picker select')
  const check = async code=>{
    await page.waitForFunction(code=>document.documentElement.lang===code,code,{timeout:6000})
    assert.equal(await page.locator('html').getAttribute('dir'),['ar','he'].includes(code)?'rtl':'ltr')
    const intro = await welcome.locator('p').innerText()
    assert.equal(intro.startsWith('This is a virtual'),code==='en',code)
    assert.ok(await welcome.evaluate(d=>d.scrollWidth<=d.clientWidth+1),code)
    assert.equal(await page.locator('#map span').innerText()==='Floor map',code==='en',code)
  }
  await check('ja')
  await page.screenshot({path:'/tmp/sw-welcome-ja.jpg'})
  for (const code of Object.keys(languages)) {
    await picker.selectOption(code)
    await check(code)
    if(['ar','he','hi'].includes(code)){
      await page.screenshot({path:'/tmp/sw-welcome-'+code+'.jpg'})
    }
  }
  await picker.selectOption('es')
  await check('es')
  await page.reload()
  await welcome.waitFor()
  await check('es')
  await page.locator('#start').tap()
  await page.locator('#help').tap()
  await picker.selectOption('')
  await page.waitForFunction(()=>document.documentElement.lang==='ja')
  await page.locator('#dialog .close').tap()
  await page.locator('#map').tap()
  await page.locator('#browse-games').tap()
  assert.equal(await page.locator('[data-game]').count(),79)
  await page.locator('.catalogue input').fill('マクロス')
  await page.locator('[data-game="macross"]').tap()
  await page.locator('#action').tap()
  assert.match(await page.locator('p.intro').innerText(),/[ぁ-ヿ]/)
  await page.screenshot({path:'/tmp/sw-macross-ja.jpg'})
  for (const code of ['he','ar','hi']) {
    await page.locator('#dialog .close').tap()
    await page.locator('#help').tap()
    await picker.selectOption(code)
    await page.waitForFunction(code=>document.documentElement.lang===code,code)
    await page.locator('#dialog .close').tap()
    await page.locator('#map').tap()
    assert.equal(await page.locator('.map-layout svg').evaluate(svg=>getComputedStyle(svg).direction),'ltr')
    await page.locator('#browse-games').tap()
    await page.locator('.catalogue input').fill('Macross')
    await page.locator('[data-game="macross"]').tap()
    await page.locator('#action').tap()
    await page.locator('p.intro').waitFor()
    assert.ok(await page.locator('#dialog').evaluate(d=>d.scrollWidth<=d.clientWidth+1),code)
    await page.screenshot({path:'/tmp/sw-macross-'+code+'.jpg'})
  }
  assert.deepEqual(errors,[])
  await page.close()
  console.log('Language detection, all choices, persistence, automatic reset, game search and exhibit passed')
}
