// Input type and rendering capacity are independent. A touch-enabled laptop
// still gets the desktop media set. Budget small phones, tablets, data savers
// and devices that explicitly report very limited resources conservatively.
export function mediaLimits({mobile=false,cores,memory,saveData=false}={}){
 const compact=mobile||saveData||cores<=2||memory<=2
 const channels=compact?1:(cores<=4||memory<=4?2:3)
 return {compact,channels}
}
const nav=globalThis.navigator
export const device=mediaLimits({
 mobile:!!nav?.userAgentData?.mobile||/Android|iPhone|iPad|iPod/i.test(nav?.userAgent)||
   (nav?.maxTouchPoints>1&&nav?.platform==='MacIntel')||
   (nav?.maxTouchPoints>0&&Math.min(globalThis.innerWidth,globalThis.innerHeight)<=540),
 cores:nav?.hardwareConcurrency,memory:nav?.deviceMemory,saveData:nav?.connection?.saveData
})

// Keep the nearest CRT at full speed. Under sustained load give up a
// secondary decoder first, then ease the pixel budget. Require multiple
// good windows before making another attempt at the higher level.
export function frameBudget({channels,compact}){
 let previous,elapsed=0,frames=0,good=0
 const state={channels,scale:1,observe}
 function observe(now,inactive=false){
   const dt=now-previous
   previous=now
   if(inactive||!dt||dt>600){elapsed=frames=good=0;return}
   frames++
   elapsed+=dt
   if(elapsed<1400)return
   const average=elapsed/frames
   frames=elapsed=0
   const oldScale=state.scale
   if(average>35){
     good=0
     if(state.channels>1)state.channels--
     else if(compact)state.scale=Math.max(.7,state.scale-.15)
   }else if(average<21){
     if(++good>=4){
       if(state.scale<1)state.scale=Math.min(1,state.scale+.15)
       else state.channels=Math.min(channels,state.channels+1)
       good=0
     }
   }else good=0
   return oldScale!==state.scale
 }
 return state
}
