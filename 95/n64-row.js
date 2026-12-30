import {paint,sign} from '../src/art.js'
import {transfer} from '../src/graphics.js'
import {controlsCard} from './controls-card.js'
import {n64Logo,picture} from './printing.js'
import {marioTitle} from './footage.js'

const dark='#24252e',trim='#b8b9bb',paper='#f7f5ee',white='#ffffff'
const half=Math.PI/2

// The large signs on the console pedestals are bilingual. The completion
// figure and layout follow the reports. The small print is a reconstruction.
function softwareCard(game){
 const mario=game.id==='mario-64'
 const jp=mario?[
   'マリオが３次元の世界で大冒険！',
   '３Ｄスティックの倒し方に合わせて',
   '歩いたり、走ったり、自由に方向を',
   '変えたりできます。ジャンプを使って',
   '広いコースを探検してみましょう。'
 ]:[
   'カービィといっしょに立体コースへ！',
   '３Ｄスティックで進む方向を決め、',
   'チェック模様の坂をすべり降ります。',
   '対戦ではライバルをステージの外に',
   '押し出しましょう。'
 ]
 const en=mario?[
   'Explore a three-dimensional world with Mario.',
   'Tilt the control stick gently to walk, or push it',
   'further to run. Jump to reach new places.'
 ]:[
   'Guide Kirby down a checkered slope with the',
   'control stick. In the four-player match, try to',
   'knock your opponents out of the arena.'
 ]
 return paint('95-software:'+game.id,600,428,(c,w,h)=>{
   c.fillStyle=white;c.fillRect(0,0,w,h)
   c.fillStyle='#201d23';c.fillRect(14,14,336,64)
   c.fillStyle='#58805b';c.fillRect(350,14,236,64)
   c.textBaseline='middle';c.textAlign='left'
   c.fillStyle=white;c.font='bold 42px sans-serif'
   c.fillText('完成度：'+(mario?'50':'20')+'％',29,48,305)
   c.font='bold 29px sans-serif';c.fillText('任天堂株式会社',367,47,202)
   c.fillStyle='#1b1921';c.font='bold 32px sans-serif'
   jp.forEach((line,i)=>c.fillText(line,22,108+39*i,556))
   c.fillStyle='#79695a';c.fillRect(21,295,558,2)
   c.font='600 24px Arial, sans-serif'
   en.forEach((line,i)=>c.fillText(line,22,322+34*i,556))
 },true)
}

// The cartridge in the working unit at 3:17 in Game Zero's tape is much
// taller than the loose cartridge in the hardware showcase at 0:43.
export function sampleCart(b,tall){
 const h=tall?.167:.103
 b.round(0,h/2,0,.117,h,.022,'#aaa9b1')
 b.detail(9,()=>{
   for(const side of [-1,1])b.box(.049*side,h/2,.011,.004,h-.014,.002,'#8d8c96')
   b.round(0,h-.043,.012,.077,.072,.003,'#111116')
   b.panel(0,h-.045,.014,.058,.05,n64Logo())
   b.panel(0,h-.022,.0144,.062,.009,transfer('n64-word',white))
 })
}

function pedestal({b,kit},game){
 const {local,box,round,panel,lod,shadow}=b
 local(-.284,0,1.316,0,()=>{
   shadow(0,0,.98,.88)
   box(0,.333,0,.454,.634,.366,'#b4b5b9')
   box(0,.659,0,.476,.018,.384,paper)
   box(0,.851,-.192,.453,.405,.019,paper)
   local(0,1.171,-.151,0,()=>{
     box(0,0,0,.556,.403,.019,trim)
     panel(0,0,.01,.55,.392,softwareCard(game))
   },1,-.285)
   lod(10,()=>{
     kit.console64(0,.663,0,1.42,false,false)
     local(0,.779,-.051,0,()=>sampleCart(b,true))
     kit.cover(0,.668,0,.441,.3,.341)
     shadow(0,0,.62,.448,.6685)
   },()=>{
     round(0,.719,0,.368,.102,.27,dark)
     box(0,.852,-.051,.117,.164,.022,trim)
   })
 })
}

