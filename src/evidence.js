import {showingFor} from './showings.js'
import { signSource } from './sign-sources.js'
import { signFile } from './graphics.js'
import {comparisonsFor,watchURL} from './recordings.js'
import {guide,photoLink,sources,tvURL,films} from './archive.js'
import {reelFor,pathFor,filmCuts,filmSeconds,recordingURL} from './displays.js'
import {sequenceFor} from './paper.js'
import reels from './reels.json' with {type:'json'}

const archive='https://archive.org/details/'
const french='https://www.abandonware-magazines.org/affiche_mag.php?'
export const magazines={
 chalvo:['Chalvo 55 · box and manual','1997',archive+'chalvo-55'],
 cc61:['Compile Club · Japan','Dec 1996',archive+'compile-club-1996-12-vol-61-game-magazine-scan-jp'],
 cc63:['Compile Club · Japan','Feb 1997',archive+'compile-club-1997-02-vol-63-game-magazine-scan-jp'],
 next26:['Next Generation · US','Feb 1997',archive+'nextgen-issue-26'],
 swguide:['Official guide','Nov 1996',guide],
 edge:['Edge · UK','Jan 1997',archive+'edge-1997-01'],
 nms53:['Nintendo Magazine System · UK','Feb 1997',archive+'nintendo-magazine-system-53-february-1997-uk'],
 vg01:['Video Games · Germany','Jan 1997',archive+'Video_Games_1997-01_Magna_Media_DE'],
 vg02:['Video Games · Germany','Feb 1997',archive+'Video_Games_1997-02_Magna_Media_DE'],
 fg:['Fun Generation · Germany','Jan 1997',archive+'fun-generation-1997-01'],
 fam10:['Famimaga 64 · Japan','15 Nov 1996',archive+'famimaga-64-issue-10-november-15th-1996-600dpi-ozidual'],
 fam11:['Famimaga 64 · Japan','29 Nov 1996',archive+'famimaga-64-issue-11-november-29th-1996'],
 fam14:['Famimaga 64 · Japan','10–24 Jan 1997',archive+'famimaga-64-issue-14-january-10th-24th-1997'],
 fam12:['Famimaga 64 · Japan','13 Dec 1996',archive+'famimaga-64-issue-12-december-13th-1996-600dpi-ozidual'],
 fam13:['Famimaga 64 · Japan','27 Dec 1996',archive+'famimaga-64-issue-13-december-27th-1996'],
 mex97:['Club Nintendo · México','Feb 1997',archive+'club-nintendo-ano-06-no-02-mexico'],
 joy:['Joypad · France','Jan 1997',french+'mag=84&num=1826&album=oui'],
 plus:['Consoles+ · France','Jan 1997',french+'mag=51&num=6971&album=oui'],
 egm:['Electronic Gaming Monthly · US','Jan 1997',sources.egm[1]]
}
export function stamp(seconds){
 const s=Math.round(seconds*100)/100
 const h=Math.floor(s/3600),m=Math.floor(s/60)%60
 return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(Math.floor(s%60)).padStart(2,'0')+String(s).slice(String(Math.floor(s)).length)
}
export function pageRef(key,leaf,caption='',id){
 const [name,date,base]=magazines[key]
 const french=key==='joy'||key==='plus'
 const printed=((key==='fam13'&&leaf>=107)||key==='fam14'||(key==='fam11'&&leaf>=86))?leaf+2:leaf-({cc61:2,cc63:2,next26:2,mex97:2,vg01:1,vg02:1,nms53:42}[key]||0)
 const ref=key==='chalvo'?(leaf===2?'Back of box':'p. 5'):(key==='cc61'&&leaf===48)||(key==='fam11'&&leaf===116)?'Back cover':key==='swguide'||key==='egm'||(key.startsWith('fam')&&leaf<4)||(key==='fam11'&&leaf===82)?'scan '+leaf:key==='nms53'?'pull-out p. '+printed:'p. '+printed
 const num=String(leaf).padStart(3,'0')
 const downloads='https://download.abandonware.org/magazines/'
 const url=key==='plus'?downloads+'Consoles%20Plus/consoleplus_numero061/Consoles%20%2B%20061%20-%20Page%20'+num+'%20%28janvier%201997%29.jpg':
 key==='joy'?downloads+'Joypad/joypad_numero060/joypad%20060%201997%2001_Page_'+num+'.jpg':
 key==='egm'?base+'#page='+leaf:base+'/page/n'+(leaf-1)+'/mode/1up'
 return {id:id||key+(french?'':'-')+leaf,caption,name,date,ref,url}
}
// Print references can be opened directly from the 1996 format note.
// Moving footage links to its specific moment in the full recording.
export function showingEvidence(showing) {
 if(!showing)return []
 return showing.sources.map(ref=>{
   if(typeof ref==='string'){
     const [name,url]=sources[ref]
     return {name,url}
   }
   const [key,n]=ref
   if(key==='tv'||key==='stadium'||key==='nico'){
     const source=key==='tv'?tv(n):broadcast(key,n)
     return {name:source.name+' · '+source.ref,url:source.url}
   }
   const caption=key==='fam11'?
     'The advance catalogue marked hands-on demos in pink (プレイOK), videos in green (ビデオ出展) and undecided formats in blue (出展形態未定).':
     key==='swguide'?'The Japanese guide uses a green ビデオ出展 mark for video-only listings. An unmarked entry does not confirm hands-on play.':
     showing.note
   return pageRef(key,n,caption)
 })
}
function noa(id,caption){
 return {id:String(id),name:'Nintendo of America',date:'Nov 1996',ref:'Photograph',url:photoLink(id),caption}
}
function tv(sec,caption){
 const ref=stamp(sec)
 return {id:'day-'+sec.toFixed(1),name:'Game Catalogue II · Japan',date:'11 Dec 1996',ref,url:tvURL+'?start='+Math.floor(sec),caption}
}
function broadcast(source,sec,caption){
 const tvShow=source==='stadium'
 const [credit,url]=sources[tvShow?'stadium':'nico96']
 return {id:source+'-'+sec,name:tvShow?'64 Mario Stadium · Japan':credit,
   date:tvShow?'28 Nov 1996':'1996',ref:stamp(sec),url:url+'?start='+Math.floor(sec),caption}
}
const stadium=(sec,caption)=>broadcast('stadium',sec,caption)
const nico=(sec,caption)=>broadcast('nico',sec,caption)
const rows=noa(7,'Illuminated fins mark the rows of monitors. At the far end, the tournament screen faces the length of the aisle.')
const cabinets=tv(194,'Each baseball station has its own CRT, stand, printed play instructions and hardware under a clear cover.')
const hall=pageRef('joy',25,'Looking down the Nintendo 64 aisle toward the event stage. Notice the rail in front of the console stands.','joy-hall')
const stage=noa(9,'A four-player race on the big screen. Checkerboard flags flank the event name.')
const panels=pageRef('fam12',16,'The 22 November discussion seated six speakers below a projection screen. The group included five panelists and the moderator.')
const drive=pageRef('edge',6,'The giant controller above the 64DD. Separate upright demo kiosks flank the projection screen.','edge-drive')
const pod=tv(498.5,'Star Fox 64 at an upright demonstration unit. The console sits beneath a domed cover, with a controller tethered to the side.')
const rumble=tv(517,'A vibration accessory fitted to a three-handled pad. Another pack lies in front of the display stand.')
const plus=pageRef('plus',37,'The French report shows the colored fins above the Super Famicom row and the queues in the Nintendo 64 aisle.')
const sfc=pageRef('plus',37,'Stools, a continuous rail and two lamps under each colored panel in the Super Famicom area.','fr-sfc')
const gb=tv(753,'Look along the white strip above the upper monitors. Small Game Boy marks sit between pairs of screens.')
const preview=tv(628.2,'The placard above the monitor on the right reads “Video playing.” Visitors could watch footage between playable games.')
const hudson=noa('image1','Behind the blue SETA sign, white and black Bomberman heads flank the HUDSON lettering. Nintendo described them floating in the air. The reconstruction hangs them from the ceiling just in front of the truss. Their height and rigging are estimates.')
const plan=pageRef('swguide',8,'The publisher numbers, four zones and station rows come from this foldout. It gives no measurements or game assignments.')
const finView=pageRef('plus',37,'Each curved panel runs along the row. Two lamps shine through the fabric from below.','fr-sfc')
const bassReport={...tv(681.5,'The crew filmed Bass Fishing No. 1 at an angle. Play this short television report to see the original cabinet. The virtual screens use the printed gameplay pictures.'),video:'bass-report.mp4',duration:8}
const floorPreviews={...tv(628.2,'The reel seen from the aisle, then close views of both previews. This television report includes the presenters and broadcast captions.'),video:'floor-previews.mp4',duration:30}
function previewFilm(key,still,caption,duration){
 const entry=reels[key]
 return {id:'clip-'+key,poster:still,video:key+'.mp4',demo:true,duration,caption,
 name:entry.credit||films[0].name,date:'1996',ref:entry.url?'Promotional footage':stamp(entry.excerpt[0]),
 url:entry.url||films[0].url+'?start='+Math.floor(entry.excerpt[0])}
}
const nextReport=pageRef('next26',20,'Despite the headline year, page 18 describes 22–24 November 1996. The reporters saw both Mother 3 and Zelda 64 briefly on tape.')
const awards=pageRef('cc63',12,'Look behind the prizewinners on the right. Two Game Boy signs sit above high screens and angled play stations. The report describes the crowd calling out “Fire!” together.')
const kartPoster={
 ...pageRef('fam11',116,'Nintendo lists the knockout tournament for November 23 and a public recording of 64 Mario Stadium for November 24. Compare the eight names around the tire with the sign over the aisle.'),
 redraw:'race-medallion',
 redrawNote:'The kart is a contributor’s copy of the artwork. ImageGen supplied the bare tire. The names and colors follow this advertisement. The height and crop follow Nintendo’s photograph.'
}
const tournamentSign={
 ...noa(8,'The round panel sits above the title and a white base. The lower sign reads 勝ち抜きトーナメントバトル, or “knockout tournament battle.”'),
 redraw:'race-title',
 redrawNote:'This is the rectangular title below the kart. Compare the round sign on the magazine ad in this gallery. The frame dimensions are estimates.'
}
const tournamentFilm={
 ...stadium(76.2,'The flags flank a square frame. Look through to the second beam and the screen on the far stage. The camera then cuts to the players at station B.'),
 video:'stadium-tournament.mp4',duration:11.4
}
const tournamentView={
 ...noa(7,'Follow the Nintendo 64 aisle to the pair of white towers. The circular sign stands in front of the screen on the far wall.'),
 redraw:'race-legend',
 redrawNote:'The lower light box reads 勝ち抜きトーナメントバトル. Its blue lettering follows the closer view in Nintendo’s next photograph, number 8.'
}
const wonderAd=pageRef('fam11',108,'The Enix advertisement dates the release of Wonder Project J2 to 22 November, press day at the show.')
const aislePlans=[
 pageRef('swguide',8,'The distributed guide shows eleven stations facing the main aisle. Across the gap, the fifteen sets on the right face only into the Nintendo 64 Zone.','swguide-rows'),
 pageRef('fam11',7,'The advance plan shows an extra row facing the aisle on the right. The walkthrough follows the distributed guide. Neither drawing shows the finish on the backs of the cabinets.','fam11-rows')
]
const troubleListing=pageRef('swguide',16,'The orange 21 identifies Enix. The green ビデオ出展 stamp at lower right identifies a video exhibit. The listing credits Treasure and Enix.','swguide-trouble')
const troubleReport=pageRef('mex97',28,'The reporters saw Go! Go! Trouble Makers on video only. The Japanese preview tape shows the scene at upper right first, followed by the lower left and lower right.','mex97-trouble')
const collections={
 catalogue:[
   pageRef('swguide',12,'Pages 20–21. The Nintendo 64 Zone promoted seven games. Look for Blast Dozer, the Japanese title of Blast Corps.'),
   pageRef('swguide',13,'Pages 22–23. The Symbolic Zone had eight Super Famicom and five Game Boy listings. Shining Scorpion is on the left and Momotaro Dentetsu HAPPY on the right.'),
   pageRef('swguide',15,'The key on page 27 explains the 78 entries that follow. Green ビデオ出展 marks a video presentation. The catalogue records plans and includes titles without a confirmed display.'),
   pageRef('swguide',16,'Pages 28–29. Compare ASCII’s two Mini 4WD entries. One was for Super Famicom and one for Game Boy. The yellow placeholders mean a picture was unavailable for printing.'),
   pageRef('swguide',17,'Pages 30–31. Konami lists Goemon 5 as a video. On the right, SETA’s Saikyō Habu Shōgi and Morita Shogi 64 are separate games.'),
   pageRef('swguide',18,'Pages 32–33. Hudson marked all three Nintendo 64 entries for video, though a British reporter photographed a visitor trying Dual Heroes.'),
   pageRef('swguide',19,'Page 34. Six final titles sit above the peripheral listings. The Game Boy advertisements opposite repeat two titles from the Symbolic Zone.'),
   pageRef('fam11',7,'The magazine’s advance key. Pink プレイOK means playable, green ビデオ出展 means video only and blue 出展形態未定 means the format was undecided.')
 ],
 hall:[plan,kartPoster,pageRef('fam11',7,'The advance map adds a return bank of monitors on the right. This recreation follows the foldout distributed at the show.'),pageRef('fam11',6,'The preview announces Hall 1 and the public hours of 9 a.m. to 5 p.m. The inset hall photo is from the previous show.'),rows,hall,finView,stage,drive,gb],
 upright:[pod,drive,pageRef('edge',7,'A separate upright kiosk is visible on the right of this page.','edge-pods'),rumble],
 dd:[
   {...stadium(444.9,'The presenter recognizes his own face on the spinning cube. Watch the close-up near the end of this clip.'),
    video:'stadium-cube.mp4',duration:10.8},
   {...nico(166.426,'Super Mario 64 appears on the big screen at 2:46. The Japanese caption says the game was ported to demonstrate the hardware.'),
    video:'nico-drive.mp4',duration:12.4},
   pageRef('mex97',13,'The upper photograph supplies the three portraits on our cube. We repeat each one on the opposite face. The original order and timing are unknown.'),
   noa('image4','The front of the 64DD exhibit. The controller is attached to a lighting truss above the blue and white backdrop.'),drive,pageRef('next26',20,'The photograph at the top right shows the system diagram under the giant controller. The article describes visitors’ faces on rotating cubes.'),pageRef('egm',2,'The right column of the American report describes the photographs and the rotating cube.'),noa('image2','A loose drive and a disk beside a complete Nintendo 64 and 64DD unit.'),tv(488.8,'The camera shows the four controller ports and the drive mounted beneath the console.'),pageRef('nms53',46,'The British magazine shows both the front of the stand and the equipment inside it.'),pageRef('mex97',12,'The photograph on the left shows the green diagram on the 64DD screen. The report also describes a disk-loading test.'),pageRef('edge',6,'The full page puts the booth photograph in the context of the British report.')],
 rumble:[rumble,pod,pageRef('vg01',31,'The January issue shows the accessory under glass and several of the games displayed in the hall.'),pageRef('mex97',14,'The Mexican report pairs the press discussion with close-ups of the vibration pack.')],
 stage:[stage,tournamentSign,tournamentView,tournamentFilm,kartPoster,hall,panels,pageRef('mex97',13,'The November 22 discussion and photographs from the digital camera demonstration.')],
 tournament:[tournamentSign,tournamentFilm,tournamentView,kartPoster,stadium(84.6,'A four-player race at a display marked B. Its position in relation to the overhead frame is unknown.'),stage,plan],
 press:[panels,pageRef('next26',12,'In an interview at the show, Miyamoto explains Nintendo’s decision to emphasize cartridge games.'),pageRef('next26',21,'A visitor tries an upright Nintendo 64 kiosk at the upper left. Below, a presenter holds a microphone beside the 64DD emblem.'),pageRef('mex97',13,'The Mexican visitors photographed the panel from the audience.'),pageRef('mex97',14,'The second half of the table and the large projection screen behind it.'),pageRef('nms53',45,'A page from the British pull-out with the press panel and the Dual Heroes station.')],
 kart:[noa(10,'Separate pedestals, covered consoles, a tubular rail and chains between queue posts in the Mario Kart 64 row.'),kartPoster,rows,finView,tv(97.5,'The camera looks across the main Nintendo 64 aisle on the public day.'),pageRef('fg',28,'A wide-angle view of the queue lanes beneath the kart preview.'),stage,hall],
 baseball:[cabinets,noa(11,'The same title on the four-panel installation at Imagineer’s own booth.'),pageRef('fg',26,'The baseball and soccer stations appeared on the opening page of the German report.')],
 star:[pod,rumble,rows,pageRef('nms53',44,'The British report includes several close views of the Nintendo 64 rows.'),pageRef('fam12',14,'The Japanese report pairs the flight demo with the vibration pack.')],
 blast:[pageRef('edge',7,'Two distinct kiosk designs, a sloping unit for Turok and an upright unit for Blast Corps.','edge-pods'),pageRef('vg02',8,'The German reporters distinguish two places to see Blast Dozer, one with the vibration accessory.'),rumble,rows],
 soccer:[pageRef('vg01',33,'A hands-on report from the show, including the different camera angles.'),tv(454.7,'Konami’s own booth was across the aisle from Nintendo’s stations.'),pageRef('fg',26,'The opening photograph shows the soccer game on a row of CRTs.')],
 golf:[pageRef('swguide',12,'The top center listing describes the St Andrews demo in Nintendo’s own zone.'),rows,pageRef('vg01',31,'The report places golf among the titles at SETA’s stand.')],
 wonder:[wonderAd,pageRef('nms53',44,'The British coverage includes a player at the Wonder Project station.'),pageRef('vg02',13,'The German report illustrates this game alongside Konami’s soccer game.'),rows],
 mother:[
   {id:'mother-edit',poster:560,video:'mother.mp4',demo:true,duration:10,
    name:'Game Catalogue II + MOTHER Forever',date:'1996',ref:'½× · ⅓× · ⅕× · ¼×',url:tvURL+'?start=642',
    caption:'This silent edit opens with the band and flying snake from the TV report, followed by four promo shots. The next two clips are the originals.'},
   floorPreviews,
   {...previewFilm('mother',560,'Four quick cuts at the recorded speed. The transfer’s audio track is blank. The television report includes the presenters’ voices.',1.9),demo:false},
   pageRef('fam12',15,'Five scenes from Mother 3 in Famimaga 64.'),tv(634.5,'The same three machines are visible on a CRT below the video sign.'),pageRef('vg01',30,'The German report pairs the three machines with a crowd inside the hall in the game.'),pageRef('egm',3,'Look at the far right of the top strip for the room full of people.'),pageRef('egm',9,'The American magazine also printed the shot of the three machines.')],
 zelda:[
   previewFilm('zelda',562,'Look for the two icons in the upper right, then the chest at the end. The next source shows what the TV crew saw in the hall.',8.5),
   floorPreviews,
   {id:'zelda-chest',name:'Zelda 64 · Hard4Games transfer',date:'Nov 1996',ref:'0:07.98',url:reels.zelda.url,
     caption:'The Triforce floats above the open chest. This shot survives in the preview. It does not establish that players could obtain the Triforce in a working build.'},
   {id:'zelda-hud',name:'Zelda 64 · Hard4Games transfer',date:'Nov 1996',ref:'0:02.12',url:reels.zelda.url,
     caption:'Two icons during combat. A bomb marked 99 sits beside the sword, with the rupee count at lower left. Compare the upper right with the next page.'},
   {id:'zelda-manual',name:'Nintendo · Ocarina of Time manual',date:'1998',ref:'pp. 13–14',url:sources.zManual[1],
     caption:'Nintendo’s manual labels the B button, the action icon and three C buttons for items on page 13. Zoom in on the screen diagram at left.'},
   pageRef('fam12',10,'The December Japanese feature opens with a fight against two skeletons. The shield and the Triforce are visible below.'),pageRef('fam12',11,'The following page continues the sequence and describes changes of camera angle.'),pageRef('nms53',51,'The UK pull-out follows the footage from the shield close-up to the outdoor scenes.'),pageRef('vg02',9,'The German follow-up shows the dungeon, the shield and the Triforce.')],
 trouble:[
   troubleListing,troubleReport,
   previewFilm('trouble',519,'Three scenes from the Japanese preview tape, starting at 8:39. The first carries the title ゆけゆけ!! トラブルメーカーズ and the name Enix.',4.5),
   ...aislePlans,
   pageRef('swguide',16,'The first two listings on page 29 are Trouble Makers and Wonder Project J2. Only the former carries the green video mark.'),
   pageRef('mex97',28,'The Club Nintendo México report on the two Enix titles is near the top of page 26.'),
   pageRef('vg02',13,'The German report calls the game Go Go! Troublemakers. The center picture shows a scene also visible at the end of the tape excerpt.'),
   preview
 ],
 corner:[
   pageRef('swguide',8,'The upper left of the Nintendo 64 Zone. Four diagonal bays lie between a curved edge and the first row of play stations. The plan gives no titles or dimensions.','swguide-corner'),
   pageRef('fam11',7,'The advance map shades the four rectangles black. It repeats the three outline squares on the curve. Their purpose is unknown.','fam11-corner'),
   pageRef('mex97',15,'The paragraph at the foot of the page describes Nintendo’s continuous previews throughout the exhibition. It does not assign games to this corner.'),
   ...aislePlans,plan,
   pageRef('fam11',7,'Compare the advance map with the final printed plan. Both show the corner next to the Event Zone.'),
   rows,stadium(608.56,'Looking down the rows toward the stage, the colored panels largely hide the corner.'),
   preview],
 reel:[preview,tv(634.5,'The Mother 3 teaser visible on a show-floor CRT.'),pageRef('fam12',15,'The Japanese report shows several moments from the short teaser.'),pageRef('joy',25,'The opening of the French show report, including two views of the hall.')],
 bass:[bassReport,pageRef('swguide',20,'The guide’s Satellaview feature includes three views of fishing on the right-hand page.'),pageRef('swguide',18,'The catalogue shows the lure and the fish below the surface.'),pageRef('swguide',13,'The guide lists Shigesato Itoi’s bass fishing game for Super Famicom at the lower left.'),pageRef('mex97',30,'A catch in progress, from the Mexican team’s exhibition report.'),pageRef('mex97',31,'This page shows the overhead map and a catch record.'),pageRef('fam12',15,'The results screen appears in the Japanese show report, lower left.'),sfc],
 sfc:[sfc,tv(670,'The camera pans past the Super Famicom signage and individual title cards.'),plus,pageRef('swguide',13,'The eight Super Famicom titles and five Game Boy titles in the Symbolic Zone.')],
 gb:[gb,pageRef('plus',36,'One large Game Boy sign fills the white strip at the centre of the bank. The spacing of the smaller marks on either side is estimated.','fr-gb'),tv(763,'The lower screen is angled upward in its own console.'),tv(769.4,'The camera shows the wired controller used to try Game Boy Gallery.'),pageRef('swguide',13,'The lower right of the spread lists the Game Boy games.')],
 1:[pageRef('swguide',17,'Page 31 distinguishes Saikyō Habu Shōgi from the modem game Morita Shogi 64. Only the listing is reproduced for Habu.'),tv(402.4,'SETA’s blue platform, chevron panel, time sheet, stool and angled terminals.'),tv(416.7,'The time trial in progress. The player stands to one side of the large screen.'),pageRef('swguide',22,'The ad invited entrants for 11 a.m. and 1 p.m. Tickets were handed out half an hour before each start.','time-trial'),pageRef('vg02',8,'Another look at the prerelease racing game, published in Germany.'),pageRef('mex97',26,'The cartridge and telephone connection for the shogi demonstration.')],
 2:[tv(454.7,'Konami’s lit white fascia and high row of monitors.'),tv(218,'The lettering followed the curve of the fascia.'),pageRef('swguide',4,'The official guide promoted Konami’s games together.'),pageRef('vg01',33,'The German magazine tried the soccer game on the floor.')],
 3:[pageRef('plus',44,'The French preview of the provisional Macross game.'),pageRef('vg02',14,'A second report from Germany includes an image from the Macross preview.')],
 4:[noa(11,'A baseball image spans four monitors, with a separate hardware stand in front.'),pageRef('plus',42,'The sports game presented by Imagineer alongside the baseball game.'),pageRef('plus',43,'The French report on the racing preview.'),cabinets],
 5:[pageRef('swguide',8,'The left page supplies the fishing advertisement on the reconstructed wall.'),pageRef('nms53',56,'The British pull-out devoted half a page to Mission: Impossible.'),pageRef('mex97',29,'The Mexican report identifies the publisher and shows several locations.')],
 6:[pageRef('fam12',14,'The lower left photograph shows Banpresto’s stand. The report confirms a Super Robot Spirits video even though the guide printed a placeholder.'),pageRef('mex97',33,'The final paragraph names both Dragon Knight 4 and Dōkyūsei 2 at Banpresto.')],
 7:[pageRef('mex97',30,'An early racing screenshot in the report, printed even though the guide lacked a picture.'),pageRef('vg01',31,'The lower right photograph shows a large image of Human Grand Prix and a smaller racing display on its left.')],
 8:[tv(374,'Jaleco’s sign beside the main thoroughfare, opposite Hudson.'),pageRef('mex97',36,'Two handheld puzzle screens in the Tetris Plus report.')],
 9:[pageRef('plus',36,'Foliage around the large video screen, a suspended white Turok cube and the event notice on the floor.','fr-acclaim'),pageRef('edge',7,'The white sloping kiosks on the left were used to play Turok. On the right is a Nintendo upright.','edge-pods'),pageRef('swguide',10,'The ad promises eight playable stations, a 60-inch monitor and three daily events.'),pageRef('vg01',29,'The German team also photographed the jungle booth.'),pageRef('plus',36,'The complete French page shows Turok and the Game Boy bank.')],
 10:[pageRef('fam12',15,'The top left of the Japanese report shows the provisional mahjong game.')],
 11:[pageRef('mex97',32,'The Mexican team reported three Capcom titles for Super Famicom.')],
 12:[hudson,pageRef('plus',37,'Look above SETA in the upper photograph. The white Bomberman head is on the left of Hudson’s sign and the black one on the right. The mounting points are out of view.'),pageRef('mex97',26,'The report shows two early wrestling scenes below Dual Heroes.'),pageRef('fam13',5,'The lower strip of this Bomberman B-Daman ad supplies Hudson’s December 1996 wordmark.'),pageRef('fam11',47,'The advance list at booth 12 specifies video for Soccer 64 and Power League 64. Dual Heroes was still undecided.'),pageRef('mex97',28,'The opening paragraph describes Bomberman 64 clips. The reporters could not find Power League 64.'),tv(382.6,'Hudson’s stage and decorations across the aisle from Jaleco.'),pageRef('nms53',45,'At the bottom right, a visitor tries the Dual Heroes station.')],
 13:[pageRef('mex97',34,'The report describes both multiplayer titles below the Dōkyūsei 2 pictures.'),pageRef('vg02',14,'The German report includes a screenshot of the sumo preview.')],
 14:[pageRef('fam11',47,'The pink プレイOK label under the GameBank heading marks Hexen as playable in the advance programme.'),
   pageRef('joy',31,'Two- and four-player views appear at the top of this report. The unobstructed picture at bottom left supplies one of the images on the GameBank monitor.'),
   pageRef('mex97',28,'Hexen appears below Blade & Barrel in this show report.'),pageRef('mex97',29,'More images continue at the top of the following page.')],
 15:[pageRef('fam12',97,'The illustrated title strip supplies the sign above the monitor.'),pageRef('swguide',19,'The dedicated slot-machine controller is pictured in the peripherals section.'),pageRef('mex97',34,'The Mexican team included the slot machine demo in its Super Famicom coverage.')],
 16:[awards,pageRef('fam12',92,'The Japanese preview shows a two-player match and the decorated Super Game Boy frame. The top right image resembles the upper monitor in Compile’s photograph.'),pageRef('mex97',36,'Two views of the handheld puzzle game appear near the foot of the page.'),pageRef('cc61',13,'The events calendar lists the three dates in November, Makuhari Messe and opening hours.'),pageRef('cc63',31,'The middle column describes the small team of Compile Supporters Association members who helped run the booth.'),pageRef('cc61',48,'The company mark at the foot of this cover supplies the lettering above the booth.')],
 17:[pageRef('vg02',13,'Screens from the German team’s look at Doraemon.'),pageRef('mex97',30,'The same project photographed in the Mexican report.')],
 18:[pageRef('fam11',94,'The stamp at the top right identifies this as a Space World exhibit. The page covers the four games in the collection.'),pageRef('mex97',34,'A different Coconuts Japan title, the baseball puzzle game, appears in this report.')],
 19:[pageRef('fam10',2,'Bandai advertised Detective Conan and Crayon Shin-chan together. The square Bandai mark is at the bottom right.'),pageRef('mex97',37,'The Game Boy roundup includes the Bandai titles.')],
 20:[pageRef('fam13',58,'The December advertisement shows the publisher mark below the two planned Nintendo 64 games.'),pageRef('swguide',21,'Japan System Supply promoted its two forthcoming Nintendo 64 previews.'),pageRef('mex97',29,'Several pictures from the demonstrations.')],
 21:[wonderAd,troubleListing,troubleReport,pageRef('vg02',13,'The German reporters discuss Wonder Project J2 and Trouble Makers.'),pageRef('mex97',28,'The Mexican report describes the two projects at Enix.')],
 22:[pageRef('fam11',49,'The lower right entry identifies booth 22 and marks the planned screening in green. Two early images appear to the left.'),pageRef('swguide',16,'Athena’s only catalogue listing appears in the middle column of page 28, third row.'),pageRef('swguide',8,'Find Athena (アテナ) at booth 22 on the right page, between Enix and Video System.'),pageRef('mex97',30,'The team lists this title among the games they had difficulty locating.')],
 23:[pageRef('swguide',19,'The first two items on page 34 are Video System’s shooting and mahjong video listings. The television report confirms the aircraft game.'),pageRef('nms53',57,'The lower half of the page shows the Sonic Wings Assault preview.'),pageRef('vg02',14,'The German edition also printed a view of the aircraft.')],
 24:[pageRef('mex97',32,'The report counts five Super Famicom games at ASCII.'),pageRef('fam11',2,'The Shining Scorpion advertisement supplies the ASCII mark near the foot of the page.'),pageRef('mex97',33,'The racing, tuning and shop screens in this report document the Super Famicom demo.')],
 25:[noa(14,'Two large monitors, a smaller one below and the title board above. The title screen was visible on all three at this moment.'),pageRef('vg01',31,'The German photo catches the wall playing the helicopter footage.'),pageRef('mex97',28,'Multiple pictures from the split-screen demonstration.')],
 26:[pageRef('swguide',14,'The right-hand page is J-Wing’s Mini 4 Boy advertisement. The small blue logotype at the bottom appears on this stand.'),pageRef('mex97',36,'Mini 4 Boy appears beside the other Game Boy titles.')],
 27:[pageRef('mex97',37,'The last lines of the handheld roundup name both Culture Brain games.'),pageRef('mex97',34,'The last paragraph of the Super Famicom section lists Culture Brain’s games.')]
}
// Keep each frame with the station it documents. A source caption can
// identify features that are outside the frame or still uncertain.
collections.hall.push(...collections.corner.slice(0,2),stadium(48,'The opening shot looks down an aisle between the publisher stands.'))
collections.stage.push(
 stadium(533,'The television quiz used two semicircular sets and a square bank of screens.'),
 stadium(1239,'Four competitors share the television picture during the final.'))
