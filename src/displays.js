import {reconstructed} from './reconstructions.js'
import reels from './reels.json' with {type:'json'}
import {sequenceFor,olderBanks,portablePairs} from './paper.js'
// Each entry identifies one documentary still. Numbers are VHS timecodes in
// seconds. The guidebook uses scan leaf and crop name. EGM uses print page.
export const stations={
 kart:[49,52,55,58,61,64,67,70,73,76,79,82,88,91,94,97,100,103,107,110],
 star:[133,140,148,155,162,171,177,186,195,208],
 blast:[256,259,263,267,271,276,282,287,291,295],
 soccer:[312,315,319,323,329,334,338,344,350,354],
 wonder:[369,371,373,375,377,379,381,383,385,387],
 golf:[394,396,398,399,401,402,404,406,408,410],
 baseball:[413,415,417,419,421,423,425,427,429,431],
 reel:[465,560,562,519,524,491,565,514,529,535,539,545,550,499],
 sfc:olderBanks.flat(),gb:portablePairs.flat()
}
// The names used at the time of the exhibition.
export const reelTitles={
 465:'Shadows of the Empire',491:'GoldenEye 007',499:'Yoshi’s Island 64',519:'Trouble Makers',
 524:'Dual Heroes',562:'Zelda 64',565:'Nintendo promo',514:'Kirby’s Air Ride',529:'Rev Limit',
 535:'64 Ōzumō',539:'Turok',545:'Goemon 5',550:'Blade & Barrel',560:'Mother 3'
}
export const olderTitles={
 '13-quest':'Dragon Quest III','13-pin':'Pinocchio','13-bass':'Bass Fishing No. 1','13-dkk':'Super Donkey Kong 3',
 '13-mini':'Shining Scorpion','13-bomb':'Super Bomberman 5','13-bida':'Bomberman B-Daman','13-train':'Momotaro Dentetsu HAPPY',
 '13-kirby':'Kirby no Kirakira Kids','13-gallery':'Game Boy Gallery','13-dk':'Donkey Kong Land','13-bgb':'Bomberman GB 3','13-gege':'GeGeGe no Kitarō'
}
export function titleFor(id){
 if(String(id).startsWith('tv-'))return olderTitles['13-'+id.split('-')[1]]
 return olderTitles[sequenceFor(id)[0]]||reelTitles[id]
}
export const publisherDisplays={
 1:[['17-ika','n64','Ikazuchi no Gotoku'],['17-shogi','n64','Morita Shogi 64'],[530,'n64','Rev Limit'],['17-seta','n64','St Andrews'],['17-wild','n64','Wild Choppers']],
 2:[['17-konb','n64','Powerful Pro Yakyuu 4'],[358,'n64','Perfect Striker','soccer'],[450,'n64','Mahjong Master'],['17-goemon','video','Goemon 5']],
 3:[['17-tom','video','Macross'],['17-tomgb','gb','Midori no Makibaō'],['fam13-111-tomgb2','gb','Midori no Makibaō']],
 4:[['16-jleague','n64','J.League Dynamite Soccer 64'],[433,'n64','Pro Yakyuu King','baseball'],['16-mrc','video','Multi Racing Championship'],['swguide-16-eltale1','n64','Mahō Seiki Eltale']],
 5:[['18-mission','video','Mission: Impossible'],['18-fish','sfc','Fune Tarō']],
 6:[['fam14-106-spirits1','video','Super Robot Spirits'],['18-knight','sfc','Dragon Knight 4'],['swguide-18-dokyu1','sfc','Dōkyūsei 2']],
 7:[['vg01-31-human1','n64','Human Grand Prix']],
 8:[['17-jal','gb','Tetris Plus']],
 9:[...[539.35,539.75,540.5,541,541.5,542,542.5,543].map(id=>[id,'n64','Turok']),[540,'video','Turok','turok']],
 10:[['17-koei','video','Mahjong 64']],
 11:[['16-street','sfc','Street Fighter Zero 2'],['16-sfc2','sfc','Donald Duck in Maui Mallard'],['fam11-88-pin2','sfc','Pinocchio']],
 12:[[527,'n64','Dual Heroes'],['18-bomb2','sfc','Super Bomberman 5'],['swguide-18-soccer1','video','Soccer 64'],['mex97-26-wrestling1','video','Pro Wrestling Game']],
 13:[[536,'video','64 Ōzumō','sumo'],['swguide-19-sugoroku1','sfc','Sugoroku Ginga Senki'],['swguide-19-vscollection1','sfc','VS Collection']],
 14:[['17-hex','n64','Hexen']],
 15:[['17-sam','sfc','Jissen Pachi-Slot Twin']],
 16:['fam12-92-puyo2','fam12-92-puyo3','fam12-92-puyo4','fam12-92-puyo5','17-compile','fam12-92-puyo6','fam12-92-puyo1','fam12-92-puyo8']
   .map(id=>[id,'gb','Pocket Puyo Puyo Tsū']),
 17:[['16-dora','n64','Doraemon']],
 18:[['17-coco','gb','Pachio-kun Game Gallery'],['mex97-34-puzzle1','sfc','Pro Yakyū Nettō Puzzle Stadium']],
 19:[['18-conan','gb','Detective Conan'],['swguide-18-shin1','gb','Crayon Shin-chan'],['mex97-37-gege1','gb','GeGeGe no Kitarō']],
 20:[['17-cham','video','Chameleon Twist'],['17-cav','video','Cavalry Battle 3000'],
     ['swguide-18-chalvo1','gb','Chalvo 55'],['chalvo-2-chalvo2','gb','Chalvo 55']],
 21:[[389,'n64','Wonder Project J2','wonder'],['swguide-16-trouble1','video','Trouble Makers'],['fam12-4-quest2','sfc','Dragon Quest III']],
 22:[['16-ima-mah','video','Pro Mahjong Kiwame 64']],
 23:[['19-shoot','video','3D Shooting'],['nms53-57-shoot1','video','3D Shooting']],
 24:[['swguide-16-gunple1','sfc','Gunple'],['swguide-16-darklaw1','sfc','Dark Law'],
     ['16-mini2','sfc','Shining Scorpion'],['swguide-16-miland1','sfc','Milandra'],
     ['swguide-16-piki1','sfc','Pikiinya'],['swguide-16-minigb1','gb','Mini 4WD GB Let’s & Go!!']],
 25:[[549,'video','Blade & Barrel','blade'],[552,'video','Blade & Barrel'],['swguide-17-snoopy1','gb','Snoopy no Hajimete no Otsukai'],['fam13-109-snoopy2','gb','Snoopy no Hajimete no Otsukai']],
 26:[['17-jwing','gb','Mini 4 Boy']],
 27:[['16-nintama','sfc','Nintama Rantarō 3'],['swguide-16-chinese1','gb','Super Chinese Fighter GB']]
}
// Other tubes at the same stops, with distinct footage or phase offsets.
export const partnerScreens={
 '17-tom':'plus-44-tom1','17-tomgb':'fam13-111-tomgb1','fam13-111-tomgb2':'fam13-111-tomgb3',
 'swguide-18-chalvo1':'chalvo-2-chalvo1','chalvo-2-chalvo2':'chalvo-6-chalvo1',
 'swguide-17-snoopy1':'fam13-109-snoopy1','fam13-109-snoopy2':'fam13-109-snoopy3'
}
// The two maps agree on four positions. Programming is an interpretation.
// Keep the order of four consecutive excerpts on Nintendo's November tape.
export const cornerPreviews=[477,492,505.4,515]
export const hudsonUpper=['tv-bomb-56','fam11-86-train3','mex97-31-bida1','fam11-86-train5','tv-bomb-65']
export const twistWall=['mex97-29-cham1','17-cham','mex97-29-cham2']
export const fileFor=id=>(typeof id==='number'?'vhs-':/^\d+-/.test(id)?'guide-':'')+id+'.jpg'
export const pathFor=id=>(import.meta.env?.BASE_URL||'./')+'screens/'+fileFor(id)
// Keep the source viewer and credits on the unaltered print extracts.
export const cabinetPicture=id=>reconstructed.has(id)
 ? (import.meta.env?.BASE_URL||'./')+'reconstructions/'+fileFor(id)
 : pathFor(id)
