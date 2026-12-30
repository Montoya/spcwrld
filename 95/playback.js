import {SRGBColorSpace, Vector3, VideoTexture} from 'three'
import {device} from '../src/quality.js'
import {reelPlayer} from '../src/reel-player.js'

// The glob resolves to ordinary URLs on the web and data URLs in visit.html.
const media = import.meta.env
  ? import.meta.glob(['./media/**/*.jpg', './media/*.mp4', './media/*.json'], {eager:true, import:'default'})
  : {}

// Close-ups and screenings play only while the floor is paused. Keep a single
// element through a whole program, loading each excerpt as the last one ends.
export function screeningPlayer(cuts, title, files = media) {
  const video = document.createElement('video')
  video.setAttribute('aria-label', title)
  video.controls = video.muted = video.defaultMuted = video.playsInline = true
  video.disablePictureInPicture = true
  let current = 0
  function play() {
    video.src = files['./media/' + cuts[current] + '.mp4']
    video.play().catch(() => {}) // Native controls remain if autoplay is blocked.
  }
  video.onended = () => {
    if (video.isConnected && current + 1 < cuts.length) {
      current++
      play()
    }
  }
  play()
  return video
}

function show(display, map) {
  const {material} = display.screen
  if (material.map === map) return false
  // Three uses a different color conversion shader for video textures.
  material.map = map
  material.needsUpdate = true
  return true
}

function restore(display) {
  const {screen, group} = display
  screen.playing = false
  return show(display, (screen.rangeSquared < group.limitSquared && screen.sheet) || screen.material.userData.poster)
}

export function playback(camera, screens, files = media, compact = device.compact) {
  const groups = new Map(), displays = []
  for (const screen of screens) {
    const base = './media/' + screen.id
    const url = files['./media/' + (compact ? 'mobile/' : '') + screen.id + '.jpg']
    const clip = files[base + '.mp4'], reel = files[base + '.json']
    if (!url || !clip || !reel) continue
    if (!groups.has(screen.id)) groups.set(screen.id, {...reel, url, clip, members:[]})
    const group = groups.get(screen.id)
    group.members.push(screen)
    displays.push({screen, group})
  }
  const animate = reelPlayer([...groups.values()], compact)
  if (!displays.length) return {activate(){}, update:() => false}

  const video = document.createElement('video')
  video.muted = video.defaultMuted = video.loop = video.playsInline = true
  video.disablePictureInPicture = true
  video.preload = 'none'
  const relative = new Vector3(), view = new Vector3()
  let enabled = false, attempted = false, source, texture, lastFrame
  let candidate, since, live

  function activate() {
    enabled = true
    // A new gesture may lift an autoplay restriction.
    if (video.paused) attempted = false
  }

  function pause() {
    if (!video.paused) video.pause()
    attempted = false
  }

  function update(now, idle) {
    if (idle || !enabled) {
      pause()
      return false
    }
    let changed = false, best = null, score = Infinity
    const projection = camera.projectionMatrix.elements
    for (const display of displays) {
      const {screen, group} = display
      screen.rangeSquared = Infinity
      if (!screen.visible) continue
      relative.subVectors(screen.p, camera.position)
      if (relative.dot(screen.n) >= 0) continue
      view.copy(screen.p).applyMatrix4(camera.matrixWorldInverse)
      if (view.z > screen.width * .54) continue
      screen.rangeSquared = relative.lengthSq()
      if (screen.rangeSquared >= group.limitSquared) {
        // A closer copy can keep the same sheet active for the whole row.
        screen.rangeSquared = Infinity
        if (display !== live) changed = show(display, screen.material.userData.poster) || changed
        continue
      }
      // Reject peripheral screens even if the cabinet was in a visible batch.
      // Near the center, favor the closest tube with a small bias for aim.
      const distance = Math.sqrt(screen.rangeSquared)
      if (distance > (screen.headset ? 2 : 9.5)) continue
      if (view.z >= 0 || Math.abs(view.x * projection[0]) > -.7 * view.z ||
          Math.abs(view.y * projection[5]) > -.7 * view.z) continue
      const priority = distance + (1 + view.z / distance) * 7 - (display === live ? .14 : 0)
      if (priority < score) { best = display; score = priority }
    }

    if (live && live !== best) {
      restore(live)
      live = null
      changed = true
    }
    changed = animate(now, !video.paused && video.readyState < 3) || changed
    // Skimming a row should not fetch a clip at every station. Preserve the
    // playhead when moving between two copies of the same game.
    if (candidate !== best?.group) { candidate = best?.group; since = now }
    if (!candidate || (candidate !== source && now - since < 100)) {
      pause()
      return changed
    }
    const switched = source !== candidate
    if (switched) {
      pause()
      texture?.dispose()
      texture = null
      source = candidate
      video.src = source.clip
    }
    if (!attempted && !video.error) {
      attempted = true
      // Leave the animated strip in place if playback is unavailable.
      video.play().catch(() => {})
    }
    // Allow the new URL to replace the decoder’s previous frame before
    // asking Three to upload it, even if readyState hasn't changed yet.
    if (switched || video.error || video.paused || video.readyState < 2) {
      if (live) { restore(live); live = null; changed = true }
      return changed
    }
    if (!texture) {
      texture = new VideoTexture(video)
      texture.colorSpace = SRGBColorSpace
      texture.needsUpdate = true
    }
    live = best
    live.screen.playing = true
    changed = show(live, texture) || changed
    const frame = video.requestVideoFrameCallback ? texture.version : Math.floor(video.currentTime * 30)
    if (lastFrame !== frame) { lastFrame = frame; changed = true }
    return changed
  }
  return {update, activate}
}
