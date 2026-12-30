// Times are absolute seconds in the host recording. Exhibition reports can
// include studio segments, so each booth cues just its part of the tape.
const news={id:'3V8tUea4Hbs',title:'The speech on Japanese TV',detail:'Marufuku archive • Japanese • 42 sec report',cover:'lectern'}
const floor={id:'ys723F9wiwU',title:'On the floor with Super Mario 64',detail:'Game Zero • Recorded at Makuhari on November 24',cover:'rail',
 chapters:[[43,'Hardware case'],[197,'Prototype cartridge'],[266,'Mario stations']]}
const press={id:'GjgaRzI853o',title:'Nintendo 64 press reel',detail:'Nintendo • Preserved by Project Space World • December 1995',cover:'bank',
 chapters:[[215,'Super Mario 64'],[238,'Kirby Bowl 64'],[339,'Title screen']]}
// The two broadcasts do not permit embedding. Play the selected cuts locally
// and keep the cue into the full broadcast for the source link.
const previews={id:'3cHzwNRLddI',start:572,title:'Super Famicom and Game Boy previews',detail:'Super Mario Stadium • Five silent excerpts',cover:'zones',
 local:['momotetsu','maruko','dragon-quest-6','pocket-monsters','kirby-block-ball']}
const demos={id:'nM2rYZv2lBY',start:624,title:'Mario and Kirby at the N64 corner',detail:'Super Mario Stadium • Two silent excerpts',cover:'checker',
 local:['mario-64-tv','kirby-64-tv']}
// The show-floor report comes from the same episode as the SFC/GB playlist.
// It documents the booth itself, separately from the scheduled BS Zelda repeat.
export const satelliteReport={id:previews.id,start:750,title:'Satellaview Corner',
 detail:'Super Mario Stadium • Panel de Pon at Makuhari',cover:'satellaview',local:['satellaview']}
export const films=[
 {id:'W4WlniHylrU',title:'Hiroshi Yamauchi’s opening address',detail:'Game Zero • Japanese • 9 min 07 sec excerpt',cover:'lectern'},
 news,floor,
 {id:'cg8dzVg6Fow',title:'Shigeru Miyamoto demonstrates the Nintendo 64',
  detail:'Super Mario Stadium • Japanese with English captions • 8 min 40 sec',cover:'controllers',captions:'en',
  chapters:[[208,'Controller demo'],[217,'Controller Pak']]},
 {id:'MtLPrazftds',title:'Bad Influence! visits Shoshinkai',
  detail:'CITV • Violet Berlin • English • 4 min 26 sec',cover:'overlook',
  chapters:[[26,'Mario stations'],[69,'Seated players'],[75,'Game controls']]},
 {id:'_k_i4wwEbjI',title:'Game Catalogue II at Space World',
  detail:'Japanese • December 2, 1995 • 10 min 04 sec',cover:'case',
  chapters:[[81,'Hardware case'],[100,'Price and date'],[423,'Banners']]},
 {id:'4kCOaOAI4SU',start:639,title:'Nintendo Manía returns from Japan',
  detail:'Nintendo Manía • Spanish • December 16, 1995 • From 10:39',cover:'mario-64-title',
  chapters:[[639,'Makuhari'],[845,'Mario stations']]},
 {id:'J8UzsGWNW8g',start:985,title:'An interview with Gunpei Yokoi',detail:'Nintendo Manía • Spanish • From 16:25',cover:'virtual-boy'},
 press,
 previews,demos,satelliteReport,
 {title:'Makuhari in photographs',detail:'View the printed record • Available offline'}
]
export const gallery=films.filter(f=>f.id)

export const marioTitle='mario-64-title'
const preview=(cut,start)=>({id:press.id,start,local:[cut],title:'Preview',credit:'Nintendo • Space World ’95 press reel'})
const tv=(film,start,cut)=>({id:film.id,start,local:[cut],title:'TV preview',credit:'Super Mario Stadium • Silent excerpt'})
export const footage={
 'mario-64':[
   {id:floor.id,start:642,title:'Floor demo',credit:'Game Zero • November 24, 1995'},
   tv(demos,643,'mario-64-tv'),
   preview('mario-64',215),
   {...preview(marioTitle,339),title:'Title screen'}
 ],
 'kirby-64':[tv(demos,684,'kirby-64-tv'),preview('kirby-64',238)],
 'wave-race':[preview('wave-race',244)],
 'star-fox-64':[preview('star-fox-64',317)],
 shadows:[preview('shadows',284)],
 'pilotwings-64':[preview('pilotwings-64',253)],
 'mario-kart-64':[preview('mario-kart-64',230)],
 goldeneye:[preview('goldeneye',292)],
 creator:[preview('creator',310)],
 'buggy-boogie':[preview('buggy-boogie',263)],
 'body-harvest':[preview('body-harvest',300)],
 'blast-dozer':[preview('blast-dozer',273)],
 'zelda-64':[preview('zelda-64',314)],
 momotetsu:[tv(previews,572,'momotetsu')],
 goemon:[tv(demos,529,'goemon')],
 maruko:[tv(previews,605,'maruko')],
 'dragon-quest-6':[tv(previews,646,'dragon-quest-6')],
 'pocket-monsters':[tv(previews,683,'pocket-monsters')],
 'kirby-block-ball':[tv(previews,703,'kirby-block-ball')],
 'wario-land':[{id:'fQth30RkarA',start:628,local:['wario-land'],title:'TV preview',credit:'U.S. TV commercial • WNYW New York • Dec 9, 1995'}]
}
