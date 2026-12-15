import test from 'node:test'
import assert from 'node:assert/strict'
import { mediaLimits, frameBudget } from '../src/quality.js'
import { clipBuffer } from '../src/clip-buffer.js'
import { crtTrim, crowdGain } from '../src/sound.js'
import levels from '../src/crt-levels.json' with {type:'json'}
import reels from '../src/reels.json' with {type:'json'}

test('cabinet audio has consistent loudness without boosting the quieter source files', () => {
  const audible = Object.keys(reels).filter(key => !reels[key].silent)
  assert.deepEqual(Object.keys(levels).sort(), audible.sort())
  for (const [key, reel] of Object.entries(reels)) {
    for (const compact of [false, true]) {
      const trim = crtTrim(key, compact)
      if (reel.silent) {
        assert.equal(trim, 0, key)
        continue
      }
      assert.ok(trim > 0 && trim <= 1, key)
      const result = levels[key][compact ? 1 : 0] + 20 * Math.log10(trim)
      assert.ok(result >= -24 && result <= -21.99, key + ' ' + result)
    }
  }
  assert.ok(crowdGain(true, false, false, 1) < crowdGain(true, false, false, 0))
  assert.equal(crowdGain(false, false, false, 1), 0)
})

test('device limits reserve one stream for phones and preserve multiple streams on desktop', () => {
  for (const hints of [{ mobile: true }, { memory: 2 }, { cores: 2 }, { saveData: true }]) {
    assert.deepEqual(mediaLimits(hints), { compact: true, channels: 1 })
  }
  assert.deepEqual(mediaLimits({ cores: 4, memory: 8 }), { compact: false, channels: 2 })
  assert.deepEqual(mediaLimits({ cores: 12, memory: 8 }), { compact: false, channels: 3 })
})

test('a single slow frame does not change quality, sustained load does, and recovery is gradual', () => {
  for (const mobile of [false, true]) {
    const limits = mediaLimits({ mobile, cores: 8, memory: 8 })
    const q = frameBudget(limits)
    let now = 0
    const frames = (dt, count) => {
      for (let i = 0; i < count; i++) q.observe((now += dt))
    }
    q.observe(now)
    frames(490, 1)
    frames(16, 64)
    assert.equal(q.channels, limits.channels)
    assert.equal(q.scale, 1)
    q.observe((now += 2000), true)
    frames(50, 28)
    assert.equal(q.channels, mobile ? 1 : 2)
    assert.equal(q.scale, mobile ? 0.85 : 1)
    frames(50, 200)
    assert.equal(q.channels, 1)
    assert.equal(q.scale, mobile ? 0.7 : 1)
    q.observe((now += 2000), true)
    frames(20, 210)
    assert.equal(q.channels, 1)
    assert.equal(q.scale, mobile ? 0.7 : 1)
    frames(20, 70)
    assert.equal(q.channels, mobile ? 1 : 2)
    assert.equal(q.scale, mobile ? 0.85 : 1)
    frames(20, 280)
    assert.equal(q.channels, limits.channels)
    assert.equal(q.scale, 1)
  }
})

test('a mobile turn aborts the old request and retains just the two recently used recordings', async t => {
  const cache = clipBuffer()
  const reads = []
  let release, aborted
  const unfinished = new Promise(resolve => { release = resolve })
  const clip = name => new Blob([name], { type: 'video/mp4' })
  t.mock.method(globalThis, 'fetch', async (url, { signal, priority }) => {
    assert.equal(priority, 'high')
    reads.push(url)
    if (url === 'delay') {
      aborted = signal
      return { ok: true, blob: () => unfinished }
    }
    if (url === 'unavailable') return { ok: false, status: 503 }
    if (url === 'html') return new Response('<html>', { headers: { 'Content-Type': 'text/html' } })
    if (url === 'empty') return new Response(clip(''))
    return new Response(clip(url))
  })
  const late = cache.read('delay')
  await Promise.resolve()
  const first = await cache.read('first')
  assert.ok(aborted.aborted)
  release(clip('delay'))
  assert.equal(await late, undefined)
  await cache.read('second')
  assert.equal(await cache.read('first'), first)
  await cache.read('third')
  assert.equal(await cache.read('first'), first)
  await cache.read('second')
  assert.deepEqual(reads, ['delay', 'first', 'second', 'third', 'second'])
  await assert.rejects(cache.read('unavailable'), /503/)
  await assert.rejects(cache.read('html'), /Invalid recording/)
  await assert.rejects(cache.read('empty'), /Invalid recording/)
})
