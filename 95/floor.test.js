import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {nearest} from '../src/navigation.js'
import {languages, translator} from '../src/language.js'
import {watchURL, youtubePlayer} from '../src/recordings.js'
import {games} from './catalogue.js'
import {booths} from './plan.js'
import {archive, figure} from './printing.js'
import {project} from './projection.js'
import {Matrix4, PerspectiveCamera, Vector3} from 'three'
import {matches, exhibit, guidebook, plates, program, screening} from './exhibits.js'
import {footage, gallery, satelliteReport} from './footage.js'
import {welcome} from './entry.js'
import {seats, screen} from './theater.js'
import {clear, places, start, destination, surveySite} from './wayfinding.js'
import {createWorld} from './world.js'

// Stub only the canvas drawing calls. Keep the real model, placement and
// interaction code, including the transforms baked into instanced meshes.
function loadFloor() {
  const ctx = new Proxy({}, {get: (target, key) => target[key] || (() => ctx)})
  ctx.getImageData = () => ({data: []})
  globalThis.document = {createElement: () => ({getContext: () => ctx})}
  try {
    return createWorld()
  } finally {
    delete globalThis.document
  }
}

const {scene, targets, obstacles, screens, updateBatches} = loadFloor()
const stations = targets.map(t => t.info).filter(info => info.pose)
const listings = games.filter(g => g.page)
const symbolic = games.filter(g => g.symbolic)

test('1995 guide listings cover all 52 numbered stands and their map links', () => {
  const numbers = Array.from({length: 52}, (_, i) => i + 1)
  assert.deepEqual(booths.map(b => b.id), numbers)
  assert.deepEqual(new Set(listings.map(g => g.booth).filter(Boolean)), new Set(numbers))
  assert.equal(new Set(places.map(p => p.key)).size, places.length)
  for (const booth of booths) {
    const place = places.find(p => p.key === 'booth/' + booth.id)
    assert.ok(place, booth.name)
    const [x, z, yaw] = place.pose
    const prompt = nearest(targets, {x, z}, yaw)
    assert.equal(prompt?.key, 'publisher', booth.name)
    assert.equal(prompt.game.booth, booth.id, booth.name)
  }
})

test('1995 archive contains the 150 guide illustrations, 17 highlights and press photos', () => {
  assert.equal(listings.length, 150)
  assert.equal(symbolic.length, 17)
  const tile = n => ['listings', n % 12 * 144, Math.floor(n / 12) * 108, 144, 108]
  listings.forEach((game, i) => {
    assert.equal(game.page, 20 + Math.floor(i / 12), game.id)
    assert.equal(game.index, i % 12, game.id)
    assert.deepEqual(figure(game), tile(i), game.id)
  })
  // Highlights follow a different ordering in the front of the guide.
  assert.deepEqual(new Set(symbolic.map(g => figure(g, true))),
    new Set(symbolic.map((_, i) => tile(150 + i))))

  const photos = new Set(['listings', 'plan-1', 'plan-2', 'overlook', 'bank', 'rail',
    'case', 'zones', 'lectern', 'controllers', 'virtual-boy', ...gallery.map(f => f.cover)])
  const slides = ['mountain', 'fortress', 'water', 'checker', 'snow'].map(id => ({id}))
  for (const game of [...games.filter(g => g.platform === 'N64'), ...slides]) {
    const name = figure(game)?.[0]
    assert.ok(name, game.id)
    photos.add(name)
  }
  for (const name of photos) {
    const jpeg = readFileSync(new URL(archive(name)))
    assert.equal(jpeg.readUInt16BE(0), 0xffd8, name)
    assert.equal(jpeg.readUInt16BE(jpeg.length - 2), 0xffd9, name)
  }
})

test('every 1995 catalogue record has an inspection point in its exhibit', () => {
  const ids = list => new Set(list.map(g => g.id))
  const at = key => ids(stations.filter(s => s.key === key).map(s => s.game))
  assert.equal(games.length, 164)
  assert.equal(ids(games).size, 164)
  assert.deepEqual(ids(stations.map(s => s.game).filter(Boolean)), ids(games))
  assert.deepEqual(at('publisher'), ids(listings.filter(g => g.booth)))
  assert.deepEqual(at('bs'), ids(games.filter(g => g.platform === 'BS')))
  for (const platform of ['SFC', 'GB', 'VB']) {
    assert.deepEqual(at(platform.toLowerCase()), ids(symbolic.filter(g => g.platform === platform)))
  }
  assert.deepEqual(at('n64'), new Set(['mario-64', 'kirby-64']))
  assert.deepEqual(at('preview'), ids(games.filter(g => g.platform === 'N64' && g.format === 'Video')))
  assert.equal(stations.filter(s => s.key === 'n64').length, 100)
  const rows = targets.filter(t => t.info.key === 'theater').map(t => t.info.row)
  assert.deepEqual(new Set(rows), new Set(seats.keys()))
})

