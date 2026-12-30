import * as T from 'three'
import {builder} from '../src/model.js'
import {booths} from './plan.js'
import {seats} from './theater.js'

// A few faceted profiles shared by the whole crowd. Each ring describes
// height, half width, half depth and an optional forward offset in metres.
function profile(rings,n=10) {
  const vertices=[], indices=[]
  for(const [y,w,d,z=0] of rings){
    for(let i=0;i<n;i++){
      const a=(i+.5)*2*Math.PI/n
      vertices.push(w*Math.sin(a),y,z+d*Math.cos(a))
    }
  }
  const last=(rings.length-1)*n
  for(let i=0;i<last;i++){
    const j=i%n===n-1?i-n+1:i+1
    indices.push(i,j,i+n,j,j+n,i+n)
  }
  for(let i=1;i<n-1;i++)indices.push(0,i+1,i,last,last+i,last+i+1)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

const coat=profile([[0,.207,.156],[.12,.216,.158],[.41,.198,.154],[.54,.232,.139],[.6,.182,.107],[.63,.077,.089]])
const face=profile([[0,.044,.055,.051],[.042,.079,.089,.023],[.11,.098,.111,.006],[.18,.096,.109],[.223,.066,.076]])
const hair=profile([[0,.104,.116],[.061,.107,.123],[.102,.084,.102],[.12,.048,.059]])
const tube=profile([[-.5,.43,.43],[-.4,.5,.5],[.38,.5,.5],[.5,.37,.37]],7)
const pi=Math.PI, dark='#1d2130', white='#f7f1df', leather='#322e33'
// Oversized jackets, camel overcoats, press and business suits. Faces and
// positions are illustrative. None of the figures depicts a named attendee.
const outfits=[
  ['#24476c','#7e8588','#c2d4da'],['#b84236','#385579','#eee6d2'],
  ['#b49e83','#433e44','#7d2e40'],['#216867','#393e56','#edb948'],
  ['#e5d8bf','#526a91','#344878'],['#544964','#746069','#d0b59f'],
  ['#343741','#a29a88','#d2dbd6'],['#df9630','#344469','#232f53'],
  ['#384674','#303853','#c73b3f'],['#555c63','#4b5058','#1e3860'],
  ['#272735','#282938','#8a354d'],['#586875','#3d4654','#413868']
]
const complexions=['#efbd94','#d6926b','#ffcea7','#bd7956','#f5ba8e','#daa07b']
const cuts=['#221e24','#332526','#221f26','#1f1f28','#503931','#332930','#242029','#554345']

function figure(b,index,pose,seated){
  const {item,local,box,detail,rod,pole,shadow}=b
  const photo=pose==='photo', reading=pose==='guide', suit=pose==='suit'||seated
  const cap=!suit&&!photo&&index%7===1
  const style=suit?8+index%4:index%8
  const [jacket,trousers,trim]=outfits[style]
  const skin=complexions[index%6], locks=cuts[(index*3)%8], bob=index%5===2
  const long=!seated&&(style===2||style===5||suit)
  const shoes=suit?leather:index%2?'#e2e3d7':dark
  const span=seated?.098:.118, step=seated?0:.027*(index%5-2)
  if(!seated)shadow(0,0,1.23,.85,.035)
  for(const side of [-1,1]){
    const x=span*side, z=seated?.379:side*step, floor=seated?.32:0
    const knee=[x,seated?.894:.502,z+.036]
    rod([x,floor+.078,z],[x,knee[1]+.04,knee[2]],.164,trousers,tube)
    rod(knee,[side*.09,.873,0],.19,trousers,tube)
    item(tube,x,floor+.075,z+.047,.148,.121,.294,shoes,0,.134*side)
    detail(12,()=>item(tube,x,floor+.029,z+.047,.146,.031,.286,suit?dark:'#d2cabe',0,.134*side))
  }
  // Waist and above share the same pose origin on the folding chairs.
  local(0,.86,0,0,()=>{
    const hem=long?-.142:suit?0:.051
    item(coat,0,hem,0,1,1-hem/.63,1,jacket)
    pole(0,.621,0,.133,.137,skin)
    if(!suit&&!long)item(coat,0,0,0,.971,.189,.982,trim)
    local(0,.627,.013,photo?0:Math.sin(index*3.7)*.33,()=>{
      item(face,0,0,0,1,1,1,skin)
      item(hair,0,.134,-.011,1,1,1,locks,0,0,index%2?.086:-.084)
      item(tube,0,bob?.064:.107,-.061,bob?.216:.183,bob?.248:.133,.149,locks)
      detail(12,()=>{
        const part=index%2?1:-1
        if(!cap){
          item(tube,.041*part,.165,.092,.132,.069,.069,locks,.1,0,-part*.334)
          item(tube,-.06*part,.165,.081,.082,.061,.064,locks,0,0,part*.409)
        }
        for(const s of [-1,1]){
          item(tube,.094*s,.087,0,.034,.064,.047,skin)
          item(tube,.091*s,.137,.032,.033,.119,.064,locks,-.18)
          box(s*.04,.105,.105,.022,.011,.008,dark,0,s*.365)
          box(s*.04,.122,.105,.033,.006,.009,locks,0,s*.365,s*.08)
          if(index%4===0){
            box(s*.041,.104,.111,.068,.044,.009,dark,0,s*.248)
            box(s*.042,.104,.117,.057,.034,.009,'#6c7783',0,s*.248)
            box(s*.086,.112,.06,.008,.008,.114,dark,0,-s*.245)
          }
        }
        if(index%4===0)box(0,.11,.119,.036,.006,.008,dark)
        box(0,.077,.112,.018,.024,.021,skin,.25)
        box(0,.043,.108,.034,.005,.008,'#9b5447')
      })
      if(cap){
        item(hair,0,.164,-.007,1.09,.94,1.09,jacket)
        item(tube,0,.164,.127,.164,.012,.147,jacket,.157)
        box(0,.205,.123,.045,.029,.009,white,.085)
      }
    },1,reading?.49:photo?.012:index%3*.048-.038)
    detail(12,()=>{
      if(suit){
        box(0,.496,.136,.12,.197,.016,white,-.154)
        box(0,.452,.155,.04,.264,.016,trim,-.141)
      }else box(0,.329,.15,.015,.566,.016,trim)
      for(const s of [-1,1]){
        box(s*.063,.48,.153,.064,.226,.023,jacket,-.196,0,-s*.426)
        box(s*.13,.144,.115,.098,.022,.017,trim,0,s*.58,-s*.462)
        rod([s*.094,.599,.109],[s*.031,.315,.18],.01,'#283753')
      }
      box(0,.271,.184,.122,.088,.01,white)
      box(0,.303,.191,.121,.022,.006,photo?'#cc3026':'#31508c')
      for(const y of [.252,.271])box(0,y,.191,.076,.007,.006,dark)
    })
    for(const s of [-1,1]){
      const shoulder=[s*.164,.564,.002]
      const elbow=[s*.24,photo?.364:.219,photo?.249:reading||seated?.106:-.031]
      const hand=photo?[s*.083,.698,.192]:reading?[s*.171,.314,.356]:
        pose==='demo'?[s*.095-.15,.177,.404]:seated?[s*.125,.081,.342]:[s*.172,.061,.125]
      rod(shoulder,elbow,.156,jacket,tube)
      rod([s*.24,elbow[1]+.04,elbow[2]-.027],hand,.133,jacket,tube)
      item(tube,...hand,.091,.106,.099,skin,reading?1.11:-.51)
    }
    if(reading)local(0,.354,.371,0,()=>{
      for(const s of [-1,1]){
        box(s*.082,0,0,.167,.222,.014,white,0,s*.17)
        box(s*.084,0,.009,.158,.214,.012,s>0?'#18489c':'#e2ca55',0,s*.17)
        box(s*.084,.073,.018,.132,.039,.006,white,0,s*.17)
        box(s*.084,-.022,.019,.097,.08,.007,s>0?'#e5aa34':'#32518e',0,s*.17)
      }
    },1,-.695)
    if(photo){
      box(0,.717,.179,.164,.109,.095,dark)
      pole(0,.718,.266,.094,.139,leather,pi/2)
      pole(0,.718,.332,.104,.023,dark,pi/2)
      pole(0,.718,.345,.076,.007,'#305e79',pi/2)
      box(0,.794,.171,.061,.062,.044,dark)
      box(0,.839,.172,.093,.058,.084,dark)
      box(0,.839,.215,.081,.046,.008,white)
    }
    if(!seated&&(photo||index%3!==0)){
      box(.073,.319,-.144,.052,.672,.023,leather,-.071,0,.49)
      box(-.083,.599,.012,.057,.035,.273,leather)
      box(-.031,.491,.176,.047,.265,.016,leather,-.172,0,.492)
      box(.137,.182,.166,.047,.462,.016,leather,.113,0,.492)
      box(.249,.034,-.051,.153,.249,.313,leather)
      box(.328,.061,-.05,.021,.141,.306,dark)
      box(.341,.02,-.05,.008,.044,.057,'#b99467')
    }
  })
}

export function visitors(){
  const group=new T.Group(), b=builder(group)
  let index=0
  function guest(x,z,yaw,pose='watch',seated=false){
    const i=index++
    const draw=()=>figure(b,i,pose,seated)
    if(seated)return b.local(x,-.305,z,yaw,draw)
    // A visitor should never trap the player or fill the view from inside.
    // Cull the whole figure together when the camera passes through it.
    b.local(x,1.61,z,yaw,()=>{
      b.lod(.43,()=>{},()=>b.local(0,-1.6,0,0,draw,.922+.021*((i*5)%7)))
    })
  }
  // The rail and overview photos show spectators along the long banks.
  // Leave each screen's viewing line and the centre of each aisle clear.
  for(const [x,z,n] of [[34.33,-5.6,7],[31.22,-26.4,6],[44.6,-8.4,8],[47.7,-30,5]]){
    for(let i=0;i<n;i++)guest(x+.14*Math.sin(i*4),z-1.06*i,.88+.62*Math.sin(i*1.8),i===2?'guide':'watch')
  }
  for(const [x,z,dir] of [[28.76,-6.48,-1],[37.04,-13.18,1],[41.96,-17.2,-1],[50.24,-7.82,1],
    [28.76,-28.06,-1],[37.04,-33.42,1],[41.96,-37.44,-1],[50.24,-30.74,1]]){
    guest(x,z,dir*1.33)
    // The rail falls between two visitors. Seat the second one on the
    // adjacent stool, shifted slightly toward the controller cradle.
    guest(x+.052*dir,z-.67+.096*dir,dir*pi/2,'demo',true)
  }
  guest(34.97,-2.81,-2.23,'photo')
  guest(43.54,-2.37,-1.67,'guide')
  guest(32.49,-41.9,-2.83,'photo')
  guest(45.37,-41.64,2.86,'suit')
  guest(46.34,-41.48,-2.7)

  // Place knots of visitors beside the booth dividers. The centre of a
  // publisher stand doubles as a map destination, so keep that area free.
  for(const id of [1,3,4,7,10,14,18,23,27,29,30,32,34,36,40,45,47,50,51]){
    const p=booths[id-1], x=p.x+p.dir*2.56, z=p.z+p.w/2
    guest(x,z,-p.dir*1.96,id%3?'suit':'guide')
    if(p.w>9)guest(x+p.dir*.98,z+.24,-p.dir*1.64,id%2?'photo':'watch')
  }
  for(const [x,z,dir] of [[-46,6.4,1],[-33.5,15.97,-1],[-44,27.04,-1],[-35,29.32,1],[-48,38.47,-1],[-43,42.6,1],[-32,42.8,1]]){
    guest(x,z,dir>0?.38:2.87)
    guest(x+1.07,z-.23,dir>0?-.71:-2.64,dir>0?'suit':'guide')
  }
  guest(-44,5.48,.52,'photo')
  guest(-25.17,24.9,-.54,'guide')
  guest(11.04,-18.07,1.57,'photo')
  guest(19.9,-20.14,-1.05)
  guest(20.07,-19.15,-2.35,'guide')
  guest(12.25,-6.43,2.3)
  guest(-11.73,50.43,2.35,'guide')
  guest(-10.7,50.46,-1.98)

  // Use existing seats. Keep the projection sight lines down the middle
  // of the lecture hall free even when the front row is selected.
  for(const [bank,row] of [[-2,6],[-1,3],[-1,12],[1,7],[1,20],[2,24],[2,10],[-2,28]]){
    for(const offset of [-.69,.23])guest(-40.5+bank*4.02+offset,seats[row].z,pi,'suit',true)
  }
  for(const [i,j] of [[0,1],[1,3],[2,0],[4,2],[5,1]]){
    b.local(29.21+i*4.115,0,6.77+j*3.815,(i+j)%2?.233:-.233,()=>{
      for(const s of [-1,1])guest(.497,.733*s,s>0?pi:0,'suit',true)
    })
  }
  return {group,updateBatches:b.bake()}
}
