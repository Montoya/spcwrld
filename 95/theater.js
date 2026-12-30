import {paint, sign, white, ink} from '../src/art.js'
import {rigging} from '../src/rigging.js'

// Official Guidebook, 会場配置図, left leaf (scan 12). The 24 November
// lecture space has five straight banks of 10 + 9 + 9 + 7 rows, and two
// angled wings of 30 rows. The plan gives 1,400 seats, not individual
// chair positions. Leave a little space beside the two front PA stacks.
export const screen = {x:-40.5, y:4.65, z:-50.25, width:10.6}
const breaks = [10, 19, 28]
export const seats = Array.from({length:35}, (_, row) => ({
  x:screen.x,
  z:-39.2 + .965 * (row + breaks.filter(i => i <= row).length),
  label:String(row + 1).padStart(2, '0')
}))

function audience(b) {
  const {local, box, block, stop, detail, shadow} = b
  const pitch = .46
  const steel = '#9ca7b8'
  const info = row => ({key:'theater', title:'Lecture hall', row})
  // All chairs share the builder's instanced boxes and vertex colours.
  // Keep the dark silhouettes, even when the steel tubing fades at range.
  function chairs(n) {
    shadow(0, 0, n*pitch*1.37, 1.12, .032)
    for (let i=0; i<n; i++) {
      const x = (i-(n-1)/2)*pitch
      box(x,.455,0,.425,.075,.409,'#354974')
      box(x,.728,.211,.425,.267,.055,'#26385c',.1)
      for (const side of [-.186, .186]) {
        box(x+side,.397,.148,.023,.788,.025,steel,.16)
        detail(15, () => {
          box(x+side,.223,-.165,.024,.43,.024,steel,.21)
          box(x+side,.415,0,.029,.03,.406,steel)
        })
      }
    }
  }
  // Offset the middle block half a chair so every viewing position
  // sits over a cushion on the screen's centreline.
  for (const x of [-8.04, -4.02, -pitch/2, 4.02, 8.04]) {
    seats.forEach(({z}, row) => {
      local(x,0,z,0,() => chairs(6))
      stop(x,z,info(row),2.75)
    })
    let start = 0
    for (const end of [...breaks, seats.length]) {
      const front = seats[start].z, back = seats[end-1].z
      block(x,(front+back)/2,6*pitch,back-front+.56)
      start = end
    }
  }
  for (const side of [-1,1]) {
    const x = side*12
    for (let i=0; i<30; i++) {
      const t = i/29
      const z = -39.2 + 35.7*t
      local(x,0,z,side*Math.PI/6,() => chairs(i<5 ? 5 : 6))
      stop(x,z,info(Math.round(t*(seats.length-1))),2.54)
    }
    // Axis-aligned banks keep both side aisles and cross-aisles walkable.
    block(x,-21.35,2.62,37.43)
  }
  for (const x of [-4.02,0,4.02]) stop(x,-46.17,info(0),4.5)
}

// Original standby slide, using the orbital motif of the guide cover.
// The archival player replaces this exact rectangle when a visitor sits.
function titleSlide() {
  return paint('show-95-lecture',1280,720,(c,w,h) => {
    const g = c.createRadialGradient(640,376,25,640,370,694)
    g.addColorStop(0,'#244f98')
    g.addColorStop(.72,'#122857')
    g.addColorStop(1,'#081535')
    c.fillStyle = g
    c.fillRect(0,0,w,h)
    c.save()
    c.translate(640,352)
    c.rotate(-.26)
    c.strokeStyle='#e8cc7c'
    c.lineWidth=2
    c.beginPath()
    c.ellipse(0,0,602,277,0,0,2*Math.PI)
    c.stroke()
    for (const [t,color] of [[.55,'#ffd35d'],[2.65,'#45cf98'],[4.3,'#ff6968']]) {
      c.fillStyle=color
      c.beginPath()
      c.arc(Math.cos(t)*602,Math.sin(t)*277,13,0,2*Math.PI)
      c.fill()
    }
    c.restore()
    c.textAlign='center'
    c.fillStyle='#ffe6ac'
    c.font='bold 37px Barlow,sans-serif'
    c.fillText('第7回初心会ソフト展示会',640,235)
    c.fillStyle=white
    c.font='bold 88px "Hiragino Mincho ProN",serif'
    c.fillText('山内溥社長 講演会',640,365,926)
    c.font='bold 39px Barlow,sans-serif'
    c.fillText('HIROSHI YAMAUCHI    /    OPENING REMARKS',640,438)
    c.fillStyle='#ffe6ac'
    c.font='bold 30px Barlow,sans-serif'
    c.fillText('幕張メッセ     1995.11.24',640,517)
  })
}

