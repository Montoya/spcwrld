// Screen extracts in reading order, using only contemporary documents.
// Multiple stations using the same collection start at different frames.
// A single verified image remains stationary until more evidence is found.
const strip=(name,n)=>Array.from({length:n},(_,i)=>name+(i+1))
export const printSets=[
 strip('mex97-26-wrestling',2),
 ['17-ika',...strip('fam13-126-ika',3)],
 ['17-shogi','mex97-26-shogi1','fam11-43-shogi1'],
 ['17-wild',...strip('fam11-43-wild',3),...strip('mex97-24-wild',5),'sw96-3-wild1'],
 ['17-konb',...strip('fam11-16-pro',4),'mex97-22-pro2','mex97-23-pro1'],
 ['17-tom',...strip('plus-44-tom',3),'vg02-14-tom1','sw96-9-tom1','fam11-49-tom1'],
 ['17-tomgb',...strip('fam13-111-tomgb',6)],
 ['16-jleague',...strip('plus-42-jleague',5)],
 ['swguide-16-eltale1','mex97-23-eltale1'],
 ['16-mrc','plus-43-mrc2','plus-43-mrc3','plus-43-mrc4','mex97-23-mrc1','mex97-23-mrc2'],
 ['18-mission',...strip('fam11-50-mission',3),...strip('nms53-56-mission',4),...strip('mex97-29-mission',3)],
 ['18-fish',...strip('fam13-126-fish',4)],
 ['swguide-18-chalvo1','chalvo-2-chalvo1','chalvo-2-chalvo2','chalvo-6-chalvo1'],
 ['swguide-18-dokyu1','fam13-60-dokyu1','fam13-60-dokyu2'],
 ['18-knight','fam13-60-knight2','mex97-33-knight1'],
 // Opposite offsets put the photographed Human monitors together.
 ['egm-116-human','vg01-31-human1','mex97-30-human1','vg01-31-human2'],
 ['17-jal',...strip('mex97-36-jal',2),...strip('fam14-81-jal',4)],
 ['17-koei','fam12-15-koei1',...strip('fam13-127-koei',3)],
 ['16-street','mex97-32-street1'],
 ['16-sfc2','mex97-32-mallard1'],
 ['17-hex','joy-31-hex1',...strip('fam11-47-hex',4),...strip('mex97-28-hex',3),...strip('mex97-29-hex',2),'sw96-3-hex1'],
 ['17-sam',...strip('fam12-97-slot',4)],
 ['17-compile',...strip('mex97-36-puyo',2),...strip('fam12-92-puyo',8)],
 ['16-dora',...strip('fam11-46-dora',4),...strip('vg02-13-dora',3),'nms53-58-dora1','mex97-30-dora1',...strip('fam13-127-dora',2)],
 ['17-cham','mex97-29-cham1',...strip('nms53-54-cham',4),...strip('fam11-48-cham',2)],
 ['17-coco',...strip('fam11-94-coco',7)],
 ['16-ima-mah',...strip('fam11-49-athena',2)],
 ['17-jwing',...strip('fam14-82-jwing',3)],
 ['18-conan',...strip('fam14-83-conan',7)],
 ['17-cav',...strip('mex97-29-cav',2)],
 ['19-shoot',...strip('nms53-57-shoot',2),'vg02-14-shoot1',...strip('mex97-29-shoot',2)],
 ['swguide-17-snoopy1',...strip('fam13-109-snoopy',4)],
 ['swguide-18-shin1',...strip('fam13-110-shin',4)],
 ['13-quest','swguide-16-quest1',...strip('mex97-31-quest',3),...strip('fam12-4-quest',4),...strip('fam12-5-quest',3)],
 ['13-pin',...strip('fam11-88-pin',5),'swguide-16-pin1','mex97-32-pin1'],
 ['13-bass','swguide-20-bass3','swguide-20-bass2','swguide-18-bass1','mex97-31-bass1','swguide-20-bass1','mex97-30-bass1','fam12-15-bass1'],
 ['13-dkk','swguide-18-dkk1',...strip('mex97-30-dkk',2),...strip('fam12-81-dkk',6)],
 ['13-mini','16-mini2','mex97-33-mini2','mex97-33-mini3','mex97-33-mini4',...strip('fam13-3-mini',4),'fam11-3-mini1',...strip('fam11-82-mini',3)],
 ['13-bida','swguide-18-bida1','fam13-5-bida1','fam13-5-bida2','fam13-5-bida3','mex97-31-bida1'],
 ['13-train',...strip('fam11-86-train',5)],
 ['13-kirby','swguide-18-kirby1',...strip('mex97-35-kirby',4),'fam12-15-kirby1','swguide-19-kirby2'],
 ['13-dk','swguide-15-dk1',...strip('fam11-93-dk',5),'mex97-36-dk1'],
 ['13-bgb','swguide-18-bgb1','mex97-37-bgb1',...strip('fam13-108-bgb',5)],
 ['13-gege','fam12-3-gege1','swguide-18-gege1','fam12-3-gege2','mex97-37-gege1']
]
const sets=new Map()
for(const set of printSets)for(const id of set)sets.set(id,set)
export const sequenceFor=id=>sets.get(id)??[id]
export const printFrame=(id,ms)=>{
 const sequence=sequenceFor(id)
 return sequence[(sequence.indexOf(id)+Math.floor(ms/2700))%sequence.length]
}

// Number of cabinets on the two islands and the wall is taken from the
// plan. The guide lists the titles, but not their distribution among seats.
export const olderBanks=[
 ['13-quest','13-pin','13-bass','13-dkk','13-mini','13-bomb','13-bida','13-train','fam11-88-pin1','fam12-4-quest1'],
 ['fam12-81-dkk1','fam13-3-mini1','tv-bomb-2','fam13-5-bida1','fam11-86-train1','mex97-31-bass1','mex97-31-quest2','swguide-16-pin1','tv-bomb-11','fam12-81-dkk2'],
 ['mex97-30-bass1','swguide-16-quest1','tv-bomb-20','mex97-33-mini2','mex97-32-pin1','fam12-81-dkk3','swguide-18-bida1','fam11-86-train4','fam13-5-bida2','tv-bomb-29'],
 ['mex97-33-mini4','mex97-31-quest1','mex97-30-dkk2','fam12-15-bass1','tv-bomb-38','fam13-5-bida3','fam12-5-quest3','fam12-81-dkk4','fam11-86-train2','tv-bomb-47']
]
export const portablePairs=[
 ['13-kirby','mex97-35-kirby1'],['mex97-35-kirby2','swguide-18-kirby1'],
 ['mex97-35-kirby3','mex97-35-kirby4'],['fam12-15-kirby1','swguide-19-kirby2'],
 ['13-dk','swguide-15-dk1'],['mex97-36-dk1','fam11-93-dk3'],
 ['13-gallery','tv-gallery-0'],
 ...Array.from({length:7},(_,n)=>['tv-gallery-'+(n*10+5),'tv-gallery-'+(n*10+10)]),
 ['13-bgb','swguide-18-bgb1'],['fam13-108-bgb1','fam13-108-bgb2'],
 ['fam13-108-bgb3','fam13-108-bgb4'],['fam13-108-bgb5','mex97-37-bgb1'],
 ['13-gege','fam12-3-gege1'],['swguide-18-gege1','fam12-3-gege2']
]
