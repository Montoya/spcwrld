import {paint} from '../src/art.js'

// The rail card in Bad Influence! (1:15) and Game Zero (3:17).
// The small type was illegible, so the captions identify the hardware.
const ink='#222131', rule='#766e8d', paper='#fffefb'
const wine='#872140', cobalt='#155199', red='#e52032'
const blue='#1264de', green='#009a68', yellow='#ffce14'

function text(c,s,x,y,size,width,color=ink){
  c.fillStyle=color
  c.font='bold '+size+'px Barlow, "Hiragino Kaku Gothic ProN", sans-serif'
  c.fillText(s,x,y,width)
}

function shade(c,x,y,u,v,...colors){
  const g=c.createLinearGradient(x,y,u,v)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  return g
}

function finish(c,fill,stroke=ink,width=1.4){
  c.fillStyle=fill
  c.fill()
  if(stroke){
    c.strokeStyle=stroke
    c.lineWidth=width
    c.stroke()
  }
}

function oval(c,x,y,rx,ry,...colors){
  c.beginPath()
  c.ellipse(x,y,rx,ry,0,0,2*Math.PI)
  finish(c,...colors)
}

function button(c,x,y,r,color,legend){
  oval(c,x,y+1,r+1.9,r+2,'#454450',ink)
  oval(c,x,y-1,r,r,shade(c,x,y-r,x+3,y+r,'#fff9dd',color,color,color,'#0004'),ink)
  if(legend)text(c,legend,x,y-1,1.3*r,1.4*r,paper)
}

function directions(c,x,y,r,keys){
  c.save()
  c.translate(x,y)
  if(!keys){
    oval(c,0,0,1.22*r,1.22*r,shade(c,0,-r,0,r,'#747682','#e8e9ed'),'#656371')
    c.beginPath()
    for(let i=0;i<4;i++){
      c.lineTo(-r*.34,-r)
      c.lineTo(r*.34,-r)
      c.lineTo(r*.34,-r*.34)
      c.rotate(Math.PI/2)
    }
    c.closePath()
    finish(c,shade(c,0,-r,0,r,'#9c9ea4','#616470','#393b4b'),ink,2.5)
    oval(c,0,0,r*.19,r*.19,'#454554','#91919c')
  }
  for(let i=0;i<4;i++){
    const top=-r*.67
    if(keys)button(c,0,top,r*.4,yellow)
    c.beginPath()
    c.moveTo(0,top-r*.19)
    c.lineTo(r*.15,top+r*.10)
    c.lineTo(-r*.15,top+r*.10)
    finish(c,keys?'#784912':'#dddde0',null)
    c.rotate(Math.PI/2)
  }
  c.restore()
}

function stick(c,x,y,squash=1){
  c.save()
  c.translate(x,y)
  c.scale(1,squash)
  oval(c,0,0,40,40,shade(c,0,-40,0,40,'#686675','#c7c8d2','#fafaf4'),'#5d5966',2)
  c.beginPath()
  for(let i=0;i<8;i++)c.lineTo(30*Math.cos(i*Math.PI/4),30*Math.sin(i*Math.PI/4))
  c.closePath()
  finish(c,shade(c,0,-30,0,25,'#20212b','#646573'))
  const h=22/squash
  c.beginPath()
  c.moveTo(-11,7)
  c.lineTo(-6,-h)
  c.lineTo(6,-h)
  c.lineTo(11,7)
  finish(c,shade(c,-10,0,10,0,'#9898a2',paper,'#656474'))
  oval(c,0,-h+4,19,17,'#9999a4')
  oval(c,0,-h,19,17,shade(c,0,-h-17,0,-h+17,paper,'#bebec6'))
  for(const r of [5,10,15])oval(c,0,-h,r,r*.9,'transparent','#91919b',1)
  c.restore()
}

