// Extract the scan leaves used as evidence. Pass a folder of source PDFs
// named by archive.js / evidence.js reference key. Uses Poppler's pdftoppm.
// French sheets and original photographic details are stored separately.
import {existsSync} from 'node:fs'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
const inputs=process.argv[2]
if(!inputs)throw new Error('Usage: node scripts/pages.mjs /path/to/periodicals')
const list={
 chalvo:[2,6],cc61:[13,48],cc63:[12,31],next26:[12,20,21,22],
 swguide:[1,2,4,5,6,8,9,10,12,13,14,15,16,17,18,19,20,21,22,24],
 fam10:[2],fam11:[2,3,6,7,16,20,26,27,28,34,37,38,42,43,44,46,47,48,49,50,82,86,88,93,94,108,116],fam14:[81,82,83,106,111],
 sw96:[2,3,9],edge:[6,7],fam12:[3,4,5,10,11,14,15,16,81,92,97],fam13:[3,5,58,60,108,109,110,111,126,127],
 fg:[26,28],mex97:[12,13,14,15,18,19,21,22,23,24,26,28,29,30,31,32,33,34,35,36,37],
 nms53:[44,45,46,51,54,56,57,58],vg01:[29,30,31,33],vg02:[7,8,9,13,14]
}
for (const [key,pages] of Object.entries(list)){
 for (const leaf of pages){
  const src=join(inputs,key+'.pdf')
  const out='public/references/'+(key==='sw96'?'egm':key)+'-'+leaf
  if(!existsSync(src)||(!process.argv.includes('--refresh')&&existsSync(out+'.jpg')))continue
  execFileSync('pdftoppm',['-singlefile','-scale-to',key==='swguide'||key==='cc63'?'1880':'1430','-jpeg','-jpegopt','quality=84','-f',String(leaf),'-l',String(leaf),src,out])
  console.log(out)
 }
}
