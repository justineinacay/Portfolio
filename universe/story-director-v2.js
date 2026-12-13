/* JL Universe: chapters, story pacing, and interaction choreography v2. */
(() => {
  'use strict';
  const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
  const engine=window.JLUniverseRenderer;
  const root=document.documentElement,cosmos=$('.cosmos'),storyTop=$('.story-top'),stack=$('#storyStack');
  if(!engine||!cosmos)return;
  const chapters=[
    {id:'spark',category:'IDENTITY',caption:'EVERY IDEA BEGINS SOMEWHERE',model:'portrait',camera:[-.018,.010,1.04]},
    {id:'proof',category:'THE WORK',caption:'CREATIVITY, MADE MEASURABLE',model:'lead',camera:[.045,-.024,1.13]},
    {id:'constellation',category:'THE COLLECTIVES',caption:'CONNECTED BY A SHARED PURPOSE',model:'collectives',camera:[-.044,.027,1.10]},
    {id:'north-star',category:'THE VISION',caption:'THE NEXT CHAPTER IS STILL UNWRITTEN',model:'town',camera:[.026,-.016,1.075]}
  ];
  const selectors=$$('[data-story]'),panels=$$('.story-panel[data-panel]'),prev=$('#previousStory'),next=$('#nextStory');
  const count=$('#chapterCurrent'),tag=$('#chapterTag'),category=$('#chapterCategory'),caption=$('#centerCaption');
  const nextLabel=$('#nextStoryLabel'),motion=$('#motionToggle'),motionLabel=$('#motionLabel');
  const introCaption=$('#cinematicCaption'),introProgress=$('#cinematicProgress'),skip=$('#skipCinematic');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width: 850px)');
  let active=0,initialized=false,manualPaused=false,seenInteraction=false,introToken=0,introRunning=false,hoverTimer=0,materialChoice='lead';
  const pad=n=>String(n).padStart(2,'0');
  function moving(){return !manualPaused&&!reduce.matches}
  function hashIndex(){const h=decodeURIComponent(location.hash.replace(/^#/,''));return chapters.findIndex(ch=>ch.id===h)}
  function cancelIntro(markSeen=true){
    introToken++;introRunning=false;
    root.classList.remove('is-introducing');
    if(skip)skip.hidden=true;
    if(introCaption)introCaption.hidden=true;
    if(introProgress)introProgress.hidden=true;
    if(markSeen){try{sessionStorage.setItem('jl-universe-intro-v2','seen')}catch(e){}}
  }
  function applyMotion(){
    const stopped=!moving();
    root.classList.toggle('motion-paused',stopped);
    motion.setAttribute('aria-pressed',String(stopped));
    motion.setAttribute('aria-label',stopped?'Resume particle animations':'Pause particle animations');
    motion.title=stopped?'Resume motion':'Pause motion';
    motionLabel.textContent=stopped?'Motion off':'Motion on';
    engine.setEnabled(!stopped);
    if(stopped&&introRunning){cancelIntro();engine.setStage(chapters[active].model,1)}
  }
  function select(which,user=false){
    const i=Math.min(3,Math.max(0,Number(which)||0));
    if(initialized&&active===i&&!introRunning)return;
    if(user)seenInteraction=true;
    if(introRunning)cancelIntro();
    initialized=true;active=i;
    const scene=chapters[active];
    if(active===1){materialChoice='lead';syncMaterialButtons()}
    panels.forEach((panel,j)=>{
      const visible=j===active;
      panel.hidden=!visible;
      panel.setAttribute('aria-hidden',String(!visible));
      panel.classList.toggle('is-active',visible);
    });
    selectors.forEach(b=>{
      const on=Number(b.dataset.story)===active;
      b.classList.toggle('is-current',on);
      b.setAttribute('aria-pressed',String(on));
      if(on)b.setAttribute('aria-current','step');
      else b.removeAttribute('aria-current');
    });
    count.textContent=pad(i+1);tag.textContent='CHAPTER '+pad(i+1)+' / 04';category.textContent=scene.category;
    caption.textContent=scene.caption;
    prev.disabled=i===0;
    nextLabel.textContent=i===3?'Start again':'Next story';
    next.setAttribute('aria-label',i===3?'Restart from the first story':'Go to the next story');
    cosmos.dataset.chapter=String(i);
    cosmos.style.setProperty('--nav-shift-x',(-scene.camera[0]*100).toFixed(1)+'px');
    cosmos.style.setProperty('--nav-shift-y',(scene.camera[1]*65).toFixed(1)+'px');
    engine.setCamera(scene.camera);
    engine.setStage(scene.model,i===0?1400:1700);
    clearTimeout(hoverTimer);
    if(stack)stack.scrollTop=0;
    if(user){
      try{history.replaceState(null,'','#'+scene.id)}catch(e){}
      if(mobile.matches)requestAnimationFrame(()=>storyTop.scrollIntoView({behavior:moving()?'smooth':'auto',block:'start'}));
    }
  }
  selectors.forEach(button=>button.addEventListener('click',()=>select(button.dataset.story,true)));
  prev.addEventListener('click',()=>select(active-1,true));
  next.addEventListener('click',()=>select(active===3?0:active+1,true));
  window.addEventListener('hashchange',()=>{const index=hashIndex();if(index>=0)select(index,false)});
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||''))return;
    if(e.key==='ArrowRight'){e.preventDefault();select((active+1)%4,true)}
    else if(e.key==='ArrowLeft'){e.preventDefault();select(Math.max(0,active-1),true)}
    else if(e.key==='Home'){e.preventDefault();select(0,true)}
    else if(e.key==='End'){e.preventDefault();select(3,true)}
    else if(e.key==='Escape'&&introRunning){cancelIntro();engine.setStage(chapters[active].model,750)}
  });
  let swipe=null;
  cosmos.addEventListener('touchstart',e=>{
    if(e.target.closest('button')||e.touches.length!==1){swipe=null;return}
    swipe=[e.touches[0].clientX,e.touches[0].clientY];
  },{passive:true});
  cosmos.addEventListener('touchend',e=>{
    if(!swipe||!e.changedTouches.length)return;
    const x=e.changedTouches[0].clientX-swipe[0],y=e.changedTouches[0].clientY-swipe[1];
    if(Math.abs(x)>65&&Math.abs(x)>1.35*Math.abs(y))select(x<0?(active+1)%4:Math.max(0,active-1),true);
    swipe=null;
  },{passive:true});
  cosmos.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||!moving())return;
    const b=cosmos.getBoundingClientRect();
    engine.setPointer(Math.max(-.5,Math.min(.5,(e.clientX-b.left)/b.width-.5)),Math.max(-.5,Math.min(.5,(e.clientY-b.top)/b.height-.5)));
  },{passive:true});
  cosmos.addEventListener('pointerleave',()=>engine.setPointer(0,0));

  const names=['lead','hospitality','recruitment'];
  const materialButtons=$$('[data-material]');
  const materialLabels={lead:'ACQUISITION / AUDIENCE & FOLLOW-UP',hospitality:'HOSPITALITY / LOCAL DISCOVERY',recruitment:'RECRUITMENT / OPPORTUNITIES'};
  function syncMaterialButtons(){
    materialButtons.forEach(b=>{
      const on=b.dataset.material===materialChoice;
      b.classList.toggle('is-selected',on);
      b.setAttribute('aria-pressed',String(on));
    });
  }
  function materialize(name){
    if(active!==1||!names.includes(name))return;
    clearTimeout(hoverTimer);
    materialChoice=name;syncMaterialButtons();
    caption.textContent=materialLabels[name];
    engine.setStage(name,1100);
  }
  materialButtons.forEach(b=>b.addEventListener('click',()=>materialize(b.dataset.material)));
  $$('.work-material').forEach((link,i)=>{
    if(!names[i])return;
    const preview=()=>{
      if(active===1&&!introRunning&&moving()){clearTimeout(hoverTimer);caption.textContent=materialLabels[names[i]];engine.setStage(names[i],950)}
    };
    const restore=()=>{
      if(active!==1)return;
      clearTimeout(hoverTimer);
      hoverTimer=setTimeout(()=>{if(active===1){caption.textContent=materialLabels[materialChoice];engine.setStage(materialChoice,1200)}},450);
    };
    link.addEventListener('pointerenter',preview);
    link.addEventListener('pointerleave',restore);
    link.addEventListener('focus',preview);
    link.addEventListener('blur',restore);
  });

  motion.addEventListener('click',()=>{
    manualPaused=!manualPaused;
    applyMotion();
  });
  reduce.addEventListener?.('change',applyMotion);
  skip?.addEventListener('click',()=>{seenInteraction=true;cancelIntro();engine.setStage(chapters[active].model,850)});

  async function intro(){
    if(!introCaption||!skip||!moving()||seenInteraction||hashIndex()>0)return;
    let seen=false;try{seen=!!sessionStorage.getItem('jl-universe-intro-v2')}catch(e){}
    if(seen)return;
    introRunning=true;root.classList.add('is-introducing');
    skip.hidden=false;introCaption.hidden=false;if(introProgress)introProgress.hidden=false;
    const token=++introToken;
    const moments=[
      ['logo','ONE SPARK',1600,1350],
      ['portrait','ONE PERSON. MANY IDEAS.',2050,1700],
      ['mind','CURIOSITY BECOMES CRAFT',1650,1350],
      ['scatter','IDEAS BECOME CONNECTIONS',1400,1350],
      ['portrait','WELCOME TO THE JL UNIVERSE',1350,1150]
    ];
    for(let i=0;i<moments.length;i++){
      if(token!==introToken||!moving())return;
      const [model,text,delay,morph]=moments[i];
      introCaption.textContent=text;
      if(introProgress)introProgress.style.setProperty('--intro-progress',String((i+1)/moments.length));
      engine.setStage(model,morph);
      await new Promise(resolve=>setTimeout(resolve,delay));
    }
    if(token===introToken)cancelIntro();
  }
  function onReady(){/* V3 owns the optional cinematic. Chapters stay immediately accessible. */}
  window.addEventListener('jl-universe-materials-ready',onReady,{once:true});

  root.classList.add('enhanced','cinematic-ready');
  const initial=hashIndex();
  initialized=false;
  select(initial>=0?initial:0,false);
  document.getElementById('year').textContent=String(new Date().getFullYear());
  applyMotion();
  if(engine.loaded())onReady();
  window.JLUniverseStory={go:select,active:()=>active,materialize,chapters:chapters.map(c=>c.id)};
})();
