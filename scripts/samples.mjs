// Rebuild the secondary-screen pictures for a continuous clip without
// shortening its original playback or audio, e.g. node scripts/samples.mjs snoopy.
import {execFileSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import reels from '../src/reels.json' with {type:'json'}

const run=(...args)=>execFileSync(process.env.FFMPEG||'ffmpeg',['-v','error','-y','-nostdin',...args.map(String)])

export function sampleClip(key) {
 const {runs,excerpt,fps,additional}=reels[key]
 if(additional)throw Error('Multi-shot edit needs source-time sampling: '+key)
 const first=runs[0][0]
 let count=0
 // Omit blank transitions in the sampled loop. Frame indices refer to
 // the original timeline, including the gap between consecutive runs.
 const ranges=runs.map(([start,n])=>{
   const i=Math.round((start-first)*fps)
   count+=n
   return 'between(n,'+i+','+(i+n-1)+')'
 })
 const filter='fps='+fps+",select='"+ranges.join('+')+"',scale=224:168:flags=lanczos,tile=8x"+Math.ceil(count/8)
 run('-ss',(first-excerpt[0]).toFixed(3),'-i','public/demos/'+key+'.mp4','-vf',filter,
   '-frames:v',1,'-q:v',3,'public/reels/'+key+'.jpg')
 return count
}
export function mobileSheet(key) {
 // Keep the 8-column layout. Each 224 x 168 cell becomes 96 x 72.
 const path='public/reels/mobile/'+key+'.jpg'
 run('-i','public/reels/'+key+'.jpg','-vf','scale=768:-1:flags=area','-q:v',5,'-frames:v',1,path)
 return path
}
if(import.meta.url===pathToFileURL(process.argv[1]).href) {
 for(const key of process.argv.slice(2))console.log(key,sampleClip(key),mobileSheet(key))
}
