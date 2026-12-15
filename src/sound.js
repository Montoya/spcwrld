// gchase, Crowd_Large_Large Venue_Tradeshow.wav (CC0, Freesound 144045).
// This is a later trade-show field recording. Never pass it off as audio
// from Makuhari. No generated noise, artificial voices or kiosk beeps.
import {device} from './quality.js'
import levels from './crt-levels.json' with {type:'json'}
const url=(import.meta.env?.BASE_URL||'./')+'audio/trade-show'+(device.compact?'-mobile':'')+'.mp3'

// Remove the lead-in and tail of the recording. Crossfade the tail into
// the start, then wrap to the FIRST sample after the overlapped section.
export function crowdLoop(buffer){
 const rate=buffer.sampleRate
 const start=Math.round(1.9*rate),end=buffer.length-Math.round(1.9*rate)
 const overlap=Math.round(3.25*rate)
 if(end-start<=overlap*2)throw Error('Expected the full crowd recording')
 for(let c=0;c<buffer.numberOfChannels;c++){
   const a=buffer.getChannelData(c)
   for(let i=0;i<overlap;i++){
     const angle=Math.PI*.5*i/(overlap-1)
     const n=end-overlap+i
     a[n]=a[n]*Math.cos(angle)+a[start+i]*Math.sin(angle)
   }
 }
 return [(start+overlap)/rate,end/rate]
}

// Integrated LUFS from scripts/levels.mjs, measured separately for each
// delivered file. Turn down louder recordings to -22 LUFS at the cabinet.
// Never amplify a quiet source or change the dynamics within a clip.
export function crtTrim(chapter,compact){
 const lufs=levels[chapter]?.[compact?1:0]
 return lufs===undefined?0:Math.min(1,10**((-22-lufs)/20))
}

// Mixing levels are relative to the stereo source (about -36 dBFS RMS).
export function crowdGain(enabled,reading,press,nearby){
 if(!enabled)return 0
 if(reading)return .04
 const base=press?.14:.7
 return base*(1-.63*Math.min(1,nearby/.49))
}

export function soundscape(){
 let context,crowd,loaded=false,level=0
 const Context=window.AudioContext||window.webkitAudioContext
 async function load(){
   try{
     const response=await fetch(url,{priority:'low'})
     if(!response.ok)throw Error('Missing trade-show recording')
     const data=await response.arrayBuffer()
     // Keep the decoded two-minute bed modest even on high-rate output devices.
     const decoder=window.OfflineAudioContext?new OfflineAudioContext(device.compact?1:2,1,24000):context
     const buffer=await decoder.decodeAudioData(data)
     const [start,end]=crowdLoop(buffer)
     const source=context.createBufferSource()
     source.buffer=buffer
     source.loop=true
     source.loopStart=start
     source.loopEnd=end
     const bass=context.createBiquadFilter()
     bass.type='highpass'
     bass.frequency.value=111
     const distance=context.createBiquadFilter()
     distance.type='lowpass'
     distance.frequency.value=5700
     source.connect(bass).connect(distance).connect(crowd)
     source.start(0,start)
     loaded=true
     crowd.gain.setTargetAtTime(level,context.currentTime,.4)
   }catch(error){
     // A failed crowd download should never disable independent CRT audio.
     console.warn('Trade-show ambience unavailable',error)
   }
 }
 function unlock(){
   if(!Context||document.hidden)return
   if(!context){
     try{context=new Context()}catch{return}
     crowd=context.createGain()
     crowd.gain.value=0
     crowd.connect(context.destination)
     void load()
   }
   if(context.state!=='running')context.resume().catch(()=>{})
 }
 // Use a gain node when the browser fixes media element volume at 100%
 // (e.g. mobile Safari). Keep the video muted until a source is attached.
 const channels=new WeakMap()
 function television(el,gain){
   let fader=channels.get(el)
   if(fader===undefined){
     try{el.volume=0}catch{}
     if(el.volume!==0){
       if(!context){el.muted=true;return}
       try{
         fader=context.createGain()
         fader.gain.value=0
         context.createMediaElementSource(el).connect(fader).connect(context.destination)
       }catch{el.muted=true;return}
     }else fader=null
     channels.set(el,fader)
   }
   if(fader){
     fader.gain.setTargetAtTime(gain,context.currentTime,.045)
   }else if(Math.abs(el.volume-gain)>.002)el.volume=gain
   if(el.muted!==(gain<.004))el.muted=gain<.004
 }
 function mix(next){
   if(Math.abs(level-next)<.004&&next!==0||next===level)return
   level=next
   if(!loaded)return
   crowd.gain.setTargetAtTime(level,context.currentTime,level===0?.016:.24)
 }
 // Browsers may require a trusted user gesture to resume a suspended
 // context. A keyboard-only visitor and a touch visitor both get audio.
 for(const type of ['pointerdown','touchend','keydown','click']){
   window.addEventListener(type,unlock,{capture:true,passive:true})
 }
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden){mix(0);context?.suspend().catch(()=>{})}
   else if(context)unlock()
 })
 if(!device.compact)unlock()
 return {mix,television,unlock}
}
