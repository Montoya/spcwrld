import {xbandSite,xbandPose} from './plan.js'
import { paint, sign, white } from '../src/art.js'
import { classicHardware } from '../src/classic.js'

const half = Math.PI/2
const black = '#151421', violet = '#4a347a', dark = '#302153', gold = '#f9b04d'

// Jugemu 10, p. 65. A high white lightbox with an X in the middle and
// warm bulbs underneath. The displays below the crowd are interpretive.
function marquee() {
  return paint('95:xband-header',1536,320,(c,w,h)=>{
    c.fillStyle='#fff6de'
    c.fillRect(0,0,w,h)
    c.fillStyle=black
    c.textAlign='center'
    for(const side of [-1,1]){
      c.save()
      c.translate(w/2,27)
      c.scale(side,1)
      c.beginPath()
      c.moveTo(-164,0)
      c.quadraticCurveTo(31,49,132,180)
      c.quadraticCurveTo(-98,42,-133,37)
      c.fill()
      c.restore()
    }
    c.font='900 82px Barlow,sans-serif'
    c.fillText('XBAND',w/2,277,341)
    c.font='bold 45px sans-serif'
    c.fillText('通信対戦',259,175,291)
    c.fillText('スーパーファミコン',1277,175,382)
    for(const s of [-1,1]){
      c.fillStyle='#b0312f'
      c.fillRect(w/2+396*s-5,68,10,184)
    }
  })
}

function connection() {
  // A schematic on both screens, independent of any software listing.
  return paint('95:xband-diagram',640,480,(c,w,h)=>{
    c.fillStyle='#14142d'
    c.fillRect(0,0,w,h)
    c.textAlign='center'
    c.fillStyle=gold
    c.font='900 69px Barlow,sans-serif'
    c.fillText('XBAND',320,89)
    c.fillStyle=white
    c.font='bold 32px sans-serif'
    c.fillText('電話回線で対戦',320,146)
    for (const x of [118,522]){
      c.fillRect(x-47,218,94,88)
      c.fillStyle=violet
      c.fillRect(x-31,190,62,53)
      c.fillStyle=black
      c.fillRect(x-16,179,32,12)
      c.fillRect(x-29,289,58,8)
      c.fillStyle=white
      c.font='bold 23px Barlow,sans-serif'
      c.fillText('SUPER FAMICOM',x,343,172)
    }
    c.fillStyle=gold
    for(let i=0;i<13;i++){
      const size=9+39*Math.abs(Math.sin(i*.94))
      c.fillRect(184+i*22,263-size/2,9,size)
    }
    c.font='bold 31px Barlow,sans-serif'
    c.fillText('DIAL-UP    /    HEAD-TO-HEAD PLAY',320,420,554)
  })
}

// Guide p. 32, pre-release unit. Model the projecting cartridge edge,
// recessed card bay, three indicators and telephone plug in millimetres.
function modem(b, cartridge) {
  const {round,box,panel,detail}=b
  round(0,21,0,112,49,26,violet)
  round(0,23,13,61,6,1.5,dark)
  round(0,72,0,138,74,34,violet)
  round(0,109,0,83,17,11,black)
  if(cartridge){
    round(0,130,0,109,43,16,'#b6b6b6')
    round(0,131,8,84,26,1,'#cbc9c4')
  }
  round(-49,72,17,39,65,5,'#503885')
  box(46,72,17,45,52,2,dark)
  round(51,72,18,36,48,3,'#402d69')
  box(-74,73,0,13,9,8,'#c0b6a6')
  for(let i=0;i<3;i++)box(-39,59+i*13,19.7,6,1.9,1,i===2?'!#eeb047':black)
  detail(8,()=>{
    for(let i=0;i<5;i++)box(-4,47+12.5*i,17.2,50,.8,.52,dark)
    box(-4,72,18,21,21,1,dark)
    for(const t of [-1,1])box(-4,74,18.8,18,1.72,.4,white,0,0,t*.59)
    panel(-4,65,18.9,15,4.9,sign('BAND',dark,white,3))
  })
}

export function xband({b,kit,crt,halo}) {
  const {local,box,round,panel,pole,shadow,block,detail,rod}=b
  // The modem with a cartridge is taller than the standard SHVC cover.
  const display=classicHardware(b,(x,y,z,w,h,d)=>kit.cover(x,y,z,w,.377,d))
  local(xbandSite.x+1.26,0,xbandSite.z,-half,()=>{
    shadow(0,1.5,8.2,4.9)
    box(0,1.98,.127,6.81,3.96,.254,black)
    box(0,.486,1.59,6.54,.954,2.47,black)
    box(0,.978,1.59,6.58,.06,2.5,'#a4a3a6')
    box(0,.81,2.836,6.54,.081,.032,violet)
    box(0,.102,2.836,6.54,.094,.032,dark)
    panel(0,.497,2.847,2.38,.45,sign('XBAND',black,white,5.29))
    block(0,1.42,6.82,2.84)

    box(0,3.41,.47,6.79,1.21,.86,black)
    panel(0,3.41,.906,6.49,1.13,marquee())
    box(0,2.706,.87,6.84,.235,.342,'#592620')
    for(let i=-18;i<=18;i++){
      pole(.18*i,2.71,1.055,.097,.052,'!#ffce7d',half)
      if(i%6===0)halo(.18*i,2.71,1.108,.59)
    }
    for(const side of [-1,1]){
      box(3.297*side,1.812,.746,.174,1.654,.964,violet)
      local(1.72*side,0,.84,0,()=>{
        box(0,1.143,.228,1.948,.279,1.46,'#262538')
        crt(0,1.91,.855,1.294,null,false,connection())
        display.sfc()
        local(0,1.128,1.406,0,()=>modem(b,true),.00152)
        detail(8,()=>{
          rod([-.119,1.239,1.406],[-.183,1.223,1.376],.006,black)
          rod([-.183,1.223,1.376],[-.199,1.023,1.24],.006,black)
          rod([-.199,1.023,1.24],[-.199,1.021,.925],.006,black)
        })
      })
    }
    panel(0,2.485,.264,1.395,.302,sign('通信対戦モデム',black,gold,4.62))
    round(0,1.085,2.239,1.128,.149,.851,violet)
    round(0,1.19,2.239,.567,.071,.258,dark)
    local(0,1.207,2.244,0,()=>modem(b,false),.0051,-.223)
    kit.cover(0,1.159,2.239,1.075,.752,.809)
  })
  b.stop(xbandSite.x-1.74,xbandSite.z,{key:'xband',title:'XBAND modem',pose:xbandPose})
}
