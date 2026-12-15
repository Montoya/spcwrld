// These transfers are originals from the Internet Archive. Supply a folder
// containing the three original files, or the short aliases listed below.
// FFMPEG=/path/to/ffmpeg node scripts/broadcast.mjs /folder [clips|photos|signs]
import {execFileSync} from 'node:child_process'
import {existsSync} from 'node:fs'
import {join} from 'node:path'
import reels from '../src/reels.json' with {type:'json'}

const [, ,dir='/tmp',only]=process.argv
const tool=process.env.FFMPEG||'ffmpeg'
const run=(...args)=>execFileSync(tool,['-v','error','-y','-nostdin',...args.map(String)])
function file(name,alias){
 const path=join(dir,name)
 return existsSync(path)?path:join(dir,'sw-xfer-'+alias)
}
const stadium=file(reels.macross.filename,'stadium96.mkv')
const nico=file('NINTENDO64_96-sm9026786.mp4','nico96.mp4')
const capcom=file('Capcom Friendly Club CFC Style - Volume 3 カプコンフレンドリークラブ.mp4','cfc3.mp4')
const movie=['-pix_fmt','yuv420p','-c:v','libx264','-preset','medium','-crf',21,'-movflags','+faststart']
const audio=['-c:a','aac','-b:a','80k']
const reference=(input,start,end,name,width=480)=>{
 run('-ss',start,'-i',input,'-t',(end-start).toFixed(3),'-vf','scale='+width+':'+width*.75+':flags=lanczos,setsar=1',...movie,...audio,'public/references/'+name+'.mp4')
}
const photo=(input,at,name,filter='null')=>{
 run('-ss',at,'-i',input,'-vf',filter,'-frames:v',1,'-q:v',2,'public/references/'+name+'.jpg')
}
if(!only||only==='clips'){
 for(const [key,r] of Object.entries(reels)){
   if(r.input!=='stadium96')continue
   const [a,b]=r.excerpt
   const [x,y,w,h]=r.matte
   const [first,count]=r.runs[0]
   const clip='public/demos/'+key+'.mp4'
   // Leave the composition intact, only trim the edge of the transfer.
   // Macross retains the letterbox within the 4:3 broadcast.
   run('-ss',a,'-i',stadium,'-t',(b-a).toFixed(3),'-an','-vf',
     'crop='+[w,h,x,y].join(':')+',scale=480:360:flags=lanczos,setsar=1',...movie,clip)
   run('-ss',(first-a).toFixed(3),'-i',clip,'-vf',
     'fps='+r.fps+',trim=end_frame='+count+',scale=224:168:flags=lanczos,tile=8x'+Math.ceil(count/8),
     '-frames:v',1,'-q:v',3,'public/reels/'+key+'.jpg')
   console.log(key,a,b,count)
 }
 // Keep the original sales cards, presenters and sound in the archive only.
 reference(stadium,108.52,125.52,'stadium-floor')
 for(const [id,start,end,card] of [['zero2',442.08,452.8,450.3],['pin',456.12,466.55,464.2],['maui',466.95,476.9,475.1]]){
   reference(capcom,start,end,'cfc-'+id,352)
   photo(capcom,card,'cfc-'+id,'scale=384:288,setsar=1')
 }
}
if(!only||only==='photos'){
 for(const at of [48,76.2,119,147.4,164.8,259,276.4,277.2,280.5,298.45,302.1,322.94,343.6,364.2,369.6,385.38,387.7,409.7,426.2,444.9,533,705.5,764.2,768.5,1239]){
   photo(stadium,at,'stadium-'+at)
 }
 for(const at of [160,176.5,180.6,195.3,201.03,203.45,205.38,207.5])
   photo(nico,at,'nico-'+at)
}
