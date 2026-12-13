/* JL Universe V2 particle renderer.
   WebGL2 with Canvas2D fallback. Real portfolio images provide particle color + shape. */
(() => {
  'use strict';
  let canvas=document.getElementById('particleCanvas');
  const cosmos=document.querySelector('.cosmos');
  if(!canvas||!cosmos)return;
  const urls={
    logo:'../jl-town/assets/buildings/JL_Town_Buildings/Official_JL_Monogram_Transparent.png',
    portrait:'../assets/justine-formal.webp',
    lead:'../assets/creative-work/remotelineus-va.webp',
    hospitality:'../assets/creative-work/chainsmoker-teaser.webp',
    recruitment:'../assets/editorial-reconstructions/posters-01.webp',
    town:'../jl-town/assets/backgrounds/town-plaza-clean.webp'
  };
  const rand=n=>{const v=Math.sin(n*134.53+21.19)*43758.5453;return v-Math.floor(v)};
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const easing=t=>t*t*(3-2*t);
  const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);
  let gl=null,ctx=null,gpu=null,n=0,w=1,h=1,dpr=1,from=null,to=null;
  let stage='galaxy',cache=new Map(),masks=new Map(),frame=0,started=0,duration=1;
  let animation=0,playing=false,enabled=true,pointer=[0,0],pointerTarget=[0,0],cam=[0,0,1],cameraTarget=[0,0,1];
  let last=0,seenFrames=0,rate=60,loaded=false;
  const mobile=matchMedia('(max-width:850px)');
  const budget=()=>mobile.matches?(gpu?3000:380):gpu?(w<1100?6000:10000):950;

  function makeShader(type,source){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    return shader;
  }
  function setupGPU(){
    try{gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false,desynchronized:true,powerPreference:'high-performance'})}catch(error){gl=null}
    if(!gl)return false;
    const vertex=[
      '#version 300 es','precision highp float;',
      'in vec3 aFrom; in vec3 aTo; in vec3 aColor0; in vec3 aColor1; in float aSize; in float aSeed;',
      'uniform float uMorph; uniform float uTime; uniform float uDpr; uniform float uMotion;',
      'uniform vec3 uCamera; uniform vec2 uPointer;',
      'out vec3 vColor; out float vOpacity;',
      'void main(){',
      'float t=uMorph*uMorph*(3.0-2.0*uMorph);',
      'vec3 p=mix(aFrom,aTo,t);',
      'float drift=(.0015+.0025*aSeed)*uMotion;',
      'p.x+=sin(uTime*.51+aSeed*36.)*drift; p.y+=cos(uTime*.43+aSeed*25.)*drift;',
      'float perspective=1.0/(1.0+max(-.5,p.z)*.17);',
      'vec2 xy=(p.xy+uCamera.xy+uPointer*(.025+p.z*.09))*uCamera.z*perspective;',
      'gl_Position=vec4(xy,0.,1.);',
      'gl_PointSize=clamp(aSize*uDpr*(.91+p.z*.1),1.,6.5*uDpr);',
      'vColor=mix(aColor0,aColor1,t);vOpacity=.65+aSeed*.32;',
      '}'
    ].join('\n');
    const fragment=[
      '#version 300 es','precision highp float;',
      'in vec3 vColor; in float vOpacity; out vec4 frag;',
      'void main(){float d=length(gl_PointCoord*2.0-1.0);',
      'float edge=1.0-smoothstep(.42,1.0,d);',
      'float core=1.0-smoothstep(.05,.55,d);',
      'frag=vec4(mix(vColor,vec3(1.),core*.11),(edge*.56+core*.43)*vOpacity);}'
    ].join('\n');
    try{
      const program=gl.createProgram();
      gl.attachShader(program,makeShader(gl.VERTEX_SHADER,vertex));
      gl.attachShader(program,makeShader(gl.FRAGMENT_SHADER,fragment));
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      for(const [key,len,offset] of [['aFrom',3,0],['aTo',3,3],['aColor0',3,6],['aColor1',3,9],['aSize',1,12],['aSeed',1,13]]){
        const at=gl.getAttribLocation(program,key);
        if(at<0)continue;
        gl.enableVertexAttribArray(at);
        gl.vertexAttribPointer(at,len,gl.FLOAT,false,56,offset*4);
      }
      const uniform={};
      for(const key of ['uMorph','uTime','uDpr','uMotion','uCamera','uPointer'])uniform[key]=gl.getUniformLocation(program,key);
      gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
      gl.disable(gl.DEPTH_TEST);
      gpu={program,buffer,uniform,data:new Float32Array(0)};
      canvas.addEventListener('webglcontextlost',e=>{
        e.preventDefault();
        pause();gpu=null;gl=null;
        const replacement=canvas.cloneNode(false);
        canvas.replaceWith(replacement);canvas=replacement;
        try{ctx=canvas.getContext('2d',{alpha:true})}catch(error){ctx=null}
        w=0;resize();if(ctx)setEnabled(enabled);
      });
      canvas.addEventListener('webglcontextrestored',()=>location.reload(),{once:true});
      return true;
    }catch(error){console.warn('JL Universe: GPU fallback engaged',error);gl=null;gpu=null;return false}
  }

  function makeMind(){
    const c=document.createElement('canvas');c.width=c.height=236;
    const g=c.getContext('2d');if(!g)return null;
    g.fillStyle='#d1d7ff';g.beginPath();
    g.moveTo(118,53);
    g.bezierCurveTo(99,25,64,37,52,65);
    g.bezierCurveTo(27,64,21,91,35,113);
    g.bezierCurveTo(17,135,31,158,51,165);
    g.bezierCurveTo(57,190,85,200,110,182);
    g.bezierCurveTo(116,188,121,188,126,182);
    g.bezierCurveTo(151,200,181,191,189,166);
    g.bezierCurveTo(216,153,224,130,205,112);
    g.bezierCurveTo(220,86,208,64,181,62);
    g.bezierCurveTo(169,36,136,29,118,53);g.closePath();g.fill();
    g.strokeStyle='#192546';g.lineWidth=5;g.lineCap='round';
    const arcs=[[73,65,93,57,111,82,79,95],[47,103,73,111,56,132,79,145],[99,88,111,108,94,124,110,146],[144,64,125,80,137,101,164,100],[181,95,159,113,180,137,159,144],[133,146,131,162,145,177,172,162],[74,145,65,161,85,175,99,164]];
    for(const a of arcs){g.beginPath();g.moveTo(a[0],a[1]);g.bezierCurveTo(...a.slice(2));g.stroke()}
    return c;
  }
  function sample(img,key){
    const c=document.createElement('canvas'),size=236;c.width=c.height=size;
    const g=c.getContext('2d',{willReadFrequently:true});if(!g)return [];
    const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
    if(!iw||!ih)return [];
    const fit=key==='portrait'?'cover':'contain';
    const scale=fit==='contain'?Math.min(216/iw,216/ih):Math.max(size/iw,size/ih);
    const dx=(size-iw*scale)/2,dy=(size-ih*scale)/2+(key==='portrait'?-12:0);
    g.drawImage(img,dx,dy,iw*scale,ih*scale);
    const pixels=g.getImageData(0,0,size,size).data,points=[];
    let left=size,top=size,right=0,bottom=0;
    for(let y=0;y<size;y+=2)for(let x=0;x<size;x+=2){
      const k=(y*size+x)*4,alpha=pixels[k+3]/255;
      if(alpha<.25)continue;
      if(key==='portrait'){
        const r=Math.pow((x/size-.5)/.48,2)+Math.pow((y/size-.49)/.5,2);
        if(r>1||rand(x*4+y*7)>Math.min(1,(1-r)*3.5))continue;
      }
      points.push({x,y,r:pixels[k]/255,g:pixels[k+1]/255,b:pixels[k+2]/255});
      left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
    }
    // Preserve the exact source aspect ratio: a single uniform bounding-box scale.
    const span=Math.max(1,right-left,bottom-top),cx=(left+right)*.5,cy=(top+bottom)*.5;
    return points.map(p=>({
      x:.5+(p.x-cx)/span,
      y:.5+(p.y-cy)/span,
      color:[clamp(p.r*1.13+.06,.04,1),clamp(p.g*1.13+.06,.04,1),clamp(p.b*1.13+.075,.07,1)]
    }));
  }
  function load(url){return new Promise(resolve=>{const img=new Image();img.decoding='async';img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=url})}
  async function loadMaterials(){
    const entries=await Promise.all(Object.entries(urls).map(async([key,url])=>[key,await load(url)]));
    for(const [key,img] of entries)if(img)masks.set(key,sample(img,key));
    const mind=makeMind();if(mind)masks.set('mind',sample(mind,'mind'));
    cache.clear();loaded=true;
    setStage(stage,900);
    window.dispatchEvent(new CustomEvent('jl-universe-materials-ready'));
  }

  function model(key){
    if(cache.has(key))return cache.get(key);
    const data=new Float32Array(n*6);
    const mask=masks.get(key);
    // Physical-pixel mapping prevents logo, face and project artwork stretching.
    const imageSpan=Math.min(w,h)*({logo:.68,portrait:.77,mind:.69,lead:.88,hospitality:.88,recruitment:.88,town:.94}[key]||.78);
    const colors=['#2474ED','#10AD89','#FFC400','#CE1126'].map(rgb);
    for(let i=0;i<n;i++){
      const j=i*6,theta=i*2.399963;
      let x=0,y=0,z=(rand(i*9+11)-.5)*1.1,color;
      if(mask&&mask.length>30){
        const p=mask[Math.floor(rand(i*19+25)*mask.length)];
        x=(p.x-.5)*imageSpan/(w*.5);
        y=(.5-p.y)*imageSpan/(h*.5);
        z=(rand(i*11+3)-.5)*.16;color=p.color;
      }else if(key==='collectives'){
        const group=i%5,centers=[[-.46,.4],[.46,.4],[-.45,-.35],[.46,-.35],[0,0]];
        const a=rand(i*3+11)*6.283,r=Math.sqrt(rand(i*5+17))*(group===4?.12:.22);
        x=centers[group][0]+Math.cos(a)*r*1.35;
        y=centers[group][1]+Math.sin(a)*r;
        color=group===4?[.55,.33,.96]:colors[group].map(v=>clamp(v*1.13+.08,0,1));
      }else if(key==='galaxy'){
        const radius=Math.sqrt((i+.5)/n),a=radius*16+theta*.06;
        x=Math.cos(a)*radius*.82;y=Math.sin(a)*radius*.65;
        color=i%5===0?[.93,.82,1]:[.55+rand(i*15)*.25,.63+rand(i*13)*.24,1];
      }else if(key==='scatter'){
        const radius=Math.sqrt(rand(i*3+17));x=Math.cos(theta)*radius*1.4;y=Math.sin(theta)*radius;
        color=i%3===0?[.76,.83,1]:[.42,.54,.86];
      }else{
        const radius=Math.sqrt((i+.5)/n);
        x=Math.cos(theta)*radius*.46;y=Math.sin(theta)*radius*.55;
        color=[.66,.76,1];
      }
      data[j]=x;data[j+1]=y;data[j+2]=z;
      data[j+3]=color[0];data[j+4]=color[1];data[j+5]=color[2];
    }
    cache.set(key,data);return data;
  }

  function sampleCurrent(time){
    if(!from||!to)return model(stage);
    const p=easing(clamp((time-started)/duration,0,1)),arr=new Float32Array(to.length);
    for(let i=0;i<to.length;i++)arr[i]=lerp(from[i],to[i],p);
    return arr;
  }
  function updateBuffer(){
    if(!gpu||!gl||!from||!to)return;
    const out=gpu.data.length===n*14?gpu.data:new Float32Array(n*14);
    for(let i=0;i<n;i++){
      const j=i*14,k=i*6;
      for(let t=0;t<3;t++){out[j+t]=from[k+t];out[j+3+t]=to[k+t];out[j+6+t]=from[k+3+t];out[j+9+t]=to[k+3+t]}
      out[j+12]=i%23===0?3.4:i%7===0?2.1:1.3;
      out[j+13]=rand(i*17+31);
    }
    gpu.data=out;gl.bindBuffer(gl.ARRAY_BUFFER,gpu.buffer);gl.bufferData(gl.ARRAY_BUFFER,out,gl.DYNAMIC_DRAW);
  }
  function setStage(key,ms=1500){
    if(!n){stage=key;return}
    const time=performance.now();
    const previous=sampleCurrent(time);
    stage=key;from=previous;to=model(key);
    started=time;duration=Math.max(1,ms);
    updateBuffer();
    if(!enabled){finalize();render(performance.now(),true)}
  }
  function finalize(){if(!to)return;from=to;started=0;duration=1;updateBuffer()}
  function renderGPU(time,still){
    const u=gpu.uniform;
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(gpu.program);
    gl.uniform1f(u.uMorph,still?1:clamp((time-started)/duration,0,1));
    gl.uniform1f(u.uTime,still?0:time*.001);
    gl.uniform1f(u.uMotion,still?0:1);
    gl.uniform1f(u.uDpr,dpr);
    gl.uniform3f(u.uCamera,cam[0],cam[1],cam[2]);
    gl.uniform2f(u.uPointer,pointer[0],pointer[1]);
    gl.drawArrays(gl.POINTS,0,n);
  }
  function renderFallback(time,still){
    ctx.clearRect(0,0,w,h);
    const t=still?1:easing(clamp((time-started)/duration,0,1));
    for(let i=0;i<n;i++){
      const k=i*6,seed=rand(i*17+31),z=lerp(from[k+2],to[k+2],t);
      const x=lerp(from[k],to[k],t)+cam[0]+pointer[0]*(.025+z*.09);
      const y=lerp(from[k+1],to[k+1],t)+cam[1]+pointer[1]*(.025+z*.09);
      const px=w*(.5+x*.5*cam[2]),py=h*(.5-y*.5*cam[2]);
      if(px<0||px>w||py<0||py>h)continue;
      const red=Math.round(255*lerp(from[k+3],to[k+3],t));
      const green=Math.round(255*lerp(from[k+4],to[k+4],t));
      const blue=Math.round(255*lerp(from[k+5],to[k+5],t));
      ctx.fillStyle='rgba('+red+','+green+','+blue+','+(.45+seed*.53)+')';
      ctx.beginPath();ctx.arc(px,py,seed>.94?1.5:1,0,6.283);ctx.fill();
    }
  }
  function render(time,still=false){if(!from||!to)return;if(gpu)renderGPU(time,still);else if(ctx)renderFallback(time,still)}
  function tick(time){
    if(!playing)return;
    animation=requestAnimationFrame(tick);
    if(time-last<1000/rate-1)return;
    const dt=clamp((time-last)/1000,.005,.05);last=time;
    cam[0]=lerp(cam[0],cameraTarget[0],1-Math.exp(-dt*2.5));
    cam[1]=lerp(cam[1],cameraTarget[1],1-Math.exp(-dt*2.5));
    cam[2]=lerp(cam[2],cameraTarget[2],1-Math.exp(-dt*2.3));
    pointer[0]=lerp(pointer[0],pointerTarget[0],1-Math.exp(-dt*3));
    pointer[1]=lerp(pointer[1],pointerTarget[1],1-Math.exp(-dt*3));
    render(time);
  }
  function play(){if(playing||!enabled||document.hidden)return;playing=true;last=0;animation=requestAnimationFrame(tick)}
  function pause(){playing=false;if(animation)cancelAnimationFrame(animation);animation=0}
  function setEnabled(value){enabled=!!value;if(!enabled){pause();finalize();render(performance.now(),true)}else play()}
  function setCamera(target){cameraTarget=target.slice();if(!enabled){cam=target.slice();render(performance.now(),true)}}
  function setPointer(x,y){pointerTarget=[x,y]}
  function resize(){
    const r=cosmos.getBoundingClientRect(),nw=Math.round(r.width),nh=Math.round(r.height);
    if(nw<60||nh<60||nw===w&&nh===h&&n)return;
    w=nw;h=nh;dpr=Math.min(devicePixelRatio||1,mobile.matches?1.45:1.7);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    if(ctx)ctx.setTransform(dpr,0,0,dpr,0,0);
    rate=mobile.matches?30:60;n=budget();
    cache.clear();from=to=model(stage);started=0;duration=1;updateBuffer();
    render(performance.now(),true);
  }

  try{if(!setupGPU())ctx=canvas.getContext('2d',{alpha:true,desynchronized:true})}
  catch(error){try{ctx=canvas.getContext('2d')}catch(e){}}
  // A canvas that acquired WebGL cannot later switch to Canvas2D.
  // Replace it if shader compilation failed so the experience never remains blank.
  if(!gpu&&!ctx){
    const replacement=canvas.cloneNode(false);
    canvas.replaceWith(replacement);
    canvas=replacement;
    try{ctx=canvas.getContext('2d',{alpha:true})}catch(error){ctx=null}
  }
  if(!gpu&&!ctx)document.documentElement.classList.add('gpu-unavailable');
  resize();
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(cosmos);
  else window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else if(enabled)play()});
  loadMaterials();
  play();
  window.JLUniverseRenderer={
    setStage,setCamera,setPointer,setEnabled,loaded:()=>loaded,
    frame:()=>render(performance.now(),true),resize,mode:()=>gpu?'WebGL2':ctx?'Canvas2D':'static',
    state:()=>({stage,particles:n,mode:gpu?'WebGL2':ctx?'Canvas2D':'static'})
  };
})();
