// Source photographs taken at an angle. Use the original magazine PDF
// named in photographs.json, e.g. node scripts/photographs.mjs /tmp.
// The smaller searchable PDF loses details in the lettering and monitors.
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { existsSync } from 'node:fs'
import photos from './photographs.json' with { type: 'json' }

const dir = process.argv[2]
if (!dir) throw new Error('Supply a directory of original PDFs')

for (const [key, photo] of Object.entries(photos)) {
  const [pub, page] = key.split('-')
  const original = join(dir, new URL(photo.url).pathname.split('/').pop())
  const file = existsSync(original) ? original : join(dir, pub + '-source.pdf')
  const [x, y, w, h] = photo.crop
  const input = execFileSync('pdftoppm', [
    '-f', page, '-l', page, '-singlefile', '-scale-to', photo.scale, '-x', x, '-y', y,
    '-W', w, '-H', h, '-png', file,
  ].map(String), { maxBuffer: 16000000 })
  function exportDetail(path, filter) {
    execFileSync(process.env.FFMPEG || 'ffmpeg', [
      '-v', 'error', '-y', '-i', 'pipe:0', '-vf', filter, '-frames:v', '1', '-q:v', '2',
      'public/' + path + '.jpg',
    ], { input })
  }
  exportDetail('references/' + photo.detail, 'null')
  for (const group of ['screens', 'signs']) {
    for (const [name, [width, height, ...points]] of Object.entries(photo[group])) {
      // Source corners are TL, TR, BL, BR. Restrict both TV crops to the
      // visible picture, excluding the monitor edge and heads in the foreground.
      const coords = points.map(([a, b], i) => 'x' + i + '=' + a + ':y' + i + '=' + b).join(':')
      const lens = 'perspective=' + coords + ':sense=source:interpolation=cubic'
      const path = group + '/' + (group === 'screens' ? key + '-' : '') + name
      exportDetail(path, lens + ',scale=' + width + ':' + height + ':flags=lanczos,setsar=1')
    }
  }
}
