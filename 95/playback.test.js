import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {LinearFilter, MeshBasicMaterial, PerspectiveCamera, Texture, Vector3} from 'three'
import {playback, screeningPlayer} from './playback.js'
import {footage, gallery, satelliteReport, marioTitle} from './footage.js'

function screen(id, x, z) {
  const material = new MeshBasicMaterial({map:new Texture()})
  material.userData.poster = material.map
  return {id, p:new Vector3(x, 0, z), n:new Vector3(0, 0, 1), width:1, material, visible:true}
}

// Exercise the real texture and camera math without a browser or a decoder.
function setup(t, screens, compact = false) {
  const files = {}, images = [], videos = []
  for (const name of ['a.jpg', 'a.mp4', 'b.jpg', 'b.mp4', 'incomplete.jpg']) files['./media/' + name] = name
  for (const id of ['a','b']) {
    files['./media/' + id + '.json'] = {fps:8, count:119}
    files['./media/mobile/' + id + '.jpg'] = 'mobile/' + id + '.jpg'
  }
  globalThis.Image = class {
    constructor() { images.push(this) }
    width = 8 * (compact ? 96 : 224)
    height = 15 * (compact ? 72 : 168)
    removeAttribute() {}
  }
  globalThis.document = {createElement(tag) {
    assert.equal(tag, 'video')
    const video = {
      paused:true, readyState:0, currentTime:0, requests:[],
      setAttribute() {},
      set src(value) { this.requests.push(value); this.readyState = 0 },
      play() { this.paused = false; return Promise.resolve() },
      pause() { this.paused = true },
    }
    videos.push(video)
    return video
  }}
  t.after(() => { delete globalThis.Image; delete globalThis.document })
  const camera = new PerspectiveCamera(65, 1.6, .04, 184)
  const player = playback(camera, screens, files, compact)
  assert.equal(videos.length, 1)
  return {...player, images, video:videos[0], camera}
}

test('only the closest focused set plays, with one decoder shared across the floor', t => {
  const a = screen('a', 0, -2), copy = screen('a', 1.2, -2), b = screen('b', 0, -3)
  const {update, activate, images, video, camera} = setup(t, [b, a, copy])
  assert.equal(update(0, false), false)
  assert.equal(images.length, 0)
  activate()
  update(10, false)
  assert.equal(images.length, 2)
  images.forEach(image => image.onload())
  assert.equal(update(20, false), true)
  const left = a.material.map, right = copy.material.map
  assert.equal(left.source, right.source)
  assert.notDeepEqual(left.offset, right.offset)
  assert.equal(left.minFilter, LinearFilter)
  assert.equal(left.generateMipmaps, false)
  assert.deepEqual(left.offset.toArray(), [.5 / 1792, 1 - 167.5 / 2520])
  assert.deepEqual(left.repeat.toArray(), [223 / 1792, 167 / 2520])
  assert.deepEqual(video.requests, [])
  update(120, false)
  assert.deepEqual(video.requests, ['a.mp4'])
  assert.ok(video.muted && video.loop && video.playsInline)
  assert.equal(a.material.map, left)
  video.readyState = 4
  assert.equal(update(140, false), true)
  const live = a.material.map
  assert.ok(live.isVideoTexture)
  assert.equal(copy.material.map, right)
  assert.equal(update(141, false), false)
  video.currentTime = .06
  assert.equal(update(200, false), true)
  update(250, false)
  assert.equal(copy.reelFrame, 61)
  camera.position.x = 1.2
  camera.updateMatrixWorld()
  update(300, false)
  assert.equal(a.material.map, left)
  assert.equal(copy.material.map, live)
  assert.deepEqual(video.requests, ['a.mp4'])
  update(400, true)
  assert.equal(video.paused, true)
  update(410, false)
  assert.equal(video.paused, false)
  a.visible = copy.visible = false
  update(500, false)
  assert.equal(copy.material.map, copy.material.userData.poster)
  assert.equal(video.paused, true)
  update(610, false)
  assert.deepEqual(video.requests, ['a.mp4', 'b.mp4'])
  assert.equal(b.material.map.image.src, 'b.jpg')
  video.readyState = 4
  update(650, false)
  assert.ok(b.material.map.isVideoTexture)
  assert.equal(b.material.map.image, video)
  video.error = new Error('decode error')
  update(700, false)
  assert.equal(b.material.map.image.src, 'b.jpg')
})