collections.kart.push(tournamentSign,tournamentFilm,collections.stage.at(-1),
 tv(119.1,'The square Nintendo 64 sign on the white end panel just before the camera turns down the Mario Kart row.'),
 tv(121.2,'In the same shot, the camera clears the panel and looks down the aisle past the controller stands.'))
collections.reel.push(...aislePlans)
collections.sfc.push(stadium(119,'The Super Famicom bank with its long, curved fabric panels and individual title cards.'))
collections.bass.push(
 stadium(147.4,'The placard above the set identifies Bass Fishing No. 1. The crew filmed this picture across the aisle.'),
 stadium(164.8,'The catch record fills the right side of the screen. The camera also caught the edge of the cabinet.'))
collections.gb.push(
 stadium(764.2,'Raised letters on the uninterrupted white Game Boy header above the CRTs.'),
 stadium(768.5,'A second row of screens faces upward. Players stand along the sloping desks.'))
collections.dd.splice(5,0,
 stadium(409.7,'The hanging controller viewed from below, with the mounting truss behind it.'),
 stadium(426.2,'The standalone drive, two disks and a Nintendo 64 attached to a second drive.'),
 nico(160.393,'Four blue-topped cabinets line the wall on the left. The far right of the display is outside the picture, so the walkthrough mirrors this count.'))