export const stageStill=85,kemcoStill=553,humanStill='vg01-31-human2'
export const setaUpper=['fam13-126-ika1','mex97-26-shogi1',null,410,'mex97-24-wild2']
export const uprightBank=[
 ['star',177],['blast',291],['star',186],['blast',270],
 ['blast',295],['star',195],['star',208],['star',165]
]
export const nintendoRows=[
 ['star','star','star','star','star','star','golf','golf','golf','golf','golf','baseball','baseball','baseball','baseball'],
 ['blast','blast','blast','blast','blast','blast','blast','blast','soccer','soccer','soccer','soccer','soccer','soccer','soccer'],
 // The 10:41 pan shows a preview CRT amid Mario Kart stations.
 // Spacing and exact title order are estimated. Keep both ends playable.
 Array.from({length:15},(_,i)=>[1,6,11].includes(i)?'reel':'kart'),
 ['wonder','wonder','wonder','wonder','wonder','wonder','baseball','baseball','baseball','baseball','golf','golf','golf','golf'],
 Array(11).fill('reel')
]
const indexes={}
export const rowAssignments=nintendoRows.map(keys=>keys.map(key=>{
 const index=indexes[key]??0
 indexes[key]=index+1
 return [key,stations[key][index]]
}))
export const allStills=[...cornerPreviews,...hudsonUpper,...rowAssignments.flat().map(a=>a[1]),...uprightBank.map(a=>a[1]),...setaUpper.filter(Boolean),...Object.values(partnerScreens),twistWall[0],twistWall[2],...stations.sfc,...stations.gb,...Object.values(publisherDisplays).flat().map(a=>a[0]),stageStill,kemcoStill,humanStill]

