// FFMPEG=/path/to/ffmpeg node scripts/handheld.mjs /path/to/H99yoWY5XrU.mp4
// FFMPEG=/path/to/ffmpeg node scripts/handheld.mjs /path/to/tetris-plus.mp4 tetris
// The Game Boy Project cuts stop 0.2 s before the next cover change.
// Their galleries include a complete frame to identify the cartridge.
import {execFileSync} from 'node:child_process'
import reels from '../src/reels.json' with {type:'json'}

const run=(...args)=>execFileSync(process.env.FFMPEG||'ffmpeg',['-v','error','-y','-nostdin',...args.map(String)])
const input=process.argv[3]||'vgl'
if(!['vgl','tetris'].includes(input))throw Error('Expected vgl or tetris')
for(const [key,r] of Object.entries(reels)){
 if(r.input!==input || (process.argv[4] && key!==process.argv[4]))continue
 const file=process.argv[2]||r.filename
 const [a,b]=r.excerpt,[x,y,w,h]=r.matte,[[start,count]]=r.runs
 const clip='public/demos/'+key+'.mp4'
 // Preserve the 160:144 LCD aspect on a 4:3 television. For the native
 // lossless recording an integer scale keeps each Game Boy pixel sharp.
 const lcd=input==='tetris'?'scale=320:288:flags=neighbor,pad=384:288:32':'scale=360:324:flags=lanczos,pad=432:324:36'
 run('-ss',a,'-i',file,'-t',(b-a).toFixed(3),'-map_metadata','-1','-vf',
   'crop='+[w,h,x,y].join(':')+','+lcd+':0:color=0x10131a,setsar=1,fps=30',
   '-pix_fmt','yuv420p','-c:v','libx264','-crf','19','-g','60','-movflags','+faststart',
   '-af','afade=t=in:d=0.04,afade=t=out:st='+(b-a-.045).toFixed(3)+':d=0.04',
   '-c:a','aac','-ac','1',...(input==='tetris'?['-ar','44100']:[]),'-b:a','80k',clip)
 run('-ss',(start-a).toFixed(3),'-i',clip,'-vf',
   'fps='+r.fps+',trim=end_frame='+count+',scale=224:168:flags=lanczos,tile=8x'+Math.ceil(count/8),
   '-frames:v',1,'-q:v',3,'public/reels/'+key+'.jpg')
 if(input==='vgl')run('-ss',a+6,'-i',file,'-frames:v',1,'-q:v',2,'public/references/vgl-'+key+'.jpg')
 console.log(key,a,b,count)
}