test('sampled footage advances at the source speed and skips unused tiles on both devices', t => {
  for (const compact of [false, true]) {
    const a = screen('a', 0, -12), far = screen('a', 0, compact ? -16 : -28)
    const {update, activate, images, video} = setup(t, [a, far], compact)
    activate()
    update(0, false)
    assert.equal(images[0].src, compact ? 'mobile/a.jpg' : 'a.jpg')
    images[0].onload()
    for (const [time, frame] of [[1,0],[124,0],[125,1],[1000,8],[2000,16],[14874,118],[14875,0]]) {
      update(time, false)
      assert.equal(a.reelFrame, frame)
      assert.equal(far.material.map, far.material.userData.poster)
    }
    assert.deepEqual(video.requests, [])
    a.visible = false
    update(19000, false)
    assert.equal(a.sheet, null)
    assert.equal(a.material.map, a.material.userData.poster)
  }
})

test('gallery excerpts run in order on one player and stop on removal', t => {
  setup(t, [screen('a',0,-1)])
  const video = screeningPlayer(['a','b','c'], 'Test', {'./media/a.mp4':'a', './media/b.mp4':'b'})
  video.isConnected = true
  assert.deepEqual(video.requests, ['a'])
  video.onended()
  assert.deepEqual(video.requests, ['a','b'])
  video.isConnected = false
  video.onended()
  assert.deepEqual(video.requests, ['a','b'])
})

test('every booth has desktop and mobile samples covering the full local clip', () => {
  const data = file => readFileSync(new URL('./media/' + file, import.meta.url))
  const titles = Object.keys(footage)
  const cuts = new Set([...Object.values(footage).flat(), ...gallery].flatMap(c => c.local ?? []))
  for (const id of cuts) {
    const movie = data(id + '.mp4')
    assert.equal(movie.toString('ascii',4,8),'ftyp',id)
    assert.ok(movie.includes('vide') && !movie.includes('soun'),id)
    assert.ok(movie.indexOf('moov') > 0 && movie.indexOf('moov') < movie.indexOf('mdat'),id)
    if (id !== marioTitle && !titles.includes(id) && !satelliteReport.local.includes(id)) continue
    const {count, fps} = JSON.parse(data(id + '.json'))
    const mvhd = movie.indexOf('mvhd')
    const duration = movie.readUInt32BE(mvhd + 20) / movie.readUInt32BE(mvhd + 16)
    assert.equal(fps,8,id)
    assert.ok(Math.abs(count / fps - duration) <= 1 / fps,id)
    for (const [folder,cell] of [['',224],['mobile/',96]]) {
      const sheet = data(folder + id + '.jpg')
      const header = sheet.indexOf(Buffer.from([0xff,0xc0]))
      assert.ok(header > 0,id)
      assert.equal(sheet.readUInt16BE(header+7),cell*8,id)
      assert.equal(sheet.readUInt16BE(header+5),cell*.75*Math.ceil(count/8),id)
    }
  }
  for (const id of titles) assert.ok(footage[id].some(clip => clip.local?.includes(id)),id)
})

test('back-facing, peripheral, distant and incomplete displays never start video', t => {
  const back = screen('a', 0, -1), missing = screen('incomplete', 0, -1)
  back.n.negate()
  const edge = screen('b', .9, -1), far = screen('a', 0, -20)
  const {update, activate, images, video} = setup(t, [back, missing, edge, far])
  activate()
  update(0, false)
  images.forEach(image => image.onload())
  update(250, false)
  assert.equal(missing.material.map, missing.material.userData.poster)
  assert.equal(back.material.map, back.material.userData.poster)
  assert.equal(edge.material.map.image.src, 'b.jpg')
  assert.equal(far.material.map.image.src, 'a.jpg')
  assert.deepEqual(video.requests, [])
})
