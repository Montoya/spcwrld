// The guide's original 300 dpi scans are image022.tif ... image045.tif
// inside the _images.zip at archive.org/details/nintendo-64-96-images.
// Extract these files beside swguide.pdf. Only small JPEG details ship.
// Keep the PDF path available when working with the smaller public copy.
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'

export function guideProof(dir, page, longEdge, rect, output, factor = 1, rotation = 0) {
  const file = join(dir, 'image' + String(21 + page).padStart(3, '0') + '.tif')
  if (!existsSync(file)) return false
  const [x, y, w, h] = rect
  const scale = 5100 / longEdge
  const crop = [w, h, x, y].map(n => Math.round(n * scale))
  const filters = rotation === 90 ? ['transpose=clock'] : []
  filters.push('crop=' + crop.join(':'))
  // Sample smaller than the source whenever possible to suppress print dots.
  const k = Math.min(scale, factor, factor > 1 ? 1344 / w : scale)
  const size = [w, h].map(n => Math.round(n * k))
  filters.push('scale=' + size.join(':') + ':flags=area', 'setsar=1')
  execFileSync(process.env.FFMPEG || 'ffmpeg', [
    '-v', 'error', '-nostdin', '-y', '-i', file, '-vf', filters.join(','),
    '-frames:v', '1', '-q:v', '3', output + '.jpg',
  ])
  return true
}