test('each 1995 inspection pose selects its own prompt, even for repeated titles', () => {
  for (const {info} of targets) {
    if (info.key === 'theater') continue
    assert.ok(info.pose, info.title)
    const [x, z, yaw] = info.pose
    assert.equal(nearest(targets, {x, z}, yaw), info, info.title + ' at ' + [x, z])
  }
})

test('1995 geometry and navigation coordinates are finite', () => {
  scene.updateMatrixWorld(true)
  scene.traverse(object => {
    assert.ok(object.matrixWorld.elements.every(Number.isFinite), object.type)
    if (object.isInstancedMesh) {
      assert.ok(object.instanceMatrix.array.every(Number.isFinite), object.geometry.type)
    }
  })
  for (const bounds of obstacles) assert.ok(bounds.every(Number.isFinite))
  for (const {x, z, range} of targets) assert.ok([x, z, range].every(Number.isFinite))
  for (const {name, title, pose} of [...places, ...stations]) {
    assert.equal(pose.length, 4, name || title)
    assert.ok(pose.every(Number.isFinite), name || title)
  }
})

test('all seven survey shells rest on their shelves and fit in both arrival views', () => {
  const shelves = [], pads = []
  const matrix = new Matrix4()
  for (const {isInstancedMesh, geometry, count, instanceMatrix} of scene.children) {
    if (!isInstancedMesh) continue
    const shell = geometry.name === 'Counter controller shell'
    if (!shell && geometry.type !== 'BoxGeometry') continue
    for (let i = 0; i < count; i++) {
      matrix.fromArray(instanceMatrix.array, i * 16)
      const e = matrix.elements
      if (Math.abs(e[12] - surveySite.x) > 1.5 || Math.abs(e[14] - surveySite.z) > .75) continue
      if (shell) pads.push({pose: matrix.clone(), vertices: geometry.attributes.position})
      // The two wide, inclined boxes are the surfaces underneath the pads.
      else if (e[0] > 2.8 && e[6] > 0) shelves.push(matrix.clone().invert())
    }
  }
  assert.equal(shelves.length, 2)
  assert.equal(pads.length, 7)
  const views = [[65, 16/9], [91, 390/844]].map(([fov, aspect]) => {
    const camera = new PerspectiveCamera(fov, aspect, .04, 184)
    const [x,z,yaw,pitch] = destination('colors', targets, aspect)
    assert.equal(nearest(targets, {x,z}, yaw)?.key, 'colors')
    camera.position.set(x, 1.61, z)
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    camera.updateMatrixWorld()
    return camera
  })
  const p = new Vector3(), q = new Vector3()
  for (const {pose,vertices} of pads) {
    // The local X axis runs equally to the right and toward the visitor.
    const right = new Vector3(1,0,0).transformDirection(pose)
    assert.ok(Math.abs(right.x - Math.SQRT1_2) < 1e-6 && right.z > 0)
    let bottom = Infinity
    for (let i = 0; i < vertices.count; i++) {
      p.fromBufferAttribute(vertices, i).applyMatrix4(pose)
      for (const shelf of shelves) {
        q.copy(p).applyMatrix4(shelf)
        if (Math.abs(q.x) <= .5 && Math.abs(q.z) <= .5) bottom = Math.min(bottom, q.y)
      }
      for (const camera of views) {
        q.copy(p).project(camera)
        assert.ok(Math.abs(q.x) < 1 && Math.abs(q.y) < 1 && Math.abs(q.z) < 1)
      }
    }
    // Top of a unit box in shelf coordinates, allowing for rounding.
    assert.ok(bottom >= .5 && bottom < .505, 'lowest shell point at ' + bottom)
  }
  assert.equal(pads.filter(({pose}) => pose.elements[14] < surveySite.z).length, 4)
})

