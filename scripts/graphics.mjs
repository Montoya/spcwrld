// Printed material for physical signs, and documentary details of the DD
// display. Coordinates on the rotated proof, measured from the top left.
// node scripts/graphics.mjs /folder/with/periodicals [individual keys...]
import {mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {guideProof} from './guide-proof.mjs'
import sources from './graphics.json' with {type:'json'}

const [, ,dir,...selection]=process.argv
if(!dir)throw new Error('Pass the directory containing the original PDFs')
mkdirSync('public/signs',{recursive:true})
for(const [key,[source,page,scale,rect,rotation]] of Object.entries(sources)){
  if(selection.length&&!selection.includes(key))continue
  const [u,v,r,s]=rect
  const [x,y,w,h]=rotation===90?[v,Math.ceil(scale*842.16/1224)-u-r,s,r]:rect
  // Full-page advertisements only appear on the narrow booth panels.
  const factor=key==='banpresto-ad'?1:key.endsWith('-card')?2:4
  const output='public/signs/'+key
  if(source==='swguide'&&guideProof(dir,page,scale,rect,output,factor,rotation)){
    console.log(key,source,page,'TIFF')
    continue
  }
  execFileSync('pdftoppm',['-singlefile','-f',String(page),'-l',String(page),
    '-scale-to',String(scale*factor),'-x',String(x*factor),'-y',String(y*factor),
    '-W',String(w*factor),'-H',String(h*factor),'-jpeg','-jpegopt',factor===4?'quality=96':'quality=87',join(dir,source+'.pdf'),output])
  if(rotation)execFileSync('sips',['-r',String(rotation),output+'.jpg'])
  console.log(key,source,page)
}
