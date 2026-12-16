// Use only the visitor controls, including the mobile map and source viewer.
import assert from 'node:assert/strict'
import { booths } from '../src/archive.js'
import { signSource } from '../src/sign-sources.js'
import { signFile, redrawFile } from '../src/graphics.js'

export async function marksCheck(browser, base) {
  for (const mobile of [false, true]) {
    const viewport = mobile ? { width: 390, height: 844 } : { width: 1280, height: 760 }
    const page = await browser.newPage({ viewport, isMobile: mobile, hasTouch: mobile })
    page.setDefaultTimeout(11000)
    const errors = []
    const loaded = new Set()
    page.on('pageerror', e => errors.push(e.message))
    page.on('response', r => {
      if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
      if (r.ok()) loaded.add(new URL(r.url()).pathname)
    })
    await page.route('https://**/*', r => r.abort())
    const press = selector => page.locator(selector)[mobile ? 'tap' : 'click']()
    const snap = name => page.screenshot({ path: '/tmp/sw-brand-view-' + name + '-' + viewport.width + '.jpg', quality: 93 })
    await page.goto(new URL('#entrance',base).href)
    await page.locator('#load').waitFor({ state: 'hidden' })
    for (const { id, name } of booths) {
      const record = signSource(id)
      const sign = new URL(signFile(record.sign), base).pathname
      const display = record.redraw ? new URL(redrawFile(record.redraw), base).pathname : sign
      await press('#map')
      await press('button[data-go="' + (id + 5) + '"]')
      await page.locator('#action').waitFor()
      // Confirm the 3D sign actually requests the declared asset before
      // opening its credit. A gallery image alone must not satisfy this.
      for (let n = 0; n < 30 && !loaded.has(display); n++) await page.waitForTimeout(80)
      assert.ok(loaded.has(display), name + ' missing sign in world: ' + display)
      if ([3, 7, 12, 25].includes(id)) await snap(id)
      await press('#action')
      assert.ok((await page.locator('#dialog .eyebrow').first().innerText()).toLowerCase().includes(name.toLowerCase()), name)
      await press('#dialog .evidence [data-prev]')
      const img = page.locator('#dialog .original img.sign-plate')
      await img.evaluate(el => el.decode())
      assert.equal(new URL(await img.getAttribute('src'), base).pathname, sign, name)
      assert.equal(await page.locator('#dialog .credit a').getAttribute('href'), record.url, name)
      assert.ok((await page.locator('#dialog .credit p').innerText()).includes(record.caption), name)
      assert.equal(await page.locator('#dialog [data-redraw]').isVisible(), !!record.redraw)
      if (record.redraw) {
        await press('#dialog [data-redraw]')
        await img.evaluate(el => el.decode())
        assert.equal(new URL(await img.getAttribute('src'), base).pathname, display)
        assert.match(await page.locator('#dialog .archive-label').innerText(), /redraw/i)
        assert.equal(await page.locator('#dialog .credit a').getAttribute('href'), record.url)
        if ([3, 6, 7, 20].includes(id)) await snap('redraw-' + id)
        await press('#dialog [data-redraw]')
        await img.evaluate(el => el.decode())
        assert.equal(new URL(await img.getAttribute('src'), base).pathname, sign)
      }
      if ([2, 3, 5, 7, 12, 16, 18, 23].includes(id)) {
        await press('#dialog .evidence .original')
        await page.locator('#viewer .original img').evaluate(el => el.decode())
        await snap('mark-' + id)
        if (record.redraw) {
          await press('#viewer [data-redraw]')
          await page.locator('#viewer .original img').evaluate(el => el.decode())
          assert.match(await page.locator('#viewer .credit small').innerText(), /ImageGen/i)
        }
        await press('#viewer [data-next]')
        assert.equal(await page.locator('#viewer .original img.sign-plate').count(), 0)
        assert.equal(await page.locator('#viewer .redrawn').count(), 0)
        await press('#viewer [data-dismiss]')
      }
      await press('#dialog .close')
    }
    assert.deepEqual(errors, [])
    console.log(mobile ? 'Phone' : 'Desktop', booths.length, 'logo files, map stops, source cards and viewer transitions OK')
    await page.close()
  }
}