function pad(c){
  // The two shoulders sit behind a continuous shell with three tapered grips.
  for(const x of [216,456]){
    c.beginPath()
    c.roundRect(x-41,111,82,29,13)
    finish(c,shade(c,x,111,x,132,'#bdbac5','#434454'))
  }
  c.fillStyle='#535465'
  c.fillRect(331,76,10,24)
  for(const y of [84,88,92])c.fillRect(327,y,18,3)
  const contour=[
    [365,94,390,98,407,104],[412,106,414,115,419,117],
    [460,121,489,118,511,149],[521,164,519,181,526,208],
    [535,247,527,299,514,320],[505,335,490,332,484,317],
    [474,293,465,263,459,245],[457,236,443,239,420,242],
    [402,245,395,252,392,267],[383,309,373,360,352,379],
    [343,387,329,387,320,379]
  ]
  c.beginPath()
  c.moveTo(336,94)
  for(const edge of contour)c.bezierCurveTo(...edge)
  for(let i=contour.length-2;i>=0;i--){
    const [a,b,d,e]=contour[i], previous=contour[i-1]
    c.bezierCurveTo(672-d,e,672-a,b,previous?672-previous[4]:336,previous?previous[5]:94)
  }
  c.closePath()
  c.save()
  c.shadowColor='#191d3940'
  c.shadowOffsetY=4
  c.shadowBlur=4
  finish(c,shade(c,317,95,351,390,'#eeeeec','#c2c3cb','#b1b2bb','#848895'),ink,2.6)
  c.restore()
  c.save()
  c.clip()
  for(const x of [177,336,495]){
    const g=c.createRadialGradient(x-7,254,6,x,263,84)
    g.addColorStop(0,'#ffffff66')
    g.addColorStop(1,'#ffffff00')
    c.fillStyle=g
    c.fillRect(x-84,179,168,168)
  }
  c.lineWidth=8
  c.strokeStyle='#fff6'
  c.stroke()
  c.restore()
  text(c,'Nintendo',336,124,17,78,'#666575')
  directions(c,215,183,31,false)
  directions(c,468,170,34,true)
  button(c,412,187,16,green,'B')
  button(c,442,211,16,blue,'A')
  button(c,336,190,15,red)
  text(c,'START',336,190,8,25,paper)
  stick(c,336,259)
}

function details(c){
  c.fillStyle=wine
  c.fillRect(25,25,141,85)
  c.fillRect(25,350,141,76)
  c.fillStyle=cobalt
  c.fillRect(506,350,141,76)
  directions(c,95,388,28,false)
  directions(c,576,388,31,true)
  text(c,'十字キー',95,443,19,125)
  text(c,'Cボタン',576,443,19,125)

  c.save()
  c.translate(68,68)
  for(let i=0;i<8;i++){
    c.beginPath()
    c.moveTo(0,-39)
    c.lineTo(6,-29)
    c.lineTo(-6,-29)
    finish(c,paper,null)
    c.rotate(Math.PI/4)
  }
  c.scale(.59,.59)
  stick(c,0,4)
  c.restore()
  text(c,'3D',135,55,29,47,paper)
  text(c,'スティック',134,81,15,53,paper)
  for(const [y,t,bg,fg] of [[25,'A','#fff1a4',blue],[70,'B','#cceba6',green]]){
    c.fillStyle=bg
    c.fillRect(506,y,141,40)
    button(c,530,y+20,14,fg,t)
    text(c,t+'ボタン',597,y+20,19,82)
  }

  // Profile of the stick and the trigger on the rear of the center grip.
  stick(c,239,402,.48)
  text(c,'3Dスティック',239,443,18,124)
  c.beginPath()
  c.moveTo(389,374)
  c.quadraticCurveTo(433,355,477,374)
  c.lineTo(464,420)
  c.lineTo(402,420)
  c.closePath()
  finish(c,shade(c,389,390,473,390,'#777789','#f4f3f3','#9293a3'))
  c.beginPath()
  c.roundRect(412,376,42,33,8)
  finish(c,shade(c,415,376,415,409,'#494957','#83848c','#535560'),ink,2)
  text(c,'Z',433,392,21,23,paper)
  text(c,'Zボタン（裏側）',433,443,18,128)
}

export function controlsCard(){
  return paint('95:controls-card',672,480,(c,w,h)=>{
    c.lineJoin='round'
    c.textAlign='center'
    c.textBaseline='middle'
    c.fillStyle=paper
    c.fillRect(0,0,w,h)
    c.lineWidth=3
    c.strokeStyle=rule
    c.strokeRect(10,10,w-20,h-20)
    c.strokeStyle=red
    c.strokeRect(193,34,290,43)
    c.strokeStyle=ink
    c.lineWidth=2
    c.strokeRect(189,30,290,43)
    text(c,'コントローラ',276,52,26,149)
    text(c,'64',373,52,33,38,red)
    text(c,'各部の名称',433,52,16,71)
    details(c)
    pad(c)
    function leader(label,x,y,width,tx,ty,elbow){
      const left=x<336, edge=x+(left?1:-1)*width/2
      text(c,label,x,y,18,width)
      c.beginPath()
      c.moveTo(2*x-edge,y+13)
      c.lineTo(edge,y+13)
      if(elbow)c.lineTo(...elbow)
      c.lineTo(tx,ty)
      c.strokeStyle=ink
      c.lineWidth=1.65
      c.stroke()
      oval(c,tx,ty,3.2,3.2,ink,paper,1)
    }
    leader('Lボタン',217,90,78,231,115)
    leader('Rボタン',455,90,78,441,115)
    leader('スタートボタン',85,142,117,316,185,[268,130])
    leader('十字キー',75,196,90,181,188)
    leader('3Dスティック',85,271,117,297,260)
    leader('Cボタン',593,141,91,507,166)
    leader('Aボタン',593,202,91,461,215)
    leader('Bボタン',593,266,91,412,208,[414,251])
  })
}
