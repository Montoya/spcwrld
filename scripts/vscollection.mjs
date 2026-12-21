// FFMPEG=/path/to/ffmpeg node scripts/vscollection.mjs [vs-review.mp4]
import {execFileSync} from 'node:child_process'
import {filmCuts} from '../src/displays.js'
import reels from '../src/reels.json' with {type:'json'}
const reel=reels.vscollection
const source=process.argv[2]||reel.filename
const run=(...args)=>execFileSync(process.env.FFMPEG||'ffmpeg',['-v','error','-nostdin','-y',...args])
const cuts=filmCuts(reel)
const [x,y,w,h]=reel.matte
const inputs=cuts.flatMap(([a,b])=>['-ss',String(a),'-t',String(b-a),'-i',source])
// Keep the game's own audio. Short fades prevent clicks at the four joins.
// Match each scene near -22 LUFS before joining. The snowball fight is
// considerably louder than the race in the source recording.
const gainDb=[4,4.5,1.5,-3]
const filters=cuts.map(([a,b],i)=>
  '['+i+':v]crop='+[w,h,x,y].join(':')+',scale=480:360:flags=lanczos,setsar=1,setpts=PTS-STARTPTS[v'+i+'];'+
  '['+i+':a]asetpts=PTS-STARTPTS,volume='+gainDb[i]+'dB,afade=t=in:d=0.04,afade=t=out:st='+(b-a-.04)+':d=0.04[a'+i+'];'
).join('')+cuts.map((_,i)=>'[v'+i+'][a'+i+']').join('')+'concat=n='+cuts.length+':v=1:a=1[v][a]'
const clip='public/demos/vscollection.mp4'
run(...inputs,'-filter_complex',filters,'-map','[v]','-map','[a]','-map_metadata','-1',
  '-c:v','libx264','-crf','19','-g','50','-pix_fmt','yuv420p','-movflags','+faststart',
  '-c:a','aac','-ac','1','-b:a','80k',clip)
// Sample the finished edit so distant screens play all four games in order.
const count=reel.runs.reduce((sum,[,n])=>sum+n,0)
run('-i',clip,'-vf','fps='+reel.fps+',scale=224:168:flags=lanczos,tile=8x'+Math.ceil(count/8),
  '-frames:v','1','-q:v','3','public/reels/vscollection.jpg')
