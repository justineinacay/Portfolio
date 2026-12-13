/* The JL Universe · Cinematic Story V3
   One persistent renderer, four truthful chapters, accessible playback.
   This file coordinates existing models; it never creates replacement canvases. */
(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const renderer = window.JLUniverseRenderer;
  const story = window.JLUniverseStory;
  const gate = $('#universeGate');
  const start = $('#beginUniverse');
  const bypass = $('#skipUniverseGate');
  const replay = $('#replayUniverse');
  const film = $('#filmNarration');
  const filmKicker = $('#filmKicker');
  const filmText = $('#filmText');
  const filmFill = $('#filmFill');
  const filmSkip = $('#filmSkip');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motion = $('#motionToggle');
  const featured = $('#featuredMaterial');
  const featureImage = $('#featuredImage');
  const featureTitle = $('#featuredTitle');
  const featureDescription = $('#featuredDescription');
  const featureLink = $('#featuredLink');
  if (!renderer || !story || !gate || !film || !start || !bypass) return;

  const assets = {
    lead: {
      title: 'From traffic to qualified leads',
      description: 'Selected acquisition artwork and a case study about audience fit, lead routing, and campaign decisions.',
      src: '../assets/creative-work/remotelineus-va.webp',
      alt: 'RemoteLineUS recruitment and acquisition creative from the portfolio',
      href: '../case-studies/lead-generation.html'
    },
    hospitality: {
      title: 'Attention that becomes customer action',
      description: 'A real Chainsmoker promotional visual, paired with the hospitality campaign story and reported outcomes.',
      src: '../assets/creative-work/chainsmoker-teaser.webp',
      alt: 'Chainsmoker BBQ campaign promotional visual',
      href: '../case-studies/hospitality.html'
    },
    recruitment: {
      title: 'Opportunities made easier to discover',
      description: 'A portfolio reconstruction representing employer-branding work; the case study separates its evidence from illustrative materials.',
      src: '../assets/editorial-reconstructions/posters-01.webp',
      alt: 'Reconstructed recruitment poster in the portfolio',
      href: '../case-studies/recruitment.html'
    }
  };

  function showMaterial(name) {
    const material = assets[name];
    if (!material || !featured) return;
    featured.dataset.material = name;
    featureTitle.textContent = material.title;
    featureDescription.textContent = material.description;
    featureLink.href = material.href;
    featureImage.alt = material.alt;
    if (featureImage.getAttribute('src') !== material.src) {
      featured.classList.remove('material-arrived');
      featureImage.src = material.src;
      requestAnimationFrame(() => featured.classList.add('material-arrived'));
    }
  }
  for (const button of document.querySelectorAll('[data-material]')) {
    button.addEventListener('click', () => showMaterial(button.dataset.material));
  }
  showMaterial('lead');

  /* Cues span 44.7 seconds. The existing particle buffer travels between
     assets; no canvas or star instances are replaced between cues. */
  const cues = [
    {chapter:0,stage:'logo',      label:'PROLOGUE',          line:'Every universe begins with one spark.',duration:4200,morph:2400},
    {chapter:0,stage:'portrait',  label:'01 / THE SPARK',    line:'I am Justine. I turn creativity into action.',duration:5200,morph:2300},
    {chapter:0,stage:'mind',      label:'01 / THE SPARK',    line:'Curiosity becomes strategy. Strategy becomes craft.',duration:4500,morph:1800},
    {chapter:0,stage:'scatter',   label:'THE CONNECTION',   line:'An idea means more when it reaches people.',duration:3300,morph:1550},
    {chapter:1,stage:'lead',      label:'02 / THE PROOF',    line:'The strongest ideas leave evidence.',duration:5600,morph:2200},
    {chapter:1,stage:'hospitality',label:'02 / THE PROOF',  line:'Campaigns become meaningful when people take action.',duration:4400,morph:1900},
    {chapter:2,stage:'collectives',label:'03 / THE COLLECTIVES',line:'One ambition connects four disciplines.',duration:6600,morph:2400},
    {chapter:3,stage:'town',      label:'04 / THE NORTH STAR',line:'I am building toward a place to learn, work, and belong.',duration:6300,morph:2600},
    {chapter:3,stage:'scatter',   label:'THE NEXT STORY',   line:'The next story has not been written yet.',duration:4600,morph:1900}
  ];
  const total = cues.reduce((sum,cue) => sum + cue.duration,0);
  let running=false,elapsed=0,lastFrame=0,currentCue=-1,frame=0;
  let savedFocus=null;
  const storageKey='jl-universe-v3-visited';

  function rememberVisit() {
    try { sessionStorage.setItem(storageKey,'1'); } catch (_) {}
  }
  function wasVisited() {
    try { return sessionStorage.getItem(storageKey)==='1'; } catch (_) { return false; }
  }
  function closeGate() {
    rememberVisit();
    if (gate.open) gate.close();
    document.documentElement.classList.remove('universe-gate-open');
  }
  function openGate() {
    if (running) finish(false);
    savedFocus=document.activeElement;
    document.documentElement.classList.add('universe-gate-open');
    if (!gate.open) gate.showModal();
    start.focus({preventScroll:true});
  }

  function setCue(index) {
    if (index===currentCue) return;
    currentCue=index;
    const cue=cues[index];
    if (!cue) return;
    const activeChapter=story.active();
    if (cue.chapter!==activeChapter) story.go(cue.chapter,false);
    renderer.setStage(cue.stage,cue.morph);
    filmKicker.textContent=cue.label;
    filmText.textContent=cue.line;
    film.classList.remove('film-cue-in');
    void film.offsetWidth;
    film.classList.add('film-cue-in');
    if (cue.stage in assets) {
      showMaterial(cue.stage);
      document.querySelectorAll('[data-material]').forEach(button => {
        const selected=button.dataset.material===cue.stage;
        button.classList.toggle('is-selected',selected);
        button.setAttribute('aria-pressed',String(selected));
      });
    }
  }

  function finish(complete) {
    if (!running) return;
    running=false;
    cancelAnimationFrame(frame);
    frame=0;
    document.documentElement.classList.remove('universe-playing');
    film.hidden=true;
    film.classList.remove('film-cue-in');
    if (complete) {
      story.go(3,false);
      renderer.setStage('town',1350);
      const end=$('#northStarTitle');
      if (end && !reduce.matches) {
        end.classList.add('cinematic-completed');
        window.setTimeout(()=>end.classList.remove('cinematic-completed'),1450);
      }
    } else {
      const i=story.active();
      const stages=['portrait','lead','collectives','town'];
      renderer.setStage(stages[i]||'portrait',850);
      if (i===1) {
        showMaterial('lead');
        document.querySelectorAll('[data-material]').forEach(button => {
          const selected=button.dataset.material==='lead';
          button.classList.toggle('is-selected',selected);
          button.setAttribute('aria-pressed',String(selected));
        });
      }
    }
    currentCue=-1;
  }
  function tick(now) {
    if (!running) return;
    if (!lastFrame) lastFrame=now;
    /* Avoid skipping a chapter after a browser has been backgrounded. */
    if (!document.hidden) elapsed += Math.min(70,Math.max(0,now-lastFrame));
    lastFrame=now;
    let sum=0,next=cues.length-1;
    for (let i=0;i<cues.length;i++) {
      sum+=cues[i].duration;
      if (elapsed<sum) { next=i; break; }
    }
    if (elapsed>=total) { finish(true); return; }
    setCue(next);
    filmFill.style.transform='scaleX('+Math.min(1,elapsed/total).toFixed(4)+')';
    frame=requestAnimationFrame(tick);
  }
  function beginFilm() {
    closeGate();
    if (reduce.matches || motion?.getAttribute('aria-pressed')==='true') {
      story.go(0,false);
      renderer.setStage('portrait',1);
      $('#stories')?.scrollIntoView({behavior:'auto',block:'start'});
      return;
    }
    if (running) finish(false);
    running=true;
    elapsed=0;
    lastFrame=0;
    currentCue=-1;
    filmFill.style.transform='scaleX(0)';
    film.hidden=false;
    document.documentElement.classList.add('universe-playing');
    story.go(0,false);
    filmSkip.focus({preventScroll:true});
    frame=requestAnimationFrame(tick);
  }

  start.addEventListener('click',beginFilm);
  bypass.addEventListener('click',()=>{
    closeGate();
    story.go(0,false);
    renderer.setStage('portrait',850);
    document.querySelector('.star-node[data-story="0"]')?.focus({preventScroll:true});
  });
  replay?.addEventListener('click',openGate);
  filmSkip?.addEventListener('click',()=>{
    finish(false);
    $('#nextStory')?.focus({preventScroll:true});
  });
  gate.addEventListener('cancel',event=>{
    event.preventDefault();
    closeGate();
    $('#nextStory')?.focus({preventScroll:true});
  });
  /* Listening before the other controllers guarantees manual control wins. */
  document.addEventListener('click',event=>{
    if (!running) return;
    if (event.target.closest('[data-story],#nextStory,#previousStory,[data-material]')) finish(false);
  },true);
  document.addEventListener('keydown',event=>{
    if (running && event.key==='Escape') {
      event.preventDefault();
      finish(false);
      $('#nextStory')?.focus({preventScroll:true});
    }
  },true);
  motion?.addEventListener('click',()=>{if(running)finish(false)});
  reduce.addEventListener?.('change',()=>{if(reduce.matches&&running)finish(false)});

  /* A deliberate portal transition, with an immediate path for reduced motion. */
  const portal=$('.town-portal');
  if (portal) portal.addEventListener('click',event=>{
    if (event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0)return;
    if (reduce.matches||motion?.getAttribute('aria-pressed')==='true')return;
    event.preventDefault();
    const url=portal.href;
    portal.classList.add('portal-entering');
    renderer.setStage('scatter',700);
    window.setTimeout(()=>{window.location.href=url},850);
  });

  window.JLUniverseExperience={
    play:beginFilm,
    skip:()=>finish(false),
    replay:openGate,
    state:()=>({running,elapsed,total,chapter:story.active(),particleMode:renderer.mode()})
  };
  if (!wasVisited() && !location.hash) {
    /* Dialog stays optional. Story content is visible and usable if JS is off. */
    openGate();
  }
})();