collections.upright.push(nico(160.393,'Four blue-topped kiosks are visible on the left. The camera cuts off the end of the right wing. Its length and the order of games on both sides are estimates.'))
collections.rumble.push(nico(176.5,'A controller with the vibration pack attached sits under glass beside the loose accessory.'))
collections[1].push(
 nico(180.6,'SETA’s blue illuminated lettering over the angled terminals.'),
 nico(195.3,'Morita Shogi 64 on the large display. The report describes text chat during a match.'))
collections[3].unshift(
 {...nico(201.03,'A high screen and a lower sloping monitor on the left. Look for the pale blue Game Boy section under the red TOMY letters.'),redraw:'tomy-header',
  redrawNote:'The reconstructed strip combines the Macross, TOMY and Makibaō marks on one surface. Its spacing and colors are approximate.'},
 nico(203.45,'Macross Another Dimension above the starry wall. This view supplied the shape of the metallic lettering. Human’s sign is visible behind it.'),
 nico(205.38,'A small Nintendo 64 sign identifies the preview. A printed sheet hangs beside the upper screen.'),
 stadium(276.4,'The illuminated TOMY sign bridges the two sections.'),
 stadium(277.2,'Two upper Game Boy monitors and the poster separating them from the space scene.'),
 stadium(280.5,'A second camera looks up at the Macross sign.'))
