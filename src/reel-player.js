import {LinearFilter, SRGBColorSpace, Texture} from 'three'

// Both exhibitions sample footage at its original speed. Each monitor has a
// fixed offset on the same clock, even after its sheet is unloaded and reloaded.
export const phaseFor = (index, count, copies) => Math.floor(index * count / copies)
export const sampleAt = (phase, ms, fps, count) => (phase + Math.floor(ms * fps / 1000)) % count

const cols = 8
function loadSheet(group, width, height) {
  const image = new Image()
  group.loading = image
  image.decoding = 'async'
  image.fetchPriority = 'low'
  image.onerror = () => {
    if (group.loading !== image) return
    group.failed = true
    group.loading = null
  }
  image.onload = () => {
    if (group.loading !== image) return
    if (image.width !== cols * width || image.height !== Math.ceil(group.count / cols) * height) {
      image.onerror()
      return
    }
    // One image on the GPU per title. Each CRT samples it with its own UV
    // transform. Half-texel insets keep neighboring frames out.
    const base = new Texture(image)
    base.colorSpace = SRGBColorSpace
    base.generateMipmaps = false
    base.minFilter = LinearFilter
    base.repeat.set((width - 1) / image.width, (height - 1) / image.height)
    group.members.forEach((screen, i) => {
      screen.sheet = i === 0 ? base : base.clone()
      screen.sheet.needsUpdate = true
    })
    group.live = true
    group.loading = null
  }
  image.src = group.url
}

function restore(group) {
  for (const screen of group.members) {
    const {sheet, material} = screen
    if (!sheet) continue
    if (material.map === sheet) {
      material.map = material.userData.poster ?? null
      if (!material.map) material.color.set(0x111217)
      material.needsUpdate = true
    }
    sheet.dispose()
    screen.sheet = null
  }
  group.loading?.removeAttribute('src')
  group.live = false
  group.loading = null
}

// Call after setting rangeSquared and playing on each screen. A custom frame
// selector can insert printed images on the short 1996 promos.
export function reelPlayer(groups, compact, frameFor) {
  const width = compact ? 96 : 224, height = width * 3 / 4
  const ranked = []
  for (const group of groups) {
    group.limitSquared = ((group.limit ?? 26) * (compact ? .58 : 1)) ** 2
    group.members.forEach((screen, i) => {
      screen.reelPhase = phaseFor(i, group.count, group.members.length)
    })
  }
  return (now, buffering = false) => {
    ranked.length = 0
    let loading = 0, changed = false
    for (const group of groups) {
      if (group.failed) continue
      if (group.loading) loading++
      let closest = Infinity
      for (const screen of group.members) {
        if (!screen.playing) closest = Math.min(closest, screen.rangeSquared)
      }
      if (closest < group.limitSquared) {
        group.priority = closest * (group.live || group.loading ? .8 : 1)
        ranked.push(group)
      }
    }
    ranked.sort((a, b) => a.priority - b.priority)
    if (compact && ranked.length > 3) ranked.length = 3
    for (const group of ranked) {
      group.seenAt = now
      if (!group.live) {
        if (!group.loading && loading < (compact ? 1 : 3) && !(compact && buffering)) {
          loadSheet(group, width, height)
          loading++
        }
        continue
      }
      for (const screen of group.members) {
        const {sheet, material, playing} = screen
        if (playing || !Number.isFinite(screen.rangeSquared)) continue
        const f = frameFor ? frameFor(group, screen, now)
          : sampleAt(screen.reelPhase, now, group.fps, group.count)
        if (f == null || (material.map === sheet && screen.reelFrame === f)) continue
        screen.reelFrame = f
        sheet.offset.set(((f % cols) * width + .5) / sheet.image.width,
          1 - ((Math.floor(f / cols) + 1) * height - .5) / sheet.image.height)
        if (material.map !== sheet) {
          material.map = sheet
          material.color.set(0xffffff)
          material.needsUpdate = true
        }
        changed = true
      }
    }
    for (const group of groups) {
      if ((group.live || group.loading) && now - group.seenAt > (compact ? 1600 : 3500)) {
        restore(group)
        changed = true
      }
    }
    return changed
  }
}