// Bad Influence! at 1:09 shows a second, much lower diagram on the rail,
// a wired pad and a backless seat. Keep the aisle clear behind the seat.
function playerPlace({b,kit}){
 const {box,local,pole,panel,rod,shadow,detail,block}=b
 const x=.246
 box(x,.418,1.86,.035,.804,.034,trim)
 local(x,.993,1.78,0,()=>{
   box(0,0,0,.454,.329,.012,dark)
   panel(0,0,.0065,.448,.32,controlsCard())
 },1,-.4)
 box(x,.724,1.887,.29,.154,.022,'#d3d2cd')
 local(x,.744,1.988,0,()=>{
   kit.pad(0,0,0,.067,-.51)
   detail(9,()=>{
     for(const side of [-1,1]){
       rod([side*.058,-.029,-.092],[side*.058,-.029,.018],.012,trim)
       pole(side*.058,-.02,.018,.012,.03,trim)
     }
     const points=[[0,.102,-.06],[-.1,.108,-.067],[-.17,.04,-.065],[-.17,-.134,-.095],[-.1,-.248,-.154],[0,-.27,-.128]]
     for(let i=1;i<points.length;i++)rod(points[i-1],points[i],.008,dark)
   })
 })
 shadow(0,2.408,1.12,1.03)
 pole(0,.497,2.408,.412,.065,'#3c424f')
 pole(0,.454,2.408,.366,.024,trim)
 for(const side of [-1,1]){
   const u=side*.141
   box(u,.244,2.408,.03,.415,.03,trim)
   box(u,.034,2.125,.031,.035,1.046,trim)
 }
 block(0,2.4,.425,.5)
}

export function monitorRow(ctx,n,g,lane,slides){
 const {b,crt,station}=ctx
 const {box,panel,local,pole,rod,shadow,block}=b
 const pitch=1.34,length=pitch*n,tube=.88,ledge=1.398
 const mario=g.id==='mario-64'
 const english=(mario?'SUPER MARIO 64':'KIRBY BOWL 64')+' (temporary)'
 // The CRTs sit on a continuous ledge. Between them only the thin sloped
 // braces and rear lattice extend above the ledge, leaving the top open.
 box(0,.706,.504,length,1.362,1.008,'#343641')
 box(0,.069,.507,length,.099,1.018,dark)
 box(0,ledge-.011,.522,length,.022,1.044,trim)
 box(0,1.771,.095,length,.746,.19,'#424450')
 shadow(0,.97,length*1.35,3.98)
 block(0,.941,length,1.882)
 for(let i=0;i<=n;i++){
   const u=(i-n/2)*pitch
   box(u,.711,1.014,.017,1.37,.018,trim)
   rod([u,ledge,1.018],[u,2.14,.192],.016,trim)
   if(i===n)break
   local(u+pitch/2,0,0,0,()=>{
     const title=mario&&(i+lane)%3===1
     const mat=title?picture({...g,id:marioTitle}):slides[(i+lane)%slides.length]
     const screen=crt(0,ledge+.4725*tube,.987,tube,g,false,mat)
     if(title)screen.id=marioTitle
     box(0,2.32,.93,1.083,.182,.097,dark)
     panel(0,2.36,.98,1.084,.102,sign(g.jp+'（仮称）',paper,'#16151a',10.6))
     panel(0,2.269,.98,1.081,.079,sign(english,'#16151a',paper,13.7))
     box(.316,1.22,1.017,.541,.098,.014,paper)
     panel(.316,1.22,1.025,.515,.075,transfer('n64-word'))
     // The broadcasts show gaps between plinths. The exact spacing and
     // which screens were idle are estimates.
     if(i%3!==2)pedestal(ctx,g)
     playerPlace(ctx)
     station(0,1.92,g,'n64',1.45,screen.id)
   })
 }
 rod([-length/2,.805,1.86],[length/2,.805,1.86],.044,paper)
 for(const side of [-1,1]){
   const end=side*length/2
   rod([end,.805,1.86],[end,.805,1.02],.044,paper)
   pole(end,.41,1.86,.034,.787,trim)
   local(end,0,.504,side*half,()=>{
     box(0,.697,0,1.004,1.36,.026,'#363843')
     panel(0,.908,.015,.696,.596,n64Logo())
     panel(0,.432,.015,.836,.121,transfer('n64-word',white))
   })
 }
}
