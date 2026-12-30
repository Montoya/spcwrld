import { Shape } from 'three'
import { casting, outline } from '../src/moulding.js'
import { paint } from '../src/art.js'
import { classicHardware } from '../src/classic.js'

// Mouldings in mm, mechanical supports in metres. The screen materials are
// shared with the exhibit, so opening a kiosk needs no extra texture loads.
const half = Math.PI / 2, black = '#15151d', charcoal = '#30313b', grey = '#797a82'
const shell = '#d8d6cd', red = '#e22329', ink = '#191e5b'

function cross(c, x, y, z, radius) {
  const r = radius, a = r * .34
  const s = new Shape()
  s.moveTo(-a, r)
  for (let i = 0; i < 4; i++) {
    const cos = Math.cos(i * half), sin = Math.sin(i * half)
    const edge = (u,v) => s.lineTo(u * cos + v * sin, v * cos - u * sin)
    edge(a,r)
    edge(a,a)
    edge(r,a)
  }
  s.closePath()
  c.shape(x,y,z,s,3.8,.67,black)
  c.fine(() => {
    c.disk(x,y,z+3.8,1.4,.15,'#090b10',12)
    for (const i of [-1,1]) {
      c.plate(x+r*i*.69,y,z+3.8,3.7,1,.27,.45,'#42434b')
      c.plate(x,y+r*i*.69,z+3.8,1,3.7,.27,.45,'#42434b')
    }
  })
}

function button(c,x,y,z,color) {
  c.disk(x,y,z,6.1,.3,black,18)
  c.turn(x,y,z,[[5.6,.3],[5.6,2.6],[5.25,3.1],[4.9,3.3],[0,3.3]],color,20)
}

// DMG-01. The wide bezel has the same extended corner as the speaker side
// of the case. The six slanted slots are individually recessed in the face.
function dmgCasting() {
  const c = casting()
  const caseShape = outline(90,148,5,22)
  c.shape(0,0,-16,caseShape,15.9,3.1,'#bdbcb5',7)
  c.shape(0,0,-.2,outline(89,147,5,22),1.1,0,grey,6)
  c.shape(0,0,.55,caseShape,15.5,2.7,shell,7)
  c.shape(0,35,16,outline(76,56,3,11),.8,.29,'#62626e',6)
  c.plate(0,33.6,16.78,50.5,45.9,.35,.82,'#2f3520')
  c.plate(0,33.6,17.09,48.1,43.5,.3,.55,'#8b9655')
  c.disk(-32.2,42,16.8,1.54,.34,'#551422')
  cross(c,-25.5,-25,16,11.9)
  c.plate(25,-24,16,30,13.5,.38,6.7,'#bfbeb8',0,.45)
  for(const side of [-1,1]){
    button(c,25+7.63*side,-24+3.76*side,16.39,'#aa1749')
    c.plate(8.2*side,-49,16,13,4.25,1.9,2,grey,.6,.43)
  }
  c.fine(() => {
    // Speaker, power switch, side wheels, link port and headphone jack.
    for(let i=0;i<6;i++) {
      const x=14+4.58*i, y=-62.5+2.37*i
      c.plate(x,y,16.06,1.92,15,.13,.92,'#a8a7a5',0,.45)
      c.plate(x,y,16.2,1.05,13,.09,.5,'#45444b',0,.45)
    }
    c.plate(0,68.2,16.07,85,.78,.17,0,grey)
    for(const s of [-1,1]){
      c.plate(s*38.1,70,16.06,.68,3.6,.12,0,grey)
      c.disk(s*40,28,-4,5.9,4,black,20)
    }
    c.plate(-26,73,2,11,6,3,1.4,grey,.7,0,-half)
    c.plate(44.9,47,-4,6.5,11,.9,1.1,black,0,0,0,half)
    c.disk(0,-73.8,-3,3.2,1.15,charcoal,20,half)
    c.disk(0,-74.93,-3,2.3,.29,black,16,half)
  })
  return c.finish()
}
const dmg = dmgCasting()

