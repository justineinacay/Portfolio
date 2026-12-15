/* JL Universe V11: navigation, real exploration data, portfolio proof and Atmosphere. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const shell=$('shell');if(!shell)return;
 const data=window.JL_V9_DATA||{groups:[],projects:[],brands:[],facts:[]};
 const ids=(data.anchorOrder||[]).slice();
 const storageKey='jl-universe-v11-passport',settingsKey='jl-universe-v11-atmosphere';
 const nf=new Intl.NumberFormat('en-PH');
 const sheetIds=['v11ObservatoryPanel','v11PassportPanel','v11ConstellationMenu'];
 let activeSheet=null,previousTrigger=null,lastSeen=[];
 function safeStorageGet(key,fallback){try{const v=JSON.parse(localStorage.getItem(key)||'null');return v??fallback}catch(_){return fallback}}
 function safeStorageSet(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch(_){}}
 function storedSeen(){
  const value=safeStorageGet(storageKey,[]);
  return Array.isArray(value)?value.filter(id=>ids.includes(id)):[];
 }
 function setNav(name){
  document.querySelectorAll('[data-v11-action]').forEach(btn=>{
   btn.classList.toggle('v11-nav-active',btn.dataset.v11Action===name);
  });
 }
 function closeSheets(focus=false){
  for(const id of sheetIds){const e=$(id);if(e)e.hidden=true}
  document.querySelectorAll('[data-v11-action][aria-expanded]').forEach(b=>b.setAttribute('aria-expanded','false'));
  const restore=previousTrigger;activeSheet=null;previousTrigger=null;
  if(focus)restore?.focus({preventScroll:true});
 }
 function toggleSheet(id,trigger,nav){
  if(activeSheet===id){closeSheets(true);setNav('explore');return}
  closeSheets(false);activeSheet=id;previousTrigger=trigger||document.activeElement;
  const el=$(id);if(!el)return;
  el.hidden=false;if(trigger?.hasAttribute('aria-expanded'))trigger.setAttribute('aria-expanded','true');
  setNav(nav);
  if(id!=='v11ConstellationMenu'){
   const button=el.querySelector('.v11-sheet-close');button?.focus({preventScroll:true});
  }
 }
 function showGroupFromPassport(id){
  closeSheets(false);setNav('explore');
  const diag=window.JL_V11_DIAGNOSTICS||window.JL_V9_DIAGNOSTICS;
  if(typeof diag?.focus==='function'){diag.focus(id);return}
  document.querySelector('.anchor-label[data-id="'+id+'"]')?.click();
 }
 function renderPassport(seen){
  lastSeen=[...new Set(seen.filter(id=>ids.includes(id)))];
  const count=lastSeen.length,total=Math.max(1,ids.length),percent=Math.round(count/total*100);
  if($('v11Explored'))$('v11Explored').textContent=String(count);
  if($('v11ObsExplored'))$('v11ObsExplored').textContent=count+' / '+ids.length;
  if($('v11PassportProgress'))$('v11PassportProgress').textContent=count+' of '+ids.length+' constellations';
  if($('v11PassportPercent'))$('v11PassportPercent').textContent=percent+'%';
  if($('v11PassportFill'))$('v11PassportFill').style.width=percent+'%';
  if($('v11PassportMiniBar'))$('v11PassportMiniBar').firstElementChild.style.width=percent+'%';
  if($('v11PassportMiniLabel'))$('v11PassportMiniLabel').textContent=count+' / '+ids.length+' explored';
  const list=$('v11PassportList');if(!list)return;
  list.replaceChildren();
  for(const group of (data.groups||[])){
   const collected=lastSeen.includes(group.id);
   const btn=document.createElement('button');btn.type='button';
   btn.style.setProperty('--passport-color',group.color||'#b2a5ef');
   btn.setAttribute('aria-label',group.title+', '+(collected?'discovered':'not yet discovered')+'. Open this constellation.');
   const orb=document.createElement('span');orb.className='v11-passport-orb';orb.textContent=collected?'✦':'✧';orb.setAttribute('aria-hidden','true');btn.appendChild(orb);
   const copy=document.createElement('span');
   const title=document.createElement('strong');title.textContent=group.title;
   const detail=document.createElement('small');detail.textContent=collected?'Discovered · Explore again':'Undiscovered · Select to visit';
   copy.append(title,detail);btn.appendChild(copy);
   btn.addEventListener('click',()=>showGroupFromPassport(group.id));
   list.appendChild(btn);
  }
 }
 function applyPublicAnalytics(obj){
  if(!obj||typeof obj!=='object')return;
  const sessions=Number(obj.unique_sessions),views=Number(obj.total_views);
  const isSessions=Number.isFinite(sessions)&&sessions>=0,hasViews=Number.isFinite(views)&&views>=0;
  if(!isSessions&&!hasViews)return;
  const amount=isSessions?sessions:views;
  const type=isSessions?'Recorded browser sessions':'Recorded page views';
  $('travelerCount').textContent=nf.format(amount);
  const label=$('travelerStatus').querySelector('span:nth-child(2)');
  if(label)label.textContent=isSessions?'JOURNEYS':'PAGE VIEWS';
  $('travelerStatus').dataset.ready='true';
  $('travelerStatus').title=type+' across the portfolio. Not a count of unique people.';
  $('v11ObsVisitCount').textContent=nf.format(amount);
  $('v11ObsVisitType').textContent=type;
 }
 function renderExperienceProof(){
  const related=$('panelFacts');if(!related)return;
  // Both lists are explicitly based on authored portfolio facts and roles.
  const prior=related.querySelectorAll('.v11-experience-list,.v11-impact-list');
  prior.forEach(el=>el.remove());
  const experiences=document.createElement('div');experiences.className='v11-experience-list';
  for(const brand of (data.brands||[])){
   const button=document.createElement('button');button.type='button';button.className='v11-experience-row';
   const head=document.createElement('strong');head.textContent=brand.role;
   const where=document.createElement('small');where.textContent=brand.title+'  ·  '+brand.period;
   const summary=document.createElement('span');summary.textContent=brand.description;
   button.append(head,where,summary);
   button.addEventListener('click',()=>{
    const target=document.querySelector('.brand-label[data-brand="'+brand.id+'"]');
    target?.click();
   });
   experiences.appendChild(button);
  }
  related.appendChild(experiences);
  const evidence=document.createElement('div');evidence.className='v11-impact-list';
  const caption=document.createElement('p');caption.className='v11-proof-caution';
  caption.textContent='The following outcomes are résumé-reported or based on the authored portfolio. They are not independent third-party verification.';
  evidence.appendChild(caption);
  for(const fact of (data.facts||[]).filter(f=>f.group==='corp')){
   const item=document.createElement('article');item.className='v11-impact-item';
   const title=document.createElement('strong');title.textContent=fact.title;
   const desc=document.createElement('p');desc.textContent=fact.description;
   item.append(title,desc);evidence.appendChild(item);
  }
  related.appendChild(evidence);
 }
 function renderCorporateOverview(){
  const related=$('panelFacts');
  if(!related||!data?.brands)return;
  related.querySelector('.v11-corporate-overview')?.remove();
  const shown=$('panelTitle')?.textContent||'Corporate';
  const brand=(data.brands||[]).find(b=>b.title===shown);
  const overview=document.createElement('div');overview.className='v11-corporate-overview';
  const eyebrow=document.createElement('span');eyebrow.className='v11-overview-eyebrow';
  eyebrow.textContent=brand?'AN EXPERIENCE IN THE UNIVERSE':'THE CAREER BEHIND THE UNIVERSE';
  overview.appendChild(eyebrow);
  const note=document.createElement('p');note.className='v11-overview-note';
  note.textContent=brand?
   'My work with '+brand.title+' as '+brand.role+' is one chapter of the experience that shaped how I approach growth and building.':
   'My professional journey connects the organizations I have worked with, the problems I have solved, and the experience I continue bringing into the ventures I build.';
  overview.appendChild(note);
  const fields=document.createElement('div');fields.className='v11-overview-metrics';
  for(const [label,value] of (brand?[
    ['Role',brand.role],['Period',brand.period]
   ]:[
    ['Organizations',String((data.brands||[]).length)],
    ['Documented highlights',String((data.facts||[]).filter(f=>f.group==='corp').length)]
   ])){
   const box=document.createElement('div');box.className='v11-overview-metric';
   const heading=document.createElement('strong');heading.textContent=value;
   const desc=document.createElement('span');desc.textContent=label;
   box.append(heading,desc);fields.appendChild(box);
  }
  overview.appendChild(fields);
  const more=document.createElement('button');more.type='button';more.className='v11-overview-all';
  more.textContent=brand?'Discover other organizations':'Explore the organizations';
  more.addEventListener('click',()=>activateCorporateTab('brands'));
  overview.appendChild(more);
  related.prepend(overview);
 }
 function activateCorporateTab(mode){
  const valid=['overview','brands','experience','impact'];
  if(!valid.includes(mode))mode='overview';
  const panel=$('storyPanel');
  panel.dataset.corporateTab=mode;
  if(mode==='overview')renderCorporateOverview();
  const subheading=panel.querySelector('.story-related>span');
  if(subheading)subheading.textContent={
   overview:'THE STORY SO FAR',
   brands:'BRANDS & ORGANIZATIONS',
   experience:'ROLES & RESPONSIBILITIES',
   impact:'DOCUMENTED WORK'
  }[mode];
  document.querySelectorAll('[data-corporate-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.corporateTab===mode)));
  if(mode==='experience'||mode==='impact')renderExperienceProof();
 }
 function syncCorporateViews(){
  const panel=$('storyPanel'),tabs=$('corporateTabs');
  if(!panel||!tabs)return;
  const group=$('panelKicker').textContent||'';
  const isCorp=!panel.hidden&&(group.includes('CORPORATE')||$('panelTitle').textContent==='Corporate');
  tabs.hidden=!isCorp;
  if(isCorp)activateCorporateTab('overview');else delete panel.dataset.corporateTab;
 }
 function saveAtmosphere(){
  safeStorageSet(settingsKey,{
   glow:Number($('glowSlider')?.value||60),
   density:Number($('densitySlider')?.value||75),
   blur:!!$('depthToggle')?.checked,
   twinkle:!!$('twinkleToggle')?.checked,
   core:!!$('v11GalacticCoreToggle')?.checked,
   performance:!!$('v11PerformanceToggle')?.checked,
   shootingStars:!!$('v11MeteorToggle')?.checked
  });
 }
 function applyAtmosphereExtra(){
  const core=$('v11GalacticCoreToggle').checked,performance=$('v11PerformanceToggle').checked,shootingStars=$('v11MeteorToggle').checked;
  shell.classList.toggle('v11-core-off',!core);
  shell.classList.toggle('v11-performance',performance);
  window.JL_V11_DIAGNOSTICS?.setAppearance?.({core,performance,shootingStars});
  saveAtmosphere();
 }
 function init(){
  $('v11ProjectCount').textContent=nf.format((data.projects||[]).length);
  $('v11ObsProjects').textContent=nf.format((data.projects||[]).length);
  $('v11ObsBrands').textContent=nf.format((data.brands||[]).length);
  renderPassport(storedSeen());
  document.addEventListener('jl:progress',e=>{
   const seen=e.detail?.seen||storedSeen();renderPassport(seen);
   requestAnimationFrame(syncCorporateViews);
  });
  for(const btn of document.querySelectorAll('[data-v11-action]')){
   btn.addEventListener('click',()=>{
    const name=btn.dataset.v11Action;
    if(name==='explore'){
     closeSheets(false);shell.dataset.chatLaunch='false';$('resetButton')?.click();setNav('explore');
    }else if(name==='journey'){
     closeSheets(false);shell.dataset.chatLaunch='false';$('tourButton')?.click();setNav('journey');
    }else{
     const idsByName={constellations:'v11ConstellationMenu',observatory:'v11ObservatoryPanel',passport:'v11PassportPanel'};
     toggleSheet(idsByName[name],btn,name);
    }
   });
  }
  $('v11JourneyButton')?.addEventListener('click',()=>{
   closeSheets(false);shell.dataset.chatLaunch='false';$('tourButton').click();setNav('journey');
  });
  $('v11SearchButton')?.addEventListener('click',()=>{
   closeSheets(false);
   const isOpen=shell.dataset.chatLaunch==='true';
   shell.dataset.chatLaunch=String(!isOpen);
   if(!isOpen)$('chatQuestion')?.focus({preventScroll:true});
  });
  $('v11ObservatoryQuick')?.addEventListener('click',()=>toggleSheet('v11ObservatoryPanel',$('v11ObservatoryQuick'),'observatory'));
  $('v11PassportQuick')?.addEventListener('click',()=>toggleSheet('v11PassportPanel',$('v11PassportQuick'),'passport'));
  document.querySelectorAll('[data-v11-close]').forEach(b=>b.addEventListener('click',()=>{closeSheets(true);setNav('explore')}));
  $('v11ConstellationMenu')?.addEventListener('click',e=>{
   if(e.target.closest('[data-group]')){closeSheets(false);setNav('explore')}
  });
  document.querySelectorAll('[data-corporate-tab]').forEach(b=>b.addEventListener('click',()=>activateCorporateTab(b.dataset.corporateTab)));
  $('v11PassportShare')?.addEventListener('click',async e=>{
   const names=(data.groups||[]).filter(g=>lastSeen.includes(g.id)).map(g=>g.title);
   const content='My JL Universe Starlight Passport: '+lastSeen.length+'/'+ids.length+' constellations explored.'+(names.length?'\nDiscovered: '+names.join(', '):'')+'\nhttps://justineinacay.github.io/Portfolio/universe-v11/';
   const btn=e.currentTarget;
   try{
    if(!navigator.clipboard?.writeText)throw Error('Clipboard not supported');
    await navigator.clipboard.writeText(content);
    btn.textContent='Exploration summary copied';
   }catch(_){btn.textContent='Copy unavailable in this browser';}
  });
  document.addEventListener('keydown',e=>{
   if(e.key==='Escape'){
    if(activeSheet){closeSheets(true);setNav('explore');return}
    if(shell.dataset.chatLaunch==='true'){shell.dataset.chatLaunch='false';$('v11SearchButton')?.focus({preventScroll:true})}
   }
   if(e.key==='/'&&!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||'')){
    e.preventDefault();$('v11SearchButton')?.click();
   }
  });
  const prefs=safeStorageGet(settingsKey,null);
  if(prefs&&typeof prefs==='object'){
   if(Number.isFinite(Number(prefs.glow)))$('glowSlider').value=String(Math.min(100,Math.max(0,Number(prefs.glow))));
   if(Number.isFinite(Number(prefs.density)))$('densitySlider').value=String(Math.min(100,Math.max(15,Number(prefs.density))));
   if(typeof prefs.blur==='boolean')$('depthToggle').checked=prefs.blur;
   if(typeof prefs.twinkle==='boolean')$('twinkleToggle').checked=prefs.twinkle;
   if(typeof prefs.core==='boolean')$('v11GalacticCoreToggle').checked=prefs.core;
   if(typeof prefs.performance==='boolean')$('v11PerformanceToggle').checked=prefs.performance;
   if(typeof prefs.shootingStars==='boolean')$('v11MeteorToggle').checked=prefs.shootingStars;
   $('glowSlider').dispatchEvent(new Event('input',{bubbles:true}));
  }
  $('v11GalacticCoreToggle').addEventListener('change',applyAtmosphereExtra);
  $('v11PerformanceToggle').addEventListener('change',applyAtmosphereExtra);
  $('v11MeteorToggle').addEventListener('change',applyAtmosphereExtra);
  for(const id of ['glowSlider','densitySlider','depthToggle','twinkleToggle']){
   $(id).addEventListener('change',saveAtmosphere);
  }
  applyAtmosphereExtra();
  document.addEventListener('portfolio-count-ready',e=>applyPublicAnalytics(e.detail));
  if(window.PORTFOLIO_PUBLIC_COUNT)applyPublicAnalytics(window.PORTFOLIO_PUBLIC_COUNT);
  // Read the public counter only when this portfolio already has a configured endpoint.
  const endpoint=String(window.JUSTINE_ANALYTICS_CONFIG?.endpoint||'').trim().replace(/\/$/,'');
  if(/^https:\/\/[a-z0-9.-]+\/functions\/v1\/portfolio-analytics$/i.test(endpoint) && location.protocol==='https:'){
   fetch(endpoint+'?mode=count',{cache:'no-store',mode:'cors'}).then(r=>{if(!r.ok)throw Error('Unavailable');return r.json()}).then(applyPublicAnalytics).catch(()=>{});
  }
  // Keep the film, portrait, nav and secondary sheets synchronized.
  document.addEventListener('jl:portrait-started',()=>{
   closeSheets(false);shell.dataset.chatLaunch='false';setNav('journey');
  });
  document.addEventListener('jl:portrait-finished',event=>{
   if(!event.detail?.continueToGalaxy)setNav('explore');
  });
  document.addEventListener('jl:story-started',()=>setNav('journey'));
  document.addEventListener('jl:story-stopped',()=>setNav('explore'));
  document.addEventListener('jl:story-completed',()=>{
   // Invite interaction without leaving or obscuring the current 3D universe.
   shell.dataset.chatLaunch='true';
   setNav('explore');
   const question=$('chatQuestion');
   if(question)question.placeholder='Still in JL Universe. Ask where you are or what to explore…';
  });
  document.addEventListener('jl:universe-context',event=>{
   const state=event.detail;
   if(state?.stage!=='exploring'||!state?.title)return;
   const question=$('chatQuestion');
   if(question&&!question.value&&shell.dataset.chatLaunch==='true')
    question.placeholder='Ask about '+state.title+' or a nearby star…';
  });
  if(window.JL_V11_PORTRAIT?.state?.().playing)setNav('journey');
  // Keep the top nav accurate when the camera tour finishes naturally.
  const observer=new MutationObserver(()=>{
   if(!document.body.classList.contains('touring')&&!document.body.classList.contains('portrait-playing')&&document.querySelector('.v11-nav-active')?.dataset.v11Action==='journey')setNav('explore');
  });
  observer.observe(document.body,{attributes:true,attributeFilter:['class']});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
 else init();
})();