collections[5].unshift(stadium(705.5,'The quiz labels Mission: Impossible with the Japanese name Pack-In-Soft. The following sequence supplies the reconstruction’s video.'))
const humanPhoto=pageRef('vg01',31,'The light box offers a Nintendo 64 to the winner. The two racing pictures come from the visible parts of the display glass. The sloped white desk is partly hidden.','vg01-human')
collections[7].unshift(humanPhoto,
 {...humanPhoto,id:'human-prize',sign:'human-prize',redraw:'human-prize',caption:'The illuminated text above the screens, straightened from the photograph. Glare obscures the end of the second line.',
  redrawNote:'Our reading of the two lines is “優勝者には NINTENDO64をプレゼント,” offering a Nintendo 64 to the winner. The final letters and the spacing are estimates.'},
 nico(201.3,'The white sign with a red outline rises above the Tomy booth across the partition.'),nico(203.45,'A closer angle shows the red dot to the left of the Human Entertainment lettering.'))
collections[8].unshift(tv(390.7,'The JALECO name sits above the blue wave emblem on a white panel. The same shapes appear side by side on the company’s packaging.'),
 {...humanPhoto,caption:'At the far left, the number 8 and the blue wave mark appear on the side facing Human’s racing exhibit.'})
collections[9].push(stadium(259,'The wide Turok sign and two Nintendo 64 squares sit above the large video display, framed by greenery.'))
collections[12].unshift(
 stadium(343.6,'The Hudson name spans a truss above a second row of monitors. The count and programs of these smaller sets are estimates.'),
 {...stadium(343.6,'Detail of the sign, straightened from the broadcast. The depth of the letters and the blue face are visible from below.'), id:'hudson-front', sign:'hudson-front'},
 stadium(346.06,'A Dual Heroes match on the left. The tall strips of round lights separate the player stations.'),
 stadium(349.93,'The controller leads, tilted instruction cards and circular signs are visible from the side. The reconstruction uses guidebook listings in place of unreadable cards.'))
