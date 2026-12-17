import {PlaneGeometry,ShaderChunk} from 'three'

// Unit face, scaled by the cabinet width in depth as well as horizontally.
// Keep the rim seated in the bezel while the center projects toward the aisle.
export function tubeFace(){
 const face=new PlaneGeometry(1,1,40,32)
 const v=face.attributes.position
 for(let i=0;i<v.count;i++){
   const x=2*v.getX(i),y=2*v.getY(i)
   const corner=1-0.049*(x*y)**12
   v.setXYZ(i,
     x*.5*(1-.028*y*y)*corner,
     y*.5*(1-.040*x*x)*corner,
     .048*(1-x*x)*(1-y*y))
 }
 face.computeVertexNormals()
 return face
}

// Most TV excerpts cut to direct gameplay. These include filmed tubes
// or a mix of filmed and direct shots, so leave the entire loop alone.
const filmedScreens=new Set(['bomb','gallery','mother','sumo96'])
export function tubePicture(material,chapter,tubesPerSide=1){
 if(!filmedScreens.has(chapter)){
   material.defines={...material.defines,TUBE_GRID:tubesPerSide.toFixed(1),
     TUBE_CURVE:chapter==='stage'?0.006:0.032}
   material.onBeforeCompile=tubeShader
 }
 return material
}

function tubeShader(shader){
 // A handheld LCD and its demonstration CRT can share one instanced
 // material. Only the large panel should get curved glass.
 shader.vertexShader='varying vec3 tube;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
   #include <uv_vertex>
   tube = vec3(uv, step(0.2, length(instanceMatrix[0].xyz)));
 `)
 shader.fragmentShader='varying vec3 tube;\nuniform mat3 mapTransform;\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`
     #ifdef USE_MAP
       // The stage and Imagineer each share a frame. Bend each quadrant around
       // its own center, then map it back into the same part of the reel.
       vec2 gridUV = tube.xy * TUBE_GRID;
       vec2 cell = min(floor(gridUV), vec2(TUBE_GRID - 1.0));
       vec2 p = (gridUV - cell) * 2.0 - 1.0;
       vec2 bent = p * (1.0 - tube.z * TUBE_CURVE * (1.0 - p.yx * p.yx));
       vec2 pictureUV = 0.5 + 0.5 * bent;
       vec2 frameUV = (cell + pictureUV) / TUBE_GRID;
       vec2 sampleUV = (mapTransform * vec3(frameUV, 1.0)).xy;
       ${ShaderChunk.map_fragment.replace('vMapUv','sampleUV')}
     #endif
   `)
   .replace('#include <colorspace_fragment>',`
     #include <colorspace_fragment>
     #ifdef USE_MAP
       // Crossfade to every other line at walking distance, then fade
       // out before the remaining lines alias on small or oblique sets.
       float row = pictureUV.y * 48.0;
       float footprint = fwidth(row);
       float fine = 1.0 - smoothstep(0.13, 0.24, footprint);
       float coarse = 1.0 - smoothstep(0.32, 0.49, footprint);
       float stripe = mix(0.016 * coarse * cos(6.2831853 * row),
                          0.022 * cos(12.5663706 * row), fine);
       float edge = dot(p,p);
       vec2 light = (p - vec2(-0.48,0.83)) * vec2(1.6,4.5);
       float glare = 0.043 * exp(-dot(light,light));
       gl_FragColor.rgb *= 1.0 + tube.z * (stripe - 0.021 * edge * edge);
       gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.92,0.96,1.0), tube.z * glare);
       if (TUBE_GRID > 1.0) {
         float corner = length(max(abs(p) - 0.91, 0.0));
         gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.065), smoothstep(0.078,0.092,corner));
       }
     #endif
   `)
}
