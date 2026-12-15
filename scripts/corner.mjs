// Detail plates for the corner comparison. Coordinates are on the
// long-edge-scaled scans in scripts/pages.mjs. Use the original PDFs.
// FFMPEG=/path/to/ffmpeg node scripts/corner.mjs /path/to/PDFs /path/to/preview.mp4
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { guideProof } from './guide-proof.mjs'
import { cornerPreviews, fileFor } from '../src/displays.js'

const [, , dir, transfer] = process.argv
if (!dir || !transfer) throw new Error('Supply a folder of source PDFs and the original Nintendo tape')
const refs = 'public/references/'
for (const [key, page, scale, x, y, w, h, name] of [
  ['swguide', 8, 8700, 5208, 3674, 1328, 812, 'corner'],
  ['fam11', 7, 7500, 3014, 4984, 1110, 690, 'corner'],
  ['swguide', 8, 5100, 3034, 2072, 1610, 526, 'rows'],
  ['fam11', 7, 4750, 1896, 3104, 1740, 524, 'rows'],
  ['swguide', 16, 5100, 2672, 210, 746, 718, 'trouble'],
  ['mex97', 28, 1740, 34, 190, 1385, 575, 'trouble'],
]) {
  const out = refs + key + '-' + name
  if (key === 'swguide' && guideProof(dir, page, scale, [x, y, w, h], out)) continue
  execFileSync('pdftoppm', [
    '-singlefile', '-f', page, '-l', page, '-scale-to', scale,
    '-x', x, '-y', y, '-W', w, '-H', h, '-jpeg', '-jpegopt', 'quality=92',
    join(dir, key + '.pdf'), out,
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
