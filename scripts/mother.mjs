// Run from the repository root after exporting both gallery originals.
import {execFileSync} from 'node:child_process'
import {sampleClip,mobileSheet} from './samples.mjs'

const ffmpeg = (...args) => execFileSync(process.env.FFMPEG || 'ffmpeg',
  ['-hide_banner','-loglevel','error','-y',...args], {stdio:'inherit'})

// Frame indices refer to the checked-in floor report. Keep the band and
// snake above the lower thirds. The four promo shots already fill the frame.
const cuts = [
  '[0:v]trim=start_frame=395:end_frame=419,crop=320:240:72:16,scale=640:480,setsar=1,setpts=2*(PTS-STARTPTS)[band]',
  '[0:v]trim=start_frame=419:end_frame=437,crop=352:264:76:14,scale=640:480,setsar=1,setpts=2*(PTS-STARTPTS)[snake]',
  // The first two promo shots have 19 frames each. Give the eight-frame
  // forest and eleven-frame machines longer holds per frame, without blending.
  '[1:v]trim=end_frame=19,setpts=3*(PTS-STARTPTS)[stage]',
  '[1:v]trim=start_frame=19:end_frame=38,setpts=3*(PTS-STARTPTS)[desert]',
  '[1:v]trim=start_frame=38:end_frame=46,setpts=5*(PTS-STARTPTS)[forest]',
  '[1:v]trim=start_frame=46,setpts=4*(PTS-STARTPTS)[machines]',
  '[band][snake][stage][desert][forest][machines]concat=n=6:v=1:a=0,fps=30[out]'
]
const encode = ['-an','-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart']
const movie = 'public/demos/mother.mp4'
ffmpeg('-i','public/references/floor-previews.mp4','-i','public/references/mother.mp4',
  '-filter_complex',cuts.join(';'),'-map','[out]',...encode,'-crf','16',movie)
ffmpeg('-i',movie,'-vf','scale=320:240',...encode,'-crf','20','public/demos/mobile/mother.mp4')
sampleClip('mother')
mobileSheet('mother')
