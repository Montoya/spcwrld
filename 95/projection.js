import {MathUtils} from 'three'
import {screen,seats} from './theater.js'

// Project a 16:9 player onto the stage without skewing its native controls.
// Move the eye to a real chair, then shift the lens to centre the screen.
// A small zoom at the rear keeps captions legible on handheld displays.
export function project(camera,seat,w,h,space,video){
 const {x,z}=seats[seat]
 camera.position.set(x,1.22,z)
 camera.rotation.set(0,0,0,'YXZ')
 camera.aspect=w/h
 const narrow=w<670&&!video
 const target=Math.min(narrow?w*.97:w*(.94-seat*.009),h*(1.232-seat*.016),(space-10)*16/9)
 const width=Math.min(w,Math.max(video?355.56:0,target)),height=Math.max(video?200:0,width*9/16)
 const top=Math.max(0,Math.min(space-height,(h-height)/2-(narrow?Math.min(98,h*.116):12)))
 const f=width*(z-screen.z)/screen.width
 camera.fov=MathUtils.radToDeg(2*Math.atan(.5*h/f))
 camera.updateProjectionMatrix()
 camera.projectionMatrix.elements[9]=((screen.y-camera.position.y)*f/(z-screen.z)+top+height/2-h/2)*2/h
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
 return {width,height,left:(w-width)/2,top,narrow}
}
