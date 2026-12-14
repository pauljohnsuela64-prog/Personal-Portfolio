#version 300 es
precision highp float;
const bool HIGH_VIEW=false;
out vec4 pixel;
uniform vec4 view;
uniform vec4 motion;
uniform sampler2D grain;
float noise(vec2 q){return texture(grain,q/256.).r;}
float star(vec2 q){
 vec2 cell=floor(q);
 vec2 rand=texture(grain,(cell+.5)/256.).rg;
 vec2 offset=fract(q)-.15-.7*rand;
 return smoothstep(.89,1.,rand.x)*exp(-dot(offset,offset)*510.);
}
// A skewed flow field advects both the diffuse gas and finer filaments.
float plasma(vec2 st,float t){
 float u=st.x-t*inversesqrt(.65+abs(st.y));
 vec2 q=vec2(u,st.y*5.);
 float eddy=noise(q*.72+vec2(.13*t,0.))-.5;
 q+=vec2(eddy*1.3,eddy*1.16+.27*noise(q*2.6));
 float heat=noise(q);
 float thread=noise(q*vec2(1.85,4.6)+heat*.72);
 float fine=noise(q*vec2(4.,13.)+thread);
 float detail=1.-smoothstep(.012,.066,fwidth(st.y));
 return .11+heat*heat*1.25+thread*.49+mix(.16,fine*.36,detail);
}
void main(){
 vec2 uv=gl_FragCoord.xy/view.xy;
 vec2 pos=(gl_FragCoord.xy-view.zw)/motion.x;
 float t=motion.y,tilt=motion.z,p=motion.w;
 float cs=cos(tilt),sn=sin(tilt);
 vec2 q=mat2(cs,-sn,sn,cs)*pos;
 float x=q.x,y=q.y,r=length(q);
 float aperture=HIGH_VIEW?.36:.16;
 aperture+=.035*p;
 float facing=HIGH_VIEW?-1.:1.;
 float nearLens=1.-smoothstep(1.,2.8,r);
 vec2 sky=pos*(1.-.49*nearLens/max(.8,r*r));
 float mist=noise(sky*1.2+vec2(.015*t,0.))*.65+noise(sky*3.8)*.35;
 float stars=star(sky*8.)*.74+star(sky*15.)*.38;
 vec3 color=vec3(.012,.013,.029)+vec3(.074,.086,.16)*mist*mist+stars*vec3(.84,.86,1.);
 color*=smoothstep(.985,1.04,r);
 float az=atan(x,abs(y)+.05);
 float drift=noise(vec2(x*.84-t*.18,y*.64))-.5;
 float plane=y+.045+.045/(1.+x*x)+drift*.095;
 float d=length(vec2(x,plane/aperture));
 float angle=atan(x,-plane+.35);
 float plume=noise(vec2(angle*4.-t*.67,d*1.85));
 float flow=plasma(vec2(angle*3.5,d*.68+.11*plume),t);
 float radial=d+.17*drift+.08*(flow-.75);
 float nearSide=1.-smoothstep(-.05,.105,plane);
 float inner=smoothstep(1.11,1.38,radial);
 float disk=nearSide*inner*exp(-.78*max(0.,radial-1.41));
 float upper=smoothstep(-.1,.1,y);
 float arcDist=length(vec2(x*.95,y))-.043*x*x/(1.+x*x)-1.01;
 float arcSpread=mix(25.,12.,upper);
 float arc=smoothstep(-.018,.022,arcDist)*exp(-max(0.,arcDist)*arcSpread);
 arc*=smoothstep(.02,.52,abs(y))*(1.-.33*nearSide*inner);
 float filament=plasma(vec2(az*2.3,arcDist*2.5),t*.72);
 float doppler=.94+.62*tanh(x*facing*1.28);
 float energy=(1.85*disk*flow*flow*(.44+plume)+arc*mix(1.42,2.6,upper)*filament)*doppler;
 float scatter=exp(-abs(plane)*2.6-.44*abs(x))*smoothstep(.9,1.44,r);
 float halo=exp(-abs(r-1.13)*4.8)*smoothstep(.86,1.09,r);
 float bloom=(scatter*.8+halo*.46)*(.35+mist)*doppler;
 vec3 warm=HIGH_VIEW?vec3(1.6,.88,.51):vec3(1.85,.99,.48);
 vec3 radiation=warm*energy+vec3(.65,.4,.29)*bloom;
 radiation+=vec3(.52,.62,.91)*energy*energy*.39;
 color+=1.-exp(-radiation);
 color+=vec3(.13,.13,.21)*mist*mist*exp(-abs(r-1.9)*1.34);
 float safe=view.x/view.y<.9?1.-smoothstep(.51,.69,uv.y):smoothstep(.385,.615,uv.x);
 pixel=vec4(color*(.085+.915*safe),1.);
}