collections[13].unshift(
 stadium(302.1,'The sumo preview under the BOTTOM UP sign. The camera cuts away before showing any equipment below the set.'),
 stadium(298.45,'The camera first shows the sheet headed 64 Ōzumō, then tilts up to the booth.'))
collections[6].push(
 pageRef('swguide',18,'Dragon Knight 4 and Dōkyūsei 2 are the two Super Famicom entries next to the Nintendo 64 placeholder.'),
 pageRef('fam13',60,'The advertisement pairs both Super Famicom titles. Its lower edge supplies the Japanese lettering next to the mask.'),
 pageRef('fam14',106,'The picture in the upper left supplies the single image on the Super Robot Spirits monitor.'))
collections[20].unshift(
 stadium(385.38,'Blue Japanese lettering over the yellow Japan System Supply wall.'),
 stadium(387.7,'The Chalvo sign separates the Game Boy screens above the sloping desks. The far left panel carries the Chameleon Twist name.'),
 stadium(389.1,'Three sets on the wall show the Chameleon Twist title together, viewed at a steep angle.'))
collections[23].unshift(
 stadium(322.94,'Two monitors show the Sonic Wings Assault title under the Japanese Video System sign.'),
 nico(207.5,'A second camera captured the blue V and the Japanese lettering head on.'))
