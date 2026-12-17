// Rescale the remaining travel after the dead zone, preserving direction.
function stick(axes,i){
 const x=axes[i]??0,y=axes[i+1]??0
 const length=Math.hypot(x,y),dead=.16
 if(length<=dead)return [0,0]
 const scale=(Math.min(length,1)-dead)/((1-dead)*length)
 return [x*scale,y*scale]
}

export function gamepadReader(){
 let interact=false,cancel=false
 return pad=>{
   const a=!!pad?.buttons[0]?.pressed,b=!!pad?.buttons[1]?.pressed
   const pressed=a&&!interact,back=b&&!cancel
   interact=a;cancel=b
   if(!pad)return null
   const [x,z]=stick(pad.axes,0)
   const [lookX,lookY]=stick(pad.axes,2)
   return {x,z,lookX,lookY,pressed,back}
 }
}
