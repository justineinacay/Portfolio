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
 const duration=9400;
 const HANDOFF_START=5000,HANDOFF_END=6300;
 const CAPTION_IN_START=2950,CAPTION_IN_END=3650;
 const CAPTION_OUT_START=4280,CAPTION_OUT_END=HANDOFF_START;
 const TRAVEL_START=6100,TRAVEL_END=9160;
 const PUSH_START=6400,PUSH_END=9400;
 const MAX_SCENE_HOLD=4200;
 const rgb=['#eaf3ff','#b9cdf7','#e8d4ff','#e2eafa','#f0dcca'];
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const ease=t=>t*t*(3-2*t);
 function hash(n){
  let x=Math.imul(n+1,0x45d9f3b)>>>0;
  x^=x>>>16;x=Math.imul(x,0x45d9f3b)>>>0;x^=x>>>16;
  return x/4294967296;
 }
 let model=null,w=0,h=0,dpr=1,raf=0,elapsed=0,lastTime=0,playing=false,chainToStory=false;
 let sceneReady=false,sceneHold=0,fallingBack=false,storyRequested=false;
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
 /* Same coordinates, two renderers: first crossfade the portrait in place,
    then move the *actual* 3D stars. No double morph or suddenly dark frame. */
 function paint(ms){
  if(!ctx)return;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  if(!model)return;
  const quick=reduced.matches;
  const {count,x,y,sx,sy,ex,ey,brightness,delay,size,colors}=model;
  const transfer=quick?0:ease(clamp((ms-HANDOFF_START)/(HANDOFF_END-HANDOFF_START),0,1));
  const travel=quick?0:clamp((ms-TRAVEL_START)/(TRAVEL_END-TRAVEL_START),0,1);
  const forward=quick?0:clamp((ms-PUSH_START)/(PUSH_END-PUSH_START),0,1);
  const veil=quick?1-ease(clamp((ms-1700)/1500,0,1)):
   1-ease(clamp((ms-4950)/1550,0,1));
  const fallbackScatter=fallingBack?ease(clamp((ms-HANDOFF_START)/(TRAVEL_END-HANDOFF_START),0,1)):0;
  // Only start 3D visibility when the scene and indexed portrait points exist.
  // Transition from 2D face to the identical 3D face *before* dispersal.
  const handoff=sceneReady&&!fallingBack?transfer:0;
  window.JL_V11_CONTINUUM?.setHandoff?.(handoff);
  window.JL_V11_CONTINUUM?.setProgress?.(sceneReady&&!fallingBack?travel:1);
  if(sceneReady&&!fallingBack)window.JL_V11_CONTINUUM?.setIntroPose?.(forward);
  root.style.setProperty('--veil',String(clamp(veil,0,1)));
  const canvasAlpha=clamp(1-(sceneReady?transfer:fallbackScatter),0,1);
  canvas.style.opacity=String(canvasAlpha);
  // The 3D universe now owns every visible star. Stop drawing an invisible
  // canvas on every frame so camera flight stays fluid on older hardware.
  if(canvasAlpha<.003){ctx.globalAlpha=1;return}
  const emerging=quick?1:clamp((ms-200)/650,0,1);
  // Canvas stars remain in their original position throughout the crossfade.
  // GPU stars receive all subsequent movement; no coordinate handoff jump.
  for(let i=0;i<count;i++){
   const arrival=quick?1:ease(clamp((ms-250-delay[i]*950)/2650,0,1));
   const px=sx[i]+(x[i]-sx[i])*arrival+(fallingBack?(ex[i]-x[i])*fallbackScatter:0);
   const py=sy[i]+(y[i]-sy[i])*arrival+(fallingBack?(ey[i]-y[i])*fallbackScatter:0);
   const alpha=emerging*(.12+.88*arrival)*brightness[i];
   if(alpha<.012)continue;
   ctx.fillStyle=rgb[colors[i]];
   ctx.globalAlpha=clamp(alpha,0,1);
   const dot=size[i]*(1+arrival*.17);
   ctx.fillRect(px,py,dot,dot);
   if(i%113===0&&arrival>.44&&transfer<.8&&!fallingBack){
    ctx.globalAlpha=.21*arrival;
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
  window.JL_V11_CONTINUUM?.setHandoff?.(1);
  root.style.setProperty('--veil','1');
  root.style.removeProperty('--caption-opacity');
  canvas.style.opacity='1';
  const continueToGalaxy=!skipped&&chainToStory&&(!fallingBack||window.JL_V9_READY);
  const storyPrestarted=storyRequested;
  if(skipped&&storyPrestarted)document.dispatchEvent(new CustomEvent('jl:portrait-skipped'));
  chainToStory=false;
  if(continueToGalaxy&&!storyPrestarted)window.JL_V11_STORY_PENDING=true;
  else if(!continueToGalaxy)window.JL_V11_STORY_PENDING=false;
  document.dispatchEvent(new CustomEvent('jl:portrait-finished',{detail:{skipped,continueToGalaxy,storyPrestarted}}));
  // When the camera story is already running, keep its Skip control
  // available to keyboard users. Otherwise restore the prior interaction.
  if(continueToGalaxy&&document.body.classList.contains('story-film'))
   $('skipTour')?.focus({preventScroll:true});
  else if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
  else if(document.activeElement===skipButton)$('mainContent')?.focus({preventScroll:true});
  returnFocus=null;
 }
 function tick(now){
  if(!playing)return;
  const diff=lastTime?Math.min(55,Math.max(0,now-lastTime)):16;
  elapsed+=diff;lastTime=now;
  const quick=reduced.matches;
  const total=quick?3500:duration;
  if(!quick&&!sceneReady&&!fallingBack&&elapsed>=HANDOFF_START){
   // A slow Three.js load must not force the portrait to dissolve into
   // an empty universe. Hold the formed face for a bounded interval.
   sceneReady=(window.JL_V11_CONTINUUM?.count?.()||0)>=model.count;
   if(!sceneReady&&sceneHold<MAX_SCENE_HOLD){
    sceneHold+=diff;elapsed=HANDOFF_START;
   }else if(!sceneReady)fallingBack=true;
  }
  const phase=elapsed>(quick?450:5800)?'release':
   elapsed>(quick?20:CAPTION_IN_START)?'formed':'assembling';
  if(root.dataset.phase!==phase){
   root.dataset.phase=phase;
   const portraitCopy=window.JL_V11_STORY?.portrait;
   const line=phase==='release'?portraitCopy?.release:phase==='formed'?portraitCopy?.formed:portraitCopy?.beginning;
   const caption=$('v11PortraitDescription');
   if(line&&caption&&phase!=='release'){
    caption.textContent=line;
    if(!quick&&typeof caption.animate==='function'){
     caption.animate([{opacity:.20,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],
      {duration:600,easing:'cubic-bezier(.22,1,.36,1)'});
    }
   }
   if(phase==='formed')window.JL_MIX.cue('intro');
   window.JL_V11_SOUND?.onPortraitPhase?.(phase);
  }
  if(quick){
   root.style.opacity=String(1-ease(clamp((elapsed-2900)/500,0,1)));
   root.style.setProperty('--caption-opacity',String(1-ease(clamp((elapsed-1600)/400,0,1))));
  }else{
   root.style.opacity=String(1-ease(clamp((elapsed-9100)/300,0,1)));
   // Fade the entire title before the galaxy emerges. Once invisible, it
   // stays invisible through the crossfade, dispersal and camera handoff.
   const titleIn=ease(clamp((elapsed-CAPTION_IN_START)/(CAPTION_IN_END-CAPTION_IN_START),0,1));
   const titleOut=1-ease(clamp((elapsed-CAPTION_OUT_START)/(CAPTION_OUT_END-CAPTION_OUT_START),0,1));
   root.style.setProperty('--caption-opacity',String(titleIn*titleOut));
  }
  paint(elapsed);
  if(!quick&&!fallingBack&&sceneReady&&chainToStory&&!storyRequested&&elapsed>=duration-245){
   // Start the continuous camera rail while the last transparent frames
   // of the portrait are still in motion, never after a visible hard cut.
   storyRequested=true;
   window.JL_V11_STORY_PENDING=true;
  }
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
  sceneReady=false;sceneHold=0;fallingBack=false;storyRequested=false;
  root.style.setProperty('--veil','1');
  root.style.setProperty('--caption-opacity',reduced.matches?'1':'0');
  canvas.style.opacity='1';
  window.JL_V11_CONTINUUM?.setHandoff?.(0);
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
   displayedPoints:model?.count||0,transition:sceneReady?'same-star-crossfade':fallingBack?'fallback':'forming',
   handoff:sceneReady?ease(clamp((elapsed-HANDOFF_START)/(HANDOFF_END-HANDOFF_START),0,1)):0,
   travel:sceneReady?clamp((elapsed-TRAVEL_START)/(TRAVEL_END-TRAVEL_START),0,1):1,
   cameraPush:clamp((elapsed-PUSH_START)/(PUSH_END-PUSH_START),0,1),
   source:'JL Universe V6 approved studio photograph'})
 };
 document.addEventListener('jl:story-requested',()=>start(true,true));
 // The entry dialog starts the portrait from a user gesture.
})();

