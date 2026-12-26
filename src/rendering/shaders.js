import { floor } from '../config.js'
export const vertex = `
attribute vec3 surface,center,axis,ink,shape,base;
attribute vec4 box;
uniform float depthFloor,bodyVisible,trunkVisible;
uniform vec3 enabled;
uniform float mirror,focus,glow;
varying vec2 texCoord,localUV;
varying vec3 color;
varying float opacity,accent;
void main(){
 float kind = shape.z;
 float show = kind<.5 ? mix(bodyVisible,trunkVisible,base.z) : kind<1.5 ? enabled.x : kind<2.5 ? enabled.y : enabled.z;
 float reflected = 2.*${floor}-center.y;
 if(show<.5 || (mirror>.5 && center.y > -2.6)){
   gl_Position = vec4(2.,2.,2.,1.);
   return;
 }
 vec3 loc = center;
 // The lower trunk has a fixed azimuth and a small individual letter tilt.
 if(base.x>.5){
   float turn=1.36;
   loc.xz=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*loc.xz;
 }
 if(mirror>.5) loc.y = reflected;
 vec3 point = (modelViewMatrix*vec4(loc,1.)).xyz;
 vec3 tangent = mat3(modelViewMatrix)*axis;
 // Smooth projected slope, with the original glyph proportions intact.
 float angle = .48*atan(tangent.y*tangent.x,tangent.x*tangent.x+.0064);
 if(base.x>.5) angle=(base.y-.5)*(1.19-.52*smoothstep(-5.45,-4.38,center.y));
 angle *= 1.-.64*focus;
 vec2 offset = position.xy*shape.xy;
 localUV = position.xy;
 if(glow>.5 && kind>.5) offset *= mix(3.3,1.,focus);
 offset = mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*offset;
 if(mirror>.5) offset.y *= -1.;
 point.xy += offset;
 texCoord = box.xy + uv*box.zw;
 float front = point.z+22.;
 float light = clamp(.65+.24*front+.43*focus,.14,1.32);
 if(kind>.5 && kind<1.5) light=1.24;
 float edge = smoothstep(.42,1.,abs(tangent.x));
 color = ink*light*(.91+.15*edge);
 accent = kind;
 float isolation = kind>.5 ? smoothstep(-1.15,-.2,front) : smoothstep(-1.05,.25,front);
 opacity = mix(1.,.075+.925*isolation,focus);
 if(mirror>.5){
   color = vec3(.78,.90,1.);
   opacity *= .35*exp(-1.25*(center.y - (${floor})));
 }
 // Attenuate rear-facing ink while retaining the entire shape.
 if(focus>0. && mirror<.5){
   float face = (mat3(modelViewMatrix)*surface).z;
   float layer = smoothstep(-.46,.05,front);
   float brightness = 1.16;
   if(kind>2.5){
     layer = smoothstep(-.38,.84,face)*smoothstep(-1.6,-.44,front);
     brightness = 1.52;
   }else if(kind>1.5){
     layer = smoothstep(-.68,-.08,front);
     brightness = 1.28;
   }else if(kind>.5){
     layer = .26+.74*smoothstep(-.32,-.03,front);
     brightness = 1.16;
   }
   float weight = mix(depthFloor,1.,layer);
   opacity = mix(1.,sqrt(weight),focus);
   color = mix(color,ink*brightness*(.66+.34*layer),focus);
 }
 if(glow>.5) opacity*=1.-focus;
 if(opacity<.005){gl_Position=vec4(2.,2.,2.,1.);return;}
 gl_Position = projectionMatrix*vec4(point,1.);
}
`

export const fragment = `
uniform sampler2D atlas;
uniform float glow;
varying vec2 texCoord,localUV;
varying vec3 color;
varying float opacity,accent;
void main(){
 float ink = texture2D(atlas,texCoord,0.).a;
 float lod = max(0.,log2(max(length(dFdx(texCoord)),length(dFdy(texCoord)))*4096.));
 float size = smoothstep(1.,6.,lod);
 float coverage = min(1.,ink*(1.+size*1.6));
 float halo = texture2D(atlas,texCoord,2.3).a;
 if(glow>.5){
   float power = accent<.5 ? .024 : (accent>2.5 ? .42 : .62);
   if(accent>.5){
     float falloff = exp(-15.*dot(localUV,localUV));
     halo = mix(halo*.22+falloff*.14,halo,smoothstep(1.5,4.5,5.-lod));
   }
   gl_FragColor = vec4(color,halo*power*opacity);
 }else{
   float boost = accent<.5 ? 1.25 : 1.5;
   if(coverage<.012) discard;
   gl_FragColor = vec4(color*boost*mix(1.,.33,1.-opacity),coverage*opacity);
 }
}
`
