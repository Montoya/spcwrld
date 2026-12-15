// Measure the delivered files offline. Browser playback uses fixed trims,
// preserving dynamics, speech, music and effects within each recording.
// FFMPEG=/path/to/ffmpeg node scripts/levels.mjs [--check]
import {spawnSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import reels from '../src/reels.json' with {type:'json'}

const table=new URL('../src/crt-levels.json',import.meta.url)
const measure=path=>{
 // A mono phone encode plays through both speakers. Measure that presentation.
 const {error,status,stderr}=spawnSync(process.env.FFMPEG||'ffmpeg',[
   '-hide_banner','-nostdin','-nostats','-i',path,'-vn',
   '-af','ebur128=dualmono=true:peak=true','-f','null','-'
 ],{encoding:'utf8'})
 if(error)throw error
 const summary=stderr.split('Summary:').pop()
 const loudness=Number(summary.match(/I:\s*(-?[.\d]+) LUFS/)?.[1])
 const peak=Number(summary.match(/Peak:\s*(-?[.\d]+) dBFS/)?.[1])
 if(status||!Number.isFinite(peak)||!Number.isFinite(loudness)||loudness< -50){
   throw Error('Missing or silent audio in '+path+'\n'+summary)
 }
 // Guard the output headroom without compressing or rewriting the source.
 if(peak+Math.min(0,-22-loudness)>-2)throw Error('Review true peak for '+path)
 return loudness
}
const lines=[]
for(const [key,reel] of Object.entries(reels)){
 if(reel.silent)continue
 const levels=['','mobile/'].map(dir=>measure('public/demos/'+dir+key+'.mp4'))
 lines.push('  '+JSON.stringify(key)+': '+JSON.stringify(levels))
}
const output='{\n'+lines.join(',\n')+'\n}\n'
if(process.argv.includes('--check')){
 if(readFileSync(table,'utf8')!==output)throw Error('CRT audio levels changed. Run node scripts/levels.mjs')
}else writeFileSync(table,output)
console.log(lines.length,'CRT soundtracks measured on desktop and mobile')
