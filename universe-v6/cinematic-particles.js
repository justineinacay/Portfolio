/* JL Universe V6: one persistent point-cloud from portrait to mind and galaxies. */
(() => {
'use strict';
let el=document.getElementById('cinemaCanvas');
const viewport=document.getElementById('mapWindow'),data=window.JL_V6_DATA,photo=window.JL_PORTRAIT_POINTS;
if(!el||!viewport||!data||!photo||photo.length!==24000)return;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
const rand=n=>{const v=Math.sin(n*127.1+91.7)*43758.5453;return v-Math.floor(v)};
const rgb=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16)/255);
const order=['corporate','orbit','job','code','creative','civic','visitor'];
const colors=Object.fromEntries(data.groups.map(g=>[g.id,rgb(g.color)]));
let gl=null,ctx=null,gpu=null,number=0,width=1,height=1,dpr=1,mobile=false,models=new Map();
let currentModel='galaxy',from=null,to=null,startAt=0,duration=1,alpha=1,paused=false;
const stride=14;
function compile(type,source){
 const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
 return sh;
}
function makeGL(){
 try{gl=el.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'})}catch(e){gl=null}
 if(!gl)return false;
 const vertex=[
 '#version 300 es','precision highp float;',
 'in vec2 aFrom;in vec2 aTo;in vec3 aFromColor;in vec3 aToColor;',
 'in float aFromAlpha;in float aToAlpha;in float aSize;in float aSeed;',
 'uniform float uProgress;uniform float uTime;uniform float uDpr;uniform float uMotion;',
 'uniform float uGlobalAlpha;uniform vec2 uResolution;',
 'out vec3 vColor;out float vAlpha;',
 'void main(){',
 'float t=clamp((uProgress-aSeed*.18)/.82,0.,1.);',
 't=t*t*(3.-2.*t);',
 'vec2 p=mix(aFrom,aTo,t);',
 'vec2 mid=(aFrom+aTo)*.5;float swirl=t*(1.-t)*.22;',
 'float an=swirl*sin(aSeed*29.+uTime*.6);',
 'vec2 offset=p-mid;p=mid+mat2(cos(an),-sin(an),sin(an),cos(an))*offset;',
 'p+=uMotion*vec2(sin(uTime*.5+aSeed*30.),cos(uTime*.6+aSeed*26.))*(.15+.5*aSeed);',
 'gl_Position=vec4(p.x/uResolution.x*2.-1.,1.-p.y/uResolution.y*2.,0.,1.);',
 'gl_PointSize=clamp(aSize*uDpr,1.,4.4*uDpr);',
 'vColor=mix(aFromColor,aToColor,t);',
 'vAlpha=mix(aFromAlpha,aToAlpha,t)*uGlobalAlpha;',
 '}'
 ].join('\n');
 const fragment=[
 '#version 300 es','precision highp float;',
 'in vec3 vColor;in float vAlpha;out vec4 frag;',
 'void main(){',
 'float dist=length(gl_PointCoord-.5)*2.;',
 'float core=1.-smoothstep(.20,.43,dist);',
 'float halo=.10*(1.-smoothstep(.25,.91,dist));',
 'frag=vec4(mix(vColor,vec3(1.),core*.18),clamp((core*.97+halo)*vAlpha,0.,1.));',
 '}'
 ].join('\n');
 try{
  const program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));
  gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  for(const [key,count,offset] of [
   ['aFrom',2,0],['aTo',2,2],['aFromColor',3,4],['aToColor',3,7],
   ['aFromAlpha',1,10],['aToAlpha',1,11],['aSize',1,12],['aSeed',1,13]
  ]){
   const loc=gl.getAttribLocation(program,key);if(loc<0)continue;
   gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,count,gl.FLOAT,false,stride*4,offset*4);
  }
  const uniforms={};for(const k of ['uProgress','uTime','uDpr','uMotion','uGlobalAlpha','uResolution'])uniforms[k]=gl.getUniformLocation(program,k);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.disable(gl.DEPTH_TEST);
  gpu={program,buffer,uniforms,values:new Float32Array(0)};
  el.addEventListener('webglcontextlost',event=>{event.preventDefault();paused=true});
  el.addEventListener('webglcontextrestored',()=>location.reload(),{once:true});
  return true;
 }catch(e){console.warn('WebGL2 unavailable for JL cinematic particles',e);gpu=null;gl=null;return false}
}
function model(name){
 if(models.has(name))return models.get(name);
 const result=new Float32Array(number*6);
 const centers=mobile?{
  corporate:[.23,.26],orbit:[.49,.43],job:[.78,.17],code:[.78,.33],
  creative:[.78,.55],civic:[.75,.705],visitor:[.14,.79]
 }:{
  corporate:[.269,.243],orbit:[.562,.416],job:[.702,.163],code:[.78,.313],
  creative:[.776,.492],civic:[.738,.656],visitor:[.138,.81]
 };
 const portraitScale=Math.min(width*.8,height*.87)/365;
 for(let i=0;i<number;i++){
  const k=i*6,index=mobile?i*2:i,px=photo[index*3],py=photo[index*3+1],lum=photo[index*3+2]/255;
  let x,y,color,a;const r=rand(i*7+1),theta=i*2.399963;
  if(name==='spark'){
   const radius=Math.sqrt(rand(i*13+3));
   x=width*.5+Math.cos(theta)*radius*width*.028;
   y=height*.47+Math.sin(theta)*radius*height*.046;
   a=i%101===0?.98:i%19===0?.18:.002;
   color=[.79,.84,1];
  }else if(name==='portrait'){
   x=width*.5+(px-180)*portraitScale;
   y=height*.48+(py-203)*portraitScale;
   a=clamp(Math.pow(lum,.65)*.83+.15,.18,.99);
   color=[clamp(.64+lum*.4,0,1),clamp(.72+lum*.3,0,1),1];
  }else if(name==='mind'){
   const side=i%2===0?-1:1,rad=Math.sqrt(rand(i*17+5)),ang=i*2.399963;
   x=width*.5+side*width*.115+Math.cos(ang)*rad*width*.128;
   y=height*.47+Math.sin(ang)*rad*height*.24;
   if(side<0&&x>width*.495)x=width*.495-(x-width*.495)*.2;
   if(side>0&&x<width*.505)x=width*.505+(width*.505-x)*.2;
   a=clamp(.35+.53*lum+.12*r,.20,1);
   color=[.7,.76+lum*.2,1];
  }else{
   const group=order[i%order.length],center=centers[group];
   const dist=Math.sqrt(rand(i*11+12));
   const sx=(mobile?.043:.056)*width,sy=(mobile?.034:.063)*height;
   const scale=group==='orbit'?.62:group==='visitor'?.34:1;
   x=center[0]*width+Math.cos(theta)*dist*sx*scale;
   y=center[1]*height+Math.sin(theta)*dist*sy*scale;
   a=i%73===0?.40:i%29===0?.15:i%9===0?.03:.0026;
   color=colors[group]||[.82,.89,1];
  }
  result[k]=x;result[k+1]=y;result[k+2]=color[0];result[k+3]=color[1];result[k+4]=color[2];result[k+5]=a;
 }
 models.set(name,result);return result;
}
function getCurrent(time){
 if(!from||!to)return model(currentModel);
 const t=ease(clamp((time-startAt)/duration,0,1));if(t>=1)return to;
 const copy=new Float32Array(to.length);
 for(let k=0;k<to.length;k++)copy[k]=mix(from[k],to[k],t);
 return copy;
}
function upload(){
 if(!gpu||!from||!to)return;
 const values=gpu.values.length===number*stride?gpu.values:new Float32Array(number*stride);
 for(let i=0;i<number;i++){
  const a=i*6,b=i*stride;
  values[b]=from[a];values[b+1]=from[a+1];values[b+2]=to[a];values[b+3]=to[a+1];
  for(let j=0;j<3;j++){values[b+4+j]=from[a+2+j];values[b+7+j]=to[a+2+j]}
  values[b+10]=from[a+5];values[b+11]=to[a+5];
  values[b+12]=i%23===0?3.1:i%7===0?2.1:1.25;values[b+13]=rand(i*17+13);
 }
 gpu.values=values;
 gl.bindBuffer(gl.ARRAY_BUFFER,gpu.buffer);
 gl.bufferData(gl.ARRAY_BUFFER,values,gl.DYNAMIC_DRAW);
}
function morph(name,ms=1400,time=performance.now()){
 if(!number){currentModel=name;return}
 from=getCurrent(time);to=model(name);startAt=time;duration=Math.max(1,ms);
 currentModel=name;upload();
 if(paused)draw(time,true);
}
function draw(time,staticView=false){
 if(!from||!to)return;
 const t=staticView?1:clamp((time-startAt)/duration,0,1);
 if(gpu){
  gl.viewport(0,0,el.width,el.height);
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(gpu.program);
  const u=gpu.uniforms;
  gl.uniform1f(u.uProgress,t);gl.uniform1f(u.uTime,time*.001);
  gl.uniform1f(u.uDpr,dpr);gl.uniform1f(u.uMotion,staticView?0:1);
  gl.uniform1f(u.uGlobalAlpha,alpha);gl.uniform2f(u.uResolution,width,height);
  gl.drawArrays(gl.POINTS,0,number);
 }else if(ctx){
  ctx.clearRect(0,0,width,height);
  const p=ease(t);
  for(let i=0;i<number;i+=(mobile?2:3)){
   const k=i*6,a=mix(from[k+5],to[k+5],p)*alpha;
   if(a<.012)continue;
   const x=mix(from[k],to[k],p),y=mix(from[k+1],to[k+1],p);
   const R=Math.round(mix(from[k+2],to[k+2],p)*255);
   const G=Math.round(mix(from[k+3],to[k+3],p)*255);
   const B=Math.round(mix(from[k+4],to[k+4],p)*255);
   ctx.fillStyle='rgba('+R+','+G+','+B+','+clamp(a,0,1)+')';
   ctx.beginPath();ctx.arc(x,y,i%23===0?1.35:.78,0,Math.PI*2);ctx.fill();
  }
 }
}
function resize(){
 const r=viewport.getBoundingClientRect(),w=Math.max(240,Math.round(r.width)),h=Math.max(300,Math.round(r.height));
 const n=w<=850?4000:8000;if(w===width&&h===height&&n===number)return;
 width=w;height=h;number=n;mobile=w<=850;dpr=Math.min(window.devicePixelRatio||1,mobile?1.6:2);
 el.width=Math.round(w*dpr);el.height=Math.round(h*dpr);
 if(ctx)ctx.setTransform(dpr,0,0,dpr,0,0);
 models.clear();from=to=model(currentModel);startAt=0;duration=1;upload();draw(0,true);
}
function setAlpha(value){alpha=clamp(value,0,1)}
function pause(){paused=true}
function resume(){paused=false}
function disableMotion(){pause();from=to=model('galaxy');currentModel='galaxy';alpha=.28;upload();draw(0,true)}
try{if(!makeGL())ctx=el.getContext('2d',{alpha:true})}catch(e){ctx=null}
if(!gpu&&!ctx){
 // After a failed WebGL context, the same canvas cannot acquire a 2D context.
 const replacement=el.cloneNode(false);
 el.replaceWith(replacement);
 el=replacement;
 try{ctx=el.getContext('2d',{alpha:true})}catch(e){ctx=null}
}
resize();
window.JL_CINEMATIC_PARTICLES={
 morph,tick:time=>{if(!paused)draw(time)},resize,setAlpha,pause,resume,disableMotion,
 state:()=>({model:currentModel,particles:number,renderer:gpu?'WebGL2':ctx?'Canvas 2D':'unavailable'})
};
})();