function printing() {
  const mat = paint('95:dmg',720,1184,c=>{
    c.scale(8,8)
    c.textBaseline='middle'
    c.textAlign='center'
    c.fillStyle='#eeeeea'
    c.font='bold 1.56px Arial'
    c.fillText('DOT MATRIX WITH STEREO SOUND',51,14.5,39)
    c.fillText('BATTERY',12.9,35.8,8.9)
    for(const y of [13.8,15.1]){
      c.fillStyle=y===13.8?'#882654':ink
      c.fillRect(9,y,21,.55)
      c.fillRect(72,y,9,.55)
    }
    c.font='bold 4.2px Arial'
    c.fillText('Nintendo',17.8,71.7,22)
    c.font='italic bold 6.5px Arial'
    c.fillText('GAME BOY',43.5,70.9,28)
    c.font='bold 2.6px Arial'
    for(const [label,x,y] of [['SELECT',39,127.8],['START',55.4,127.8],['B',66,109.5],['A',81,102.1]]){
      c.save()
      c.translate(x,y)
      c.rotate(-.43)
      c.fillText(label,0,0)
      c.restore()
    }
  })
  mat.alphaTest=.34
  return mat
}

export function gameBoy(b,material) {
  b.round(0,1.02,0,.16,.02,.184,charcoal)
  b.round(0,1.066,-.043,.062,.087,.06,'#454654')
  b.round(0,1.113,-.03,.103,.17,.018,black,-.56)
  b.local(0,1.137,0,0,()=>{
    b.lod(9,()=>dmg(b),()=>{
      b.round(0,0,0,90,148,32,shell)
      b.box(0,35,16,76,56,1,grey)
    })
    b.panel(0,33.6,17.65,47,42.3,material)
    b.detail(5,()=>{
      b.panel(0,0,17.45,90,148,printing())
      b.pole(-32.2,42,17.3,2.1,.55,'!#ff2836',half)
    })
  },.0015,-.56)
}

// The original gray SHVC-027. The adapter encloses the cartridge stem
// already in the Super Famicom socket. Its U-shaped recess exposes the
// top of a Game Boy cartridge without assuming a retail label at the show.
function adapterCasting() {
  const c=casting(), plastic='#cacbcb'
  c.plate(0,111,-14,113,80,15,5,'#b1b2b4',2)
  c.plate(0,95,0,112,48,13,3,plastic,1.4)
  c.plate(0,134,1,57,34,1,1,black)
  c.plate(0,133.5,2,54,33,7,1.5,'#9a9b9b',.7)
  c.plate(0,127.5,9,45,18,.2,1.5,'#e5e2d6')
  const rim=new Shape()
  rim.moveTo(-56.5,72)
  rim.lineTo(-56.5,146)
  rim.quadraticCurveTo(-56.5,151,-51.5,151)
  rim.lineTo(-28,151)
  rim.lineTo(-28,124)
  rim.quadraticCurveTo(0,116,28,124)
  rim.lineTo(28,151)
  rim.lineTo(51.5,151)
  rim.quadraticCurveTo(56.5,151,56.5,146)
  rim.lineTo(56.5,72)
  rim.closePath()
  c.shape(0,0,1,rim,14,1.3,plastic,6)
  c.fine(()=>{
    c.plate(0,143,9,40,8,.4,4,'#8b8c8e')
    c.plate(0,87,15,59,20,.55,3,'#999a99')
    for(const s of [-1,1]){
      c.plate(40*s,111,15,.7,78,.23,0,grey)
      c.disk(50*s,115,15,2.3,.3,charcoal,12)
      c.disk(50*s,115,15.3,1.2,.21,grey,10)
      for(let j=0;j<6;j++){
        c.plate(54*s,143-3.6*j,14.6,4,1.15,.71,.4,'#a3a4a5')
        c.plate(24*s,147-2*j,9,4,1,.31,.3,'#77787b')
      }
    }
  })
  return c.finish()
}
const adapter=adapterCasting()

function adapterLabel() {
  return paint('95:super-game-boy',448,144,c=>{
    c.fillStyle='#d2d2cf'
    c.fillRect(0,0,448,144)
    c.fillStyle=charcoal
    c.font='italic bold 63px serif'
    c.fillText('Super',55,59,198)
    c.font='italic 900 62px Arial'
    c.fillText('GAME BOY',17,119,278)
    c.beginPath()
    c.arc(365,72,53,0,Math.PI*2)
    c.fill()
    c.fillStyle='#d2d2cf'
    for(const x of [-1,1])for(const y of [-1,1]){
      c.beginPath()
      c.ellipse(365+15*x,72+13*y,12,8,-.61,0,Math.PI*2)
      c.fill()
    }
  })
}

