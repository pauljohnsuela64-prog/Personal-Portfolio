const light=document.querySelector('#light')
const sky=document.querySelector('#sky')
const fallback=document.querySelector('#space')
const inclined=document.body.classList.contains('inclined')
const title=document.querySelector('h1')
const line=document.querySelector('span')
const progress=document.querySelector('progress')
const button=document.querySelector('button')
const preference=matchMedia('(prefers-reduced-motion: reduce)')
document.querySelectorAll('nav a')[inclined?1:0].setAttribute('aria-current','page')
const fragment=`#version 300 es
precision highp float;
const bool HIGH_VIEW=${inclined};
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
}`
function init(){
 const gl=light.getContext('webgl2',{alpha:false,antialias:false,depth:false})
 if(!gl)return
 const program=gl.createProgram()
 function attach(type,source){
  const stage=gl.createShader(type)
  gl.shaderSource(stage,source)
  gl.compileShader(stage)
  if(!gl.getShaderParameter(stage,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(stage))
  gl.attachShader(program,stage)
  gl.deleteShader(stage)
 }
 attach(gl.VERTEX_SHADER,`#version 300 es
 void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`)
 attach(gl.FRAGMENT_SHADER,fragment)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const data=new Uint8Array(256*256*2)
 let seed=1991
 for(let i=0;i<data.length;i++){
  seed=seed*16807%2147483647
  data[i]=seed%256
 }
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,256,256,0,gl.RG,gl.UNSIGNED_BYTE,data)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 const view=gl.getUniformLocation(program,'view')
 const movement=gl.getUniformLocation(program,'motion')
 return (cx,cy,r,t,angle,p)=>{
  gl.viewport(0,0,light.width,light.height)
  gl.uniform4f(view,light.width,light.height,cx,light.height-cy)
  gl.uniform4f(movement,r,t,angle,p)
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
}
let shader
try{if(!location.search.includes('fallback'))shader=init()}catch(error){console.warn(error)}
const c=fallback.getContext('2d')
function still(cx,cy,r,t,angle){
 c.clearRect(0,0,fallback.width,fallback.height)
 c.save()
 c.translate(cx,cy)
 c.rotate(-angle)
 c.scale(r,r)
 const halo=c.createRadialGradient(0,0,.97,0,0,1.55)
 halo.addColorStop(0,'#05040a')
 halo.addColorStop(.09,'#fff8e5')
 halo.addColorStop(.26,'#b78863')
 halo.addColorStop(1,'transparent')
 c.fillStyle=halo
 c.fillRect(-2,-2,4,4)
 for(let i=0;i<25;i++){
  c.strokeStyle='rgba(255,216,172,'+(.8-i*.03)+')'
  c.lineWidth=.035
  c.beginPath()
  c.moveTo(-3,.1)
  c.quadraticCurveTo(0,.55+i*.044,3,-.1)
  c.stroke()
 }
 c.restore()
}
let width,height,scale,mobile,off=preference.matches,frame,last=0,time=0,x=0,y=0,tx=0,ty=0
function resize(){
 width=sky.clientWidth
 height=sky.clientHeight
 mobile=width<=700
 scale=Math.min(devicePixelRatio,mobile?1.22:1,Math.sqrt(1550000/(width*height)))
 light.width=fallback.width=Math.round(width*scale)
 light.height=fallback.height=Math.round(height*scale)
 wake()
}
function draw(now){
 frame=0
 const dt=Math.min(.05,(now-last)/1000)
 last=now
 const ease=1-Math.exp(-dt*8)
 if(!off)time+=dt
 x+=(tx-x)*ease
 y+=(ty-y)*ease
 const p=off?0:Math.max(0,Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))
 progress.value=p
 const radius=Math.min(width*(mobile?.203:.133),height*(mobile?.106:.215))*(1+.17*Math.sin(p*Math.PI))
 const cx=width*(mobile?.58:.747)+x*14-p*width*.045
 const cy=height*(mobile?.712:.505)+y*12-p*height*.055
 const render=shader||still
 render(cx*scale,cy*scale,radius*scale,time*.72+p*4,(inclined?-.30:.285)+.13*p-y*.075,p)

 title.style.transform='translateY('+(-p*12)+'px) scale('+(1-p*.08)+')'
 line.style.transform='translateX('+(p*36+x*4)+'px)'
 sky.className='ready'
 if(!off&&shader)wake()
}
function wake(){if(!frame&&!document.hidden)frame=requestAnimationFrame(draw)}
function motion(value){
 off=value
 x=y=tx=ty=time=0
 document.body.classList.toggle('still',off)
 button.textContent=off?'Motion off':'Motion on'
 button.setAttribute('aria-pressed',String(!off))
 wake()
}
light.addEventListener('webglcontextlost',event=>{event.preventDefault();light.hidden=true;shader=null;wake()})
button.onclick=()=>motion(!off)
preference.onchange=()=>motion(preference.matches)
addEventListener('pointermove',event=>{
 if(off)return
 tx=event.clientX/width*2-1
 ty=event.clientY/height*2-1
 wake()
})
document.onpointerleave=()=>{tx=ty=0}
addEventListener('scroll',wake,{passive:true})
addEventListener('resize',resize)
document.onvisibilitychange=wake
motion(off)
resize()