collections[25].push(
 pageRef('fam13',109,'The Japanese preview shows the pale blue Super Game Boy border visible on the monitors during the Kemco visit.'),
 stadium(364.2,'The blue KEMCO sign above the Game Boy section.'),
 stadium(369.6,'The two high monitors and the smaller set below are all showing Blade & Barrel.'))

// The Japanese promotional tape retains its own soundtrack and release
// cards. It belongs with the historical material in the viewer.
const capcomCuts={
 zero2:[442.08,452.80,'Street Fighter Zero 2'],
 pin:[456.12,466.55,'Pinocchio'],
 maui:[466.95,476.90,'Donald Duck in Maui Mallard']
}
function capcomPreview(chapter){
 const [a,b,title]=capcomCuts[chapter]
 return {id:'cfc-'+chapter,video:'cfc-'+chapter+'.mp4',duration:Number((b-a).toFixed(1)),
   name:'Capcom Friendly Club · Video 3',date:'Dec 1996',ref:stamp(a),
   url:archive+'capcom-friendly-club-cfc-style-volume-3?start='+Math.floor(a),
   caption:'Capcom’s Japanese Super Famicom promotion for '+title+' includes the sales card and the original narration. This tape circulated after Space World.'}
}
// A timecode identifies the documentary fallback image separately from
// the clip that takes over after playback has started.
export function posterCredit(id,title='this station'){
 if(typeof id==='number')return {name:films[0].name,date:'1996',ref:stamp(id),url:films[0].url+'?start='+id}
 if(id.startsWith('tv-')){
   const [,key,frame]=id.split('-')
   const reel=reels[key]
   let index=Number(frame)
   for(const [start,count] of reel.runs){
     if(index<count)return tv(start+index/reel.fps,'A frame from the TV coverage of '+title+'.')
     index-=count
   }
   throw Error('Missing film frame '+id)
 }
 let [key,n]=id.split('-'),leaf=Number(n)
 if(/^\d+$/.test(key)){leaf=Number(key);key='swguide'}
 if(key==='egm')leaf=2
 if(key==='sw96')key='egm'
 let caption='This page of the show report is a source for the pictures of '+title+'.'
 if(key==='swguide')caption=leaf===13?'The two halves of the Symbolic Zone share this spread. Look for '+title+'.':'The exhibition guide includes a screen from '+title+'.'
 if(key==='chalvo')caption=leaf===2?'Two screen images from the retail packaging. The colours and layout may differ from the Game Boy demonstration.':'The title screen as printed in the manual. The station mixes this image with the exhibition guide and box photographs.'
 if(key==='fam14'&&leaf===106)caption='The top left image is the period still used in place of the missing Super Robot Spirits promotional reel.'
 if(key==='fam11')caption='The Japanese Space World preview for '+title+'. This November issue appeared before the event.'
 if(key==='fam11'&&leaf===82)caption='The red Space World stamp identifies Shining Scorpion. Three screenshots show the different modes on the left.'
 if(key==='fam11'&&leaf===3)caption='Five screenshots run below the Shining Scorpion title in this ASCII ad. The large date at the bottom is 20 December.'
 if(key==='fam14'&&leaf!==106)caption='The January 1997 issue includes more screens from '+title+'. These were published after the show. The build may differ.'
 if(key==='fam13'||key==='fam12'&&![14,15,16].includes(leaf))caption='A December 1996 preview or advertisement supplies additional views of '+title+'. It was published after the show.'
 return pageRef(key,leaf,caption)
}
export function printSources(t){
 const key=reelFor(t.still)
 if(!t.still||typeof t.still==='number'||key&&!reels[key].primary)return []
 const credits=sequenceFor(reels[key]?.primary??t.still).map(id=>posterCredit(id,t.displayTitle||t.title))
 return [...new Map(credits.map(item=>[item.id,item])).values()]
}
export function cutTimes(r){
 return filmCuts(r).map(([start,end])=>stamp(start)+'–'+stamp(end)).join(', ')
}
// A booth can contain unrelated games. Keep the surrounding architecture
// as context, and attach reports about individual titles only to their CRT.
const boothContext={
 1:['swguide-17'],2:['day-454.7','day-218.0','swguide-4'],3:['stadium-277.2','stadium-276.4','nico-201.03'],
 4:[],5:[],6:['fam12-14'],12:['stadium-343.6','hudson-front','stadium-349.93','image1','plus37','day-382.6'],
 20:['stadium-385.38','stadium-387.7','fam13-58','swguide-21'],
 21:['fam11-108','vg02-13','mex97-28'],25:['stadium-364.2','fam13-109','14']
}
function galleryPages(t,chapter){
 if(['mother','zelda','trouble'].includes(chapter))return collections[chapter]
 if(chapter==='golf')return [
   pageRef('swguide',17,'SETA lists 栄光のセントアンドリュース on page 31. The same name appeared on the cartridge released five days after the exhibition.'),
   ...collections.golf
 ]
 const group=collections[t.key||t.id]||[]
 if(!t.still)return group
 if(t.key==='reel'&&chapter!=='promo')return [preview,...aislePlans]
 if(t.id===1&&chapter==='timetrial'||t.id===3&&chapter==='macross'||
    t.id===5&&chapter==='mission'||t.id===12&&chapter==='dual96'||
    t.id===20&&chapter==='twist'||t.id===25&&['blade','blade96'].includes(chapter))return group
 const context=boothContext[t.id]
 if(!context)return group
 if(t.id===4&&chapter==='baseball')return collections.baseball
 if(t.id===2&&chapter==='soccer')return collections.soccer.concat(group.filter(e=>context.includes(e.id)))
 return context.map(id=>group.find(e=>e.id===id)).filter(Boolean)
}
export function evidenceFor(t){
 const chapter=t.chapter||reelFor(t.still)
 const list=galleryPages(t,chapter)
 const items=[...(t.upright?collections.upright:[]),...list,...printSources(t)]
 // Give the actual excerpt priority over generic floor documentation.
 // The longer Mother, Zelda, Trouble Makers and corner comparisons have
 // their own curated opening sequences.
 if(chapter&&reels[chapter]&&!reels[chapter].source&&t.key!=='corner'&&
    (t.key==='reel'||t.id||chapter==='golf')&&chapter!=='trouble'){
   const title=t.displayTitle||t.title
   const caption=chapter==='golf'?'The St Andrews sequence on the Japanese preview tape shows the aiming view and the ball in flight.':title+' in the Japanese preview compilation. This is the excerpt used on the monitor.'
   items.unshift(previewFilm(chapter,t.still,caption,Number(filmSeconds(reels[chapter]).toFixed(1))))
 }
 const recording=reels[chapter]
 if(recording?.primary){
   const [start]=recording.excerpt
   items.unshift({id:'clip-'+chapter,poster:t.still,video:chapter+'.mp4',demo:true,
     name:recording.credit,date:recording.ref,ref:cutTimes(recording),
     caption:recording.note,duration:Number(filmSeconds(recording).toFixed(1)),
     url:recordingURL(recording)})
   if(recording.input?.startsWith('vgl'))items.splice(1,0,{
     id:'vgl-'+chapter,name:recording.credit,date:recording.ref,ref:stamp(start+6),
     caption:recording.input==='vgl-sfc'
       ? 'The box on the left identifies the Japanese cartridge. The CRT shows the game area on the right, including the recording’s watermark.'
       : 'The full recording frame pairs the Japanese box with the game. Only the LCD area appears on the booth monitors.',
     url:recordingURL(recording)
   })
 }
 const related=comparisonsFor(t).map(film=>({
   id:'comparison-'+film.id,youtube:film,poster:t.still,photo:t.key==='dd'?'image2':null,
   name:film.author,date:film.date||'Later recording',ref:film.kind||'Gameplay comparison',
   caption:film.caption,url:watchURL(film)
 }))
 items.splice(t.key==='dd'?5:1,0,...related)
 if(capcomCuts[chapter])items.splice(1,0,capcomPreview(chapter))
 if(t.id===9)items.push({...pageRef('swguide',10,'The Turok title in Acclaim’s advertisement is the source for the white cube over the jungle stand.'),
   id:'turok-print',sign:'turok',redraw:'turok',
   redrawNote:'The mark on the suspended cube was adapted to a white background. Its shape comes from the advertisement and its position from the French booth photo.'})
 if(t.id===25)items.push({...pageRef('swguide',24,'The darker KEMCO mark from the guide appears on the back wall.'),
   id:'kemco-print',sign:'kemco',redraw:'kemco'})
 if(t.id===16){
   items.unshift(awards)
   items.push({...pageRef('fam12',92,'The title at the top of this preview supplied the green signs at the play desks and on the awards platform.'),
     id:'puyo-print',sign:'puyo',redraw:'puyo'})
 }
 if(t.id===20){
   items.push({...pageRef('fam13',58,'The round blue publisher badge in the December advertisement.'),id:'jss-print',sign:'jss',redraw:'jss'})
   if(t.platform==='gb')items.push({...pageRef('chalvo',2,'The title from the Japanese packaging supplies the lettering between the two Game Boy desks.'),id:'chalvo-word',sign:'chalvo-word',redraw:'chalvo-word'})
 }
 if(chapter==='mother'||chapter==='zelda'||chapter==='promo')items.push(nextReport)
 if(chapter==='zelda'||chapter==='yoshi'||chapter==='star'||t.still==='17-wild'){
   items.push(pageRef('next26',22,'The accompanying column reproduces five games including Zelda, Star Fox and Wild Choppers. The list on the right is a release schedule, not a floor plan.'))
 }
 if(chapter==='timetrial')items.push(pageRef('next26',21,'Compare the steering wheel on the upright kiosk at the top left with the angled console below. The photograph does not identify the game.'))
 if(t.still==='17-goemon')items.unshift(pageRef('fam11',20,'The Japanese preview identifies Goemon as a video exhibit. The hardware used to show it is unconfirmed.'))
 if(t.still==='16-mrc')items.unshift(
   pageRef('mex97',23,'Start at the bottom right. The report on Multi Racing Championship continues at the top of the next page.'),
   pageRef('mex97',24,'The first line identifies the racing game as video only. The rest of the page covers other titles.'),
   pageRef('fam11',37,'At lower left, the Japanese preview says the format of Imagineer’s other three games was still undecided.'))
 if(['kart','star','blast','baseball','soccer','golf','wonder'].includes(t.key))items.push(pageRef('swguide',12,'The original listing supplies the illustrated card on the reconstructed pedestal. The actual cards are too small to read in photographs.'))
 if(t.id&&typeof t.still==='string'&&/^1[6-9]-/.test(t.still))items.push(pageRef('swguide',Number(t.still.split('-')[0]),'The publisher catalogue lists the title and platform for this display.'))
 if(['sfc','bass','gb','kart','star','blast','reel'].includes(t.key))items.push(plan)
 const proof=showingEvidence(showingFor(t))
 items.push(...proof.filter(item=>item.id))
 if(proof.some(item=>item.id?.startsWith('fam11-')))
   items.push(pageRef('fam11',7,'The pink, green and blue key distinguishes playable, video-only and undecided exhibits in this advance catalogue.'))
 // One step back from the first item opens the mark and its provenance.
 if(t.id&&t.id>=1&&t.id<=27)items.push(signSource(t.id))
 return items.filter((item,i)=>items.findIndex(e=>e.id===item.id)===i)
}
export const imageURL=item=>item.poster?pathFor(item.poster):(import.meta.env?.BASE_URL||'./')+(item.sign?signFile(item.sign):'references/'+(item.photo||item.id)+'.jpg')
export const collectionItems=Object.values(collections).flat()