export function superGameBoy(b,kit) {
  // Raise the acrylic lid to clear the adapter and leave the wired pad
  // outside the cover, exactly as on the ordinary Super Famicom stands.
  classicHardware(b,(x,y,z,w,h,d)=>kit.cover(x,y,z,w,.255,d)).sfc()
  b.local(0,1.02,1.4064,0,()=>{
    b.lod(9,()=>adapter(b),()=>b.round(0,111,0,113,80,29,'#cacbcb'))
    b.detail(7,()=>b.panel(0,87,15.68,57,18,adapterLabel()))
  },.00152)
}

// The headset is mounted to the sliding carriage in place of a tabletop
// tripod. Keep both openings clear all the way through the foam eyeshade.
function viewerCasting() {
  const c=casting()
  c.plate(0,-16,-93,231,44,136,15,charcoal,7)
  c.plate(0,18,-95,238,47,137,14,red,7)
  c.plate(0,38,-54,169,10,65,5,'#bc151c',4)
  c.plate(0,41,-36,73,11,74,4,red,3)
  c.disk(0,49,-7,14,6,grey,20,-half)
  c.plate(0,55,-9,25,4,3,1,charcoal,.55,0,-half)
  c.plate(0,0,37,172,74,14,23,'#24242d',6)
  const rim=outline(175,81,30)
  rim.holes.push(outline(151,62,24))
  c.shape(0,0,48,rim,35,3.7,black,9)
  c.plate(0,-25,49,22,28,34,9,black,4)
  for (const s of [-1,1]){
    c.plate(32*s,3,51,56,36,3,4,'#080810')
    c.plate(32*s,3,54,50,30,1,3,'#62080f')
    c.plate(s*116,-7,-29,22,46,76,6,'#22232a',3)
    c.disk(s*123,-12,6,14,8,black,16,0,s*half)
    c.fine(()=>{
      for(let i=0;i<7;i++) c.plate(117*s,-20+i*5,46.6,15,2,1.55,.91,grey)
      c.plate(69*s,2,51,6,16,6,2,grey,1)
    })
  }
  return c.finish()
}

function padCasting() {
  const c=casting()
  const body=new Shape()
  body.moveTo(-33,16)
  body.lineTo(33,16)
  body.bezierCurveTo(68,38,97,13,83,-21)
  body.bezierCurveTo(94,-55,97,-105,82,-105)
  body.bezierCurveTo(63,-106,68,-73,59,-45)
  body.bezierCurveTo(53,-28,42,-29,31,-29)
  body.lineTo(-31,-29)
  body.bezierCurveTo(-42,-29,-53,-28,-59,-45)
  body.bezierCurveTo(-68,-73,-63,-106,-82,-105)
  body.bezierCurveTo(-97,-105,-94,-55,-83,-21)
  body.bezierCurveTo(-97,13,-68,38,-33,16)
  c.shape(0,0,-15,body,29,9,black,8)
  c.plate(0,-27,-24,67,69,36,4,charcoal,3)
  for(const s of [-1,1]){
    c.plate(44*s,-6,11,85,49,5,24,charcoal,1,.29*s)
    cross(c,60*s,0,16,11)
    button(c,24*s,-14,16,s<0?'#a4a4ac':red)
    button(c,38*s,-8,16,s<0?'#a4a4ac':red)
  }
  c.plate(0,8,14,20,4,2,2,grey)
  return c.finish()
}

function cordCasting() {
  const c=casting()
  c.tube([[0,1.077,.299],[0,1.069,.238],[.082,.984,.203],
    [.15,.94,.195],[.18,1.054,.216],[.116,1.365,.308],[.113,1.437,.317]],.004,black,26)
  return c.finish()
}
const viewer=viewerCasting(), pad=padCasting(), cord=cordCasting()

function controls(b,material) {
  b.local(0,1.467,.319,0,()=>{
    b.lod(10,()=>viewer(b),()=>{
      b.round(0,13,-24,240,58,136,red)
      b.round(0,-16,-24,230,42,130,black)
      b.round(0,0,58,175,81,42,black)
    })
    b.detail(10,()=>{
      for(const x of [-32,32]) b.panel(x,3,55.3,46,26.83,material)
    })
  },.001)
  b.local(0,1.068,.322,0,()=>{
    b.lod(8,()=>pad(b),()=>{
      b.round(0,-6,0,171,53,32,charcoal)
      for (const x of [-73,73]) b.round(x,-50,0,28,100,25,black)
    })
  },.0012,-1.19)
  b.detail(8,()=>cord(b))
}

