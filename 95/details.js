import {white,sign} from '../src/art.js'
import {adPrint,ads,picture,caption} from './printing.js'

// The compact red deck, three stop keys and pivot are visible in the
// accessory photograph beside XBAND on the final catalogue page.
export function pachislot(b){
 const {round,box,pole,ball,rod,panel}=b
 const dark='#1b191f'
 round(0,1.116,1.373,.38,.025,.32,'#babccc')
 round(0,1.081,1.373,.335,.07,.258,'#656774')
 round(0,1.178,1.373,.359,.107,.259,'#e6e1d5')
 round(0,1.245,1.292,.235,.057,.04,'#6d707c')
 box(0,1.236,1.365,.27,.015,.069,'#c2c0bf')
 panel(0,1.214,1.473,.223,.041,sign('SUPER FAMICOM',white,dark,5.4),0,-Math.PI/2)
 rod([0,1.112,1.512],[0,1.069,1.602],.008,dark)
 round(0,1.048,1.67,.38,.074,.183,dark)
 box(0,1.086,1.67,.362,.009,.139,'#b31419')
 box(-.109,1.092,1.67,.114,.007,.132,'#242326')
 pole(-.109,1.107,1.67,.07,.025,dark)
 pole(-.109,1.145,1.67,.016,.06,'#c1c6ce')
 ball(-.109,1.196,1.67,.064,.064,.064,dark)
 for(let i=0;i<3;i++){
   const x=-.012+.071*i
   pole(x,1.094,1.676,.049,.009,dark)
   pole(x,1.105,1.676,.042,.016,'#dddada')
 }
 box(.099,1.097,1.621,.083,.014,.022,dark)
}

// The printed plan supplies stand widths. Use the ads and the listed
// software to dress individual stands where no frontal photo survives.
export function trim(ctx,p,entries,top,front,tone,accent,badge){
 const {box,panel,local,pole,rod}=ctx.b
 const {id,w}=p
 const art=entries.filter(g=>ads[g.id])
 for(let i=0;i<art.length;i++){
   const key=art[i].id,[,tw,th]=ads[key]
   const width=Math.min(3.77,w*.59,tw/th*2.1),h=width*th/tw
   const x=w>12?(i===0?-.312:.312)*w:0
   const base=top+.2
   for(const s of [-1,1])pole(x+width*s*.385,base-.028,.015,.06,.56,'#a3aab8')
   box(x,base+h/2,0,width+.136,h+.136,.18,tone)
   panel(x,base+h/2,.095,width,h,adPrint(key))
 }
 // Highlight large publishers from the cross aisle with perpendicular
 // lightboxes. Use preview illustrations on the sides facing the queues.
 if(w>12){
   for(const s of [-1,1])local(s*(w/2+.042),0,-.668,s*Math.PI/2,()=>{
     box(0,1.467,0,1.99,2.801,.106,tone)
     const g=entries[s<0?0:entries.length-1]
     panel(0,1.834,.062,1.762,1.321,picture(g))
     panel(0,.934,.061,1.764,.369,caption(g))
     box(0,.326,.062,1.963,.116,.028,accent)
   })
 }
 if([10,23,29,32,40,45,51,52].includes(id)){
   const side=[10,51,52].includes(id)?1:-1
   const x=side*(w*.5-1.15)
   const title=entries.find(g=>g.symbolic)||entries.at(-1)
   // Stand-up four-tube presentation walls, staying inside the backbone.
   const lift=top+1.22
   for(const dx of [-.797,.797])pole(x+dx,top-.033,-.23,.099,.664,'#a2b0bd')
   box(x,lift,-.25,2.19,1.973,1.22,tone)
   box(x,lift+.182,.393,2.086,1.567,.097,'#28283b')
   const wall=ctx.display(x,lift+.182,.456,1.968,title,picture(title),2)
   panel(x,lift+.182,.456,1.968,1.476,wall.material)
   box(x,lift+.182,.478,.025,1.478,.018,'#141621')
   box(x,lift+.182,.478,1.97,.023,.018,'#141621')
   panel(x,lift-.769,.371,1.99,.366,caption(title))
   badge(x+side*1.103,lift,-.25,id===51?.72:.274,side*Math.PI/2)
 }
 // A separate overhead silhouette for each family of display structures.
 if([3,6,9,13,15,19,24,28,31,37,39,44,46].includes(id)){
   const height=id%2?.926:1.235
   for(const s of [-1,1]){
     const x=s*(w*.5-.728)
     pole(x,top+height*.5,front-.506,.075,height,'#adb1c0')
     pole(x,top+height,front-.506,1.171,.178,tone)
     pole(x,top+height+.122,front-.506,1.027,.092,accent)
     pole(x,top+height-.136,front-.506,.901,.087,'!#fff1d2')
     ctx.halo(x,top+height-.184,front-.415,.833)
   }
 }
 if([7,8,17,18,27,30,34,35,47].includes(id)){
   for(const side of [-1,1]){
     const x=side*(w/2-.882)
     rod([x,top-.18,-.83],[x,top+.541,front+.411],.065,tone)
     box(x,top+.521,front+.384,1.584,.209,.421,tone)
     for(const s of [-1,0,1])pole(x+s*.52,top+.369,front+.379,.229,.158,'!#fff8d8')
   }
 }
}
