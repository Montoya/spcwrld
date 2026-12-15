// Crops from packaging and company stationery. Supply the scans with the
// filenames listed in marks.json. Coordinates are left, top, width, height.
// FFMPEG=/path/to/ffmpeg node scripts/marks.mjs /folder [publisher keys...]
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import marks from './marks.json' with {type:'json'}

const [, , dir = '/tmp', ...selection] = process.argv
for (const [name, { file, rect, filter }] of Object.entries(marks)) {
  if (selection.length && !selection.includes(name)) continue
  const [x, y, w, h] = rect
  const filters = ['crop=' + [w, h, x, y].join(':'), filter].filter(Boolean)
  execFileSync(process.env.FFMPEG || 'ffmpeg', [
    '-v', 'error', '-nostdin', '-y', '-i', join(dir, file), '-vf', filters.join(','),
    '-q:v', '2', '-frames:v', '1', 'public/signs/' + name + '.jpg',
  ])
  console.log(name)
}
