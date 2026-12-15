// Detail plates for the corner comparison. Coordinates are on the
// long-edge-scaled scans in scripts/pages.mjs. Use the original PDFs.
// FFMPEG=/path/to/ffmpeg node scripts/corner.mjs /path/to/PDFs /path/to/preview.mp4
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { cornerPreviews, fileFor } from '../src/displays.js'

const [, , dir, transfer] = process.argv
if (!dir || !transfer) throw new Error('Supply a folder of source PDFs and the original Nintendo tape')
const refs = 'public/references/'
for (const [key, page, scale, x, y, w, h] of [
  ['swguide', 8, 8700, 5208, 3674, 1328, 812],
  ['fam11', 7, 7500, 3014, 4984, 1110, 690],
]) {
  execFileSync('pdftoppm', [
    '-singlefile', '-f', page, '-l', page, '-scale-to', scale,
    '-x', x, '-y', y, '-W', w, '-H', h, '-jpeg', '-jpegopt', 'quality=92',
    join(dir, key + '.pdf'), refs + key + '-corner',
  ].map(String))
}
// Do not give any two tubes the same first frame.
// The last two frames are the fourth uprights flanking the DD demonstration.
for (const at of [...cornerPreviews, 165, 270]) {
  execFileSync(process.env.FFMPEG || 'ffmpeg', [
    '-v', 'error', '-y', '-nostdin', '-ss', String(at), '-i', transfer,
    '-vf', 'scale=448:336:flags=lanczos,setsar=1', '-frames:v', '1', '-q:v', '2',
    'public/screens/' + fileFor(at),
  ])
}
