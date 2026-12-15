// These transfers are originals from the Internet Archive. Supply a folder
// containing the four original files, or the short aliases listed below.
// FFMPEG=/path/to/ffmpeg node scripts/broadcast.mjs /folder [clips|photos|signs|tournament|drive|sound]
import {execFileSync} from 'node:child_process'
import {existsSync,renameSync} from 'node:fs'
import {join} from 'node:path'
import {sampleClip} from './samples.mjs'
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
const catalogue=file('ゲームカタログ２　1996年12月11日-cpTLXvHT8rE.mp4','catalogue96.mp4')
const capcom=file('Capcom Friendly Club CFC Style - Volume 3 カプコンフレンドリークラブ.mp4','cfc3.mp4')
const movie=['-pix_fmt','yuv420p','-c:v','libx264','-preset','medium','-crf',21,'-movflags','+faststart']
const audio=['-c:a','aac','-b:a','80k']
// Keep every voice in the original mix. Taper both sides of each edit,
// including joins inside a loop, without shifting the source timecodes.
const fade=seconds=>'afade=t=in:d=0.045,afade=t=out:st='+(seconds-.085).toFixed(3)+':d=0.08'
if(only==='sound'){
 // Copy the existing picture for a continuous clip. An edit list in a
 // multi-shot export can expose trimmed frames during stream copy, so cut
 // those pictures from the same source times as their sound.
 const selected=process.argv.slice(4)
 for(const [key,r] of Object.entries(reels)){
   if(selected.length&&!selected.includes(key))continue
   if(!r.source||(!r.narrated&&!r.silent))continue
   const input=r.silent?null:r.source==='stadium'?stadium:r.source==='tv'?
     (existsSync(catalogue)?catalogue:join(dir,'show96.mp4')):file(r.filename,r.input+'.mp4')
   const inputs=[],filters=[],pads=[],shots=[]
   if(r.narrated){
     for(const [a,b] of [r.excerpt,...(r.additional||[])]){
       const n=pads.length+1
       inputs.push('-ss',a,'-t',(b-a).toFixed(3),'-i',input)
       filters.push('['+n+':a:0]asetpts=PTS-STARTPTS,'+fade(b-a)+'[cut'+n+']')
       pads.push('[cut'+n+']')
       if(r.additional){
         filters.push('['+n+':v:0]setpts=PTS-STARTPTS[shot'+n+']')
         shots.push('[shot'+n+']')
       }
     }
     filters.push(pads.join('')+'concat=n='+pads.length+':v=0:a=1[mix]')
   }
   for(const mobile of [false,true]){
     const path='public/demos/'+(mobile?'mobile/':'')+key+'.mp4'
     const next=path+'.mix.mp4'
     const graph=filters.slice()
     if(shots.length){
       const width=mobile?352:r.source==='tv'?480:640
       graph.push(shots.join('')+'concat=n='+shots.length+':v=1:a=0,scale='+width+':-2:flags=lanczos,setsar=1[picture]')
     }
     const picture=shots.length?['-map','[picture]',...movie]:['-map','0:v:0','-c:v','copy']
     // The Mother 3 transfer has a blank AAC track. Zelda has no track.
     const mix=r.narrated?['-filter_complex',graph.join(';'),'-map','[mix]',
       '-c:a','aac','-ac',mobile?1:2,'-b:a',mobile?'64k':'96k']:['-an']
     run('-i',path,...inputs,...picture,...mix,
       '-map_metadata','-1','-movflags','+faststart',next)
     renameSync(next,path)
   }
   console.log(key,pads.length,'audio cuts')
 }
}
const reference=(input,start,end,name,width=480)=>{
 run('-ss',start,'-i',input,'-t',(end-start).toFixed(3),'-vf','scale='+width+':'+width*.75+':flags=lanczos,setsar=1',...movie,...audio,'public/references/'+name+'.mp4')
}
const photo=(input,at,name,filter='null')=>{
 run('-ss',at,'-i',input,'-vf',filter,'-frames:v',1,'-q:v',2,'public/references/'+name+'.jpg')
}
if(!only||only==='clips'||only==='drive'){
 // Keep the presenter’s introduction and the caption identifying the disk
 // port. These two recordings document different uses of the same screen.
 reference(stadium,436.7,447.5,'stadium-cube',512)
 reference(nico,160.45,172.85,'nico-drive',512)
}
if(!only||only==='clips'||only==='tournament'){
 // Start at the cut to the truss and end before the television set.
 reference(stadium,75.55,86.92,'stadium-tournament',512)
 photo(stadium,84.6,'stadium-84.6')
}
if(!only||only==='clips'){
 for(const [key,r] of Object.entries(reels)){
   if(r.input!=='stadium96')continue
   const [a,b]=r.excerpt
   const [x,y,w,h]=r.matte
   const clip='public/demos/'+key+'.mp4'
   // Leave the composition intact, only trim the edge of the transfer.
   // Macross retains the letterbox within the 4:3 broadcast.
   run('-ss',a,'-i',stadium,'-t',(b-a).toFixed(3),'-af',fade(b-a),...audio,'-vf',
     'crop='+[w,h,x,y].join(':')+',scale=480:360:flags=lanczos,setsar=1',...movie,clip)
   console.log(key,a,b,sampleClip(key))
 }
 // Keep the original sales cards, presenters and sound in the archive only.
 reference(stadium,108.52,125.52,'stadium-floor')
 for(const [id,start,end,card] of [['zero2',442.08,452.8,450.3],['pin',456.12,466.55,464.2],['maui',466.95,476.9,475.1]]){
   reference(capcom,start,end,'cfc-'+id,352)
   photo(capcom,card,'cfc-'+id,'scale=384:288,setsar=1')
 }
}
if(!only||only==='photos'){
 const tv=existsSync(catalogue)?catalogue:join(dir,'show96.mp4')
 if(existsSync(tv))for(const at of [119.1,121.2,390.7])photo(tv,at,'day-'+at)
 for(const at of [48,76.2,119,147.4,164.8,259,276.4,277.2,280.5,298.45,302.1,322.94,343.6,346.06,349.93,364.2,369.6,385.38,387.7,389.1,409.7,426.2,444.9,533,608.56,705.5,764.2,768.5,1239]){
   photo(stadium,at,'stadium-'+at)
 }
 for(const at of [160,160.393,166.426,176.5,180.6,195.3,201.03,201.3,203.45,205.38,207.5])
   photo(nico,at,'nico-'+at)
}
if(!only||only==='signs'){
 // Source corners in the unscaled transfers, TL, TR, BL, BR. Straighten
 // the photographed faces of light boxes without retyping their lettering.
 function sign(input,at,name,points,width,height,adjust='null'){
   const corners=points.map(([x,y],i)=>'x'+i+'='+x+':y'+i+'='+y).join(':')
   const lens='perspective='+corners+':sense=source:interpolation=cubic'
   const size='scale='+width+':'+height+':flags=lanczos,setsar=1'
   run('-ss',at,'-i',input,'-vf',[lens,size,adjust].join(','),'-frames:v',1,
       '-q:v',2,'public/signs/'+name+'.jpg')
 }
 sign(nico,203.45,'macross',[[86,86],[419,65],[80,260],[430,248]],620,338,
      'eq=contrast=1.12:brightness=0.046:saturation=0.9')
 sign(nico,207.5,'video-system',[[22,68],[495,78],[22,183],[495,193]],752,180,
      'eq=contrast=1.22:brightness=0.08')
 sign(stadium,276.4,'tomy',[[109,114],[542,153],[109,269],[542,298]],660,232,
      'eq=contrast=1.20:brightness=0.05')
 sign(stadium,302.1,'bottom-up',[[90,237],[476,69],[68,288],[502,98]],812,118,
      'hue=s=0,eq=contrast=1.28:brightness=0.025')
 sign(stadium,364.2,'kemco-front',[[108,133],[554,75],[108,251],[555,198]],788,214,
      'eq=contrast=1.24:brightness=.074')
 sign(stadium,343.6,'hudson-front',[[28,184],[491,13],[28,294],[540,126]],984,222,
      'eq=contrast=1.18')
 sign(nico,180.6,'seta-front',[[199,56],[367,80],[200,136],[366,150]],408,188,
      'eq=contrast=1.20:saturation=1.16')
 sign(stadium,385.38,'jss-front',[[172,206],[481,63],[166,254],[489,124]],784,126,
      'eq=contrast=1.21:brightness=0.052')
}