test('every 1995 map destination and inspection point is walkable from the starting position', () => {
  // Half-metre steps are shorter than the collision margin on two sides
  // of even a thin rail. Use integer grid offsets from the actual spawn.
  const [sx, sz] = start
  const free = (x, z) => clear(x, z, obstacles)
  assert.ok(start.every(Number.isFinite) && free(sx, sz))
  const reached = new Set()
  const todo = [[0, 0]]
  while (todo.length) {
    const [i, j] = todo.pop()
    const key = i + ',' + j
    const x = sx + i / 2, z = sz + j / 2
    if (reached.has(key) || !free(x, z)) continue
    assert.ok(Math.abs(x) < 60 && Math.abs(z) < 56.25, 'Walked outside the hall at ' + [x, z])
    reached.add(key)
    todo.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  // Finish the last fraction of a step along either axis without
  // cutting diagonally through a corner or rounding into a chair.
  function reachable(x, z) {
    if (!free(x, z)) return false
    const i = Math.floor((x - sx) * 2), j = Math.floor((z - sz) * 2)
    for (const a of [i, i + 1]) for (const b of [j, j + 1]) {
      if (reached.has(a + ',' + b) && (free(sx + a / 2, z) || free(x, sz + b / 2))) return true
    }
    return false
  }
  const isolated = [...places, ...stations].filter(({pose}) => !reachable(...pose))
  assert.deepEqual(isolated.map(p => [p.name || p.title, p.pose]), [])
})
test('publisher returns, alternate locations and exhibit links select their intended station', () => {
  function arrival(key) {
    const pose = destination(key, targets)
    assert.ok(pose, key)
    const [x,z,yaw] = pose
    return nearest(targets,{x,z},yaw)
  }
  for(const g of games){
    const result = arrival('game/' + g.id)
    assert.equal(result.game,g)
    if(g.booth) assert.equal(result.key,'publisher',g.title)
    if(g.symbolic) assert.equal(arrival('symbol/' + g.id).key,g.platform.toLowerCase())
    if(g.platform==='BS') assert.equal(arrival('satellite/' + g.id).key,'bs')
  }
  for(const info of stations.filter(t=>t.game)){
    const html = exhibit(info)
    assert.ok(!html.includes('undefined'),info.title)
    for(const [,key] of html.matchAll(/data-go="([^"]+)"/g))assert.ok(destination(key,targets),key)
  }
  for(const [,title,key] of plates)assert.ok(destination(key,targets),title)
  assert.equal(arrival('theater').key,'theater')
  assert.equal(arrival('colors').key,'colors')
  assert.equal(arrival('hardware').key,'hardware')
  for(const aspect of [390/844,16/9]){
    const [x,z,yaw]=destination('hardware',targets,aspect)
    assert.equal(nearest(targets,{x,z},yaw)?.key,'hardware')
    assert.ok(clear(x,z,obstacles))
  }
  const modem=arrival('xband')
  assert.equal(modem.key,'xband')
  const ring=arrival('game/fire-pro')
  assert.equal(ring.game.booth,2)
  assert.ok(Math.abs(modem.pose[0]-ring.pose[0])<1 && Math.abs(modem.pose[1]-ring.pose[1])<6)
  assert.equal(destination('game/nonexistent',targets),undefined)
})

test('the show guide finds international titles, hardware and publishers', () => {
  for(const [query, platform, key] of [
    ['Pokémon','GB','game/pocket-monsters'],['ゲームボーイ','All','game/pocket-monsters'],
    ['Mega Man X3','All','game/rockman-x3'],['Blast Corps','N64','game/blast-dozer'],
    ['コナミ','All','booth/34'],['Virtual Boy','VB','game/bound-high']
  ])assert.ok(matches(query,platform).includes('data-go="'+key+'"'),query)
  assert.equal([...matches('','All').matchAll(/data-go="game\//g)].length,games.length)
  assert.ok(!matches('Pokémon','N64').includes('game/pocket-monsters'))
})

test('the Footage filter and booth players agree on the recorded games', () => {
  const ids = new Set(Object.keys(footage))
  const rows = [...matches('', 'Footage').matchAll(/data-go="game\/([^"]+)"/g)]
  assert.deepEqual(new Set(rows.map(row => row[1])), ids)
  assert.equal(rows.length, ids.size)
  for (const game of games.filter(g => g.platform === 'N64')) assert.ok(ids.has(game.id), game.title)
  for (const id of ['momotetsu', 'goemon', 'maruko', 'dragon-quest-6', 'pocket-monsters', 'kirby-block-ball', 'wario-land']) {
    assert.ok(ids.has(id), id)
  }
  assert.match(matches('Pokémon', 'Footage'), /game\/pocket-monsters/)
  assert.equal(watchURL(footage['mario-64'][0]), 'https://www.youtube.com/watch?v=ys723F9wiwU&t=642s')
  for (const {id, start = 0, end} of Object.values(footage).flat()) {
    assert.match(id, /^[\w-]{11}$/)
    assert.ok(Number.isInteger(start) && start >= 0, id)
    if (end !== undefined) assert.ok(Number.isInteger(end) && end > start, id)
  }
  for (const station of stations.filter(s => s.game)) {
    const clips = footage[station.game.id] || []
    const html = exhibit(station)
    assert.doesNotMatch(html, /<iframe/)
    assert.deepEqual([...html.matchAll(/data-clip="(\d+)"/g)].map(m => Number(m[1])), [...clips.keys()], station.title)
    if (clips.length) assert.ok(html.includes(watchURL(clips[0])), station.title)
  }
})

test('Pocket Monsters keeps its single show title and Super Game Boy TV setup', () => {
  const game = games.find(g => g.id === 'pocket-monsters')
  assert.equal(game.title, 'Pocket Monsters')
  assert.equal(game.jp, 'ポケットモンスター')
  assert.equal(game.platform, 'GB')
  assert.match(game.note, /Green running on a Super Game Boy/)
  assert.match(game.note, /December 21, 1995/)
  assert.match(game.note, /Game Freak and Nintendo.*Creatures/)
  const sets = screens.filter(s => s.id === game.id)
  assert.ok(sets.length)
  assert.ok(sets.every(s => !s.handheld))
  assert.equal(sets.length, stations.filter(s => s.game === game).length)
})

test('the Satellaview booth report stays distinct from the BS Zelda broadcast listing', () => {
  const [x,z,yaw] = destination('bs',targets)
  const info = nearest(targets,{x,z},yaw)
  assert.equal(info.game.report,satelliteReport)
  assert.ok(gallery.includes(satelliteReport))
  assert.ok(exhibit(info).includes(watchURL(satelliteReport)))
  assert.match(exhibit(info),/Panel de Pon/)
  assert.match(exhibit(info),/BS The Legend of Zelda/)
  assert.match(matches('Panel de Pon','Footage'),/data-go="bs"/)
  assert.doesNotMatch(matches('','Footage'),/game\/bs-zelda/)
})

test('each local recording has an independent TV in view at its map destination', () => {
  const destinations = Object.keys(footage).map(id => [id,'game/'+id])
  destinations.push([satelliteReport.local[0],'bs'])
  const title = stations.find(s => s.cut === 'mario-64-title')
  assert.equal(title.game.id, 'mario-64')
  assert.ok(footage[title.game.id].some(c => c.local?.includes(title.cut)))
  destinations.push([title.cut,null])
  assert.deepEqual(new Set(screens.map(s => s.id)), new Set(destinations.map(([id])=>id)))
  assert.equal(new Set(screens.map(s => s.material)).size, screens.length)
  for (const [fov, aspect] of [[65, 16 / 9], [91, 390 / 844]]) {
    const camera = new PerspectiveCamera(fov, aspect, .04, 184)
    for (const [id,key] of destinations) {
      const [x, z, yaw, pitch] = key ? destination(key, targets) : title.pose
      camera.position.set(x, 1.61, z)
      camera.rotation.set(pitch, yaw, 0, 'YXZ')
      camera.updateMatrixWorld()
      updateBatches(camera)
      assert.ok(screens.some(s => {
        if (!s.visible || s.id !== id) return false
        const point = s.p.clone().project(camera)
        return Math.abs(point.x) < .7 && Math.abs(point.y) < .7 && Math.abs(point.z) < 1
      }), id + ' at ' + aspect)
    }
  }
})

test('the film gallery links to the host at the right cue and cycles through all recordings', () => {
  const html = guidebook()
  assert.match(html, /data-panel="footage"/)
  assert.doesNotMatch(html, /<iframe/)
  assert.ok(gallery.length >= 12)
  assert.ok(gallery.some(f => f.id === '_k_i4wwEbjI'))
  assert.ok(gallery.some(f => f.id === 'MtLPrazftds' && !f.start))
  assert.ok(gallery.some(f => f.id === '4kCOaOAI4SU' && f.start === 639))
  assert.equal(gallery.filter(f => f.id === 'ys723F9wiwU').length, 1)
  assert.equal(new Set(gallery.map(watchURL)).size, gallery.length)
  for (const [i, film] of gallery.entries()) {
    assert.ok(html.includes('data-panel="film/' + i + '"'), film.title)
    const page = screening(i)
    assert.ok(page.includes(watchURL(film)), film.title)
    for(const [start,label] of film.chapters || []){
      assert.ok(!film.local && start >= (film.start || 0))
      assert.ok(page.includes(watchURL({id:film.id,start})), label)
      assert.ok(page.includes('data-cue="'+start+'"'), label)
    }
    assert.match(page, /data-panel="guide"/)
    const neighbors = [...page.matchAll(/data-panel="film\/(\d+)"/g)].map(m => Number(m[1]))
    assert.deepEqual(neighbors, [(i + gallery.length - 1) % gallery.length, (i + 1) % gallery.length])
  }
})

test('the full Miyamoto interview requests English captions only on that film', t => {
  globalThis.document = {createElement: () => ({})}
  t.after(() => { delete globalThis.document })
  const film = gallery.find(f => f.id === 'cg8dzVg6Fow')
  assert.ok(guidebook().includes(film.title))
  assert.equal(watchURL(film),'https://www.youtube.com/watch?v=cg8dzVg6Fow')
  const params = new URL(youtubePlayer(film, film.title).src).searchParams
  assert.equal(params.get('cc_lang_pref'), 'en')
  assert.equal(params.get('cc_load_policy'), '1')
  assert.doesNotMatch(youtubePlayer(gallery[0], gallery[0].title).src, /cc_/)
})

test('the added reports, chapters and Pocket Monsters guide entry have translations', () => {
  const labels = new Set(['Nintendo 64 hardware', games.find(g => g.id === 'pocket-monsters').note])
  for(const film of gallery){
    if(['_k_i4wwEbjI','4kCOaOAI4SU','MtLPrazftds','cg8dzVg6Fow'].includes(film.id)){
      labels.add(film.title)
      labels.add(film.detail)
    }
    for(const [,label] of film.chapters || []){
      if(!games.some(g => g.title === label))labels.add(label)
    }
  }
  for(const code of Object.keys(languages).filter(code => code !== 'en')){
    const messages = JSON.parse(readFileSync(new URL('./locales/' + code + '.json', import.meta.url)))
    for(const label of labels)assert.ok(messages[label]?.trim(), code + ' — ' + label)
  }
})

test('desktop and touch introductions are translated in every language from the 1996 picker', () => {
  const prompts = new Set()
  for (const touch of [false, true]) {
    const html = welcome(touch)
    assert.match(html, /id="start"/)
    assert.doesNotMatch(html, /type="checkbox"/)
    for (const [, text] of html.matchAll(/<(?:small|p)>([^<]+)</g)) prompts.add(text)
  }
  assert.equal(prompts.size, 4)
  for (const code of Object.keys(languages).filter(code => code !== 'en')) {
    const messages = JSON.parse(readFileSync(new URL('./locales/' + code + '.json', import.meta.url)))
    const translate = translator(code, messages)
    for (const text of prompts) {
      assert.ok(messages[text]?.trim(), code + ' — ' + text)
      assert.equal(translate(text), messages[text])
    }
  }
})

test('all seated views align the embedded program with the physical screen', () => {
  const camera=new PerspectiveCamera(65,1,.04,184)
  for(const row of seats.keys()){
    assert.ok(program(row).includes('value="'+row+'" selected'))
    for(const [w,h] of [[390,844],[844,390],[1280,720],[1920,1080]]){
      const space=h-74
      const rect=project(camera,row,w,h,space,true)
      camera.updateMatrixWorld()
      assert.ok(rect.width<=w && rect.top>=0 && rect.top+rect.height<=space)
      for(const sign of [-1,1]){
        const corner=new Vector3(screen.x+sign*screen.width/2,screen.y-sign*screen.width*9/32,screen.z).project(camera)
        assert.ok(Math.abs((1+corner.x)*w/2-rect.left-(sign+1)*rect.width/2)<.01)
        assert.ok(Math.abs((1-corner.y)*h/2-rect.top-(sign+1)*rect.height/2)<.01)
      }
    }
  }
})
