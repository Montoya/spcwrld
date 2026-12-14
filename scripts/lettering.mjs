// Source asset: ZZT32's SpaceWorld96.svg, 15 June 2007, Wikimedia Commons.
// Nintendo of America photographs 7 and 9 show the three parts of the
// cover mark set separately. Keep the original outlines and gradients.
import {readFileSync,writeFileSync} from 'node:fs'

const original=readFileSync('public/signs/spaceworld96.svg','utf8')
const defs=original.match(/<defs[\s\S]*?<\/defs>/)[0]
function group(id){
 const start=original.indexOf('id="'+id+'"')
 if(start<0)throw new Error('Missing logo component '+id)
 const from=original.lastIndexOf('<g',start)
 return original.slice(from,original.indexOf('\n  </g>',start)+7)
}
const year=original.match(/<path[\s\S]*?id="path2164" \/>/)[0]+group('layer3')
const cut=(view,w,h,content)=>`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${view}" width="${w}" height="${h}">
<!-- ZZT32, SpaceWorld96.svg. Arranged by scripts/lettering.mjs -->
${content}
</svg>`
// The gutters keep the Japanese lettering isolated from the superscript 64.
const sheet=defs+group('g3150')+'<g transform="translate(0 14)">'+group('layer1')+'</g><g transform="translate(-170 100)">'+year+'</g>'
writeFileSync('public/signs/lettering.svg',cut('0 0 248 180',1488,1080,sheet))
writeFileSync('public/mark.svg',cut('218 -25 152 152',96,96,'<rect x="218" y="-25" width="152" height="152" rx="36" fill="#fff"/>\n'+year))

