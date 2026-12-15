// Regenerate the smaller derivatives from the checked-in recordings and
// sampled sheets. No remapping of timecodes or substitution of another edit.
// FFMPEG=/path/to/ffmpeg node scripts/mobile-media.mjs [reel names...]
import {execFileSync} from 'node:child_process'
import {copyFileSync,mkdirSync,statSync} from 'node:fs'
import reels from '../src/reels.json' with {type:'json'}

const run=(...args)=>execFileSync(process.env.FFMPEG||'ffmpeg',['-hide_banner','-loglevel','error','-nostdin','-y',...args])
const selected=process.argv.slice(2)
for(const dir of ['demos','reels'])mkdirSync('public/'+dir+'/mobile',{recursive:true})
for(const [name,reel] of Object.entries(reels)){
 if(selected.length&&!selected.includes(name))continue
 const original='public/demos/'+name+'.mp4'
 const dest='public/demos/mobile/'+name+'.mp4'
 const sheet='public/reels/mobile/'+name+'.jpg'
 // Each 224 x 168 source cell becomes exactly 96 x 72. Keep the 8-column layout.
 run('-i','public/reels/'+name+'.jpg','-vf','scale=768:-1:flags=area','-q:v','5','-frames:v','1',sheet)
 const maximum=name==='zelda'?448:352
 const rate=name==='zelda'?'640k':'400k'
 // Preserve the source timing and avoid 60 Hz texture uploads on phones.
 const maxFPS=['bgb','dkk','jleague','manhole','maui','pin'].includes(name)?',fps=30':''
 run('-i',original,'-map','0:v:0','-map','0:a:0?','-map_metadata','-1',
   '-vf',"scale='min("+maximum+",iw)':-2:flags=lanczos,setsar=1"+maxFPS,'-pix_fmt','yuv420p',
   '-c:v','libx264','-preset','medium','-crf','23','-maxrate',rate,'-bufsize',rate,
   '-g','60','-movflags','+faststart','-c:a','aac','-ac','1','-b:a','64k',dest)
 if(!maxFPS&&statSync(original).size<=statSync(dest).size)copyFileSync(original,dest)
 console.log(name,statSync(dest).size,statSync(sheet).size,reel.silent?'silent':'audio')
}
// The same CC0 crowd recording, at a lower sample rate and bitrate. Keep
// the full duration and the original overlap for the seamless loop.
if(!selected.length||selected.includes('crowd')){
 run('-i','public/audio/trade-show.mp3','-map_metadata','-1','-ar','24000','-ac','1',
     '-c:a','libmp3lame','-b:a','48k','public/audio/trade-show-mobile.mp3')
}
