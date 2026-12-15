/* JL Universe V11.4 — original V6 8,000-point portrait of Justine.
   Source mask: ../universe-v6/portrait-data.js (studio-photo-derived).
   Ambient particles assemble into his actual portrait before transitioning
   into the existing Three.js universe. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const root=$('v11PortraitIntro'),canvas=$('v11PortraitCanvas');
 const skipButton=$('v11PortraitSkip'),replayButton=$('v11PortraitReplay');
 if(!root||!canvas||!skipButton||!replayButton)return;
 const source=window.JL_PORTRAIT_POINTS;
 const hasPortrait=!!source&&source.length===24000;
 const ctx=canvas.getContext('2d',{alpha:true,desynchronized:true});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const params=new URLSearchParams(location.search);
 const force=params.get('portrait')==='1'||params.get('film')==='1'||params.get('story')==='1';
 const bypass=params.get('explore')==='1'||params.has('project')||params.has('brand')||
  params.has('collective')||params.get('tour')==='1';
 const store='jl-universe-portrait-intro-seen';
 const duration=7500;
 const rgb=['#eaf3ff','#b9cdf7','#e8d4ff','#e2eafa','#f0dcca'];
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const ease=t=>t*t*(3-2*t);
 function hash(n){
  let x=Math.imul(n+1,0x45d9f3b)>>>0;
  x^=x>>>16;x=Math.imul(x,0x45d9f3b)>>>0;x^=x>>>16;
  return x/4294967296;
 }
 let model=null,w=0,h=0,dpr=1,raf=0,elapsed=0,lastTime=0,playing=false,chainToStory=false;
 let returnFocus=null,formerInert=false;
 function createModel(){
  w=Math.max(1,window.innerWidth);h=Math.max(1,window.innerHeight);
  dpr=Math.min(2,window.devicePixelRatio||1);
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  canvas.style.width=w+'px';canvas.style.height=h+'px';
  if(ctx)ctx.setTransform(dpr,0,0,dpr,0,0);
  if(!hasPortrait||!ctx)return;
  const count=w<=760?4000:8000,step=count===4000?2:1;
  const x=new Float32Array(count),y=new Float32Array(count),
   sx=new Float32Array(count),sy=new Float32Array(count),
   ex=new Float32Array(count),ey=new Float32Array(count),
   brightness=new Float32Array(count),delay=new Float32Array(count),
   size=new Float32Array(count),colors=new Uint8Array(count);
  const scale=Math.min((w<=760?.86:.61)*w/360,(w<=760?.55:.70)*h/405,2.35);
  const cx=w*.5,cy=h*(w<=760?.415:.46);
  const edge=Math.min(w,h);
  for(let i=0;i<count;i++){
   const k=i*step,px=source[k*3],py=source[k*3+1];
   const lum=clamp(source[k*3+2]/255,0,1);
   const a=hash(i*13+4),r=hash(i*17+8),angle=hash(i*19+11)*Math.PI*2;
   const spread=edge*(.24+.95*r);
   x[i]=cx+(px-180)*scale;y[i]=cy+(py-203)*scale;
   sx[i]=cx+Math.cos(angle)*spread;
   sy[i]=cy+Math.sin(angle)*spread*.77;
   ex[i]=x[i]+(x[i]-cx)*(.20+r*.76)+Math.cos(angle)*edge*(.22+a*.61);
   ey[i]=y[i]+(y[i]-cy)*(.20+r*.76)+Math.sin(angle)*edge*(.19+a*.47);
   brightness[i]=.23+Math.pow(lum,.69)*.71;
   delay[i]=hash(i*29+6);
   size[i]=(w<=760?.9:1.05)+hash(i*7+3)*.84+(lum>.86?.32:0);
   colors[i]=lum>.78?0:i%19===0?4:i%13===0?2:i%4===0?3:1;
  }
  model={count,x,y,sx,sy,ex,ey,brightness,delay,size,colors,scale,cx,cy,targets:null};
 }
 function paint(ms){
  if(!ctx)return;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const quick=reduced.matches;
  if(!model)return;
  const {count,x,y,sx,sy,ex,ey,brightness,delay,size,colors}=model;
  const depart=quick?0:ease(clamp((ms-5300)/2000,0,1));
  if(depart>0&&!model.targets)model.targets=window.JL_V11_CONTINUUM?.projectedTargets?.()||null;
  window.JL_V11_CONTINUUM?.setProgress?.(depart);
  root.style.setProperty('--veil',String(clamp(1-depart*.97,.03,1)));
  const projected=model.targets;
  const emerging=quick?1:clamp((ms-200)/650,0,1);
  for(let i=0;i<count;i++){
   const arrival=quick?1:ease(clamp((ms-250-delay[i]*950)/2650,0,1));
   const endX=projected&&i*2+1<projected.length?projected[i*2]:ex[i];
   const endY=projected&&i*2+1<projected.length?projected[i*2+1]:ey[i];
   const px=sx[i]+(x[i]-sx[i])*arrival+(endX-x[i])*depart;
   const py=sy[i]+(y[i]-sy[i])*arrival+(endY-y[i])*depart;
   const alpha=emerging*(.12+.88*arrival)*brightness[i]*(1-depart*.88);
   if(alpha<.012)continue;
   ctx.fillStyle=rgb[colors[i]];
   ctx.globalAlpha=clamp(alpha,0,1);
   const dot=size[i]*(1+arrival*.17)+depart*.35;
   ctx.fillRect(px,py,dot,dot);
   // Sparse controlled optical glints, not a glowing square grid.
   if(i%113===0&&arrival>.44&&depart<.9){
    ctx.globalAlpha=.21*arrival*(1-depart);
    ctx.fillRect(px-3,py+.2,7,.65);
    ctx.fillRect(px+.2,py-3,.65,7);
   }
  }
  ctx.globalAlpha=1;
 }
 function finish(skipped=false){
  if(!playing)return;
  playing=false;
  if(raf)cancelAnimationFrame(raf);raf=0;
  root.hidden=true;root.style.opacity='1';root.removeAttribute('data-phase');
  document.body.classList.remove('portrait-playing');
  const shell=$('shell');if(shell)shell.inert=formerInert;
  if(ctx)ctx.clearRect(0,0,w,h);
  window.JL_V11_CONTINUUM?.setProgress?.(1);
  root.style.setProperty('--veil','1');
  const continueToGalaxy=!skipped&&chainToStory;
  chainToStory=false;
  window.JL_V11_STORY_PENDING=continueToGalaxy;
  document.dispatchEvent(new CustomEvent('jl:portrait-finished',{detail:{skipped,continueToGalaxy}}));
  // Restore focus to replay, or to the universe after its automatic introduction.
  if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
  else if(document.activeElement===skipButton)$('mainContent')?.focus({preventScroll:true});
  returnFocus=null;
 }
 function tick(now){
  if(!playing)return;
  const diff=lastTime?Math.min(55,Math.max(0,now-lastTime)):16;
  elapsed+=diff;lastTime=now;
  const total=reduced.matches?3400:duration;
  const fadeAt=reduced.matches?2250:6300;
  const fadeLength=reduced.matches?1150:1200;
  root.style.opacity=String(1-ease(clamp((elapsed-fadeAt)/fadeLength,0,1)));
  const phase=elapsed>(reduced.matches?450:5350)?'release':elapsed>(reduced.matches?20:3300)?'formed':'assembling';
  if(root.dataset.phase!==phase){
   root.dataset.phase=phase;
   const portraitCopy=window.JL_V11_STORY?.portrait;
   const line=phase==='release'?portraitCopy?.release:phase==='formed'?portraitCopy?.formed:portraitCopy?.beginning;
   const caption=$('v11PortraitDescription');
   if(line&&caption){
    caption.textContent=line;
    if(!reduced.matches&&typeof caption.animate==='function'){
     caption.animate([
      {opacity:.20,transform:'translateY(6px)'},
      {opacity:1,transform:'translateY(0)'}
     ],{duration:560,easing:'cubic-bezier(.22,1,.36,1)'});
    }
   }
   window.JL_V11_SOUND?.onPortraitPhase?.(phase);
  }
  paint(elapsed);
  if(elapsed>=total){finish(false);return}
  raf=requestAnimationFrame(tick);
 }
 function start(explicit=false,chain=true){
  if(!ctx||playing)return;
  if(!explicit&&(!force&&(bypass||reduced.matches)))return;
  if(!explicit&&!force){
   try{if(sessionStorage.getItem(store)==='yes')return}catch(_){}
  }
  try{sessionStorage.setItem(store,'yes')}catch(_){}
  if(explicit)returnFocus=document.activeElement;
  else returnFocus=null;
  chainToStory=chain;
  window.JL_V11_STORY_PENDING=false;
  // If the main scene has a separate fallback route, keep the skip link usable.
  formerInert=!!$('shell')?.inert;
  $('shell').inert=true;
  createModel();
  elapsed=0;lastTime=0;root.style.opacity='1';
  root.style.setProperty('--veil','1');
  window.JL_V11_CONTINUUM?.setProgress?.(0);
  window.JL_V11_SOUND?.onPortraitPhase?.('assembling');
  root.hidden=false;root.dataset.phase='assembling';
  document.body.classList.add('portrait-playing');
  playing=true;skipButton.focus({preventScroll:true});
  if(raf)cancelAnimationFrame(raf);
  raf=requestAnimationFrame(tick);
  document.dispatchEvent(new CustomEvent('jl:portrait-started'));
 }
 skipButton.addEventListener('click',()=>finish(true));
 replayButton.addEventListener('click',()=>start(true,true));
 document.addEventListener('keydown',e=>{
  if(!playing)return;
  if(e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();finish(true)}
 });
 let resizeMark=0;
 window.addEventListener('resize',()=>{
  if(!playing)return;
  if(Math.abs(window.innerWidth-w)<35&&Math.abs(window.innerHeight-h)<35)return;
  // Reconstruct normalized face positions without resetting the film clock.
  const now=performance.now();if(now-resizeMark<180)return;resizeMark=now;
  createModel();paint(elapsed);
 },{passive:true});
 document.addEventListener('visibilitychange',()=>{
  if(!playing)return;
  if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;lastTime=0}
  else if(!raf){lastTime=performance.now();raf=requestAnimationFrame(tick)}
 });
 window.JL_V11_PORTRAIT={
  replay:()=>start(true,true),replayStory:()=>start(true,true),replayPortraitOnly:()=>start(true,false),skip:()=>finish(true),
  state:()=>({playing,elapsed:Math.round(elapsed),portraitPoints:hasPortrait?8000:0,
   displayedPoints:model?.count||0,source:'JL Universe V6 approved studio photograph'})
 };
 document.addEventListener('jl:story-requested',()=>start(true,true));
 start(false,true);
})();