// One primary frame per tube. Reels are grouped by title, including copies
// of a game in a Nintendo row and its publisher's booth.
const assignments = new Map()
for (const key of ['kart','star','blast','soccer','wonder','golf','baseball']){
 for(const id of stations[key])assignments.set(id,key)
}
for(const [key,ids] of Object.entries({
 stage:[stageStill], star:[165], blast:[270], soccer:[358], wonder:[389], baseball:[433], golf:['17-seta'], mahjong:[450],
 shadows:[465,cornerPreviews[0]], bond:[491,cornerPreviews[1]], yoshi:[499,cornerPreviews[2]], kirby:[514,cornerPreviews[3]], trouble:[519,'swguide-16-trouble1'], dual:[524],
 rev:[529], timetrial:[530], sumo:[535], turok:[539,...publisherDisplays[9].map(d=>d[0])],
 goemon:[545,'17-goemon'], blade:[550,kemcoStill], mother:[560], zelda:[562], promo:[565],
 bomb:['13-bomb','18-bomb2'], gallery:['13-gallery']
}))for(const id of ids)assignments.set(id,key)
// A later capture is tied to the documented print set. This keeps the
// original sources available and gives every copy a separate phase.
for(const [key,reel] of Object.entries(reels)){
 if(reel.primary)for(const id of reel.ids??sequenceFor(reel.primary))assignments.set(id,key)
}
export const reelFor=id=>assignments.get(id)??(String(id).startsWith('tv-')?id.split('-')[1]:undefined)
// The compilations cut directly from one title to another. Round forward
// so a source link never opens on the previous game.
export function recordingURL(reel, url=reel.url) {
 if (!url?.includes('archive.org/')) return url
 const start=reel.input?.startsWith('vgl')?Math.ceil(reel.excerpt[0]):Math.floor(reel.excerpt[0])
 return url+'?start='+start
}
export const filmCuts=r=>[r.excerpt,...(r.additional||[])]
export const filmSeconds=r=>filmCuts(r).reduce((total,[begin,end])=>total+(end-begin),0)
