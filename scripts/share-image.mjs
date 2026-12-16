// Capture the entrance exactly as a visitor sees it. No camera override,
// hand-placed textures, labels or retouching. Run with the local site open.
import assert from 'node:assert/strict'

export async function shareImage(browser, base) {
  const viewport = { width: 1200, height: 630 }
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1.75 })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
  await page.goto(new URL('./#entrance', base).href)
  await page.locator('#load').waitFor({ state: 'hidden' })
  await page.keyboard.press('i')
  await page.locator('#viewTip').waitFor({ state: 'hidden' })
  await page.waitForLoadState('networkidle')
  await page.waitForFunction(() =>
    getComputedStyle(document.querySelector('#hud')).opacity === '0' &&
    !document.querySelector('dialog[open], #lockTip:not([hidden]), #theater:not([hidden])')
  )
  assert.deepEqual(errors, [])
  const path = 'public/space-world-96.jpg'
  await page.screenshot({ path, quality: 96, scale: 'css' })
  await page.close()
  console.log('Captured', path, viewport)
}