// The stage location and the angled pair at its sides follow the plan.
// Jugemu 10 (Feb 1996), p. 65 shows the white lectern, twin black
// microphones and blue backdrop. Lighting, drapes and rig are interpreted.
function stage(b,halo) {
  const {local,box,panel,pole,rod,block,shadow} = b
  const {truss,tower} = rigging(b)
  const black='#161927', steel='#a2aab6', brass='#c5a067'
  const {width,y} = screen
  const height=width*9/16
  box(0,.369,1.69,14.42,.738,4.55,'#202654')
  box(0,.749,1.69,14.52,.064,4.58,'#8a444a')
  box(0,.692,3.971,14.42,.026,.024,brass)
  box(0,4.7,-.54,15.35,9.4,.2,'#20203a')
  block(0,1.69,15.38,4.68)
  box(0,y,-.18,width+.35,height+.35,.3,black)
  panel(0,y,0,width,height,titleSlide())
  box(0,8.31,-.04,11.96,.91,.13,black)
  panel(0,8.31,.03,11.8,.81,sign('第７回 初心会ソフト展示会',white,ink,14.6))
  // Pair of short stairs and tall, pleated curtains behind the lectern.
  for (const side of [-1,1]) {
    for (let i=0; i<3; i++) {
      const h=.195*(3-i)
      box(side*6.18,h/2,4.14+i*.343,1.72,h,.344,'#70343e')
      box(side*6.18,h,4.296+i*.343,1.73,.021,.048,brass)
    }
    block(side*6.18,4.49,1.73,1.04)
    box(side*6.14,4.31,-.264,1.42,7.12,.16,'#c3d0e8')
    for (let i=0; i<7; i++) {
      const edge = side*(6.92+i*.125)
      pole(edge,5.04,-.216+.04*(i%2),.18,8.52,i%2?'#292849':'#40416a')
    }
    tower(side*7.92,.01,9.2,-.15,.19,11,.06)
    block(side*7.92,-.15,.54,.52)
    // The plan depicts these standing at an angle, well clear of the stage.
    local(side*10.72,0,5.76,-side*.32,() => {
      shadow(0,0,3.45,2.6)
      box(0,.12,0,1.63,.22,1.36,black)
      for (const h of [.95,2.4]) {
        box(0,h,0,1.4,1.43,1.14,'#292932')
        box(0,h,.575,1.29,1.31,.03,black)
        pole(0,h-.112,.608,.849,.053,'#2b2d39',Math.PI/2)
        pole(0,h-.112,.635,.375,.039,'#21222e',Math.PI/2)
        box(0,h+.445,.609,.75,.129,.032,'#44434c')
      }
    })
    block(side*10.72,5.76,2.01,1.87)
  }
  truss(0,9.48,-.15,16.22)
  for (let i=-4; i<=4; i++) {
    const x=i*1.72
    rod([x,9.7,.01],[x,9.338,.83],.075,steel)
    pole(x,9.12,.776,.37,.48,black,.38)
    pole(x,8.896,.686,.309,.03,'!#fff3dc',.38)
    halo(x,8.815,.678,1.3)
  }
  // Offset so the microphone never crosses the bottom of the projection.
  local(-6.05,.78,2.14,0,() => {
    box(0,.043,0,1.26,.086,.76,steel)
    box(0,.571,0,1.13,1.035,.631,'#edeff6')
    box(0,1.096,0,1.303,.093,.813,white)
    for (const s of [-1,1]) {
      const x=s*.119
      pole(x,1.153,.23,.102,.035,black)
      pole(x,1.293,.23,.023,.247,black)
      rod([x,1.415,.23],[x,1.506,.16],.024,black)
      rod([x,1.506,.16],[x,1.566,.039],.024,black)
      rod([x,1.566,.039],[x,1.596,-.112],.064,black)
    }
  })
}

export function theater(b,halo) {
  b.local(screen.x,0,0,0,() => {
    b.floor(0,-24,27,46,'#49536a',.014)
    b.local(0,0,screen.z,0,() => stage(b,halo))
    audience(b)
  })
}
