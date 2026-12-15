// The pocket-size derivatives are short enough to fetch in full. Keep the
// previous and current clips for turns at the edge of two cabinets. A Blob
// source means an audible clip never has to wait on the network mid-loop.
export function clipBuffer(){
 const recent=new Map()
 let pending
 function cancel(){
   pending?.abort()
   pending=null
 }
 async function read(url){
   cancel()
   const hit=recent.get(url)
   if(hit){
     recent.delete(url)
     recent.set(url,hit)
     return hit
   }
   const controller=pending=new AbortController()
   try{
     const response=await fetch(url,{signal:controller.signal,priority:'high'})
     if(!response.ok)throw Error('Unavailable recording '+response.status)
     const blob=await response.blob()
     if(controller.signal.aborted)return
     if(!blob.size||blob.type==='text/html')throw Error('Invalid recording')
     recent.set(url,blob)
     if(recent.size>2)recent.delete(recent.keys().next().value)
     return blob
   }catch(error){
     if(!controller.signal.aborted)throw error
   }finally{
     if(pending===controller)pending=null
   }
 }
 return {read,cancel}
}