function illuminatedSign() {
  const mat=paint('95:vb-lamp',768,256,(c,w,h)=>{
    c.beginPath()
    c.roundRect(0,0,w,h,126)
    c.clip()
    const lamp=c.createRadialGradient(384,128,8,384,128,410)
    lamp.addColorStop(0,'#ff5626')
    lamp.addColorStop(.65,'#dd180e')
    lamp.addColorStop(1,'#56050a')
    c.fillStyle=lamp
    c.fillRect(0,0,w,h)
    c.fillStyle='#fff194'
    c.textAlign='center'
    c.font='900 136px Arial, sans-serif'
    c.shadowBlur=20
    c.shadowColor='#ffbf26'
    c.fillText('VIRTUAL BOY',384,175,595)
    c.fillStyle='#fff5e82d'
    c.fillRect(0,34,w,11)
  })
  mat.alphaTest=.45
  return mat
}

const verticalTitles={
  'bound-high':'バウンドハイ！',
  'wario-land':'ワリオランド',
  'dimension-war':'ＳＤガンダム'
}
function placard(game) {
  const label=verticalTitles[game.id]||game.jp||game.title
  return paint('95:vb:'+label,192,560,(c,w,h)=>{
    c.fillStyle='#fdf8ec'
    c.fillRect(0,0,w,h)
    c.fillStyle='#af191e'
    c.fillRect(0,0,w,60)
    c.fillStyle='#fff2e5'
    c.textAlign='center'
    c.font='900 31px Arial'
    c.fillText('VIRTUAL BOY',w/2,40,167)
    c.fillStyle=black
    c.textBaseline='middle'
    const chars=Array.from(label.replaceAll(' ',''))
    const pitch=Math.min(75,450/chars.length)
    c.font='900 '+pitch*.94+'px "Hiragino Kaku Gothic ProN",sans-serif'
    chars.forEach((letter,i)=>{
      c.save()
      c.translate(w/2,303+(i-(chars.length-1)/2)*pitch)
      if(letter==='ー') c.rotate(half)
      c.fillText(letter,0,0)
      c.restore()
    })
  })
}

// Dengeki Super Famicom, Jan. 1996 p.46 shows the row of illuminated
// headers and white title cards. Structure below the crowd is inferred
// from Japanese in-store demo hardware (Yahoo! Japan s1000784222).
export function virtualBoy(b,material,game) {
  b.round(0,.048,-.015,.66,.096,.85,black)
  b.round(0,.123,-.131,.457,.17,.493,charcoal)
  b.round(0,.54,-.136,.328,.731,.345,black)
  b.round(0,.911,-.106,.34,.068,.43,charcoal)
  b.round(0,1.357,-.131,.155,.891,.166,black)
  for(const x of [-.106,.106]){
    b.pole(x,1.372,-.109,.04,.914,'#97969c')
    b.pole(x,1.733,-.109,.047,.177,charcoal)
    b.pole(x,.558,.04,.031,.683,'#545460')
  }
  b.round(0,1.324,-.104,.269,.187,.242,charcoal)
  b.round(0,1.339,.149,.123,.083,.316,black)
  b.round(0,1.389,.302,.088,.1,.083,charcoal)
  b.round(0,.93,.23,.245,.057,.328,black)
  b.round(0,.984,.305,.157,.107,.147,charcoal)
  b.round(0,1.012,.343,.218,.023,.168,black,-.38)
  controls(b,material)

  b.round(0,1.866,-.107,.363,.196,.097,black)
  for(const x of [-.171,.171]) b.pole(x,1.866,-.107,.196,.096,black,half)
  b.panel(0,1.866,-.056,.512,.171,illuminatedSign())
  b.round(0,1.992,-.11,.211,.068,.047,black)
  b.panel(0,1.992,-.085,.183,.048,paint('95:vb-brand',320,84,(c,w,h)=>{
    c.fillStyle=black
    c.fillRect(0,0,w,h)
    c.fillStyle='#ff553a'
    c.font='bold 64px Arial'
    c.textAlign='center'
    c.fillText('Nintendo',160,64,304)
  }))
  b.round(-.215,1.388,-.152,.268,.038,.043,charcoal)
  b.local(-.323,1.389,-.121,.27,()=>{
    b.round(0,0,0,.197,.544,.041,black)
    b.panel(0,0,.022,.177,.516,placard(game))
  })
}
