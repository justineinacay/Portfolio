(() => {
  'use strict';

  const root = document.documentElement;
  const canvas = document.getElementById('particleCanvas');
  const cosmos = document.querySelector('.cosmos');
  const stack = document.getElementById('storyStack');
  const storyTop = document.querySelector('.story-top');
  const panels = [...document.querySelectorAll('.story-panel[data-panel]')];
  const selectors = [...document.querySelectorAll('[data-story]')];
  const nodeButtons = [...document.querySelectorAll('.star-node[data-story]')];
  const prev = document.getElementById('previousStory');
  const next = document.getElementById('nextStory');
  const nextLabel = document.getElementById('nextStoryLabel');
  const count = document.getElementById('chapterCurrent');
  const chapterTag = document.getElementById('chapterTag');
  const categoryTag = document.getElementById('chapterCategory');
  const caption = document.getElementById('centerCaption');
  const toggle = document.getElementById('motionToggle');
  const motionLabel = document.getElementById('motionLabel');
  const ctx = canvas && canvas.getContext('2d', {alpha:true,desynchronized:true});
  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobileQuery = window.matchMedia('(max-width: 850px)');

  const stories = [
    {id:'spark', category:'IDENTITY', caption:'EVERY IDEA BEGINS SOMEWHERE'},
    {id:'proof', category:'THE WORK', caption:'CREATIVITY, MADE MEASURABLE'},
    {id:'constellation', category:'THE COLLECTIVES', caption:'CONNECTED BY A SHARED PURPOSE'},
    {id:'north-star', category:'THE VISION', caption:'THE NEXT CHAPTER IS STILL UNWRITTEN'}
  ];

  let active=0,manualPaused=false,reduced=reduceQuery.matches,frame=0,now=0,w=1,h=1,dpr=1;
  let particles=[],background=[],logoMask=[],pointerX=0,pointerY=0,targetPX=0,targetPY=0;
  let running=false,painting=false,ready=false,initialized=false;
  const palettes=[
    ['#b4c5ff','#dce5ff','#8e9ddc'],
    ['#86aaff','#c6d7ff','#f7d398'],
    ['#9c9eff','#8fdac4','#ffc955','#eb7a88'],
    ['#d9c4ff','#fee0a1','#8fb5ff']
  ];
  const rand=n=>{const x=Math.sin(n*127.1+91.7)*43758.5453123;return x-Math.floor(x)};
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const pad=n=>String(n).padStart(2,'0');
  const safeMotion=()=>!manualPaused&&!reduced;

  function setStory(which, user=false) {
    const nextIndex=clamp(Number(which)||0,0,stories.length-1);
    if(initialized && nextIndex===active) return;
    initialized=true;
    active=nextIndex;
    const story=stories[active];
    panels.forEach((panel,i)=>{
      panel.classList.toggle('is-active',i===active);
      if(root.classList.contains('enhanced')){
        panel.hidden=i!==active;
        panel.setAttribute('aria-hidden',String(i!==active));
      }
    });
    selectors.forEach(button=>{
      const yes=Number(button.dataset.story)===active;
      button.classList.toggle('is-current',yes);
      if(yes)button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
      button.setAttribute('aria-pressed',String(yes));
    });
    count.textContent=pad(active+1);
    chapterTag.textContent='CHAPTER '+pad(active+1)+' / 04';
    categoryTag.textContent=story.category;
    caption.textContent=story.caption;
    prev.disabled=active===0;
    nextLabel.textContent=active===stories.length-1?'Start again':'Next story';
    next.setAttribute('aria-label',active===stories.length-1?'Restart at the first story':'Go to the next story');
    if(ready){
      try{window.history.replaceState(null,'','#'+story.id)}catch(error){/* history may be restricted in local previews */}
    }
    if(stack)stack.scrollTop=0;
    if(ctx) setTargets();
    if(!safeMotion())drawFrame(0,true);
    if(user && mobileQuery.matches){
      requestAnimationFrame(()=>{
        storyTop.scrollIntoView({behavior:safeMotion()?'smooth':'auto',block:'start'});
      });
    }
  }

  function startStoryFromHash() {
    const wanted=decodeURIComponent(location.hash.replace(/^#/,'')); 
    const i=stories.findIndex(story=>story.id===wanted);
    return i>=0?i:0;
  }

  selectors.forEach(button=>button.addEventListener('click',()=>setStory(button.dataset.story,true)));
  prev.addEventListener('click',()=>setStory(active-1,true));
  next.addEventListener('click',()=>setStory(active===3?0:active+1,true));
  window.addEventListener('hashchange',()=>{
    const i=startStoryFromHash();
    if(i!==active)setStory(i,false);
  });
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||''))return;
    if(e.key==='ArrowRight'){e.preventDefault();setStory((active+1)%4,true)}
    else if(e.key==='ArrowLeft'){e.preventDefault();setStory(Math.max(0,active-1),true)}
    else if(e.key==='Home'){e.preventDefault();setStory(0,true)}
    else if(e.key==='End'){e.preventDefault();setStory(3,true)}
  });
  let touchStart=null;
  cosmos.addEventListener('touchstart',e=>{
    if(e.target.closest('button')){touchStart=null;return}
    if(e.touches.length!==1)return;
    touchStart={x:e.touches[0].clientX,y:e.touches[0].clientY};
  },{passive:true});
  cosmos.addEventListener('touchend',e=>{
    if(!touchStart||!e.changedTouches.length)return;
    const dx=e.changedTouches[0].clientX-touchStart.x;
    const dy=e.changedTouches[0].clientY-touchStart.y;
    if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.4)setStory(dx<0?(active+1)%4:Math.max(0,active-1),true);
    touchStart=null;
  },{passive:true});
  cosmos.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return;
    const r=cosmos.getBoundingClientRect();
    targetPX=clamp((e.clientX-r.left)/r.width-.5,-.5,.5)*18;
    targetPY=clamp((e.clientY-r.top)/r.height-.5,-.5,.5)*12;
  },{passive:true});
  cosmos.addEventListener('pointerleave',()=>{targetPX=0;targetPY=0});

  function refreshMotion() {
    reduced=reduceQuery.matches;
    const stopped=manualPaused||reduced;
    root.classList.toggle('motion-paused',stopped);
    toggle.setAttribute('aria-pressed',String(stopped));
    toggle.setAttribute('aria-label',stopped?'Resume animated particles':'Pause animated particles');
    toggle.setAttribute('title',stopped?'Resume motion':'Pause motion');
    motionLabel.textContent=stopped?'Motion off':'Motion on';
    if(stopped){stop();drawFrame(0,true)}
    else start();
  }
  toggle.addEventListener('click',()=>{manualPaused=!manualPaused;refreshMotion()});
  if(reduceQuery.addEventListener)reduceQuery.addEventListener('change',refreshMotion);
  else reduceQuery.addListener(refreshMotion);

  function createBackground(){
    background=[];
    const n=w<650?75:w<1100?115:165;
    for(let i=0;i<n;i++){
      background.push({
        x:rand(13+i*2)*w,y:rand(71+i*3)*h,
        r:i%13===0?1.35:.35+rand(i*15+5)*.55,
        alpha:.15+rand(i*6+3)*.35,
        phase:rand(i*9+1)*6.28
      });
    }
  }
  function makeParticles(){
    const countParticles=w<650?260:w<1100?440:720;
    particles=Array.from({length:countParticles},(_,i)=>{
      const r=rand(i*7+3),a=rand(i*11+7)*Math.PI*2;
      return {
        x:w*.5+Math.cos(a)*r*w*.65,
        y:h*.5+Math.sin(a)*r*h*.7,
        tx:w*.5,ty:h*.5,
        size:i%17===0?1.8:i%7===0?1.25:.65,
        seed:rand(i*3+33),
        phase:rand(i*33+9)*6.28,
        color:'#a6b8ef'
      };
    });
    setTargets();
  }

  function sampleLogo(image) {
    try{
      const off=document.createElement('canvas');off.width=off.height=168;
      const c=off.getContext('2d',{willReadFrequently:true});
      if(!c)return;
      c.clearRect(0,0,168,168);
      if(image){
        const ratio=Math.min(152/image.naturalWidth,152/image.naturalHeight);
        const iw=image.naturalWidth*ratio,ih=image.naturalHeight*ratio;
        c.drawImage(image,(168-iw)/2,(168-ih)/2,iw,ih);
      }else{
        c.fillStyle='#fff';
        c.font='800 124px Manrope,Arial,sans-serif';
        c.textAlign='center';c.textBaseline='middle';c.fillText('JL',84,91);
      }
      const dat=c.getImageData(0,0,168,168).data;
      const points=[];
      for(let y=0;y<168;y+=3)for(let x=0;x<168;x+=3){
        const a=dat[(y*168+x)*4+3];
        if(a>65&&rand(x*31+y*13)>.18)points.push({x:(x-84)/84,y:(y-84)/84});
      }
      if(points.length>50)logoMask=points;
    }catch(error){/* fallback remains available */}
    if(!logoMask.length&&image)sampleLogo(null);
    if(ctx)setTargets();
  }

  function pointAt(i,n){
    const seed=rand(i*17+4),u=(i+.5)/n,turn=i*2.399963;
    if(active===0){
      const m=logoMask.length?logoMask[Math.floor(rand(i*13+15)*logoMask.length)]:null;
      if(m)return {x:.5+m.x*.225,y:.5+m.y*.32,col:palettes[0][i%3]};
      return {x:.5+Math.cos(turn)*Math.sqrt(u)*.19,y:.5+Math.sin(turn)*Math.sqrt(u)*.27,col:palettes[0][i%3]};
    }
    if(active===1){
      const shape=i%5;
      if(shape===0||shape===1){
        const x=.18+u*.66;
        const curve=.60-.29*Math.pow(u,1.65)-.075*Math.sin(u*4*Math.PI);
        return {x:x,y:curve+(seed-.5)*.04,col:palettes[1][i%3]};
      }
      const c=i%3,px=.32+c*.17,py=.77-[.13,.28,.45][c];
      return {x:px+(seed-.5)*.13,y:py+rand(i*7+17)*.19,col:palettes[1][(c+1)%3]};
    }
    if(active===2){
      const q=i%4;
      const centers=[[.31,.34],[.68,.31],[.34,.68],[.69,.68]];
      const distance=Math.sqrt(rand(i*23+14))*.10;
      const a=turn;
      return {x:centers[q][0]+Math.cos(a)*distance,y:centers[q][1]+Math.sin(a)*distance*1.24,col:['#6da9ff','#72d7b4','#ffd66a','#ee8290'][q]};
    }
    const mode=i%4;
    if(mode===0){const a=turn,r=Math.sqrt(u);return{x:.5+Math.cos(a)*.13*r,y:.23+Math.sin(a)*.16*r,col:palettes[3][i%3]}}
    if(mode===1){const x=.1+u*.8;return{x,y:.76+.04*Math.sin(u*5*Math.PI)+(seed-.5)*.015,col:palettes[3][i%3]}}
    const cluster=mode===2?.3:.7;
    const roofX=.16+rand(i*3+10)*.28;
    const x=mode===2?roofX:roofX+.40;
    const y=.53+.22*rand(i*43+6);
    return{x,y,col:palettes[3][i%3]};
  }

  function setTargets(){
    if(!ctx||!particles.length)return;
    for(let i=0;i<particles.length;i++){
      const target=pointAt(i,particles.length);
      particles[i].tx=clamp(target.x,.04,.96)*w;
      particles[i].ty=clamp(target.y,.06,.94)*h;
      particles[i].color=target.col;
    }
  }

  function resize(){
    if(!ctx)return;
    const rect=cosmos.getBoundingClientRect();
    const ww=Math.round(rect.width),hh=Math.round(rect.height);
    if(!ww||!hh)return;
    w=ww;h=hh;dpr=Math.min(window.devicePixelRatio||1,1.75);
    canvas.width=Math.round(w*dpr);
    canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    createBackground();
    makeParticles();
    if(!safeMotion())drawFrame(0,true);
  }

  function drawConstellations(time){
    const nodes=[[.25,.25],[.77,.32],[.22,.73],[.79,.76]];
    const cx=w*.5+pointerX*.23,cy=h*.5+pointerY*.23;
    ctx.save();ctx.lineWidth=.65;
    for(let i=0;i<4;i++){
      const p=nodes[i];
      const nx=p[0]*w,ny=p[1]*h;
      ctx.strokeStyle=i===active?'rgba(154,185,255,.42)':'rgba(100,130,214,.18)';
      ctx.beginPath();ctx.moveTo(cx,cy);
      ctx.bezierCurveTo(lerp(cx,nx,.33),cy-h*.13,lerp(cx,nx,.67),ny+h*.08,nx,ny);
      ctx.stroke();
      const t=(time*.045+i*.22)%1;
      const q=1-t;
      const x=q*q*q*cx+3*q*q*t*lerp(cx,nx,.33)+3*q*t*t*lerp(cx,nx,.67)+t*t*t*nx;
      const y=q*q*q*cy+3*q*q*t*(cy-h*.13)+3*q*t*t*(ny+h*.08)+t*t*t*ny;
      ctx.globalAlpha=i===active?.8:.25;
      ctx.fillStyle='#bfd2ff';
      ctx.beginPath();ctx.arc(x,y,i===active?1.6:.9,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }

  function drawFrame(time,still=false){
    if(!ctx)return;
    const seconds=(time||0)*.001;
    ctx.clearRect(0,0,w,h);
    pointerX=lerp(pointerX,still?0:targetPX,.05);
    pointerY=lerp(pointerY,still?0:targetPY,.05);
    for(const b of background){
      const alpha=still?b.alpha:clamp(b.alpha+Math.sin(seconds*.7+b.phase)*.1,.05,.72);
      ctx.globalAlpha=alpha;
      ctx.fillStyle='#c5d2fb';
      ctx.beginPath();ctx.arc(b.x+pointerX*.35,b.y+pointerY*.35,b.r,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=1;
    drawConstellations(still?0:seconds);
    const smooth=still?1:.062;
    for(const p of particles){
      if(still){p.x=p.tx;p.y=p.ty;}
      else{p.x+=(p.tx-p.x)*smooth*(.7+p.seed*.8);p.y+=(p.ty-p.y)*smooth*(.7+p.seed*.8);}
      const dx=still?0:Math.sin(seconds*.65+p.phase)*.75;
      const dy=still?0:Math.cos(seconds*.53+p.phase)*.55;
      const x=p.x+dx+pointerX*.44,y=p.y+dy+pointerY*.44;
      ctx.globalAlpha=.34+p.seed*.6;
      ctx.fillStyle=p.color;
      ctx.beginPath();ctx.arc(x,y,p.size,0,Math.PI*2);ctx.fill();
      if(p.size>1.5){
        ctx.globalAlpha=.11;
        ctx.beginPath();ctx.arc(x,y,p.size*4,0,Math.PI*2);ctx.fill();
      }
    }
    ctx.globalAlpha=1;
    ctx.fillStyle='rgba(187,207,255,.88)';
    ctx.beginPath();ctx.arc(w*.5+pointerX*.2,h*.5+pointerY*.2,2.2,0,Math.PI*2);ctx.fill();
  }

  function loop(time){
    if(!running||document.hidden)return;
    frame=requestAnimationFrame(loop);
    const targetFPS=w<650?30:60;
    if(time-now<1000/targetFPS-.8)return;
    now=time;
    drawFrame(time);
  }
  function stop(){
    running=false;
    if(frame)cancelAnimationFrame(frame);
    frame=0;
  }
  function start(){
    if(!ctx||running||document.hidden||!safeMotion())return;
    running=true;now=0;frame=requestAnimationFrame(loop);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else{if(!safeMotion())drawFrame(0,true);else start()}});
  if(ctx){
    const logo=new Image();
    logo.decoding='async';
    logo.onload=()=>sampleLogo(logo);
    logo.onerror=()=>sampleLogo(null);
    logo.src='../jl-town/assets/buildings/JL_Town_Buildings/Official_JL_Monogram_Transparent.png';
    if('ResizeObserver' in window)new ResizeObserver(resize).observe(cosmos);
    else window.addEventListener('resize',resize);
  }

  root.classList.add('enhanced');
  ready=true;
  setStory(startStoryFromHash(),false);
  document.getElementById('year').textContent=String(new Date().getFullYear());
  if(ctx)resize();
  refreshMotion();
})();
